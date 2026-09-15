import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { SAMPLE_CONTRACTS } from "@/lib/sampleContracts";
import { chunkText } from "@/lib/chunker";
import { storeChunks } from "@/lib/embeddings";

export async function POST(req: NextRequest) {
  try {
    const { sampleId } = await req.json();

    if (!sampleId || !SAMPLE_CONTRACTS[sampleId]) {
      return NextResponse.json(
        { error: "Invalid sample contract ID. Choose 'saas-msa', 'indian-employment', or 'mutual-nda'." },
        { status: 400 }
      );
    }

    const sample = SAMPLE_CONTRACTS[sampleId];
    let userId: string | null = null;
    try {
      const clerkAuth = await auth();
      userId = clerkAuth.userId;
    } catch {
      // Unauthenticated session allowed for sample demo
    }

    const effectiveUserId = userId || "demo-user-001";
    const generatedContractId = `sample-${sampleId}-${Date.now()}`;

    // Try persisting to Supabase if configured
    let persistedContractId = generatedContractId;
    let isPersistedInDb = false;

    try {
      const { data: contract, error: contractError } = await supabaseAdmin
        .from("contracts")
        .insert({
          user_id: effectiveUserId,
          name: sample.name,
          status: "done",
          risk_score: sample.defaultAnalysis.risk_score,
          file_url: sample.text.slice(0, 50000),
        })
        .select()
        .single();

      if (!contractError && contract) {
        persistedContractId = contract.id;
        isPersistedInDb = true;

        // Store analysis
        await supabaseAdmin.from("analyses").insert({
          contract_id: contract.id,
          summary: sample.defaultAnalysis.summary,
          risk_score: sample.defaultAnalysis.risk_score,
          red_flags: sample.defaultAnalysis.red_flags,
          missing_clauses: sample.defaultAnalysis.missing_clauses,
          clauses: sample.defaultAnalysis.clauses,
        });

        // Store chunks in background (non-blocking)
        try {
          const chunks = chunkText(sample.text);
          storeChunks(contract.id, chunks).catch((err) =>
            console.warn("Background chunk storage error for sample:", err)
          );
        } catch {}
      }
    } catch (dbErr) {
      console.warn("Supabase not reachable for sample persistence, continuing in memory:", dbErr);
    }

    const responsePayload = {
      success: true,
      contractId: persistedContractId,
      contract: {
        id: persistedContractId,
        user_id: effectiveUserId,
        name: sample.name,
        file_url: sample.text,
        full_text: sample.text,
        status: "done" as const,
        risk_score: sample.defaultAnalysis.risk_score,
        created_at: new Date().toISOString(),
      },
      analysis: {
        id: `analysis-${persistedContractId}`,
        contract_id: persistedContractId,
        ...sample.defaultAnalysis,
        full_negotiated_text: sample.text,
        created_at: new Date().toISOString(),
      },
      isPersisted: isPersistedInDb,
    };

    return NextResponse.json(responsePayload);
  } catch (error) {
    console.error("Sample contract error:", error);
    return NextResponse.json(
      { error: "Failed to initialize sample agreement" },
      { status: 500 }
    );
  }
}
