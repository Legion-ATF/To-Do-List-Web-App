# To-Do List Web App

A focused, responsive to-do list application with individual user accounts and private, server-persisted lists and tasks.

> **Delivery status:** Initial project scaffold. Authentication screens, live data operations, deployment and automated browser tests are not implemented yet. See GitHub Issues for the work plan. Do not use this scaffold as evidence that the assignment requirements are already met.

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

```text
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
```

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

## Development quality gates

Use Node.js 26 LTS (see `.nvmrc`). Install dependencies with `npm install` while bootstrapping the first lockfile; once `package-lock.json` is committed, use `npm ci` for clean, reproducible installs.

Run the full verification sequence before opening a pull request:

```bash
npm run check:all
```

The sequence checks formatting, ESLint (including React Hooks and JSX accessibility), strict TypeScript types, Vitest/React Testing Library tests, source duplication (jscpd), the production build, and Playwright Chromium browser tests.

See [Quality Gates](docs/QUALITY_GATES.md) for the meaning and limits of each check, including how DRY is measured and how SOLID is assessed through architecture rules and code review.

## Technology stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Supabase Auth, PostgreSQL and Row Level Security
- Vercel hosting
- Vitest / Playwright are planned for unit and browser-level verification.

## Getting started

### Prerequisites

- Node.js 22.12.0 or newer (Node.js 26 LTS is also supported)
- npm
- A Supabase project for authenticated data features

### Install and run

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open the local URL printed by Vite.

### Environment variables

Set these values in `.env.local`:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

The current scaffold can start without these values, but Supabase functionality will remain unavailable until the project is configured. Never use a Supabase service-role key in the browser.

### Database setup

Apply the SQL migrations in `supabase/migrations/` to the intended Supabase project. Review the resulting policies and verify cross-user isolation with at least two independent accounts before using real data.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server. |
| `npm run typecheck` | Run the TypeScript compiler without emitting files. |
| `npm run build` | Type-check and create the production build in `dist/`. |
| `npm run preview` | Preview the production build locally. |

## Repository structure

```text
.
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── README.md
├── src/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── vite-env.d.ts
│   └── lib/
│       └── supabase.ts
├── supabase/
│   └── migrations/
│       └── 0001_create_todo_tables.sql
├── tsconfig.json
└── vite.config.ts
```

## Quality and security gates

Before the app is considered submission-ready:

1. Test sign-up, login, logout, wrong credentials, duplicate accounts, empty fields and refresh persistence on the deployed URL.
2. Test all list and item operations against Supabase, including empty, loading and error states.
3. Use two separate accounts to verify list and item isolation through both the UI and direct API requests.
4. Verify that data remains available in a different browser / device after signing in.
5. Verify responsive use on a phone and desktop, keyboard interaction and accessible labels.
6. Seed a dedicated judge account with at least one list containing both open and completed tasks.
7. Document any known issues and verify the public HTTPS URL immediately before submission.

## Known limitations of the initial scaffold

- Authentication UI and route guards are not implemented.
- Lists and tasks are not yet wired to the database.
- The Supabase migration is a starting schema and still requires review and security tests.
- No production deployment or judge account has been created.
- The npm lockfile has not yet been generated; it must be committed before release so CI can use `npm ci`.
- Automated unit / browser tests and CI are not yet configured.

See [GitHub Issues](https://github.com/Legion-ATF/To-Do-List-Web-App/issues) for current ownership and acceptance criteria.
