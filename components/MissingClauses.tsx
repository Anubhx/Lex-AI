export default function MissingClauses({ clauses }: { clauses: string[] }) {
  if (!clauses || clauses.length === 0)
    return <p className="card text-center font-semibold">All standard clauses are present.</p>;

  return (
    <div className="card">
      <h2 className="text-xl font-semibold">
        {clauses.length} missing clause{clauses.length !== 1 ? "s" : ""}
      </h2>
      <ul className="mt-3">
        {clauses.map((clause, i) => (
          <li key={i} className="border-t border-[var(--line)] py-2">{clause}</li>
        ))}
      </ul>
    </div>
  );
}
