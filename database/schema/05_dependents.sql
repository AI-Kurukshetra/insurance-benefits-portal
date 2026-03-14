create table if not exists dependents (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references auth.users on delete cascade,
  full_name text not null,
  relationship text check (relationship in ('spouse','child','domestic_partner','parent','other')) not null,
  date_of_birth date not null,
  gender text check (gender in ('male','female','non_binary','prefer_not_to_say')),
  ssn_last4 text,
  is_active boolean default true,
  verification_status text check (verification_status in ('pending','verified','rejected')) default 'pending',
  added_at timestamptz default now(),
  updated_at timestamptz default now()
);

create trigger set_dependents_updated_at
  before update on dependents
  for each row execute procedure set_updated_at();

alter table dependents enable row level security;

create policy "Members manage own dependents" on dependents
  for all using (auth.uid() = member_id);

create policy "Admin can view dependents" on dependents
  for select using (is_admin());
