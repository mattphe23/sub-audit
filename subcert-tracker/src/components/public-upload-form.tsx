'use client';

import { useState } from 'react';
import { CheckCircle2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import type { SubmitterType } from '@/lib/types';
import { SUBMITTER_TYPE_LABELS } from '@/lib/types';

type SuccessState =
  | { type: 'upload'; agentCaptured: boolean }
  | { type: 'agent_referral' };

export function PublicUploadForm({
  token,
  subcontractorName,
  contractorName,
}: {
  token: string;
  subcontractorName: string;
  contractorName: string;
}) {
  const [loading, setLoading] = useState(false);
  const [agentLoading, setAgentLoading] = useState(false);
  const [success, setSuccess] = useState<SuccessState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitterType, setSubmitterType] = useState<SubmitterType>('subcontractor');
  const [submitterName, setSubmitterName] = useState('');
  const [submitterEmail, setSubmitterEmail] = useState('');

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set('submitter_type', submitterType);
    formData.set('intent', 'upload');

    const res = await fetch(`/api/public/upload/${token}`, {
      method: 'POST',
      body: formData,
    });

    const result = await res.json();

    if (!res.ok) {
      setError(result.error || 'Upload failed. Please try again.');
      setLoading(false);
      return;
    }

    setSuccess({ type: 'upload', agentCaptured: Boolean(result.agentCaptured) });
    setLoading(false);
  }

  async function handleAgentReferral(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAgentLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.set('intent', 'agent_referral');
    if (submitterName) formData.set('submitter_name', submitterName);
    if (submitterEmail) formData.set('submitter_email', submitterEmail);

    const res = await fetch(`/api/public/upload/${token}`, {
      method: 'POST',
      body: formData,
    });

    const result = await res.json();

    if (!res.ok) {
      setError(result.error || 'Could not save agent contact.');
      setAgentLoading(false);
      return;
    }

    setSuccess({ type: 'agent_referral' });
    setAgentLoading(false);
  }

  if (success?.type === 'upload') {
    return (
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Certificate received</h2>
              <p className="mt-1 text-sm text-slate-600">
                {contractorName} will review this document for {subcontractorName} and follow up if
                anything is missing.
              </p>
              {success.agentCaptured && (
                <p className="mt-2 text-sm text-slate-500">
                  Insurance agent contact information was also captured.
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (success?.type === 'agent_referral') {
    return (
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Agent contact saved</h2>
              <p className="mt-1 text-sm text-slate-600">
                In pilot mode, {contractorName} will manually forward this request to your insurance
                agent for {subcontractorName}.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-6 pt-6">
          <form onSubmit={handleUpload} className="space-y-6">
            <fieldset className="space-y-3">
              <legend className="text-sm font-medium text-slate-900">Who is submitting this?</legend>
              {(
                Object.entries(SUBMITTER_TYPE_LABELS) as [SubmitterType, string][]
              ).map(([value, label]) => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm ${
                    submitterType === value
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="submitter_type_radio"
                    value={value}
                    checked={submitterType === value}
                    onChange={() => setSubmitterType(value)}
                    className="h-4 w-4"
                  />
                  {label}
                </label>
              ))}
            </fieldset>

            <div className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="submitter_name">Your name *</Label>
                <Input
                  id="submitter_name"
                  name="submitter_name"
                  required
                  placeholder="Full name"
                  className="text-base"
                  value={submitterName}
                  onChange={(e) => setSubmitterName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="submitter_email">Your email *</Label>
                <Input
                  id="submitter_email"
                  name="submitter_email"
                  type="email"
                  required
                  placeholder="you@company.com"
                  className="text-base"
                  value={submitterEmail}
                  onChange={(e) => setSubmitterEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="submitter_phone">Your phone</Label>
                <Input
                  id="submitter_phone"
                  name="submitter_phone"
                  type="tel"
                  placeholder="(555) 123-4567"
                  className="text-base"
                />
              </div>
              {submitterType === 'insurance_agent' && (
                <div className="space-y-2">
                  <Label htmlFor="agency_name">Agency name</Label>
                  <Input
                    id="agency_name"
                    name="agency_name"
                    placeholder="Insurance agency or brokerage"
                    className="text-base"
                  />
                </div>
              )}
            </div>

            <Separator />

            <div className="space-y-3">
              <div>
                <Label htmlFor="file">Upload certificate *</Label>
                <p className="mt-1 text-sm text-slate-500">
                  Upload ACORD certificate or other proof of workers&apos; comp / general liability
                  coverage. PDF, JPG, or PNG — max 10 MB.
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  One file per submission for now. Multi-file upload coming soon.
                </p>
              </div>
              <Input
                id="file"
                name="file"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                required
                className="text-base"
              />
            </div>

            <div className="space-y-3 rounded-lg bg-slate-50 p-4">
              <label className="flex items-start gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  name="confirm_subcontractor"
                  required
                  className="mt-0.5 h-4 w-4 rounded"
                />
                This document relates to the subcontractor listed above.
              </label>
              <label className="flex items-start gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  name="confirm_review"
                  required
                  className="mt-0.5 h-4 w-4 rounded"
                />
                I understand this upload will be reviewed before being marked compliant.
              </label>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" disabled={loading} className="h-11 w-full text-base">
              <Upload className="mr-2 h-4 w-4" />
              {loading ? 'Uploading...' : 'Submit certificate'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div>
            <h3 className="text-base font-medium text-slate-900">
              Don&apos;t have the certificate?
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Send this request to your insurance agent. Your contractor will follow up manually
              during the pilot.
            </p>
          </div>

          <form onSubmit={handleAgentReferral} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="agent_name">Agent name</Label>
              <Input id="agent_name" name="agent_name" placeholder="Agent or broker name" className="text-base" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="agent_email">Agent email *</Label>
              <Input
                id="agent_email"
                name="agent_email"
                type="email"
                required
                placeholder="agent@insurance.com"
                className="text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="agent_phone">Agent phone</Label>
              <Input
                id="agent_phone"
                name="agent_phone"
                type="tel"
                placeholder="(555) 987-6543"
                className="text-base"
              />
            </div>

            <Alert className="border-slate-200 bg-slate-50">
              <AlertDescription className="text-slate-600">
                Email is not sent automatically in pilot mode. Your contractor will manually forward
                this request.
              </AlertDescription>
            </Alert>

            <Button type="submit" variant="outline" disabled={agentLoading} className="h-11 w-full text-base">
              {agentLoading ? 'Saving...' : 'Save agent contact'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
