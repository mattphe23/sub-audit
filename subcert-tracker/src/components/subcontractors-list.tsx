'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { StatusBadge } from '@/components/status-badge';
import { CopyRequestLink } from '@/components/copy-request-link';
import { getSubcontractorDisplayName } from '@/lib/subcontractor';
import {
  COMPLIANCE_STATUSES,
  COMPLIANCE_STATUS_LABELS,
  type ComplianceStatus,
  type SubcontractorWithStatus,
} from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

type FilterValue = ComplianceStatus | 'all';

export function SubcontractorsList({ subcontractors }: { subcontractors: SubcontractorWithStatus[] }) {
  const [filter, setFilter] = useState<FilterValue>('all');

  const counts = useMemo(() => {
    const map = Object.fromEntries(COMPLIANCE_STATUSES.map((s) => [s, 0])) as Record<
      ComplianceStatus,
      number
    >;
    for (const sub of subcontractors) {
      const status = sub.compliance_statuses?.status ?? 'not_requested';
      map[status]++;
    }
    return map;
  }, [subcontractors]);

  const filtered = useMemo(() => {
    if (filter === 'all') return subcontractors;
    return subcontractors.filter(
      (sub) => (sub.compliance_statuses?.status ?? 'not_requested') === filter
    );
  }, [subcontractors, filter]);

  const buckets: { value: FilterValue; label: string; count: number }[] = [
    { value: 'all', label: 'All', count: subcontractors.length },
    ...COMPLIANCE_STATUSES.map((status) => ({
      value: status,
      label: COMPLIANCE_STATUS_LABELS[status],
      count: counts[status],
    })),
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {buckets.map((bucket) => (
          <button
            key={bucket.value}
            type="button"
            onClick={() => setFilter(bucket.value)}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              filter === bucket.value
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            )}
          >
            {bucket.label}
            <span className="ml-1.5 opacity-70">({bucket.count})</span>
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Business</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Trade</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">WC expires</TableHead>
              <TableHead className="hidden md:table-cell">GL expires</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-sm text-slate-500">
                  No subcontractors in this status bucket.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((sub) => (
                <TableRow key={sub.id}>
                  <TableCell>
                    <Link
                      href={`/subcontractors/${sub.id}`}
                      className="font-medium text-slate-900 hover:underline"
                    >
                      {getSubcontractorDisplayName(sub)}
                    </Link>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    <div>{sub.contact_name ?? '—'}</div>
                    <div className="text-xs text-slate-400">{sub.contact_email ?? ''}</div>
                  </TableCell>
                  <TableCell className="text-slate-500">{sub.trade ?? '—'}</TableCell>
                  <TableCell>
                    {sub.compliance_statuses ? (
                      <StatusBadge status={sub.compliance_statuses.status} />
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell className="hidden text-slate-500 md:table-cell">
                    {sub.compliance_statuses?.wc_expiration
                      ? format(new Date(sub.compliance_statuses.wc_expiration), 'MMM d, yyyy')
                      : '—'}
                  </TableCell>
                  <TableCell className="hidden text-slate-500 md:table-cell">
                    {sub.compliance_statuses?.gl_expiration
                      ? format(new Date(sub.compliance_statuses.gl_expiration), 'MMM d, yyyy')
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <CopyRequestLink subcontractorId={sub.id} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
