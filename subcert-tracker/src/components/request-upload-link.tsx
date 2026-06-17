'use client';

import { useState } from 'react';
import { Copy, Link2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { createComplianceRequest } from '@/app/actions/compliance-requests';

export function RequestUploadLink({
  subcontractorId,
  subcontractorName,
  contactEmail,
}: {
  subcontractorId: string;
  subcontractorName: string;
  contactEmail?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadUrl, setUploadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = await createComplianceRequest(subcontractorId, formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    setUploadUrl(result.uploadUrl ?? null);
    setLoading(false);
  }

  async function copyLink() {
    if (!uploadUrl) return;
    await navigator.clipboard.writeText(uploadUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Link2 className="mr-2 h-4 w-4" />
        Request COI
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request certificate from {subcontractorName}</DialogTitle>
          <DialogDescription>
            Generate a secure upload link. The subcontractor can upload their COI without logging in.
          </DialogDescription>
        </DialogHeader>

        {!uploadUrl ? (
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="message">Message (optional)</Label>
              <Textarea
                id="message"
                name="message"
                placeholder="Please upload your current WC and GL certificates..."
                rows={3}
              />
            </div>
            {contactEmail && (
              <div className="flex items-center gap-2 rounded-md bg-slate-50 p-3 text-sm text-slate-600">
                <Mail className="h-4 w-4 shrink-0" />
                Email stub will send to {contactEmail}
              </div>
            )}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Generating...' : 'Generate upload link'}
            </Button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Upload link</Label>
              <div className="flex gap-2">
                <Input value={uploadUrl} readOnly className="text-xs" />
                <Button variant="outline" size="icon" onClick={copyLink}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              {copied && <p className="text-xs text-emerald-600">Copied to clipboard</p>}
            </div>
            <p className="text-sm text-slate-500">
              Share this link with the subcontractor. It expires in 30 days.
            </p>
            <Button variant="outline" className="w-full" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
