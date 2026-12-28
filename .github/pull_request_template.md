## Summary

Describe the change and the user-visible behaviour.

## Linked issue

Closes #

## Verification

- [ ] `npm run lint`
- [ ] `npm run format:check`
- [ ] `npm run typecheck`
- [ ] `npm run test`
- [ ] `npm run check:duplication`
- [ ] `npm run build`
- [ ] `npm run test:e2e` (when relevant to the changed workflow)
- [ ] Responsive behaviour checked at narrow and wide viewports.
- [ ] Keyboard and accessible names checked for changed UI.

## DRY and SOLID review

- [ ] **DRY:** no meaningful copy/paste duplication; shared logic is extracted only when it has a clear shared responsibility.
- [ ] **SRP:** each component/module/function has a cohesive responsibility and a clear reason to change.
- [ ] **OCP:** the change extends behaviour without repeatedly modifying unrelated stable code; no speculative abstraction was added.
- [ ] **LSP:** implementations/substitutions preserve the expectations of their callers; relevant contracts are tested.
- [ ] **ISP:** props, types and module contracts remain small and focused.
- [ ] **DIP:** high-level feature logic does not depend directly on low-level infrastructure; dependency direction is respected.

## Risk and migration notes

List database migrations, environment variables, security implications, known limitations, and screenshots where useful.
