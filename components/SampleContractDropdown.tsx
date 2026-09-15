"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const SAMPLES = [
  {
    id: "indian-employment",
    name: "Indian Employment Offer Agreement",
    tag: "Section 27 Check",
    icon: "🇮🇳",
    desc: "Contains void non-compete under Section 27, Perkins Eastman arbitration violation, and 60-day limitation trap.",
  },
  {
    id: "saas-msa",
    name: "SaaS Master Services Agreement",
    tag: "Aggressive Commercial Terms",
    icon: "☁️",
    desc: "Uncapped customer liability vs $50 vendor cap, 36-month lock-in with 7-day auto-renewal window.",
  },
  {
    id: "mutual-nda",
    name: "Mutual Non-Disclosure Agreement (NDA)",
    tag: "Balanced Indian Jurisdiction",
    icon: "🤝",
    desc: "Bilateral NDA with SIAC / Bengaluru arbitration, Karnataka Stamp Act duty allocation, and trade secret rules.",
  },
];

export default function SampleContractDropdown() {
  const [loadingSample, setLoadingSample] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const handleSelectSample = async (sampleId: string) => {
    setLoadingSample(sampleId);
    setIsOpen(false);

    try {
      const res = await fetch("/api/contracts/sample", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sampleId }),
      });

      const data = await res.json();
      if (data.contractId) {
        // Store in sessionStorage as fallback cache for instantaneous rendering
        if (data.analysis && data.contract) {
          sessionStorage.setItem(`contract_${data.contractId}`, JSON.stringify(data));
        }
        router.push(`/analyze/${data.contractId}`);
      }
    } catch (err) {
      console.error("Failed to load sample:", err);
    } finally {
      setLoadingSample(null);
    }
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0.75rem 1rem",
          background: "rgba(255, 255, 255, 0.03)",
          border: "1px solid var(--border)",
          borderRadius: "10px",
          cursor: "pointer",
          transition: "all 0.2s",
        }}
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--green-border)")}
        onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <span style={{ fontSize: "1rem" }}>⚡</span>
          <div style={{ textAlign: "left" }}>
            <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text)" }}>
              {loadingSample ? "Loading Sample Agreement..." : "Instant 1-Click Test: Choose a Sample Contract"}
            </span>
            <p style={{ fontSize: "0.7rem", color: "var(--muted)", margin: "2px 0 0 0" }}>
              Test live AI redlining, Indian Contract Act checks, & DOCX export at $0 cost
            </p>
          </div>
        </div>

        <span style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{isOpen ? "▲" : "▼"}</span>
      </div>

      {isOpen && (
        <div
          className="glass"
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: 0,
            right: 0,
            zIndex: 40,
            borderRadius: "12px",
            border: "1px solid var(--green-border)",
            background: "rgba(8, 12, 14, 0.98)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.8)",
            overflow: "hidden",
            padding: "0.4rem",
          }}
        >
          {SAMPLES.map((sample) => (
            <div
              key={sample.id}
              onClick={() => handleSelectSample(sample.id)}
              style={{
                padding: "0.85rem 1rem",
                borderRadius: "8px",
                cursor: "pointer",
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: "1rem",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(16, 185, 129, 0.08)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <div style={{ display: "flex", gap: "0.75rem" }}>
                <span style={{ fontSize: "1.2rem", marginTop: "2px" }}>{sample.icon}</span>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.2rem" }}>
                    <span style={{ fontWeight: 600, fontSize: "0.85rem", color: "var(--text)" }}>
                      {sample.name}
                    </span>
                    <span
                      style={{
                        fontSize: "0.65rem",
                        padding: "0.1rem 0.4rem",
                        borderRadius: "4px",
                        background: "var(--green-glow)",
                        color: "var(--green)",
                        border: "1px solid var(--green-border)",
                        fontWeight: 600,
                      }}
                    >
                      {sample.tag}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.75rem", color: "var(--muted)", lineHeight: 1.4 }}>
                    {sample.desc}
                  </p>
                </div>
              </div>

              <span
                style={{
                  fontSize: "0.75rem",
                  color: "var(--green)",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  marginTop: "4px",
                }}
              >
                {loadingSample === sample.id ? "Analyzing..." : "Analyze →"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
