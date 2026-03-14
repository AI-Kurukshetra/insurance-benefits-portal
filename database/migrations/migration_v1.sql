-- BeamCare migration v1
-- Schema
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
create table if not exists claim_receipts (
  id uuid primary key default gen_random_uuid(),
  claim_id uuid references claims(id) on delete cascade,
  uploaded_by uuid references auth.users,
  file_name text,
  file_url text,
  storage_path text,
  file_type text check (file_type in ('pdf','jpg','jpeg','png','webp')),
  file_size bigint,
  thumbnail_url text,
  description text,
  uploaded_at timestamptz default now()
);

alter table claim_receipts enable row level security;

create policy "Members manage receipts for own claims" on claim_receipts
  for all using (
    auth.uid() = uploaded_by or
    auth.uid() in (select member_id from claims where id = claim_id)
  );

create policy "Admin can view receipts" on claim_receipts
  for select using (is_admin());
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users on delete cascade,
  plan_id uuid references plans(id),
  claim_id uuid references claims(id),
  name text not null,
  description text,
  file_url text not null,
  storage_path text,
  file_type text,
  file_size bigint,
  category text check (category in ('policy','eob','claim_attachment','id_card','general','compliance')),
  is_public boolean default false,
  uploaded_at timestamptz default now()
);

alter table documents enable row level security;

create policy "Members manage own documents" on documents
  for all using (auth.uid() = owner_id);

create policy "Public can view public plan docs" on documents
  for select using (is_public = true);

create policy "Admin can manage documents" on documents
  for all using (is_admin());
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  type text,
  title text,
  message text,
  link text,
  metadata jsonb default '{}',
  is_read boolean default false,
  created_at timestamptz default now()
);

alter table notifications enable row level security;

create policy "Members manage own notifications" on notifications
  for all using (auth.uid() = user_id);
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
create table if not exists wellness_perks (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references auth.users on delete cascade,
  perk_type text,
  title text not null,
  description text,
  status text check (status in ('available','claimed','processing','shipped','delivered')) default 'available',
  points_required integer default 0,
  claimed_at timestamptz,
  shipped_at timestamptz,
  delivered_at timestamptz,
  tracking_number text,
  created_at timestamptz default now()
);

alter table wellness_perks enable row level security;

create policy "Members manage own perks" on wellness_perks
  for all using (auth.uid() = member_id);
create table if not exists wellness_points (
  id uuid primary key default gen_random_uuid(),
  member_id uuid unique references auth.users on delete cascade,
  total_points integer default 0,
  points_this_year integer default 0,
  badges text[] default '{}',
  last_activity timestamptz,
  updated_at timestamptz default now()
);

create trigger set_wellness_points_updated_at
  before update on wellness_points
  for each row execute procedure set_updated_at();

alter table wellness_points enable row level security;

create policy "Members manage own points" on wellness_points
  for all using (auth.uid() = member_id);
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
create table if not exists audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users,
  actor_role text,
  actor_email text,
  action text not null,
  resource_type text,
  resource_id uuid,
  old_values jsonb,
  new_values jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz default now()
);

create index if not exists audit_log_actor_id_idx on audit_log(actor_id);
create index if not exists audit_log_resource_idx on audit_log(resource_type, resource_id);
create index if not exists audit_log_created_at_idx on audit_log(created_at desc);

alter table audit_log enable row level security;

create policy "Admin can view audit log" on audit_log
  for select using (is_admin());
-- Indexes
create index if not exists profiles_role_idx on profiles(role);
create index if not exists employer_groups_admin_user_id_idx on employer_groups(admin_user_id);
create index if not exists open_enrollment_windows_group_idx on open_enrollment_windows(employer_group_id);
create index if not exists plans_type_idx on plans(type);
create index if not exists plans_active_idx on plans(is_active);
create index if not exists dependents_member_id_idx on dependents(member_id);
create index if not exists beneficiaries_member_id_idx on beneficiaries(member_id);
create index if not exists enrollments_member_id_idx on enrollments(member_id);
create index if not exists enrollments_plan_id_idx on enrollments(plan_id);
create index if not exists claims_member_id_idx on claims(member_id);
create index if not exists claims_plan_id_idx on claims(plan_id);
create index if not exists claim_receipts_claim_id_idx on claim_receipts(claim_id);
create index if not exists documents_owner_id_idx on documents(owner_id);
create index if not exists notifications_user_id_idx on notifications(user_id);
create index if not exists providers_city_state_idx on providers_directory(city, state);
create index if not exists wellness_perks_member_id_idx on wellness_perks(member_id);
create index if not exists wellness_points_member_id_idx on wellness_points(member_id);
create index if not exists billing_records_member_id_idx on billing_records(member_id);
-- Seed plans + providers
-- 12 plans across all 7 types
-- Dental line_items example: [{"code":"D1110","description":"Prophylaxis Adult","amount_billed":95.00,"amount_covered":95.00}]
insert into plans (name, slug, type, tier, coverage_network, short_description, description, coverage_details, highlights, premium_individual, premium_family, max_coverage, deductible, out_of_pocket_max, network_size, tags, recommendation_score, is_active, is_featured)
values
  ('Dental Complete', 'dental-complete', 'dental', 'premium', 'BeamCare Dental Network',
   'Comprehensive dental coverage with no waiting period.',
   'Full coverage for preventive, basic, and major dental services.',
   '{"preventive": "100%", "basic": "80%", "major": "60%"}',
   '{"No waiting period","Orthodontics included","National network"}',
   29.99, 79.99, 2000, 50, 1000, 12000, '{"most-popular","no-waiting-period","family-friendly"}', 90, true, true),
  ('Dental Essential', 'dental-essential', 'dental', 'basic', 'BeamCare Dental Network',
   'Affordable preventive dental coverage.',
   'Covers cleanings, exams, and basic fillings with low premiums.',
   '{"preventive": "100%", "basic": "60%", "major": "30%"}',
   '{"Low premium","Preventive focus"}',
   15.99, 49.99, 1000, 75, 1500, 9000, '{"family-friendly"}', 70, true, false),
  ('Vision 360', 'vision-360', 'vision', 'standard', 'BeamCare Vision Network',
   'Complete vision coverage for exams and eyewear.',
   'Annual eye exams plus frames or contacts allowance.',
   '{"exam": "$10 copay", "frames": "$150 allowance", "contacts": "$150 allowance"}',
   '{"Exam included","Frame allowance"}',
   12.5, 29.5, 300, 0, 500, 8000, '{"most-popular"}', 85, true, true),
  ('Vision Basic', 'vision-basic', 'vision', 'basic', 'BeamCare Vision Network',
   'Essential vision care at a low price.',
   'Covers annual exams and discounts on lenses.',
   '{"exam": "$20 copay", "lenses": "20% off"}',
   '{"Low copay","Discounted lenses"}',
   8.5, 19.5, 200, 0, 300, 6000, '{"family-friendly"}', 70, true, false),
  ('Life Secure 50K', 'life-50k', 'life', 'basic', 'BeamCare Life Network',
   'Term life insurance for peace of mind.',
   'Provides $50,000 of coverage for employees.',
   '{"coverage": "$50,000"}',
   '{"Guaranteed issue","Portable"}',
   9.25, 18.5, 50000, 0, 0, 0, '{"employer-sponsored"}', 70, true, false),
  ('Life Secure 250K', 'life-250k', 'life', 'premium', 'BeamCare Life Network',
   'Higher life coverage for families.',
   'Provides $250,000 of coverage with spouse options.',
   '{"coverage": "$250,000"}',
   '{"Spouse coverage","Child rider"}',
   21.75, 39.75, 250000, 0, 0, 0, '{"family-friendly"}', 85, true, true),
  ('Disability Plus', 'disability-plus', 'disability', 'standard', 'BeamCare Disability Network',
   'Income protection for unexpected events.',
   'Short-term disability with optional long-term riders.',
   '{"short_term": "60% income", "long_term": "Optional"}',
   '{"Workplace injuries","Partial disability"}',
   18.0, 35.0, 0, 0, 0, 0, '{"employer-sponsored"}', 80, true, false),
  ('Disability Complete', 'disability-complete', 'disability', 'premium', 'BeamCare Disability Network',
   'Comprehensive short + long-term disability coverage.',
   'Covers up to 70% income for extended periods.',
   '{"short_term": "70% income", "long_term": "60% income"}',
   '{"Extended coverage","Rehab support"}',
   28.0, 52.0, 0, 0, 0, 0, '{"most-popular"}', 85, true, true),
  ('Accident Advantage', 'accident-advantage', 'accident', 'standard', 'BeamCare Accident Network',
   'Cash benefits for covered accidents.',
   'Pays fixed benefits for ER visits, fractures, and rehab.',
   '{"er_visit": "$150", "fracture": "$500"}',
   '{"Cash payouts","Family coverage"}',
   14.0, 32.0, 0, 0, 0, 0, '{"family-friendly"}', 80, true, false),
  ('Hospital Guard', 'hospital-guard', 'hospital_indemnity', 'standard', 'BeamCare Hospital Network',
   'Daily cash benefits for hospital stays.',
   'Provides daily hospitalization payouts and surgery benefits.',
   '{"daily_benefit": "$200", "surgery": "$1000"}',
   '{"Hospital stay benefits","Surgery benefit"}',
   19.0, 41.0, 0, 0, 0, 0, '{"most-popular"}', 85, true, false),
  ('Critical Shield', 'critical-shield', 'critical_illness', 'premium', 'BeamCare Critical Network',
   'Lump-sum payouts for major illnesses.',
   'Covers cancer, heart attack, stroke, and more.',
   '{"covered": "Cancer, Heart Attack, Stroke"}',
   '{"Lump-sum payout","No waiting period"}',
   24.0, 48.0, 25000, 0, 0, 0, '{"no-waiting-period"}', 85, true, true),
  ('Supplemental Flex', 'supplemental-flex', 'supplemental', 'basic', 'BeamCare Supplemental Network',
   'Flexible supplemental coverage for gaps.',
   'Use benefits toward copays, deductibles, or wellness needs.',
   '{"flex_fund": "$500"}',
   '{"Flexible spend","Budget friendly"}',
   10.0, 22.0, 500, 0, 0, 0, '{"family-friendly"}', 70, true, false);
insert into providers_directory (npi, name, specialty, type, accepting_new, rating, review_count, address, city, state, zip, phone, website, languages, insurances, latitude, longitude, office_hours, is_credentialed, network_effective_date, is_active)
values
  ('1000000001','BrightSmile Dental','General Dentistry','dental',true,4.8,120,'1200 Market St','San Francisco','CA','94102','415-555-0111','https://brightsmile.example','{"English","Spanish"}','{"BeamCare"}',37.779,-122.419,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000002','VisionWorks Clinic','Optometry','vision',true,4.6,88,'220 Pine St','Seattle','WA','98101','206-555-0172','https://visionworks.example','{"English"}','{"BeamCare"}',47.609,-122.333,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000003','Metro Health Hospital','Hospital','hospital',true,4.4,240,'500 Elm St','Austin','TX','78701','512-555-0198','https://metrohealth.example','{"English","Spanish"}','{"BeamCare"}',30.267,-97.743,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000004','Lakeside Medical','Primary Care','medical',true,4.7,190,'77 Lake Ave','Chicago','IL','60601','312-555-0148','https://lakesidemed.example','{"English"}','{"BeamCare"}',41.883,-87.632,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000005','Harbor Dental Studio','Cosmetic Dentistry','dental',true,4.9,73,'410 Harbor Blvd','Tampa','FL','33602','813-555-0164','https://harbordental.example','{"English","Spanish"}','{"BeamCare"}',27.950,-82.457,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000006','Evergreen Vision','Optometry','vision',true,4.3,55,'10 Cedar St','Portland','OR','97201','503-555-0121','https://evergreenvision.example','{"English"}','{"BeamCare"}',45.515,-122.678,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000007','Pinecrest Dental','Pediatric Dentistry','dental',true,4.5,61,'88 Pine St','Denver','CO','80202','303-555-0119','https://pinecrest.example','{"English","Spanish"}','{"BeamCare"}',39.739,-104.990,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000008','Capital Vision Center','Optometry','vision',true,4.2,49,'33 Capitol Way','Sacramento','CA','95814','916-555-0180','https://capitalvision.example','{"English"}','{"BeamCare"}',38.576,-121.493,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000009','Bayview Medical','Primary Care','medical',true,4.1,34,'920 Bay St','Oakland','CA','94607','510-555-0134','https://bayviewmed.example','{"English","Spanish"}','{"BeamCare"}',37.804,-122.271,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000010','Summit Hospital','Hospital','hospital',true,4.0,310,'140 Summit Rd','Phoenix','AZ','85004','602-555-0100','https://summithospital.example','{"English","Spanish"}','{"BeamCare"}',33.448,-112.074,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000011','Riverside Dental','General Dentistry','dental',true,4.6,98,'640 River Rd','Columbus','OH','43215','614-555-0116','https://riversidedental.example','{"English"}','{"BeamCare"}',39.962,-83.000,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000012','Harmony Vision','Optometry','vision',true,4.7,142,'11 Harmony Ln','Nashville','TN','37203','615-555-0108','https://harmonyvision.example','{"English"}','{"BeamCare"}',36.162,-86.781,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000013','Lighthouse Medical','Primary Care','medical',true,4.5,120,'900 Ocean Dr','Miami','FL','33139','305-555-0113','https://lighthousemed.example','{"English","Spanish"}','{"BeamCare"}',25.782,-80.134,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000014','Northview Hospital','Hospital','hospital',true,4.3,170,'450 North Ave','Charlotte','NC','28202','704-555-0132','https://northviewhospital.example','{"English"}','{"BeamCare"}',35.227,-80.843,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000015','Summit Dental Partners','Orthodontics','dental',true,4.2,55,'210 Summit Ave','Salt Lake City','UT','84101','801-555-0168','https://summitdental.example','{"English"}','{"BeamCare"}',40.760,-111.891,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000016','Clearview Vision','Optometry','vision',true,4.1,38,'670 Clear St','Boise','ID','83702','208-555-0150','https://clearviewvision.example','{"English"}','{"BeamCare"}',43.615,-116.202,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000017','Creekside Medical','Primary Care','medical',true,4.4,75,'77 Creekside Dr','Raleigh','NC','27601','919-555-0128','https://creeksidemed.example','{"English"}','{"BeamCare"}',35.779,-78.639,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000018','Riverbend Hospital','Hospital','hospital',true,4.2,201,'900 Riverbend Rd','Pittsburgh','PA','15222','412-555-0191','https://riverbendhospital.example','{"English"}','{"BeamCare"}',40.440,-79.995,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000019','Meadowbrook Dental','General Dentistry','dental',true,4.7,66,'88 Meadow Ln','Kansas City','MO','64106','816-555-0120','https://meadowbrookdental.example','{"English"}','{"BeamCare"}',39.099,-94.578,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000020','Unity Vision','Optometry','vision',true,4.6,51,'222 Unity Blvd','Minneapolis','MN','55401','612-555-0104','https://unityvision.example','{"English"}','{"BeamCare"}',44.977,-93.265,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000021','Greenfield Medical','Primary Care','medical',true,4.0,44,'650 Greenfield Rd','Madison','WI','53703','608-555-0136','https://greenfieldmed.example','{"English"}','{"BeamCare"}',43.073,-89.401,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000022','Crestview Hospital','Hospital','hospital',true,4.5,220,'120 Crest Dr','Cleveland','OH','44114','216-555-0102','https://crestviewhospital.example','{"English"}','{"BeamCare"}',41.499,-81.694,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000023','Sunset Dental','General Dentistry','dental',true,4.3,52,'710 Sunset Blvd','Los Angeles','CA','90028','323-555-0190','https://sunsetdental.example','{"English","Spanish"}','{"BeamCare"}',34.101,-118.326,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000024','Pacific Vision','Optometry','vision',true,4.8,93,'101 Pacific Ave','San Diego','CA','92101','619-555-0122','https://pacificvision.example','{"English","Spanish"}','{"BeamCare"}',32.715,-117.162,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true),
  ('1000000025','Granite Medical','Primary Care','medical',true,4.2,48,'560 Granite St','Boston','MA','02108','617-555-0142','https://granitemed.example','{"English"}','{"BeamCare"}',42.360,-71.058,'{"mon":"8:00-17:00","tue":"8:00-17:00","wed":"8:00-17:00","thu":"8:00-17:00","fri":"8:00-17:00","sat":"9:00-14:00","sun":"Closed"}',true,'2024-01-01',true);



