export interface Contract {
  id: string;
  user_id: string;
  name: string;
  file_url?: string;
  full_text?: string;
  status: "pending" | "analyzing" | "done" | "error";
  risk_score: number;
  created_at: string;
}

export interface RedlineSuggestion {
  revisedText: string;
  rationale: string;
  changesSummary: string[];
  status?: "pending" | "applied" | "rejected";
}

export interface Clause {
  id?: string;
  type: string;
  title: string;
  content: string;
  original_content?: string;
  risk: "low" | "medium" | "high";
  explanation: string;
  recommendation?: string;
  is_negotiated?: boolean;
  redline?: RedlineSuggestion;
  indian_law_notes?: string;
}

export interface RedFlag {
  title: string;
  description: string;
  severity: "low" | "medium" | "high";
  quote: string;
  recommendation?: string;
  indian_law_violation?: string;
}

export interface IndianLawCompliance {
  non_compete_valid: boolean;
  non_compete_notes: string;
  arbitration_valid: boolean;
  arbitration_notes: string;
  stamp_duty_status: "compliant" | "missing_clause" | "admissibility_risk";
  stamp_duty_notes: string;
  section_28_valid: boolean;
  overall_status: "compliant" | "risk_detected" | "void_terms_found";
  remedies: string[];
}

export interface Analysis {
  id: string;
  contract_id: string;
  summary: string;
  risk_score: number;
  red_flags: RedFlag[];
  missing_clauses: string[];
  clauses: Clause[];
  indian_compliance?: IndianLawCompliance;
  full_negotiated_text?: string;
  created_at: string;
}