import { useAuthStore } from '@/stores/authStore';

export default function TopBar() {
  const { user, clearAuth } = useAuthStore();

  return (
    <header style={{
      gridColumn: '1 / -1',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 var(--space-6)',
      background: 'var(--color-surface)',
      borderBottom: '1px solid var(--color-border)',
      fontSize: 'var(--text-sm)',
    }}>
      <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>SubAudit</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
        {user && (
          <span style={{ color: 'var(--color-text-muted)' }}>{user.email}</span>
        )}
        <button
          onClick={clearAuth}
          style={{
            color: 'var(--color-text-muted)',
            fontSize: 'var(--text-sm)',
            padding: 'var(--space-1) var(--space-3)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
