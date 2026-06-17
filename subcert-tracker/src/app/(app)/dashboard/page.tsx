import Link from 'next/link';
import { format } from 'date-fns';
import { AlertTriangle, CheckCircle2, Clock, FileWarning, Plus, Users } from 'lucide-react';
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
import type { ComplianceStatus, DashboardStats } from '@/lib/types';

function computeStats(
  subs: { compliance_statuses: { status: ComplianceStatus } | null }[]
): DashboardStats {
  const statuses = subs.map((s) => s.compliance_statuses?.status ?? 'not_requested');
  return {
    total: subs.length,
    compliant: statuses.filter((s) => s === 'compliant').length,
    expiringSoon: statuses.filter((s) => s === 'expiring_soon').length,
    expired: statuses.filter((s) => s === 'expired').length,
    reviewNeeded: statuses.filter((s) => s === 'review_needed').length,
    missingCoverage: statuses.filter((s) => s === 'missing_wc' || s === 'missing_gl').length,
  };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const company = await getOrCreateCompany();

  const { data: subcontractors } = await supabase
    .from('subcontractors')
    .select('*, compliance_statuses(*)')
    .eq('company_id', company!.id)
    .order('name');

  const subs = subcontractors ?? [];
  const stats = computeStats(subs);

  const statCards = [
    { label: 'Total subs', value: stats.total, icon: Users, color: 'text-slate-600' },
    { label: 'Compliant', value: stats.compliant, icon: CheckCircle2, color: 'text-emerald-600' },
    { label: 'Expiring soon', value: stats.expiringSoon, icon: Clock, color: 'text-amber-600' },
    { label: 'Expired', value: stats.expired, icon: AlertTriangle, color: 'text-red-600' },
    { label: 'Review needed', value: stats.reviewNeeded, icon: FileWarning, color: 'text-violet-600' },
    {
      label: 'Missing coverage',
      value: stats.missingCoverage,
      icon: AlertTriangle,
      color: 'text-orange-600',
    },
  ];

  const needsAttention = subs.filter((s) => {
    const status = s.compliance_statuses?.status;
    return status && !['compliant', 'not_requested', 'requested'].includes(status);
  });

  return (
    <div className="space-y-8 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">Compliance overview for your subcontractors</p>
        </div>
        <ButtonLink href="/subcontractors/new">
          <Plus className="mr-2 h-4 w-4" />
          Add subcontractor
        </ButtonLink>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardContent className="flex items-center gap-4 pt-6">
                <Icon className={`h-8 w-8 ${card.color}`} />
                <div>
                  <p className="text-2xl font-semibold">{card.value}</p>
                  <p className="text-sm text-slate-500">{card.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Needs attention</CardTitle>
        </CardHeader>
        <CardContent>
          {needsAttention.length === 0 ? (
            <p className="text-sm text-slate-500">
              No urgent compliance issues. All subcontractors are on track.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subcontractor</TableHead>
                  <TableHead>Trade</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>WC expires</TableHead>
                  <TableHead>GL expires</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {needsAttention.map((sub) => (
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
                    <TableCell>
                      {sub.compliance_statuses && (
                        <StatusBadge status={sub.compliance_statuses.status} />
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
