-- SubCert Tracker — Supabase schema
-- Run this in the Supabase SQL editor after creating your project.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Companies (one per contractor org)
create table if not exists public.companies (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  primary_contact_name text,
  email text,
  phone text,
  trade_type text,
  state text,
  workers_comp_audit_month text,
  certificate_holder_name text,
  certificate_holder_address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Subcontractors
create table if not exists public.subcontractors (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null,
  dba_name text,
  trade text,
  contact_name text,
  contact_email text,
  contact_phone text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Compliance upload requests (unique token for public upload)
create table if not exists public.compliance_requests (
  id uuid primary key default uuid_generate_v4(),
  subcontractor_id uuid not null references public.subcontractors(id) on delete cascade,
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  status text not null default 'pending' check (status in ('pending', 'submitted', 'expired')),
  message text,
  agent_name text,
  agent_email text,
  agent_phone text,
  agent_referral_at timestamptz,
  referral_submitter_name text,
  referral_submitter_email text,
  requested_at timestamptz not null default now(),
  submitted_at timestamptz,
  expires_at timestamptz not null default (now() + interval '30 days')
);

-- Uploaded COI documents
create table if not exists public.documents (
  id uuid primary key default uuid_generate_v4(),
  subcontractor_id uuid not null references public.subcontractors(id) on delete cascade,
  compliance_request_id uuid references public.compliance_requests(id) on delete set null,
  file_name text not null,
  file_path text not null,
  file_type text,
  file_size bigint,
  uploaded_at timestamptz not null default now(),
  uploaded_by text,
  submitter_type text check (submitter_type in ('subcontractor', 'insurance_agent', 'contractor_admin')),
  submitter_name text,
  submitter_email text,
  submitter_phone text,
  agency_name text,
  agent_name text,
  agent_email text,
  agent_phone text,
  review_status text not null default 'pending' check (review_status in ('pending', 'approved', 'rejected')),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id)
);

-- Coverage details manually entered from COI
create table if not exists public.coverage_records (
  id uuid primary key default uuid_generate_v4(),
  subcontractor_id uuid not null references public.subcontractors(id) on delete cascade,
  document_id uuid references public.documents(id) on delete set null,
  coverage_type text not null check (coverage_type in ('wc', 'gl')),
  carrier text,
  policy_number text,
  effective_date date,
  expiration_date date,
  limits text,
  additional_insured boolean default false,
  waiver_of_subrogation boolean default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Computed compliance status per subcontractor
create table if not exists public.compliance_statuses (
  id uuid primary key default uuid_generate_v4(),
  subcontractor_id uuid not null unique references public.subcontractors(id) on delete cascade,
  status text not null default 'not_requested' check (status in (
    'not_requested', 'requested', 'submitted', 'compliant',
    'expiring_soon', 'expired', 'missing_wc', 'missing_gl', 'review_needed'
  )),
  wc_status text,
  gl_status text,
  wc_expiration date,
  gl_expiration date,
  notes text,
  last_updated timestamptz not null default now()
);

-- Indexes
create index if not exists idx_subcontractors_company on public.subcontractors(company_id);
create index if not exists idx_compliance_requests_token on public.compliance_requests(token);
create index if not exists idx_compliance_requests_sub on public.compliance_requests(subcontractor_id);
create index if not exists idx_documents_sub on public.documents(subcontractor_id);
create index if not exists idx_documents_review on public.documents(review_status);
create index if not exists idx_coverage_sub on public.coverage_records(subcontractor_id);
create index if not exists idx_coverage_type on public.coverage_records(coverage_type);

-- Updated_at trigger for subcontractors
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger subcontractors_updated_at
  before update on public.subcontractors
  for each row execute function public.set_updated_at();

create trigger companies_updated_at
  before update on public.companies
  for each row execute function public.set_updated_at();

create trigger coverage_records_updated_at
  before update on public.coverage_records
  for each row execute function public.set_updated_at();

-- Auto-create compliance_status row when subcontractor is created
create or replace function public.create_compliance_status()
returns trigger as $$
begin
  insert into public.compliance_statuses (subcontractor_id, status)
  values (new.id, 'not_requested');
  return new;
end;
$$ language plpgsql;

create trigger subcontractor_compliance_status
  after insert on public.subcontractors
  for each row execute function public.create_compliance_status();

-- Row Level Security
alter table public.companies enable row level security;
alter table public.subcontractors enable row level security;
alter table public.compliance_requests enable row level security;
alter table public.documents enable row level security;
alter table public.coverage_records enable row level security;
alter table public.compliance_statuses enable row level security;

-- Companies: users can only access their own
create policy "Users manage own companies"
  on public.companies for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Subcontractors: via company ownership
create policy "Users manage own subcontractors"
  on public.subcontractors for all
  using (
    company_id in (select id from public.companies where user_id = auth.uid())
  )
  with check (
    company_id in (select id from public.companies where user_id = auth.uid())
  );

-- Compliance requests: owners + public read by token (for upload page)
create policy "Users manage own compliance requests"
  on public.compliance_requests for all
  using (
    subcontractor_id in (
      select s.id from public.subcontractors s
      join public.companies c on c.id = s.company_id
      where c.user_id = auth.uid()
    )
  )
  with check (
    subcontractor_id in (
      select s.id from public.subcontractors s
      join public.companies c on c.id = s.company_id
      where c.user_id = auth.uid()
    )
  );

create policy "Public can read compliance requests by token"
  on public.compliance_requests for select
  using (true);

-- Documents: owners manage; public can insert via service role (handled in API)
create policy "Users manage own documents"
  on public.documents for all
  using (
    subcontractor_id in (
      select s.id from public.subcontractors s
      join public.companies c on c.id = s.company_id
      where c.user_id = auth.uid()
    )
  )
  with check (
    subcontractor_id in (
      select s.id from public.subcontractors s
      join public.companies c on c.id = s.company_id
      where c.user_id = auth.uid()
    )
  );

-- Coverage records
create policy "Users manage own coverage records"
  on public.coverage_records for all
  using (
    subcontractor_id in (
      select s.id from public.subcontractors s
      join public.companies c on c.id = s.company_id
      where c.user_id = auth.uid()
    )
  )
  with check (
    subcontractor_id in (
      select s.id from public.subcontractors s
      join public.companies c on c.id = s.company_id
      where c.user_id = auth.uid()
    )
  );

-- Compliance statuses
create policy "Users manage own compliance statuses"
  on public.compliance_statuses for all
  using (
    subcontractor_id in (
      select s.id from public.subcontractors s
      join public.companies c on c.id = s.company_id
      where c.user_id = auth.uid()
    )
  )
  with check (
    subcontractor_id in (
      select s.id from public.subcontractors s
      join public.companies c on c.id = s.company_id
      where c.user_id = auth.uid()
    )
  );

-- Storage bucket (run separately in Supabase dashboard or via API):
-- Bucket name: coi-documents
-- Public: false
-- Allowed MIME types: application/pdf, image/jpeg, image/png
