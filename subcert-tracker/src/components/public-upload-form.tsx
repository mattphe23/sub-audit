'use client';

import { useState } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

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
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    const file = formData.get('file') as File;

    if (!file || file.size === 0) {
      setError('Please select a file to upload.');
      setLoading(false);
      return;
    }

    const uploadData = new FormData();
    uploadData.append('file', file);
    uploadData.append('uploaded_by', (formData.get('uploaded_by') as string) || 'subcontractor');

    const res = await fetch(`/api/public/upload/${token}`, {
      method: 'POST',
      body: uploadData,
    });

    const result = await res.json();

    if (!res.ok) {
      setError(result.error || 'Upload failed. Please try again.');
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
    form.reset();
  }

  if (success) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Alert className="border-emerald-200 bg-emerald-50">
            <AlertDescription className="text-emerald-800">
              Your certificate has been uploaded successfully. {contractorName} will review it
              shortly.
            </AlertDescription>
          </Alert>
          <Button variant="outline" className="mt-4" onClick={() => setSuccess(false)}>
            Upload another document
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Upload Certificate of Insurance</CardTitle>
        <p className="text-sm text-slate-500">
          {contractorName} has requested your current COI for <strong>{subcontractorName}</strong>.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="uploaded_by">Your name or email</Label>
            <Input
              id="uploaded_by"
              name="uploaded_by"
              placeholder="john@abcplumbing.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="file">COI document (PDF, JPG, PNG)</Label>
            <Input
              id="file"
              name="file"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              required
            />
            <p className="text-xs text-slate-500">Max file size: 10 MB</p>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <Button type="submit" disabled={loading} className="w-full">
            <Upload className="mr-2 h-4 w-4" />
            {loading ? 'Uploading...' : 'Upload certificate'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
