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
