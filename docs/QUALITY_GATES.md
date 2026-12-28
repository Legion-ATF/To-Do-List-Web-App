# Quality Gates

The checks in this document run locally and in GitHub Actions. They reduce preventable defects; they do not replace design review or testing against the deployed application.

## Local commands

| Command | What it checks |
|---|---|
| `npm run lint` | ESLint recommended JavaScript/TypeScript rules, React Hooks rules, JSX accessibility checks and architectural import boundaries. |
| `npm run format:check` | Prettier formatting for application source, configuration, end-to-end tests and workflow YAML. |
| `npm run typecheck` | TypeScript strict type checking without emitting build files. |
| `npm run test` | Vitest unit/component tests in jsdom using React Testing Library. |
| `npm run check:duplication` | jscpd copy/paste detection against `src/`. Fails if duplication exceeds the configured 3% threshold for blocks of at least 5 lines and 50 tokens. |
| `npm run build` | Type-checks and creates the Vite production bundle. |
| `npm run test:e2e` | Playwright browser acceptance tests against a locally started application. |
| `npm run check:all` | Runs the complete local verification sequence. |

## DRY: what is automated

jscpd detects repeated source blocks above the configured minimum size. The current threshold is 3% of duplicated code, with a minimum block size of 5 lines and 50 tokens. Test files are excluded from this scan because repeated test setup and fixtures do not automatically indicate duplicated product logic.

This is a guardrail, not a quota. Do not create abstractions just to reduce the duplication percentage. Two similar-looking blocks may have different reasons to change; an abstraction is justified only when it represents a stable shared concept.

## SOLID: what is enforced and what is reviewed

No static checker can reliably prove all five SOLID principles. CI enforces objective dependency boundaries where the code structure makes them explicit; reviewers evaluate the design decisions that require context.

| Principle | Automated guardrail | Human review question |
|---|---|---|
| Single Responsibility (SRP) | ESLint reports unusually complex or oversized functions as warnings. | Does this module have one cohesive responsibility and one main reason to change? |
| Open/Closed (OCP) | Not fully automatable. TypeScript types and tests protect existing contracts. | Can new behaviour be added without repeatedly modifying unrelated stable logic? Is the abstraction genuinely needed now? |
| Liskov Substitution (LSP) | Type checking and contract-focused tests. | Can each implementation replace its declared contract without surprising callers? |
| Interface Segregation (ISP) | Type checking; no universal rule can identify every oversized contract. | Are props, interfaces and public APIs focused on what each consumer needs? |
| Dependency Inversion (DIP) | ESLint import restrictions prepare boundaries: shared modules cannot import app/features; feature UI components cannot import repositories or the Supabase client directly. | Does feature/domain logic depend on stable contracts rather than infrastructure details? Are dependencies pointed inward? |

Warnings from complexity, function length and parameter count are design prompts, not proof of an SRP violation. A reviewer may accept a warning with a short explanation when splitting the code would make it less clear.

## CI behaviour

The `Quality checks` GitHub Actions workflow runs on every pull request targeting `main` and on pushes to `main`. The workflow performs lint, formatting, typecheck, unit/component tests, duplication detection, production build and Chromium browser tests.

CI uses Node.js 26 LTS as declared in `.nvmrc`. It uses `npm ci` as soon as a committed `package-lock.json` exists. Until the first lockfile is committed, the workflow temporarily falls back to `npm install` and uploads the generated lockfile as a short-lived artifact so it can be added to the branch. Do not leave the project on the fallback: a committed lockfile is required for reproducible installs.

## What CI does not prove

- RLS correctness: test with at least two independent Supabase users and direct API requests.
- Production availability: verify the actual deployed HTTPS URL.
- Responsive quality: browser smoke coverage checks a 320px viewport; reviewers and QA still need to inspect the agreed viewport matrix.
- Accessibility conformance: static JSX rules catch common issues, not every runtime or assistive-technology issue.
- SOLID compliance: use the PR template and code review; do not treat passing lint as architectural approval.
