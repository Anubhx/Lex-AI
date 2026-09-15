"use client";
import { useState } from "react";
import { RedFlag, RedlineSuggestion } from "@/types/contract";
import DiffViewer from "./DiffViewer";

const sev = {
  high: { color: "#ef4444", bg: "rgba(239,68,68,0.06)", border: "rgba(239,68,68,0.15)" },
  medium: { color: "#f59e0b", bg: "rgba(245,158,11,0.06)", border: "rgba(245,158,11,0.15)" },
  low: { color: "#6366f1", bg: "rgba(99,102,241,0.06)", border: "rgba(99,102,241,0.15)" },
};

interface RedFlagListProps {
  flags: RedFlag[];
  onApplyRedlineForFlag?: (flag: RedFlag, revisedText: string, redlineData: RedlineSuggestion) => void;
}

export default function RedFlagList({ flags, onApplyRedlineForFlag }: RedFlagListProps) {
  const [activeDiffFlagIndex, setActiveDiffFlagIndex] = useState<number | null>(null);
  const [loadingFlagIndex, setLoadingFlagIndex] = useState<number | null>(null);
  const [redlineMap, setRedlineMap] = useState<Record<number, RedlineSuggestion>>({});
  const [appliedFlags, setAppliedFlags] = useState<Record<number, boolean>>({});

  if (!flags || flags.length === 0) {
    return (
      <div className="glass" style={{ borderRadius: "14px", padding: "2rem", textAlign: "center" }}>
        <p style={{ color: "#10b981", fontWeight: 600, fontSize: "0.9rem" }}>✓ No major red flags detected</p>
      </div>
    );
  }

  const handleFixRisk = async (index: number, flag: RedFlag) => {
    if (redlineMap[index]) {
      setActiveDiffFlagIndex(activeDiffFlagIndex === index ? null : index);
      return;
    }

    setLoadingFlagIndex(index);
    try {
      const res = await fetch("/api/redline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clauseTitle: flag.title,
          originalText: flag.quote || flag.description,
          riskExplanation: flag.description + (flag.recommendation ? ` Recommendation: ${flag.recommendation}` : ""),
        }),
      });

      const data = await res.json();
      if (data.redline) {
        setRedlineMap((prev) => ({ ...prev, [index]: data.redline }));
        setActiveDiffFlagIndex(index);
      }
    } catch (err) {
      console.error("Failed to generate redline for flag:", err);
    } finally {
      setLoadingFlagIndex(null);
    }
  };

  const handleAcceptDiff = (index: number, flag: RedFlag, updatedText: string) => {
    const redline = redlineMap[index] || {
      revisedText: updatedText,
      rationale: flag.recommendation || "Applied protective terms.",
      changesSummary: ["Risk fixed"],
      status: "applied",
    };

    if (onApplyRedlineForFlag) {
      onApplyRedlineForFlag(flag, updatedText, redline);
    }

    setAppliedFlags((prev) => ({ ...prev, [index]: true }));
    setActiveDiffFlagIndex(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      {flags.map((flag, i) => {
        const s = sev[flag.severity] || sev.low;
        const isApplied = appliedFlags[i];
        const isDiffOpen = activeDiffFlagIndex === i;
        const isLoading = loadingFlagIndex === i;

        return (
          <div
            key={i}
            className="glass"
            style={{
              borderRadius: "14px",
              padding: "1.5rem",
              border: isApplied ? "1px solid var(--green-border)" : "1px solid var(--border)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", marginBottom: "0.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                <h4 style={{ fontWeight: 600, fontSize: "0.88rem", margin: 0 }}>{flag.title}</h4>
                {flag.indian_law_violation && flag.indian_law_violation !== "N/A" && (
                  <span
                    style={{
                      fontSize: "0.68rem",
                      fontWeight: 600,
                      padding: "0.15rem 0.5rem",
                      borderRadius: "4px",
                      background: "rgba(239,68,68,0.1)",
                      color: "#ef4444",
                      border: "1px solid rgba(239,68,68,0.2)",
                    }}
                  >
                    🇮🇳 {flag.indian_law_violation}
                  </span>
                )}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                {isApplied ? (
                  <span
                    style={{
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      padding: "0.2rem 0.6rem",
                      borderRadius: "100px",
                      background: "rgba(16, 185, 129, 0.15)",
                      border: "1px solid var(--green-border)",
                      color: "var(--green)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    ✓ RISK FIXED
                  </span>
                ) : (
                  <span
                    style={{
                      fontSize: "0.68rem",
                      fontWeight: 600,
                      padding: "0.2rem 0.6rem",
                      borderRadius: "100px",
                      background: s.bg,
                      border: `1px solid ${s.border}`,
                      color: s.color,
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    {flag.severity}
                  </span>
                )}
              </div>
            </div>

            <p style={{ color: "var(--muted)", fontSize: "0.82rem", lineHeight: 1.6, marginBottom: flag.quote ? "0.75rem" : "0.5rem" }}>
              {flag.description}
            </p>

            {flag.quote && (
              <div
                style={{
                  borderLeft: `2px solid ${s.color}`,
                  paddingLeft: "0.75rem",
                  color: "var(--text)",
                  fontSize: "0.78rem",
                  fontStyle: "italic",
                  opacity: 0.85,
                  marginBottom: "0.75rem",
                  background: "rgba(0,0,0,0.2)",
                  padding: "0.5rem 0.75rem",
                  borderRadius: "0 6px 6px 0",
                }}
              >
                "{flag.quote}"
              </div>
            )}

            {flag.recommendation && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                  marginTop: "0.5rem",
                  paddingTop: "0.5rem",
                  borderTop: "1px solid rgba(255,255,255,0.05)",
                }}
              >
                <span style={{ fontSize: "0.76rem", color: "var(--green)" }}>
                  💡 <strong>Recommendation:</strong> {flag.recommendation}
                </span>

                {!isApplied && (
                  <button
                    onClick={() => handleFixRisk(i, flag)}
                    disabled={isLoading}
                    style={{
                      background: "var(--green)",
                      color: "#000",
                      border: "none",
                      padding: "0.3rem 0.8rem",
                      borderRadius: "6px",
                      fontWeight: 700,
                      fontSize: "0.74rem",
                      cursor: isLoading ? "wait" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.3rem",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {isLoading ? "Generating Diff..." : isDiffOpen ? "Hide Diff ▲" : "Fix Risk (Diff) →"}
                  </button>
                )}
              </div>
            )}

            {/* Inline Diff Viewer for this Red Flag */}
            {isDiffOpen && redlineMap[i] && (
              <DiffViewer
                originalText={flag.quote || flag.description}
                revisedText={redlineMap[i].revisedText}
                clauseTitle={`Redline: ${flag.title}`}
                rationale={redlineMap[i].rationale}
                changesSummary={redlineMap[i].changesSummary}
                complianceNotes={flag.indian_law_violation ? `Indian Law Check: ${flag.indian_law_violation}` : undefined}
                onAccept={(updated) => handleAcceptDiff(i, flag, updated)}
                onCancel={() => setActiveDiffFlagIndex(null)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}