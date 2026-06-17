import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface Subscription {
  id: string;
  name: string;
  vendor: string;
  amount: number;
  currency: string;
  billingCycle: string;
  category: string | null;
  nextBillingDate: string | null;
  isActive: boolean;
}

export default function SubscriptionsPage() {
  const { data = [], isLoading } = useQuery<Subscription[]>({
    queryKey: ['subscriptions'],
    queryFn: () => api.get('/subscriptions'),
  });

  if (isLoading) {
    return <div style={{ color: 'var(--color-text-muted)' }}>Loading…</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: 'var(--text-xl)' }}>Subscriptions</h1>
      </div>

      {data.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 'var(--space-16)', color: 'var(--color-text-muted)' }}>
          <p style={{ marginBottom: 'var(--space-2)' }}>No subscriptions tracked yet.</p>
          <p style={{ fontSize: 'var(--text-sm)' }}>Add your first subscription to get started.</p>
        </div>
      ) : (
        <table style={{ fontSize: 'var(--text-sm)' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
              {['Name', 'Vendor', 'Amount', 'Cycle', 'Category', 'Next Billing'].map((col) => (
                <th key={col} style={{ padding: 'var(--space-2) var(--space-3)', color: 'var(--color-text-muted)', fontWeight: 500 }}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((sub) => (
              <tr key={sub.id} style={{ borderBottom: '1px solid var(--color-divider)' }}>
                <td style={{ padding: 'var(--space-3)' }}>{sub.name}</td>
                <td style={{ padding: 'var(--space-3)', color: 'var(--color-text-muted)' }}>{sub.vendor}</td>
                <td style={{ padding: 'var(--space-3)', fontVariantNumeric: 'tabular-nums' }}>
                  ${sub.amount.toFixed(2)} {sub.currency}
                </td>
                <td style={{ padding: 'var(--space-3)', color: 'var(--color-text-muted)' }}>{sub.billingCycle}</td>
                <td style={{ padding: 'var(--space-3)' }}>{sub.category ?? '—'}</td>
                <td style={{ padding: 'var(--space-3)', color: 'var(--color-text-muted)' }}>
                  {sub.nextBillingDate ? new Date(sub.nextBillingDate).toLocaleDateString() : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
