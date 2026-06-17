export const COMPLIANCE_STATUSES = [
  'not_requested',
  'requested',
  'submitted',
  'compliant',
  'expiring_soon',
  'expired',
  'missing_wc',
  'missing_gl',
  'review_needed',
] as const;

export type ComplianceStatus = (typeof COMPLIANCE_STATUSES)[number];

export const COMPLIANCE_STATUS_LABELS: Record<ComplianceStatus, string> = {
  not_requested: 'Not Requested',
  requested: 'Requested',
  submitted: 'Submitted',
  compliant: 'Compliant',
  expiring_soon: 'Expiring Soon',
  expired: 'Expired',
  missing_wc: 'Missing WC',
  missing_gl: 'Missing GL',
  review_needed: 'Review Needed',
};

export type CoverageType = 'wc' | 'gl';

export interface Company {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export interface Subcontractor {
  id: string;
  company_id: string;
  name: string;
  trade: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ComplianceRequest {
  id: string;
  subcontractor_id: string;
  token: string;
  status: 'pending' | 'submitted' | 'expired';
  message: string | null;
  requested_at: string;
  submitted_at: string | null;
  expires_at: string;
}

export interface Document {
  id: string;
  subcontractor_id: string;
  compliance_request_id: string | null;
  file_name: string;
  file_path: string;
  file_type: string | null;
  file_size: number | null;
  uploaded_at: string;
  uploaded_by: string | null;
  review_status: 'pending' | 'approved' | 'rejected';
  reviewed_at: string | null;
  reviewed_by: string | null;
}

export interface CoverageRecord {
  id: string;
  subcontractor_id: string;
  document_id: string | null;
  coverage_type: CoverageType;
  carrier: string | null;
  policy_number: string | null;
  effective_date: string | null;
  expiration_date: string | null;
  limits: string | null;
  additional_insured: boolean;
  waiver_of_subrogation: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ComplianceStatusRecord {
  id: string;
  subcontractor_id: string;
  status: ComplianceStatus;
  wc_status: string | null;
  gl_status: string | null;
  wc_expiration: string | null;
  gl_expiration: string | null;
  notes: string | null;
  last_updated: string;
}

export interface SubcontractorWithStatus extends Subcontractor {
  compliance_statuses: ComplianceStatusRecord | null;
}

export interface DashboardStats {
  total: number;
  compliant: number;
  expiringSoon: number;
  expired: number;
  reviewNeeded: number;
  missingCoverage: number;
}
