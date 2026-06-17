import Link from 'next/link';
import { format } from 'date-fns';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  FileWarning,
  Mail,
  Plus,
  Send,
  Users,
} from 'lucide-react';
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
import type { ComplianceStatus, PilotDashboardStats } from '@/lib/types';

function computePilotStats(
  subs: { compliance_statuses: { status: ComplianceStatus } | null }[]
): PilotDashboardStats {
  const statuses = subs.map((s) => s.compliance_statuses?.status ?? 'not_requested');
  const needsActionStatuses: ComplianceStatus[] = [
    'expiring_soon',
    'expired',
    'missing_wc',
    'missing_gl',
    'review_needed',
  ];

  return {
    total: subs.length,
    notRequested: statuses.filter((s) => s === 'not_requested').length,
    requested: statuses.filter((s) => s === 'requested').length,
    submitted: statuses.filter((s) => s === 'submitted').length,
    compliant: statuses.filter((s) => s === 'compliant').length,
    needsAction: statuses.filter((s) => needsActionStatuses.includes(s)).length,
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
  const stats = computePilotStats(subs);

  const statCards = [
    { label: 'Total subs', value: stats.total, icon: Users, color: 'text-slate-600' },
    { label: 'Not requested', value: stats.notRequested, icon: ClipboardCheck, color: 'text-slate-500' },
    { label: 'Requested', value: stats.requested, icon: Mail, color: 'text-blue-600' },
    { label: 'Submitted', value: stats.submitted, icon: Send, color: 'text-indigo-600' },
    { label: 'Compliant', value: stats.compliant, icon: CheckCircle2, color: 'text-emerald-600' },
    {
      label: 'Needs action',
      value: stats.needsAction,
      icon: FileWarning,
      color: 'text-amber-600',
      hint: 'Expired, missing coverage, expiring soon, or review needed',
    },
  ];

  const needsAttention = subs.filter((s) => {
    const status = s.compliance_statuses?.status;
    return (
      status &&
      ['expiring_soon', 'expired', 'missing_wc', 'missing_gl', 'review_needed'].includes(status)
    );
  });

  const profileIncomplete =
    !company?.primary_contact_name || !company?.email || !company?.certificate_holder_name;

  return (
    <div className="space-y-8 pb-20 md:pb-0">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">Pilot summary for {company?.name}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <ButtonLink href="/settings/company" variant="outline">
            Company profile
          </ButtonLink>
          <ButtonLink href="/subcontractors/new">
            <Plus className="mr-2 h-4 w-4" />
            Add subcontractor
          </ButtonLink>
        </div>
      </div>

      {profileIncomplete && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="flex items-start gap-3 pt-6 text-sm text-blue-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Complete your{' '}
              <Link href="/settings/company" className="font-medium underline">
                company profile
              </Link>{' '}
              before sending certificate requests to subcontractors.
            </p>
          </CardContent>
        </Card>
      )}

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
                  {'hint' in card && card.hint && (
                    <p className="mt-0.5 text-xs text-slate-400">{card.hint}</p>
                  )}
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
              No urgent compliance issues. Import or add subcontractors to get started.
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
                        {getSubcontractorDisplayName(sub)}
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
