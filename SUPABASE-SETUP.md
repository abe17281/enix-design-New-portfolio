# Enix Design — Supabase setup

See `README.md` for local configuration, GitHub Actions deployment and administrator-role setup.

For a new Supabase project:
1. Run `supabase-schema.sql` in Supabase SQL Editor.
2. Run `supabase-admin-security.sql` immediately afterward to replace broad authenticated-user access with admin-role-only access.
3. Create the owner's Auth user and grant trusted `app_metadata` `{ "role": "admin" }` in the Supabase Dashboard.
4. For local development, copy `config.example.js` to `config.js` and fill in the Project URL and publishable/anon key.
5. For GitHub Pages, add repository Actions variables `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`; the workflow generates `config.js` at build time.

Never put an `sb_secret_` or `service_role` key in browser code. Publishable/anon keys are intended for browser use and must be protected by Row Level Security.

## Email notifications for contact-form enquiries

The public contact form saves each enquiry in the `messages` table **and** calls the `send-contact-email` Supabase Edge Function. The function sends an email notification through Resend to **every Supabase Auth user whose trusted `app_metadata.role` is `admin`**. It looks up the current administrator list when each enquiry is submitted, so newly promoted admins are included automatically and no fixed `ADMIN_EMAIL` list needs maintaining. The Resend key and Supabase service-role key are stored only as Supabase Function secrets; they are never exposed in browser code.

### One-time setup

1. Create a Resend account at https://resend.com and add/verify a sending domain. Use an address on that verified domain for `FROM_EMAIL` (for example, `Enix Design <website@your-verified-domain.com>`). Resend's test sender is restricted and is not suitable for unrestricted production delivery.
2. In Resend, create an API key.
3. Install the Supabase CLI and sign in, then link this project to your Supabase project:
   ```bash
   supabase login
   supabase link --project-ref YOUR_SUPABASE_PROJECT_REF
   ```
4. Set the function secrets. Get the **service_role** key from Supabase Dashboard → Project Settings → API Keys (keep it secret; never put it in website JavaScript or GitHub):
   ```bash
   supabase secrets set RESEND_API_KEY=re_your_api_key SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY FROM_EMAIL='Enix Design <website@your-verified-domain.com>'
   ```
   Replace the project URL, service-role key and example sender with your actual values. Do not set `ADMIN_EMAIL`: recipients are discovered automatically from Auth users with `app_metadata.role` set to `admin`. Make sure every administrator has a valid email address on their Supabase Auth user and that the role is stored in **app_metadata**, not user-editable `user_metadata`.
5. From the website project folder, deploy the function:
   ```bash
   supabase functions deploy send-contact-email --no-verify-jwt
   ```
6. Submit a test enquiry on the live website. Confirm that it appears in the Admin Page's Messages tab and arrives at every email address belonging to a user with `app_metadata.role = admin`. Check spam folders the first time.

When you grant or revoke the admin role, future contact-form submissions automatically use the updated list. No redeployment or recipient-list edit is needed for role changes; the Supabase Auth user must have a valid email address.

The website frontend update alone is not enough: the Edge Function must be deployed and its three secrets configured before email notifications can be delivered. If email delivery fails, the enquiry remains saved in the Admin Page and the visitor sees a notice explaining that the email notification failed.

## Reply to client enquiries from the Admin Page (no command line)

The Messages tab now includes an in-dashboard reply composer and conversation history. Replies are emailed to the original sender using Resend and saved in `message_replies`. The Edge Function verifies the signed-in user's trusted `app_metadata.role = admin` before sending.

### 1. Create the reply-history table

1. Open your Supabase project dashboard.
2. Select **SQL Editor** → **New query**.
3. Open `supabase/reply-system-setup.sql` from this ZIP, copy all its contents into the SQL editor, and click **Run**.

### 2. Deploy the reply function using the Supabase Dashboard

1. In Supabase, open **Edge Functions** → **Deploy a new function** (or **Create function**).
2. Name it exactly `send-contact-reply`.
3. Open the function editor and replace its starter code with the complete contents of `supabase/functions/send-contact-reply/index.ts` from this ZIP.
4. Click **Deploy function**.
5. In the function's Details/Settings, ensure JWT verification is enabled. This function must require a signed-in administrator.

### 3. Check function secrets

In **Edge Functions → Secrets**, confirm these exist: `RESEND_API_KEY`, `FROM_EMAIL`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY`. Supabase normally supplies the two `SUPABASE_*` values automatically to Edge Functions; do not put the service-role key in website files or GitHub. `FROM_EMAIL` must be an address on your verified Resend domain.

### 4. Publish the website update

Upload the updated website files from this ZIP to your GitHub repository and let Vercel redeploy. Keep your existing Vercel environment variables unchanged. Do not upload private keys or `.env` files.

### 5. Test

Sign in to `/admin.html` with an account whose `app_metadata.role` is `admin`. Open Messages, open an enquiry, type a response and click **Send reply**. Confirm the client receives the email and that the reply appears in the conversation history. Each administrator can view the same saved history.

Note: an email can be delivered even if saving the history fails because of a database setup problem. If that happens, the function displays a warning; apply the SQL migration above and retry only if you have confirmed the first email was not delivered, to avoid sending a duplicate.
