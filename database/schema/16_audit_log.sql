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
