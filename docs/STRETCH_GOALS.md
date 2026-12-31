# Stretch goals: status and release steps

## Features

| Brief stretch goal | Where |
|---|---|
| Due dates with overdue highlighting | PR #34 |
| Drag-and-drop reordering (plus keyboard controls) | PR #36 |
| All / Open / Done filters and "clear completed" | PR #22 |
| Password reset by email | PR #38 |
| Share a list with another user | PR #37 |
| Automated tests on every push (CI) | Existing workflow, extended in PR #34 |
| Accessibility: keyboard use and labels | All of the above, automated WCAG scan in the dark-mode PR |
| Dark mode | Dark-mode PR |

Search and sorting (PR #35) are additions beyond the brief.

## Release order

The pull requests are stacked: #22, #34, #35, #36, #37, #38, then dark mode.
`main` deploys to Production automatically, so **apply each migration before
merging the pull request that needs it**.

| Before merging | Apply or configure in the Team Legion Supabase project |
|---|---|
| #34 | `supabase/migrations/0003_add_item_due_date.sql` |
| #36 | `supabase/migrations/0004_add_item_reordering.sql` |
| #37 | `supabase/migrations/0005_add_list_sharing.sql` |
| #38 | Redirect URL `https://<production-domain>/reset-password` and a custom SMTP provider |

The migrations only add to the schema, so the currently deployed app keeps
working after they are applied.

With squash merging, update each following branch from `main` and retarget it to
`main` after the one below it merges.

## Testing signed-in journeys locally

```bash
supabase start
eval "$(supabase status -o env | grep -E '^(API_URL|ANON_KEY)=')"
VITE_SUPABASE_URL="$API_URL" VITE_SUPABASE_PUBLISHABLE_KEY="$ANON_KEY" npm run test:e2e:local
```
