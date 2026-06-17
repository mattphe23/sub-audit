import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateCompany } from '@/lib/data';
import { COMPLIANCE_STATUS_LABELS } from '@/lib/types';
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

  const rows = subcontractors ?? [];

  const headers = [
    'Legal Business Name',
    'DBA Name',
    'Trade',
    'Contact Name',
    'Contact Email',
    'Contact Phone',
    'Compliance Status',
    'WC Status',
    'GL Status',
    'WC Expiration',
    'GL Expiration',
    'Last Updated',
  ];

  const csvRows = rows.map((row) => {
    const status = row.compliance_statuses;
    return [
      row.name,
      row.dba_name ?? '',
      row.trade ?? '',
      row.contact_name ?? '',
      row.contact_email ?? '',
      row.contact_phone ?? '',
      status
        ? COMPLIANCE_STATUS_LABELS[status.status as keyof typeof COMPLIANCE_STATUS_LABELS]
        : '',
      status?.wc_status ?? '',
      status?.gl_status ?? '',
      status?.wc_expiration ? format(new Date(status.wc_expiration), 'yyyy-MM-dd') : '',
      status?.gl_expiration ? format(new Date(status.gl_expiration), 'yyyy-MM-dd') : '',
      status?.last_updated ? format(new Date(status.last_updated), 'yyyy-MM-dd HH:mm') : '',
    ];
  });

  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const csv = [headers, ...csvRows].map((r) => r.map(escape).join(',')).join('\n');

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="subcert-audit-export-${format(new Date(), 'yyyy-MM-dd')}.csv"`,
    },
  });
}
