"use client";
import { IndianLawCompliance } from "@/types/contract";

export default function IndianComplianceAudit({
  compliance,
  onFixNonCompete,
}: {
  compliance?: IndianLawCompliance;
  onFixNonCompete?: () => void;
}) {
  if (!compliance) {
    return <p className="card text-center muted">No Indian Contract Act audit is available for this agreement.</p>;
  }

  const isVoid = compliance.overall_status === "void_terms_found";
  const hasRisk = compliance.overall_status === "risk_detected";

  const checks = [
    {
      title: "Section 27: non-compete restraint",
      ok: compliance.non_compete_valid,
      tone: "tag-high",
      label: compliance.non_compete_valid ? "Valid or exempt" : "Void from the start",
      notes: compliance.non_compete_notes,
    },
    {
      title: "Arbitration and jurisdiction (1996 Act)",
      ok: compliance.arbitration_valid,
      tone: "tag-medium",
      label: compliance.arbitration_valid ? "Valid mechanism" : "Needs review",
      notes: compliance.arbitration_notes,
    },
    {
      title: "Stamp duty and admissibility",
      ok: compliance.stamp_duty_status === "compliant",
      tone: compliance.stamp_duty_status === "admissibility_risk" ? "tag-high" : "tag-medium",
      label: compliance.stamp_duty_status === "compliant" ? "Clause present" : "Stamping needed",
      notes: compliance.stamp_duty_notes,
    },
    {
      title: "Section 28: legal proceedings",
      ok: compliance.section_28_valid,
      tone: "tag-high",
      label: compliance.section_28_valid ? "Limitation period respected" : "Limitation period cut short",
      notes: compliance.section_28_valid
        ? "No clause cuts short the 3-year period to file claims under the Limitation Act 1963."
        : "Contains clauses that end rights before the 3-year limitation period, which are void under Section 28.",
    },
  ];

  return (
    <div className="card">
      <div className="row between">
        <h2 className="text-xl font-semibold">Indian Contract Act audit</h2>
        <span className={`tag ${isVoid ? "tag-high" : hasRisk ? "tag-medium" : "tag-ok"}`}>
          {isVoid ? "Void terms found" : hasRisk ? "Risks found" : "No issues found"}
        </span>
      </div>
      <p className="small muted mt-2">
        Checked against the Indian Contract Act 1872 (Sections 27, 28, 74), the Arbitration and Conciliation Act 1996 and the Indian Stamp Act 1899.
      </p>

      <dl className="mt-4">
        {checks.map((c) => (
          <div key={c.title} className="border-t border-[var(--line)] py-3">
            <dt className="row between">
              <span className="font-semibold">{c.title}</span>
              <span className={`tag ${c.ok ? "tag-ok" : c.tone}`}>{c.label}</span>
            </dt>
            <dd className="small muted mt-1">{c.notes}</dd>
          </div>
        ))}
      </dl>

      {!compliance.non_compete_valid && onFixNonCompete && (
        <button type="button" className="btn" onClick={onFixNonCompete}>Redline the non-compete</button>
      )}

      {compliance.remedies && compliance.remedies.length > 0 && (
        <div className="border-t border-[var(--line)] mt-4 pt-4">
          <h3 className="font-semibold">What to change</h3>
          <ol className="list-decimal pl-5 mt-2 small stack !gap-1">
            {compliance.remedies.map((remedy, idx) => <li key={idx}>{remedy}</li>)}
          </ol>
        </div>
      )}
    </div>
  );
}
