'use server';

import { revalidatePath } from 'next/cache';
import { getOrCreateCompany, refreshComplianceStatus } from '@/lib/data';
import { buildComplianceRequestEmail, sendEmail } from '@/lib/email';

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

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const uploadUrl = `${appUrl}/upload/${request.token}`;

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
  revalidatePath('/dashboard');

  return { uploadUrl };
}
