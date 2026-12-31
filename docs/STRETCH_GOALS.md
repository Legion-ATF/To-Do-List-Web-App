# Stretch goals: status

| Brief stretch goal | Status |
|---|---|
| Due dates with overdue highlighting | Merged (#34) |
| Drag-and-drop reordering, plus keyboard controls | Merged (#36) |
| All / Open / Done filters and "clear completed" | Merged (#22) |
| Share a list with another user | Merged (#37) |
| Automated tests on every push (CI) | Merged, extended in #34 |
| Accessibility: keyboard use and labels | Merged; automated WCAG scan added with dark mode |
| Dark mode | Included with this document |
| Password reset by email | Not released (#38), see below |

Search and sorting (#35) are additions beyond the brief.

Migrations `0001` to `0005` are applied to the Team Legion Supabase project.

## Releasing password reset (#38)

Configure these in Supabase first, then merge:

1. A custom SMTP provider. The built-in email service does not deliver to the public.
2. `https://<production-domain>/reset-password` in the Auth redirect URLs.

The reset pages will also need the theme toggle once both features are present.

## Testing signed-in journeys locally

```bash
supabase start
eval "$(supabase status -o env | grep -E '^(API_URL|ANON_KEY)=')"
VITE_SUPABASE_URL="$API_URL" VITE_SUPABASE_PUBLISHABLE_KEY="$ANON_KEY" npm run test:e2e:local
```
