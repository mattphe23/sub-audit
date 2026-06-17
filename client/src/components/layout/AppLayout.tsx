import { Outlet } from 'react-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function AppLayout() {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '220px 1fr',
      gridTemplateRows: '56px 1fr',
      minHeight: '100dvh',
      background: 'var(--color-bg)',
    }}>
      <TopBar />
      <Sidebar />
      <main style={{
        padding: 'var(--space-8)',
        overflowY: 'auto',
        gridColumn: 2,
        gridRow: 2,
      }}>
        <Outlet />
      </main>
    </div>
  );
}
