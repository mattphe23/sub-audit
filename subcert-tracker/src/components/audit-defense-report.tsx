'use client';

import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { Download, Printer } from 'lucide-react';
import { ButtonLink } from '@/components/button-link';
import { Button } from '@/components/ui/button';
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
import {
  type AuditReportFilter,
  type AuditReportRow,
  type AuditReportSummary,
  RISK_TIER_SUMMARY,
  filterAuditRows,
  formatDisplayDate,
} from '@/lib/audit-report';
import { COMPLIANCE_STATUS_LABELS, type Company } from '@/lib/types';
import { cn } from '@/lib/utils';

const SUMMARY_CARDS: { key: keyof AuditReportSummary; label: string }[] = [
  { key: 'total', label: 'Total subcontractors' },
  { key: 'compliant', label: 'Compliant' },
  { key: 'missingWc', label: 'Missing WC' },
  { key: 'missingGl', label: 'Missing GL' },
  { key: 'expired', label: 'Expired' },
  { key: 'expiringSoon', label: 'Expiring soon' },
  { key: 'reviewNeeded', label: 'Review needed' },
  { key: 'submittedNotReviewed', label: 'Submitted, not reviewed' },
];

const FILTERS: { value: AuditReportFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'high_risk', label: 'High risk' },
  { value: 'medium_risk', label: 'Medium risk' },
  { value: 'low_risk', label: 'Low risk' },
  { value: 'missing_documents', label: 'Missing documents' },
  { value: 'expiring_soon', label: 'Expiring soon' },
  { value: 'review_needed', label: 'Review needed' },
];

const DISCLAIMER =
  'This report is for document tracking and audit preparation purposes only. It does not guarantee insurance coverage or legal compliance. Certificates and policies should be reviewed by the contractor, broker, carrier, or qualified advisor.';

export function AuditDefenseReport({
  company,
  rows,
  summary,
  generatedAt,
}: {
  company: Company;
  rows: AuditReportRow[];
  summary: AuditReportSummary;
  generatedAt: string;
}) {
  const [filter, setFilter] = useState<AuditReportFilter>('all');

  const filteredRows = useMemo(() => filterAuditRows(rows, filter), [rows, filter]);

  function handlePrint() {
    window.print();
  }

  return (
    <div className="audit-defense-report space-y-6 pb-20 md:pb-0">
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Audit Defense Report</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            This report summarizes subcontractor insurance certificate status for workers&apos; comp
            audit support. It is designed to help identify missing certificates, expired coverage,
            and records that may need review before an audit.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print / Save PDF
          </Button>
          <ButtonLink href="/api/export/csv">
            <Download className="mr-2 h-4 w-4" />
            Download CSV
          </ButtonLink>
        </div>
      </div>

      <div className="print-only hidden text-center">
        <h1 className="text-xl font-bold">Audit Defense Report</h1>
        <p className="text-sm text-slate-600">{company.name}</p>
      </div>

      <Card className="report-company-block">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Company profile</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-xs font-medium uppercase text-slate-400">Company</dt>
              <dd className="font-medium text-slate-900">{company.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase text-slate-400">Certificate holder</dt>
              <dd className="text-slate-700">{company.certificate_holder_name ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase text-slate-400">State</dt>
              <dd className="text-slate-700">{company.state ?? '—'}</dd>
            </div>
            {company.workers_comp_audit_month && (
              <div>
                <dt className="text-xs font-medium uppercase text-slate-400">WC audit month</dt>
                <dd className="text-slate-700">{company.workers_comp_audit_month}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs font-medium uppercase text-slate-400">Report generated</dt>
              <dd className="text-slate-700">
                {format(new Date(generatedAt), 'MMM d, yyyy h:mm a')}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <div className="report-summary-grid grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SUMMARY_CARDS.map((card) => (
          <Card key={card.key}>
            <CardContent className="pt-5">
              <p className="text-2xl font-semibold text-slate-900">{summary[card.key]}</p>
              <p className="text-xs text-slate-500">{card.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Risk tier summary</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-semibold text-red-800">High risk</p>
            <ul className="mt-2 space-y-1 text-xs text-red-700">
              {RISK_TIER_SUMMARY.high.map((s) => (
                <li key={s}>• {COMPLIANCE_STATUS_LABELS[s]}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-semibold text-amber-800">Medium risk</p>
            <ul className="mt-2 space-y-1 text-xs text-amber-700">
              {RISK_TIER_SUMMARY.medium.map((s) => (
                <li key={s}>• {COMPLIANCE_STATUS_LABELS[s]}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-emerald-800">Low risk</p>
            <ul className="mt-2 space-y-1 text-xs text-emerald-700">
              {RISK_TIER_SUMMARY.low.map((s) => (
                <li key={s}>• {COMPLIANCE_STATUS_LABELS[s]}</li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="no-print">
          <CardTitle className="text-base">Subcontractor compliance detail</CardTitle>
          <div className="flex flex-wrap gap-2 pt-2">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  filter === f.value
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {filteredRows.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No subcontractors match this filter.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table className="report-table text-xs">
                <TableHeader>
                  <TableRow>
                    <TableHead className="whitespace-nowrap">Legal name</TableHead>
                    <TableHead className="whitespace-nowrap">DBA</TableHead>
                    <TableHead>Trade</TableHead>
                    <TableHead>WC</TableHead>
                    <TableHead>GL</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="whitespace-nowrap">WC carrier</TableHead>
                    <TableHead className="whitespace-nowrap">WC policy</TableHead>
                    <TableHead className="whitespace-nowrap">WC effective</TableHead>
                    <TableHead className="whitespace-nowrap">WC expires</TableHead>
                    <TableHead className="whitespace-nowrap">GL carrier</TableHead>
                    <TableHead className="whitespace-nowrap">GL policy</TableHead>
                    <TableHead className="whitespace-nowrap">GL effective</TableHead>
                    <TableHead className="whitespace-nowrap">GL expires</TableHead>
                    <TableHead className="whitespace-nowrap">Cert holder</TableHead>
                    <TableHead className="whitespace-nowrap">Last doc</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRows.map((row) => (
                    <TableRow key={row.subcontractorId}>
                      <TableCell className="whitespace-nowrap font-medium">
                        {row.legalBusinessName}
                      </TableCell>
                      <TableCell className="text-slate-500">{row.dba || '—'}</TableCell>
                      <TableCell className="text-slate-500">{row.trade || '—'}</TableCell>
                      <TableCell className="capitalize text-slate-500">
                        {row.wcStatus || '—'}
                      </TableCell>
                      <TableCell className="capitalize text-slate-500">
                        {row.glStatus || '—'}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={row.overallStatus} />
                      </TableCell>
                      <TableCell className="text-slate-500">{row.wcCarrier || '—'}</TableCell>
                      <TableCell className="text-slate-500">{row.wcPolicyNumber || '—'}</TableCell>
                      <TableCell className="whitespace-nowrap text-slate-500">
                        {row.wcEffectiveDate ? formatDisplayDate(row.wcEffectiveDate) : '—'}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-slate-500">
                        {row.wcExpirationDate ? formatDisplayDate(row.wcExpirationDate) : '—'}
                      </TableCell>
                      <TableCell className="text-slate-500">{row.glCarrier || '—'}</TableCell>
                      <TableCell className="text-slate-500">{row.glPolicyNumber || '—'}</TableCell>
                      <TableCell className="whitespace-nowrap text-slate-500">
                        {row.glEffectiveDate ? formatDisplayDate(row.glEffectiveDate) : '—'}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-slate-500">
                        {row.glExpirationDate ? formatDisplayDate(row.glExpirationDate) : '—'}
                      </TableCell>
                      <TableCell className="text-slate-500">
                        {row.certificateHolder || '—'}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-slate-500">
                        {row.lastDocumentReceivedDate
                          ? formatDisplayDate(row.lastDocumentReceivedDate)
                          : '—'}
                      </TableCell>
                      <TableCell className="max-w-[160px] truncate text-slate-500">
                        {row.notes || '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          <p className="no-print mt-3 text-xs text-slate-400">
            Showing {filteredRows.length} of {rows.length} subcontractors
            {filter !== 'all' ? ` (${FILTERS.find((f) => f.value === filter)?.label})` : ''}
          </p>
        </CardContent>
      </Card>

      <p className="report-disclaimer border-t pt-4 text-xs leading-relaxed text-slate-500">
        {DISCLAIMER}
      </p>
    </div>
  );
}
