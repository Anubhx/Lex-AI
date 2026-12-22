"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import ContractCard from "@/components/ContractCard";
import UploadZone from "@/components/UploadZone";
import { Contract } from "@/types/contract";

export default function DashboardPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchContracts(); }, []);

  const fetchContracts = async () => {
    try {
      const res = await fetch("/api/contracts/list");
      const data = await res.json();
      setContracts(data.contracts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this contract?")) return;
    await fetch(`/api/contracts/${id}`, { method: "DELETE" });
    setContracts(contracts.filter((c) => c.id !== id));
  };

  return (
    <main className="min-h-screen">
      <nav className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand flex items-center gap-2"><img src="/logo.svg" alt="" width={28} height={28} />LexAI</Link>
          <UserButton />
        </div>
      </nav>

      <div className="mx-auto max-w-[55rem] px-5 py-10">
        <h1 className="text-3xl font-semibold mb-6">My contracts</h1>
        <div className="mb-10"><UploadZone /></div>

        {loading ? (
          <p role="status" className="card muted text-center">Loading your contracts…</p>
        ) : contracts.length === 0 ? (
          <p className="card muted text-center">No contracts yet. Upload one above or open a sample.</p>
        ) : (
          <>
            <h2 className="text-xl font-semibold mb-3">{contracts.length} contract{contracts.length !== 1 ? "s" : ""}</h2>
            <ul className="card !p-0">
              {contracts.map((contract) => (
                <ContractCard key={contract.id} contract={contract} onDelete={handleDelete} />
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}
