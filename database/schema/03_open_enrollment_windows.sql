create table if not exists open_enrollment_windows (
  id uuid primary key default gen_random_uuid(),
  employer_group_id uuid references employer_groups(id) on delete cascade,
  year integer not null,
  start_date date,
  end_date date,
  is_active boolean default true,
  notes text,
  created_at timestamptz default now()
);

alter table open_enrollment_windows enable row level security;

create policy "Employer and admin manage open enrollment" on open_enrollment_windows
  for all using (is_admin() or (auth.jwt() ->> 'role') = 'employer');

create policy "Members can view their group window" on open_enrollment_windows
  for select using ((auth.jwt() ->> 'role') = 'member');
