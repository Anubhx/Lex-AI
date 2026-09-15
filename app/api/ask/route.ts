import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { callGeminiWithKeyAndModelFallback } from "@/lib/geminiClient";
import { searchSimilarChunks } from "@/lib/embeddings";
import { answerQuestionPrompt } from "@/prompts/answerQuestion";
import { SAMPLE_CONTRACTS } from "@/lib/sampleContracts";

export async function POST(req: NextRequest) {
  try {
    let userId: string | null = null;
    try {
      const clerkAuth = await auth();
      userId = clerkAuth.userId;
    } catch {}

    const { contractId, question } = await req.json();

    if (!contractId || !question) {
      return NextResponse.json({ error: "Contract ID and question are required" }, { status: 400 });
    }

    if (question.trim().length < 5) {
      return NextResponse.json({ error: "Question is too short" }, { status: 400 });
    }

    let relevantChunks: string[] = [];

    // Check if sample contract
    if (contractId.startsWith("sample-")) {
      const sampleKey = contractId.replace(/^sample-/, "").split("-")[0];
      const sample = SAMPLE_CONTRACTS[sampleKey] || SAMPLE_CONTRACTS["indian-employment"];
      if (sample) {
        relevantChunks = [sample.text.slice(0, 3000)];
      }
    } else {
      if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      // Verify contract belongs to user
      const { data: contract } = await supabaseAdmin
        .from("contracts")
        .select("id")
        .eq("id", contractId)
        .eq("user_id", userId)
        .single();

      if (!contract) {
        return NextResponse.json({ error: "Contract not found" }, { status: 404 });
      }

      // RAG — find relevant chunks
      try {
        relevantChunks = await searchSimilarChunks(contractId, question, 5);
      } catch (embErr) {
        console.warn("Embedding search failed, checking contract file_url:", embErr);
        const { data: fullContract } = await supabaseAdmin
          .from("contracts")
          .select("file_url")
          .eq("id", contractId)
          .single();
        if (fullContract?.file_url) {
          relevantChunks = [fullContract.file_url.slice(0, 3500)];
        }
      }
    }

    if (relevantChunks.length === 0) {
      return NextResponse.json({
        answer: "Could not find relevant sections in the contract for your question.",
      });
    }

    // Generate answer with model fallback
    const prompt = answerQuestionPrompt(question, relevantChunks);
    const rawAnswer = await callGeminiWithKeyAndModelFallback(prompt, {
      preferredModel: "gemini-3.5-flash",
      temperature: 0.2,
    });
    const answer = rawAnswer.trim();

    return NextResponse.json({ answer, sources: relevantChunks.length });

  } catch (error) {
    console.error("Ask error:", error);
    return NextResponse.json({ error: "Failed to answer question." }, { status: 500 });
  }
}