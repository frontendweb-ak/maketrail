# Maketrail feature map

**Status:** Proposed feature inventory — inquiry-first MVP reconciled; not an approved engineering scope  
**Version:** 0.2  
**Last updated:** 2026-11-24

## 1. Purpose

This document is the master inventory of proposed Maketrail capabilities. It organizes the product into functional domains, assigns stable feature IDs, records dependencies, and proposes delivery priorities.

The inquiry-first MVP boundary is approved in decision 0005. This map separates capabilities included in that boundary from deferred and future ideas. Priority labels do not authorize implementation; use the dedicated feature specifications and explicit build authorization. Pre-MVP interviews and creator recruitment are optional under decision 0007. Use provisional category assumptions and manual curation rather than blocking development on market research.

## 2. Priority definitions

- **MVP — Included in approved boundary:** required capability in the inquiry-first release; implementation still requires feature-level authorization.
- **Deferred — Not in this MVP:** explicitly outside the approved inquiry-first boundary.
- **Future — Later consideration:** not selected; requires a separate scope decision.
- **Conditional — Separate gate:** only relevant if a later scope change adds the capability.

## 3. Product domains

| Domain | Purpose | Primary users | Initial priority |
|---|---|---|---|
| Identity and access | Accounts, profiles, capabilities, and permissions | All users | MVP |
| Marketplace discovery | Curated public catalog, product detail, limited structured filters | Buyers | MVP |
| Creator publishing | Creator profile/capability, listing drafts, submission and feedback | Creators | MVP |
| Commerce and licensing | Checkout, orders, license purchase and entitlements | Buyers, creators, operations | Deferred — excluded |
| Implementation services | Contract and manage integration services | Buyers, creators, partners | Deferred — excluded |
| Trust and listing review | Rights declarations, review, publication, suspension and takedown | Buyers, creators, operations | MVP |
| Operations and administration | Least-privilege listing review, inquiry support and audit | Operations | MVP |
| Notifications and communication | Asynchronous inquiry messages and minimal transactional notifications | All users | MVP (email provider decision pending) |
| Analytics and reporting | Minimal operational events; no broad dashboards | Operations | Limited MVP instrumentation |
| Organization and enterprise | Team purchasing, private catalogs, procurement | Agencies, businesses | Future |

## 4. Feature inventory

### A. Identity and access

| ID | Feature | Priority | Dependencies / notes |
|---|---|---:|---|
| IDN-001 | Account registration and sign-in | MVP | Authentication approach and supported regions TBD |
| IDN-002 | Email verification and account recovery | P0 | Delivery provider and abuse controls |
| IDN-003 | User profile and public creator profile | P0 | Profile visibility and privacy rules |
| IDN-004 | Buyer, creator, and operations permissions | P0 | Define authorization matrix before implementation |
| IDN-005 | Creator onboarding and eligibility status | P0 / Research | Separate listing access from payout eligibility where lawful |
| IDN-006 | Organization accounts and team membership | Future | Validate multi-user buyer workflows |
| IDN-007 | Multi-factor authentication and elevated admin controls | Deferred / Research | Risk assessment and account recovery design |

### B. Marketplace discovery and product evaluation

| ID | Feature | Priority | Dependencies / notes |
|---|---|---:|---|
| MKT-001 | Public product catalog and listing pages | P0 | Published listings only |
| MKT-002 | Product detail page with structured metadata | P0 | Listing schema and content policy |
| MKT-003 | Category and technology taxonomy | P0 | Use a provisional taxonomy; manual curation; no pre-build research gate |
| MKT-004 | Basic catalog query over curated listing fields | P0 | Search technology deferred |
| MKT-005 | Small filters only where the selected listing fields support them | P0 | Data completeness and taxonomy |
| MKT-006 | Product demo, documentation, changelog, and media links | P0 | Safe external-link and content handling |
| MKT-007 | Compare or shortlist products | P1 | Buyer research |
| MKT-008 | Saved products and buyer collections | P1 | Account feature |
| MKT-009 | Compatibility guidance based on declared metadata | P1 | Must distinguish declared from tested compatibility |
| MKT-010 | AI-assisted discovery and recommendations | P2 | Requires quality data and evaluation; no invented claims |

### C. Creator publishing and catalog management

| ID | Feature | Priority | Dependencies / notes |
|---|---|---:|---|
| CRT-001 | Creator profile and capabilities | P0 | Identity/profile domain |
| CRT-002 | Create and edit product listing drafts | P0 | Listing schema |
| CRT-003 | Product ownership and distribution-rights declaration | P0 | Legal wording and evidence process |
| CRT-004 | License, price, delivery, and support metadata | P0 | License policy and product type |
| CRT-005 | Submit listing for review | P0 | Moderation workflow |
| CRT-006 | Listing status and review feedback | P0 | Admin review domain |
| CRT-007 | Product version and changelog management | P1 | Versioning and buyer notification design |
| CRT-008 | Platform-managed artifact delivery (excluded) | P0 / Research | Storage, scanning, limits, and secure delivery design |
| CRT-009 | GitHub-connected product/repository linking | P1 / Research | OAuth scopes, ownership checks, repository access model |
| CRT-010 | Creator listing performance analytics | P1 | Metric definitions and privacy |
| CRT-011 | Creator subscription and premium tools | P2 | Validate willingness to pay; free publishing remains available |

### D. Commerce, licensing, and entitlements — deferred

| ID | Feature | Priority | Dependencies / notes |
|---|---|---:|---|
| COM-001 | Product checkout and purchase | Deferred — excluded | Provider, seller/merchant role, supported countries |
| COM-002 | Payment status verification through trusted provider API/webhook | Deferred — excluded | Provider integration and signature validation |
| COM-003 | Order record and lifecycle | Deferred — excluded | Transaction lifecycle specification |
| COM-004 | License terms presented and accepted at purchase | Deferred — excluded | License model and legal review |
| COM-005 | Buyer entitlement and authorized product delivery | Deferred — excluded | Secure storage/delivery design |
| COM-006 | Marketplace fee calculation and transaction ledger | Deferred — excluded | Approved fee base and provider capabilities |
| COM-007 | Creator payout onboarding and payout status | Deferred — excluded | Provider and country eligibility |
| COM-008 | Refund and cancellation workflow | Deferred — excluded | Provider, consumer law, policy |
| COM-009 | Dispute and chargeback case tracking | Deferred — excluded | Provider responsibilities and operations policy |
| COM-010 | Tax, invoice, and currency handling | Deferred — excluded | Country-by-country professional review |
| COM-011 | Coupons, promotions, and discounts | Future | Not required to validate initial value |
| COM-012 | Subscriptions or recurring product billing | Future | Only if product category supports it and demand exists |

### E. Implementation services

| ID | Feature | Priority | Dependencies / notes |
|---|---|---:|---|
| SVC-001 | Creator indicates implementation availability | P1 | Creator profile and service policy |
| SVC-002 | Service listing with scope, deliverables, price, and terms | P1 | Service taxonomy and contracting terms |
| SVC-003 | Buyer requests an implementation quote | P1 | Buyer-to-provider contact workflow |
| SVC-004 | Buyer selects creator or qualified third-party provider | P1 | Provider eligibility and conflict disclosures |
| SVC-005 | Service agreement and acceptance criteria record | P1 / Research | Legal review and scope template |
| SVC-006 | Milestone and delivery tracking | P2 / Research | Do not imply escrow or fund custody |
| SVC-007 | Service reviews after verified engagement | P2 | Moderation and review integrity |
| SVC-008 | Maintenance and support plans | P2 | Service obligations and recurring billing |

### F. Trust, safety, and verification

| ID | Feature | Priority | Dependencies / notes |
|---|---|---:|---|
| TRU-001 | Community-published status and label | P0 | Clear definition and public explanation |
| TRU-002 | Independently verified status and evidence record | P0 candidate | Verification scope, version, date, environment, limitations |
| TRU-003 | Creator ownership evidence review | P0 | Rights policy and reviewer workflow |
| TRU-004 | License and dependency disclosure review | P0 | Policy and expertise requirements |
| TRU-005 | Product report and takedown request | P0 | Abuse/IP process and response ownership |
| TRU-006 | Prohibited content and creator conduct policy | P0 | Policy and appeals process |
| TRU-007 | Isolated product analysis and security scanning | Research | Threat model, sandbox, resource limits, supply-chain controls |
| TRU-008 | Vulnerability disclosure and incident response | P1 / Research | Security operations and escalation |
| TRU-009 | Verified-purchase reviews and moderation | P1 | Transaction linkage and anti-abuse controls |
| TRU-010 | Product freshness and maintenance indicators | P1 | Define measurable freshness signals |

### G. Operations and administration

| ID | Feature | Priority | Dependencies / notes |
|---|---|---:|---|
| OPS-001 | Admin access with least-privilege roles | P0 | Identity and access matrix |
| OPS-002 | Listing review queue and decisions | P0 | Creator submission workflow |
| OPS-003 | Review notes and creator change requests | P0 | Audit trail |
| OPS-004 | Creator/account restrictions and listing suspension | P0 | Policy, notice, and appeal process |
| OPS-005 | Report, IP claim, and takedown case management | P0 | Legal/operations procedures |
| OPS-006 | Inquiry support case record | MVP — limited to assigned inquiry/support cases | Privacy-aware support access |
| OPS-007 | Refund/dispute operations view | Deferred — excluded | Provider capabilities and permissions |
| OPS-008 | Audit log for sensitive administrative actions | P0 | Retention and tamper-resistance requirements |
| OPS-009 | Marketplace health and operational dashboard | P1 | Metrics and access controls |

### H. Notifications and communication

| ID | Feature | Priority | Dependencies / notes |
|---|---|---:|---|
| COMMS-001 | Transactional email for account and order events | P0 candidate | Email provider and consent/legal requirements |
| COMMS-002 | Creator notification for listing review and order events | P0 candidate | Notification preferences |
| COMMS-003 | Buyer-to-creator product inquiry | P0 candidate | Abuse controls and contact privacy |
| COMMS-004 | In-app notification center | P1 | Notification event model |
| COMMS-005 | Product update notifications to entitled buyers | P1 | Versioning and preference controls |
| COMMS-006 | Real-time chat | P2 | Do not build until messaging demand is proven |

### I. Analytics and reporting

| ID | Feature | Priority | Dependencies / notes |
|---|---|---:|---|
| ANA-001 | Funnel events for discovery, product views, and purchase intent | P0 candidate | Privacy and event taxonomy |
| ANA-002 | Transaction and contribution-margin reporting | P0 candidate | Accurate financial ledger and cost inputs |
| ANA-003 | Creator listing and sales reporting | P1 | Privacy and metric definitions |
| ANA-004 | Product quality and freshness reporting | P1 | Verification and maintenance data |
| ANA-005 | Cohort, retention, and repeat-purchase analytics | P1 | Sufficient volume and privacy controls |
| ANA-006 | Enterprise reporting and exports | P2 | Enterprise demand |

### J. Organization and enterprise capabilities

| ID | Feature | Priority | Dependencies / notes |
|---|---|---:|---|
| ENT-001 | Organization profile and membership | P2 | Identity domain |
| ENT-002 | Shared buyer workspace and collections | P2 | Organization authorization |
| ENT-003 | Team purchase approvals and budgets | P2 | Buyer procurement research |
| ENT-004 | Private or invite-only catalogs | P2 | Enterprise demand and access model |
| ENT-005 | Enterprise invoices and procurement workflow | Research | Legal/payment model |
| ENT-006 | Enterprise support and service commitments | P2 | Operational capacity and contracts |

## 5. Candidate MVP capability set

This section records the approved inquiry-first boundary. It is not a claim that every detailed feature contract or implementation task has been approved.

### Approved inquiry-first MVP boundary

The product boundary is approved by decision 0005. Individual implementation tasks still require feature specifications, acceptance criteria and explicit build authorization.

**Buyer path**
- Public curated catalog and product detail.
- Narrow discovery filters only where listing data supports them.
- Clear creator-declared license, compatibility, version, price/quote basis, delivery and support information without implying a completed purchase.
- Authenticated product-specific inquiry creation and private inquiry history.
- No checkout, order, entitlement, managed download, quote acceptance or payment state.

**Creator path**
- Explicitly enabled creator capability after lightweight eligibility checks.
- Minimum public identity required for listing publication.
- Product draft, rights/license declarations, submission, review feedback and resubmission.
- Respond to inquiries routed to currently authorized creator resources.
- No order fulfilment dashboard, earnings, payout or service project-management workflow.

**Operations path**
- Least-privilege account/capability administration.
- Assigned listing review with separate approval and publication actions.
- Suspension, rights/takedown handling and audit controls.
- Assigned inquiry/support intervention through a dedicated UI or a demonstrably controlled existing process.
- Named accountable support owner, backup, assignment and escalation before live inquiry intake.

**Excluded from this MVP**
- Checkout, payment, orders, license acceptance, entitlements and secure product delivery.
- Implementation-service contracting and project management.
- Direct buyer contact disclosure, guest inquiry or attachments.
- Independent technical verification, code execution or security certification.

### Deferred capabilities
- Real-time chat.
- AI recommendations.
- Complex creator subscriptions.
- Organization procurement and private catalogs.
- Multi-currency payout automation across many countries.
- Full milestone payment/escrow system.
- Large-scale automated code execution or security certification.

## 6. Cross-domain dependencies

| Capability | Depends on |
|---|---|
| Public product catalog | Listing schema, publication state, taxonomy |
| Product search and filters | Structured product metadata and indexable fields |
| Creator publishing | Identity, creator profile, rights declaration, moderation |
| Independent verification | Ownership evidence, license review, isolated test process, reviewer record |
| Paid checkout | Country/provider approval, commercial terms, order model, fee policy |
| Entitlement delivery | Confirmed payment, license, secure delivery, access control |
| Creator payouts | Provider onboarding, supported countries, financial ledger, tax review |
| Implementation services | Provider profiles, scope/contract templates, dispute/support policies |
| Reviews | Verified transaction or engagement, moderation and anti-abuse controls |
| Analytics | Event taxonomy, privacy rules, trustworthy transaction records |

## 7. Feature specification standard

Before implementation, each selected feature must have a dedicated specification under `docs/features/` containing:

1. Feature ID and title.
2. Status, owner, and priority.
3. Problem and target user.
4. Goals and non-goals.
5. User stories and primary/alternate flows.
6. Functional requirements and business rules.
7. Permissions and data access rules.
8. Error, empty, loading, and recovery states.
9. Security, privacy, and abuse considerations.
10. Analytics/events where relevant.
11. Dependencies and open decisions.
12. Acceptance criteria and test scenarios.
13. Rollout, migration, and operational considerations where relevant.

## 8. Feature lifecycle

Proposed states:
- `proposed` — idea captured, not researched.
- `researching` — discovery or feasibility work in progress.
- `specified` — requirements and acceptance criteria reviewed.
- `approved` — explicitly selected for a release/sprint.
- `in_progress` — implementation started.
- `in_review` — awaiting review or validation.
- `done` — acceptance criteria met and evidence recorded.
- `deferred` — intentionally postponed with reason.
- `rejected` — not proceeding, with rationale.

A priority label alone does not move a feature to approved.

## 9. Scope notes and future decisions

The following are not open decisions for this MVP: checkout, payment collection, orders, purchase-time license acceptance, entitlements, managed downloads, payouts, refunds, disputes, implementation-service contracting, organizations and enterprise procurement. They are excluded by the approved inquiry-first boundary. Reconsider them only through a formal scope change.

Remaining implementation details belong in the selected feature specifications: minimum supported listing fields, limited catalog filters, exact operational support interface, notification provider, and the selected MVP screen set. Initial taxonomy may remain provisional and manually curated.

## 10. Next step

Use the approved inquiry-first scope and [MVP logical architecture](../architecture/mvp-logical-architecture.md) to sequence only the included feature specifications. Keep checkout, orders, entitlements, payouts, managed downloads and implementation-service workflows deferred. Market research is optional and must not be reinstated as a pre-build gate.
