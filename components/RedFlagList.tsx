"use client";
import { useState } from "react";
import { RedFlag, RedlineSuggestion } from "@/types/contract";
import DiffViewer from "./DiffViewer";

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
    return <p className="card text-center font-semibold">No major red flags found.</p>;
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
    <div className="stack">
      {flags.map((flag, i) => {
        const isApplied = appliedFlags[i];
        const isDiffOpen = activeDiffFlagIndex === i;
        const isLoading = loadingFlagIndex === i;

        return (
          <article key={i} className="card stack">
            <div className="row">
              <span className={`tag ${isApplied ? "tag-ok" : `tag-${flag.severity}`}`}>{isApplied ? "Fixed" : `${flag.severity} risk`}</span>
              <h3 className="font-semibold">{flag.title}</h3>
            </div>
            {flag.indian_law_violation && flag.indian_law_violation !== "N/A" && (
              <p className="small font-semibold text-[var(--red)]">{flag.indian_law_violation}</p>
            )}
            <p className="small muted">{flag.description}</p>
            {flag.quote && <blockquote className="doc quote">&ldquo;{flag.quote}&rdquo;</blockquote>}
            {flag.recommendation && (
              <div className="row between border-t border-[var(--line)] pt-3">
                <p className="small flex-1 min-w-52"><strong>Recommendation: </strong>{flag.recommendation}</p>
                {!isApplied && (
                  <button type="button" className="btn" aria-expanded={isDiffOpen} onClick={() => handleFixRisk(i, flag)} disabled={isLoading}>
                    {isLoading ? "Drafting…" : isDiffOpen ? "Hide redline" : "Draft redline"}
                  </button>
                )}
              </div>
            )}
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
          </article>
        );
      })}
    </div>
  );
}
