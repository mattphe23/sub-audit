'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createSubcontractor } from '@/app/actions/subcontractors';

export function SubcontractorForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = await createSubcontractor(formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    router.push(`/subcontractors/${result.id}`);
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Add subcontractor</CardTitle>
        <p className="text-sm text-slate-500">Enter the sub&apos;s business and contact details.</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="legal_business_name">Legal business name *</Label>
              <Input
                id="legal_business_name"
                name="legal_business_name"
                required
                placeholder="ABC Plumbing LLC"
                className="text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dba_name">DBA name</Label>
              <Input id="dba_name" name="dba_name" placeholder="Optional trade name" className="text-base" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact_name">Contact name *</Label>
              <Input
                id="contact_name"
                name="contact_name"
                required
                placeholder="John Smith"
                className="text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder="john@abcplumbing.com"
                className="text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone *</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                required
                placeholder="(555) 123-4567"
                className="text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trade">Trade *</Label>
              <Input
                id="trade"
                name="trade"
                required
                placeholder="Plumbing, electrical, drywall..."
                className="text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                name="notes"
                placeholder="Project, crew size, special requirements..."
                rows={3}
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading ? 'Saving...' : 'Add subcontractor'}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
