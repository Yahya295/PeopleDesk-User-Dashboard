-- Public user directory for the internal dashboard.
-- Production access is limited to signed-in users whose trusted app_metadata.role
-- is "admin" or "operator". Never store authorization roles in user_metadata.

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  username text not null check (char_length(trim(username)) between 2 and 50),
  email text not null check (char_length(trim(email)) > 3),
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists users_username_lower_unique
  on public.users (lower(username));

create unique index if not exists users_email_lower_unique
  on public.users (lower(email));

create index if not exists users_created_at_desc_idx
  on public.users (created_at desc);

create or replace function public.set_users_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_users_updated_at on public.users;
create trigger set_users_updated_at
before update on public.users
for each row execute function public.set_users_updated_at();

alter table public.users enable row level security;

-- Table privileges are required in addition to RLS policies.
grant select, insert, update, delete on public.users to authenticated;
revoke all on public.users from anon;

-- Re-runnable production policies. Assign role values only through trusted
-- server/admin tooling in auth.users.raw_app_meta_data.
drop policy if exists "users_dev_select" on public.users;
drop policy if exists "users_dev_insert" on public.users;
drop policy if exists "users_dev_update" on public.users;
drop policy if exists "users_dev_delete" on public.users;

drop policy if exists "users_select_admin_operator" on public.users;
create policy "users_select_admin_operator"
  on public.users for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operator'));

drop policy if exists "users_insert_admin_operator" on public.users;
create policy "users_insert_admin_operator"
  on public.users for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operator'));

drop policy if exists "users_update_admin_operator" on public.users;
create policy "users_update_admin_operator"
  on public.users for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operator'))
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operator'));

drop policy if exists "users_delete_admin_operator" on public.users;
create policy "users_delete_admin_operator"
  on public.users for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operator'));

-- Local development only (never apply to a project containing real data):
-- Drop the four production policies above, then run:
-- grant select, insert, update, delete on public.users to anon, authenticated;
-- create policy "users_dev_select" on public.users for select to anon, authenticated using (true);
-- create policy "users_dev_insert" on public.users for insert to anon, authenticated with check (true);
-- create policy "users_dev_update" on public.users for update to anon, authenticated using (true) with check (true);
-- create policy "users_dev_delete" on public.users for delete to anon, authenticated using (true);
