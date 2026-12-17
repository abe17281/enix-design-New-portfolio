# Enix Design — Supabase setup

See `README.md` for local configuration, GitHub Actions deployment and administrator-role setup.

For a new Supabase project:
1. Run `supabase-schema.sql` in Supabase SQL Editor.
2. Run `supabase-admin-security.sql` immediately afterward to replace broad authenticated-user access with admin-role-only access.
3. Create the owner's Auth user and grant trusted `app_metadata` `{ "role": "admin" }` in the Supabase Dashboard.
4. For local development, copy `config.example.js` to `config.js` and fill in the Project URL and publishable/anon key.
5. For GitHub Pages, add repository Actions variables `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`; the workflow generates `config.js` at build time.

Never put an `sb_secret_` or `service_role` key in browser code. Publishable/anon keys are intended for browser use and must be protected by Row Level Security.
