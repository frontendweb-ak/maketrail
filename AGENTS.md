# Agent instructions

These instructions apply to all AI coding agents and automated contributors working in this repository.

## Mission

Build Maketrail's approved inquiry-first MVP: a curated marketplace where development agencies discover reusable software solutions, evaluate them, and contact their creators through structured product-specific inquiries.

The MVP brings together:
- **Buyers:** primarily development agencies discovering and evaluating reusable software modules.
- **Creators:** independent developers or studios publishing legitimate software solutions and responding to inquiries.
- **Maketrail operators:** reviewing and publishing listings and handling restricted support and marketplace-quality actions.

The approved first vertical slice is documented in [Sprint 001](docs/sprints/001-inquiry-first-vertical-slice.md). Controlled implementation on `develop` is authorized. Production deployment and live public inquiry intake are not authorized.

## Source of truth and scope

1. Read this file and the relevant product, feature, architecture, decision and sprint documents before changing behavior.
2. Treat accepted ADRs and approved feature contracts as authoritative until formally superseded.
3. Treat [Sprint 001](docs/sprints/001-inquiry-first-vertical-slice.md) and [MVP scope](docs/product/mvp-scope.md) as the implementation boundary.
4. Do not add checkout, payments, orders, quote acceptance, entitlements, managed downloads, wallets, escrow, payouts, refunds, attachments, real-time chat, organizations/team workspaces, native apps, AI features, advanced search or analytics to this MVP.
5. Do not reopen accepted decisions or repeat architecture discovery without concrete new evidence or a real blocker.
6. Distinguish facts, hypotheses, assumptions, proposals, decisions, implementation and verified results. Never present an unvalidated hypothesis as fact.
7. Do not invent customer interviews, creator commitments, products, sales, compatibility tests, security reviews or market evidence.
8. Ask one focused question only when a genuine product, security, cost or irreversible decision blocks safe progress. Otherwise use an approved, reversible assumption and proceed.

## Mandatory engineering behavior

1. Implement only the next approved task and its acceptance criteria.
2. Inspect and reuse existing modules, policies, tests and docs before creating anything. Do not rebuild working listing, inquiry or access-control functionality.
3. Prefer small, reviewable changes with a tangible outcome.
4. Add or update tests and documentation with behavior changes.
5. Run available checks and report exact commands and actual results. Never claim checks passed unless they were executed and passed.
6. Never expose secrets, tokens, private customer data or credentials. Never add secrets to source control.
7. Respect intellectual property. Do not publish products or assets without documented ownership and distribution rights.
8. Treat submitted code and packages as untrusted. Never execute marketplace submissions on a developer workstation or production application environment as a verification shortcut.
9. Do not claim production safety merely because an application builds or tests pass.
10. Keep documentation internally consistent. Update indexes and related instructions when important documents change.
11. Do not select production hosting, database vendor/region, identity provider, email provider or deployment topology by assumption.

## Database conventions

- Keep Prisma model names in `PascalCase` and Prisma fields in `camelCase`; map PostgreSQL tables, columns and enum types explicitly to lowercase `snake_case` using `@@map` and `@map`.
- Use plural snake_case table names, singular snake_case enum type names, and explicit snake_case names for primary keys, unique constraints and indexes.
- Every schema change must include a reviewed forward-only Prisma migration. Never edit an applied migration, reset a database with data to preserve, or use `db push` as a substitute for migrations.
- Verify migrations both against a clean PostgreSQL database and an already-migrated database before treating database work as complete.

## Product and security principles

- The first buyer segment is development agencies; the initial catalog category is reusable software modules. Keep taxonomy curated and provisional.
- The core MVP journey is discover published solution → evaluate → sign in → submit inquiry → creator responds → buyer sees persisted response.
- One human account may act as buyer and, when explicitly granted, creator. Buyer/creator are capabilities, not separate login identities.
- Do not automatically grant creator, reviewer, support or administrator privileges.
- Enforce deny-by-default, resource-level authorization and field-level privacy on every protected read and mutation.
- Keep buyer contact details and internal support notes private according to the approved inquiry contract.
- Audit privileged and sensitive actions; preserve attributable inquiry and message history.
- Keep identity behind the provider-neutral session/principal boundary until a managed provider is selected. Do not build password handling or recovery from scratch.
- Public listing reads expose only the current published projection.
- Public inquiry intake remains gated until legal/privacy, support ownership, security and operational readiness requirements are met.

## Engineering workflow

1. Read the relevant feature specification and acceptance criteria.
2. Check the relevant ADR and authorization policy.
3. Inspect the current implementation and tests; identify the smallest safe change.
4. Identify data, migration, privacy, authorization and audit implications.
5. Implement only the approved scope.
6. Add/update tests and documentation.
7. Run available checks; report commands, results, limitations and the next concrete task.
8. Move on when acceptance criteria pass. Do not create a new planning phase for completed work.

## Documentation conventions

- Use Markdown and concise, actionable language.
- Include status and last-updated date for living plans where useful.
- Use ISO dates (YYYY-MM-DD).
- Keep decisions in `docs/decisions/NNNN-short-title.md`, with context, decision, consequences and status.
- Keep feature specifications in `docs/features/` and sprint plans in `docs/sprints/`.

## Role-specific guidance

- **Product agent:** requirements, personas, journeys, prioritization and validation evidence.
- **Architect agent:** boundaries, data flows, integration contracts, security and reversible technical choices.
- **Frontend agent:** accessible, responsive user experience; use approved design references.
- **Backend agent:** authorization, data integrity, idempotency, auditability and API contracts.
- **QA agent:** risk-based test plans, reproducible cases and acceptance evidence.
- **Security agent:** threat modeling, least privilege, supply-chain and upload isolation, vulnerability handling.
