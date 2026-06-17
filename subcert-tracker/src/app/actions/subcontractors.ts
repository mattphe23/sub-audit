'use server';

import { revalidatePath } from 'next/cache';
import { getOrCreateCompany } from '@/lib/data';
import type { CsvImportRow } from '@/lib/types';

function mapSubcontractorFields(formData: FormData) {
  const legalName = (formData.get('legal_business_name') as string)?.trim();
  return {
    name: legalName,
    dba_name: (formData.get('dba_name') as string)?.trim() || null,
    trade: (formData.get('trade') as string)?.trim() || null,
    contact_name: (formData.get('contact_name') as string)?.trim() || null,
    contact_email: (formData.get('email') as string)?.trim() || null,
    contact_phone: (formData.get('phone') as string)?.trim() || null,
    notes: (formData.get('notes') as string)?.trim() || null,
  };
}

export async function createSubcontractor(formData: FormData) {
  const { createClient } = await import('@/lib/supabase/server');
  const supabase = await createClient();
  const company = await getOrCreateCompany();

  if (!company) return { error: 'Not authenticated' };

  const fields = mapSubcontractorFields(formData);
  if (!fields.name) return { error: 'Legal business name is required' };

  const { data, error } = await supabase
    .from('subcontractors')
    .insert({
      company_id: company.id,
      ...fields,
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

  const fields = mapSubcontractorFields(formData);
  if (!fields.name) return { error: 'Legal business name is required' };

  const { error } = await supabase.from('subcontractors').update(fields).eq('id', id);

  if (error) return { error: error.message };

  revalidatePath(`/subcontractors/${id}`);
  revalidatePath('/subcontractors');

  return { success: true };
}

export async function importSubcontractors(rows: CsvImportRow[]) {
  const { createClient } = await import('@/lib/supabase/server');
  const supabase = await createClient();
  const company = await getOrCreateCompany();

  if (!company) return { error: 'Not authenticated' };
  if (rows.length === 0) return { error: 'No rows to import' };

  const inserts = rows.map((row) => ({
    company_id: company.id,
    name: row.legal_business_name.trim(),
    dba_name: row.dba_name?.trim() || null,
    trade: row.trade.trim(),
    contact_name: row.contact_name.trim(),
    contact_email: row.email.trim(),
    contact_phone: row.phone.trim(),
    notes: row.notes?.trim() || null,
  }));

  const { error } = await supabase.from('subcontractors').insert(inserts);

  if (error) return { error: error.message };

  revalidatePath('/subcontractors');
  revalidatePath('/dashboard');

  return { imported: inserts.length };
}
