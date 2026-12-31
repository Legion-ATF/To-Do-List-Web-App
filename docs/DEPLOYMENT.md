# Vercel deployment

This project is a Vite single-page application. Vercel must serve the built `dist/` directory and send application routes back to `index.html`, so direct visits and refreshes on `/app`, `/login` and `/signup` reach the client-side router.

## Repository configuration

The repository includes a `vercel.json` rewrite for the SPA. Use the following Vercel project settings:

| Setting | Value |
|---|---|
| Framework preset | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Install command | `npm ci` |
| Root directory | Repository root |

Do not add a server-side environment file or commit environment values.

## Environment variables

Configure the following variables in Vercel Project Settings → Environment Variables:

| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |

Set them for the Preview and Production environments (and Development only if Vercel CLI development is used). Preview deployments should use a non-production Supabase project where one is available. Only the publishable browser key belongs in the frontend. Never use a Supabase service-role key in a `VITE_*` variable, frontend source, build argument or committed file.

## Supabase Auth URL configuration

Current Production settings (31 December 2026):

| Setting | Value |
|---|---|
| Site URL | `https://to-do-list-web-app-flax-three.vercel.app` |
| Redirect URLs | the Site URL followed by `/app` and `/reset-password` |
| Confirm email | Off |
| Custom SMTP | Not configured |

Turn "Confirm email" on only after configuring custom SMTP, or new users outside the Supabase project team will not receive the confirmation link.

When the domain changes, configure the Supabase Auth Site URL and allowed redirect URLs to include the production domain and the preview URLs used for testing. Keep localhost development URLs as required. Do not enter a guessed URL; use the actual Vercel-assigned domain.

## Deployment verification checklist

- [ ] Connect the GitHub repository to the authorized Vercel team/project.
- [ ] Confirm the Vite framework preset, build command and `dist` output directory.
- [ ] Add the Supabase URL and publishable key to Vercel Preview and Production environments.
- [ ] Configure Supabase Auth Site URL and allowed redirect URLs using the actual assigned domains.
- [ ] Deploy a Preview and verify direct navigation and refresh on `/login`, `/signup` and `/app`.
- [ ] Verify sign-up, sign-in, logout, session restoration and list/task operations against the intended Supabase project.
- [ ] Deploy Production and repeat the smoke tests on its public HTTPS URL.
- [ ] Record the public URL and deployment reference in issue #6 and the release checklist.

## What this repository change does not do

The `vercel.json` file configures SPA route fallback. It does not create or connect a Vercel project, add environment variables, configure the organization's billing/team, create Supabase projects, or publish a deployment. Those steps require authorized access to the team's Vercel and Supabase accounts.

## Redeploy and rollback

### Redeploy an approved change

1. Merge the approved change into `main`.
2. Confirm the Vercel deployment is associated with the expected Git commit.
3. Wait for the production deployment to complete successfully.
4. Open the public HTTPS URL and smoke-test sign-in, session restoration, list CRUD, task CRUD and direct refresh on `/app`.
5. Record the deployment URL, commit SHA and smoke-test result in issue #6.

For a configuration-only change (for example, an environment variable or Auth redirect update), apply it in the provider settings and trigger a new deployment so the production build uses the intended configuration. Never place secrets in GitHub commits or client-visible logs.

### Roll back a frontend deployment

1. Open the Vercel project's deployment history.
2. Identify the last known-good Production deployment and confirm its commit SHA.
3. Use the Vercel deployment controls to restore that known-good frontend deployment. If the provider does not offer a suitable rollback action, redeploy the known-good commit from GitHub.
4. Verify the production URL and repeat the authentication and list/task smoke tests.
5. Record the rolled-back deployment, commit SHA, reason and result in issue #6.

A Vercel frontend rollback does **not** roll back Supabase schema changes or data. Do not attempt to reverse an applied database migration by redeploying an older frontend. Database changes should use a reviewed forward-fix migration; destructive rollback or data restoration requires a separately approved recovery plan and backup verification. Keep migrations backward-compatible with the currently deployed application during staged releases.
