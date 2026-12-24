-- Optional demo rows. Safe to run repeatedly; existing rows are left untouched.
insert into public.users (id, username, email, phone)
values
  ('10000000-0000-4000-8000-000000000001', 'alex.morgan', 'alex.morgan@example.test', '+1 415 555 0101'),
  ('10000000-0000-4000-8000-000000000002', 'sam.lee', 'sam.lee@example.test', '+1 415 555 0102'),
  ('10000000-0000-4000-8000-000000000003', 'jordan.patel', 'jordan.patel@example.test', null),
  ('10000000-0000-4000-8000-000000000004', 'taylor.kim', 'taylor.kim@example.test', '+1 415 555 0104'),
  ('10000000-0000-4000-8000-000000000005', 'riley.nguyen', 'riley.nguyen@example.test', null),
  ('10000000-0000-4000-8000-000000000006', 'casey.ali', 'casey.ali@example.test', '+1 415 555 0106')
on conflict do nothing;
