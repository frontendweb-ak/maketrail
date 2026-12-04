# Maketrail technology stack evaluation

**Status:** MVP application stack accepted under ADR-0001 and ADR-0008; production vendors remain open  
**Version:** 0.3  
**Last updated:** 2026-12-04  
**Scope:** Inquiry-first MVP only

## 1. Purpose

This document records the practical technology choices for the inquiry-first MVP. ADR-0001 selects the initial application stack; ADR-0008 resolves the application topology and defers additional deployables and speculative packages. This is not a production vendor commitment or approval to launch publicly.

The MVP includes public discovery, creator listing submission/review/publication, authenticated buyer inquiries, creator responses, restricted operations, and audit. Checkout, payments, orders, entitlements, managed downloads, payouts, service project management, native mobile, AI, microservices, Kubernetes and dedicated search infrastructure are outside this release.

## 2. Accepted MVP stack

| Layer | Technology | Decision / use |
|---|---|---|
| Application framework | Next.js App Router | One application and deployment for public, buyer, creator and operations surfaces |
| UI | React | Server Components by default; Client Components for browser interaction |
| Language | TypeScript | Application and domain code |
| Runtime | Node.js | Next.js server runtime |
| Styling | Existing repository styling; Tailwind CSS preferred for new UI where consistent | Do not replace working UI solely to standardize |
| Accessible primitives | Radix UI / shadcn/ui patterns where useful | Reuse accessible primitives; avoid a separate UI package for one consumer |
| Validation | Zod | Validate untrusted inputs at server boundaries |
| Database | PostgreSQL | Transactional source of truth |
| Data access/migrations | Prisma | Reviewed, forward-only migrations and generated client |
| Package management | pnpm | Single repository application; no workspace orchestration required yet |
| Tests | Vitest and existing test tooling | Unit/integration tests; add browser-level tests for critical journeys |
| CI | GitHub Actions | Frozen dependency install, PostgreSQL migration verification, typecheck, lint, tests and production build |

### Server and API approach

- Business logic lives in domain/application modules, not UI components or route handlers.
- Server-rendered pages call application query services directly; the server must not make HTTP requests to its own route handlers.
- Next.js route handlers are transport adapters for required HTTP clients, external callbacks and integrations.
- Every protected use case performs server-side authentication, resource-level authorization and field-level disclosure checks.
- There is no separately deployed NestJS/Express API in the MVP.

### Client data approach

- Prefer server-rendered reads and server-side application services.
- Use local React state for local interaction.
- Add TanStack Query only where a client interaction genuinely needs caching, background refetching or mutation lifecycle management.
- Do not add OpenAPI/Orval generation until a stable HTTP contract has a real independent consumer (for example, an approved mobile app or external integrator).

## 3. Repository topology

Keep the current single-app repository layout. Do not migrate to `apps/marketplace-web`, `apps/workspace-web`, `apps/operations-web`, `apps/api`, or `apps/mobile` for the MVP. Route groups/layouts separate experiences and access policies within the one Next.js application.

Do not introduce Turborepo or packages for API clients, types, validation, UI, or utilities speculatively. Extract a package only when at least two real consumers and a stable ownership contract exist.

## 4. Persistence

PostgreSQL is the transactional source of truth. Prisma is the selected schema and migration tool. Use relational constraints, unique indexes, transactions and explicit concurrency controls for business invariants. Keep the established PostgreSQL naming convention: plural snake_case tables, snake_case columns, snake_case enum type names, and UPPER_SNAKE_CASE enum values.

The database provider and region remain unselected. Before production, compare provider availability in the launch region, connection pooling, backup/PITR, restore procedures, security, support and total cost. A successful migration in CI is not a substitute for a tested production backup restore.

## 5. Authentication and authorization

The identity provider is not selected. Keep the provider-neutral verified-session/principal boundary. Prefer a managed identity provider after reviewing account lifecycle, MFA, recovery, session revocation, regional processing, pricing and export/deletion requirements. Do not build password hashing or account recovery from scratch.

Authentication is not authorization. Creator, reviewer, support and administrator capabilities must be explicitly granted. Enforce deny-by-default resource and field policies on the server; client route guards are only UX.

## 6. Hosting and production services — open decisions

| Capability | Current direction | Still to decide |
|---|---|---|
| Web hosting | Managed Next.js-compatible hosting preferred for low operational burden | Provider, region, runtime limits, preview/prod isolation, cost |
| PostgreSQL | Managed PostgreSQL | Provider, region, plan, pooling, backup/PITR and restore |
| Identity | Managed provider preferred | Provider, MFA/session configuration, data processing and cost |
| Email | One transactional provider behind an adapter | Provider, sender/domain setup, deliverability and cost |
| DNS/CDN/edge | Use only where it provides clear security/performance value | Provider configuration, cache policy, WAF/rate limits |
| Background work | Durable retryable mechanism only for required asynchronous work | Hosting fit and whether a worker is actually needed |
| Observability | Structured privacy-safe logs, error reporting, request correlation, uptime and security alerts | Provider, retention, alert ownership and cost |
| CI/CD | GitHub Actions | Protected environments, deployment approval and rollback procedure |

No vendor is selected by this document. Production deployment requires an explicit environment, secret, backup, restore, monitoring, incident and rollback plan.

## 7. Explicitly deferred

- Expo/React Native mobile application.
- Separate API application or API deployment.
- Multi-app pnpm workspace and Turborepo.
- OpenAPI/Orval generated clients for internal application calls.
- Mandatory TanStack Query for all data fetching.
- Shared web/mobile UI packages and speculative shared packages.
- Microservices, Kubernetes, Redis, event streaming, dedicated search and artifact hosting.

These are not rejected forever. Revisit only when a concrete product, security, scaling or operational requirement justifies them.

## 8. Production quality gates

Before live public inquiry intake, verify:
- Identity provider, secure session/cookie behavior, MFA for privileged accounts and revocation.
- Resource-level and field-level authorization, including cross-user, cross-creator and operations conflict tests.
- Input validation, output privacy, rate limits, abuse controls and secure headers.
- Transactional audit for sensitive state changes.
- Notification retries are idempotent and do not roll back committed business records.
- Database migrations are reviewed; backup and restore are tested; recovery ownership and objectives are documented.
- Structured logs and error monitoring do not expose secrets or private inquiry content.
- Unit, integration, authorization and end-to-end tests cover critical workflows.
- Dependency/secret controls, least privilege, incident response, support ownership and legal/privacy/rights review are in place.

## Related decisions

- [ADR-0001 — Initial modular-monolith architecture](../decisions/0001-modular-monolith-evaluation.md)
- [ADR-0008 — MVP application topology](../decisions/0008-mvp-application-topology.md)
- [Architecture readiness assessment](readiness-assessment.md)
- [Security baseline](security.md)
