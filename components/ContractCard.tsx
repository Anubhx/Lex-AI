"use client";
import { useRouter } from "next/navigation";
import { Contract } from "@/types/contract";

const statusConfig: Record<string, { label: string; tag: string }> = {
  done: { label: "Analyzed", tag: "tag-ok" },
  analyzing: { label: "Analyzing", tag: "tag-low" },
  pending: { label: "Pending", tag: "tag-medium" },
  error: { label: "Failed", tag: "tag-high" },
};

export default function ContractCard({
  contract,
  onDelete,
}: {
  contract: Contract;
  onDelete: (id: string) => void;
}) {
  const router = useRouter();
  const st = statusConfig[contract.status] || statusConfig.pending;

  const level = contract.risk_score <= 3 ? "Low" : contract.risk_score <= 6 ? "Medium" : "High";

  return (
    <li className="row between border-b border-[var(--line)] px-4 py-3 last:border-b-0">
      <div className="min-w-0 flex-1 basis-60">
        <p className="serif font-semibold break-words">{contract.name}</p>
        <p className="small muted">
          {new Date(contract.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}
          {contract.status === "done" && ` · ${level} risk, ${contract.risk_score}/10`}
        </p>
      </div>
      <span className={`tag ${st.tag}`}>{st.label}</span>
      {contract.status === "done" && (
        <button type="button" className="btn btn-primary" onClick={() => router.push(`/analyze/${contract.id}`)}>View analysis</button>
      )}
      <button type="button" className="btn" aria-label={`Delete ${contract.name}`} onClick={() => onDelete(contract.id)}>Delete</button>
    </li>
  );
}
