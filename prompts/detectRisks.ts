export function detectRisksPrompt(contractText: string): string {
  return `
You are a legal risk specialist and contract attorney specializing in commercial agreements and Indian Contract Law (Indian Contract Act 1872, Arbitration & Conciliation Act 1996, Indian Stamp Act 1899).

CRITICAL OUTPUT RULE:
Respond with ONLY a valid JSON array. No markdown, no code fences, no explanation.

CONTRACT TEXT:
${contractText}

Identify ALL risk factors and return this structure:
[
  {
    "title": "<short descriptive title of the risk>",
    "description": "<detailed explanation of why this is dangerous, what could happen, and who it disadvantages>",
    "severity": "<low|medium|high>",
    "quote": "<verbatim quote from contract>",
    "recommendation": "<what should be changed, replaced, or negotiated to protect the party>",
    "indian_law_violation": "<specific violation under Indian Contract Act e.g. Section 27 (Non-Compete), Section 28 (Legal Restraint), Section 74 (Penalties), Section 35 Stamp Act (Inadmissibility), or N/A>"
  }
]

CHECK FOR THESE SPECIFIC RISKS (INCLUDING INDIAN CONTRACT LAW):
1. Non-compete clauses under Section 27 Indian Contract Act 1872 (post-employment non-competes are void ab initio in India)
2. Clauses curtailing statutory limitation period or restraining legal proceedings under Section 28
3. Unilateral appointment of sole arbitrator (void under Indian Supreme Court Perkins Eastman precedent)
4. Missing Stamp Duty / e-stamping clause causing inadmissibility in evidence under Section 35 Indian Stamp Act
5. Punitive penalties or unreasonable liquidated damages under Section 74
6. Uncapped liability or one-sided broad indemnification
7. Automatic renewal clauses with short opt-out windows
8. One-sided termination rights (e.g. only one party can terminate for convenience)
9. Broad IP assignment (assigning background IP or moral rights you shouldn't)
10. Vague or unfavorable payment and audit terms
11. Unilateral contract modification rights
12. Missing limitation of liability or exclusion of consequential damages
13. Unfavorable governing law or foreign jurisdiction without mutual dispute mechanism
14. Overly broad non-solicitation or perpetual confidentiality
15. Missing force majeure protection or narrow definition

If no risks found for a category, skip it. Only return real risks found in the text.
`.trim();
}