import { notFound } from 'next/navigation';
import { Shield } from 'lucide-react';
import { PublicUploadForm } from '@/components/public-upload-form';
import { createServiceClient } from '@/lib/supabase/admin';
import { getSubcontractorDisplayName } from '@/lib/subcontractor';

function ExpiredLinkMessage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-slate-900">Link expired</h1>
        <p className="mt-2 text-sm text-slate-500">
          This upload link is no longer valid. Contact the contractor for a new request.
        </p>
      </div>
    </div>
  );
}

async function loadComplianceRequest(token: string) {
  try {
    const admin = createServiceClient();
    const { data, error } = await admin
      .from('compliance_requests')
      .select('*, subcontractors(name, dba_name, companies(name))')
      .eq('token', token)
      .single();

    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}

export default async function PublicUploadPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const complianceRequest = await loadComplianceRequest(token);

  if (!complianceRequest) notFound();

  if (
    complianceRequest.status === 'expired' ||
    new Date(complianceRequest.expires_at) < new Date()
  ) {
    return <ExpiredLinkMessage />;
  }

  const sub = complianceRequest.subcontractors;
  const subcontractorName = sub
    ? getSubcontractorDisplayName({ name: sub.name, dba_name: sub.dba_name })
    : 'Subcontractor';
  const contractorName = sub?.companies?.name ?? 'Your customer';

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 pb-12 sm:py-12">
      <div className="mx-auto max-w-lg">
        <div className="mb-6 text-center sm:mb-8">
          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-slate-900 text-white">
            <Shield className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">Submit Insurance Certificate</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
            Your customer needs proof of insurance for workers&apos; comp audit records. Upload your
            certificate of insurance or forward this request to your insurance agent.
          </p>
        </div>

        <div className="mb-6 rounded-lg border bg-white p-4 text-sm">
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Customer</p>
              <p className="font-medium text-slate-900">{contractorName}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Subcontractor
              </p>
              <p className="font-medium text-slate-900">{subcontractorName}</p>
            </div>
          </div>
        </div>

        {complianceRequest.message && (
          <div className="mb-6 rounded-lg border bg-white p-4 text-sm text-slate-600">
            <p className="font-medium text-slate-900">Note from {contractorName}:</p>
            <p className="mt-1">{complianceRequest.message}</p>
          </div>
        )}

        <PublicUploadForm
          token={token}
          subcontractorName={subcontractorName}
          contractorName={contractorName}
        />
      </div>
    </div>
  );
}
