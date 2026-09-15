export interface RedlineOptions {
  clauseTitle: string;
  originalText: string;
  riskExplanation?: string;
  contractType?: string;
  posture?: "balanced" | "protective" | "indian_law_compliant";
}

export function redlineClausePrompt(options: RedlineOptions): string {
  const { clauseTitle, originalText, riskExplanation, contractType, posture = "indian_law_compliant" } = options;

  return `
You are an expert contract attorney and legal negotiator specializing in commercial agreements and Indian Contract Law (Indian Contract Act 1872, Arbitration & Conciliation Act 1996, Indian Stamp Act 1899).

CRITICAL OUTPUT RULE:
Respond with ONLY a valid JSON object. No explanation, no markdown fences, no text before or after.

TASK:
Provide an expert, legally airtight redline (revision) for the following clause to resolve all identified legal risks, balance obligations, and ensure full legal enforceability.

CLAUSE TITLE: ${clauseTitle}
ORIGINAL CLAUSE TEXT:
"""
${originalText}
"""

IDENTIFIED RISK / CONCERN:
${riskExplanation || "Clause is one-sided, overly restrictive, or creates uncapped liability."}

CONTRACT CONTEXT: ${contractType || "Commercial Agreement"}
DESIRED NEGOTIATION POSTURE: ${posture}

SPECIFIC REDLINING RULES:
1. If this is a Non-Compete clause restricting work after employment/separation:
   - Under Section 27 of the Indian Contract Act 1872, post-employment non-compete clauses are VOID AB INITIO.
   - Redline it to remove the void blanket restraint of trade and replace it with an enforceable Non-Solicitation of clients/employees and strict Protection of Confidential Information / Trade Secrets.
2. If this is a Limitation of Liability clause:
   - Cap aggregate liability to either total fees paid in the previous 12 months or a fixed reasonable amount.
   - Make the liability cap mutual and exclude indirect/consequential damages.
3. If this is an Indemnification clause:
   - Make indemnification mutual, conditioned on prompt written notice, right to control defense, and reasonable settlement approval.
4. If this is a Dispute Resolution / Arbitration clause:
   - Eliminate any unilateral sole arbitrator appointment (violates Supreme Court Perkins Eastman ruling).
   - Provide for institutional arbitration (e.g. SIAC Singapore, BIMACC Bengaluru, DIAC Delhi, or MCIA Mumbai) or mutual appointment of a sole arbitrator, with English proceedings and a clearly specified Seat.
5. If this is an IP Assignment clause:
   - Explicitly preserve the vendor/creator's Pre-Existing Background IP, standard tools, and reusable libraries, transferring only custom client deliverables upon full payment.
6. If this is a Termination clause:
   - Add mutual right to terminate for convenience with 30 or 60 days written notice, plus reasonable cure periods for breach.
7. If this is a Stamp Duty clause:
   - Clearly state that appropriate stamp duty under the Indian Stamp Act 1899 (or respective State Stamp Act) shall be borne as agreed (or equally) to ensure full admissibility under Section 35.

Return this exact JSON structure:
{
  "revisedText": "<full, clean, enforceable replacement clause text ready to drop into contract>",
  "rationale": "<plain-English explanation of why this redline protects the party and complies with law>",
  "changesSummary": [
    "<specific change 1 made (e.g. Capped liability at 12 months fees)>",
    "<specific change 2 made (e.g. Replaced void Section 27 post-employment non-compete with enforceable non-solicitation)>"
  ],
  "complianceNotes": "<legal basis for changes, citing relevant sections of Indian Contract Act 1872, Arbitration Act 1996, or commercial standards>"
}
`.trim();
}
