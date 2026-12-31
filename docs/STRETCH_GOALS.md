# Stretch goals: status

| Brief stretch goal | Status |
|---|---|
| Due dates with overdue highlighting | Merged (#34) |
| Drag-and-drop reordering, plus keyboard controls | Merged (#36) |
| All / Open / Done filters and "clear completed" | Merged (#22) |
| Share a list with another user | Merged (#37) |
| Automated tests on every push (CI) | Merged, extended in #34 |
| Accessibility: keyboard use and labels | Merged; automated WCAG scan added with dark mode |
| Dark mode | Merged (#41), restyled in #42 |
| Password reset by email | Released (#38); delivery limited, see below |

Search and sorting (#35) are additions beyond the brief.

Migrations `0001` to `0005` are applied to the Team Legion Supabase project.

## Password reset delivery

The Site URL and the `/reset-password` redirect URL are configured in Supabase. No custom SMTP
provider is configured, so Supabase's built-in email service delivers reset links only to members of
the Supabase project team. Add SMTP under Authentication → SMTP to reach other users.

## Testing signed-in journeys locally

```bash
supabase start
eval "$(supabase status -o env | grep -E '^(API_URL|ANON_KEY)=')"
VITE_SUPABASE_URL="$API_URL" VITE_SUPABASE_PUBLISHABLE_KEY="$ANON_KEY" npm run test:e2e:local
```
