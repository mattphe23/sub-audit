'use server';

import { revalidatePath } from 'next/cache';
import { getOrCreateCompany } from '@/lib/data';

export async function updateCompanyProfile(formData: FormData) {
  const { createClient } = await import('@/lib/supabase/server');
  const supabase = await createClient();
  const company = await getOrCreateCompany();

  if (!company) return { error: 'Not authenticated' };

  const companyName = (formData.get('company_name') as string)?.trim();
  if (!companyName) return { error: 'Company name is required' };

  const { error } = await supabase
    .from('companies')
    .update({
      name: companyName,
      primary_contact_name: (formData.get('primary_contact_name') as string)?.trim() || null,
      email: (formData.get('email') as string)?.trim() || null,
      phone: (formData.get('phone') as string)?.trim() || null,
      trade_type: (formData.get('trade_type') as string)?.trim() || null,
      state: (formData.get('state') as string)?.trim() || null,
      workers_comp_audit_month: (formData.get('workers_comp_audit_month') as string)?.trim() || null,
      certificate_holder_name: (formData.get('certificate_holder_name') as string)?.trim() || null,
      certificate_holder_address:
        (formData.get('certificate_holder_address') as string)?.trim() || null,
    })
    .eq('id', company.id);

  if (error) return { error: error.message };

  revalidatePath('/settings/company');
  revalidatePath('/dashboard');

  return { success: true };
}
