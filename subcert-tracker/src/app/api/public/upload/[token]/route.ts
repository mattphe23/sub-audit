import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/admin';
import type { SubmitterType } from '@/lib/types';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const VALID_SUBMITTER_TYPES: SubmitterType[] = [
  'subcontractor',
  'insurance_agent',
  'contractor_admin',
];

async function refreshComplianceForSub(admin: ReturnType<typeof createServiceClient>, subcontractorId: string) {
  const { computeComplianceStatus } = await import('@/lib/compliance');

  const [{ data: coverage }, { data: documents }, { data: requests }] = await Promise.all([
    admin.from('coverage_records').select('*').eq('subcontractor_id', subcontractorId),
    admin.from('documents').select('*').eq('subcontractor_id', subcontractorId),
    admin
      .from('compliance_requests')
      .select('*')
      .eq('subcontractor_id', subcontractorId)
      .order('requested_at', { ascending: false })
      .limit(1),
  ]);

  const computed = computeComplianceStatus({
    coverageRecords: coverage ?? [],
    documents: documents ?? [],
    latestRequest: requests?.[0] ?? null,
  });

  await admin.from('compliance_statuses').upsert(
    {
      subcontractor_id: subcontractorId,
      status: computed.status,
      wc_status: computed.wcStatus,
      gl_status: computed.glStatus,
      wc_expiration: computed.wcExpiration,
      gl_expiration: computed.glExpiration,
      last_updated: new Date().toISOString(),
    },
    { onConflict: 'subcontractor_id' }
  );
}

function getString(formData: FormData, key: string): string {
  return ((formData.get(key) as string) ?? '').trim();
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const admin = createServiceClient();

    const { data: complianceRequest, error: reqError } = await admin
      .from('compliance_requests')
      .select('*, subcontractors(id, name, company_id, companies(name))')
      .eq('token', token)
      .single();

    if (reqError || !complianceRequest) {
      return NextResponse.json({ error: 'Invalid or expired upload link' }, { status: 404 });
    }

    if (complianceRequest.status === 'expired') {
      return NextResponse.json({ error: 'This upload link has expired' }, { status: 410 });
    }

    if (new Date(complianceRequest.expires_at) < new Date()) {
      await admin
        .from('compliance_requests')
        .update({ status: 'expired' })
        .eq('id', complianceRequest.id);
      return NextResponse.json({ error: 'This upload link has expired' }, { status: 410 });
    }

    const formData = await request.formData();
    const intent = getString(formData, 'intent');

    if (intent === 'agent_referral') {
      const agentEmail = getString(formData, 'agent_email');
      if (!agentEmail) {
        return NextResponse.json({ error: 'Agent email is required' }, { status: 400 });
      }

      const { error } = await admin
        .from('compliance_requests')
        .update({
          agent_name: getString(formData, 'agent_name') || null,
          agent_email: agentEmail,
          agent_phone: getString(formData, 'agent_phone') || null,
          agent_referral_at: new Date().toISOString(),
          referral_submitter_name: getString(formData, 'submitter_name') || null,
          referral_submitter_email: getString(formData, 'submitter_email') || null,
        })
        .eq('id', complianceRequest.id);

      if (error) {
        return NextResponse.json({ error: 'Failed to save agent contact' }, { status: 500 });
      }

      return NextResponse.json({ success: true, agentSaved: true });
    }

    const file = formData.get('file') as File | null;
    const submitterType = getString(formData, 'submitter_type') as SubmitterType;
    const submitterName = getString(formData, 'submitter_name');
    const submitterEmail = getString(formData, 'submitter_email');
    const confirmsSub = formData.get('confirm_subcontractor') === 'on';
    const confirmsReview = formData.get('confirm_review') === 'on';

    if (!file || file.size === 0) {
      return NextResponse.json({ error: 'Please select a file to upload' }, { status: 400 });
    }

    if (!VALID_SUBMITTER_TYPES.includes(submitterType)) {
      return NextResponse.json({ error: 'Please select who is submitting' }, { status: 400 });
    }

    if (!submitterName) {
      return NextResponse.json({ error: 'Submitter name is required' }, { status: 400 });
    }

    if (!submitterEmail) {
      return NextResponse.json({ error: 'Submitter email is required' }, { status: 400 });
    }

    if (!confirmsSub || !confirmsReview) {
      return NextResponse.json({ error: 'Please confirm both checkboxes before submitting' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File exceeds 10 MB limit' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Upload PDF, JPG, or PNG.' },
        { status: 400 }
      );
    }

    const subcontractorId = complianceRequest.subcontractor_id;
    const ext = file.name.split('.').pop() ?? 'pdf';
    const filePath = `${subcontractorId}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await admin.storage
      .from('coi-documents')
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError.message);
      return NextResponse.json({ error: 'Failed to store document' }, { status: 500 });
    }

    const agentName = getString(formData, 'agent_name') || null;
    const agentEmail = getString(formData, 'agent_email') || null;
    const agentPhone = getString(formData, 'agent_phone') || null;

    const { error: docError } = await admin.from('documents').insert({
      subcontractor_id: subcontractorId,
      compliance_request_id: complianceRequest.id,
      file_name: file.name,
      file_path: filePath,
      file_type: file.type,
      file_size: file.size,
      uploaded_by: submitterName,
      submitter_type: submitterType,
      submitter_name: submitterName,
      submitter_email: submitterEmail,
      submitter_phone: getString(formData, 'submitter_phone') || null,
      agency_name: getString(formData, 'agency_name') || null,
      agent_name: agentName,
      agent_email: agentEmail,
      agent_phone: agentPhone,
      review_status: 'pending',
    });

    if (docError) {
      return NextResponse.json({ error: 'Failed to save document record' }, { status: 500 });
    }

    if (agentEmail) {
      await admin
        .from('compliance_requests')
        .update({
          agent_name: agentName,
          agent_email: agentEmail,
          agent_phone: agentPhone,
          agent_referral_at: new Date().toISOString(),
          referral_submitter_name: submitterName,
          referral_submitter_email: submitterEmail,
        })
        .eq('id', complianceRequest.id);
    }

    await admin
      .from('compliance_requests')
      .update({ status: 'submitted', submitted_at: new Date().toISOString() })
      .eq('id', complianceRequest.id);

    await refreshComplianceForSub(admin, subcontractorId);

    return NextResponse.json({
      success: true,
      agentCaptured: Boolean(agentEmail),
    });
  } catch (err) {
    console.error('Public upload error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
