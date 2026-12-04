# ADR-0008: Keep the inquiry-first MVP as one Next.js modular monolith

- **Status:** Accepted — MVP architecture direction
- **Date:** 2026-12-04
- **Decision owner:** Maketrail product owner
- **Supersedes:** Any earlier planning proposal that requires a multi-application monorepo, separately deployed API, or native mobile application for the inquiry-first MVP
- **Builds on:** ADR-0001, ADR-0005

## Context

Maketrail's first release is the bounded inquiry-first marketplace: public discovery of reviewed listings, creator listing submission and publication, authenticated buyer inquiries, creator responses, and restricted operations.

The repository already contains a working Next.js/React/TypeScript application, PostgreSQL/Prisma schema and migrations, domain modules, automated tests, and CI. ADR-0001 accepts this as the controlled first-slice baseline.

Earlier architecture discussions explored pnpm Workspaces/Turborepo, separate marketplace/workspace/operations web applications, an Expo mobile application, a separately deployed API, OpenAPI/Orval clients, TanStack Query, and shared web/mobile packages. These are possible future structures, but the approved MVP excludes native mobile and does not demonstrate a need for multiple deployables or independently released clients. Introducing them now would expand the build, test, release, and operational surface without improving the first-release outcome.

The architecture must remain production-conscious: clear domain ownership, server-side authorization, transactional integrity, auditable sensitive actions, safe migrations, testability, observability, and recoverability are mandatory. Simplicity must not mean an unstructured application or weakened security.

## Decision

### 1. Application topology

Use **one Next.js App Router application** as the sole application deployable for the inquiry-first MVP.

- Public marketplace, authenticated buyer/creator workspace, and restricted operations UI are route groups/layouts within the same application.
- They share the runtime and foundational UI infrastructure but have distinct navigation, layouts, and access policies.
- Operations routes must be protected by server-side authorization on every operation; hiding links or guarding layouts is not a security boundary.
- Keep the current repository layout. Do not create `apps/marketplace-web`, `apps/workspace-web`, `apps/operations-web`, or `apps/mobile` for this MVP.

### 2. Backend and API boundary

Use the Next.js server runtime with explicit application services and route handlers where an HTTP endpoint is required.

- Route handlers are transport adapters: parse and validate input, resolve the verified principal, invoke an application use case, and map the response.
- Business rules and authorization decisions belong in application/domain modules, not React components or route handlers.
- Server-rendered pages/components call application query services on the server; do not make the server call its own HTTP endpoints.
- Use route handlers for required external/client HTTP contracts, callbacks, and integrations.
- Do not create a separately deployed NestJS/Express API or a generic BFF layer. The Next.js server application is the BFF and application runtime for this MVP.
- Do not claim a stable public third-party API exists. If an external API or independently deployed client becomes an approved requirement, define and version its contract before implementation.

### 3. Data and persistence

Retain **PostgreSQL + Prisma** as the transactional source of truth.

- Prisma schema and reviewed, forward-only migrations are authoritative for application persistence.
- Use database constraints and transactions for integrity and state transitions.
- Preserve the established PostgreSQL snake_case naming convention.
- Keep one primary transactional database for the MVP; provider and region remain subject to production readiness review.

### 4. Frontend and UI

- **Next.js App Router, React, TypeScript** for the web application.
- Use the repository's established styling/component approach; Tailwind CSS with accessible Radix-based primitives (including shadcn/ui patterns where useful) is the preferred UI direction, not a reason to replace working components.
- Keep shared design tokens canonical. Do not create a separate web-ui package until a second real consumer exists.
- Prefer React Server Components for read-oriented server-rendered pages. Use Client Components only for browser interaction that requires them.
- Use Zod at untrusted input boundaries and keep validation rules reusable where they genuinely have multiple consumers.
- Use TanStack Query only for client-side interactive server state that needs caching, refetching, or mutation lifecycle management. It is not mandatory for server-rendered reads.
- Do not add Orval/OpenAPI generation until a stable HTTP API contract is required by a separate client or external consumer.

### 5. Repository and package topology

Keep a **single pnpm-managed application repository** for the MVP. Do not introduce Turborepo or a workspace package structure solely in anticipation of future applications.

Extract a package only when there are at least two real consumers, a stable contract, and a clear ownership boundary. Avoid speculative packages for types, utilities, validation, API clients, or UI.

### 6. Mobile

Native mobile is outside the approved MVP. Do not build or maintain an Expo application as part of the first release.

If mobile becomes a validated and separately approved product requirement, expose a versioned API contract and add an Expo/React Native client as a later delivery phase. Do not make today's web application depend on mobile-specific abstractions.

### 7. Module boundaries

Retain explicit business modules for identity/access, creator profile/capability, catalog/listing, review/trust, inquiry/communication, operations/support, audit, and notifications.

- Each module owns its business rules and authoritative writes.
- Cross-module operations use explicit application interfaces/use cases.
- No arbitrary cross-module table writes.
- External providers remain behind narrow adapters.
- Keep one deployable and one transactional database until evidence triggers extraction.

### 8. Production-quality requirements

The single-deployable choice does not relax production controls. Before public launch, the implementation must have:

- Verified identity integration and secure session lifecycle; no custom password/recovery implementation.
- Deny-by-default, resource-level and field-level authorization, including operations conflict checks.
- CSRF/session/cookie protections appropriate to the selected authentication mechanism; secure headers and transport security.
- Input validation, output privacy, rate limits and abuse controls on sensitive endpoints.
- Transactional audit records for sensitive actions and state transitions.
- Idempotent notification delivery that cannot roll back committed business actions.
- Migration review, backup and restore verification, and a documented recovery procedure.
- Structured, privacy-safe logs, error monitoring, health checks, and actionable operational alerts.
- Automated unit, integration, authorization, and end-to-end tests for critical journeys.
- Dependency and secret management, least-privilege production credentials, and an incident response owner.
- Launch-jurisdiction privacy, terms, rights, and support controls reviewed before live public intake.

## Alternatives considered

### Multi-application monorepo with Turborepo and shared packages

Rejected for the MVP. It adds workspace configuration, package boundaries, build orchestration, cross-app testing, and release coordination before there are multiple real deployables. Revisit when a second application is approved and actively being built.

### Separate API service (NestJS or Express)

Rejected for the MVP. The current inquiry-first workflow does not require independent API deployment or scaling. The application-service boundary preserves a clean extraction path without introducing a second runtime now.

### Expo/React Native mobile client

Deferred because native mobile is explicitly excluded from the MVP. A responsive web experience is sufficient for the first release.

### OpenAPI + Orval for all internal calls

Deferred. Generated clients are valuable when independent clients consume a stable HTTP contract. They add little value when server-rendered pages call application services directly. Introduce them when the API boundary has a real consumer.

### Microservices, Kubernetes, dedicated search, Redis, and event streaming

Not selected. No measured MVP requirement justifies their operational cost.

## Consequences

- The team can finish one coherent product with one build and deployment pipeline.
- Domain boundaries remain explicit and testable without being confused with deployable boundaries.
- Web pages can use server-side application services directly, avoiding self-HTTP calls and unnecessary client fetching.
- Future mobile or external clients will require an intentional API-contract milestone.
- The repository does not need a monorepo migration before MVP delivery.
- Hosting, database vendor/region, identity provider, email provider, and production topology remain separate decisions and must be selected through launch-readiness evidence.

## Revisit triggers

Revisit only when a concrete requirement demonstrates one of the following:
- A separately deployed API is needed by an independently released client or external integrator.
- A second application is actively approved and being delivered.
- A workload needs independent scaling, runtime, security isolation, or release cadence.
- Measured product behavior justifies a dedicated cache, queue, search service, or worker.

Do not reopen this decision for hypothetical scale or technology preference alone.
