create table if not exists claims (
  id uuid primary key default gen_random_uuid(),
  claim_number text unique default 'CLM-' || to_char(now(),'YYYYMMDD') || '-' || upper(substring(gen_random_uuid()::text,1,8)),
  member_id uuid references auth.users on delete cascade,
  enrollment_id uuid references enrollments(id),
  plan_id uuid references plans(id),
  plan_type text,
  status text check (status in ('submitted','received','in_review','approved','rejected','paid','appealed')) default 'submitted',
  claim_type text,
  service_date date not null,
  service_end_date date,
  provider_name text,
  provider_npi text,
  facility_name text,
  diagnosis_codes text[] default '{}',
  procedure_codes text[] default '{}',
  line_items jsonb default '[]',
  amount_billed numeric(10,2) not null check (amount_billed > 0),
  amount_covered numeric(10,2),
  deductible_applied numeric(10,2) default 0,
  amount_approved numeric(10,2),
  member_liability numeric(10,2),
  coinsurance_pct numeric(5,2),
  submitted_by text check (submitted_by in ('member','provider','system')) default 'member',
  admin_notes text,
  rejection_reason text,
  appeal_notes text,
  eob_url text,
  estimated_decision_date date,
  processed_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create trigger set_claims_updated_at
  before update on claims
  for each row execute procedure set_updated_at();

alter table claims enable row level security;

create policy "Members manage own claims" on claims
  for all using (auth.uid() = member_id);

create policy "Admin and provider manage claims" on claims
  for all using (is_admin() or (auth.jwt() ->> 'role') = 'provider');
