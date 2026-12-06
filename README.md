# LumiQueue — Android + Web starter

A responsive Next.js web app designed to be deployed independently from the existing Wix site at `lumisd.org`. The current screen is an administrator dashboard for the Supabase schema created in the LumiQueue setup conversation.

## Current dashboard
- Supabase email/password sign-in
- Reads tickets through the `admin_get_queue()` database function
- Changes ticket status through `admin_update_ticket(uuid, text)`
- Shows waiting, called, and serving counts
- Refreshes the queue every 10 seconds
- Responsive layout suitable for Android Chrome

## Required Supabase setup
The app expects these existing tables and columns:
- `public.user_profiles(id, full_name, role, location_id)`
- `public.locations(id, name, address, is_active)`
- `public.queue_tickets(id, ticket_number text, customer_name, customer_phone, service_type, status, priority, location_id, created_at, updated_at)`

It also expects the two administrator-only SQL functions `admin_get_queue()` and `admin_update_ticket(uuid, text)` to exist, with authenticated execution granted. The administrator profile must have `role = 'admin'` and a valid `location_id`.

## Configure environment variables
Set these in the hosting provider's project environment settings:
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase publishable key (or legacy anon key)

Never use the Supabase `service_role` key in browser code or in a `NEXT_PUBLIC_` variable. Do not send keys or passwords in chat.

## Deploy a private test version
1. Create a private GitHub repository and upload the contents of this folder.
2. Import that repository at https://vercel.com/new.
3. Add the two environment variables above in Vercel project settings.
4. Deploy to the temporary Vercel URL and test with a dummy ticket/account first.
5. Do not publish the app to customers yet. Confirm permissions and behavior first.

## Connect a subdomain without disturbing Wix
Use `app.lumisd.org` only after Vercel displays the exact DNS record it requires:
1. Add `app.lumisd.org` in Vercel → Project Settings → Domains.
2. In Wix Dashboard → Domains → `lumisd.org` → DNS Records, add only the record Vercel specifies for host `app`.
3. Do not change the root `@` record, `www` record, or Wix nameservers.
4. Wait for Vercel to verify DNS and enable HTTPS.

## Android installation
After the app is deployed over HTTPS, open its URL in Chrome on Android and choose **Install app** or **Add to Home screen** if offered.

## Important limitations before public launch
This is an admin dashboard starter, not a finished dispatch platform. The customer check-in page, secure ticket creation, dispatcher/driver roles, atomic ticket numbering, audit logs, rate limits, privacy/retention rules, and complete production security review are still needed. Keep using dummy data until those are implemented and tested.
