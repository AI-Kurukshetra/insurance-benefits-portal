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
