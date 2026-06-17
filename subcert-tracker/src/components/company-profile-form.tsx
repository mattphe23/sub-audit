'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { updateCompanyProfile } from '@/app/actions/company';
import type { Company } from '@/lib/types';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function CompanyProfileForm({ company }: { company: Company }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSaved(false);

    const formData = new FormData(e.currentTarget);
    const result = await updateCompanyProfile(formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    setSaved(true);
    setLoading(false);
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Contractor company profile</CardTitle>
        <p className="text-sm text-slate-500">
          Set up your company details for certificate requests and audit exports.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="company_name">Company name *</Label>
              <Input
                id="company_name"
                name="company_name"
                required
                defaultValue={company.name}
                placeholder="Your contracting company LLC"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="primary_contact_name">Primary contact name</Label>
              <Input
                id="primary_contact_name"
                name="primary_contact_name"
                defaultValue={company.primary_contact_name ?? ''}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                defaultValue={company.email ?? ''}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" type="tel" defaultValue={company.phone ?? ''} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trade_type">Trade type</Label>
              <Input
                id="trade_type"
                name="trade_type"
                defaultValue={company.trade_type ?? ''}
                placeholder="General contractor, roofing, etc."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input id="state" name="state" defaultValue={company.state ?? ''} placeholder="CA" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="workers_comp_audit_month">Workers&apos; comp audit month</Label>
              <select
                id="workers_comp_audit_month"
                name="workers_comp_audit_month"
                defaultValue={company.workers_comp_audit_month ?? ''}
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                <option value="">Select month (optional)</option>
                {MONTHS.map((month) => (
                  <option key={month} value={month}>
                    {month}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="certificate_holder_name">Certificate holder name</Label>
              <Input
                id="certificate_holder_name"
                name="certificate_holder_name"
                defaultValue={company.certificate_holder_name ?? ''}
                placeholder="Name that should appear as certificate holder on COIs"
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="certificate_holder_address">Certificate holder address</Label>
              <Textarea
                id="certificate_holder_address"
                name="certificate_holder_address"
                rows={2}
                defaultValue={company.certificate_holder_address ?? ''}
                placeholder="Address for certificate holder (optional)"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          {saved && <p className="text-sm text-emerald-600">Company profile saved.</p>}

          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save company profile'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
