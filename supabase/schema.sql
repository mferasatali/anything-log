-- Anything Log — run in Supabase SQL Editor (once)
-- Project: https://supabase.com/dashboard

create extension if not exists "pgcrypto";

-- Custom log types per user
create table if not exists public.log_types (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  slug text not null,
  color text not null default '#0d9488',
  icon text not null default 'dot',
  field_schema jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, slug)
);

-- Individual logs
create table if not exists public.logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type_id uuid references public.log_types (id) on delete set null,
  title text not null default '',
  body text not null default '',
  happened_at timestamptz not null default now(),
  tags text[] not null default '{}',
  fields jsonb not null default '{}'::jsonb,
  pinned boolean not null default false,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists logs_user_happened_idx
  on public.logs (user_id, happened_at desc);

create index if not exists logs_user_pinned_idx
  on public.logs (user_id, pinned desc, happened_at desc);

create index if not exists logs_tags_gin on public.logs using gin (tags);

alter table public.log_types enable row level security;
alter table public.logs enable row level security;

drop policy if exists "types_select_own" on public.log_types;
drop policy if exists "types_insert_own" on public.log_types;
drop policy if exists "types_update_own" on public.log_types;
drop policy if exists "types_delete_own" on public.log_types;
drop policy if exists "logs_select_own" on public.logs;
drop policy if exists "logs_insert_own" on public.logs;
drop policy if exists "logs_update_own" on public.logs;
drop policy if exists "logs_delete_own" on public.logs;

create policy "types_select_own" on public.log_types
  for select using (auth.uid() = user_id);
create policy "types_insert_own" on public.log_types
  for insert with check (auth.uid() = user_id);
create policy "types_update_own" on public.log_types
  for update using (auth.uid() = user_id);
create policy "types_delete_own" on public.log_types
  for delete using (auth.uid() = user_id);

create policy "logs_select_own" on public.logs
  for select using (auth.uid() = user_id);
create policy "logs_insert_own" on public.logs
  for insert with check (auth.uid() = user_id);
create policy "logs_update_own" on public.logs
  for update using (auth.uid() = user_id);
create policy "logs_delete_own" on public.logs
  for delete using (auth.uid() = user_id);

-- Seed defaults for new users
create or replace function public.seed_default_log_types()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.log_types (user_id, name, slug, color, icon, field_schema) values
    (new.id, 'Note', 'note', '#64748b', 'note', '[]'::jsonb),
    (new.id, 'Fuel', 'fuel', '#c2410c', 'fuel',
      '[{"key":"litres","label":"Litres","type":"number"},{"key":"km","label":"Odometer","type":"number"}]'::jsonb),
    (new.id, 'Call', 'call', '#0369a1', 'call',
      '[{"key":"person","label":"Person","type":"text"},{"key":"follow_up","label":"Follow-up","type":"text"}]'::jsonb),
    (new.id, 'Promise', 'promise', '#7c2d12', 'flag',
      '[{"key":"due","label":"Due date","type":"text"},{"key":"status","label":"Status","type":"text"}]'::jsonb),
    (new.id, 'Health', 'health', '#047857', 'heart', '[]'::jsonb);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_seed_types on auth.users;
create trigger on_auth_user_created_seed_types
  after insert on auth.users
  for each row execute function public.seed_default_log_types();
