# Architecture and product decision log

Record meaningful product, business, security, and technical decisions here.

Use one file per decision: `NNNN-short-title.md`.

Each record should include status, date, decision owner, context/evidence, decision, alternatives, consequences, and revisit triggers. Do not retroactively present proposals as accepted decisions.

## Records

| Record | Subject | Status |
|---|---|---|
| [0001 — Initial modular-monolith architecture](0001-modular-monolith-evaluation.md) | Initial inquiry-first implementation architecture and stack | Accepted 2026-12-02 |
| [0002 — Listing publication and inquiry workflow](0002-listing-publication-and-inquiry-workflow.md) | Listing approval/publication, inquiry states and creator decline | Accepted 2026-12-01 |
| [0003 — Trust operations and access control](0003-trust-operations-and-access-control.md) | Suspension, creator capability, historical inquiry access and staff role conflicts | Accepted 2026-12-01 |
| [0004 — MVP launch and operating policy](0004-mvp-launch-and-operating-policy.md) | Notifications, retention, creator profile, initial category, license terms, jurisdiction and support ownership | Accepted 2026-12-01 |
| [0005 — Inquiry-first MVP product scope](0005-inquiry-first-mvp-scope.md) | Bounded first-release product scope and explicit exclusions | Accepted 2026-12-01 |
| [0006 — Inquiry contract defaults](0006-inquiry-contract-defaults.md) | Buyer identity display, Close/Withdraw distinction and optional inquiry fields | Accepted 2026-12-01 |
| [0007 — Pre-MVP validation is optional](0007-pre-mvp-validation-is-optional.md) | Research is optional; launch safety controls remain mandatory | Accepted 2026-12-02 |
| [0008 — MVP application topology](0008-mvp-application-topology.md) | One Next.js modular monolith; defer multi-app monorepo, separate API and native mobile | Accepted 2026-12-04 |

## Current status

ADR-0001 establishes the initial Next.js/React/TypeScript, PostgreSQL and Prisma modular-monolith baseline. ADR-0008 clarifies the MVP application topology and explicitly defers speculative deployables and packages. Product decisions 0002–0007 remain in force. Production hosting, database provider/region, authentication provider, email provider, and production deployment topology remain open. Controlled implementation is authorized; production deployment and live public inquiry intake remain gated.
