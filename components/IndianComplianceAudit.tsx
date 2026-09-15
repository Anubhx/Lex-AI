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
    return (
      <div className="glass" style={{ borderRadius: "14px", padding: "2rem", textAlign: "center" }}>
        <p style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
          Indian Contract Act compliance audit not available for this agreement.
        </p>
      </div>
    );
  }

  const isVoid = compliance.overall_status === "void_terms_found";
  const hasRisk = compliance.overall_status === "risk_detected";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* Top Banner */}
      <div
        className="glass"
        style={{
          borderRadius: "14px",
          padding: "1.5rem",
          border: `1px solid ${isVoid ? "rgba(239, 68, 68, 0.3)" : hasRisk ? "rgba(245, 158, 11, 0.3)" : "rgba(16, 185, 129, 0.3)"}`,
          background: isVoid
            ? "rgba(239, 68, 68, 0.05)"
            : hasRisk
            ? "rgba(245, 158, 11, 0.05)"
            : "rgba(16, 185, 129, 0.05)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <span style={{ fontSize: "1.3rem" }}>{isVoid ? "⚠️" : hasRisk ? "⚡" : "🛡️"}</span>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700 }}>
              Indian Contract Law & Enforceability Audit
            </h3>
          </div>
          <span
            style={{
              fontSize: "0.72rem",
              fontWeight: 700,
              padding: "0.25rem 0.75rem",
              borderRadius: "100px",
              background: isVoid ? "rgba(239, 68, 68, 0.15)" : hasRisk ? "rgba(245, 158, 11, 0.15)" : "rgba(16, 185, 129, 0.15)",
              color: isVoid ? "#ef4444" : hasRisk ? "#f59e0b" : "#10b981",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            {isVoid ? "Void Terms Detected" : hasRisk ? "Legal Risks Found" : "Fully Compliant"}
          </span>
        </div>
        <p style={{ fontSize: "0.82rem", color: "var(--muted)", lineHeight: 1.6, margin: 0 }}>
          Evaluated against the Indian Contract Act 1872 (Sections 27, 28, 74), Arbitration & Conciliation Act 1996, and Indian Stamp Act 1899.
        </p>
      </div>

      {/* Compliance Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "1rem" }}>
        {/* Section 27 Non-Compete Card */}
        <div
          className="glass"
          style={{
            borderRadius: "14px",
            padding: "1.4rem",
            borderLeft: `4px solid ${compliance.non_compete_valid ? "#10b981" : "#ef4444"}`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.6rem" }}>
            <h4 style={{ fontWeight: 600, fontSize: "0.9rem" }}>Section 27 — Non-Compete Restraint</h4>
            <span
              style={{
                fontSize: "0.68rem",
                fontWeight: 600,
                padding: "0.15rem 0.5rem",
                borderRadius: "4px",
                background: compliance.non_compete_valid ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
                color: compliance.non_compete_valid ? "#10b981" : "#ef4444",
              }}
            >
              {compliance.non_compete_valid ? "Valid / Exempt" : "VOID AB INITIO"}
            </span>
          </div>
          <p style={{ color: "var(--muted)", fontSize: "0.8rem", lineHeight: 1.6, marginBottom: "0.75rem" }}>
            {compliance.non_compete_notes}
          </p>
          {!compliance.non_compete_valid && onFixNonCompete && (
            <button
              onClick={onFixNonCompete}
              style={{
                background: "rgba(239, 68, 68, 0.15)",
                color: "#fca5a5",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                padding: "0.35rem 0.75rem",
                borderRadius: "6px",
                fontSize: "0.75rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              ✨ Redline to Enforceable Non-Solicitation
            </button>
          )}
        </div>

        {/* Dispute Resolution & Arbitration Card */}
        <div
          className="glass"
          style={{
            borderRadius: "14px",
            padding: "1.4rem",
            borderLeft: `4px solid ${compliance.arbitration_valid ? "#10b981" : "#f59e0b"}`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.6rem" }}>
            <h4 style={{ fontWeight: 600, fontSize: "0.9rem" }}>Arbitration & Jurisdiction (1996 Act)</h4>
            <span
              style={{
                fontSize: "0.68rem",
                fontWeight: 600,
                padding: "0.15rem 0.5rem",
                borderRadius: "4px",
                background: compliance.arbitration_valid ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)",
                color: compliance.arbitration_valid ? "#10b981" : "#f59e0b",
              }}
            >
              {compliance.arbitration_valid ? "Valid Mechanism" : "Review Required"}
            </span>
          </div>
          <p style={{ color: "var(--muted)", fontSize: "0.8rem", lineHeight: 1.6, margin: 0 }}>
            {compliance.arbitration_notes}
          </p>
        </div>

        {/* Stamp Duty & Section 35 Card */}
        <div
          className="glass"
          style={{
            borderRadius: "14px",
            padding: "1.4rem",
            borderLeft: `4px solid ${
              compliance.stamp_duty_status === "compliant"
                ? "#10b981"
                : compliance.stamp_duty_status === "admissibility_risk"
                ? "#ef4444"
                : "#f59e0b"
            }`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.6rem" }}>
            <h4 style={{ fontWeight: 600, fontSize: "0.9rem" }}>Stamp Duty & Evidence Admissibility</h4>
            <span
              style={{
                fontSize: "0.68rem",
                fontWeight: 600,
                padding: "0.15rem 0.5rem",
                borderRadius: "4px",
                background:
                  compliance.stamp_duty_status === "compliant"
                    ? "rgba(16,185,129,0.1)"
                    : "rgba(245,158,11,0.1)",
                color:
                  compliance.stamp_duty_status === "compliant"
                    ? "#10b981"
                    : "#f59e0b",
              }}
            >
              {compliance.stamp_duty_status === "compliant" ? "Stamped / Clause Present" : "Stamp Action Needed"}
            </span>
          </div>
          <p style={{ color: "var(--muted)", fontSize: "0.8rem", lineHeight: 1.6, margin: 0 }}>
            {compliance.stamp_duty_notes}
          </p>
        </div>

        {/* Section 28 Limitation Card */}
        <div
          className="glass"
          style={{
            borderRadius: "14px",
            padding: "1.4rem",
            borderLeft: `4px solid ${compliance.section_28_valid ? "#10b981" : "#ef4444"}`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.6rem" }}>
            <h4 style={{ fontWeight: 600, fontSize: "0.9rem" }}>Section 28 — Legal Proceedings</h4>
            <span
              style={{
                fontSize: "0.68rem",
                fontWeight: 600,
                padding: "0.15rem 0.5rem",
                borderRadius: "4px",
                background: compliance.section_28_valid ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
                color: compliance.section_28_valid ? "#10b981" : "#ef4444",
              }}
            >
              {compliance.section_28_valid ? "Statutory Period Respected" : "Limitation Curtailed"}
            </span>
          </div>
          <p style={{ color: "var(--muted)", fontSize: "0.8rem", lineHeight: 1.6, margin: 0 }}>
            {compliance.section_28_valid
              ? "No clauses unlawfully curtailing the 3-year statutory period to file claims under Limitation Act 1963."
              : "Contains clauses extinguishing rights before the 3-year limitation period, which are void under Section 28."}
          </p>
        </div>
      </div>

      {/* Recommended Remedies */}
      {compliance.remedies && compliance.remedies.length > 0 && (
        <div className="glass" style={{ borderRadius: "14px", padding: "1.5rem" }}>
          <h4 style={{ fontWeight: 600, fontSize: "0.9rem", marginBottom: "0.75rem", color: "var(--text)" }}>
            ⚡ Actionable Remedies for Full Indian Legal Enforceability:
          </h4>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {compliance.remedies.map((remedy, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.6rem",
                  fontSize: "0.82rem",
                  color: "var(--muted)",
                  lineHeight: 1.5,
                }}
              >
                <span style={{ color: "var(--green)", fontWeight: 700 }}>✓</span>
                <span>{remedy}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
