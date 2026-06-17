import { Badge } from '@/components/ui/badge';
import { COMPLIANCE_STATUS_LABELS, type ComplianceStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

const statusStyles: Record<ComplianceStatus, string> = {
  not_requested: 'bg-slate-100 text-slate-700 border-slate-200',
  requested: 'bg-blue-50 text-blue-800 border-blue-200',
  submitted: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  compliant: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  expiring_soon: 'bg-amber-50 text-amber-800 border-amber-200',
  expired: 'bg-red-50 text-red-800 border-red-200',
  missing_wc: 'bg-orange-50 text-orange-800 border-orange-200',
  missing_gl: 'bg-orange-50 text-orange-800 border-orange-200',
  review_needed: 'bg-violet-50 text-violet-800 border-violet-200',
};

export function StatusBadge({
  status,
  className,
}: {
  status: ComplianceStatus;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn('font-medium', statusStyles[status], className)}>
      {COMPLIANCE_STATUS_LABELS[status]}
    </Badge>
  );
}
