# Assignment acceptance and release QA plan

This plan maps the warm-up assignment to repeatable browser, API and release checks. Record the build/commit, environment, tester, date, outcome and evidence for every execution. A checklist entry is not complete merely because a component test passes: the deployed workflow must be exercised for release acceptance.

## Test environments and accounts

| Fixture | Purpose | Handling |
|---|---|---|
| Local Vite app | Fast UI/component development | Use `.env.local`; never commit it. |
| Vercel Preview | Integrated acceptance before production | Use a non-production Supabase project where available. |
| Vercel Production | Final judge/release verification | Use only the intended production Supabase project. |
| Account A | Primary test user | Create through the app; record a masked test identifier. |
| Account B | Independent isolation test user | Use a separate browser context/profile and separate credentials. |

Never use the Supabase service-role key for client/API acceptance. Direct API tests must use the publishable key plus the access token issued to the test account. Do not commit test passwords, access tokens, refresh tokens, cookies or session dumps.

## Execution record

Copy this block into the run report for each environment:

| Field | Value |
|---|---|
| Environment / URL | |
| Commit SHA / Vercel deployment | |
| Supabase project reference (non-secret) | |
| Tester and date | |
| Browser + version / device | |
| Account A / Account B identifiers (masked) | |
| Result | Pass / Fail / Blocked |
| Evidence links | |
| Defects | |

## Acceptance matrix

### Authentication and session

| ID | Scenario | Expected result | Priority |
|---|---|---|---|
| AUTH-01 | Open the root URL signed out | Sign-in form renders with accessible email/password labels. | High |
| AUTH-02 | Submit empty/invalid fields | Clear validation; no authenticated session is created. | High |
| AUTH-03 | Sign in with valid Account A credentials | Protected workspace opens and displays Account A context. | Blocker |
| AUTH-04 | Sign in with incorrect credentials | Safe error is shown; no session is established. | High |
| AUTH-05 | Refresh the protected route | Valid session is restored; user stays signed in. | Blocker |
| AUTH-06 | Open `/app` in a signed-out browser | Browser is redirected to sign-in. | Blocker |
| AUTH-07 | Sign out | Session is cleared and protected content is no longer available. | Blocker |
| AUTH-08 | Use browser back after logout | Protected content is not revealed. | High |
| AUTH-09 | Sign in as Account B after Account A logs out | Account B sees only its own workspace. | Blocker |

### Lists

| ID | Scenario | Expected result | Priority |
|---|---|---|---|
| LIST-01 | Create a list with a valid name | List persists and appears in navigation; new list becomes selected. | Blocker |
| LIST-02 | Submit an empty/whitespace-only name | Creation is rejected with a clear validation message. | High |
| LIST-03 | Create a name longer than 120 characters | UI rejects it before submission; database remains authoritative. | High |
| LIST-04 | Rename a list | Updated name persists after refresh and remains selected. | High |
| LIST-05 | Rename to blank or unchanged name | Validation prevents the mutation. | Medium |
| LIST-06 | Request deletion | Confirmation identifies the target list and warns about permanent deletion. | High |
| LIST-07 | Cancel deletion | List and its tasks remain unchanged. | High |
| LIST-08 | Confirm deletion | List is removed; dependent tasks follow the configured cascade; selection falls back safely. | Blocker |
| LIST-09 | Create several lists | Navigation order is stable and selected state is clear. | Medium |
| LIST-10 | Simulate list read/write failure | A user-safe error and retry/recovery path are shown. | High |

### Tasks and open-item counts

| ID | Scenario | Expected result | Priority |
|---|---|---|---|
| TASK-01 | Open a selected list | Its tasks load; loading and empty states are intentional. | Blocker |
| TASK-02 | Create a valid task | Task persists and appears in the selected list. | Blocker |
| TASK-03 | Submit an empty/whitespace-only task | Mutation is rejected with a clear validation message. | High |
| TASK-04 | Create a task longer than 500 characters | UI rejects it; database constraint remains authoritative. | High |
| TASK-05 | Edit task text | Updated text persists after refresh. | High |
| TASK-06 | Mark an open task complete | Completed styling/label appears and open count decreases by one. | Blocker |
| TASK-07 | Reopen a completed task | Open styling returns and count increases by one. | Blocker |
| TASK-08 | Delete a task and confirm | Task disappears and open count changes only when the deleted task was open. | High |
| TASK-09 | Cancel task deletion | Task and count remain unchanged. | High |
| TASK-10 | Perform create/complete/reopen/delete then refresh | Database state and displayed count remain correct. | Blocker |
| TASK-11 | Simulate task read/write failure | User-safe error appears; stale state is not presented as a successful mutation. | High |
| TASK-12 | Switch between lists quickly | No task from the prior list appears in the newly selected list. | Blocker |

### Two-account authorization and RLS

Run these scenarios with two independently authenticated users and separate browser contexts. Record only masked identifiers and outcomes.

| ID | Scenario | Expected result | Priority |
|---|---|---|---|
| SEC-01 | Account A creates a list and task; Account B opens its own workspace | Account B cannot see Account A's list or task. | Blocker |
| SEC-02 | As Account B, request Account A's list ID through the Supabase Data API | No Account A row/data is returned. | Blocker |
| SEC-03 | As Account B, request Account A's item ID | No Account A item data is returned. | Blocker |
| SEC-04 | As Account B, attempt to update/delete Account A's list | No row belonging to Account A is changed or deleted. | Blocker |
| SEC-05 | As Account B, attempt to update/delete Account A's item | No row belonging to Account A is changed or deleted. | Blocker |
| SEC-06 | As Account B, attempt to insert a list with Account A's `owner_id` | RLS rejects the write; owner identity is never trusted from the browser. | Blocker |
| SEC-07 | As Account B, attempt to attach/move an item to Account A's list | RLS rejects the cross-owner relationship. | Blocker |
| SEC-08 | Repeat after logout/login and direct URL navigation | No cached state leaks across accounts. | Blocker |

For direct API checks, use the test user's own access token in the Authorization header. Do not use a service-role key to simulate an ordinary client. An empty row set or a denied mutation is acceptable depending on the PostgREST operation/return preference; the security invariant is that another user's data is never disclosed or changed.

### Responsive layout and accessibility

| ID | Scenario | Expected result | Priority |
|---|---|---|---|
| UI-01 | Test viewport widths 320, 375, 768, 1024 and 1440 px | No unintended horizontal overflow; controls remain usable. | High |
| UI-02 | Open/close mobile navigation using pointer and keyboard | Drawer opens/closes; focus is moved in, contained, and restored. | High |
| UI-03 | Navigate list controls with keyboard only | All actions have visible focus and accessible names. | High |
| UI-04 | Open create/rename/delete dialogs | Focus is moved into the dialog and remains contained with Tab/Shift+Tab. | High |
| UI-05 | Close dialog with Escape and close button | Background becomes interactive again and focus returns to the trigger. | High |
| UI-06 | Submit invalid forms | Error is associated with the relevant input and announced to assistive technology. | High |
| UI-07 | Use long list/task names | Text wraps or truncates safely without hiding controls. | Medium |
| UI-08 | Test loading, empty, error and success states | State is distinguishable without relying on colour alone. | High |

### Deployment and final release

| ID | Scenario | Expected result | Priority |
|---|---|---|---|
| REL-01 | Open production root URL over HTTPS | App loads without certificate, console or asset errors. | Blocker |
| REL-02 | Directly open and refresh `/login`, `/signup` and `/app` | Vercel SPA fallback returns the app; client routing behaves correctly. | Blocker |
| REL-03 | Verify production Supabase URL and publishable key | App points at the intended Supabase project; no service-role key is exposed. | Blocker |
| REL-04 | Complete auth + list + task smoke test on production | All critical flows pass against the intended backend. | Blocker |
| REL-05 | Seed a dedicated judge account and representative sample data | Judge account has a personal list with both open and completed tasks. | High |
| REL-06 | Verify judge account in a clean browser context | Login, session restoration and sample data work without developer state. | High |
| REL-07 | Inspect browser console/network for errors and secret leakage | No uncaught errors or secret credentials in client assets/logs. | Blocker |
| REL-08 | Capture public URL, deployed commit, known limitations and evidence | Release record is complete and reproducible. | High |

## Defect reporting

For every failure, create a GitHub issue with:
- Test ID and environment/commit.
- Preconditions and exact reproduction steps.
- Expected vs actual result.
- Severity: Blocker, High, Medium or Low.
- Evidence that excludes credentials and tokens.
- Owner and retest result.

A Blocker means data isolation, authentication, core persistence or production access is broken. High means a mandatory feature is unusable or keyboard/mobile access is materially blocked. Medium/Low issues should be recorded with a clear release decision.

## Current execution status — 31 December 2026

This is an execution record. Mark a matrix row as Pass only after that deployed scenario has been executed and evidenced.

### Environment

- **Production:** https://to-do-list-web-app-flax-three.vercel.app, deployed from `main`.
- **Supabase:** project `TODO List Web App` (`ptcnlhfovhwcynenxffh`) with migrations `0001` to `0005` applied.
- **Auth:** Site URL and redirect URLs are configured. Email confirmation is off and no custom SMTP provider is configured.
- **Preview:** shares the Production Supabase project, so treat Preview data as live.

### Passed on Production

Automated Chromium run with two throwaway accounts, **before the interface redesign (#42) and password reset (#38) were merged**:

- Sign-up, login, logout, wrong password, duplicate account, empty fields and refresh persistence.
- List create, rename and delete; task add, edit, complete, reopen and delete; open counts.
- Due dates, search, sort, reorder, filters, clear completed and list sharing.
- Same data in a second browser session; no horizontal overflow at 320px.
- Anonymous and non-owner reads and writes blocked through direct API calls; member restrictions enforced.

After the redesign: the password reset request page loads, and the judge account signs in and shows its tasks.

### Not yet evidenced

- The full run above has not been repeated on the redesigned interface in Production.
- Real phones, Safari, Firefox, screen readers and a manual keyboard pass.
- Password reset email delivery to an address outside the Supabase project team.
- Supabase leaked-password protection.
- `main` requires one approval but has no required status checks.

The judge account is listed in the README. Apart from that demo account, never put credentials, tokens or session dumps in this repository or in GitHub comments.
