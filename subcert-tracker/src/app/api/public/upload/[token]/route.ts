import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/admin';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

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
    const file = formData.get('file') as File | null;
    const uploadedBy = (formData.get('uploaded_by') as string) || 'subcontractor';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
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

    const { error: docError } = await admin.from('documents').insert({
      subcontractor_id: subcontractorId,
      compliance_request_id: complianceRequest.id,
      file_name: file.name,
      file_path: filePath,
      file_type: file.type,
      file_size: file.size,
      uploaded_by: uploadedBy,
      review_status: 'pending',
    });

    if (docError) {
      return NextResponse.json({ error: 'Failed to save document record' }, { status: 500 });
    }

    await admin
      .from('compliance_requests')
      .update({ status: 'submitted', submitted_at: new Date().toISOString() })
      .eq('id', complianceRequest.id);

    // Refresh compliance status using service client path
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

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Public upload error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
