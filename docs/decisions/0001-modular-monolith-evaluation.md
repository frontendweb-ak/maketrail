# ADR-0001: Initial modular-monolith architecture for the inquiry-first MVP

- **Status:** Accepted — initial implementation baseline approved by the product owner
- **Date:** 2026-12-02
- **Decision owner:** Maketrail product owner

## Context

Maketrail's inquiry-first MVP scope is approved. The first buyer segment is agencies and the initial catalog category is reusable software modules. The first implementation must support public product discovery, creator listing/review/publication, authenticated buyer inquiries, creator responses, and restricted operations. Checkout, payment collection, orders, entitlements, managed downloads, and service project management are excluded.

The first slice needs distinct logical capabilities for identity/access, catalog, creator publishing, listing review, inquiry, operations/audit, and notifications. Those logical boundaries do not require separate deployable services.

The project needs an architecture that supports clear ownership and security boundaries without introducing operational complexity before it is justified.

## Decision

Adopt a modular monolith as the initial implementation architecture:
- One primary application deployment initially, if validated requirements permit.
- Explicit domain modules with clear ownership of business rules and data access.
- Well-defined interfaces for payment providers, storage, email, and other external systems.
- Separate client experiences where user and security needs justify them, without assuming separate backend services.
- A documented path to extract a module into a service only when there is a measurable reason.

Use Next.js App Router with React and TypeScript as the single web/application runtime, PostgreSQL as the transactional database family, and Prisma as the data-access/migration layer. Keep domain/application services independent of route handlers and vendor SDKs. Use server-side resource authorization and explicit capability checks. This decision authorizes the controlled first-slice implementation on `develop`; it does not select production hosting, database vendor/region, authentication provider, email provider, or production deployment topology. Authentication must be integrated through a provider-neutral adapter; do not build password or recovery flows from scratch.

## Alternatives considered

### Microservices from the beginning

Potential benefits:
- Independent deployment and scaling.
- Stronger process-level isolation for selected workloads.

Costs and risks:
- Distributed transactions and eventual consistency.
- More deployment, observability, networking, and on-call complexity.
- Larger operational burden before product-market evidence exists.

### Unstructured single application

Potential benefits:
- Low initial setup overhead.

Costs and risks:
- Domain rules and permissions can become coupled.
- Sensitive payment, admin, and delivery logic may be harder to isolate and audit.
- Later change becomes riskier without explicit module boundaries.

### Separate services only for high-risk workloads

Potential benefits:
- Upload scanning or isolated analysis can be separated where a specific threat model requires it.
- External integrations can be isolated behind narrow interfaces.

Costs and risks:
- More infrastructure and integration complexity.
- Requires evidence that process or environment isolation materially reduces risk.

## Scope and constraints

- One Next.js application for public, buyer, creator, and restricted operations surfaces.
- Explicit modules and application-service boundaries; no microservices.
- PostgreSQL is the source of truth; Prisma migrations and database constraints enforce integrity.
- The authentication provider and session mechanism remain open. Implement only the provider-neutral principal/session boundary until the provider is selected.
- Hosting, database vendor/region, email provider, and production deployment remain open and are not needed for local implementation.
- No checkout, payments, orders, entitlements, product artifact hosting, or native mobile clients.

## Consequences

- Domain boundaries and authorization rules should be explicit from the beginning.
- Modules should not mutate each other's data directly.
- External provider integrations should have clear contracts and idempotent handling.
- Extraction into a separate service remains possible but is not a goal by itself.

## Revisit triggers

Revisit if a module needs independent scaling, a distinct security boundary, separate release cadence, specialized runtime, or independently owned operational lifecycle.

## Related documents

- [System design](../architecture/system-design.md)
- [Security baseline](../architecture/security.md)
- [Transaction lifecycle](../product/transaction-lifecycle.md)
- [Technology stack evaluation](../architecture/technology-stack-evaluation.md)

This ADR is deliberately limited to the initial inquiry-first MVP. Revisit only if a concrete requirement demonstrates a need for a separate deployable, a different database family, or a different application runtime.
