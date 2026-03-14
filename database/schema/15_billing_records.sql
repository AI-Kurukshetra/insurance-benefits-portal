create table if not exists billing_records (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references auth.users on delete cascade,
  enrollment_id uuid references enrollments(id),
  billing_period_start date,
  billing_period_end date,
  amount_due numeric(10,2),
  amount_paid numeric(10,2) default 0,
  status text check (status in ('pending','paid','overdue','waived')) default 'pending',
  payment_method text default 'payroll_deduction',
  paid_at timestamptz,
  due_date date,
  invoice_number text unique,
  created_at timestamptz default now()
);

alter table billing_records enable row level security;

create policy "Members manage own billing" on billing_records
  for all using (auth.uid() = member_id);

create policy "Admin and employer view billing" on billing_records
  for select using (is_admin() or (auth.jwt() ->> 'role') = 'employer');
