import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/dashboard',     label: 'Dashboard' },
  { to: '/subscriptions', label: 'Subscriptions' },
  { to: '/analytics',     label: 'Analytics' },
];

export default function Sidebar() {
  return (
    <aside style={{
      gridRow: '2 / 3',
      background: 'var(--color-surface)',
      borderRight: '1px solid var(--color-border)',
      padding: 'var(--space-4) var(--space-3)',
    }}>
      <nav>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ({
              display: 'block',
              padding: 'var(--space-2) var(--space-3)',
              borderRadius: 'var(--radius-md)',
              marginBottom: 'var(--space-1)',
              fontSize: 'var(--text-sm)',
              color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
              background: isActive ? 'var(--color-surface-offset)' : 'transparent',
              textDecoration: 'none',
              fontWeight: isActive ? 500 : 400,
              transition: 'color var(--transition), background var(--transition)',
            })}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
