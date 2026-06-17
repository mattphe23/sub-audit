import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateCompany } from '@/lib/data';
import {
  AUDIT_REPORT_CSV_HEADERS,
  auditRowToCsv,
  buildAuditReportRows,
} from '@/lib/audit-report';
import type { ComplianceStatusRecord, CoverageRecord, Subcontractor } from '@/lib/types';
import { format } from 'date-fns';

export async function GET() {
  const supabase = await createClient();
  const company = await getOrCreateCompany();

  if (!company) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: subcontractors } = await supabase
    .from('subcontractors')
    .select('*, compliance_statuses(*)')
    .eq('company_id', company.id)
    .order('name');

  const subs = (subcontractors ?? []) as (Subcontractor & {
    compliance_statuses: ComplianceStatusRecord | null;
  })[];

  const subIds = subs.map((s) => s.id);

  const [{ data: coverageRecords }, { data: documents }] = await Promise.all([
    subIds.length > 0
      ? supabase.from('coverage_records').select('*').in('subcontractor_id', subIds)
      : Promise.resolve({ data: [] as CoverageRecord[] }),
    subIds.length > 0
      ? supabase
          .from('documents')
          .select('subcontractor_id, uploaded_at')
          .in('subcontractor_id', subIds)
          .order('uploaded_at', { ascending: false })
      : Promise.resolve({ data: [] as { subcontractor_id: string; uploaded_at: string }[] }),
  ]);

  const coverageBySub = new Map<string, CoverageRecord[]>();
  for (const record of coverageRecords ?? []) {
    const existing = coverageBySub.get(record.subcontractor_id) ?? [];
    existing.push(record);
    coverageBySub.set(record.subcontractor_id, existing);
  }

  const lastDocumentBySub = new Map<string, string>();
  for (const doc of documents ?? []) {
    if (!lastDocumentBySub.has(doc.subcontractor_id)) {
      lastDocumentBySub.set(doc.subcontractor_id, doc.uploaded_at);
    }
  }

  const rows = buildAuditReportRows({
    company,
    subcontractors: subs,
    coverageBySub,
    lastDocumentBySub,
  });

  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const csvRows = rows.map(auditRowToCsv);
  const csv = [AUDIT_REPORT_CSV_HEADERS, ...csvRows]
    .map((r) => r.map(escape).join(','))
    .join('\n');

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="audit-defense-report-${format(new Date(), 'yyyy-MM-dd')}.csv"`,
    },
  });
}
