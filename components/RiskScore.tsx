export default function RiskScore({ score }: { score: number }) {
  const level = score <= 3 ? "low" : score <= 6 ? "medium" : "high";
  const color = level === "low" ? "var(--green)" : level === "medium" ? "var(--amber)" : "var(--red)";

  return (
    <div className="card">
      <p className="row between">
        <span>
          <span className="small muted">Risk score </span>
          <span className="serif text-4xl font-semibold" style={{ color }}>{score}</span>
          <span className="muted"> / 10</span>
        </span>
        <span className={`tag ${level === "low" ? "tag-ok" : `tag-${level}`}`}>{level} risk</span>
      </p>
      <div className="meter mt-3" aria-hidden="true">
        {Array.from({ length: 10 }).map((_, i) => (
          <span key={i} style={i < score ? { background: color } : undefined} />
        ))}
      </div>
    </div>
  );
}
