# PeopleDesk user dashboard

## Behavior

- The browser reads and writes the `public.users` table through the typed Supabase client.
- Successful writes update local state from the returned database row. Failed writes keep the current row list intact and show an error with a next step.
- The form validates username, email, and optional phone before sending requests. A username or email collision is reported by the database's case-insensitive unique indexes.
