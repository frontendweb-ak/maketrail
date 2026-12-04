# Architecture documentation

**Status:** MVP application topology accepted under ADR-0001 and ADR-0008; production vendors and launch controls remain open  
**Last updated:** 2026-12-04

## Purpose

This directory captures Maketrail's system boundaries, major data flows, security requirements, technical decisions, and launch-readiness controls. ADR-0001 and ADR-0008 authorize controlled implementation of the inquiry-first MVP. They do not authorize production deployment or live public inquiry intake.

## Decisions and readiness

- [Decision log](../decisions/README.md) — accepted product and architecture decisions.
- [ADR-0001](../decisions/0001-modular-monolith-evaluation.md) — initial modular-monolith stack and implementation baseline.
- [ADR-0008](../decisions/0008-mvp-application-topology.md) — one Next.js application deployable; separate API, mobile app, multi-app monorepo, generated API clients and speculative packages deferred.
- [Architecture readiness assessment](readiness-assessment.md) — remaining decisions, launch gates, exit criteria and work order.
- [Cross-feature contract review](feature-contract-review.md) — identity, catalog, creator publishing, inquiry, permissions and lifecycle reconciliation.
- [Workflow consistency review](workflow-consistency-review.md) — concurrency, retries, revocation, partial failures and stale projections.

## Documents

- [Architecture strategy](architecture-strategy.md) — product and technical architecture rationale.
- [Technology stack evaluation](technology-stack-evaluation.md) — selected MVP stack, alternatives and open production vendor choices.
- [Conceptual domain model](domain-model.md) — business concepts, relationships, ownership and lifecycle invariants.
- [MVP logical architecture and module boundaries](mvp-logical-architecture.md) — inquiry-first module ownership, request flows and consistency rules.
- [System design](system-design.md) — broader future-state reference; commerce and delivery remain deferred.
- [Organization and resource-access model](tenancy-model.md) — optional organization model; Maketrail is not assumed to be tenant-first.
- [Security baseline](security.md) — minimum security and operational controls.
- [Threat model](threat-model.md) — threats, abuse cases and trust boundaries.
- [Risk register](risk-register.md) — provisional product, security, legal and operational risks.
- [Support operating model](../operations/support-operating-model.md) — proposed support and escalation procedures; not yet staffed or approved for live intake.

## Decision policy

- Accepted decisions live in the decision log.
- A proposal is not an accepted decision.
- Add technology only for a validated requirement or a concrete security/operational need.
- Keep domain boundaries explicit; do not confuse a module with a deployable service.
- Production providers and regions require a documented comparison and owner approval.
- Payment, privacy, legal and marketplace trust obligations require appropriate professional/provider review before launch.

## Current status

The inquiry-first product scope and MVP application topology are accepted. The implementation baseline is one Next.js App Router application, React, TypeScript, PostgreSQL and Prisma, structured as a modular monolith. Native mobile, separate API deployment, Turborepo, multiple web applications, OpenAPI/Orval generation and speculative shared packages are deferred until real consumers or requirements justify them.

Authentication provider, hosting provider, database provider/region, email provider, backup/recovery objectives, support ownership and jurisdiction-specific privacy/legal controls remain open. Live public inquiry intake and production deployment remain gated.
