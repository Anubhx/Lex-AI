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
  { id: "indian compliance", label: "🇮🇳 Indian Law Audit" },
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

    showToast("✅ Redline accepted! Clause updated & applied to full contract text.");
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
      showToast("✅ Redline accepted! Risk quote updated in full contract text.");
    }
  };

  const handleExportDocx = async () => {
    if (!contract || !analysis) return;
    setIsExportingDocx(true);
    try {
      await downloadNegotiatedDocx(contract, analysis);
      showToast("📥 Exported Negotiated Word Document (.docx) successfully!");
    } catch (err) {
      console.error("DOCX Export Error:", err);
      alert("Failed to export Word document. Please try again.");
    } finally {
      setIsExportingDocx(false);
    }
  };

  if (loading)
    return (
      <main
        style={{
          minHeight: "100vh",
          background: "var(--bg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              margin: "0 auto 1rem",
              border: "2px solid var(--green-border)",
              borderTopColor: "var(--green)",
              animation: "spin 0.8s linear infinite",
            }}
          />
          <p style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
            Loading contract analysis & compliance checks...
          </p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </main>
    );

  const negotiatedCount = analysis?.clauses?.filter((c) => c.is_negotiated).length || 0;

  return (
    <main className="min-h-screen dot-grid" style={{ background: "var(--bg)", color: "var(--text)" }}>
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 100,
            background: "rgba(10, 20, 16, 0.95)",
            border: "1px solid var(--green)",
            color: "var(--text)",
            padding: "0.85rem 1.4rem",
            borderRadius: "10px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
            fontSize: "0.84rem",
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
            animation: "fade-up 0.3s ease",
          }}
        >
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Nav */}
      <nav
        style={{
          borderBottom: "1px solid var(--border)",
          padding: "0 2rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: "56px",
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "rgba(8,12,14,0.9)",
          backdropFilter: "blur(12px)",
        }}
      >
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--green)" }} />
          <span style={{ fontWeight: 700, letterSpacing: "-0.02em", fontSize: "1rem", color: "var(--text)" }}>
            LexAI
          </span>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <button
            onClick={handleExportDocx}
            disabled={isExportingDocx}
            style={{
              background: "var(--green)",
              color: "#000",
              border: "none",
              padding: "0.4rem 1rem",
              borderRadius: "6px",
              fontWeight: 700,
              fontSize: "0.78rem",
              cursor: isExportingDocx ? "wait" : "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              boxShadow: "0 0 15px var(--green-glow)",
            }}
          >
            {isExportingDocx ? "Generating DOCX..." : "📥 Export Negotiated DOCX"}
          </button>

          <Link
            href="/dashboard"
            style={{
              fontSize: "0.78rem",
              color: "var(--muted)",
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              padding: "0.4rem 0.9rem",
              borderRadius: "6px",
              border: "1px solid var(--border)",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--green-border)";
              e.currentTarget.style.color = "var(--text)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--border)";
              e.currentTarget.style.color = "var(--muted)";
            }}
          >
            ← Dashboard
          </Link>
        </div>
      </nav>

      <div style={{ maxWidth: "880px", margin: "0 auto", padding: "2.5rem 1.5rem" }}>
        {/* Header Section */}
        <div
          style={{
            marginBottom: "2rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.4rem" }}>
              <p
                style={{
                  fontSize: "0.72rem",
                  color: "var(--green)",
                  letterSpacing: "0.06em",
                  fontWeight: 700,
                  margin: 0,
                }}
              >
                AI REDLINING & LEGAL AUDIT ACTIVE
              </p>
              {negotiatedCount > 0 && (
                <span
                  style={{
                    fontSize: "0.68rem",
                    padding: "0.15rem 0.5rem",
                    borderRadius: "100px",
                    background: "rgba(16, 185, 129, 0.15)",
                    border: "1px solid var(--green-border)",
                    color: "var(--green)",
                    fontWeight: 700,
                  }}
                >
                  {negotiatedCount} CLAUSE{negotiatedCount !== 1 ? "S" : ""} REDLINED
                </span>
              )}
            </div>
            <h1
              style={{
                fontSize: "1.85rem",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                textTransform: "capitalize",
                margin: 0,
              }}
            >
              {contract?.name?.replace(/\.[^/.]+$/, "")}
            </h1>
          </div>

          <button
            onClick={handleExportDocx}
            style={{
              background: "rgba(255,255,255,0.03)",
              color: "var(--text)",
              border: "1px solid var(--border)",
              padding: "0.5rem 1rem",
              borderRadius: "8px",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--green-border)")}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
          >
            <span>📄</span> Download .DOCX
          </button>
        </div>

        {/* Risk Score */}
        {analysis && (
          <div style={{ marginBottom: "2rem" }}>
            <RiskScore score={analysis.risk_score} />
          </div>
        )}

        {/* Tabs Bar */}
        <div
          style={{
            display: "flex",
            gap: "2px",
            marginBottom: "2rem",
            background: "rgba(255,255,255,0.03)",
            borderRadius: "10px",
            padding: "3px",
            border: "1px solid var(--border)",
            overflowX: "auto",
          }}
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1,
                minWidth: "100px",
                padding: "0.55rem 0.75rem",
                borderRadius: "7px",
                border: "none",
                cursor: "pointer",
                fontSize: "0.78rem",
                fontWeight: 600,
                background: activeTab === tab.id ? "var(--green)" : "transparent",
                color: activeTab === tab.id ? "#000" : "var(--muted)",
                transition: "all 0.15s",
                whiteSpace: "nowrap",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {analysis && (
          <div className="animate-fade-up">
            {activeTab === "overview" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <ContractSummary summary={analysis.summary} />
                {analysis.indian_compliance && (
                  <IndianComplianceAudit
                    compliance={analysis.indian_compliance}
                    onFixNonCompete={() => setActiveTab("clauses")}
                  />
                )}
              </div>
            )}

            {activeTab === "red flags" && (
              <RedFlagList
                flags={analysis.red_flags}
                onApplyRedlineForFlag={handleApplyRedlineForFlag}
              />
            )}

            {activeTab === "clauses" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "0.25rem",
                  }}
                >
                  <span style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
                    Click &quot;Fix Risk / Redline&quot; on any clause for interactive side-by-side diffing and 1-click apply.
                  </span>
                </div>

                {analysis.clauses?.map((clause: Clause, i: number) => (
                  <ClauseCard
                    key={i}
                    clause={clause}
                    index={i}
                    onApplyRedline={handleApplyRedline}
                  />
                ))}
              </div>
            )}

            {activeTab === "indian compliance" && (
              <IndianComplianceAudit
                compliance={analysis.indian_compliance}
                onFixNonCompete={() => setActiveTab("clauses")}
              />
            )}

            {activeTab === "full document" && (
              <div className="glass" style={{ borderRadius: "14px", padding: "2rem" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "1.25rem",
                    borderBottom: "1px solid var(--border)",
                    paddingBottom: "1rem",
                  }}
                >
                  <div>
                    <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: 0 }}>
                      Negotiated Document Full Text
                    </h3>
                    <p style={{ fontSize: "0.76rem", color: "var(--muted)", margin: "4px 0 0 0" }}>
                      Reflects all accepted AI redlines in real-time. Ready to export as Word (.docx).
                    </p>
                  </div>
                  <button
                    onClick={handleExportDocx}
                    style={{
                      background: "var(--green)",
                      color: "#000",
                      border: "none",
                      padding: "0.4rem 1rem",
                      borderRadius: "6px",
                      fontWeight: 700,
                      fontSize: "0.78rem",
                      cursor: "pointer",
                    }}
                  >
                    📥 Export to DOCX
                  </button>
                </div>

                <div
                  style={{
                    whiteSpace: "pre-wrap",
                    fontFamily: "monospace",
                    fontSize: "0.82rem",
                    lineHeight: 1.7,
                    color: "var(--text)",
                    background: "rgba(0,0,0,0.3)",
                    padding: "1.5rem",
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    maxHeight: "650px",
                    overflowY: "auto",
                  }}
                >
                  {analysis.full_negotiated_text || contract?.full_text || contract?.file_url || "No text available"}
                </div>
              </div>
            )}

            {activeTab === "missing" && <MissingClauses clauses={analysis.missing_clauses} />}

            {activeTab === "ask AI" && <AskContract contractId={id as string} />}
          </div>
        )}
      </div>
    </main>
  );
}