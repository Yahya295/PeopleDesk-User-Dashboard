-- LOCAL / DEMO ONLY. This lets anyone who has the public anon key read and
-- change every row in public.users. Never run it against production data.
-- To restore production access later, rerun schema.sql after confirming the
-- intended production grants and policies.

drop policy if exists "users_select_admin_operator" on public.users;
drop policy if exists "users_insert_admin_operator" on public.users;
drop policy if exists "users_update_admin_operator" on public.users;
drop policy if exists "users_delete_admin_operator" on public.users;

drop policy if exists "users_dev_select" on public.users;
drop policy if exists "users_dev_insert" on public.users;
drop policy if exists "users_dev_update" on public.users;
drop policy if exists "users_dev_delete" on public.users;

grant select, insert, update, delete on public.users to anon, authenticated;

create policy "users_dev_select"
  on public.users for select to anon, authenticated
  using (true);

create policy "users_dev_insert"
  on public.users for insert to anon, authenticated
  with check (true);

create policy "users_dev_update"
  on public.users for update to anon, authenticated
  using (true)
  with check (true);

create policy "users_dev_delete"
  on public.users for delete to anon, authenticated
  using (true);
