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
