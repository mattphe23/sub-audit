-- Pilot readiness: additional company and subcontractor fields
-- Run this if you already applied an earlier version of schema.sql

alter table public.companies
  add column if not exists primary_contact_name text,
  add column if not exists email text,
  add column if not exists phone text,
  add column if not exists trade_type text,
  add column if not exists state text,
  add column if not exists workers_comp_audit_month text,
  add column if not exists certificate_holder_name text,
  add column if not exists certificate_holder_address text,
  add column if not exists updated_at timestamptz not null default now();

alter table public.subcontractors
  add column if not exists dba_name text;

-- updated_at trigger for companies (idempotent)
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists companies_updated_at on public.companies;
create trigger companies_updated_at
  before update on public.companies
  for each row execute function public.set_updated_at();
