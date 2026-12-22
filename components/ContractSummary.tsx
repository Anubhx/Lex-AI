export default function ContractSummary({ summary }: { summary: string }) {
  return (
    <div className="card">
      <h2 className="text-xl font-semibold mb-2">Plain English summary</h2>
      <p className="leading-relaxed">{summary}</p>
    </div>
  );
}
