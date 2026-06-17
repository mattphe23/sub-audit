'use server';

import { revalidatePath } from 'next/cache';
import { getOrCreateCompany, refreshComplianceStatus } from '@/lib/data';
import { buildUploadUrl } from '@/lib/subcontractor';
import { buildComplianceRequestEmail, sendEmail } from '@/lib/email';

async function findActiveRequest(
  supabase: Awaited<ReturnType<typeof import('@/lib/supabase/server').createClient>>,
  subcontractorId: string
) {
  const { data } = await supabase
    .from('compliance_requests')
    .select('token, expires_at, status')
    .eq('subcontractor_id', subcontractorId)
    .eq('status', 'pending')
    .order('requested_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!data) return null;
  if (new Date(data.expires_at) < new Date()) return null;
  return data;
}

export async function getOrCreateUploadLink(subcontractorId: string) {
  const { createClient } = await import('@/lib/supabase/server');
  const supabase = await createClient();
  const company = await getOrCreateCompany();

  if (!company) return { error: 'Not authenticated' };

  const existing = await findActiveRequest(supabase, subcontractorId);
  if (existing) {
    return { uploadUrl: buildUploadUrl(existing.token) };
  }

  const { data: request, error } = await supabase
    .from('compliance_requests')
    .insert({
      subcontractor_id: subcontractorId,
      status: 'pending',
    })
    .select('token')
    .single();

  if (error) return { error: error.message };

  await refreshComplianceStatus(subcontractorId);

  revalidatePath(`/subcontractors/${subcontractorId}`);
  revalidatePath('/subcontractors');
  revalidatePath('/dashboard');

  return { uploadUrl: buildUploadUrl(request.token) };
}

export async function createComplianceRequest(subcontractorId: string, formData: FormData) {
  const { createClient } = await import('@/lib/supabase/server');
  const supabase = await createClient();
  const company = await getOrCreateCompany();

  if (!company) return { error: 'Not authenticated' };

  const message = (formData.get('message') as string) || null;

  const { data: sub } = await supabase
    .from('subcontractors')
    .select('name, contact_email')
    .eq('id', subcontractorId)
    .single();

  if (!sub) return { error: 'Subcontractor not found' };

  const existing = await findActiveRequest(supabase, subcontractorId);
  if (existing) {
    const uploadUrl = buildUploadUrl(existing.token);
    return { uploadUrl };
  }

  const { data: request, error } = await supabase
    .from('compliance_requests')
    .insert({
      subcontractor_id: subcontractorId,
      message,
      status: 'pending',
    })
    .select('token')
    .single();

  if (error) return { error: error.message };

  await refreshComplianceStatus(subcontractorId);

  const uploadUrl = buildUploadUrl(request.token);

  if (sub.contact_email) {
    const { subject, body } = buildComplianceRequestEmail({
      subcontractorName: sub.name,
      uploadUrl,
      contractorName: company.name,
      message: message ?? undefined,
    });
    await sendEmail({ to: sub.contact_email, subject, body });
  }

  revalidatePath(`/subcontractors/${subcontractorId}`);
  revalidatePath('/subcontractors');
  revalidatePath('/dashboard');

  return { uploadUrl };
}
