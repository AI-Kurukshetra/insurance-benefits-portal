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
