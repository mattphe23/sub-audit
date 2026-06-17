import { useQuery } from '@tanstack/react-query';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { api } from '@/lib/api';

interface Summary {
  totalSubscriptions: number;
  monthlyTotal: number;
  annualTotal: number;
  byCategory: Record<string, number>;
}

const COLORS = ['#01696f', '#437a22', '#964219', '#006494', '#7a39bb', '#d19900'];

export default function AnalyticsPage() {
  const { data, isLoading } = useQuery<Summary>({
    queryKey: ['analytics-summary'],
    queryFn: () => api.get('/analytics/summary'),
  });

  const pieData = Object.entries(data?.byCategory ?? {}).map(([name, value]) => ({
    name,
    value,
  }));

  if (isLoading) {
    return <div style={{ color: 'var(--color-text-muted)' }}>Loading…</div>;
  }

  return (
    <div>
      <h1 style={{ fontSize: 'var(--text-xl)', marginBottom: 'var(--space-6)' }}>Analytics</h1>

      {pieData.length === 0 ? (
        <p style={{ color: 'var(--color-text-muted)' }}>Add subscriptions to see spend by category.</p>
      ) : (
        <div style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-6)',
          maxWidth: 480,
        }}>
          <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-4)' }}>Spend by Category</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => `$${v.toFixed(2)}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
