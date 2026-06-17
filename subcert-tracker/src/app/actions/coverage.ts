'use server';

import { revalidatePath } from 'next/cache';
import { refreshComplianceStatus } from '@/lib/data';

export async function saveCoverageRecord(subcontractorId: string, formData: FormData) {
  const { createClient } = await import('@/lib/supabase/server');
  const supabase = await createClient();

  const coverageType = formData.get('coverage_type') as 'wc' | 'gl';
  const documentId = (formData.get('document_id') as string) || null;

  const { error } = await supabase.from('coverage_records').insert({
    subcontractor_id: subcontractorId,
    document_id: documentId,
    coverage_type: coverageType,
    carrier: (formData.get('carrier') as string) || null,
    policy_number: (formData.get('policy_number') as string) || null,
    effective_date: (formData.get('effective_date') as string) || null,
    expiration_date: (formData.get('expiration_date') as string) || null,
    limits: (formData.get('limits') as string) || null,
    additional_insured: formData.get('additional_insured') === 'on',
    waiver_of_subrogation: formData.get('waiver_of_subrogation') === 'on',
    notes: (formData.get('notes') as string) || null,
  });

  if (error) return { error: error.message };

  await refreshComplianceStatus(subcontractorId);

  revalidatePath(`/subcontractors/${subcontractorId}`);
  revalidatePath('/dashboard');
  revalidatePath('/audit-export');

  return { success: true };
}

export async function reviewDocument(
  documentId: string,
  status: 'approved' | 'rejected',
  subcontractorId: string
) {
  const { createClient } = await import('@/lib/supabase/server');
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase
    .from('documents')
    .update({
      review_status: status,
      reviewed_at: new Date().toISOString(),
      reviewed_by: user?.id ?? null,
    })
    .eq('id', documentId);

  if (error) return { error: error.message };

  await refreshComplianceStatus(subcontractorId);

  revalidatePath('/documents/review');
  revalidatePath(`/subcontractors/${subcontractorId}`);
  revalidatePath('/dashboard');

  return { success: true };
}
