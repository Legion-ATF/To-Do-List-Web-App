# Development Guidelines

These rules apply to every contributor and every pull request in this repository. They are intentionally practical: keep the application easy to understand, safe to change, responsive, accessible and testable without adding unnecessary architecture.

## 1. Engineering principles

1. **Prefer clarity over cleverness.** Use the simplest design that meets the requirement. Avoid premature abstraction, speculative features and unnecessary dependencies.
2. **Keep changes focused.** A pull request should solve one issue or one tightly related unit of work.
3. **Make ownership visible.** Each feature has a clear place for its UI, hooks, data access and types.
4. **Keep one source of truth.** Supabase is authoritative for persisted lists and tasks. Do not create a second local-storage database.
5. **Fail visibly and safely.** Every asynchronous operation must have a deliberate loading, success, empty and error experience where relevant.
6. **Security is enforced by the backend.** Frontend checks improve UX; PostgreSQL RLS is the authority for user-data ownership.

## 2. Project structure and boundaries

Grow the current small scaffold using a **feature-first** structure. Do not create empty folders just to match this diagram; introduce them as features are implemented.

~~~text
src/
  app/                  # app composition, providers and route configuration
  features/
    auth/
      components/       # sign-in, sign-up and auth-specific UI
      hooks/            # auth-specific React hooks
      api/              # auth-specific integration, if needed
      types.ts
    lists/
      components/       # list navigation, list forms and list-specific UI
      hooks/
      api/              # typed list repository functions
      types.ts
    items/
      components/       # task rows, editor and task-specific UI
      hooks/
      api/              # typed item repository functions
      types.ts
  shared/
    components/         # genuinely reusable UI components
    hooks/              # genuinely reusable hooks
    lib/                # pure helpers and cross-feature infrastructure
  lib/
    supabase.ts         # the configured Supabase client
~~~

### Dependency rules

- The UI calls feature hooks; hooks coordinate feature workflows; feature API/repository modules own Supabase queries.
- **Components must not import the Supabase client or write raw database queries.** Keep all database access behind typed feature API functions.
- Shared code must not import from a feature. A feature may use shared code, but one feature must not reach into another feature's private files.
- Keep app composition in the app layer, not business logic.
- Avoid generic dumping grounds such as utils, helpers or common modules. Give modules names that describe their actual responsibility.
- Do not add barrel index files by default. Use direct imports unless a barrel provides a clear, useful public API.
- Do not add a global state library for this app unless a concrete requirement cannot be handled cleanly with local state, context or feature hooks.

## 3. React component and state rules

- Components render UI. Keep database operations, validation rules and non-trivial business logic outside large presentational components.
- Keep components focused. Split a component when it has multiple responsibilities, complex branching, or a meaningful reusable UI boundary—not merely to reduce its line count.
- Use function components and custom hooks. Follow the Rules of Hooks: call hooks only at the top level of React components or custom hooks.
- Keep rendering pure. Do not make network requests, mutate external state, access the DOM, or start timers during render.
- Use event handlers for actions. Use effects only to synchronise with external systems; do not use an effect to calculate values that can be derived during render.
- Treat props and state as immutable. Do not mutate arrays or objects in place.
- Store the minimum state necessary. Derive values such as open-task counts and completion summaries from current task data rather than storing duplicate counters.
- Keep state as close as practical to the components that use it. Lift it only when siblings need to share it. Use context for genuinely cross-cutting state such as the authenticated session—not as a default state container.
- Use stable database IDs as React list keys. Never use array indexes for editable or reorderable lists.
- Do not use useMemo, useCallback or memo by habit. Add them when profiling or a clear referential-stability requirement justifies them.
- Do not manipulate the DOM directly to update UI. Use React state; use refs only for legitimate DOM integration such as focus management.

## 4. TypeScript rules

- Keep strict TypeScript checks enabled. Do not weaken strict or add broad compiler suppressions to make a build pass.
- Do not use any. Prefer a precise type, unknown with narrowing, or a small discriminated union.
- Do not silence errors with unsafe casts, non-null assertions or TypeScript ignore comments unless there is a documented, unavoidable reason. Prefer fixing the type or narrowing the value.
- Define feature types near the feature that owns them. Use generated Supabase database types as the source for database row/insert/update shapes when generation is introduced.
- Keep database row types separate from form/input types when their shapes or validation rules differ.
- Validate external values at runtime. TypeScript types do not validate form input, environment variables or network responses.
- Use explicit return types for exported repository functions and other public module boundaries when it improves readability.
- Use consistent naming: PascalCase for components and types, camelCase for variables/functions, and useX for custom hooks.

## 5. Data access, authentication and security

- Supabase is the source of truth for users' lists and tasks. Do not persist authoritative task/list data in localStorage, sessionStorage or hard-coded mock arrays.
- Route guards and hidden UI are usability features, not authorization. RLS must protect every SELECT, INSERT, UPDATE and DELETE operation.
- Item policies must verify access through the parent list. Validate both the existing row and the destination parent on updates so an item cannot be reassigned to another user's list.
- Never trust a client-supplied owner_id. Derive ownership from the authenticated identity in database policies.
- Only the Supabase URL and publishable/anon key may be exposed to the browser. Never put a service-role key, database password or other secret in a VITE_ variable, source file, issue, screenshot or commit.
- Do not manually store or manage Supabase access tokens when the SDK session handling is sufficient.
- Centralise environment-variable access and check required configuration at startup or at the feature boundary. Do not scatter direct environment reads throughout components.
- Keep queries explicit and scoped. Select only fields the UI needs; avoid broad select-all calls in application code.
- Do not report a mutation as successful until the server confirms it. If optimistic UI is introduced, implement rollback and visible error handling.
- Prevent accidental duplicate submissions while a mutation is pending. Handle expired sessions and permission errors without exposing raw backend details to users.

## 6. Responsive layout rules

Build mobile-first and let **content**, not device marketing names, determine when the layout changes.

- Start with a usable narrow-screen layout, then add Tailwind responsive variants as the content needs more space.
- Test at a minimum of 320px, 375px, 768px, 1024px and 1440px viewport widths. These are test points, not a list of device-specific breakpoints.
- Prefer fluid sizing and layout primitives: flexbox, grid, minmax(), min-width: 0, max-width, percentages, rem and clamp(). Avoid fixed page widths and fixed heights for content containers.
- Prevent horizontal overflow. Long task text, list names, email addresses and error messages must wrap or truncate intentionally without pushing the page wider.
- Do not solve mobile layouts by simply shrinking desktop content. Reorder or collapse navigation when appropriate, keep primary actions visible, and preserve essential content and actions.
- Do not hide essential actions behind hover. Hover may enhance desktop interactions, but touch and keyboard users must have an equivalent way to reach every action.
- Use a content-driven number of breakpoints. Avoid redundant breakpoint overrides and conflicting utility classes.
- Prefer CSS layout and responsive utilities over JavaScript viewport-width checks. Use runtime media queries only when behaviour—not just styling—must change.
- Support portrait and landscape layouts. Do not assume the user has a mouse, a large viewport or a stable hover state.
- Do not use horizontal scrolling for the primary task workflow.

## 7. Accessibility and interaction

Target **WCAG 2.2 AA** as the team's baseline.

- Use semantic HTML: buttons for actions, links for navigation, labels for form controls, and appropriate headings and lists. Do not make a clickable div act like a button.
- Every workflow must be operable by keyboard. Preserve a visible focus indicator and a logical focus order.
- Every input needs a programmatic label. Connect validation and help text with aria-describedby; identify errors in text, not colour alone.
- Use accessible names for icon-only buttons. Decorative icons should be hidden from assistive technology.
- Maintain sufficient text and control contrast. Do not use colour as the only signal for completed, active, warning or error states.
- Ensure dialogs, menus and popovers manage focus correctly, can be dismissed using expected keyboard interactions, and return focus to the trigger when closed.
- WCAG 2.2 AA sets a 24 by 24 CSS-pixel minimum pointer target subject to defined exceptions. Aim for approximately 40–44 CSS pixels for primary touch controls where layout permits.
- Respect prefers-reduced-motion. Animation must not be required to understand a state change.
- Use native controls where practical; do not rebuild checkboxes, buttons or form controls without a clear reason.

## 8. Forms, feedback and asynchronous states

Every feature must handle the full lifecycle, not just the successful path.

- Forms must have labels, appropriate input types, validation messages and a clear submitting state.
- Disable or otherwise guard submit actions while the same operation is pending.
- Keep form values when a recoverable server error occurs.
- Show useful empty states with a clear next action. Distinguish an empty list from a failed request.
- Show loading feedback for data that takes time to arrive. Avoid a blank panel that looks broken.
- Present human-readable errors. Log or inspect technical details during development, but never expose secrets, stack traces or raw database errors to users.
- Confirm destructive actions such as deleting a list. Make the consequences clear.
- After a successful mutation, update the visible data from the confirmed server result or a correctly invalidated/refetched query.
- Handle network failure, expired sessions and denied access as distinct states where the user can take a sensible next step.

## 9. Styling and design-system rules

- Use Tailwind utility classes for layout and component styling. Keep global CSS for resets, typography defaults, focus styles and a small number of truly global rules.
- Reuse consistent spacing, type scale, radii, borders and colour tokens. Introduce shared tokens rather than repeating slightly different arbitrary values.
- Prefer readable class groupings and component boundaries over one enormous conditional class string. Use a class-merging helper only if conditional styling becomes complex enough to justify it.
- Extract a shared UI component when it is genuinely reused or when it gives a meaningful semantic boundary (for example, a button, form field, dialog or empty state).
- Avoid styling by element selectors that unintentionally affect every feature. Scope feature-specific styling to the component.
- Do not add UI libraries or icon libraries without agreement from the technical lead. Check bundle size, accessibility and maintenance before adopting a dependency.

## 10. Testing and quality gates

Tests should verify behaviour a person relies on, not implementation details.

- Unit-test pure helpers and important validation/business rules.
- Component tests should interact through roles, labels and visible text rather than private component state or implementation selectors.
- Browser acceptance tests must cover sign-up, login, logout, refresh persistence, list CRUD, item CRUD and the main mobile layout.
- Test data isolation with at least two independent accounts. Verify denied access through direct database/API operations, not only by checking that another user's data is absent from the UI.
- Test loading, empty, error, duplicate-submit and destructive-action states.
- Use deterministic test data. Never depend on a developer's personal account or production customer data.
- Before a PR is ready, run the applicable checks: install from the lockfile, typecheck, lint, tests and production build. Add each check to CI as the relevant tooling is configured.
- A feature is not complete because it works only on the contributor's machine. Verify the integrated application and, before release, the deployed public URL.

### Automated enforcement

- Configure ESLint with TypeScript-aware rules and the official React Hooks plugin's recommended rules. Treat lint failures as pull-request blockers.
- Use one shared formatter configuration so contributors do not reformat one another's code. Run its check in CI.
- Use Vitest and React Testing Library for unit/component tests, and Playwright for end-to-end browser workflows.
- Add the lint, format, typecheck, test and production-build commands to CI. A check that exists only in a contributor's local notes is not a reliable project gate.
- Do not disable a lint rule globally or add inline suppressions without a specific explanation and reviewer agreement.

## 11. Git and pull-request workflow

- Do not commit directly to main. Work on a branch associated with an issue.
- Use branch names such as feat/12-task-editing, fix/18-mobile-overflow or docs/21-readme-setup.
- Keep commits focused and use clear imperative messages, for example feat: add task completion toggle.
- Open a PR against main, link the issue with Closes #<number>, describe what changed, and provide screenshots or a short recording for visible UI changes.
- Each PR must include how it was tested, any migration or environment-variable changes, and known limitations.
- Request at least one review from a teammate who did not author the change. Do not approve your own PR.
- Resolve review comments and ensure the branch is up to date before merging.
- Do not merge while required checks fail, the build is broken, or a security/access-control concern is unresolved.
- Prefer small PRs that can be reviewed in one sitting. Avoid unrelated formatting or refactoring in feature PRs.

## 12. Definition of done

A change is complete only when all relevant points are true:

- [ ] It satisfies the linked issue's acceptance criteria.
- [ ] The feature is implemented in the correct architectural layer.
- [ ] TypeScript checks pass; no new any, ignored errors or weakened compiler settings were introduced.
- [ ] Loading, empty, error and success states are handled where relevant.
- [ ] Keyboard and accessible-name behaviour has been checked.
- [ ] Responsive behaviour has been checked at narrow and wide widths.
- [ ] Tests cover the important user behaviour and security boundaries.
- [ ] No secrets, personal data or temporary debug code are committed.
- [ ] README or relevant technical documentation is updated if setup, architecture, environment or behaviour changed.
- [ ] A teammate has reviewed and approved the PR; required CI checks pass.

## 13. Explicitly avoid

- Components that directly contain Supabase queries.
- One giant component that owns authentication, lists, tasks, dialogs and database state.
- Duplicated task counts or multiple competing sources of truth.
- Client-only authorization or user ID checks as a substitute for RLS.
- Hard-coded pixel widths, device-specific breakpoint assumptions and hover-only controls.
- Clickable non-semantic elements and inaccessible icon-only buttons.
- Global state libraries, UI frameworks or helper abstractions added without a demonstrated need.
- Silencing TypeScript or tests instead of fixing the underlying defect.
- "It works on my machine" as the only verification.

## References

- [React — Rules of React](https://react.dev/reference/rules)
- [React — Keeping Components Pure](https://react.dev/learn/keeping-components-pure)
- [TypeScript — strict compiler option](https://www.typescriptlang.org/tsconfig/strict.html)
- [MDN — Responsive design](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design)
- [web.dev — Responsive web design basics](https://web.dev/articles/responsive-web-design-basics)
- [W3C — Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [Testing Library — Guiding Principles](https://testing-library.com/docs/guiding-principles/)
