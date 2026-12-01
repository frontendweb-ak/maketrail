# Maketrail architecture readiness assessment

**Status:** Working assessment — product policy decisions D-01–D-15 approved; not an architecture approval  
**Version:** 0.4  
**Last updated:** 2026-12-01  
**Working branch:** `develop`  
**Purpose:** Identify the decisions and evidence needed to move from product definition into formal architecture without duplicating existing strategy, requirements, or design documents.

## 1. Executive assessment

Maketrail has enough documented groundwork to begin **bounded architecture discovery**: validate domain boundaries, map critical flows, identify trust boundaries, compare plausible technology options, and expose constraints.

It is **not ready for architecture freeze or implementation authorization**. The inquiry-first MVP product scope was approved on 2026-12-01; detailed workflows, inquiry/contact-disclosure contract, resource/field authorization matrix, initial category and evidence remain open. A support operating model is now documented as a proposal, but no named owner/backup, demonstrated coverage or escalation contacts are recorded. Team and delivery constraints are also needed before choosing a stack or deployment model. Jurisdiction-specific legal review remains a gate before live public inquiry intake. Seller/merchant, payment collection, payout, refund and dispute decisions are conditional: they block commerce, not an inquiry-first MVP that explicitly excludes checkout and platform-held funds.

This assessment is an index and readiness control, not a replacement for the linked source documents. Requirements and proposals remain in their existing documents; decisions belong in ADRs; validation evidence belongs in the market-validation record.

### Current recommendation

- Proceed with bounded MVP definition and architecture discovery in parallel, using the approved inquiry-first MVP scope as the boundary and the remaining workflow documents as proposals.
- Keep market validation proportional: obtain minimum credible buyer, supply, rights, and acquisition/fulfillment evidence; the full interview/transaction targets are not prerequisites to define the MVP.
- Do not select a production stack, commit to a payment provider, procure infrastructure, design a final physical schema, or start application implementation yet.
- Do not treat the 23 registered screen concepts as an approved product scope. The mockup register remains the source of truth for each screen's approval status.
- Reassess readiness when the blocking evidence below has been recorded and reviewed.

## 2. Readiness snapshot

| Area | Existing source of truth | Current assessment | Blocks architecture freeze? |
|---|---|---|---|
| Product vision and target users | [Vision](../product/vision.md), [PRD](../product/prd.md), [personas](../product/personas.md) | Documented hypotheses; not validated | Yes — launch workflow must be grounded |
| Market demand and supply | [Market validation plan](../strategy/market-validation.md) | Experiment proposed; no results are recorded in the plan | Yes |
| MVP workflow and boundaries | [MVP scope](../product/mvp-scope.md), [user journeys](../product/user-journeys.md), [decision log](../decisions/README.md) | D-01–D-15 product policies/scope approved; detailed workflows and selected screen set remain unapproved | Yes |
| Inquiry-first operating model | [MVP scope](../product/mvp-scope.md), [user journeys](../product/user-journeys.md), [decision 0004](../decisions/0004-mvp-launch-and-operating-policy.md) | Inquiry-first scope approved; detailed inquiry disclosure and authorization remain open; support procedure is proposed | No — scope approval is complete; remaining controls gate implementation readiness or live intake |
| Commerce and payment operating model | [Business model](../strategy/business-model.md), [transaction lifecycle](../product/transaction-lifecycle.md) | Seller/merchant responsibilities, payment provider, collection/payout, refunds and disputes unresolved | No — unless checkout or other commerce enters MVP scope |
| Launch jurisdictions | [MVP scope — unresolved decisions](../product/mvp-scope.md), [decision 0004](../decisions/0004-mvp-launch-and-operating-policy.md) | Actual operating jurisdiction/corridor and applicable privacy/legal obligations not selected | Yes — before live public inquiry intake; commerce review additionally required for transactions |
| Domain concepts and invariants | [Domain model](domain-model.md) | Conceptual concepts, record ownership, inquiry-first data flows, candidate consistency boundaries and transaction guidance documented; still proposed and unvalidated | No for discovery; yes for schema freeze |
| Identity, organization and authorization | [Organization/access model](tenancy-model.md), [security baseline](security.md), [MVP authorization matrix](../product/authorization-matrix.md), [cross-feature contract review](feature-contract-review.md) | D-01–D-15 approved; detailed resource/action and field-level disclosure matrix remains a working proposal | Yes — before feature/authorization freeze |
| Logical architecture | [Architecture strategy](architecture-strategy.md), [system design](system-design.md) | Reversible direction proposed; no stack or deployment selected | No for discovery; yes for architecture freeze |
| Threats and operational risks | [Threat model](threat-model.md), [workflow consistency review](workflow-consistency-review.md), [risk register](risk-register.md) | Initial threat model plus 16 inquiry-first failure scenarios and expected correctness properties; desk-based only, not implementation-tested | Yes before public launch; material threats before design freeze |
| Design system and screen behavior | [Foundations](../design-system/foundations.md), [mockup register](../design-system/mockup-register.md) | Visual concepts in progress; responsive and interaction specifications incomplete | No for domain discovery; yes for implementation readiness |
| Team, budget and operating constraints | Not yet captured in one approved source | Team skills, budget, delivery capacity and operating coverage not recorded; named support owner/backup also unassigned | Yes for stack, hosting and delivery decisions |

**Interpretation:** “Blocks architecture freeze” does not mean all discovery must stop. It means the team must not convert an assumption into an irreversible technical commitment.

## 3. Required decision register

Use these IDs in planning and review. Do not copy the full requirements from linked documents into this assessment.

| ID | Required decision or evidence | Current state | Required output | Gate |
|---|---|---|---|---|
| AR-01 | Confirm the repeated buyer problem and initial buyer segment | Hypothesis | Evidence-backed problem statement with real examples and alternatives used | Product gate |
| AR-02 | Select the first product category/wedge | Policy D-11 approved; category not selected | One narrow launch wedge supported by buyer demand and credible supply | Product gate |
| AR-03 | Confirm creator supply and product legitimacy | No validated supply results recorded here | Qualified candidate set with ownership, license, documentation and creator availability evidence | Product gate |
| AR-04 | Define the first end-to-end buyer outcome | Inquiry-first MVP scope approved; detailed workflow remains unapproved | Approve detailed workflow, including evaluation, authenticated inquiry, creator response and accountable next-step handoff; do not imply the platform itself completes acquisition or integration | Product/feature gate |
| AR-05 | Select launch jurisdiction and participant disclosure model | D-13 approved; actual operating jurisdiction and data-processing context unresolved | Initial operating jurisdiction/corridor, data flows/processors and applicable privacy/legal review | Live inquiry/launch gate |
| AR-06 | Define seller, platform and merchant responsibilities | Unresolved; no checkout approved | If commerce is included: contracting party, invoicing, tax, refunds, disputes and seller obligations. Otherwise record explicit no-checkout boundary | Commerce gate only |
| AR-07 | Validate collection and payout feasibility | Provider and flow unselected | If commerce is included: provider, supported countries/currencies, fees, onboarding, payout, refund and dispute feasibility | Commerce gate only |
| AR-08 | Approve product license and service agreement boundaries | Principles documented; exact terms unresolved | Inquiry-first listing license presentation and separate service/support boundaries; legal review for actual launch scope | Public launch gate; commerce terms only if commerce is added |
| AR-09 | Approve the bounded productized MVP scope | Inquiry-first scope approved in decision 0005 | Preserve approved scope; only reopen through a formal scope change supported by evidence | Complete |
| AR-10 | Approve resource authorization and role matrix | D-01–D-14 approved; detailed matrix and field-level enforcement contract remain draft | Approved action/resource and field-disclosure matrix aligned with listing, inquiry and support lifecycles | Feature/security freeze |
| AR-11 | Confirm team and delivery constraints | Unknown | Team skills/capacity, operating budget, delivery timeline, support coverage and risk tolerance | Architecture/technical gate |
| AR-12 | Select technology and deployment approach | Options only | Comparative ADRs based on approved workflow, team capability, cost, security and operational burden | Architecture gate |
| AR-13 | Define service-level and recovery requirements | No usage profile or launch commitment | Availability, recovery, backup, monitoring and incident objectives proportionate to the first release | Architecture/launch gate |
| AR-14 | Complete implementation-ready screen specifications | Mockups registered; states/specifications incomplete | Approved screen specs for selected MVP screens, including responsive, interaction, accessibility and error states | Implementation gate |
| AR-15 | Finalize buyer inquiry and contact-disclosure contract | Authenticated inquiry is baseline; exact required fields, creator-visible fields, reply channel and privacy notice remain open | Approved inquiry field schema and visibility table; no default disclosure of buyer contact details | Feature/authorization freeze |
| AR-16 | Assign support ownership and operating procedure | Working proposal documented in [support operating model](../operations/support-operating-model.md); no named owner/backup or demonstrated coverage recorded | Named accountable owner and backup, queue assignment, escalation, appeal/takedown handling and demonstrated workable coverage | Before live inquiry intake |
| AR-17 | Record minimum buyer/supply evidence for the selected wedge | No validation outcomes recorded in the readiness source | At least one concrete buyer problem/use case and a small credible product set with rights/license and delivery paths | Before implementation authorization |

## 4. Final product-policy and feature-contract gap review

**Review outcome:** D-01–D-14 remain approved and are not reopened by this review; D-15 approved the inquiry-first MVP scope. The remaining work has been separated by the milestone it actually blocks; unresolved commerce decisions must not be treated as blockers to an explicitly inquiry-first, no-checkout MVP.

### Resolve only what blocks the next milestone

The MVP scope is already approved. Do not hold the project in product-definition indefinitely. Resolve only the small set of decisions needed for the next implementation slice; defer the rest to the relevant feature build or public-launch gate.

**Before implementation authorization:**
- Select one initial category and verify at least one real buyer problem plus a small, credible supply set with rights/license evidence.
- Confirm the inquiry form's three proposed defaults in [the inquiry feature contract](../features/buyer-creator-product-inquiry.md): creator-facing display identity, Close versus Withdraw, and optional context fields. These can be approved as a narrow product decision; do not reopen the approved MVP boundary.
- Agree the minimum resource/field authorization rules for the first slice. Do not attempt to specify every future role or every hypothetical state before implementation.
- Select only the screens required for that slice and use the existing mockup register; do not create mockups for deferred capabilities.
- Capture team, budget and delivery constraints sufficient to choose a simple, reversible architecture.

**Before live public inquiry intake:**
- Assign a real support owner and backup, confirm coverage and escalation contacts, and demonstrate the minimum support walkthrough.
- Complete jurisdiction-specific privacy/legal review, user notices, retention and notification requirements.
- Verify the implemented authorization, audit, abuse controls, recovery and incident procedures for the actual release.

**Not a prerequisite for the first build:** full commerce design, multi-jurisdiction payments, exhaustive future-state workflow contracts, detailed support staffing for capabilities not in MVP, or a complete specification of every failure scenario. Keep the existing analysis as reference; turn relevant scenarios into tests when implementing the affected feature.

### Must resolve for MVP scope and feature-contract approval (historical checklist; scope itself is approved)

1. **Initial category and listing contract:** select one evidence-led category and publish its required/optional field matrix. The category is not chosen by D-11 itself.
2. **Buyer inquiry and privacy contract:** confirm the authenticated buyer fields, what the routed creator can see, whether replies stay platform-mediated, and the privacy notice. Guest inquiry remains disabled unless separately approved.
3. **Resource and field authorization:** finish the detailed action/resource matrix, field visibility, assignment checks, conflicts, and privileged audit access. D-04–D-07 policy semantics are already approved.
4. **Support operating model:** the proposed queue, case lifecycle, triage, access, escalation and appeal/takedown process is documented in [the support operating model](../operations/support-operating-model.md). Name the accountable owner and backup, assign escalation contacts, and demonstrate actual coverage before live intake. D-14 policy direction is already approved.
5. **First-release workflow and screen cut:** approve the inquiry-first workflow and only the screens that support it. Pending mockups stay pending; do not implement quote/order elements from out-of-scope visuals.
6. **Minimum evidence and decision ownership:** record a concrete buyer problem and a small credible product supply set with rights/license and fulfillment paths; assign the product decision owner.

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

Database vendor, framework, hosting provider, deployment topology, session technology, email vendor, schema, idempotency-key format, queue implementation and monitoring vendor are technical discovery/ADR work. Do not ask the product owner to decide these as product-policy questions; compare them after workflow, team, budget and operating constraints are known.

## 5. What can proceed in parallel now

These activities are useful before every business decision is settled, provided they remain exploratory and reversible:

1. **Domain walkthrough:** the inquiry-first creator submission, review/publication, buyer inquiry, messaging, suspension and access-revocation paths are now mapped in the [domain model](domain-model.md). The future purchase/payment/entitlement/delivery path remains conceptual and is not an MVP workflow. Validate the mapped boundaries and resolve the remaining state/authorization decisions before schema design.
2. **Failure-mode review:** 16 race, retry, revocation, audit, notification and stale-projection scenarios are recorded in the [workflow consistency review](workflow-consistency-review.md). Product policies D-01–D-14 are approved; operations/security must translate them into reviewed implementation controls and tests.
3. **Trust-boundary mapping:** identify sensitive data, untrusted uploads, privileged operations, external payment events and resource ownership using the existing threat model.
4. **Architecture option comparison:** compare a modular monolith with credible alternatives against the actual team and workflow once those constraints are known. Do not assume microservices or a specific framework.
5. **Technology evaluation criteria:** define criteria before scoring vendors or frameworks: team familiarity, security support, deployment/rollback, observability, data integrity, regional support, cost and exit/portability.
6. **Mockup reconciliation:** resolve the remaining screen approvals in the mockup register and specify only screens that survive MVP scope selection. Do not design every future feature in detail.

These are discovery tasks, not permission to create production infrastructure or application code. Do not expand this list into additional documentation rounds unless a concrete blocker or new evidence requires it.

## 6. Architecture freeze exit criteria

Formal architecture may be considered for approval only when all of the following have evidence or an explicitly accepted risk:

- [ ] A validated initial buyer problem and selected launch wedge are recorded.
- [ ] Real creator/product supply has credible rights, licensing and delivery evidence.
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
3. **Use proposals as working assumptions.** The three inquiry choices in section 15.6 of the inquiry feature spec need a focused approval, not another round of analysis. If approved, carry them into the first implementation slice.
4. **Build one vertical slice after explicit authorization.** The recommended first slice is: published product detail → authenticated buyer inquiry → creator receives and replies → buyer sees the persisted response. Include only the minimum creator listing/review and operator controls needed to seed and safely operate that path.
5. **Apply security proportionately, not optionally.** Server-side authorization, private buyer data, audit of privileged actions, rate limiting, safe content handling, backup/recovery and a support escalation path remain essential. Implement and test each control with the feature that needs it; do not attempt to prove every hypothetical failure before any code exists.
6. **Keep public launch separate from first build.** Named support coverage, jurisdiction-specific legal/privacy review and operational walkthrough are required before live public inquiry intake, not reasons to keep expanding pre-build documentation.
7. **Report only evidence.** Each implementation step must identify the changed files, tests actually run, known gaps and next concrete task. No claim of validation, user demand or production readiness without evidence.

This is a working delivery recommendation, not approval to start implementation. A separate explicit build authorization is still required.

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
