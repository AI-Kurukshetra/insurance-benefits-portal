create table if not exists enrollments (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references auth.users on delete cascade,
  plan_id uuid references plans(id),
  group_id uuid references employer_groups(id),
  coverage_type text check (coverage_type in ('individual','employee_spouse','employee_children','family')) default 'individual',
  status text check (status in ('active','pending','cancelled','expired','suspended')) default 'active',
  enrolled_at timestamptz default now(),
  effective_date date default current_date,
  termination_date date,
  expires_at timestamptz,
  premium_amount numeric(10,2) not null,
  deductible_used numeric(10,2) default 0,
  oop_used numeric(10,2) default 0,
  enrollment_period text check (enrollment_period in ('open','qualifying_event','new_hire','auto_renew')) default 'open',
  qualifying_event_type text,
  is_primary_insurance boolean default true,
  other_insurance_name text,
  auto_renew boolean default true,
  notes text,
  unique (member_id, plan_id)
);

alter table enrollments enable row level security;

create policy "Members manage own enrollments" on enrollments
  for all using (auth.uid() = member_id);

create policy "Admin and employer view enrollments" on enrollments
  for select using (is_admin() or (auth.jwt() ->> 'role') = 'employer');
