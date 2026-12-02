# Maketrail MVP scope proposal

**Status:** Approved MVP product scope — inquiry-first release; architecture and implementation not approved  
**Version:** 0.4  
**Last updated:** 2026-12-02  
**Decision owner:** Product owner (assignment/confirmation pending)

## 1. Executive summary

Maketrail should not begin by building a broad multi-sided marketplace. The proposed first release should prove one narrow outcome:

 > A development agency can discover a relevant, legitimately represented reusable software product, evaluate its declared fit, and start a private, accountable conversation with its authorized creator.

The primary buyer and initial product category remain hypotheses pending evidence. This first software release is deliberately inquiry-first: it supports discovery, evaluation, listing review, and authenticated product inquiries. It does not complete a purchase, transfer product rights, deliver software, or manage implementation. D-11 and D-13 approve selection principles and review gates, not the actual category or jurisdiction.

This document separates two stages:
1. **Concierge validation pilot:** manually deliver the buyer outcome using a curated catalog and compliant existing arrangements. This is the immediate recommended activity; it does not require a full marketplace application.
2. **Productized MVP:** a small software product that supports the repeated, validated parts of that workflow. It may proceed only after the evidence and launch gates in this document are met.

The product owner approved this MVP scope on 2026-12-01. This approval does not authorize implementation, freeze architecture, select technology, or approve public launch. Product-policy decisions D-01–D-14 remain separate.

## 2. Target users and roles

### Primary buyer hypothesis
Development agency owner, delivery lead, or technical lead who has a concrete upcoming project need and has previously spent engineering time or budget solving a similar problem.

### Supply-side user hypothesis
Independent developer or small software studio that can demonstrate control of a reusable product and the right to distribute it under stated terms.

### Operations role
A Maketrail operator who manually qualifies buyer requirements, reviews creator/product information, coordinates matching, and records outcomes during the pilot.

### Explicitly out of initial scope
- General consumers and hobbyist buyers.
- Broad freelance hiring unrelated to a listed software product.
- Enterprise procurement teams and multi-entity organizations.
- Large agencies with complex private-catalog requirements unless interviews show this is the first urgent use case.

## 3. Narrow product wedge

**Working wedge hypothesis:** reusable software modules that reduce repeat implementation work for development agencies.

Candidate categories to investigate—not a preselected launch catalog:
- Authentication, roles, and organizations.
- Payments, subscriptions, and billing.
- Notifications and messaging.
- Admin and business-operation modules.
- File management and reporting.

Select one category, or at most two closely related categories, from observed buyer requirements. Do not launch all categories simply because they appear in the feature map.

## 4. Concierge validation pilot — immediate scope

The pilot is a human-operated service, supported by lightweight documentation/spreadsheets or existing tools where appropriate.

### In scope
- Interview buyers about recent, specific software needs.
- Qualify a real requirement: use case, stack/version, constraints, timeline, budget, decision-maker, and acceptance outcome.
- Identify genuine creator products and obtain evidence of ownership, license, documentation, compatibility claims, price, and support availability.
- Curate a small shortlist for a qualified requirement.
- Arrange a creator demo or technical review.
- Facilitate a purchase through a compliant existing provider or direct invoicing arrangement with clear written terms.
- Coordinate creator or qualified partner implementation where separately agreed.
- Record purchase, integration, support effort, refund/dispute, and repeat-purchase outcomes.
- Keep buyer and creator data permissioned and access-controlled.

### Out of scope
- Building a custom checkout, wallet, escrow, or payout system.
- Holding buyer funds.
- Automated product execution or automated security certification.
- Public self-serve creator publishing at scale.
- AI recommendations, real-time chat, mobile apps, subscriptions, and enterprise features.

### Pilot completion evidence
The pilot is complete only when the experiment outputs in [the market validation plan](../strategy/market-validation.md) are recorded, including actual outcomes and limitations. Interview counts and target transactions are goals, not claims that they have occurred.

## 5. Productized MVP — bounded inquiry-first candidate

This is the approved bounded inquiry-first productized MVP scope. It excludes checkout, payouts, and platform-managed delivery. Implementation still requires minimum buyer/supply evidence, a viable operating model, and the separate authorization gates below.

### A. Public discovery
- A curated public catalog containing only listings that have passed the defined review and separate publication steps.
- Product detail pages showing the buyer-relevant problem/use case, creator's approved public identity, current version, declared stack/compatibility and limitations, authoritative license reference, price or quote basis where supplied, documentation/demo links, maintenance status, delivery approach and support boundary.
- One evidence-led initial category; only add category/technology filters when the selected listing data is sufficiently complete and comparable.
- Distinguish creator declarations, platform listing review, and any separately documented independent technical verification. Do not imply that review certifies code quality, security, compatibility or production safety.
- A product-specific **Ask the creator / Send inquiry** action. Do not label it Buy, Purchase, Request to buy, or imply a reservation or commercial commitment.

### B. Buyer workflow
- Buyer must authenticate before creating an inquiry; guest/anonymous inquiry is disabled in this release.
- Buyer submits a structured, product-specific inquiry using only the minimum fields needed to understand the intended use, relevant stack/version, question or requested next step, and optional timeframe.
- Product identity is bound by the server from the product context. The buyer's private contact details are not disclosed to the creator by default.
- Buyer can view their own inquiry, persisted status, and attributable buyer-visible responses in a private history view.
- Communication is asynchronous and persisted. Email may prompt the user to return, but the application record remains authoritative; no real-time chat is included.
- The inquiry starts a conversation only. Any later license agreement, purchase, invoice, delivery or implementation is arranged separately by the parties under terms and processes outside the MVP. The platform must not represent an inquiry as an order, purchase, payment, license grant or delivery entitlement.

### C. Creator workflow
- A user may receive creator capability only through the explicit operator grant process; signup or profile completion alone does not grant it.
- Authorized creators can maintain a minimum public profile and create/edit their own listing drafts.
- A category-specific listing form captures product identity/use case, version, supported environment, material dependencies/limitations, ownership and distribution-rights declaration, authoritative license reference, price/quote basis, documentation/demo, delivery approach, maintenance and support boundary.
- Creators submit an immutable listing revision for review, see status and actionable change requests, and resubmit a new revision where needed.
- A separate authorized publisher makes only the approved revision public.
- Creators can see and respond only to inquiries currently routed to listings they are authorized to manage. Replies are attributed; creators cannot see unrelated buyer inquiries or internal operator notes.

### D. Operations workflow
- Restricted, least-privilege access with distinct reviewer, publisher, support and account/capability administration duties; resource-level conflict checks apply.
- Assigned listing review queue with request-changes, approve, reject and escalation outcomes; publication remains a separate action.
- Record rights/ownership review outcomes and private evidence references without presenting creator declarations as independent verification.
- Suspend/unpublish listings and apply the approved disposition to affected open inquiries.
- Provide assigned inquiry/support intervention through a dedicated operations interface or a demonstrably controlled existing process with access checks, assignment, audit and escalation.
- Record abuse, rights complaint, appeal and takedown cases; do not include order, refund or payment operations in this no-checkout MVP.
- Audit privileged decisions, sensitive access and workflow transitions.

### E. Trust and security minimum
- Server-side authentication and resource-level authorization; deny by default and recheck current grants, assignment, relationship, workflow state and conflicts on each protected action.
- Secure account recovery and session revocation controls.
- Ownership/distribution-rights declaration and authoritative license reference required before listing publication; review is not a technical certification.
- Report/takedown path, named accountable support owner and backup, and workable escalation before live inquiry intake.
- Private buyer inquiry data, creator evidence and operator notes remain access-controlled; buyer contact details are not disclosed to creators by default.
- No untrusted package execution in production or on primary developer workstations. Product file upload and platform-managed downloads are excluded from this MVP; use safe external documentation/demo links subject to link policy.
- Data minimization, jurisdiction-appropriate privacy notice and retention rules, notification controls, secrets management, logging redaction, audit, backup/recovery and incident procedures before public launch.

## 6. Explicitly deferred from this MVP

These capabilities are outside this MVP. Adding any of them later requires an explicit scope change, relevant product/legal/security review, and separate approval:
- Checkout, payment collection, orders, invoices, entitlements, managed software downloads, wallets, escrow, platform-held funds, payouts, refunds and chargeback processing.
- Buyer/creator direct contact disclosure, guest inquiry, inquiry attachments and real-time chat.
- Implementation-service contracting, project management, milestone tracking and service payments.
- Multiple initial product categories beyond the selected wedge.
- Native iOS/Android apps.
- AI product matching or code analysis.
- Advanced full-text search infrastructure and complex recommendation ranking.
- Product comparison workspaces, collections, and wishlists.
- Automated independent verification or execution of submitted software.
- General-purpose code hosting, CI/CD, package registry, or runtime hosting.
- Creator subscriptions, premium listing plans, coupons, and recurring billing.
- Enterprise organizations, approvals, budgets, private catalogs, SSO, and procurement.
- Multi-currency automated payouts across many countries.
- Broad analytics dashboards; capture only the events and economics needed to evaluate the MVP.

## 7. End-to-end acceptance criteria

A productized MVP is not accepted merely because individual screens exist. The selected launch workflow must pass the relevant end-to-end criteria below.

### Discovery and evaluation
- A visitor can find and open a published product in the selected category.
- The listing clearly identifies creator, product/version, supported environment, license, price or quote process, delivery, support, and known limitations.
- Missing or unverified claims are not presented as established facts.
- A visitor cannot access drafts, rejected listings, private creator data, or unpublished evidence.

### Creator publishing and moderation
- A creator can submit a listing with the required fields and rights declaration.
- A reviewer can request changes, approve, reject, or suspend the listing.
- Only an authorized reviewer can change publication status.
- Every decision records actor, timestamp, reason, and relevant evidence reference.
- A suspended or unpublished listing is no longer discoverable through public catalog routes.

### Inquiry and communication
- A buyer can submit a product-specific inquiry with enough context for qualification.
- Only authorized parties can view the inquiry and its attachments/details.
- Rate limits and abuse reporting exist.
- Communication does not expose private buyer contact data beyond the approved workflow.

### Commerce and delivery — excluded from this MVP
- No checkout, payment state, order, invoice, entitlement, license acceptance-at-purchase, platform-managed download or payout is implemented or implied.
- Any later commerce release requires its own seller/merchant, jurisdiction, provider, consumer, tax, refund, dispute, entitlement and delivery decisions and acceptance tests.

### Operations and security
- Buyer, creator, support, reviewer, finance, and admin permissions are tested for both allowed and denied actions.
- A user cannot access another user's orders, inquiries, or downloads by changing an identifier.
- Sensitive admin actions are auditable.
- Uploads are quarantined and are never executed in trusted production environments.
- Secrets and sensitive payment/personal data do not appear in logs or source control.
- Backup restoration and incident escalation are documented and tested before a paid public launch.

### Buyer outcome
- A target buyer can discover a relevant published listing and evaluate its declared fit and license information.
- An authenticated buyer can submit and track a product-specific inquiry.
- The authorized creator or operations owner can respond through the controlled workflow.
- The next step and responsibility are clear; any purchase or integration outcome is outside this productized MVP and is not claimed as completed by the platform.

## 8. Release gates

| Gate | Required evidence | Outcome if not met |
|---|---|---|
| G0 — Problem validation | Repeated concrete buyer problem, qualified requirements, evidence of current cost or spend | Continue discovery or change wedge |
| G1 — Supply validation | Real candidate products, credible ownership/license evidence, documentation, creator availability | Do not open creator self-publishing |
| G2 — Inquiry operating feasibility | Jurisdiction/privacy review for inquiry data and communications; clear platform role, contact-disclosure policy and support ownership | Keep intake closed; continue controlled validation without live public inquiries |
| G3 — Trust operations | Moderation, takedown, verification language, support owner, incident escalation | Do not publish open submissions |
| G4 — Technical readiness | Threat controls implemented and tested for included features; restore/recovery and monitoring | Do not launch affected capability |
| G5 — Inquiry outcome validation | Qualified inquiries, useful creator responses, buyer next-step outcomes, response effort and evidence of buyer value | Iterate or stop before adding commerce or expanding the catalog |

Passing a gate requires documented evidence and an accountable reviewer. A target count alone is not proof.

## 9. Success metrics

Measure a small set tied to the buyer outcome:
- Number of qualified buyer requirements.
- Time from requirement to relevant shortlist.
- Shortlist-to-demo/inquiry and inquiry-to-purchase conversion.
- Paid transactions and successful integrations.
- Time from purchase to working integration.
- Refund, dispute, and failed-integration reasons.
- Creator response and fulfillment time.
- Verification, support, and matching hours per transaction.
- Actual marketplace revenue and contribution margin where applicable.
- Repeat buyer behavior and repeat creator participation.

Separate actual results from targets, estimates, and expressions of interest.

## 10. Dependencies and unresolved decisions

- Validated buyer problem and initial product category.
- Evidence from buyer and creator interviews.
- Creator ownership and distribution rights.
- Launch countries and jurisdiction-specific legal/privacy requirements.
- Initial operating jurisdiction and privacy/legal requirements for public inquiry intake.
- Named support owner, backup, assignment and escalation coverage.
- Exact buyer inquiry fields, creator-visible information and reply channel.
- Whether creator-managed/external delivery information is sufficient for the selected category; platform-managed downloads are excluded.
- Seller/merchant-of-record, payment provider, refunds, disputes and payout feasibility only if a later commerce release is proposed.
- Verification scope and available reviewer capability.
- Support capacity and incident ownership.

## 11. Current working direction — MVP definition and architecture discovery

**Status of this direction:** the inquiry-first product boundary is approved; architecture, implementation and launch remain unapproved.

The approved inquiry-first MVP scope establishes the product boundary for the next definition and architecture-discovery work. The 30-day interview and transaction targets remain useful validation goals, but completing every target is not a prerequisite to begin reversible architecture discovery or prepare implementation specifications.

Do not confuse these milestones:
- **MVP definition:** decide the smallest coherent buyer/creator/operator workflow and its acceptance criteria.
- **Architecture discovery:** map domains, data, permissions, trust boundaries, integration constraints, and compare reversible technology options.
- **Architecture freeze:** approve the consequential technical and operational decisions required for implementation.
- **Public launch readiness:** satisfy legal, payment, security, support, privacy, recovery, and operational requirements for the actual launch scope.

### Working release shape to evaluate

The following describes the approved first-release workflow boundary; detailed feature contracts and implementation specifications remain subject to their own review:

**Core first-release workflow**
1. Public visitor discovers a small, curated set of published listings in one evidence-led category.
2. Visitor evaluates a product detail page with creator identity, version, declared compatibility, authoritative license reference, price/quote basis where supplied, documentation/demo, delivery approach, support boundary and limitations.
3. Buyer authenticates and submits a structured product-specific inquiry; guest inquiry is disabled.
4. Creator submits a listing revision, receives review feedback and responds only to inquiries routed to their currently authorized listing.
5. Operations reviews rights/license declarations, separately approves and publishes listings, handles assigned support/takedown work and records privileged actions.
6. Buyer and creator follow the persisted inquiry and next action through a controlled, auditable, asynchronous workflow.

**Explicit MVP boundary**
- The platform ends its core workflow at an accountable inquiry and response/next-step handoff. It does not execute or represent a purchase, grant a license, collect funds, deliver software, or manage implementation.
- Buyer contact details remain private by default; platform-mediated communication is the baseline pending explicit privacy approval.
- No checkout, orders, entitlements, platform-managed downloads, creator payouts, guest inquiries, attachments, real-time chat, organization workspaces or implementation project management.
- Any later commerce or delivery capability requires a separate scope and approval; it is not a hidden conditional feature in this release.

**Not required merely to call the release an MVP**
- Wallet, escrow, platform-held funds, complex payout orchestration.
- Native mobile applications, real-time chat, AI matching, advanced recommendations.
- Enterprise organizations, team approvals, private catalogs, SSO.
- Automated code execution or automated security certification.
- Broad creator analytics, subscriptions, coupons, and complex service project management.

### Validation proportionality

Pre-MVP research is optional and is not a prerequisite to architecture discovery, implementation planning, or building the approved inquiry-first MVP. The proposed interview, creator-recruitment, product-candidate, paid-purchase and integration targets are learning goals—not build gates. Do not claim the buyer problem, creator supply or category has been validated when it has not.

For the first build, use a narrow provisional category/taxonomy and a manually curated catalog. Record category, supply and buyer assumptions explicitly; keep them easy to revise. Only publish actual listings after the relevant creator identity, rights/license declarations and review requirements have been addressed.

The following remain genuine readiness requirements for the capabilities they govern:
- Minimum server-side resource/action and field-level authorization rules for the included workflows.
- A workable inquiry and next-step handoff that does not imply purchase, license grant, delivery or integration.
- Defined support ownership and escalation before live public inquiry intake.
- Applicable jurisdiction-specific privacy/legal review before live public inquiry intake.
- Security, abuse, audit, recovery and operational controls proportionate to the actual release.
- Team, budget and delivery constraints sufficient to make a responsible, reversible technical plan; where unknown, document assumptions rather than inventing facts.

### Immediate sequence

1. Preserve the approved scope in decision 0005; change it only through a formal scope decision.
2. Complete the minimum inquiry, listing, publication and support workflow contracts and resource/field authorization rules.
3. Use provisional category/taxonomy assumptions and manual catalog curation; do not wait for interviews or creator recruitment.
4. Reconcile only required MVP screens against the mockup register and complete responsive, interaction, accessibility and error-state specifications.
5. Complete architecture discovery, document reversible assumptions and record consequential technical choices as ADRs.
6. Complete applicable legal/privacy, support, security and operational readiness before live public inquiry intake.
7. Obtain explicit implementation authorization, then build the approved vertical slices.

No application implementation, production stack selection, infrastructure procurement, or payment-provider commitment is authorized by this working direction.

## 12. Related documents

- [Product requirements document](prd.md)
- [Feature map](../features/feature-map.md)
- [Proposed user journeys](user-journeys.md)
- [Market validation plan](../strategy/market-validation.md)
- [System design](../architecture/system-design.md)
- [Threat model](../architecture/threat-model.md)
- [Risk register](../architecture/risk-register.md)
