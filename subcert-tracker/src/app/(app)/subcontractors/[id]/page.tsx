import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { ButtonLink } from '@/components/button-link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/components/status-badge';
import { RequestUploadLink } from '@/components/request-upload-link';
import { CopyRequestLink } from '@/components/copy-request-link';
import { CoverageForm } from '@/components/coverage-form';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateCompany } from '@/lib/data';
import { getSubcontractorDisplayName } from '@/lib/subcontractor';

export default async function SubcontractorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const company = await getOrCreateCompany();

  const { data: sub } = await supabase
    .from('subcontractors')
    .select('*, compliance_statuses(*)')
    .eq('id', id)
    .eq('company_id', company!.id)
    .single();

  if (!sub) notFound();

  const [{ data: documents }, { data: coverage }, { data: requests }] = await Promise.all([
    supabase
      .from('documents')
      .select('*')
      .eq('subcontractor_id', id)
      .order('uploaded_at', { ascending: false }),
    supabase
      .from('coverage_records')
      .select('*')
      .eq('subcontractor_id', id)
      .order('expiration_date', { ascending: false }),
    supabase
      .from('compliance_requests')
      .select('*')
      .eq('subcontractor_id', id)
      .order('requested_at', { ascending: false }),
  ]);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const status = sub.compliance_statuses;

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-start justify-between gap-4">
        <div>
          <ButtonLink variant="ghost" size="sm" href="/subcontractors" className="mb-2 -ml-2">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back
          </ButtonLink>
          <h1 className="text-2xl font-semibold text-slate-900">
            {getSubcontractorDisplayName(sub)}
          </h1>
          <p className="text-sm text-slate-500">{sub.trade ?? 'No trade specified'}</p>
        </div>
        <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center">
          {status && <StatusBadge status={status.status} />}
          <CopyRequestLink subcontractorId={id} />
          <RequestUploadLink
            subcontractorId={id}
            subcontractorName={sub.name}
            contactEmail={sub.contact_email}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs font-medium uppercase text-slate-500">WC expiration</p>
            <p className="mt-1 text-lg font-semibold">
              {status?.wc_expiration
                ? format(new Date(status.wc_expiration), 'MMM d, yyyy')
                : 'Not on file'}
            </p>
            <p className="text-xs text-slate-500">Status: {status?.wc_status ?? 'unknown'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs font-medium uppercase text-slate-500">GL expiration</p>
            <p className="mt-1 text-lg font-semibold">
              {status?.gl_expiration
                ? format(new Date(status.gl_expiration), 'MMM d, yyyy')
                : 'Not on file'}
            </p>
            <p className="text-xs text-slate-500">Status: {status?.gl_status ?? 'unknown'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs font-medium uppercase text-slate-500">Contact</p>
            <p className="mt-1 font-medium">{sub.contact_name ?? '—'}</p>
            <p className="text-sm text-slate-500">{sub.contact_email ?? '—'}</p>
            <p className="text-sm text-slate-500">{sub.contact_phone ?? ''}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="documents">
        <TabsList>
          <TabsTrigger value="documents">Documents ({documents?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="coverage">Coverage ({coverage?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="requests">Requests ({requests?.length ?? 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="space-y-4">
          {(documents ?? []).length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-sm text-slate-500">
                No documents uploaded yet. Request a COI to get started.
              </CardContent>
            </Card>
          ) : (
            (documents ?? []).map((doc) => (
              <Card key={doc.id}>
                <CardContent className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-medium">{doc.file_name}</p>
                    <p className="text-sm text-slate-500">
                      Uploaded {format(new Date(doc.uploaded_at), 'MMM d, yyyy')}
                      {doc.uploaded_by ? ` by ${doc.uploaded_by}` : ''}
                    </p>
                    <p className="text-xs capitalize text-slate-400">
                      Review: {doc.review_status}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="coverage" className="space-y-4">
          <CoverageForm subcontractorId={id} />
          <Separator />
          {(coverage ?? []).map((rec) => (
            <Card key={rec.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base uppercase">{rec.coverage_type}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2 text-sm sm:grid-cols-2">
                <p>
                  <span className="text-slate-500">Carrier:</span> {rec.carrier ?? '—'}
                </p>
                <p>
                  <span className="text-slate-500">Policy:</span> {rec.policy_number ?? '—'}
                </p>
                <p>
                  <span className="text-slate-500">Expires:</span>{' '}
                  {rec.expiration_date
                    ? format(new Date(rec.expiration_date), 'MMM d, yyyy')
                    : '—'}
                </p>
                <p>
                  <span className="text-slate-500">Limits:</span> {rec.limits ?? '—'}
                </p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="requests" className="space-y-4">
          {(requests ?? []).length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-sm text-slate-500">
                No compliance requests sent yet.
              </CardContent>
            </Card>
          ) : (
            (requests ?? []).map((req) => (
              <Card key={req.id}>
                <CardContent className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-medium capitalize">{req.status}</p>
                    <p className="text-sm text-slate-500">
                      Sent {format(new Date(req.requested_at), 'MMM d, yyyy')} · Expires{' '}
                      {format(new Date(req.expires_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                  {req.status === 'pending' && (
                    <ButtonLink variant="outline" size="sm" href={`${appUrl}/upload/${req.token}`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="mr-1 h-3 w-3" />
                      Upload link
                    </ButtonLink>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      {sub.notes && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">{sub.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
