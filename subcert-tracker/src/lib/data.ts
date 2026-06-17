import { createClient } from '@/lib/supabase/server';
import type { Company } from '@/lib/types';

export async function getOrCreateCompany(): Promise<Company | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: existing } = await supabase
    .from('companies')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (existing) return existing as Company;

  const companyName =
    (user.user_metadata?.company_name as string) ||
    user.email?.split('@')[0] ||
    'My Company';

  const { data: created, error } = await supabase
    .from('companies')
    .insert({ user_id: user.id, name: companyName })
    .select()
    .single();

  if (error) {
    console.error('Failed to create company:', error.message);
    return null;
  }

  return created as Company;
}

export async function refreshComplianceStatus(subcontractorId: string) {
  const supabase = await createClient();

  const [{ data: coverage }, { data: documents }, { data: requests }] =
    await Promise.all([
      supabase.from('coverage_records').select('*').eq('subcontractor_id', subcontractorId),
      supabase.from('documents').select('*').eq('subcontractor_id', subcontractorId),
      supabase
        .from('compliance_requests')
        .select('*')
        .eq('subcontractor_id', subcontractorId)
        .order('requested_at', { ascending: false })
        .limit(1),
    ]);

  const { computeComplianceStatus } = await import('@/lib/compliance');
  const computed = computeComplianceStatus({
    coverageRecords: coverage ?? [],
    documents: documents ?? [],
    latestRequest: requests?.[0] ?? null,
  });

  await supabase.from('compliance_statuses').upsert(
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

  return computed;
}
