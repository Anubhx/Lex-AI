"use client";
import { useState } from "react";
import { Clause, RedlineSuggestion } from "@/types/contract";
import DiffViewer from "./DiffViewer";

const riskStyle = {
  high: { color: "#ef4444", bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.2)" },
  medium: { color: "#f59e0b", bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.2)" },
  low: { color: "#10b981", bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.2)" },
};

interface ClauseCardProps {
  clause: Clause;
  index?: number;
  onApplyRedline?: (index: number, updatedText: string, redlineData: RedlineSuggestion) => void;
}

export default function ClauseCard({ clause, index = 0, onApplyRedline }: ClauseCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showDiff, setShowDiff] = useState(false);
  const [loadingRedline, setLoadingRedline] = useState(false);
  const [redlineData, setRedlineData] = useState<RedlineSuggestion | null>(clause.redline || null);
  const [isApplying, setIsApplying] = useState(false);

  const isNegotiated = clause.is_negotiated || (clause.redline && clause.redline.status === "applied");
  const s = isNegotiated
    ? { color: "#10b981", bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)" }
    : riskStyle[clause.risk] || riskStyle.low;

  const handleFetchRedline = async () => {
    if (redlineData) {
      setShowDiff(true);
      setExpanded(true);
      return;
    }

    setLoadingRedline(true);
    try {
      const res = await fetch("/api/redline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clauseTitle: clause.title,
          originalText: clause.content,
          riskExplanation: clause.explanation,
        }),
      });
      const data = await res.json();
      if (data.redline) {
        setRedlineData(data.redline);
        setShowDiff(true);
        setExpanded(true);
      }
    } catch (err) {
      console.error("Redline generation failed:", err);
    } finally {
      setLoadingRedline(false);
    }
  };

  const handleAcceptRedline = async (updatedText: string) => {
    setIsApplying(true);
    const updatedSuggestion: RedlineSuggestion = {
      revisedText: updatedText,
      rationale: redlineData?.rationale || "AI-negotiated protective wording applied.",
      changesSummary: redlineData?.changesSummary || ["Accepted protective revision"],
      status: "applied",
    };

    if (onApplyRedline) {
      await onApplyRedline(index, updatedText, updatedSuggestion);
    }
    setRedlineData(updatedSuggestion);
    setShowDiff(false);
    setIsApplying(false);
  };

  return (
    <div
      className="glass"
      style={{
        borderRadius: "12px",
        padding: "1.25rem",
        transition: "border-color 0.2s",
        border: isNegotiated ? "1px solid var(--green-border)" : "1px solid var(--border)",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--green-border)")}
      onMouseLeave={(e) =>
        (e.currentTarget.style.borderColor = isNegotiated ? "var(--green-border)" : "var(--border)")
      }
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          cursor: "pointer",
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
        onClick={() => setExpanded(!expanded)}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <span
            style={{
              fontSize: "0.68rem",
              fontWeight: 700,
              padding: "0.2rem 0.6rem",
              borderRadius: "100px",
              background: s.bg,
              border: `1px solid ${s.border}`,
              color: s.color,
              textTransform: "uppercase",
            }}
          >
            {isNegotiated ? "✓ Negotiated" : `${clause.risk} Risk`}
          </span>

          <h4 style={{ fontWeight: 600, fontSize: "0.88rem", margin: 0 }}>{clause.title}</h4>

          {clause.type && (
            <span style={{ fontSize: "0.7rem", color: "var(--muted)", opacity: 0.8 }}>
              ({clause.type.replace(/_/g, " ")})
            </span>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          {clause.risk !== "low" && !isNegotiated && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleFetchRedline();
              }}
              disabled={loadingRedline}
              style={{
                background: "rgba(16, 185, 129, 0.12)",
                color: "var(--green)",
                border: "1px solid var(--green-border)",
                padding: "0.3rem 0.75rem",
                borderRadius: "6px",
                fontSize: "0.72rem",
                fontWeight: 600,
                cursor: loadingRedline ? "wait" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.3rem",
              }}
            >
              {loadingRedline ? "Negotiating..." : "✨ Fix Risk / Redline"}
            </button>
          )}

          {isNegotiated && (
            <span style={{ color: "var(--green)", fontSize: "0.75rem", fontWeight: 600 }}>
              Applied to Full Text
            </span>
          )}

          <span style={{ color: "var(--muted)", fontSize: "0.75rem" }}>{expanded ? "▲" : "▼"}</span>
        </div>
      </div>

      {expanded && (
        <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <p style={{ color: "var(--muted)", fontSize: "0.82rem", lineHeight: 1.6, margin: 0 }}>
            {clause.explanation}
          </p>

          {clause.indian_law_notes && (
            <div
              style={{
                padding: "0.5rem 0.75rem",
                borderRadius: "6px",
                background: "rgba(245, 158, 11, 0.08)",
                border: "1px solid rgba(245, 158, 11, 0.2)",
                fontSize: "0.75rem",
                color: "#f59e0b",
              }}
            >
              🇮🇳 <strong>Indian Contract Act Note: </strong> {clause.indian_law_notes}
            </div>
          )}

          <div
            style={{
              borderLeft: isNegotiated ? "3px solid var(--green)" : "2px solid var(--green-border)",
              paddingLeft: "0.75rem",
              color: "var(--text)",
              fontSize: "0.8rem",
              background: isNegotiated ? "rgba(16, 185, 129, 0.05)" : "rgba(255,255,255,0.01)",
              padding: "0.75rem",
              borderRadius: "0 6px 6px 0",
              fontFamily: "monospace",
              lineHeight: 1.6,
            }}
          >
            {clause.content}
          </div>

          {clause.recommendation && !isNegotiated && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
              <p style={{ color: "var(--green)", fontSize: "0.76rem", margin: 0 }}>
                💡 <strong>Suggested Negotiation: </strong> {clause.recommendation}
              </p>
              {!showDiff && (
                <button
                  onClick={() => handleFetchRedline()}
                  style={{
                    background: "var(--green)",
                    color: "#000",
                    border: "none",
                    padding: "0.35rem 0.8rem",
                    borderRadius: "5px",
                    fontWeight: 700,
                    fontSize: "0.74rem",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  Side-by-Side Diff →
                </button>
              )}
            </div>
          )}

          {/* Inline Live Side-by-Side Diff */}
          {showDiff && redlineData && (
            <DiffViewer
              originalText={clause.original_content || clause.content}
              revisedText={redlineData.revisedText}
              clauseTitle={clause.title}
              rationale={redlineData.rationale}
              changesSummary={redlineData.changesSummary}
              onAccept={handleAcceptRedline}
              onCancel={() => setShowDiff(false)}
              isAccepting={isApplying}
            />
          )}
        </div>
      )}
    </div>
  );
}