import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface Summary {
  totalSubscriptions: number;
  monthlyTotal: number;
  annualTotal: number;
  byCategory: Record<string, number>;
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery<Summary>({
    queryKey: ['analytics-summary'],
    queryFn: () => api.get('/analytics/summary'),
  });

  if (isLoading) {
    return <div style={{ color: 'var(--color-text-muted)' }}>Loading…</div>;
  }

  return (
    <div>
      <h1 style={{ fontSize: 'var(--text-xl)', marginBottom: 'var(--space-6)' }}>Dashboard</h1>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: 'var(--space-4)',
        marginBottom: 'var(--space-8)',
      }}>
        <KpiCard label="Subscriptions" value={data?.totalSubscriptions ?? 0} />
        <KpiCard label="Monthly Spend" value={`$${data?.monthlyTotal?.toFixed(2) ?? '0.00'}`} />
        <KpiCard label="Annual Spend" value={`$${data?.annualTotal?.toFixed(2) ?? '0.00'}`} />
      </div>
    </div>
  );
}

function KpiCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-lg)',
      padding: 'var(--space-5)',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-2)' }}>
        {label}
      </div>
      <div style={{ fontSize: 'var(--text-xl)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </div>
    </div>
  );
}
