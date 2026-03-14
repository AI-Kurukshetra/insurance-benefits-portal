create table if not exists beneficiaries (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references auth.users on delete cascade,
  enrollment_id uuid references enrollments(id),
  full_name text not null,
  relationship text check (relationship in ('spouse','child','parent','sibling','other','trust','estate')) not null,
  percentage numeric(5,2) check (percentage > 0 and percentage <= 100) not null,
  is_primary boolean default true,
  date_of_birth date,
  phone text,
  address text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create trigger set_beneficiaries_updated_at
  before update on beneficiaries
  for each row execute procedure set_updated_at();

alter table beneficiaries enable row level security;

create policy "Members manage own beneficiaries" on beneficiaries
  for all using (auth.uid() = member_id);
