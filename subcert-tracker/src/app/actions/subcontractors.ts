'use server';

import { revalidatePath } from 'next/cache';
import { getOrCreateCompany, refreshComplianceStatus } from '@/lib/data';

export async function createSubcontractor(formData: FormData) {
  const { createClient } = await import('@/lib/supabase/server');
  const supabase = await createClient();
  const company = await getOrCreateCompany();

  if (!company) return { error: 'Not authenticated' };

  const name = formData.get('name') as string;
  if (!name?.trim()) return { error: 'Company name is required' };

  const { data, error } = await supabase
    .from('subcontractors')
    .insert({
      company_id: company.id,
      name: name.trim(),
      trade: (formData.get('trade') as string) || null,
      contact_name: (formData.get('contact_name') as string) || null,
      contact_email: (formData.get('contact_email') as string) || null,
      contact_phone: (formData.get('contact_phone') as string) || null,
      notes: (formData.get('notes') as string) || null,
    })
    .select('id')
    .single();

  if (error) return { error: error.message };

  revalidatePath('/subcontractors');
  revalidatePath('/dashboard');

  return { id: data.id };
}

export async function updateSubcontractor(id: string, formData: FormData) {
  const { createClient } = await import('@/lib/supabase/server');
  const supabase = await createClient();

  const { error } = await supabase
    .from('subcontractors')
    .update({
      name: (formData.get('name') as string)?.trim(),
      trade: (formData.get('trade') as string) || null,
      contact_name: (formData.get('contact_name') as string) || null,
      contact_email: (formData.get('contact_email') as string) || null,
      contact_phone: (formData.get('contact_phone') as string) || null,
      notes: (formData.get('notes') as string) || null,
    })
    .eq('id', id);

  if (error) return { error: error.message };

  revalidatePath(`/subcontractors/${id}`);
  revalidatePath('/subcontractors');

  return { success: true };
}
