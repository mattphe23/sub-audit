import { format } from 'date-fns';
import { Download } from 'lucide-react';
import { ButtonLink } from '@/components/button-link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { StatusBadge } from '@/components/status-badge';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateCompany } from '@/lib/data';
import { getSubcontractorDisplayName } from '@/lib/subcontractor';

export default async function AuditExportPage() {
  const supabase = await createClient();
  const company = await getOrCreateCompany();

  const { data: subcontractors } = await supabase
    .from('subcontractors')
    .select('*, compliance_statuses(*)')
    .eq('company_id', company!.id)
    .order('name');

  const subs = subcontractors ?? [];

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Audit Export</h1>
          <p className="text-sm text-slate-500">
            Export subcontractor compliance records for workers&apos; comp audit defense.
          </p>
        </div>
        <ButtonLink href="/api/export/csv">
          <Download className="mr-2 h-4 w-4" />
          Download CSV
        </ButtonLink>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Compliance records</CardTitle>
          <p className="text-sm text-slate-500">
            {subs.length} subcontractors · Generated {format(new Date(), 'MMM d, yyyy')}
          </p>
        </CardHeader>
        <CardContent>
          {subs.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No records to export. Add subcontractors first.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subcontractor</TableHead>
                    <TableHead>Trade</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>WC</TableHead>
                    <TableHead>GL</TableHead>
                    <TableHead>WC expires</TableHead>
                    <TableHead>GL expires</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subs.map((sub) => (
                    <TableRow key={sub.id}>
                      <TableCell className="font-medium">{getSubcontractorDisplayName(sub)}</TableCell>
                      <TableCell className="text-slate-500">{sub.trade ?? '—'}</TableCell>
                      <TableCell>
                        {sub.compliance_statuses && (
                          <StatusBadge status={sub.compliance_statuses.status} />
                        )}
                      </TableCell>
                      <TableCell className="capitalize text-slate-500">
                        {sub.compliance_statuses?.wc_status ?? '—'}
                      </TableCell>
                      <TableCell className="capitalize text-slate-500">
                        {sub.compliance_statuses?.gl_status ?? '—'}
                      </TableCell>
                      <TableCell className="text-slate-500">
                        {sub.compliance_statuses?.wc_expiration
                          ? format(new Date(sub.compliance_statuses.wc_expiration), 'MMM d, yyyy')
                          : '—'}
                      </TableCell>
                      <TableCell className="text-slate-500">
                        {sub.compliance_statuses?.gl_expiration
                          ? format(new Date(sub.compliance_statuses.gl_expiration), 'MMM d, yyyy')
                          : '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-slate-500">
            The CSV export includes all subcontractor contact info, compliance statuses, WC/GL
            expiration dates, and last-updated timestamps. Use this file to support workers&apos;
            comp premium audits and subcontractor verification.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
