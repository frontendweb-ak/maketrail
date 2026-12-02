# Maketrail technology stack evaluation

**Status:** Approved implementation baseline — initial application stack only; production vendors remain open  
**Version:** 0.2  
**Last updated:** 2026-12-02  
**Scope:** Inquiry-first MVP only

## 1. Purpose

Compare a small set of viable technologies for the first Maketrail release. This document records the accepted initial implementation stack under [ADR-0001](../decisions/0001-modular-monolith-evaluation.md). It authorizes local/controlled first-slice implementation only; it is not a vendor commitment, procurement approval, production deployment approval, or blanket architecture freeze.

The approved product boundary is the inquiry-first MVP. Checkout, orders, payments, wallets, escrow, payouts, artifact hosting, native mobile apps, AI, microservices, Kubernetes, and dedicated search infrastructure are excluded unless separately approved through scope change.

## 2. Evaluation constraints

The stack must support:

- Public, indexable marketplace pages and product detail pages.
- Authenticated buyer inquiries and private buyer/creator workspaces.
- Creator listing drafts, revisioned submissions, review and publication.
- Restricted operations workflows and attributable audit records.
- Server-side resource and field authorization; deny by default.
- A modular monolith with clear domain boundaries and one deployable application where practical.
- Relational integrity, transactional state transitions, safe retries and background email/notification work.
- Low operational burden for a small team and a reversible path to scale.

Known implementation familiarity available to the project owner includes React/Next.js, Node.js/TypeScript, Prisma, PostgreSQL, AWS and Cloudflare. This is a useful delivery advantage, not proof that every listed technology is the best technical choice. Team capacity, budget ceiling, launch jurisdiction and operating ownership still need confirmation.

## 3. Recommended decision principles

1. Prefer the smallest number of deployables that satisfy the product and security boundaries.
2. Prefer technologies the delivery team can operate and debug confidently.
3. Keep domain rules independent of framework-specific request handlers and vendor SDKs.
4. Use a relational database as the transactional source of truth.
5. Use managed services where they reduce operational risk without creating unacceptable cost or lock-in.
6. Do not add infrastructure for hypothetical scale.
7. Treat authentication, authorization, audit, backups, observability and recovery as product requirements—not optional later polish.

## 4. Frontend and application framework

| Option | Strengths | Costs / risks | Fit |
|---|---|---|---|
| **Next.js (React + TypeScript)** | Server rendering and static generation for public SEO pages; one React framework for public, buyer, creator and operations surfaces; mature routing and ecosystem; aligns with existing familiarity | Framework-specific server/client boundaries need discipline; hosting/runtime behavior must be understood; avoid putting all domain logic directly in route handlers | **Selected for the first slice** |
| React + Vite SPA | Simple client application and flexible deployment; familiar React model | Public marketplace SEO and server-rendered product pages require extra infrastructure or a separate rendering solution; usually creates more pieces for this use case | Not preferred for the public marketplace |
| Separate frontend applications | Strong deployment/team isolation where genuinely needed | Duplicated foundations, auth integration, routing and release operations; unjustified for the first release | Defer |

**Decision:** Use one Next.js application with TypeScript for the public marketplace, buyer workspace, creator workspace and restricted operations interface. Use shared foundations with separate route groups/layouts and strict server-side authorization. Do not split admin into another deployment for MVP unless a concrete security or operational constraint requires it.

## 5. Backend architecture and API

| Option | Strengths | Costs / risks | Fit |
|---|---|---|---|
| **Next.js server runtime + route handlers / server-side application services** | One deployable; fewer network boundaries; TypeScript end-to-end; suitable for inquiry-first workflows and a small team | Requires strict separation between UI, transport and domain services; background jobs and long-running tasks may need a separate worker/runtime | **Preferred starting candidate** |
| NestJS API + Next.js frontend | Explicit module/DI conventions, clear API boundary, independent scaling/deployment | Two deployables and more operational configuration; can encourage framework ceremony before complexity requires it | Viable alternative if independent API/mobile clients or team separation becomes an immediate requirement |
| Express API + Next.js frontend | Lightweight and flexible; familiar Node ecosystem | Still a second deployable; conventions and module discipline must be supplied by the project | Viable but no clear advantage over one deployable today |

**Decision:** Start with a modular application layer inside the Next.js server runtime. Organize business capabilities as explicit modules (identity/access, creator, catalog, listing review, inquiry, operations/audit, notifications). Route handlers should validate transport input, authenticate, call application services and map results; they must not contain the core business rules.

Keep an API boundary in the application services so a separately deployed API can be introduced later without rewriting domain behavior. Do not create microservices.

**Important condition:** If the first release requires public third-party APIs, native clients, independent backend deployment, or sustained background processing beyond the chosen host's limits, revisit a dedicated Node API/worker before freeze.

## 6. Transactional database and data access

### Database

| Option | Strengths | Costs / risks | Fit |
|---|---|---|---|
| **Managed PostgreSQL** | Relational constraints and transactions suit users, creator profiles, listings, revisions, inquiries, messages, assignments and audit; portable SQL ecosystem | Provider-specific networking, backup, connection and regional details still need evaluation | **Preferred database family** |
| MySQL | Mature relational alternative | No compelling product or team advantage identified over PostgreSQL for this project | Not preferred |
| Document database | Flexible documents and horizontal patterns | Core workflows have relationships, unique constraints and transactional state transitions; denormalized authorization-sensitive data increases risk | Not preferred |

**Decision:** PostgreSQL is the transactional source of truth for the first slice. Final provider and region remain unselected.

### Provider shortlist

- **Neon:** managed/serverless PostgreSQL candidate; attractive for low-operations development and preview environments. Validate production connection behavior, pooling, backup/restore, regional availability, support and total cost before selection.
- **AWS RDS for PostgreSQL:** managed relational database integrated with AWS networking and operational controls. Validate baseline cost, backup/recovery, availability configuration and operational burden.
- **Aurora PostgreSQL:** defer unless measured workload or availability needs justify its additional complexity and cost.

Do not select a database based on a free tier alone. Require a documented backup and restore test before public launch.

### ORM / query layer

| Option | Strengths | Costs / risks | Fit |
|---|---|---|---|
| **Prisma** | Strong TypeScript developer experience, schema/migration workflow, familiar to project owner | Generated-client and migration workflow must be governed; complex SQL may require explicit queries | **Preferred candidate** |
| Drizzle | SQL-oriented and lightweight; closer control over queries | Different migration/type workflow and less direct continuity with existing owner experience | Viable alternative |
| SQL/query builder only | Maximum SQL transparency | More manual mapping and consistency work | Use selectively for specialized queries, not as default |

**Decision:** Use Prisma with PostgreSQL. Schema migrations must be reviewed, applied through controlled steps, and tested against production-like PostgreSQL. Use database constraints for invariants; do not rely on ORM validation alone. Raw SQL is acceptable for measured query needs.

## 7. Authentication and authorization

Authentication provider is **not selected**.

Candidate approaches:
- Managed identity provider: reduces password/session security implementation burden, but introduces vendor pricing, configuration, user lifecycle and integration constraints.
- Framework/library-managed authentication with a trusted identity adapter: more control, but increases responsibility for credential storage, recovery, session security, abuse protection and security maintenance.

**Recommendation:** Prefer a managed authentication provider for the MVP if it supports the required account lifecycle, secure sessions, email verification/recovery, appropriate regional/legal processing, and predictable cost. Compare providers only after launch jurisdiction and data-processing requirements are known. Do not build password cryptography or recovery flows from scratch.

Regardless of provider:
- Authentication does not grant creator, reviewer, support or administrator capability.
- Application authorization remains server-side and resource-based.
- Sensitive actions require explicit capability checks, current resource relationship checks and audit.
- Provider role claims or client state are not the sole authorization source.
- Define session revocation, account suspension and privileged-account protection before implementation.

## 8. Hosting, edge, and deployment

| Option | Strengths | Costs / risks | Fit |
|---|---|---|---|
| Managed Next.js hosting | Fastest route to deploy previews and production web application; low platform operations | Runtime limits, vendor-specific behavior, data-region placement, bandwidth/build costs and background-job constraints need validation | **Preferred deployment category for evaluation** |
| AWS App Runner / ECS | Control over Node runtime and network; fits AWS-managed database and worker patterns | More infrastructure configuration, networking, deployment and observability ownership | Viable if AWS control or runtime requirements justify it |
| AWS Lambda-based deployment | Scales request execution and integrates with AWS services | Cold starts/runtime constraints, connection management, packaging and framework adapter complexity | Do not choose by default |
| Self-managed VM/container host | Control and potentially predictable base cost | Patching, availability, backups, security hardening, deployment and incident burden | Not recommended for first production release |

**Recommendation:** Evaluate a managed Next.js hosting platform first, and compare it with AWS App Runner/ECS using actual region, traffic assumptions and budget. Do not choose Lambda, Kubernetes or self-managed servers without a specific requirement.

Cloudflare may be used for DNS and carefully configured edge protection/CDN where justified. Do not introduce Workers, multiple caching layers or edge database access as a default. Public catalog caching must never leak private workspace data or delay urgent listing suspension/takedown beyond an approved freshness bound.

## 9. Supporting services

| Capability | MVP recommendation | Explicitly defer |
|---|---|---|
| Email | One transactional email provider behind an adapter; minimal notification content; database remains authoritative | Multi-provider routing and marketing automation |
| Background work | Small durable job/worker mechanism only for retries and asynchronous email or required workflow tasks | General event bus, workflow orchestration platform |
| File storage | No platform-managed product artifact storage in inquiry-first MVP; store safe metadata and external documentation/demo links | Artifact registry, executable package hosting, public uploads |
| Search | PostgreSQL-backed text search or curated browse if adequate | Elasticsearch/OpenSearch or dedicated search cluster |
| Cache | Add only for measured performance needs; explicit public/private cache policies | Distributed cache by default |
| Observability | Structured application logs, error reporting, request correlation, uptime checks and security/audit events | Expensive full-stack telemetry before workload warrants it |
| Analytics | Defer nonessential tracking until privacy basis, retention and launch jurisdiction are reviewed | Adtech, session replay, invasive tracking |
| CI/CD | GitHub Actions or equivalent with checks, protected deployment environments, migration discipline and rollback procedure | Complex multi-account deployment platform before environment needs are known |

## 10. Proposed logical deployment shape

This is a candidate, not an approved topology:

- One Next.js application deployment for public and authenticated surfaces.
- One managed PostgreSQL database.
- One managed authentication provider.
- One transactional email provider.
- Optional small worker only if the selected hosting runtime cannot safely perform required asynchronous tasks.
- Git-based CI/CD with separate development, preview and production configuration.
- DNS/CDN/edge protection only where required and configured with explicit cache/security policies.

No payment provider, wallet, object storage for downloadable products, dedicated search service, message broker or native mobile deployment is required by the current MVP boundary.

## 11. Preliminary recommendation summary

| Layer | Preferred candidate | Approval state |
|---|---|---|
| Language | TypeScript | Accepted for first slice |
| Web/application framework | Next.js + React | Accepted for first slice |
| Application architecture | Modular monolith; one web/server application | Accepted under ADR-0001 |
| API boundary | Server route handlers calling domain/application services | Accepted for first slice |
| Database family | PostgreSQL | Accepted for first slice; provider/region open |
| ORM | Prisma | Accepted for first slice |
| Authentication | Managed provider, provider not selected | Open |
| Hosting | Managed Next.js hosting, vendor not selected | Open |
| Alternative hosting | AWS App Runner/ECS if justified | Open |
| DNS/edge | Cloudflare optional, exact use not selected | Open |
| Email | One managed transactional provider, vendor not selected | Open |
| Background jobs | Minimal durable worker only if needed | Open |
| Search | PostgreSQL/curated browse initially | Proposed |
| CI/CD | GitHub Actions or equivalent | Proposed |

## 12. Decisions deliberately not made

This evaluation does not choose:
- Authentication vendor or session implementation. Implement a provider-neutral adapter only until selected.
- Hosting vendor, deployment region or topology.
- PostgreSQL provider/region/plan.
- Email provider.
- Cloudflare product configuration.
- Production cost ceiling or monthly budget.
- Availability, RPO/RTO or support SLAs.
- Final physical schema, public API contract and production dependency lockfile.

Those choices require the owner's operating constraints and a provider/region/cost comparison. Do not infer a budget or launch jurisdiction.

## 13. Risks and conditions before stack approval

1. **Single-app runtime fit:** prove that the selected host supports the required request duration, server rendering, secure cookies, scheduled/background work strategy and deployment controls.
2. **Database operations:** verify connection pooling, migration execution, backup retention, point-in-time recovery and a tested restore.
3. **Identity fit:** compare data location, account recovery, MFA/privileged account controls, session revocation, pricing and export/deletion capability.
4. **Authorization implementation:** approve the resource/action and field-disclosure matrix before implementing protected features.
5. **Jurisdiction/privacy:** select launch jurisdiction and review processors, data transfer, retention, notices and legal obligations before live inquiry intake.
6. **Team and budget:** confirm who builds, operates, reviews security, handles incidents/support, and the maximum acceptable monthly spend.
7. **Operational readiness:** define environments, secrets management, deployment approval, rollback, monitoring, incident response and backup ownership.

## 14. Accepted first-slice baseline

The following choices are accepted under ADR-0001 and may be used for controlled implementation:

1. Next.js + React + TypeScript as the single web/application framework.
2. Modular monolith with domain/application services behind server route handlers.
3. PostgreSQL as the transactional database family.
4. Prisma as the preferred data-access layer.
5. Managed authentication and managed web hosting as preferred categories, with vendors still open.
6. No microservices, Kubernetes, dedicated search, artifact hosting or native mobile for this MVP.

These choices authorize the first-slice application foundation and domain implementation on `develop`. They do not select vendors, approve production infrastructure, authorize live public inquiry intake, or override the remaining security/privacy/operational launch gates.

## Related documents

- [Architecture strategy](architecture-strategy.md)
- [System design](system-design.md)
- [Architecture readiness assessment](readiness-assessment.md)
- [MVP scope](../product/mvp-scope.md)
- [Identity and access feature](../features/identity-and-access.md)
- [Security baseline](security.md)
- [Decision log](../decisions/README.md)
