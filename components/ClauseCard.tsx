"use client";
import { useState } from "react";
import { Clause, RedlineSuggestion } from "@/types/contract";
import DiffViewer from "./DiffViewer";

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
    <div className="card">
      <div className="row between">
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)} className="flex-1 min-w-48 text-left row cursor-pointer">
          <span className={`tag ${isNegotiated ? "tag-ok" : `tag-${clause.risk}`}`}>{isNegotiated ? "Negotiated" : `${clause.risk} risk`}</span>
          <span className="serif font-semibold">{clause.title}</span>
          <span className="small muted">{expanded ? "Hide" : "Show"}</span>
        </button>
        {clause.risk !== "low" && !isNegotiated && (
          <button type="button" className="btn" onClick={handleFetchRedline} disabled={loadingRedline}>
            {loadingRedline ? "Drafting…" : "Draft redline"}
          </button>
        )}
      </div>

      {expanded && (
        <div className="stack mt-4">
          <p className="small muted">{clause.explanation}</p>
          {clause.indian_law_notes && (
            <p className="note note-warn"><strong>Indian Contract Act: </strong>{clause.indian_law_notes}</p>
          )}
          <p className="doc quote">{clause.content}</p>
          {clause.recommendation && !isNegotiated && (
            <p className="small"><strong>Suggested change: </strong>{clause.recommendation}</p>
          )}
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
