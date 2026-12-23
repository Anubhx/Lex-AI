import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabaseClient";
import { SAMPLE_CONTRACTS } from "@/lib/sampleContracts";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    let userId: string | null = null;
    try {
      const clerkAuth = await auth();
      userId = clerkAuth.userId;
    } catch {
      // Unauthenticated session allowed for sample demo
    }

    // Check if this is a sample contract ID
    if (id.startsWith("sample-")) {
      const sampleKey = id.replace(/^sample-/, "").split("-")[0];
      const sample = SAMPLE_CONTRACTS[sampleKey] || SAMPLE_CONTRACTS["indian-employment"];
      if (sample) {
        return NextResponse.json({
          contract: {
            id,
            user_id: userId || "demo-user",
            name: sample.name,
            file_url: sample.text,
            full_text: sample.text,
            status: "done",
            risk_score: sample.defaultAnalysis.risk_score,
            created_at: new Date().toISOString(),
          },
          analysis: {
            id: `analysis-${id}`,
            contract_id: id,
            ...sample.defaultAnalysis,
            full_negotiated_text: sample.text,
            created_at: new Date().toISOString(),
          },
        });
      }
    }

    // Otherwise fetch from Supabase
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: contract, error: contractError } = await supabaseAdmin
      .from("contracts")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .single();

    if (contractError || !contract) {
      return NextResponse.json({ error: "Contract not found" }, { status: 404 });
    }

    const { data: analysis } = await supabaseAdmin
      .from("analyses")
      .select("*")
      .eq("contract_id", id)
      .single();

    return NextResponse.json({ contract, analysis });
  } catch (error) {
    console.error("Get contract error:", error);
    return NextResponse.json({ error: "Failed to fetch contract" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    let userId: string | null = null;
    try {
      const clerkAuth = await auth();
      userId = clerkAuth.userId;
    } catch {}

    const body = await req.json();
    const { clauses, full_text, full_negotiated_text, risk_score } = body;

    // Handle sample contract in memory
    if (id.startsWith("sample-")) {
      return NextResponse.json({
        success: true,
        message: "Sample contract redline accepted and updated in session",
      });
    }

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // The analyses table has no user column, so confirm ownership before writing to either table.
    const { data: owned } = await supabaseAdmin
      .from("contracts")
      .select("id")
      .eq("id", id)
      .eq("user_id", userId)
      .single();

    if (!owned) {
      return NextResponse.json({ error: "Contract not found" }, { status: 404 });
    }

    // Update contract if full text or risk score provided
    if (full_text || risk_score !== undefined) {
      const updateData: Record<string, unknown> = {};
      if (full_text) updateData.file_url = full_text.slice(0, 50000);
      if (risk_score !== undefined) updateData.risk_score = risk_score;

      await supabaseAdmin
        .from("contracts")
        .update(updateData)
        .eq("id", id)
        .eq("user_id", userId);
    }

    // Update analysis clauses
    if (clauses) {
      await supabaseAdmin
        .from("analyses")
        .update({
          clauses,
          ...(risk_score !== undefined ? { risk_score } : {}),
        })
        .eq("contract_id", id);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update contract error:", error);
    return NextResponse.json({ error: "Failed to update contract" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await supabaseAdmin
      .from("contracts")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete error:", error);
    return NextResponse.json({ error: "Failed to delete contract" }, { status: 500 });
  }
}