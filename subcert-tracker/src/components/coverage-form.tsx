'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { saveCoverageRecord } from '@/app/actions/coverage';

export function CoverageForm({
  subcontractorId,
  documentId,
  initial,
}: {
  subcontractorId: string;
  documentId?: string;
  initial?: {
    coverage_type: 'wc' | 'gl';
    carrier?: string;
    policy_number?: string;
    effective_date?: string;
    expiration_date?: string;
    limits?: string;
    additional_insured?: boolean;
    waiver_of_subrogation?: boolean;
    notes?: string;
  };
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [coverageType, setCoverageType] = useState<'wc' | 'gl'>(initial?.coverage_type ?? 'wc');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.set('coverage_type', coverageType);
    if (documentId) formData.set('document_id', documentId);

    const result = await saveCoverageRecord(subcontractorId, formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    router.refresh();
    setLoading(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Enter coverage details</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Coverage type</Label>
            <Select value={coverageType} onValueChange={(v) => setCoverageType(v as 'wc' | 'gl')}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="wc">Workers&apos; Compensation (WC)</SelectItem>
                <SelectItem value="gl">General Liability (GL)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="carrier">Carrier</Label>
              <Input id="carrier" name="carrier" defaultValue={initial?.carrier} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="policy_number">Policy number</Label>
              <Input
                id="policy_number"
                name="policy_number"
                defaultValue={initial?.policy_number}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="effective_date">Effective date</Label>
              <Input
                id="effective_date"
                name="effective_date"
                type="date"
                defaultValue={initial?.effective_date ?? ''}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiration_date">Expiration date</Label>
              <Input
                id="expiration_date"
                name="expiration_date"
                type="date"
                defaultValue={initial?.expiration_date ?? ''}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="limits">Limits</Label>
            <Input
              id="limits"
              name="limits"
              placeholder="e.g. $1M per occurrence / $2M aggregate"
              defaultValue={initial?.limits}
            />
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="additional_insured"
                defaultChecked={initial?.additional_insured}
                className="rounded border-slate-300"
              />
              Additional insured
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="waiver_of_subrogation"
                defaultChecked={initial?.waiver_of_subrogation}
                className="rounded border-slate-300"
              />
              Waiver of subrogation
            </label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" defaultValue={initial?.notes} rows={2} />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save coverage'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
