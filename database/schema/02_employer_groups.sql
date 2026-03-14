create table if not exists employer_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text,
  employee_count integer,
  contact_email text,
  contact_phone text,
  address text,
  city text,
  state text,
  zip text,
  group_number text unique,
  admin_user_id uuid references profiles(id),
  is_active boolean default true,
  created_at timestamptz default now()
);

alter table employer_groups enable row level security;

create policy "Public can view employer groups" on employer_groups
  for select using (true);

create policy "Admin and employer manage groups" on employer_groups
  for all using (is_admin() or (auth.jwt() ->> 'role') = 'employer');
