'use client';

import { useState, useTransition } from 'react';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getOrCreateUploadLink } from '@/app/actions/compliance-requests';

export function CopyRequestLink({ subcontractorId }: { subcontractorId: string }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCopy() {
    setError(null);
    startTransition(async () => {
      const result = await getOrCreateUploadLink(subcontractorId);
      if (result.error || !result.uploadUrl) {
        setError(result.error ?? 'Could not get upload link');
        return;
      }

      try {
        await navigator.clipboard.writeText(result.uploadUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        setError('Could not copy to clipboard');
      }
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        variant="outline"
        size="sm"
        onClick={handleCopy}
        disabled={isPending}
        className="whitespace-nowrap"
      >
        {copied ? (
          <>
            <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-600" />
            Copied
          </>
        ) : (
          <>
            <Copy className="mr-1.5 h-3.5 w-3.5" />
            {isPending ? 'Loading...' : 'Copy request link'}
          </>
        )}
      </Button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
