# To-Do List Web App

A focused, responsive to-do list application with individual user accounts and private, server-persisted lists and tasks.

> **Implementation status (31 December 2026):** The application code is merged: email/password authentication, protected routes, PostgreSQL schema/RLS, typed list/item repositories, responsive workspace and list management, task CRUD, CI quality gates, Vercel SPA routing, deployment instructions, and the acceptance test matrix. The remaining release gates are environment-level: verify the shared Supabase project, connect and configure the team's Vercel deployment, execute the two-account and deployed acceptance plan, and seed/verify the judge account. See [GitHub Issues](https://github.com/Legion-ATF/To-Do-List-Web-App/issues) for the evidence and owner of each remaining gate.

## Product requirements

The finished application must let each user:

- Sign up, log in and log out with email and password.
- Keep an authenticated session across refreshes until logout or expiry.
- Create, rename and delete personal lists.
- Add, edit, complete / reopen and delete tasks.
- See completed tasks distinctly and see the number of open tasks in each list.
- Access the same server-stored data from another browser or device.
- Never read or modify another user's lists or tasks, including through direct API requests or edited identifiers.

The application must be deployed on a public HTTPS URL and remain available for judging. The release must include a reproducible README, a judge account with seeded sample data and a tested live URL.

## Architecture

The application uses a small **React single-page application + Supabase managed backend** architecture.

~~~text
┌──────────────────────────────────────────────────────────────┐
│                         User's browser                       │
│                                                              │
│  React + TypeScript + Vite + Tailwind CSS                    │
│       │                         │                            │
│       │ sign-up / sign-in        │ authenticated data calls  │
│       ▼                         ▼                            │
│  Supabase Auth  ───────────► Supabase Data API                │
│       │                         │                            │
│       └──── persisted JWT ──────┤                            │
│                                 ▼                            │
│                     PostgreSQL + Row Level Security          │
│                     ├── todo_lists (owner_id)                │
│                     └── todo_items (list_id)                 │
└──────────────────────────────────────────────────────────────┘
                                  ▲
                                  │ HTTPS
                           Vercel deployment
~~~

### Responsibilities and trust boundaries

| Component | Responsibility |
|---|---|
| React + TypeScript | Responsive interface, form state, route protection and user feedback. |
| Supabase Auth | Email/password identity, access tokens, session persistence and refresh. |
| Supabase Data API | Authenticated reads and writes to the application tables. |
| PostgreSQL | Durable source of truth for lists and tasks. |
| PostgreSQL Row Level Security (RLS) | Authoritative ownership checks for every list and item operation. The browser UI is not a security boundary. |
| Vercel | Public HTTPS hosting for the built frontend. |

### Data ownership model

- Each `todo_lists` row has an `owner_id` referencing `auth.users.id`.
- Each `todo_items` row belongs to one list through `list_id`.
- List policies allow access only where `owner_id = auth.uid()`.
- Item policies allow access only when the parent list belongs to `auth.uid()`.
- Item insert/update policies validate the destination parent list as well, so changing an item's `list_id` cannot move it into another user's list.
- Deleting a list cascades to its items.

The initial schema and RLS policies are in `supabase/migrations/`. Review and test them before enabling production data access.

### Deployment topology

The frontend is intended for **Vercel**. Supabase provides managed Auth and PostgreSQL. The browser receives only the Supabase project URL and publishable key. The Supabase service-role key must never be put in frontend code, Vite environment variables prefixed with `VITE_`, or the Git repository.

## Development standards

All contributors must follow the [Development Guidelines](docs/DEVELOPMENT_GUIDELINES.md). They define the feature-based project structure, React and TypeScript conventions, data-access and security boundaries, mobile-first responsive design, accessibility baseline, testing expectations, and pull-request workflow.

## Technology stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Supabase Auth, PostgreSQL and Row Level Security
- Vercel hosting
- Vitest / React Testing Library for unit and component tests
- Playwright for browser acceptance tests

## Getting started

### Prerequisites

- Node.js 26 LTS (the version used by CI; see `.nvmrc`)
- npm

### Install and run

~~~bash
npm ci
cp .env.example .env.local
npm run dev
~~~

Open the local URL printed by Vite.

### Environment variables

Set these values in `.env.local`:

~~~dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
~~~

The Vite application can start without these values, but authentication and database operations remain unavailable until they are configured for the target environment. Never use a Supabase service-role key in the browser.

### Database setup

Apply the SQL migrations in `supabase/migrations/` to the intended Supabase project. Review the resulting policies and verify cross-user isolation with at least two independent accounts before using real data.

## Allowed project structure

Use a **feature-first** structure as the application grows. The structure below defines the approved locations and responsibilities; it is a target layout, not a requirement to create empty folders in advance. Add each folder when the corresponding feature or responsibility is implemented.

~~~text
src/
├── app/                         # Application composition, providers and route configuration
├── features/                    # Product functionality, organised by feature
│   ├── auth/
│   │   ├── api/                  # Auth-specific integration, if needed
│   │   ├── components/            # Sign-in, sign-up and auth UI
│   │   ├── hooks/                 # Auth-specific hooks
│   │   └── types.ts
│   ├── lists/
│   │   ├── api/                  # Typed list repository functions
│   │   ├── components/            # List navigation, forms and list UI
│   │   ├── hooks/
│   │   └── types.ts
│   └── items/
│       ├── api/                  # Typed item repository functions
│       ├── components/            # Task rows, editor and task UI
│       ├── hooks/
│       └── types.ts
├── shared/
│   ├── components/                # UI genuinely reused across features
│   ├── hooks/                     # Hooks genuinely reused across features
│   └── lib/                       # Pure helpers and cross-feature infrastructure
├── lib/
│   └── supabase.ts                # Configured Supabase client
├── test/
│   └── setup.ts                   # Shared Vitest setup
├── App.tsx
├── main.tsx
├── index.css
└── vite-env.d.ts

e2e/
└── app.spec.ts                    # Playwright browser-level tests

supabase/
└── migrations/                    # Versioned database schema and RLS changes

.github/
├── pull_request_template.md
└── workflows/
    └── quality.yml                # CI quality workflow

docs/
└── QUALITY_GATES.md               # Explanation of automated checks and their limits
~~~

### Folder ownership and dependency rules

| Location | Allowed responsibility |
|---|---|
| `src/app/` | App composition, providers and route configuration. Keep feature logic out of this layer. |
| `src/features/auth/`, `lists/`, `items/` | Feature-owned UI, hooks, types and API/repository functions. Keep each feature's implementation inside its own folder. |
| `src/features/*/components/` | Render UI and call feature hooks. Components must not import the Supabase client or repositories directly. |
| `src/features/*/api/` | Own typed data-access functions and Supabase queries for that feature. |
| `src/shared/` | Reusable, feature-independent components, hooks and pure/shared infrastructure. Shared code must not import from `app/` or `features/`. |
| `src/lib/supabase.ts` | Configure and export the Supabase client. Do not turn this into a general-purpose utility folder. |
| `src/test/` and root `e2e/` | Shared Vitest setup and Playwright browser acceptance tests. |
| `supabase/migrations/` | Version-controlled database schema, constraints, policies and related SQL changes. |

A feature must not reach into another feature's private files. Shared code must remain independent of application composition and feature modules. Do not introduce catch-all folders such as `utils/`, `helpers/`, `common/` or `services/` without an agreed, concrete responsibility. Prefer direct imports; do not add barrel files by default.

ESLint currently enforces an important subset of these boundaries: feature UI components cannot import feature API modules or the Supabase client directly, and shared modules cannot import app or feature modules. The remaining architectural rules are part of pull-request review.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Run strict TypeScript checking and create the production build in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint, including TypeScript, React Hooks, accessibility and import-boundary rules. |
| `npm run lint:fix` | Apply safe ESLint autofixes. Review the resulting diff. |
| `npm run format` | Apply the shared Prettier formatting rules. |
| `npm run format:check` | Check formatting without changing files. |
| `npm run typecheck` | Run strict TypeScript checking without emitting files. |
| `npm run test` | Run Vitest unit and component tests. |
| `npm run test:watch` | Run Vitest in watch mode during development. |
| `npm run test:e2e` | Run Playwright browser acceptance tests. |
| `npm run test:e2e:ui` | Open the Playwright interactive test runner. |
| `npm run check:duplication` | Scan application source for duplicated code using the configured DRY threshold. |
| `npm run check:all` | Run the complete local quality-gate sequence. |

Run the full verification sequence before opening a pull request:

~~~bash
npm run check:all
~~~

## Continuous integration

The **Quality checks** workflow is defined in `.github/workflows/quality.yml`. GitHub Actions runs it for:

- Every pull request targeting `main`.
- Every push to `main`.

The workflow uses the Node.js version declared in `.nvmrc` (Node.js 26 LTS) and installs from the committed lockfile using `npm ci`. It then runs these gates in sequence:

1. ESLint with warnings treated as failures.
2. Prettier formatting check.
3. Strict TypeScript type-check.
4. Vitest unit and component tests.
5. jscpd duplication scan against `src/` (3% maximum duplicated-code threshold; minimum block size of 5 lines and 50 tokens).
6. Production build.
7. Playwright browser acceptance tests using Chromium.

A Playwright report is uploaded as a short-lived workflow artifact when available. See [Quality Gates](docs/QUALITY_GATES.md) for what each check measures, how DRY and SOLID are assessed, and what CI cannot prove.

**Important:** the workflow running successfully does not by itself make its checks mandatory merge requirements. A repository administrator must configure branch protection or a ruleset for `main` and select the appropriate required status check.

## Quality and security gates

Before the app is considered submission-ready:

1. Test sign-up, login, logout, wrong credentials, duplicate accounts, empty fields and refresh persistence on the deployed URL.
2. Test all list and item operations against Supabase, including empty, loading and error states.
3. Use two separate accounts to verify list and item isolation through both the UI and direct API requests.
4. Verify that data remains available in a different browser / device after signing in.
5. Verify responsive use on a phone and desktop, keyboard interaction and accessible labels.
6. Seed a dedicated judge account with at least one list containing both open and completed tasks.
7. Document any known issues and verify the public HTTPS URL immediately before submission.

## Current implementation and release limitations

- Email/password authentication, session restoration, protected `/app` routing, list CRUD, task CRUD, open-item counts, validation and accessible modal/drawer interactions are implemented and merged into `main`.
- The Team Legion Supabase project (`ptcnlhfovhwcynenxffh`, PostgreSQL 17) is healthy. Migrations `0001_create_todo_tables` and `0002_harden_updated_at_function` have been applied. Both `public.todo_lists` and `public.todo_items` exist with RLS enabled.
- A live PostgreSQL policy audit found all eight expected list/item policies scoped to `authenticated`, with ownership checks tied to `auth.uid()`. Anonymous SELECT table privileges are absent. The hardened trigger function is not SECURITY DEFINER, has an empty search path, and is not directly executable by anon/authenticated.
- This policy audit does **not** replace two-user Data API acceptance. Account A/Account B direct read/write, owner-spoofing and cross-list mutation tests are still required.
- Vercel project `brian-muigais-projects/to-do-list-web-app` is linked to this repository. `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are configured as sensitive variables for Preview and Production. No service-role key is used in the browser.
- Production deployment from `main` commit `5cb1d67a654108db32e010eb966fc6fe35c1938f` is **READY** at [https://to-do-list-web-app-brian-muigais-projects.vercel.app](https://to-do-list-web-app-brian-muigais-projects.vercel.app). Project SSO protection is restricted to Preview deployments. Deployment readiness is not the same as a completed anonymous-browser smoke test; public URL access, direct route refresh and production user journeys still need verification.
- **Preview currently uses the same Supabase project as Production.** Treat Preview as shared live data until an isolated Supabase staging project/branch is provisioned. A Supabase branch quote was US$0.01344/hour; no branch has been created.
- Supabase Auth production Site URL and allowed redirect URLs still need to be configured for the stable Vercel domain. Supabase's leaked-password protection is also reported as disabled and remains a security follow-up.
- [PR #22](https://github.com/Legion-ATF/To-Do-List-Web-App/pull/22) adds the optional All/Open/Done filters and confirmation-protected Clear completed action. It remains under review; do not treat the feature or its CI checks as released until the PR checks pass and it is merged.
- The acceptance matrix is in `docs/ACCEPTANCE_TEST_PLAN.md`. Live signup/login/logout, CRUD and refresh persistence, cross-account RLS, responsive/keyboard acceptance, browser console/network checks, and judge-account verification remain outstanding.
- A dedicated judge account and seeded sample data have not yet been created. The repository is currently public, so a private-repository invitation is not currently required. Do not commit judge credentials, access tokens or Supabase service-role secrets.
- Automated quality gates run on pull requests and pushes to `main`. Repository branch-protection/ruleset requirements still need administrator configuration; CI running does not itself enforce mandatory checks.

See [GitHub Issues](https://github.com/Legion-ATF/To-Do-List-Web-App/issues) for the tracked release gates. Do not describe the project as submission-ready until the live acceptance evidence and judge account are complete.
