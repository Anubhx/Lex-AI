import { Analysis } from "@/types/contract";

export interface SampleContractData {
  id: string;
  name: string;
  category: string;
  description: string;
  badge: string;
  text: string;
  defaultAnalysis: Omit<Analysis, "id" | "contract_id" | "created_at">;
}

export const SAMPLE_CONTRACTS: Record<string, SampleContractData> = {
  "saas-msa": {
    id: "saas-msa",
    name: "SaaS Master Services Agreement",
    category: "Commercial & Cloud Services",
    badge: "High Risk Flags",
    description: "Cloud subscription agreement with uncapped liability, 7-day auto-renewal trap, and unilateral amendment rights.",
    text: `MASTER SERVICES AGREEMENT (SaaS)

This Master Services Agreement ("Agreement") is made and entered into as of January 15, 2026 ("Effective Date"), by and between CloudMatrix Solutions Inc. ("Vendor"), and Acme Enterprises Ltd. ("Customer").

1. SUBSCRIPTION SERVICES & SLA
Vendor shall make available to Customer its proprietary CloudMatrix Enterprise SaaS platform. Vendor commits to a commercially reasonable 99.0% service uptime measured quarterly, excluding scheduled maintenance. Scheduled maintenance may be conducted at Vendor's sole discretion with two (2) hours prior email notice.

2. FEES AND PAYMENT TERMS
Customer shall pay all subscription fees specified in the Order Form annually in advance. All amounts are non-refundable. In the event Customer disputes any invoice, Customer must notify Vendor in writing within five (5) business days of receipt; otherwise, such invoice is deemed irrefutably accepted. Late payments shall incur interest at 2.5% per month or the maximum rate permissible by law.

3. TERM AND AUTOMATIC RENEWAL
The initial term shall be thirty-six (36) months from the Effective Date. This Agreement shall automatically renew for successive thirty-six (36) month terms unless Customer provides written notice of non-renewal at least seven (7) days prior to the expiration of the then-current term. Pricing for renewal terms may increase by up to 25% at Vendor's sole discretion without prior notice.

4. UNILATERAL AMENDMENT OF TERMS
Vendor reserves the right to modify, amend, or update these terms, SLA policies, and feature availability at any time by posting notice on Vendor's website. Customer's continued use of the platform shall constitute unconditional acceptance of any such modifications.

5. INTELLECTUAL PROPERTY & DATA RIGHTS
Vendor retains all right, title, and interest in and to the platform. Customer hereby grants Vendor a perpetual, irrevocable, royalty-free, worldwide license to ingest, aggregate, fine-tune AI models upon, and commercially exploit Customer data and derived metadata without restriction. Customer assigns all moral rights and derivative works created in connection with platform usage to Vendor.

6. INDEMNIFICATION (ONE-SIDED)
Customer shall defend, indemnify, and hold harmless Vendor, its affiliates, directors, officers, and employees from and against any and all claims, damages, liabilities, costs, and expenses (including attorneys' fees) arising out of or related to Customer's use of the platform, Customer data, or alleged violation of third-party rights. Vendor offers no indemnification of any kind to Customer.

7. LIMITATION OF LIABILITY
TO THE MAXIMUM EXTENT PERMITTED BY LAW, IN NO EVENT SHALL VENDOR BE LIABLE FOR ANY CONSEQUENTIAL, INCIDENTAL, SPECIAL, OR PUNITIVE DAMAGES, LOSS OF PROFITS, LOSS OF DATA, OR BUSINESS INTERRUPTION. VENDOR'S TOTAL AGGREGATE LIABILITY ARISING OUT OF OR RELATED TO THIS AGREEMENT SHALL BE STRICTLY CAPPED AT FIFTY DOLLARS ($50.00 USD). CUSTOMER'S LIABILITY UNDER THIS AGREEMENT IS ENTIRELY UNCAPPED.

8. TERMINATION
Vendor may terminate this Agreement immediately for convenience without penalty or refund. Customer may only terminate for cause if Vendor material breaches this Agreement and fails to cure within ninety (90) days following certified written notice.

9. GOVERNING LAW & DISPUTE RESOLUTION
This Agreement shall be governed by the laws of the State of Delaware, USA, without regard to conflict of law principles. Any dispute shall be resolved by binding arbitration in Wilmington, Delaware, before a single arbitrator selected solely by Vendor. Customer waives all rights to participate in class actions.`,
    defaultAnalysis: {
      summary: "This is an aggressive SaaS Master Services Agreement drafted overwhelmingly in favor of CloudMatrix Solutions (Vendor). It binds Acme Enterprises to a 3-year term with an automatic 3-year renewal trap triggered if non-renewal notice is not sent within an absurdly narrow 7-day window. It imposes completely one-sided indemnification on the Customer, restricts Vendor's total liability to just $50 while Customer liability is uncapped, and gives Vendor unilateral rights to change terms and exploit Customer data for AI training.",
      risk_score: 9,
      red_flags: [
        {
          title: "Asymmetrical Liability Limitation ($50 Vendor Cap vs Uncapped Customer)",
          description: "Vendor caps its entire liability at an illusory $50 USD while Customer has completely uncapped liability for all damages, including broad indemnification.",
          severity: "high",
          quote: "VENDOR'S TOTAL AGGREGATE LIABILITY ARISING OUT OF OR RELATED TO THIS AGREEMENT SHALL BE STRICTLY CAPPED AT FIFTY DOLLARS ($50.00 USD). CUSTOMER'S LIABILITY UNDER THIS AGREEMENT IS ENTIRELY UNCAPPED.",
          recommendation: "Establish a mutual liability cap equal to 12 months fees paid. Strike the $50 nominal liability cap.",
          indian_law_violation: "N/A"
        },
        {
          title: "Aggressive Auto-Renewal Trap (3-Year Lock-in with 7-Day Notice)",
          description: "Contract automatically locks Customer into another 36-month term with up to 25% price hike unless notice is served in a narrow 7-day window.",
          severity: "high",
          quote: "This Agreement shall automatically renew for successive thirty-six (36) month terms unless Customer provides written notice of non-renewal at least seven (7) days prior to the expiration of the then-current term.",
          recommendation: "Provide standard 30-day or 60-day notice period for renewal, limit renewal term to 1 year, and cap price increases to CPI or 5%.",
          indian_law_violation: "N/A"
        },
        {
          title: "One-Sided Customer Indemnification",
          description: "Customer indemnifies Vendor for all use, but Vendor provides zero IP infringement indemnification to protect Customer.",
          severity: "high",
          quote: "Customer shall defend, indemnify, and hold harmless Vendor... Vendor offers no indemnification of any kind to Customer.",
          recommendation: "Demand mutual indemnification including standard IP infringement defense from Vendor.",
          indian_law_violation: "N/A"
        },
        {
          title: "Unilateral Arbitrator Appointment",
          description: "Arbitration clause grants Vendor sole discretion to select the single arbitrator.",
          severity: "medium",
          quote: "Any dispute shall be resolved by binding arbitration in Wilmington, Delaware, before a single arbitrator selected solely by Vendor.",
          recommendation: "Provide for mutual agreement on arbitrator or appointment by AAA/ICC rules.",
          indian_law_violation: "Violates mutual arbitration fairness principles"
        }
      ],
      missing_clauses: [
        "Vendor IP Infringement Indemnification",
        "Mutual Termination for Convenience",
        "Data Protection / DPA (GDPR/DPDP compliance)",
        "Customer Data Ownership & Deletion on Termination",
        "Disaster Recovery & Business Continuity"
      ],
      indian_compliance: {
        non_compete_valid: true,
        non_compete_notes: "No employment non-compete clause present in this commercial SaaS contract.",
        arbitration_valid: false,
        arbitration_notes: "Unilateral arbitrator appointment clause is void under Indian jurisprudence (Perkins Eastman) if enforced in India, though Delaware seat is specified.",
        stamp_duty_status: "missing_clause",
        stamp_duty_notes: "No Indian Stamp Duty clause. If executed in India or involving an Indian entity, agreement must be stamped to be admissible under Section 35 Indian Stamp Act.",
        section_28_valid: true,
        overall_status: "risk_detected",
        remedies: [
          "Replace $50 liability cap with mutual 12-month fees paid cap",
          "Remove 7-day renewal trap and replace with 60-day notice with annual renewal",
          "Make indemnification mutual with IP defense by Vendor",
          "Add DPA and customer data deletion commitments"
        ]
      },
      clauses: [
        {
          type: "liability",
          title: "Limitation of Liability",
          content: "TO THE MAXIMUM EXTENT PERMITTED BY LAW, IN NO EVENT SHALL VENDOR BE LIABLE FOR ANY CONSEQUENTIAL, INCIDENTAL, SPECIAL, OR PUNITIVE DAMAGES, LOSS OF PROFITS, LOSS OF DATA, OR BUSINESS INTERRUPTION. VENDOR'S TOTAL AGGREGATE LIABILITY ARISING OUT OF OR RELATED TO THIS AGREEMENT SHALL BE STRICTLY CAPPED AT FIFTY DOLLARS ($50.00 USD). CUSTOMER'S LIABILITY UNDER THIS AGREEMENT IS ENTIRELY UNCAPPED.",
          risk: "high",
          explanation: "Vendor limits its total aggregate liability to $50, rendering any breach remedies worthless, while leaving Customer exposed to unlimited risk.",
          recommendation: "Amend to: 'Neither party shall be liable for indirect damages. Each party's aggregate liability under this Agreement shall be limited to the total fees paid or payable by Customer in the twelve (12) months preceding the claim.'",
          indian_law_notes: "Section 73 Indian Contract Act allows compensation for breach; nominal $50 caps may be scrutinized as unconscionable."
        },
        {
          type: "renewal",
          title: "Term and Automatic Renewal",
          content: "The initial term shall be thirty-six (36) months from the Effective Date. This Agreement shall automatically renew for successive thirty-six (36) month terms unless Customer provides written notice of non-renewal at least seven (7) days prior to the expiration of the then-current term. Pricing for renewal terms may increase by up to 25% at Vendor's sole discretion without prior notice.",
          risk: "high",
          explanation: "Auto-renews for 3 years if Customer misses a tiny 7-day notification window, with unconstrained 25% price increase.",
          recommendation: "Change renewal term to 12 months, increase non-renewal window to 30 days prior to expiry, and cap price increases to maximum 5%.",
          indian_law_notes: "Enforceable but commercially toxic trap clause."
        },
        {
          type: "indemnification",
          title: "Indemnification (One-Sided)",
          content: "Customer shall defend, indemnify, and hold harmless Vendor, its affiliates, directors, officers, and employees from and against any and all claims, damages, liabilities, costs, and expenses (including attorneys' fees) arising out of or related to Customer's use of the platform, Customer data, or alleged violation of third-party rights. Vendor offers no indemnification of any kind to Customer.",
          risk: "high",
          explanation: "Customer assumes full defense and indemnity costs for Vendor, but receives no reciprocal IP infringement indemnity.",
          recommendation: "Insert mutual indemnification: Vendor indemnifies Customer against third-party IP infringement; Customer indemnifies Vendor for unlawful content.",
          indian_law_notes: "Section 124 of the Indian Contract Act defines contract of indemnity."
        },
        {
          type: "ip_ownership",
          title: "Intellectual Property & AI Training Rights",
          content: "Vendor retains all right, title, and interest in and to the platform. Customer hereby grants Vendor a perpetual, irrevocable, royalty-free, worldwide license to ingest, aggregate, fine-tune AI models upon, and commercially exploit Customer data and derived metadata without restriction. Customer assigns all moral rights and derivative works created in connection with platform usage to Vendor.",
          risk: "high",
          explanation: "Vendor claims permanent rights to use your confidential business data and metadata to train its commercial AI models.",
          recommendation: "Strike AI training license on Customer proprietary data or restrict to anonymized telemetry only with opt-out.",
          indian_law_notes: "Digital Personal Data Protection (DPDP) Act 2023 requires specific purpose limitation and consent for personal data processing."
        }
      ]
    }
  },

  "indian-employment": {
    id: "indian-employment",
    name: "Indian Employment Offer Agreement",
    category: "Employment & Human Resources (India)",
    badge: "Section 27 Violations Detected",
    description: "Technology executive employment offer containing void post-employment non-compete under Section 27, unilateral arbitrator appointment, and stamp duty omission.",
    text: `EMPLOYMENT AND INVENTIONS AGREEMENT

This Employment Agreement ("Agreement") is executed at Bengaluru, Karnataka, India on this 1st day of February 2026, by and between:

NEXUSTECH INNOVATIONS PRIVATE LIMITED, a company incorporated under the Companies Act 2013, having its registered office at Koramangala, Bengaluru - 560034 ("Company");
AND
ARJUN SHARMA, residing at Indiranagar, Bengaluru - 560038 ("Employee").

1. POSITION AND DUTIES
The Company hereby employs Employee as Senior Principal Software Engineer. Employee agrees to devote their full working time and utmost loyalty exclusively to the business of the Company.

2. COMPENSATION & PROBATION
Employee shall receive a Gross Annual CTC of INR 45,00,000/- subject to applicable tax deductions at source (TDS). Employee shall be on probation for a period of six (6) months, during which the Company may terminate employment with seven (7) days notice or salary in lieu thereof.

3. NOTICE PERIOD AND SEPARATION
Post confirmation, Employee must provide ninety (90) days prior written notice before resigning. The Company reserves the sole right to waive the notice period without paying salary in lieu, or reject the resignation if pending projects are incomplete.

4. POST-EMPLOYMENT RESTRICTIVE COVENANT (NON-COMPETE)
Employee covenants and agrees that during employment and for a period of twenty-four (24) months following termination of employment for ANY reason whatsoever, Employee shall not directly or indirectly, anywhere within the territory of India:
(a) Engage in, consult for, advise, join, invest in, or work for any company, enterprise, startup, or entity that develops cloud software, artificial intelligence, or competes directly or indirectly with the Company;
(b) Solicit or accept employment with any client, vendor, or business partner of the Company.
Any violation shall trigger liquidated damages of INR 25,00,000/- payable immediately by Employee to Company as a genuine pre-estimate of loss.

5. ASSIGNMENT OF ALL INVENTIONS & MORAL RIGHTS
Employee hereby irrevocably and perpetually assigns to the Company all worldwide rights, title, copyright, patent rights, and moral rights in any software, algorithm, invention, trade secret, or idea conceived, created, or developed by Employee during the period of employment, whether on Company premises or outside working hours, using Company resources or personal equipment, related to the Company's business or potential future fields.

6. CONFIDENTIALITY AND NON-SOLICITATION
Employee shall maintain strict confidentiality over all Company proprietary code, algorithms, and business plans indefinitely. For eighteen (18) months following separation, Employee shall not hire, entice, or solicit any employee or contractor of the Company.

7. LIMITATION ON LEGAL PROCEEDINGS
Employee agrees that any grievance, legal action, or claim arising out of this Agreement or termination must be instituted within sixty (60) calendar days from the date of cause of action. Failure to initiate proceedings within 60 days shall extinguish all claims and rights of Employee.

8. GOVERNING LAW, STAMP DUTY AND ARBITRATION
This Agreement shall be governed by the laws of India. Any dispute arising out of or in connection with this Agreement shall be referred to arbitration before a Sole Arbitrator appointed exclusively by the Managing Director of the Company. The seat and venue of arbitration shall be Bengaluru. The arbitration shall be conducted in accordance with the Arbitration and Conciliation Act 1996. The cost of stamp duty, if any, shall be borne solely by Employee upon execution.`,
    defaultAnalysis: {
      summary: "This Indian employment contract contains severe legal non-compliance issues under the Indian Contract Act 1872 and Indian arbitration law. Clause 4 imposes a 24-month post-employment non-compete across India with an INR 25 Lakh penalty; under Section 27 of the Indian Contract Act, post-employment non-competes are VOID AB INITIO in India. Furthermore, Clause 7 curtails statutory limitation to 60 days in direct violation of Section 28, and Clause 8 provides for unilateral appointment of the sole arbitrator by the Managing Director, which is illegal under the Supreme Court's Perkins Eastman ruling.",
      risk_score: 8,
      red_flags: [
        {
          title: "Post-Employment Non-Compete is Void ab initio (Section 27 Violation)",
          description: "Clause 4 bars the employee from working for any competitor anywhere in India for 24 months. Under Section 27 of the Indian Contract Act 1872, any agreement restraining lawful trade, business or profession is void ab initio. Landmark Supreme Court decisions (Niranjan Shankar Golikari, Percept D'Mark v. Zaheer Khan) confirm post-service non-competes cannot be enforced in India.",
          severity: "high",
          quote: "during employment and for a period of twenty-four (24) months following termination of employment for ANY reason whatsoever, Employee shall not directly or indirectly, anywhere within the territory of India: (a) Engage in, consult for, advise, join, invest in, or work for any company... that competes directly or indirectly with the Company",
          recommendation: "Delete the post-employment non-compete restraint. Replace with an enforceable Non-Solicitation of clients and staff, combined with strict protection of confidential information and trade secrets.",
          indian_law_violation: "Section 27, Indian Contract Act 1872 (Restraint of Trade - Void ab initio)"
        },
        {
          title: "Restraint of Legal Proceedings / Curtailment of Limitation (Section 28 Violation)",
          description: "Clause 7 extinguishes employee legal claims if not brought within 60 days. Section 28 of the Indian Contract Act 1872 explicitly voids any clause that curtails the statutory period of limitation (3 years under the Limitation Act 1963) to enforce rights.",
          severity: "high",
          quote: "any grievance, legal action, or claim arising out of this Agreement or termination must be instituted within sixty (60) calendar days... Failure to initiate proceedings within 60 days shall extinguish all claims and rights",
          recommendation: "Delete the 60-day limitation restriction entirely; standard statutory 3-year period under Limitation Act 1963 applies.",
          indian_law_violation: "Section 28, Indian Contract Act 1872 (Restraint of Legal Proceedings - Void)"
        },
        {
          title: "Illegal Unilateral Arbitrator Appointment (Perkins Eastman Violation)",
          description: "Clause 8 empowers the Company's Managing Director to unilaterally appoint the sole arbitrator. Under Section 12(5) and Seventh Schedule of the Arbitration and Conciliation Act 1996 and the Supreme Court rulings in Perkins Eastman Architects DPC and TRF Ltd, a party having an interest in the outcome cannot unilaterally appoint the sole arbitrator.",
          severity: "high",
          quote: "referred to arbitration before a Sole Arbitrator appointed exclusively by the Managing Director of the Company",
          recommendation: "Provide for appointment of Sole Arbitrator by mutual consent, or refer to an established arbitral institution such as BIMACC Bengaluru or DIAC.",
          indian_law_violation: "Section 12(5) Arbitration & Conciliation Act 1996 (Perkins Eastman precedent)"
        },
        {
          title: "Overreaching IP Assignment (Prior & Outside Hours Inventions)",
          description: "Assigns all inventions developed outside working hours on personal equipment, capturing personal hobby projects and background IP.",
          severity: "medium",
          quote: "whether on Company premises or outside working hours, using Company resources or personal equipment, related to the Company's business or potential future fields.",
          recommendation: "Carve out pre-existing IP and personal projects developed outside working hours without using Company confidential info or equipment.",
          indian_law_violation: "N/A"
        }
      ],
      missing_clauses: [
        "Carve-out for Pre-Existing Intellectual Property",
        "Clear Stamp Duty Payment & E-Stamping Reference (Karnataka Stamp Act 1957)",
        "Mutual Notice Period in lieu of pay for resignation",
        "Severability Clause (Crucial to sever void Section 27 clause without invalidating entire contract)",
        "Statutory Maternity / Paternity & Gratuity compliance references"
      ],
      indian_compliance: {
        non_compete_valid: false,
        non_compete_notes: "VOID under Section 27 Indian Contract Act 1872. Indian courts do not recognize 'reasonable' post-employment non-compete covenants; they are held completely void.",
        arbitration_valid: false,
        arbitration_notes: "INVALID under Perkins Eastman Architects DPC (2019) Supreme Court ruling. Managing Director cannot unilaterally appoint the sole arbitrator.",
        stamp_duty_status: "admissibility_risk",
        stamp_duty_notes: "Under Section 35 of the Indian Stamp Act 1899 / Karnataka Stamp Act 1957, an unstamped agreement is inadmissible in evidence in court or arbitration until stamp duty and penalties are paid.",
        section_28_valid: false,
        overall_status: "void_terms_found",
        remedies: [
          "Replace Clause 4 non-compete with standard non-solicitation (12 months) and trade secrets covenant",
          "Remove Clause 7 60-day limitation extinguishment under Section 28",
          "Update Clause 8 arbitration clause to require mutual consent for sole arbitrator or BIMACC Bengaluru",
          "Ensure agreement is executed on appropriate Karnataka e-stamp paper (Article 5)"
        ]
      },
      clauses: [
        {
          type: "non_compete",
          title: "Post-Employment Non-Compete Restraint",
          content: "Employee covenants and agrees that during employment and for a period of twenty-four (24) months following termination of employment for ANY reason whatsoever, Employee shall not directly or indirectly, anywhere within the territory of India: (a) Engage in, consult for, advise, join, invest in, or work for any company, enterprise, startup, or entity that develops cloud software, artificial intelligence, or competes directly or indirectly with the Company; (b) Solicit or accept employment with any client, vendor, or business partner of the Company. Any violation shall trigger liquidated damages of INR 25,00,000/- payable immediately by Employee to Company as a genuine pre-estimate of loss.",
          risk: "high",
          explanation: "Imposes a sweeping 2-year non-compete across India. Under Indian law (Section 27 Indian Contract Act 1872), post-termination non-compete covenants are void ab initio and cannot be enforced by injunction or damages.",
          recommendation: "Replace with: 'During employment and for twelve (12) months thereafter, Employee shall not solicit Company clients or entice Company personnel to leave. Employee agrees to strictly safeguard all Confidential Information indefinitely.'",
          indian_law_notes: "Violates Section 27 Indian Contract Act 1872. See Percept D'Mark (India) (P) Ltd. v. Zaheer Khan (2006) 4 SCC 227."
        },
        {
          type: "dispute_resolution",
          title: "Arbitration and Arbitrator Appointment",
          content: "This Agreement shall be governed by the laws of India. Any dispute arising out of or in connection with this Agreement shall be referred to arbitration before a Sole Arbitrator appointed exclusively by the Managing Director of the Company. The seat and venue of arbitration shall be Bengaluru. The arbitration shall be conducted in accordance with the Arbitration and Conciliation Act 1996. The cost of stamp duty, if any, shall be borne solely by Employee upon execution.",
          risk: "high",
          explanation: "Unilateral appointment of the arbitrator by the Company MD is illegal under Indian arbitration law.",
          recommendation: "Redline to: 'The dispute shall be referred to arbitration before a sole arbitrator to be mutually agreed upon by both parties within thirty (30) days, failing which appointed under Section 11 of the Arbitration & Conciliation Act 1996 or through BIMACC Bengaluru.'",
          indian_law_notes: "Directly violates Section 12(5) Arbitration & Conciliation Act 1996 and Perkins Eastman Supreme Court judgment."
        },
        {
          type: "governing_law",
          title: "Limitation on Legal Proceedings",
          content: "Employee agrees that any grievance, legal action, or claim arising out of this Agreement or termination must be instituted within sixty (60) calendar days from the date of cause of action. Failure to initiate proceedings within 60 days shall extinguish all claims and rights of Employee.",
          risk: "high",
          explanation: "Attempts to curtail the legal period for filing claims to 60 days instead of the statutory 3 years.",
          recommendation: "Delete this clause in its entirety as it is void under Indian law.",
          indian_law_notes: "Void under Section 28 of the Indian Contract Act 1872."
        },
        {
          type: "stamp_duty",
          title: "Stamp Duty & E-Stamping",
          content: "The cost of stamp duty, if any, shall be borne solely by Employee upon execution.",
          risk: "medium",
          explanation: "Shifts stamp duty obligation solely to employee without specifying e-stamping value under Karnataka Stamp Act.",
          recommendation: "Specify that the agreement shall be executed on appropriate Karnataka non-judicial e-stamp paper (Article 5 schedule, INR 200) with costs shared equally.",
          indian_law_notes: "Section 35 Indian Stamp Act 1899 / Karnataka Stamp Act 1957 mandates stamp duty for legal admissibility."
        }
      ]
    }
  },

  "mutual-nda": {
    id: "mutual-nda",
    name: "Mutual Non-Disclosure Agreement (NDA)",
    category: "Corporate & IP Protection",
    badge: "Balanced Indian Jurisdiction",
    description: "Standard bilateral non-disclosure agreement with SIAC / Bengaluru arbitration, DPDP Act 2023 compliance, and stamp duty allocation.",
    text: `MUTUAL NON-DISCLOSURE AGREEMENT

This Mutual Non-Disclosure Agreement ("Agreement") is entered into on March 1, 2026 ("Effective Date"), by and between:

PARTNER ALPHA TECHNOLOGIES LTD., a company incorporated under the laws of India, having its principal place of business at Bengaluru, Karnataka ("Disclosing Party");
AND
PARTNER BETA SYSTEMS INC., a company incorporated under the laws of Singapore, having its registered office at Marina Bay, Singapore ("Receiving Party").

1. PURPOSE
The parties wish to explore a potential strategic business collaboration regarding joint software product development (the "Purpose").

2. CONFIDENTIAL INFORMATION
"Confidential Information" refers to any proprietary information, technical data, software code, customer data, and business strategies disclosed by one party ("Disclosing Party") to the other ("Receiving Party"), whether orally, visually, or in tangible form, marked or reasonably understood to be confidential.

3. EXCLUSIONS FROM CONFIDENTIALITY
Confidential Information shall not include information that:
(a) Is or becomes publicly known through no breach of this Agreement;
(b) Was already in Receiving Party's possession prior to disclosure without confidentiality obligations;
(c) Is independently developed by Receiving Party without reference to or reliance upon Disclosing Party's Confidential Information;
(d) Is approved for release in writing by Disclosing Party.

4. OBLIGATIONS OF RECEIVING PARTY
Receiving Party agrees to:
(a) Exercise at least reasonable care in protecting the confidentiality of the Confidential Information;
(b) Restrict disclosure solely to employees, contractors, and legal advisors who have a strict need to know for the Purpose and are bound by confidentiality obligations no less restrictive than this Agreement;
(c) Not reverse engineer, decompile, or create derivative works from Disclosing Party's Confidential Information.

5. TERM AND DURATION OF OBLIGATIONS
This Agreement shall remain in effect for a period of two (2) years from the Effective Date. The confidentiality obligations with respect to all disclosed Confidential Information shall survive for three (3) years following the termination or expiration of this Agreement, except for Trade Secrets which shall be protected in perpetuity.

6. RETURN OR DESTRUCTION OF INFORMATION
Upon written request of Disclosing Party, Receiving Party shall promptly return or certify in writing the secure destruction of all tangible copies and digital repositories of Confidential Information, retaining one copy solely for archivist regulatory compliance.

7. NO LICENSE OR WARRANTIES
Nothing in this Agreement grants either party any right, title, license, or intellectual property ownership in the other party's Confidential Information. All information is provided "AS IS" without warranties of any kind.

8. GOVERNING LAW AND ARBITRATION
This Agreement shall be governed by and construed in accordance with the substantive laws of India. Any dispute arising out of or in connection with this Agreement, including any question regarding its existence, validity, or termination, shall be referred to and finally resolved by arbitration administered by the Singapore International Arbitration Centre ("SIAC") in accordance with the SIAC Rules or, at the election of the parties, under the Arbitration and Conciliation Act 1996 with seat in Bengaluru, India. The language of arbitration shall be English.

9. STAMP DUTY AND EXECUTION
This Agreement shall be executed in duplicate, and stamp duty payable under the Karnataka Stamp Act 1957 or applicable Indian stamp legislation shall be shared equally between the parties. Electronic signatures and digitally stamped e-signatures shall be deemed original for all legal purposes under the Information Technology Act 2000.`,
    defaultAnalysis: {
      summary: "This is a well-balanced, modern Mutual Non-Disclosure Agreement (NDA) between an Indian entity and a Singapore entity. It contains customary bilateral protection, clear exclusions from confidentiality, a reasonable 2-year term with 3-year survival (and perpetual trade secret protection), explicit return/destruction mechanics, and institutional dispute resolution through SIAC / Bengaluru arbitration. It properly addresses Indian Stamp Duty under the Karnataka Stamp Act and recognizes digital e-stamping under the Information Technology Act 2000.",
      risk_score: 2,
      red_flags: [
        {
          title: "Dual Jurisdiction / Ambiguous Arbitral Forum Option",
          description: "Clause 8 provides an option between SIAC arbitration in Singapore and Indian arbitration in Bengaluru without establishing which takes precedence if parties disagree.",
          severity: "low",
          quote: "arbitration administered by the Singapore International Arbitration Centre ('SIAC') in accordance with the SIAC Rules or, at the election of the parties, under the Arbitration and Conciliation Act 1996 with seat in Bengaluru, India.",
          recommendation: "Designate one primary arbitral forum (e.g. SIAC with Bengaluru seat or SIAC in Singapore) to avoid procedural jurisdiction battles.",
          indian_law_violation: "N/A"
        }
      ],
      missing_clauses: [
        "Defend Trade Secrets Act (DTSA) / Whistleblower immunity safe harbor",
        "Non-Solicitation of key engineers involved in evaluation"
      ],
      indian_compliance: {
        non_compete_valid: true,
        non_compete_notes: "No restrictive non-compete covenant present. Fully compliant with Section 27 Indian Contract Act.",
        arbitration_valid: true,
        arbitration_notes: "Institutional arbitration via SIAC or Indian Arbitration Act is balanced with no unilateral appointment, complying with Perkins Eastman.",
        stamp_duty_status: "compliant",
        stamp_duty_notes: "Explicitly allocates stamp duty sharing under Karnataka Stamp Act 1957 and recognizes IT Act 2000 digital execution, satisfying Section 35 admissibility.",
        section_28_valid: true,
        overall_status: "compliant",
        remedies: [
          "Specify single arbitral seat (e.g. SIAC Rules with Seat in Bengaluru) to prevent procedural ambiguity"
        ]
      },
      clauses: [
        {
          type: "confidentiality",
          title: "Confidentiality Obligations & Standard of Care",
          content: "Receiving Party agrees to: (a) Exercise at least reasonable care in protecting the confidentiality of the Confidential Information; (b) Restrict disclosure solely to employees, contractors, and legal advisors who have a strict need to know for the Purpose and are bound by confidentiality obligations no less restrictive than this Agreement; (c) Not reverse engineer, decompile, or create derivative works from Disclosing Party's Confidential Information.",
          risk: "low",
          explanation: "Standard bilateral confidentiality obligation with reasonable degree of care and strict need-to-know restrictions.",
          recommendation: "Clause is balanced and standard for commercial transactions.",
          indian_law_notes: "Indian courts enforce confidentiality obligations under common law of trade secrets and Section 27 exceptions."
        },
        {
          type: "dispute_resolution",
          title: "Governing Law & SIAC / Bengaluru Arbitration",
          content: "This Agreement shall be governed by and construed in accordance with the substantive laws of India. Any dispute arising out of or in connection with this Agreement, including any question regarding its existence, validity, or termination, shall be referred to and finally resolved by arbitration administered by the Singapore International Arbitration Centre ('SIAC') in accordance with the SIAC Rules or, at the election of the parties, under the Arbitration and Conciliation Act 1996 with seat in Bengaluru, India. The language of arbitration shall be English.",
          risk: "low",
          explanation: "Provides clear institutional arbitration in English under Indian substantive law.",
          recommendation: "Clarify whether SIAC or Bengaluru seat governs if parties cannot agree at dispute time.",
          indian_law_notes: "Valid under the Arbitration & Conciliation Act 1996 and New York Convention enforcement framework."
        },
        {
          type: "stamp_duty",
          title: "Stamp Duty and Electronic Execution",
          content: "This Agreement shall be executed in duplicate, and stamp duty payable under the Karnataka Stamp Act 1957 or applicable Indian stamp legislation shall be shared equally between the parties. Electronic signatures and digitally stamped e-signatures shall be deemed original for all legal purposes under the Information Technology Act 2000.",
          risk: "low",
          explanation: "Ensures agreement is stamped and admissible as evidence under Section 35 of the Indian Stamp Act, recognizing e-signatures under IT Act 2000.",
          recommendation: "Excellent clause; ensures legal evidentiary admissibility across India.",
          indian_law_notes: "Complies directly with Section 35 Indian Stamp Act 1899 and Karnataka Stamp Act 1957."
        }
      ]
    }
  }
};
