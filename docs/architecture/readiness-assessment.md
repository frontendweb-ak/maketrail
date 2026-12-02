# Maketrail architecture readiness assessment

**Status:** Working assessment — inquiry-first MVP approved; ADR-0001 architecture baseline accepted; controlled first-slice implementation authorized; live intake not authorized  
**Version:** 0.6  
**Last updated:** 2026-12-02  
**Working branch:** `develop`  
**Purpose:** Identify the decisions and evidence needed to move from product definition into formal architecture without duplicating existing strategy, requirements, or design documents.

## 1. Executive assessment

Maketrail has enough documented groundwork to begin **controlled first-slice implementation**. The inquiry-first MVP scope is approved; ADR-0001 accepts Next.js/React/TypeScript, PostgreSQL, Prisma and a modular monolith for the initial slice. The first buyer segment is agencies and the provisional initial category is reusable software modules.

Production architecture, vendor selection and live public intake remain open; this acceptance is limited to local/controlled implementation. The inquiry-first MVP scope and inquiry defaults were approved on 2026-12-01. The first-slice authorization baseline and initial stack are now accepted for controlled implementation. Remaining work is feature-level persistence/API design, the buyer inquiry visual approval, provider-specific authentication, and implementation/testing of the agreed controls. Buyer/creator interviews, category validation, creator recruitment, and paid transaction experiments are optional learning activities—not prerequisites for architecture discovery or the first implementation. Where category or supply evidence is unavailable, keep the initial catalog deliberately curated and manually operated, and document assumptions. Jurisdiction-specific legal/privacy review, named support ownership, security controls, recovery and operational readiness remain gates before live public inquiry intake. Commerce and payment decisions do not block this no-checkout MVP.

This assessment is an index and readiness control, not a replacement for the linked source documents. Requirements and proposals remain in their existing documents; decisions belong in ADRs; validation evidence belongs in the market-validation record.

### Current recommendation

- Proceed with the authorized first vertical slice in dependency order, using the approved inquiry-first MVP scope and existing feature contracts.
- Treat interviews, creator recruitment and market experiments as optional; do not block MVP architecture or implementation preparation on them. Record assumptions and validate after a usable MVP exists.
- Use ADR-0001's accepted local implementation baseline. Do not select production vendors/regions, procure infrastructure, or authorize live public intake. Derive the physical schema only for first-slice requirements.
- Do not treat the 23 registered screen concepts as an approved product scope. The mockup register remains the source of truth for each screen's approval status.
- Reassess readiness when the blocking evidence below has been recorded and reviewed.

## 2. Readiness snapshot

| Area | Existing source of truth | Current assessment | Blocks architecture freeze? |
|---|---|---|---|
| Product vision and target users | [Vision](../product/vision.md), [PRD](../product/prd.md), [personas](../product/personas.md) | Documented hypotheses; not validated | Yes — launch workflow must be grounded |
| Market demand and supply | [Market validation plan](../strategy/market-validation.md) | Hypotheses remain unvalidated; field research is optional and not a pre-MVP build gate | No — track as post-build learning and product iteration |
| MVP workflow and boundaries | [MVP scope](../product/mvp-scope.md), [user journeys](../product/user-journeys.md), [decision log](../decisions/README.md) | D-01–D-15 product policies/scope and decision 0006 inquiry defaults approved; detailed workflow/authorization specifications and selected screen set remain unapproved | Yes |
| Inquiry-first operating model | [MVP scope](../product/mvp-scope.md), [user journeys](../product/user-journeys.md), [decision 0004](../decisions/0004-mvp-launch-and-operating-policy.md) | Inquiry-first scope approved; detailed inquiry disclosure and authorization remain open; support procedure is proposed | No — scope approval is complete; remaining controls gate implementation readiness or live intake |
| Commerce and payment operating model | [Business model](../strategy/business-model.md), [transaction lifecycle](../product/transaction-lifecycle.md) | Seller/merchant responsibilities, payment provider, collection/payout, refunds and disputes unresolved | No — unless checkout or other commerce enters MVP scope |
| Launch jurisdictions | [MVP scope — unresolved decisions](../product/mvp-scope.md), [decision 0004](../decisions/0004-mvp-launch-and-operating-policy.md) | Actual operating jurisdiction/corridor and applicable privacy/legal obligations not selected | Yes — before live public inquiry intake; commerce review additionally required for transactions |
| Domain concepts and invariants | [Domain model](domain-model.md) | Conceptual concepts, record ownership, inquiry-first data flows, candidate consistency boundaries and transaction guidance documented; still proposed and unvalidated | No for discovery; yes for schema freeze |
| Identity, organization and authorization | [Organization/access model](tenancy-model.md), [security baseline](security.md), [MVP authorization matrix](../product/authorization-matrix.md), [cross-feature contract review](feature-contract-review.md) | First-slice resource/action and field visibility baseline accepted for implementation; broader staff/emergency controls remain proposals | Implement and test with each feature |
| Logical architecture | [Architecture strategy](architecture-strategy.md), [system design](system-design.md), [ADR-0001](../decisions/0001-modular-monolith-evaluation.md) | Initial modular monolith, Next.js, PostgreSQL and Prisma accepted; production providers/deployment remain open | Accepted for controlled first slice |
| Threats and operational risks | [Threat model](threat-model.md), [workflow consistency review](workflow-consistency-review.md), [risk register](risk-register.md) | Initial threat model plus 16 inquiry-first failure scenarios and expected correctness properties; desk-based only, not implementation-tested | Yes before public launch; material threats before design freeze |
| Design system and screen behavior | [Foundations](../design-system/foundations.md), [mockup register](../design-system/mockup-register.md) | Visual concepts in progress; responsive and interaction specifications incomplete | No for domain discovery; yes for implementation readiness |
| Team, budget and operating constraints | Technology evaluation and support operating model | Owner's React/Next.js, TypeScript, Prisma and PostgreSQL familiarity recorded; budget and named support owner/backup remain open | Production/launch gate; not a local build blocker |

**Interpretation:** “Blocks architecture freeze” does not mean all discovery must stop. It means the team must not convert an assumption into an irreversible technical commitment.

## 3. Required decision register

Use these IDs in planning and review. Do not copy the full requirements from linked documents into this assessment.

| ID | Required decision or evidence | Current state | Required output | Gate |
|---|---|---|---|---|
| AR-01 | Refine buyer problem and segment assumptions | Hypothesis | Post-MVP usage, feedback and research evidence to inform iteration | Post-launch learning; not a build gate |
| AR-02 | Choose a narrow initial catalog taxonomy | Provisional category selected: reusable software modules; first buyer segment: agencies | Keep taxonomy curated and provisional; refine from actual listing and usage evidence | Complete for first-slice configuration |
| AR-03 | Establish legitimate initial listing supply | No validated supply results recorded here | Manually curate a small set of listings with rights/license declarations and review evidence before publication | Listing publication / operational gate; not a prerequisite to architecture |
| AR-04 | Define the first end-to-end buyer outcome | Approved in sprint 001 and the inquiry feature contract | Implement published listing → authenticated inquiry → creator response → buyer reads persisted response | Complete for first slice |
| AR-05 | Select launch jurisdiction and participant disclosure model | D-13 approved; actual operating jurisdiction and data-processing context unresolved | Initial operating jurisdiction/corridor, data flows/processors and applicable privacy/legal review | Live inquiry/launch gate |
| AR-06 | Define seller, platform and merchant responsibilities | Unresolved; no checkout approved | If commerce is included: contracting party, invoicing, tax, refunds, disputes and seller obligations. Otherwise record explicit no-checkout boundary | Commerce gate only |
| AR-07 | Validate collection and payout feasibility | Provider and flow unselected | If commerce is included: provider, supported countries/currencies, fees, onboarding, payout, refund and dispute feasibility | Commerce gate only |
| AR-08 | Approve product license and service agreement boundaries | Principles documented; exact terms unresolved | Inquiry-first listing license presentation and separate service/support boundaries; legal review for actual launch scope | Public launch gate; commerce terms only if commerce is added |
| AR-09 | Approve the bounded productized MVP scope | Inquiry-first scope approved in decision 0005 | Preserve approved scope; only reopen through a formal scope change supported by evidence | Complete |
| AR-10 | Approve resource authorization and role matrix | First-slice authorization baseline accepted; broader staff controls remain draft | Enforce resource ownership, explicit creator/reviewer/publisher/support capabilities and field-level disclosure in first-slice services | Complete for first-slice implementation |
| AR-11 | Confirm team and delivery constraints | Owner's relevant stack familiarity is recorded; budget/support coverage remain unknown | Use reversible local implementation; confirm spend, named support owner and coverage before production/live intake | Production/launch gate |
| AR-12 | Select technology and deployment approach | Initial app stack accepted under ADR-0001; production providers remain open | Implement Next.js/React/TypeScript + PostgreSQL + Prisma locally; compare hosting/database/auth/email providers before production | Complete for first-slice local build |
| AR-13 | Define service-level and recovery requirements | No usage profile or launch commitment | Availability, recovery, backup, monitoring and incident objectives proportionate to the first release | Architecture/launch gate |
| AR-14 | Complete implementation-ready screen specifications | Approved desktop references exist for product detail and creator inquiry; buyer inquiry visual remains pending | Implement only approved screen surfaces; revise/approve buyer inquiry design before its UI implementation | Per-screen gate |
| AR-15 | Finalize inquiry authorization and field disclosure | First-slice access and privacy baseline accepted; provider/session mechanism remains open | Enforce buyer-owned inquiries, current routed-creator access, neutral/display-name identity, no creator contact disclosure, and assigned support visibility | Implement/test with inquiry feature; provider integration gated |
| AR-16 | Assign support ownership and operating procedure | Working proposal documented in [support operating model](../operations/support-operating-model.md); no named owner/backup or demonstrated coverage recorded | Named accountable owner and backup, queue assignment, escalation, appeal/takedown handling and demonstrated workable coverage | Before live inquiry intake |
| AR-17 | Capture buyer/supply learning | No validation outcomes recorded | Record actual usage, inquiries, creator evidence and limitations when available | Post-MVP learning; not a build gate |

## 4. Final product-policy and feature-contract gap review

**Review outcome:** D-01–D-14 remain approved and are not reopened by this review; D-15 approved the inquiry-first MVP scope. The remaining work has been separated by the milestone it actually blocks; unresolved commerce decisions must not be treated as blockers to an explicitly inquiry-first, no-checkout MVP.

### Resolve only what blocks the next milestone

The MVP scope is already approved. Do not hold the project in product-definition indefinitely. Resolve only the small set of decisions needed for the next implementation slice; defer the rest to the relevant feature build or public-launch gate.

**Controlled first-slice implementation is authorized.** The remaining work is sequenced rather than treated as a blanket pre-build gate:
- Implement the accepted authorization baseline and its negative tests with each protected feature.
- Implement only approved visual surfaces. The buyer inquiry screen remains gated until its existing mockup is revised and approved.
- Keep identity provider/session integration behind an adapter until a managed provider is selected; do not implement password handling or recovery from scratch.
- Derive the physical schema from the first-slice contracts only; do not add organization, commerce, entitlement, artifact-delivery or service-project tables.
- Keep catalog supply curated and provisional; publication requires real creator and rights/license evidence.

**Before live public inquiry intake:**
- Assign a real support owner and backup, confirm coverage and escalation contacts, and demonstrate the minimum support walkthrough.
- Complete jurisdiction-specific privacy/legal review, user notices, retention and notification requirements.
- Verify the implemented authorization, audit, abuse controls, recovery and incident procedures for the actual release.

**Not a prerequisite for the first build:** full commerce design, multi-jurisdiction payments, exhaustive future-state workflow contracts, detailed support staffing for capabilities not in MVP, or a complete specification of every failure scenario. Keep the existing analysis as reference; turn relevant scenarios into tests when implementing the affected feature.

### Product-scope status

The inquiry-first MVP scope is approved. Do not treat the former scope-approval checklist as open work. Remaining product and operational items are now classified by the milestone they actually gate in **Section 4's lean delivery reset** and the readiness register above.

### Can wait if the MVP explicitly excludes commerce

- Payment provider selection, checkout, seller onboarding for payment, payout, wallet/escrow, refund/chargeback automation and transaction reconciliation.
- Merchant-of-record and tax collection design beyond the legal/business obligations of the actual non-transactional inquiry model.
- Order, entitlement, license-snapshot-at-purchase and managed-download contracts.

These become blocking only if the MVP scope adds a paid transaction or platform-managed delivery capability.

### Required before live public inquiry intake or public launch

- Select the actual operating jurisdiction and complete qualified privacy/legal review for the data, communications, IP/takedown and contracting model.
- Assign support owner/backup and prove a workable intake, assignment and escalation procedure.
- Complete the applicable privacy, retention, notification and public-profile disclosure controls from D-08–D-10.
- Complete relevant security controls and operational recovery/incident procedures.

### Architecture and implementation decisions that are not product-policy gaps

Production database vendor/region, hosting provider, deployment topology, identity provider/session integration, email vendor, idempotency-key format, queue implementation and monitoring vendor remain technical follow-through. The local application framework, database family and ORM are accepted under ADR-0001.

## 5. What can proceed in parallel now

These activities continue alongside implementation where they directly support the first slice:

1. **Domain walkthrough:** the inquiry-first creator submission, review/publication, buyer inquiry, messaging, suspension and access-revocation paths are now mapped in the [domain model](domain-model.md). The future purchase/payment/entitlement/delivery path remains conceptual and is not an MVP workflow. Validate the mapped boundaries and resolve the remaining state/authorization decisions before schema design.
2. **Failure-mode review:** 16 race, retry, revocation, audit, notification and stale-projection scenarios are recorded in the [workflow consistency review](workflow-consistency-review.md). Product policies D-01–D-14 are approved; operations/security must translate them into reviewed implementation controls and tests.
3. **Trust-boundary mapping:** identify sensitive data, untrusted uploads, privileged operations, external payment events and resource ownership using the existing threat model.
4. **Architecture option comparison:** compare a modular monolith with credible alternatives against the actual team and workflow once those constraints are known. Do not assume microservices or a specific framework.
5. **Technology evaluation criteria:** define criteria before scoring vendors or frameworks: team familiarity, security support, deployment/rollback, observability, data integrity, regional support, cost and exit/portability.
6. **Mockup reconciliation:** resolve the remaining screen approvals in the mockup register and specify only screens that survive MVP scope selection. Do not design every future feature in detail.

These are implementation support tasks, not a reason to pause the authorized local build or create additional documentation rounds. Do not create production infrastructure or enable live public intake until the launch gates pass.

## 6. Architecture freeze exit criteria

Formal architecture may be considered for approval only when all of the following have evidence or an explicitly accepted risk:

- [ ] Initial catalog and category assumptions are explicit and can be operated manually; actual buyer/supply validation is tracked as post-MVP learning, not a pre-build condition.
- [ ] The MVP's first end-to-end workflow and explicit exclusions are approved.
- [ ] The initial operating jurisdiction and applicable privacy/legal requirements for the actual inquiry-first data flows have been reviewed.
- [ ] Seller/merchant, payment collection, payout, refunds and disputes are feasible for the launch corridor, or the approved MVP explicitly excludes checkout, platform-held funds and payouts.
- [ ] Product license, implementation service and support obligations are separately defined for the capabilities actually included.
- [ ] The domain model and lifecycle invariants match the approved workflow.
- [ ] Resource ownership and authorization rules are explicit and testable.
- [ ] Team, budget, delivery and operational constraints are known.
- [ ] Technology and deployment choices are supported by documented comparisons and ADRs.
- [ ] Material security, privacy, supply-chain and operational risks have owners and mitigations.
- [ ] Architecture diagrams, integration boundaries, data flows, recovery approach and deployment model have been reviewed.

Passing this checklist authorizes an architecture review, not automatically an implementation launch. Implementation additionally requires feature specifications, acceptance tests, operational ownership and an explicit build decision.

## 7. Suggested work order — no duplicate documentation

| Order | Work item | Update the existing source | Completion evidence |
|---|---|---|---|
| 1 | Run buyer and creator validation | [Market validation plan](../strategy/market-validation.md) | Dated, permissioned evidence and go/iterate/stop recommendation |
| 2 | Reconcile MVP and transaction workflow to observed evidence | [MVP scope](../product/mvp-scope.md), [PRD](../product/prd.md), [transaction lifecycle](../product/transaction-lifecycle.md) | Approved scope and workflow; unresolved items remain visible |
| 3 | Resolve jurisdiction and commerce feasibility | [Business model](../strategy/business-model.md) and MVP unresolved decisions | Reviewed launch corridor and viable transaction model |
| 4 | Finalize domain and authorization rules | [Domain model](domain-model.md), [organization/access model](tenancy-model.md), [security baseline](security.md) | Reviewed lifecycle invariants and permission matrix |
| 5 | Capture delivery constraints and compare technology options | [Architecture strategy](architecture-strategy.md), then ADRs in `docs/decisions/` | Evidence-backed, accepted architecture decisions |
| 6 | Specify only MVP screens and interaction states | [Mockup register](../design-system/mockup-register.md), [design foundations](../design-system/foundations.md) | Approved implementation-ready specifications |
| 7 | Conduct architecture review | This assessment plus linked sources | Recorded approval, accepted risks and explicit implementation authorization |

## 8. Lean delivery reset — recommendation

The recent documentation sequence has become more detailed than the current evidence and MVP stage justify. The repository already contains sufficient reference material for product boundaries, roles, lifecycle risks, threat scenarios and support operations. Further expansion of these documents is not the next priority.

From this point:

1. **Freeze documentation expansion, not product learning.** Do not create another policy, architecture or workflow document unless it resolves a specific blocker, records a real decision, or supports an implementation task.
2. **Treat approved scope as fixed.** Do not revisit D-01–D-15 without new evidence and a formal change request.
3. **Use approved defaults as constraints.** Decision 0006 settles buyer-facing identity, Close/Withdraw semantics and the minimal inquiry form. Carry those defaults into the first implementation slice; do not reopen them without new evidence and a formal change.
4. **Build the authorized vertical slice in dependency order.** The first slice is: published product detail → authenticated buyer inquiry → creator receives and replies → buyer sees the persisted response. Include only the minimum creator listing/review and operator controls needed to seed and safely operate that path.
5. **Apply security proportionately, not optionally.** Server-side authorization, private buyer data, audit of privileged actions, rate limiting, safe content handling, backup/recovery and a support escalation path remain essential. Implement and test each control with the feature that needs it; do not attempt to prove every hypothetical failure before any code exists.
6. **Keep public launch separate from first build.** Named support coverage, jurisdiction-specific legal/privacy review and operational walkthrough are required before live public inquiry intake, not reasons to keep expanding pre-build documentation.
7. **Report only evidence.** Each implementation step must identify the changed files, tests actually run, known gaps and next concrete task. No claim of validation, user demand or production readiness without evidence.

This is the authorized delivery baseline for controlled first-slice implementation under ADR-0001 and sprint 001. It does not authorize production deployment or live public inquiry intake.

## 9. Governance and status changes

- The product owner must be assigned before scope and market gates can be approved.
- Legal/compliance review must be performed by appropriately qualified professionals for the selected launch jurisdictions; this document is not legal advice.
- Technical decisions must identify an accountable reviewer and link to an ADR.
- Product policy approval is not the same as a readiness gate passing. A gate changes to **Passed** only when its evidence is linked and reviewed. Interview targets, mockups, diagrams or proposed provider lists are not proof by themselves.
- Record the date, evidence, reviewer and decision. If evidence changes, reopen the affected gate rather than silently rewriting history.
- This assessment must remain an index and readiness control. Detailed requirements, validation notes, threat scenarios, screen mappings and technical decisions stay in their existing source documents.

## 10. Related source documents

- [Product requirements](../product/prd.md)
- [MVP scope proposal](../product/mvp-scope.md)
- [Market validation plan](../strategy/market-validation.md)
- [Business model](../strategy/business-model.md)
- [Transaction lifecycle](../product/transaction-lifecycle.md)
- [Architecture strategy](architecture-strategy.md)
- [Conceptual domain model](domain-model.md)
- [Organization and resource-access model](tenancy-model.md)
- [System design](system-design.md)
- [Security baseline](security.md)
- [Threat model](threat-model.md)
- [Risk register](risk-register.md)
- [Design foundations](../design-system/foundations.md)
- [Mockup register](../design-system/mockup-register.md)
- [Architecture decision log](../decisions/README.md)
- [Support operating model](../operations/support-operating-model.md)
