import { notFound } from 'next/navigation';
import { Shield } from 'lucide-react';
import { PublicUploadForm } from '@/components/public-upload-form';
import { createServiceClient } from '@/lib/supabase/admin';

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
      .select('*, subcontractors(name, companies(name))')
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

  const subcontractorName = complianceRequest.subcontractors?.name ?? 'Subcontractor';
  const contractorName = complianceRequest.subcontractors?.companies?.name ?? 'Contractor';

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-slate-900 text-white">
            <Shield className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900">SubCert Tracker</h1>
          <p className="text-sm text-slate-500">Secure certificate upload</p>
        </div>

        {complianceRequest.message && (
          <div className="mb-4 rounded-md border bg-white p-4 text-sm text-slate-600">
            <p className="font-medium text-slate-900">Message from {contractorName}:</p>
            <p className="mt-1">{complianceRequest.message}</p>
          </div>
        )}

        <PublicUploadForm
          token={token}
          subcontractorName={subcontractorName}
          contractorName={contractorName}
        />

        <p className="mt-6 text-center text-xs text-slate-400">
          Your document will be reviewed by {contractorName}. No account required.
        </p>
      </div>
    </div>
  );
}
