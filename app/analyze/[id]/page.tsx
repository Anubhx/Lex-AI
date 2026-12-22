"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Analysis, Contract, Clause, RedlineSuggestion, RedFlag } from "@/types/contract";
import RiskScore from "@/components/RiskScore";
import RedFlagList from "@/components/RedFlagList";
import MissingClauses from "@/components/MissingClauses";
import ClauseCard from "@/components/ClauseCard";
import ContractSummary from "@/components/ContractSummary";
import AskContract from "@/components/AskContract";
import IndianComplianceAudit from "@/components/IndianComplianceAudit";
import { downloadNegotiatedDocx } from "@/lib/docxExport";
import { SAMPLE_CONTRACTS } from "@/lib/sampleContracts";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "red flags", label: "Red Flags" },
  { id: "clauses", label: "Clauses & Redline" },
  { id: "indian compliance", label: "Indian Law Audit" },
  { id: "full document", label: "Full Negotiated Text" },
  { id: "missing", label: "Missing" },
  { id: "ask AI", label: "Ask AI" },
];

export default function AnalyzePage() {
  const { id } = useParams();
  const [contract, setContract] = useState<Contract | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchAnalysis = useCallback(async () => {
    try {
      // Check session cache first for sample contracts
      if (typeof window !== "undefined" && id) {
        const cached = sessionStorage.getItem(`contract_${id}`);
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            setContract(parsed.contract);
            setAnalysis(parsed.analysis);
            setLoading(false);
            return;
          } catch {}
        }
      }

      const res = await fetch(`/api/contracts/${id}`);
      const data = await res.json();

      if (data.contract && data.analysis) {
        setContract(data.contract);
        setAnalysis(data.analysis);
      } else if (typeof id === "string" && id.startsWith("sample-")) {
        const sampleKey = id.replace(/^sample-/, "").split("-")[0];
        const sample = SAMPLE_CONTRACTS[sampleKey] || SAMPLE_CONTRACTS["indian-employment"];
        if (sample) {
          setContract({
            id: String(id),
            user_id: "demo",
            name: sample.name,
            file_url: sample.text,
            full_text: sample.text,
            status: "done",
            risk_score: sample.defaultAnalysis.risk_score,
            created_at: new Date().toISOString(),
          });
          setAnalysis({
            id: `analysis-${id}`,
            contract_id: String(id),
            ...sample.defaultAnalysis,
            full_negotiated_text: sample.text,
            created_at: new Date().toISOString(),
          });
        }
      }
    } catch (err) {
      console.error("Fetch analysis error:", err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchAnalysis();
  }, [id, fetchAnalysis]);

  // Handles 1-click Accept & Apply from DiffViewer
  const handleApplyRedline = async (
    clauseIndex: number,
    updatedText: string,
    redlineData: RedlineSuggestion
  ) => {
    if (!analysis || !contract) return;

    const oldClause = analysis.clauses[clauseIndex];
    const originalContent = oldClause.original_content || oldClause.content;

    // Update clauses state
    const updatedClauses = [...analysis.clauses];
    updatedClauses[clauseIndex] = {
      ...oldClause,
      original_content: originalContent,
      content: updatedText,
      is_negotiated: true,
      risk: "low",
      redline: redlineData,
    };

    // Update full document text by replacing old clause text with revised text
    const currentFullText = contract.full_text || contract.file_url || "";
    let updatedFullText = currentFullText;
    if (currentFullText.includes(oldClause.content)) {
      updatedFullText = currentFullText.replace(oldClause.content, updatedText);
    } else if (currentFullText.includes(originalContent)) {
      updatedFullText = currentFullText.replace(originalContent, updatedText);
    }

    // Calculate revised risk score
    const highRiskCount = updatedClauses.filter((c) => c.risk === "high").length;
    const medRiskCount = updatedClauses.filter((c) => c.risk === "medium").length;
    const newRiskScore = Math.max(1, Math.min(10, highRiskCount * 2 + medRiskCount + 1));

    const updatedAnalysis: Analysis = {
      ...analysis,
      clauses: updatedClauses,
      risk_score: newRiskScore,
      full_negotiated_text: updatedFullText,
    };

    const updatedContract: Contract = {
      ...contract,
      risk_score: newRiskScore,
      full_text: updatedFullText,
      file_url: updatedFullText,
    };

    setAnalysis(updatedAnalysis);
    setContract(updatedContract);

    // Update session storage
    if (typeof window !== "undefined") {
      sessionStorage.setItem(
        `contract_${id}`,
        JSON.stringify({ contract: updatedContract, analysis: updatedAnalysis })
      );
    }

    // Persist to backend
    try {
      await fetch(`/api/contracts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clauses: updatedClauses,
          full_text: updatedFullText,
          risk_score: newRiskScore,
        }),
      });
    } catch (err) {
      console.warn("Backend update notice:", err);
    }

    showToast("Redline accepted! Clause updated & applied to full contract text.");
  };

  // Handles 1-click Fix Risk from RedFlagList
  const handleApplyRedlineForFlag = (
    flag: RedFlag,
    revisedText: string,
    redlineData: RedlineSuggestion
  ) => {
    if (!analysis || !contract) return;

    // Find clause matching flag quote or title
    const clauseIdx = analysis.clauses.findIndex(
      (c) =>
        (flag.quote && c.content.includes(flag.quote)) ||
        c.title.toLowerCase().includes(flag.title.toLowerCase())
    );

    if (clauseIdx !== -1) {
      handleApplyRedline(clauseIdx, revisedText, redlineData);
    } else {
      // If no exact clause match, still update full document text
      const currentFullText = contract.full_text || contract.file_url || "";
      const updatedFullText = flag.quote && currentFullText.includes(flag.quote)
        ? currentFullText.replace(flag.quote, revisedText)
        : currentFullText;

      setContract({ ...contract, full_text: updatedFullText, file_url: updatedFullText });
      showToast("Redline accepted! Risk quote updated in full contract text.");
    }
  };

  const handleExportDocx = async () => {
    if (!contract || !analysis) return;
    setIsExportingDocx(true);
    try {
      await downloadNegotiatedDocx(contract, analysis);
      showToast("Exported Negotiated Word Document (.docx) successfully!");
    } catch (err) {
      console.error("DOCX Export Error:", err);
      alert("Failed to export Word document. Please try again.");
    } finally {
      setIsExportingDocx(false);
    }
  };

  if (loading)
    return (
      <main className="min-h-screen grid place-items-center">
        <p role="status" className="muted">Loading the contract analysis…</p>
      </main>
    );

  const negotiatedCount = analysis?.clauses?.filter((c) => c.is_negotiated).length || 0;

  return (
    <main className="min-h-screen">
      {toastMessage && (
        <div role="status" className="fixed bottom-6 right-4 left-4 sm:left-auto z-[100] max-w-sm rounded-md bg-[var(--text)] text-white px-4 py-3 text-sm">
          {toastMessage}
        </div>
      )}

      <nav className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand flex items-center gap-2"><img src="/logo.svg" alt="" width={28} height={28} />LexAI</Link>
          <div className="row">
            <Link href="/dashboard" className="link small">Dashboard</Link>
            <button type="button" className="btn btn-primary" onClick={handleExportDocx} disabled={isExportingDocx}>
              {isExportingDocx ? "Generating…" : "Export to Word"}
            </button>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-[55rem] px-5 py-10">
        {!contract || !analysis ? (
          <div className="card text-center">
            <p className="font-semibold">This analysis could not be loaded.</p>
            <p className="small muted mt-1">It may have been deleted. <Link href="/dashboard" className="link">Go to your contracts</Link>.</p>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-semibold capitalize">{contract.name?.replace(/\.[^/.]+$/, "")}</h1>
            {negotiatedCount > 0 && (
              <p className="tag tag-ok mt-2">{negotiatedCount} clause{negotiatedCount !== 1 ? "s" : ""} redlined</p>
            )}

            <div className="mt-6 mb-6">
              <RiskScore score={analysis.risk_score} />
            </div>

            <div className="tabs mb-6" role="tablist" aria-label="Analysis sections">
              {tabs.map((tab) => (
                <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} className="tab" onClick={() => setActiveTab(tab.id)}>
                  {tab.label}
                </button>
              ))}
            </div>

            <div role="tabpanel">
              {activeTab === "overview" && (
                <div className="stack !gap-5">
                  <ContractSummary summary={analysis.summary} />
                  {analysis.indian_compliance && (
                    <IndianComplianceAudit compliance={analysis.indian_compliance} onFixNonCompete={() => setActiveTab("clauses")} />
                  )}
                </div>
              )}

              {activeTab === "red flags" && (
                <RedFlagList flags={analysis.red_flags} onApplyRedlineForFlag={handleApplyRedlineForFlag} />
              )}

              {activeTab === "clauses" && (
                <div className="stack">
                  <p className="small muted">Select Draft redline on a risky clause to compare wording side by side.</p>
                  {analysis.clauses?.map((clause: Clause, i: number) => (
                    <ClauseCard key={i} clause={clause} index={i} onApplyRedline={handleApplyRedline} />
                  ))}
                </div>
              )}

              {activeTab === "indian compliance" && (
                <IndianComplianceAudit compliance={analysis.indian_compliance} onFixNonCompete={() => setActiveTab("clauses")} />
              )}

              {activeTab === "full document" && (
                <div className="card">
                  <h2 className="text-xl font-semibold">Full negotiated text</h2>
                  <p className="small muted mb-4">Includes every redline you have accepted.</p>
                  <div className="doc max-h-[40rem] overflow-y-auto border-t border-[var(--line)] pt-4" tabIndex={0}>
                    {analysis.full_negotiated_text || contract.full_text || contract.file_url || "No text available"}
                  </div>
                </div>
              )}

              {activeTab === "missing" && <MissingClauses clauses={analysis.missing_clauses} />}

              {activeTab === "ask AI" && <AskContract contractId={id as string} />}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
