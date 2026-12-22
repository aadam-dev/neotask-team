# NeoTask — TEAM NEO

A responsive personal to-do list for the ATF Warm-Up Exercise. Users create an account, sign in, organise private lists, add/edit/complete/reopen/delete tasks, filter tasks and view open counts. All list and task data resides in PostgreSQL, not browser storage. The browser stores the Supabase session so a refresh retains access until logout/expiry, and another device can sign into the same account.

## Stack and hosting

React, TypeScript, Vite, Tailwind CSS, Lucide icons, Supabase Auth and PostgreSQL with row-level security (RLS). Proposed hosting: Vercel (HTTPS static frontend); Supabase hosts authentication and database. GitHub Actions runs unit tests and the production build. No AI integration is needed.

**Status:** source implementation is supplied; no live Supabase project, Vercel deployment, GitHub remote or judge account has been configured by the creator. The app intentionally displays a setup screen rather than pretending to authenticate without credentials.

## 1. Create the backend

1. Create a fresh project in [Supabase](https://supabase.com/dashboard).
2. In SQL Editor, open and run the complete contents of `supabase/migrations/001_neotask.sql` once. This creates tables, indexes, grants, constraints and RLS policies.
3. In Authentication settings, enable email/password sign-in and sign-up. Set minimum password length to 8 or higher. By default use email confirmation with a configured mail provider and site URL. In this mode Supabase can intentionally return an ambiguous success for duplicate email signup, to avoid account enumeration; NeoTask explains the possible existing-account case. If strict explicit duplicate-account error is mandatory for this isolated ATF demo, discuss the enumeration/verification trade-off with the team and configure email confirmation off in the dedicated demo project only. Verify the duplicate sign-up behavior in the actual project. Do not disable confirmation in a real production deployment merely for a demo.
4. Copy the project URL and **publishable key** (or legacy anon key) from your project connection/API settings. This public key may be used in the browser; the service-role or secret key must never be used in frontend environment variables, the repository, or Vercel.
5. Set Auth URL configuration to the local URL initially (http://localhost:5173), and the live HTTPS origin after deployment. Add only the specific allowed redirect URLs needed for development and production.

## 2. Run locally

Install Node.js 24.15 or newer in the 24.x release line and npm. From the project root:

```sh
npm ci
cp .env.example .env.local
# Edit .env.local: enter VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.
npm run dev
```

On Windows PowerShell use `Copy-Item .env.example .env.local`. Visit the localhost URL Vite prints. Registration must use a valid email address, and email confirmation if enabled. A configured mail provider may be needed for public signup. Avoid using real health data; this is a generic task app.

```sh
npm test
npm run build
npm run preview
```

## 3. Deploy on Vercel

1. Create a repository in TEAM NEO's GitHub organisation/account, add these source files and commit them (including package-lock.json, not .env files). Example: git init; git add .; git commit -m "Initial NeoTask"; then follow GitHub's instructions to add the remote and push.
2. Sign into [Vercel](https://vercel.com/) and import the repository as a new project. Use Vite preset, root directory matching package.json, npm ci, build command npm run build, output dist. The supplied vercel.json records deployment settings and security headers.
3. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in project environment variables for the intended environment. Only the public key belongs here.
4. Deploy and update the Supabase Auth site URL and allowed redirects to the deployed origin. Redeploy if environment variables change.
5. Verify the public HTTPS link from a signed-out/private/incognito browser and mobile device. Disable any Vercel deployment protection on the intended public judge URL if appropriate. Confirm hosting and database remain active throughout judging.
6. Do not submit a preview that lacks its backend configuration. Complete the checklists below.

Official references: https://supabase.com/docs/guides/database/postgres/row-level-security ; https://supabase.com/docs/reference/javascript/auth-signup ; https://vercel.com/docs/frameworks/frontend/vite

## 4. Create a judge account

Use a dedicated non-personal account and random 12+ character password (never shared publicly). Copy .env.test.example to .env.test. Set Supabase URL, public key and the admin service-role key locally on a trusted developer machine. Set JUDGE_EMAIL and JUDGE_PASSWORD. Run:

```sh
npm run seed:judge
```

This creates a confirmed user and one list with two open and one completed task. Sign into the live app with those credentials and verify the data. If the email exists, use a fresh demo email or deliberately manage the existing account in the dashboard; the script does not overwrite it. Provide credentials privately in the ATF submission field, not GitHub. Remove .env.test after use or keep in secure local storage. The service-role key bypasses RLS, so never expose it. You may alternatively create a judge account through the deployed app and manually seed tasks, avoiding any service key use.

## 5. Tests and acceptance checks

- Automated tests: npm test (validation, counts, filters, auth error messages, mocked authentication UI, and actual PostgreSQL migration/RLS tests using PGlite with a local auth.uid shim). These do not replace live Supabase verification.
- Production typecheck and bundling: npm run build.
- Real database isolation test: run against a **disposable** Supabase test project with the migration applied. Copy .env.test.example to .env.test and set the three SUPABASE variables; then npm run test:integration. The script makes two disposable confirmed accounts, signs in using public client credentials, tests CRUD, reopening, different sessions, anonymous access, cross-account reads/writes/deletes, task reassignment and owner transfer denial, and cascade deletion; finally attempts account cleanup. It requires a real backend; do not run against production.
- Manual browser checks: signup with empty fields and duplicate email; wrong password; email confirmation (if enabled); refresh session; logout and verify data disappears; create/rename/delete list (confirm/cancel); add/edit/delete task; mark done/reopen; check open count and filters; use same account in second private browser and refresh to see persisted changes; verify a second user cannot see first user's data; test narrow mobile layout and keyboard navigation.
- Security: RLS checks ownership on read, insert, update and delete; tasks inherit list ownership. HTTPS provided by hosting. Auth managed by Supabase. Passwords are not stored in app tables. React renders task text as text rather than raw HTML. The public key does not grant unrestricted database access.
- If a network request fails, the interface reports an error. Refresh to obtain the latest server state; cross-device changes are visible on new login/refresh, not live-pushed.

## Known limitations

Email duplicate responses depend on Supabase Auth security configuration (see above). No password reset, list sharing, live push sync, due dates, offline mode, or custom email service provided. Native browser input is used; full accessibility audit and deployed-browser acceptance testing are still required. The SQL migration and integration script must be verified on your actual Supabase test project.

## ATF submission

- Live HTTPS URL: pending TEAM NEO deployment and verification
- Repository URL: pending GitHub push and judge access
- README: included
- Test account: pending creation and private credential submission
- Optional three-minute demo: record only after the live checks pass.
