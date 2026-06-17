'use client';

import { useTransition } from 'react';
import { format } from 'date-fns';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { reviewDocument } from '@/app/actions/coverage';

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

export function DocumentReviewCard({
  doc,
  subcontractorName,
}: {
  doc: {
    id: string;
    subcontractor_id: string;
    file_name: string;
    uploaded_at: string;
    uploaded_by: string | null;
    review_status: string;
  };
  subcontractorName: string;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium">{doc.file_name}</p>
          <p className="text-sm text-slate-500">
            {subcontractorName} · {format(new Date(doc.uploaded_at), 'MMM d, yyyy h:mm a')}
          </p>
          {doc.uploaded_by && (
            <p className="text-xs text-slate-400">Uploaded by {doc.uploaded_by}</p>
          )}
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
