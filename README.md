# To-Do List Web App

A responsive to-do list app with email/password accounts, personal lists and server-persisted tasks.

**Live app:** https://to-do-list-web-app-flax-three.vercel.app  
**Source:** https://github.com/Legion-ATF/To-Do-List-Web-App

## Judge access

| | |
|---|---|
| Sign in at | https://to-do-list-web-app-flax-three.vercel.app/login |
| Email | `judge@todo.com` |
| Password | `JudgeDemo-2027` |

The account has two lists with open, completed and overdue tasks. It is a demo account published in a public repository, so anyone can change its data. Do not store anything private in it.

## Features

- Sign up, sign in and sign out; sessions persist across refreshes.
- Create, rename and delete personal lists.
- Add, edit, complete/reopen and delete tasks.
- Distinguish completed tasks and show each list's open-task count.
- Store data in Supabase so users can access it from another browser or device.
- Due dates with overdue and due-today indicators.
- Search, sort, and filter by All / Open / Done; clear completed tasks.
- Reorder tasks by drag and drop or with Move up / Move down buttons.
- Share a list with another registered user; members can work on its tasks and leave.
- Password reset by email (see Known issues).
- Light, dark and match-system themes; keyboard support and screen-reader labels.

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

## Known issues

- Email confirmation is turned off, so sign-up does not prove ownership of an address. A list shared to an address goes to whoever registered it.
- Password reset emails reach only Supabase project team members until a custom SMTP provider is configured.
- Shared lists do not update in real time; reload to see other people's changes.
- Supabase leaked-password protection has not been enabled or verified.
- Tested on Production in Chromium only. Real phones, Safari, Firefox and screen readers have not been checked ([#28](https://github.com/Legion-ATF/To-Do-List-Web-App/issues/28)).
- Vercel Preview deployments use the same Supabase project as Production.
- `main` has no required CI status checks.

## Verification

On 31 December 2026, automated runs against Production passed for sign-up, login, logout, error messages, session persistence, list and task actions, list sharing, and two-account isolation through both the app and direct API requests.

Apart from the demo judge account above, do not commit passwords, access tokens, session data or service-role keys.

## Further documentation

- [Deployment and rollback](docs/DEPLOYMENT.md)
- [Development guidelines](docs/DEVELOPMENT_GUIDELINES.md)
- [Quality gates](docs/QUALITY_GATES.md)
- [Live acceptance test plan](docs/ACCEPTANCE_TEST_PLAN.md)
- [Open release issues](https://github.com/Legion-ATF/To-Do-List-Web-App/issues)
