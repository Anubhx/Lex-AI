const QUESTIONS = [
  ["Is this legal advice?", "No. LexAI helps you spot clauses worth questioning. Ask a lawyer before you rely on any of it."],
  ["What can I upload?", "A PDF of up to 10 MB. You can also try three sample contracts without an account."],
  ["Which law does it check against?", "The Indian Contract Act 1872 (Sections 27, 28 and 74), the Arbitration and Conciliation Act 1996 and the Indian Stamp Act 1899."],
  ["Is my contract stored?", "Yes. When you are signed in, the text and its analysis are saved to your account so you can return to them. You can delete a contract from your dashboard."],
  ["Can I change the suggested wording?", "Yes. Edit any proposed clause before you accept it."],
];

export default function Faq() {
  return (
    <section aria-labelledby="faq-title" className="mt-24">
      <h2 id="faq-title" className="faq-title">Questions people ask</h2>
      {QUESTIONS.map(([question, answer]) => (
        <details key={question} className="faq-item">
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </section>
  );
}
