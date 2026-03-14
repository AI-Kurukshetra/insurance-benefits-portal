create extension if not exists "pgcrypto";

create or replace function is_admin() returns boolean
language sql stable as $$
  select coalesce((auth.jwt() ->> 'role') = 'admin', false);
$$;

create or replace function is_employer_or_broker() returns boolean
language sql stable as $$
  select (auth.jwt() ->> 'role') in ('employer','broker');
$$;

create or replace function generate_member_id() returns text
language plpgsql as $$
begin
  return 'BC' || lpad(floor(random() * 99999999)::text, 8, '0');
end;
$$;

create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  email text unique not null,
  full_name text default '',
  phone text,
  role text check (role in ('member','employer','broker','provider','admin')) default 'member',
  avatar_url text,
  member_id text unique,
  department text,
  job_title text,
  date_of_birth date,
  address text,
  city text,
  state text,
  zip text,
  hipaa_consent boolean default false,
  hipaa_consented_at timestamptz,
  onboarding_complete boolean default false,
  notification_prefs jsonb default '{"email_claims":true,"email_enrollment":true,"inapp_all":true}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, member_id)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name',''),
    coalesce(new.raw_user_meta_data->>'role','member'),
    generate_member_id()
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    role = excluded.role;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at
  before update on profiles
  for each row execute procedure set_updated_at();

alter table profiles enable row level security;

create policy "Profiles are viewable by owner" on profiles
  for select using (auth.uid() = id);

create policy "Profiles are updatable by owner" on profiles
  for update using (auth.uid() = id);

create policy "Profiles are insertable by owner" on profiles
  for insert with check (auth.uid() = id);

create policy "Profiles are deletable by owner" on profiles
  for delete using (auth.uid() = id);

create policy "Admin can manage profiles" on profiles
  for all using (is_admin());

create policy "Employer and broker can view members" on profiles
  for select using (is_employer_or_broker() and role = 'member');
