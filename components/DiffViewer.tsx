"use client";
import { useState, useMemo } from "react";
import DiffMatchPatch from "diff-match-patch";

interface DiffViewerProps {
  originalText: string;
  revisedText: string;
  clauseTitle?: string;
  rationale?: string;
  changesSummary?: string[];
  complianceNotes?: string;
  onAccept: (updatedText: string) => void;
  onCancel?: () => void;
  isAccepting?: boolean;
}

export default function DiffViewer({
  originalText,
  revisedText,
  clauseTitle,
  rationale,
  changesSummary,
  complianceNotes,
  onAccept,
  onCancel,
  isAccepting = false,
}: DiffViewerProps) {
  const [viewMode, setViewMode] = useState<"split" | "unified">("split");
  const [editedText, setEditedText] = useState(revisedText);
  const [isEditing, setIsEditing] = useState(false);

  // Compute character & word diffs using diff-match-patch
  const diffs = useMemo(() => {
    const dmp = new DiffMatchPatch();
    // Use word-level diffing for cleaner legal text readability
    const diffResult = dmp.diff_main(originalText, editedText);
    dmp.diff_cleanupSemantic(diffResult);
    return diffResult;
  }, [originalText, editedText]);

  const stats = useMemo(() => {
    let additions = 0;
    let deletions = 0;
    diffs.forEach(([operation, text]) => {
      if (operation === 1) additions += text.length;
      if (operation === -1) deletions += text.length;
    });
    return { additions, deletions };
  }, [diffs]);

  return (
    <div
      className="glass"
      style={{
        borderRadius: "14px",
        border: "1px solid var(--green-border)",
        background: "rgba(10, 16, 18, 0.95)",
        overflow: "hidden",
        marginTop: "1rem",
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
      }}
    >
      {/* Header Bar */}
      <div
        style={{
          padding: "0.9rem 1.25rem",
          background: "rgba(255,255,255,0.02)",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.75rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <span
            style={{
              background: "var(--green)",
              color: "#000",
              fontWeight: 700,
              fontSize: "0.7rem",
              padding: "0.2rem 0.6rem",
              borderRadius: "4px",
              letterSpacing: "0.04em",
            }}
          >
            AI REDLINE PROPOSAL
          </span>
          <h4 style={{ fontWeight: 600, fontSize: "0.88rem", margin: 0, color: "var(--text)" }}>
            {clauseTitle || "Live Clause Comparison"}
          </h4>
        </div>

        {/* View Mode Toggle & Stats */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ fontSize: "0.74rem", color: "var(--muted)", display: "flex", gap: "0.5rem" }}>
            <span style={{ color: "#ef4444" }}>-{stats.deletions} chars</span>
            <span style={{ color: "#10b981" }}>+{stats.additions} chars</span>
          </div>

          <div
            style={{
              display: "flex",
              background: "rgba(255,255,255,0.05)",
              borderRadius: "6px",
              padding: "2px",
              border: "1px solid var(--border)",
            }}
          >
            <button
              onClick={() => setViewMode("split")}
              style={{
                background: viewMode === "split" ? "var(--green)" : "transparent",
                color: viewMode === "split" ? "#000" : "var(--muted)",
                border: "none",
                borderRadius: "4px",
                padding: "0.2rem 0.55rem",
                fontSize: "0.72rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Side-by-Side
            </button>
            <button
              onClick={() => setViewMode("unified")}
              style={{
                background: viewMode === "unified" ? "var(--green)" : "transparent",
                color: viewMode === "unified" ? "#000" : "var(--muted)",
                border: "none",
                borderRadius: "4px",
                padding: "0.2rem 0.55rem",
                fontSize: "0.72rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Unified
            </button>
          </div>
        </div>
      </div>

      {/* Legal Rationale / Compliance Callout */}
      {(rationale || complianceNotes) && (
        <div
          style={{
            padding: "0.75rem 1.25rem",
            background: "rgba(16, 185, 129, 0.05)",
            borderBottom: "1px solid rgba(16, 185, 129, 0.15)",
            fontSize: "0.78rem",
            color: "var(--text)",
            lineHeight: 1.5,
          }}
        >
          {rationale && (
            <p style={{ margin: "0 0 0.25rem 0" }}>
              <strong style={{ color: "var(--green)" }}>Negotiation Rationale: </strong>
              {rationale}
            </p>
          )}
          {complianceNotes && (
            <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.74rem" }}>
              ⚖️ <strong style={{ color: "var(--text)" }}>Enforceability Basis: </strong>
              {complianceNotes}
            </p>
          )}
          {changesSummary && changesSummary.length > 0 && (
            <ul style={{ margin: "0.4rem 0 0 1rem", padding: 0, color: "var(--muted)", fontSize: "0.74rem" }}>
              {changesSummary.map((change, idx) => (
                <li key={idx}>{change}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Diff Content Area */}
      <div style={{ padding: "1.25rem" }}>
        {viewMode === "split" ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1rem",
            }}
          >
            {/* Original Column */}
            <div
              style={{
                background: "rgba(239, 68, 68, 0.03)",
                border: "1px solid rgba(239, 68, 68, 0.2)",
                borderRadius: "8px",
                padding: "1rem",
              }}
            >
              <div
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  color: "#ef4444",
                  letterSpacing: "0.06em",
                  marginBottom: "0.6rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span>ORIGINAL CLAUSE (CURRENT)</span>
                <span style={{ fontSize: "0.65rem", opacity: 0.8 }}>Redlined Out</span>
              </div>
              <div
                style={{
                  fontSize: "0.82rem",
                  lineHeight: 1.65,
                  color: "var(--muted)",
                  whiteSpace: "pre-wrap",
                  fontFamily: "monospace",
                }}
              >
                {diffs.map(([op, text], i) => {
                  if (op === -1) {
                    return (
                      <span
                        key={i}
                        style={{
                          background: "rgba(239, 68, 68, 0.2)",
                          color: "#fca5a5",
                          textDecoration: "line-through",
                          padding: "1px 3px",
                          borderRadius: "3px",
                        }}
                      >
                        {text}
                      </span>
                    );
                  }
                  if (op === 0) {
                    return <span key={i}>{text}</span>;
                  }
                  return null;
                })}
              </div>
            </div>

            {/* Negotiated Column */}
            <div
              style={{
                background: "rgba(16, 185, 129, 0.03)",
                border: "1px solid var(--green-border)",
                borderRadius: "8px",
                padding: "1rem",
              }}
            >
              <div
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  color: "var(--green)",
                  letterSpacing: "0.06em",
                  marginBottom: "0.6rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span>AI-NEGOTIATED CLAUSE (PROTECTIVE)</span>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--muted)",
                    cursor: "pointer",
                    fontSize: "0.68rem",
                    textDecoration: "underline",
                  }}
                >
                  {isEditing ? "View Diff" : "Edit Manually"}
                </button>
              </div>

              {isEditing ? (
                <textarea
                  value={editedText}
                  onChange={(e) => setEditedText(e.target.value)}
                  rows={8}
                  style={{
                    width: "100%",
                    background: "rgba(0,0,0,0.4)",
                    border: "1px solid var(--green-border)",
                    borderRadius: "6px",
                    color: "var(--text)",
                    fontSize: "0.82rem",
                    padding: "0.6rem",
                    fontFamily: "monospace",
                    lineHeight: 1.6,
                    resize: "vertical",
                  }}
                />
              ) : (
                <div
                  style={{
                    fontSize: "0.82rem",
                    lineHeight: 1.65,
                    color: "var(--text)",
                    whiteSpace: "pre-wrap",
                    fontFamily: "monospace",
                  }}
                >
                  {diffs.map(([op, text], i) => {
                    if (op === 1) {
                      return (
                        <span
                          key={i}
                          style={{
                            background: "rgba(16, 185, 129, 0.25)",
                            color: "#6ee7b7",
                            fontWeight: 600,
                            padding: "1px 3px",
                            borderRadius: "3px",
                          }}
                        >
                          {text}
                        </span>
                      );
                    }
                    if (op === 0) {
                      return <span key={i}>{text}</span>;
                    }
                    return null;
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Unified Diff View */
          <div
            style={{
              background: "rgba(0,0,0,0.3)",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              padding: "1rem",
              fontSize: "0.83rem",
              lineHeight: 1.7,
              fontFamily: "monospace",
              whiteSpace: "pre-wrap",
            }}
          >
            {diffs.map(([op, text], i) => {
              if (op === -1) {
                return (
                  <span
                    key={i}
                    style={{
                      background: "rgba(239, 68, 68, 0.2)",
                      color: "#fca5a5",
                      textDecoration: "line-through",
                      padding: "1px 3px",
                      borderRadius: "3px",
                      marginRight: "2px",
                    }}
                  >
                    {text}
                  </span>
                );
              }
              if (op === 1) {
                return (
                  <span
                    key={i}
                    style={{
                      background: "rgba(16, 185, 129, 0.25)",
                      color: "#6ee7b7",
                      fontWeight: 600,
                      padding: "1px 3px",
                      borderRadius: "3px",
                      marginRight: "2px",
                    }}
                  >
                    {text}
                  </span>
                );
              }
              return <span key={i}>{text}</span>;
            })}
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div
        style={{
          padding: "0.85rem 1.25rem",
          background: "rgba(255,255,255,0.02)",
          borderTop: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.75rem",
        }}
      >
        <span style={{ fontSize: "0.74rem", color: "var(--muted)" }}>
          Accepting updates the clause in your contract and refreshes the full document text.
        </span>

        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          {onCancel && (
            <button
              onClick={onCancel}
              style={{
                background: "transparent",
                border: "1px solid var(--border)",
                color: "var(--muted)",
                padding: "0.45rem 0.9rem",
                borderRadius: "6px",
                fontSize: "0.78rem",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          )}
          <button
            onClick={() => onAccept(editedText)}
            disabled={isAccepting}
            style={{
              background: "var(--green)",
              color: "#000",
              border: "none",
              padding: "0.45rem 1.2rem",
              borderRadius: "6px",
              fontWeight: 700,
              fontSize: "0.8rem",
              cursor: isAccepting ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              opacity: isAccepting ? 0.7 : 1,
            }}
          >
            {isAccepting ? "Applying..." : "✓ Accept & Apply to Contract"}
          </button>
        </div>
      </div>
    </div>
  );
}
