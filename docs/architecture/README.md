# Architecture documentation

**Status:** Proposed architecture baseline — not approved for implementation  
**Last updated:** 2026-12-02

## Purpose

This directory captures system boundaries, major data flows, security requirements, and technical options for Maketrail. It is intended to support validation and future engineering decisions, not to authorize infrastructure procurement or implementation.

## Readiness

- [Architecture readiness assessment](readiness-assessment.md) — current readiness, required decisions, exit criteria, and work order. This is an index/control document; detailed requirements remain in their source documents.
- [Cross-feature contract review](feature-contract-review.md) — reconciles identity, catalog, creator publishing, inquiry, permissions, lifecycle conflicts, and architecture discovery constraints; D-01–D-14 product policies approved, implementation-readiness controls remain.
- [Workflow consistency review](workflow-consistency-review.md) — pressure-tests inquiry-first workflows against concurrency, retries, revocation, partial failures, and stale projections; proposed controls pending approval.

## Documents

- [Architecture strategy](architecture-strategy.md) — recommended product and technical architecture, trade-offs, and deferred decisions.
- [Technology stack evaluation](technology-stack-evaluation.md) — compares MVP application, database, authentication, hosting and supporting-service options; recommendations pending owner approval, no vendor selected.
- [Conceptual domain model](domain-model.md) — business concepts, relationships, ownership classes, and lifecycle invariants.
- [MVP logical architecture and module boundaries](mvp-logical-architecture.md) — current inquiry-first MVP module ownership, request flows, consistency rules and explicit exclusions; proposed, not implementation-approved.\n- [System design](system-design.md) — broader future-state reference; commerce and delivery capabilities are deferred from the MVP.
- [Organization and resource-access model](tenancy-model.md) — optional organization model; Maketrail is not assumed to be tenant-first.
- [Security baseline](security.md) — minimum security and operational controls to design for.
- [Threat model](threat-model.md) — initial STRIDE-informed threats, abuse cases, trust boundaries, and launch-blocking questions.
- [Risk register](risk-register.md) — provisional market, business, security, legal, and operational risks.
- [Support operating model](../operations/support-operating-model.md) — proposed queue, case handling, escalation and takedown procedure; not staffed or approved for live intake.

## Decision policy

- Formal decisions live in [the decision log](../decisions/README.md).
- A proposal is not an accepted decision.
- Select technologies only when a validated product requirement, operational constraint, and cost/risk comparison support the choice.
- Keep early architecture reversible. Avoid distributed infrastructure and premature scale optimization.
- Payment, payout, tax, privacy, and marketplace legal roles require provider and professional review before launch.
- Risk ratings are provisional until supported by real validation, provider review, or technical evidence.

## Current status

D-01–D-15 product policy and inquiry-first MVP scope are approved. Detailed workflow contracts, authorization, selected screen specifications and technical decisions remain open. Pre-MVP market research is optional under decision 0007. The support operating model is a proposal only; no named owner/backup or demonstrated coverage is recorded. No production stack, cloud provider, database, payment provider, or deployment topology has been approved.
