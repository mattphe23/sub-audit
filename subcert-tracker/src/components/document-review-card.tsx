'use client';

import { useTransition } from 'react';
import { format } from 'date-fns';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { reviewDocument } from '@/app/actions/coverage';
import type { Document, SubmitterType } from '@/lib/types';
import { SUBMITTER_TYPE_LABELS } from '@/lib/types';

export function DocumentReviewActions({
  documentId,
  subcontractorId,
}: {
  documentId: string;
  subcontractorId: string;
}) {
  const [isPending, startTransition] = useTransition();

  function handleReview(status: 'approved' | 'rejected') {
    startTransition(async () => {
      await reviewDocument(documentId, status, subcontractorId);
    });
  }

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        variant="outline"
        disabled={isPending}
        onClick={() => handleReview('approved')}
        className="text-emerald-700 hover:bg-emerald-50"
      >
        <Check className="mr-1 h-3 w-3" />
        Approve
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={isPending}
        onClick={() => handleReview('rejected')}
        className="text-red-700 hover:bg-red-50"
      >
        <X className="mr-1 h-3 w-3" />
        Reject
      </Button>
    </div>
  );
}

function SubmitterInfo({ doc }: { doc: Document }) {
  const hasSubmitter = doc.submitter_name || doc.submitter_email || doc.submitter_type;
  const hasAgent = doc.agent_name || doc.agent_email || doc.agent_phone;

  if (!hasSubmitter && !hasAgent) {
    return doc.uploaded_by ? (
      <p className="text-xs text-slate-400">Uploaded by {doc.uploaded_by}</p>
    ) : null;
  }

  return (
    <div className="mt-2 space-y-1 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">
      {hasSubmitter && (
        <p>
          <span className="font-medium text-slate-700">Submitted by:</span>{' '}
          {doc.submitter_type
            ? SUBMITTER_TYPE_LABELS[doc.submitter_type as SubmitterType]
            : 'Unknown'}
          {doc.submitter_name ? ` — ${doc.submitter_name}` : ''}
          {doc.submitter_email ? ` (${doc.submitter_email})` : ''}
          {doc.submitter_phone ? ` · ${doc.submitter_phone}` : ''}
          {doc.agency_name ? ` · ${doc.agency_name}` : ''}
        </p>
      )}
      {hasAgent && (
        <p>
          <span className="font-medium text-slate-700">Agent contact:</span>{' '}
          {[doc.agent_name, doc.agent_email, doc.agent_phone].filter(Boolean).join(' · ')}
        </p>
      )}
    </div>
  );
}

export function DocumentReviewCard({
  doc,
  subcontractorName,
}: {
  doc: Document;
  subcontractorName: string;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="font-medium">{doc.file_name}</p>
          <p className="text-sm text-slate-500">
            {subcontractorName} · {format(new Date(doc.uploaded_at), 'MMM d, yyyy h:mm a')}
          </p>
          {doc.file_type && (
            <p className="text-xs text-slate-400">
              {doc.file_type}
              {doc.file_size ? ` · ${(doc.file_size / 1024).toFixed(0)} KB` : ''}
            </p>
          )}
          <SubmitterInfo doc={doc} />
        </div>
        {doc.review_status === 'pending' ? (
          <DocumentReviewActions
            documentId={doc.id}
            subcontractorId={doc.subcontractor_id}
          />
        ) : (
          <span className="text-sm capitalize text-slate-500">{doc.review_status}</span>
        )}
      </CardContent>
    </Card>
  );
}
