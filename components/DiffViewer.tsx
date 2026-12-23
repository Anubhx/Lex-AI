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

  const marked = (side: "original" | "revised" | "both") =>
    diffs.map(([op, text], i) => {
      if (op === -1) return side === "revised" ? null : <del key={i} className="redline">{text}</del>;
      if (op === 1) return side === "original" ? null : <ins key={i} className="redline">{text}</ins>;
      return <span key={i}>{text}</span>;
    });

  return (
    <section className="rounded-lg border border-[var(--accent)] bg-[var(--sheet)]" aria-label={clauseTitle || "Clause comparison"}>
      <div className="row between p-4 border-b border-[var(--line)]">
        <h4 className="serif font-semibold">{clauseTitle || "Clause comparison"}</h4>
        <div className="row">
          <span className="small muted">{stats.deletions} characters removed, {stats.additions} added</span>
          {(["split", "unified"] as const).map((mode) => (
            <button key={mode} type="button" aria-pressed={viewMode === mode} onClick={() => setViewMode(mode)} className={`btn ${viewMode === mode ? "btn-primary" : ""}`}>
              {mode === "split" ? "Side by side" : "Unified"}
            </button>
          ))}
        </div>
      </div>

      {(rationale || complianceNotes) && (
        <div className="px-4 py-3 border-b border-[var(--line)] small stack !gap-1">
          {rationale && <p><strong>Why: </strong>{rationale}</p>}
          {complianceNotes && <p className="muted"><strong>Legal basis: </strong>{complianceNotes}</p>}
          {changesSummary && changesSummary.length > 0 && (
            <ul className="list-disc pl-5 muted">
              {changesSummary.map((change, idx) => <li key={idx}>{change}</li>)}
            </ul>
          )}
        </div>
      )}

      <div className="p-4">
        {viewMode === "split" ? (
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="small font-semibold muted mb-2">Current wording</p>
              <p className="doc">{marked("original")}</p>
            </div>
            <div>
              <div className="row between mb-2">
                <p className="small font-semibold muted">Proposed wording</p>
                <button type="button" className="link small cursor-pointer" onClick={() => setIsEditing(!isEditing)}>
                  {isEditing ? "Show changes" : "Edit"}
                </button>
              </div>
              {isEditing ? (
                <textarea aria-label="Proposed wording" value={editedText} onChange={(e) => setEditedText(e.target.value)} rows={8} className="field doc" />
              ) : (
                <p className="doc">{marked("revised")}</p>
              )}
            </div>
          </div>
        ) : (
          <p className="doc">{marked("both")}</p>
        )}
      </div>

      <div className="row between p-4 border-t border-[var(--line)]">
        <p className="small muted">Accepting updates this clause and the full document text.</p>
        <div className="row">
          {onCancel && <button type="button" className="btn" onClick={onCancel}>Cancel</button>}
          <button type="button" className="btn btn-primary" onClick={() => onAccept(editedText)} disabled={isAccepting}>
            {isAccepting ? "Applying…" : "Accept change"}
          </button>
        </div>
      </div>
    </section>
  );
}
