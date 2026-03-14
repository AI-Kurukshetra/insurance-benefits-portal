create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  type text check (type in ('dental','vision','life','disability','accident','hospital_indemnity','critical_illness','supplemental')) not null,
  tier text check (tier in ('basic','standard','premium','enterprise')) not null,
  coverage_network text default 'BeamCare Network',
  description text,
  short_description text,
  coverage_details jsonb default '{}',
  highlights text[] default '{}',
  premium_individual numeric(10,2) not null,
  premium_family numeric(10,2) not null,
  duration_months integer default 12,
  waiting_period_days integer default 0,
  max_coverage numeric(12,2),
  deductible numeric(10,2),
  out_of_pocket_max numeric(10,2),
  network_size integer default 0,
  available_states text[] default '{}',
  document_url text,
  document_name text,
  is_active boolean default true,
  is_featured boolean default false,
  sort_order integer default 0,
  tags text[] default '{}',
  recommendation_score integer default 0,
  created_by uuid references auth.users,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create trigger set_plans_updated_at
  before update on plans
  for each row execute procedure set_updated_at();

alter table plans enable row level security;

create policy "Public can view active plans" on plans
  for select using (is_active = true);

create policy "Admin can manage plans" on plans
  for all using (is_admin());
