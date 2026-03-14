-- add available_states column to plans if missing
alter table plans add column if not exists available_states text[] default '{}';
