# To-Do List Web App

A responsive to-do list app with email/password accounts, personal lists and server-persisted tasks.

**Live app:** https://to-do-list-web-app-flax-three.vercel.app/app  
**Source:** https://github.com/Legion-ATF/To-Do-List-Web-App

## Features

- Sign up, sign in and sign out; sessions persist across refreshes.
- Create, rename and delete personal lists.
- Add, edit, complete/reopen and delete tasks.
- Distinguish completed tasks and show each list's open-task count.
- Store data in Supabase so users can access it from another browser or device.

PostgreSQL Row Level Security (RLS) enforces ownership. The browser UI is not the security boundary.

## Interface

The workspace is designed for desktop and mobile rather than simply shrinking the desktop layout:

- Desktop uses a persistent list-navigation rail and a centred task workspace.
- Mobile uses a compact header and an accessible slide-in list drawer with keyboard dismissal and focus restoration.
- Task creation, search, sorting, filters and task actions reflow for touch-sized controls on narrow screens.
- Light and dark themes share the same design tokens across the workspace and authentication screens.
- Reduced-motion preferences are respected.

## Stack and hosting

| Area | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS |
| Authentication and data | Supabase Auth, PostgreSQL, PostgREST and RLS |
| Hosting | Vercel (HTTPS) |
| Tests | Vitest, React Testing Library, Playwright, local PostgreSQL/RLS tests |
| CI | GitHub Actions |

## Run locally

**Prerequisites:** Node.js 26 and npm.

```bash
git clone https://github.com/Legion-ATF/To-Do-List-Web-App.git
cd To-Do-List-Web-App
npm ci
cp .env.example .env.local
npm run dev
```

Set these values in `.env.local` using your Supabase project URL and publishable key:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

The app can start without these values, but authentication and database operations will not work. **Never** put a Supabase service-role/secret key in a `VITE_*` variable or browser code.

## Tests

Run the full local quality sequence:

```bash
npm run check:all
```

GitHub Actions also runs the quality workflow for pull requests and pushes to `main`. Unit/mocked tests and local RLS tests do not prove live PostgREST persistence or two-account isolation.

## Known release checks

The Team Legion Supabase schema and RLS migrations are applied. The Vercel Production deployment is Ready at the live URL above and tracks `main`; check Vercel for the currently deployed commit.

Before describing the submission as fully accepted, complete these live checks:

- Production signup/login/logout, invalid-credential handling, session refresh and direct-route smoke tests.
- Configure and verify the Production Supabase Auth Site URL and redirect allow-list.
- Run real Account A / Account B API tests for list/item isolation, including owner spoofing and cross-list attempts; verify CRUD persistence after refresh and from another device.
- Complete phone/desktop, keyboard and accessibility checks on the deployed app.
- Enable Supabase leaked-password protection (currently reported disabled).
- Create a judge account with at least one list containing both open and completed tasks, then verify it in a clean browser.
- Confirm required status checks/branch protection for `main` with a repository administrator.

**Environment note:** Vercel Preview and Production currently use the same Supabase project. Treat Preview as shared live data until a separate staging project/branch is provisioned. Preview is SSO-protected; Production is configured for public access. The repository is public.

Do not commit judge passwords, access tokens, session data or service-role keys.

## Further documentation

- [Deployment and rollback](docs/DEPLOYMENT.md)
- [Development guidelines](docs/DEVELOPMENT_GUIDELINES.md)
- [Quality gates](docs/QUALITY_GATES.md)
- [Live acceptance test plan](docs/ACCEPTANCE_TEST_PLAN.md)
- [Open release issues](https://github.com/Legion-ATF/To-Do-List-Web-App/issues)
