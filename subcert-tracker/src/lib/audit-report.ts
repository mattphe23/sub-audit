import { format } from 'date-fns';
import { getCoverageForType } from './compliance';
import {
  COMPLIANCE_STATUS_LABELS,
  type Company,
  type ComplianceStatus,
  type CoverageRecord,
  type Subcontractor,
  type ComplianceStatusRecord,
} from './types';

export type RiskTier = 'high' | 'medium' | 'low' | 'other';

export type AuditReportFilter =
  | 'all'
  | 'high_risk'
  | 'medium_risk'
  | 'low_risk'
  | 'missing_documents'
  | 'expiring_soon'
  | 'review_needed';

export interface AuditReportSummary {
  total: number;
  compliant: number;
  missingWc: number;
  missingGl: number;
  expired: number;
  expiringSoon: number;
  reviewNeeded: number;
  submittedNotReviewed: number;
}

export interface RiskTierSummary {
  high: ComplianceStatus[];
  medium: ComplianceStatus[];
  low: ComplianceStatus[];
}

export interface AuditReportRow {
  subcontractorId: string;
  legalBusinessName: string;
  dba: string;
  trade: string;
  wcStatus: string;
  glStatus: string;
  overallStatus: ComplianceStatus;
  overallStatusLabel: string;
  wcCarrier: string;
  wcPolicyNumber: string;
  wcEffectiveDate: string;
  wcExpirationDate: string;
  glCarrier: string;
  glPolicyNumber: string;
  glEffectiveDate: string;
  glExpirationDate: string;
  certificateHolder: string;
  lastDocumentReceivedDate: string;
  notes: string;
  riskTier: RiskTier;
  hasDocuments: boolean;
}

export const HIGH_RISK_STATUSES: ComplianceStatus[] = ['missing_wc', 'expired', 'review_needed'];
export const MEDIUM_RISK_STATUSES: ComplianceStatus[] = ['missing_gl', 'expiring_soon', 'submitted'];
export const LOW_RISK_STATUSES: ComplianceStatus[] = ['compliant'];

export const RISK_TIER_SUMMARY: RiskTierSummary = {
  high: HIGH_RISK_STATUSES,
  medium: MEDIUM_RISK_STATUSES,
  low: LOW_RISK_STATUSES,
};

export function getRiskTier(status: ComplianceStatus): RiskTier {
  if (HIGH_RISK_STATUSES.includes(status)) return 'high';
  if (MEDIUM_RISK_STATUSES.includes(status)) return 'medium';
  if (LOW_RISK_STATUSES.includes(status)) return 'low';
  return 'other';
}

function formatDate(value: string | null | undefined): string {
  if (!value) return '';
  try {
    return format(new Date(value), 'yyyy-MM-dd');
  } catch {
    return '';
  }
}

function formatDisplayDate(value: string | null | undefined): string {
  if (!value) return '—';
  try {
    return format(new Date(value), 'MMM d, yyyy');
  } catch {
    return '—';
  }
}

export function computeAuditSummary(
  rows: { overallStatus: ComplianceStatus }[]
): AuditReportSummary {
  const statuses = rows.map((r) => r.overallStatus);
  return {
    total: rows.length,
    compliant: statuses.filter((s) => s === 'compliant').length,
    missingWc: statuses.filter((s) => s === 'missing_wc').length,
    missingGl: statuses.filter((s) => s === 'missing_gl').length,
    expired: statuses.filter((s) => s === 'expired').length,
    expiringSoon: statuses.filter((s) => s === 'expiring_soon').length,
    reviewNeeded: statuses.filter((s) => s === 'review_needed').length,
    submittedNotReviewed: statuses.filter((s) => s === 'submitted').length,
  };
}

export function buildAuditReportRows(input: {
  company: Company;
  subcontractors: (Subcontractor & { compliance_statuses: ComplianceStatusRecord | null })[];
  coverageBySub: Map<string, CoverageRecord[]>;
  lastDocumentBySub: Map<string, string>;
}): AuditReportRow[] {
  const certificateHolder = input.company.certificate_holder_name ?? '';

  return input.subcontractors.map((sub) => {
    const coverage = input.coverageBySub.get(sub.id) ?? [];
    const wc = getCoverageForType(coverage, 'wc');
    const gl = getCoverageForType(coverage, 'gl');
    const status = sub.compliance_statuses?.status ?? 'not_requested';
    const lastDoc = input.lastDocumentBySub.get(sub.id) ?? '';

    return {
      subcontractorId: sub.id,
      legalBusinessName: sub.name,
      dba: sub.dba_name ?? '',
      trade: sub.trade ?? '',
      wcStatus: sub.compliance_statuses?.wc_status ?? '',
      glStatus: sub.compliance_statuses?.gl_status ?? '',
      overallStatus: status,
      overallStatusLabel: COMPLIANCE_STATUS_LABELS[status],
      wcCarrier: wc?.carrier ?? '',
      wcPolicyNumber: wc?.policy_number ?? '',
      wcEffectiveDate: formatDate(wc?.effective_date),
      wcExpirationDate: formatDate(wc?.expiration_date ?? sub.compliance_statuses?.wc_expiration),
      glCarrier: gl?.carrier ?? '',
      glPolicyNumber: gl?.policy_number ?? '',
      glEffectiveDate: formatDate(gl?.effective_date),
      glExpirationDate: formatDate(gl?.expiration_date ?? sub.compliance_statuses?.gl_expiration),
      certificateHolder,
      lastDocumentReceivedDate: lastDoc,
      notes: sub.notes ?? sub.compliance_statuses?.notes ?? '',
      riskTier: getRiskTier(status),
      hasDocuments: Boolean(lastDoc),
    };
  });
}

export function filterAuditRows(rows: AuditReportRow[], filter: AuditReportFilter): AuditReportRow[] {
  switch (filter) {
    case 'high_risk':
      return rows.filter((r) => r.riskTier === 'high');
    case 'medium_risk':
      return rows.filter((r) => r.riskTier === 'medium');
    case 'low_risk':
      return rows.filter((r) => r.riskTier === 'low');
    case 'missing_documents':
      return rows.filter(
        (r) =>
          !r.hasDocuments ||
          r.overallStatus === 'not_requested' ||
          r.overallStatus === 'requested'
      );
    case 'expiring_soon':
      return rows.filter((r) => r.overallStatus === 'expiring_soon');
    case 'review_needed':
      return rows.filter((r) => r.overallStatus === 'review_needed');
    default:
      return rows;
  }
}

export const AUDIT_REPORT_CSV_HEADERS = [
  'Legal Business Name',
  'DBA',
  'Trade',
  'WC Status',
  'GL Status',
  'Overall Compliance Status',
  'WC Carrier',
  'WC Policy Number',
  'WC Effective Date',
  'WC Expiration Date',
  'GL Carrier',
  'GL Policy Number',
  'GL Effective Date',
  'GL Expiration Date',
  'Certificate Holder',
  'Last Document Received Date',
  'Notes',
] as const;

export function auditRowToCsv(row: AuditReportRow): string[] {
  return [
    row.legalBusinessName,
    row.dba,
    row.trade,
    row.wcStatus,
    row.glStatus,
    row.overallStatusLabel,
    row.wcCarrier,
    row.wcPolicyNumber,
    row.wcEffectiveDate,
    row.wcExpirationDate,
    row.glCarrier,
    row.glPolicyNumber,
    row.glEffectiveDate,
    row.glExpirationDate,
    row.certificateHolder,
    row.lastDocumentReceivedDate ? formatDate(row.lastDocumentReceivedDate) : '',
    row.notes,
  ];
}

export function formatReportDate(iso: string): string {
  return formatDisplayDate(iso);
}

export { formatDisplayDate };
