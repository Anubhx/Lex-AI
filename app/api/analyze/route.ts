import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { callGeminiWithKeyAndModelFallback } from "@/lib/geminiClient";
import { analyzeContractPrompt } from "@/prompts/analyzeContract";

export async function POST(req: NextRequest) {
  let contractId: string | undefined;

  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    contractId = body.contractId;

    if (!contractId) {
      return NextResponse.json({ error: "Contract ID required" }, { status: 400 });
    }

    // Get contract
    const { data: contract, error: fetchError } = await supabaseAdmin
      .from("contracts")
      .select("*")
      .eq("id", contractId)
      .eq("user_id", userId)
      .single();

    if (fetchError || !contract) {
      return NextResponse.json({ error: "Contract not found" }, { status: 404 });
    }

    const contractText = contract.file_url;
    if (!contractText) {
      return NextResponse.json({ error: "Contract text not found" }, { status: 400 });
    }

    // Run AI analysis with automatic key rotation and model fallback
    const prompt = analyzeContractPrompt(contractText);
    const rawResponse = await callGeminiWithKeyAndModelFallback(prompt, {
      preferredModel: "gemini-3.5-flash",
      temperature: 0.2,
    });

    const rawText = rawResponse
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    let analysis;
    try {
      analysis = JSON.parse(rawText);
    } catch {
      console.error("Failed to parse AI response:", rawText);
      return NextResponse.json(
        { error: "AI returned invalid response format. Please try again." },
        { status: 500 }
      );
    }

    // Save analysis to Supabase
    const { data: savedAnalysis, error: saveError } = await supabaseAdmin
      .from("analyses")
      .insert({
        contract_id: contractId,
        summary: analysis.summary,
        risk_score: analysis.risk_score,
        red_flags: analysis.red_flags,
        missing_clauses: analysis.missing_clauses,
        clauses: analysis.clauses,
      })
      .select()
      .single();

    if (saveError) {
      console.warn("Supabase analysis save error, returning in-memory:", saveError);
    }

    // Update contract status
    await supabaseAdmin
      .from("contracts")
      .update({ status: "done", risk_score: analysis.risk_score })
      .eq("id", contractId);

    const resultPayload = savedAnalysis || {
      contract_id: contractId,
      ...analysis,
      created_at: new Date().toISOString(),
    };

    // Attach parsed indian_compliance if generated
    if (analysis.indian_compliance) {
      resultPayload.indian_compliance = analysis.indian_compliance;
    }

    return NextResponse.json({ analysis: resultPayload });
  } catch (error) {
    console.error("Analyze error:", error);

    if (contractId) {
      await supabaseAdmin
        .from("contracts")
        .update({ status: "error" })
        .eq("id", contractId);
    }

    return NextResponse.json({ error: "Analysis failed. Please try again." }, { status: 500 });
  }
}