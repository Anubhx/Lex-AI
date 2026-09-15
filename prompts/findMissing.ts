export function findMissingPrompt(contractText: string): string {
  return `
You are a legal compliance specialist who ensures contracts have all standard protective clauses under both international commercial standards and Indian Contract Law.

CRITICAL OUTPUT RULE:
Respond with ONLY a valid JSON array of strings. No markdown, no code fences, no explanation.

CONTRACT TEXT:
${contractText}

Check if the following standard protective clauses are present. Return ONLY the ones that are MISSING:

CHECKLIST:
- Limitation of Liability (Mutual cap)
- Mutual Indemnification
- Force Majeure
- Governing Law & Clear Jurisdiction (e.g. Indian law / courts of Bengaluru, Delhi, or Mumbai)
- Dispute Resolution & Seat of Arbitration (e.g. SIAC, BIMACC Bengaluru, or DIAC Delhi)
- Stamp Duty Payment & Admissibility Clause (Indian Stamp Act 1899)
- Confidentiality / NDA with standard exclusions
- Intellectual Property Ownership (Carve-out for Pre-existing / Background IP)
- Mutual Termination for Convenience (with reasonable notice)
- Payment Terms & Currency Specifications
- Warranty Disclaimer & Remedy Limitation
- Entire Agreement / Integration Clause
- Severability Clause (Crucial to sever void Section 27 restraints without voiding agreement)
- Waiver Clause
- Notice Requirements (Email & Registered Post)
- Non-Solicitation (Limited in scope and duration)
- Data Protection & Privacy (DPDP Act 2023 / GDPR)
- Audit Rights & Dispute Escalation Procedure

Return format:
["Missing Clause 1", "Missing Clause 2", ...]

If nothing is missing return an empty array: []
`.trim();
}