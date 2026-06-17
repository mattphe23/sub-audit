import { addDays, isAfter, isBefore, parseISO, startOfDay } from 'date-fns';
import type {
  ComplianceRequest,
  ComplianceStatus,
  CoverageRecord,
  Document,
} from './types';

const EXPIRING_SOON_DAYS = 30;

export function getCoverageForType(
  records: CoverageRecord[],
  type: 'wc' | 'gl'
): CoverageRecord | undefined {
  return records
    .filter((r) => r.coverage_type === type)
    .sort((a, b) => {
      const aDate = a.expiration_date ?? '';
      const bDate = b.expiration_date ?? '';
      return bDate.localeCompare(aDate);
    })[0];
}

function isCoverageActive(record?: CoverageRecord, today = startOfDay(new Date())): boolean {
  if (!record?.expiration_date) return false;
  const exp = startOfDay(parseISO(record.expiration_date));
  return !isBefore(exp, today);
}

function isCoverageExpiringSoon(
  record?: CoverageRecord,
  today = startOfDay(new Date())
): boolean {
  if (!record?.expiration_date) return false;
  const exp = startOfDay(parseISO(record.expiration_date));
  const threshold = addDays(today, EXPIRING_SOON_DAYS);
  return !isBefore(exp, today) && !isAfter(exp, threshold);
}

function isCoverageExpired(record?: CoverageRecord, today = startOfDay(new Date())): boolean {
  if (!record?.expiration_date) return true;
  const exp = startOfDay(parseISO(record.expiration_date));
  return isBefore(exp, today);
}

export function computeComplianceStatus(input: {
  coverageRecords: CoverageRecord[];
  documents: Document[];
  latestRequest?: ComplianceRequest | null;
}): {
  status: ComplianceStatus;
  wcStatus: string | null;
  glStatus: string | null;
  wcExpiration: string | null;
  glExpiration: string | null;
} {
  const today = startOfDay(new Date());
  const wc = getCoverageForType(input.coverageRecords, 'wc');
  const gl = getCoverageForType(input.coverageRecords, 'gl');

  const pendingDocs = input.documents.filter((d) => d.review_status === 'pending');
  const hasSubmittedRequest = input.latestRequest?.status === 'submitted';
  const hasPendingRequest = input.latestRequest?.status === 'pending';

  const wcActive = isCoverageActive(wc, today);
  const glActive = isCoverageActive(gl, today);
  const wcExpiringSoon = isCoverageExpiringSoon(wc, today);
  const glExpiringSoon = isCoverageExpiringSoon(gl, today);
  const wcExpired = isCoverageExpired(wc, today);
  const glExpired = isCoverageExpired(gl, today);

  let status: ComplianceStatus = 'not_requested';

  if (pendingDocs.length > 0 || hasSubmittedRequest) {
    status = pendingDocs.length > 0 ? 'review_needed' : 'submitted';
  } else if (!wc && !gl && !hasPendingRequest && !hasSubmittedRequest) {
    status = 'not_requested';
  } else if (hasPendingRequest && !wc && !gl) {
    status = 'requested';
  } else if (!wcActive && !glActive && (wc || gl)) {
    status = 'expired';
  } else if (!wcActive && glActive) {
    status = 'missing_wc';
  } else if (wcActive && !glActive) {
    status = 'missing_gl';
  } else if (wcExpiringSoon || glExpiringSoon) {
    status = 'expiring_soon';
  } else if (wcActive && glActive) {
    status = 'compliant';
  } else if (!wc && gl) {
    status = 'missing_wc';
  } else if (wc && !gl) {
    status = 'missing_gl';
  }

  if (wcExpired && glExpired) status = 'expired';
  if (pendingDocs.length > 0) status = 'review_needed';

  return {
    status,
    wcStatus: wcActive ? 'active' : wc ? 'expired' : 'missing',
    glStatus: glActive ? 'active' : gl ? 'expired' : 'missing',
    wcExpiration: wc?.expiration_date ?? null,
    glExpiration: gl?.expiration_date ?? null,
  };
}
