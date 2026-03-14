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
