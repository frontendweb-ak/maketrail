# Architecture and product decision log

Record meaningful product, business, security, and technical decisions here.

Use one file per decision: `NNNN-short-title.md`.

Each record should include:
- Status: proposed, accepted, superseded, or rejected.
- Date.
- Context and evidence.
- Decision.
- Alternatives considered.
- Consequences and revisit triggers.

Do not retroactively present proposals as accepted decisions.

## Records

| Record | Subject | Status |
|---|---|---|
| [0001 — Initial modular-monolith architecture](0001-modular-monolith-evaluation.md) | Initial inquiry-first implementation architecture and stack | Accepted 2026-12-02; production vendors remain open |
| [0002 — Listing publication and inquiry workflow](0002-listing-publication-and-inquiry-workflow.md) | D-01 approval/publication, D-02 inquiry states, D-03 creator decline | Accepted — D-01, D-02 and D-03 approved 2026-12-01 |
| [0003 — Trust operations and access control](0003-trust-operations-and-access-control.md) | D-04 suspension, D-05 creator capability, D-06 historical inquiry access, D-07 staff role conflicts | Accepted — D-04–D-07 approved by product owner 2026-12-01; control-owner follow-through remains |
| [0004 — MVP launch and operating policy](0004-mvp-launch-and-operating-policy.md) | D-08 notifications, D-09 retention, D-10 creator profile, D-11 initial category, D-12 license terms, D-13 jurisdiction, D-14 support ownership | Accepted — D-08–D-14 approved by product owner 2026-12-01; control-owner follow-through remains | [0005 — Inquiry-first MVP product scope](0005-inquiry-first-mvp-scope.md) | Bounded first-release product scope and explicit exclusions | Accepted — product scope approved 2026-12-01; architecture and implementation not approved |
| [0006 — Inquiry contract defaults](0006-inquiry-contract-defaults.md) | Creator-facing buyer identity, Close/Withdraw distinction, and optional inquiry fields | Accepted — all three defaults approved 2026-12-01 |\n| [0007 — Pre-MVP validation is optional](0007-pre-mvp-validation-is-optional.md) | Research activities are optional, not pre-build gates; retain actual launch safety controls | Accepted — product owner direction recorded 2026-12-02 |

## Current status

ADR-0001 accepts the initial modular-monolith implementation baseline: Next.js/React/TypeScript, PostgreSQL and Prisma for the inquiry-first MVP. Production hosting, database provider/region, authentication provider, email provider and deployment topology remain open. Product policy decisions D-01–D-14, inquiry-first scope (0005), inquiry defaults (0006) and optional pre-MVP validation (0007) remain accepted. Controlled first-slice implementation is authorized by the product owner; live public inquiry intake is not authorized.
