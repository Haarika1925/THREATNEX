# THREATNEX

**Unmasking the Invisible Threat**  
**Detect. Decode. Defend.**

THREATNEX is a defensive cybersecurity prototype for reviewing suspicious emails, SMS messages, URLs, and voice transcripts. Its transparent heuristic engine is a triage aid, not a guarantee or a substitute for contacting an organization through a trusted channel.

## Requirements

- Node.js 20.19+ (or 22.12+) and npm
- Supabase project is optional; core analysis runs locally without one

## Start the application

```powershell
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The Express API runs on port 3001 and Vite proxies `/api` requests to it. `npm run build` type-checks and builds the client and API.

## Persistence

Shared analysis history requires Supabase; the browser is not used as a fallback source of analysis records. To enable the team workspace:

1. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase project.
2. Apply migrations `001_initial_schema.sql`, `002_opportunity_scan_type.sql`, `003_team_workspace.sql`, and `004_private_user_history_admin_activity.sql` in order in the Supabase SQL editor. Do not edit or re-run already-applied migrations.
3. Enable Supabase Auth email/password sign-in. Have each of the five team members create or confirm their account, then use the Supabase SQL editor to look up and verify their `auth.users.id` values.
4. Explicitly add only those five verified account UUIDs to `public.team_memberships` for workspace `00000000-0000-4000-8000-000000000001`. Give `admin` only to a trusted team administrator; all other accounts should use `member`. For example:

   ```sql
   insert into public.team_memberships (workspace_id, user_id, role)
   values
     ('00000000-0000-4000-8000-000000000001', '<VERIFIED_MEMBER_1_UUID>', 'admin'),
     ('00000000-0000-4000-8000-000000000001', '<VERIFIED_MEMBER_2_UUID>', 'member'),
     ('00000000-0000-4000-8000-000000000001', '<VERIFIED_MEMBER_3_UUID>', 'member'),
     ('00000000-0000-4000-8000-000000000001', '<VERIFIED_MEMBER_4_UUID>', 'member'),
     ('00000000-0000-4000-8000-000000000001', '<VERIFIED_MEMBER_5_UUID>', 'member');
   ```

   Replace every placeholder with an actual UUID obtained from the correct Supabase project; never grant membership based only on a user-supplied email or browser-side check. Account creation alone does not grant workspace access. Membership and role changes are performed by a trusted project administrator through the SQL editor.

The Auth trigger creates a `public.profiles` row for each new signup, and migration 004 backfills existing Auth accounts that do not yet have one. Accounts without team membership can create and view only their own private analyses (`workspace_id` is null). Authorized team members save to and view the shared workspace, as well as their own legacy private rows. The migration leaves old `scan_history` rows with a null `workspace_id`; it does not copy or expose personal historical records in team history. If old records should be shared, first review their ownership and obtain the owners' approval, then explicitly decide how to migrate them; do not bulk-assign them by default.

The browser uses only the Supabase public publishable/anon key; never put a service-role key in frontend configuration. Supabase RLS enforces private-owner and shared-workspace access. An administrator activity RPC verifies the caller's `admin` membership on the server and returns only account identifiers/display names, registration timestamps, analysis counts, and latest analysis timestamps; it does not return private analysis content or email addresses. The `User activity` navigation entry is shown to workspace administrators only. Unauthenticated users cannot read or create private analysis records. History is loaded from Supabase without an arbitrary record limit, refreshed on focus and periodically, and subscribed to database change events when Realtime is enabled for the table. Supabase email confirmation may need to be completed before the first sign-in, depending on your project settings.

### Community Impact counters

Apply `supabase/migrations/005_community_impact.sql` after migrations 001–004. It creates a zero-initialized public aggregate row and a private idempotency ledger. Visitors can read only aggregate totals; direct writes and direct ledger access are denied. For server-side increments, set `SUPABASE_SERVICE_ROLE_KEY` in the root server `.env` (or in the server deployment's secret environment). This variable must not use a `VITE_` prefix and must never be shipped to the browser. The Express analysis API invokes the atomic increment RPC only after a supported analysis succeeds. If the server credential is missing or the database update fails, analysis output is still returned but the response reports the counter update as unsuccessful; no successful count is claimed.

## Detection and limitations

- Email and SMS use explainable local text heuristics. Scores are risk indicators, not verified verdicts.
- URL analysis parses URL structure only. The submitted URL is never fetched, opened, or sent to a reputation API.
- Voice analysis can record up to two minutes through browser microphone permission. Audio remains in memory for playback and is not uploaded or saved. Optional browser speech recognition requires separate opt-in and may send audio to the browser's recognition provider; manual transcript entry is available when it is unsupported.
- Live-call/WebRTC analysis is not enabled. A browser cannot monitor ordinary cellular SIM calls; do not treat this prototype as cellular-call protection.
- Do not paste passwords, OTPs, or other sensitive information into the prototype.
