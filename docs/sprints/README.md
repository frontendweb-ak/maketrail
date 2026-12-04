# Sprint planning

## Current delivery direction

The inquiry-first MVP scope is approved, ADR-0001's modular-monolith baseline is accepted, and controlled first-slice implementation on `develop` is authorized. Production deployment and live public inquiry intake are not authorized.

The active plan is [Sprint 001 — first vertical slice](001-inquiry-first-vertical-slice.md). Its outcome is a working buyer-to-creator inquiry journey, including only the minimum listing review/publication and operator controls needed to support it.

## Active execution order

1. **Thin technical foundation:** reproducible dependencies, Prisma migration workflow, environment configuration, session boundary, error handling, logging and automated checks.
2. **Seed and publish one legitimate product:** creator draft/submission, operator review and publication, with rights/license evidence.
3. **Buyer inquiry path:** authenticated product-specific inquiry creation and buyer-owned history/detail.
4. **Creator response path:** authorized inbox/detail, persisted replies and controlled inquiry state.
5. **Verify the slice:** end-to-end, authorization, privacy, abuse, audit and recovery checks.

The current task is Sprint 001, Step 1.1: make the development and database setup reproducible. Do not invent a lockfile or migration SQL; generate and validate these with the pinned toolchain.

## Engineering planning rules

- Work on `develop` for the authorized controlled implementation.
- Every task must have a concrete outcome, dependencies, acceptance criteria and test expectations.
- Implement only the approved inquiry-first slice; do not pull deferred commerce, dashboards, team workspaces or future mockup concepts into scope.
- Reuse existing product, feature, architecture, design and implementation work rather than duplicating it.
- Keep production providers, vendors, regions and deployment topology open unless a concrete implementation requirement forces a decision.
- Keep live public intake and production deployment gated by the requirements in Sprint 001.
- Record actual completed work and validation evidence; never infer completion from a plan.
