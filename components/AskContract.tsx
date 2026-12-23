"use client";
import { useState } from "react";

const suggestions = [
  "What are the payment terms?",
  "Can I terminate this contract?",
  "Who owns the intellectual property?",
  "What happens if there is a dispute?",
];

export default function AskContract({ contractId }: { contractId: string }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAsk = async () => {
    if (question.trim().length < 5) return;
    setLoading(true);
    setError("");
    setAnswer("");

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contractId, question }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Failed to get answer."); return; }
      setAnswer(data.answer);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="stack">
      <div className="card">
        <label htmlFor="ask" className="serif font-semibold text-lg">Ask about this contract</label>
        <div className="flex gap-2 mt-3">
          <input id="ask" type="text" value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !loading && handleAsk()}
            placeholder="What are the payment terms?"
            className="field min-w-0 flex-1"
          />
          <button type="button" className="btn btn-primary" onClick={handleAsk} disabled={loading || question.trim().length < 5}>
            {loading ? "Asking…" : "Ask"}
          </button>
        </div>
        <div className="row mt-3">
          {suggestions.map(q => (
            <button key={q} type="button" className="btn !font-normal !text-xs" onClick={() => setQuestion(q)}>{q}</button>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="note note-error">{error}</p>}

      {answer && (
        <div className="card">
          <h3 className="font-semibold mb-2">Answer</h3>
          <p className="leading-relaxed whitespace-pre-wrap">{answer}</p>
        </div>
      )}
    </div>
  );
}
