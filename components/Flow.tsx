import Play from "./Play";

const rule = (y: number, w = 150, delay = 0) => (
  <rect key={y} className="m-grow" style={{ "--d": `${delay}ms` } as React.CSSProperties} x="24" y={y} width={w} height="7" rx="2" fill="var(--line)" />
);
const at = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

function Page({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 200 240" className="w-full max-w-[220px] mx-auto" aria-hidden="true">
      <rect x="1" y="1" width="198" height="238" rx="6" fill="var(--sheet)" stroke="var(--line)" />
      {children}
    </svg>
  );
}

export default function Flow() {
  return (
    <section aria-labelledby="flow-title" className="mt-24">
      <h2 id="flow-title" className="text-3xl font-semibold">One clause, start to finish</h2>
      <Play className="mt-8">
        <ol className="grid gap-10 sm:grid-cols-3">
          <li>
            <Page>
              {[32, 50, 68, 86].map((y, i) => rule(y, 150 - (i % 2) * 30, i * 90))}
              {[116, 134, 152].map((y, i) => rule(y, 140 - i * 12, 360 + i * 90))}
              {[182, 200].map((y, i) => rule(y, 120 + i * 20, 630 + i * 90))}
            </Page>
            <h3 className="serif font-semibold text-lg mt-4">Upload the contract</h3>
            <p className="small muted">A PDF, or one of the three samples.</p>
          </li>
          <li>
            <Page>
              {[32, 50, 68, 86, 182, 200].map((y, i) => rule(y, 150 - (i % 2) * 30))}
              <rect className="m-rise" style={at(1100)} x="14" y="104" width="172" height="66" rx="4" fill="var(--red-soft)" />
              {[116, 134, 152].map((y) => rule(y, 140))}
              {[119, 137, 155].map((y, i) => (
                <path key={y} className="m-draw" style={at(1400 + i * 250)} pathLength={1} d={`M22 ${y}H168`} stroke="var(--red)" strokeWidth="2.5" />
              ))}
            </Page>
            <h3 className="serif font-semibold text-lg mt-4">See what is risky</h3>
            <p className="small muted">Flagged clauses are quoted, with the law they run into.</p>
          </li>
          <li>
            <Page>
              {[32, 50, 68, 86, 182].map((y, i) => rule(y, 150 - (i % 2) * 30))}
              {[116, 134, 152].map((y, i) => (
                <rect key={y} className="m-grow" style={at(2300 + i * 220)} x="24" y={y} width={140 - i * 16} height="7" rx="2" fill="var(--green)" />
              ))}
              <g className="m-pop" style={at(3100)}>
                <rect x="118" y="198" width="66" height="28" rx="5" fill="var(--accent)" />
                <text x="151" y="217" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">.docx</text>
              </g>
            </Page>
            <h3 className="serif font-semibold text-lg mt-4">Accept, then export</h3>
            <p className="small muted">Edit the new wording and download it as a Word file.</p>
          </li>
        </ol>
      </Play>
    </section>
  );
}
