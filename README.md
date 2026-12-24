# PeopleDesk user dashboard

## Setup

1. Create a Supabase project and run `supabase/schema.sql` in the SQL editor.
2. Optionally run `supabase/seed.sql` to add repeatable demo records.
3. Copy `.env.example` to `.env.local`, then set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the project's anon/publishable key; never use a service-role key in the browser).
4. Run `npm install` and `npm run dev`.

The production policies in `schema.sql` allow CRUD only when the signed-in user's trusted `app_metadata.role` is `admin` or `operator`. This starter does not include a sign-in screen; connect it to your existing Supabase Auth flow so an authenticated session is established before opening the dashboard. Assign roles from trusted server/admin tooling, then refresh the user's session so the role is present in the JWT.

For a disposable local project, run `supabase/dev-policies.sql` after the schema to allow `anon` and `authenticated` CRUD for testing. This exposes all rows to anyone with the public anon key, so use it only with dummy data. To restore production role checks, rerun `supabase/schema.sql` after confirming the production grants and policies you need. RLS policies and SQL grants both need to allow the operation.

## Behavior

- The browser reads and writes the `public.users` table through the typed Supabase client.
- Successful writes update local state from the returned database row. Failed writes keep the current row list intact and show an error with a next step.
- The form validates username, email, and optional phone before sending requests. A username or email collision is reported by the database's case-insensitive unique indexes.
