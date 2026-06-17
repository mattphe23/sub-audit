import { redirect } from 'next/navigation';
import { CompanyProfileForm } from '@/components/company-profile-form';
import { getOrCreateCompany } from '@/lib/data';

export default async function CompanySettingsPage() {
  const company = await getOrCreateCompany();
  if (!company) redirect('/login');

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Company profile</h1>
        <p className="text-sm text-slate-500">
          Set up your contractor company before onboarding subcontractors.
        </p>
      </div>
      <CompanyProfileForm company={company} />
    </div>
  );
}
