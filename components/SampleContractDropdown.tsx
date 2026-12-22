"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const SAMPLES = [
  {
    id: "indian-employment",
    name: "Indian Employment Offer Agreement",
    tag: "Section 27 Check",
    desc: "Contains void non-compete under Section 27, Perkins Eastman arbitration violation, and 60-day limitation trap.",
  },
  {
    id: "saas-msa",
    name: "SaaS Master Services Agreement",
    tag: "Aggressive Commercial Terms",
    desc: "Uncapped customer liability vs $50 vendor cap, 36-month lock-in with 7-day auto-renewal window.",
  },
  {
    id: "mutual-nda",
    name: "Mutual Non-Disclosure Agreement (NDA)",
    tag: "Balanced Indian Jurisdiction",
    desc: "Bilateral NDA with SIAC / Bengaluru arbitration, Karnataka Stamp Act duty allocation, and trade secret rules.",
  },
];

export default function SampleContractDropdown() {
  const [loadingSample, setLoadingSample] = useState<string | null>(null);
  const router = useRouter();

  const handleSelectSample = async (sampleId: string) => {
    setLoadingSample(sampleId);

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
    <div className="card !p-0">
      <p className="serif font-semibold px-4 pt-4 pb-2">Try it on a sample contract</p>
      <ul>
        {SAMPLES.map((sample) => (
          <li key={sample.id} className="border-t border-[var(--line)]">
            <button
              type="button"
              disabled={loadingSample !== null}
              onClick={() => handleSelectSample(sample.id)}
              className="w-full text-left px-4 py-3 hover:bg-[var(--accent-soft)] disabled:cursor-wait disabled:opacity-60 cursor-pointer"
            >
              <span className="flex justify-between gap-3">
                <span className="font-semibold">{sample.name}</span>
                <span className="link small shrink-0">{loadingSample === sample.id ? "Opening…" : "Analyze"}</span>
              </span>
              <span className="block small muted mt-1">{sample.desc}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
