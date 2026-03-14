create table if not exists providers_directory (
  id uuid primary key default gen_random_uuid(),
  npi text unique,
  name text not null,
  specialty text,
  type text check (type in ('dental','vision','medical','hospital')),
  accepting_new boolean default true,
  rating numeric(2,1) check (rating >= 1 and rating <= 5) default 4.5,
  review_count integer default 0,
  address text,
  city text,
  state text,
  zip text,
  phone text,
  website text,
  languages text[] default '{"English"}',
  insurances text[] default '{"BeamCare"}',
  latitude numeric(9,6),
  longitude numeric(9,6),
  office_hours jsonb default '{}',
  is_credentialed boolean default true,
  network_effective_date date default current_date,
  is_active boolean default true,
  created_at timestamptz default now()
);

alter table providers_directory enable row level security;

create policy "Public can view providers" on providers_directory
  for select using (true);

create policy "Admin can manage providers" on providers_directory
  for all using (is_admin());
