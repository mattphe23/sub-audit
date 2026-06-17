-- Public upload flow: submitter metadata and agent referral fields

alter table public.documents
  add column if not exists submitter_type text check (submitter_type in ('subcontractor', 'insurance_agent', 'contractor_admin')),
  add column if not exists submitter_name text,
  add column if not exists submitter_email text,
  add column if not exists submitter_phone text,
  add column if not exists agency_name text,
  add column if not exists agent_name text,
  add column if not exists agent_email text,
  add column if not exists agent_phone text;

alter table public.compliance_requests
  add column if not exists agent_name text,
  add column if not exists agent_email text,
  add column if not exists agent_phone text,
  add column if not exists agent_referral_at timestamptz,
  add column if not exists referral_submitter_name text,
  add column if not exists referral_submitter_email text;
