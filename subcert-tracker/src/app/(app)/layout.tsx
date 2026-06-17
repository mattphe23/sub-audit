import { redirect } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { getOrCreateCompany } from '@/lib/data';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const company = await getOrCreateCompany();

  if (!company) {
    redirect('/login');
  }

  return <AppShell companyName={company.name}>{children}</AppShell>;
}
