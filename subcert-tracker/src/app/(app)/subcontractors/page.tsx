import Link from 'next/link';
import { format } from 'date-fns';
import { Plus } from 'lucide-react';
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

export default async function SubcontractorsPage() {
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
          <h1 className="text-2xl font-semibold text-slate-900">Subcontractors</h1>
          <p className="text-sm text-slate-500">{subs.length} total</p>
        </div>
        <ButtonLink href="/subcontractors/new">
          <Plus className="mr-2 h-4 w-4" />
          Add subcontractor
        </ButtonLink>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All subcontractors</CardTitle>
        </CardHeader>
        <CardContent>
          {subs.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500">No subcontractors yet.</p>
              <ButtonLink href="/subcontractors/new" className="mt-4">
                Add your first subcontractor
              </ButtonLink>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Trade</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>WC expires</TableHead>
                  <TableHead>GL expires</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subs.map((sub) => (
                  <TableRow key={sub.id}>
                    <TableCell>
                      <Link
                        href={`/subcontractors/${sub.id}`}
                        className="font-medium text-slate-900 hover:underline"
                      >
                        {sub.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-slate-500">{sub.trade ?? '—'}</TableCell>
                    <TableCell className="text-slate-500">
                      {sub.contact_name ?? sub.contact_email ?? '—'}
                    </TableCell>
                    <TableCell>
                      {sub.compliance_statuses ? (
                        <StatusBadge status={sub.compliance_statuses.status} />
                      ) : (
                        '—'
                      )}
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}
