# MVP launch and operating policy decisions

**Status:** Accepted — product owner approval recorded; control-owner follow-through remains  
**Version:** 0.1  
**Date:** 2026-12-01  
**Decision IDs:** D-08–D-14  
**Scope:** Notifications, retention/deletion, public creator profile, initial listing category/fields, license presentation, launch jurisdictions, and support ownership  
**Authority:** This proposal is not an approved ADR, launch authorization, architecture freeze, or implementation authorization.

## 1. Context

D-01–D-07 are accepted at product-policy level. The next unresolved decisions determine what the inquiry-first MVP may safely disclose, collect, promise, and operate. The recommendations intentionally avoid choosing vendors, inventing legal retention periods, or assuming that Maketrail can support payments or multiple jurisdictions at launch.

## 2. D-08 — Notification policy

### Proposed decision
Use asynchronous notifications as delivery hints; persisted marketplace state remains authoritative. For the initial inquiry workflow, email is the leading candidate channel, but no provider or delivery guarantee is selected.

- Send only the minimum content needed to prompt a recipient to return to Maketrail.
- Do not include full inquiry messages, private buyer contact details, credentials, attachments, or sensitive moderation details in notification content.
- Links must lead to authenticated destinations that re-check current authorization; possession of a link is not access.
- Notification retries must not create duplicate inquiries, messages, or workflow transitions.
- Record delivery attempts and outcomes without treating provider acceptance as proof that a person read the message.
- Define essential/service notifications separately from optional marketing messages and respect applicable consent and preference requirements.

### Consequences and gate
The product needs notification preferences/consent rules appropriate to the selected jurisdiction, a recoverable delivery-failure experience, and an accountable sender identity. Provider selection and production sending remain blocked on jurisdiction, privacy, security and operational review.

## 3. D-09 — Retention, deletion and legal hold

### Proposed decision
Do not adopt one universal retention period. Define retention by record class and documented purpose before collecting production personal data.

At minimum, separately assess:
- Account and authentication/security records.
- Creator applications, capability grants and rights declarations.
- Listing revisions, review decisions and evidence.
- Buyer inquiries, messages and contact data.
- Support, moderation, complaints and takedown records.
- Audit/security events and notification delivery metadata.
- Backups, exports and derived/search/cache projections.

For each class, document purpose, data owner, access, retention trigger, deletion/anonymization behavior, backup expiry, legal/contractual basis, and exceptions. A legal hold or active dispute may suspend ordinary deletion only where authorized and recorded. Deletion of an account must not silently destroy evidence that must lawfully be retained, nor justify keeping unrelated personal data indefinitely. Derived copies and backups need a documented expiry/deletion process.

### Consequences and gate
Privacy/legal review must determine applicable periods and exceptions for the actual operating jurisdictions. Engineering must not hard-code arbitrary periods based on this proposal.

## 4. D-10 — Minimum public creator profile

### Proposed decision
Publish only the minimum fields that help a buyer understand who is offering the product and assess relevant experience. Keep account identity, private contact details, authentication data, application evidence and internal trust notes private.

Candidate public fields, subject to product/privacy review:
- Display name or approved creator/studio name.
- Short biography or capability summary.
- Public portfolio/site links supplied by the creator.
- Relevant product/technology experience claims, clearly attributed to the creator.
- Publicly listed products and their current publication status.

Do not require a home address, personal phone number, government ID, legal name, or organization registration as a default public-profile field. Do not label a creator as “verified” merely because capability was granted or a profile was reviewed. Public identity and any independently verified claim must be distinct.

### Consequences and gate
The profile form and public profile must use an explicit field-level visibility classification. Exact fields and any display-name rules require product and privacy approval before the profile contract is frozen.

## 5. D-11 — Initial category and listing requirements

### Proposed decision
Launch with one narrow initial product category selected from actual reachable creator/product candidates and a concrete buyer use case. Do not launch a generic catalogue or require a broad universal listing form.

Choose the category only when:
1. At least a small, credible set of candidate products can be listed with a clear rights/license path.
2. A real buyer problem and evaluation criteria are understood.
3. The category can be described and filtered without misleading compatibility claims.
4. Operations can review the necessary claims and evidence with available capacity.

Require only information essential to evaluate that category: product identity and use case, current version, supported environment/stack, material dependencies and limitations, license/rights declaration, price or quote basis, delivery method, documentation/demo where available, maintenance status, and support boundary. Optional information stays optional. A draft may be saved incomplete; submission explains only the category-specific blockers.

### Consequences and gate
Product must select the initial category and publish a category-specific required/optional field matrix before the listing form is frozen. This decision does not claim any category has already been validated.

## 6. D-12 — License presentation and platform terms

### Proposed decision
The listing must identify the creator-declared license and link to or reproduce the authoritative license terms accurately. A platform-written summary may aid discovery but must be clearly labeled as a non-authoritative explanation and must not replace the license text.

- Distinguish product license from implementation services, support, maintenance and any separate agreement.
- Capture the exact license identifier/version or authoritative text/reference associated with the submitted listing revision.
- Material license changes require a new listing revision and review before publication.
- Do not imply that Maketrail grants rights the creator does not hold or guarantees legal sufficiency.
- Platform terms must separately address creator authority, submitted content, marketplace display, complaints/takedowns, buyer conduct and the platform's role.

### Consequences and gate
Obtain qualified legal review of creator terms, buyer-facing language, license display and complaint/takedown procedures for the launch jurisdiction. No legal warranty or universal license compatibility claim is approved by this proposal.

## 7. D-13 — Launch jurisdiction and operating model

### Proposed decision
Do not assume a global transactional launch. Select and document an initial operating jurisdiction/corridor only after reviewing where the platform operator and intended creators/buyers are located and what the MVP actually does.

Before enabling live public inquiries or any transaction capability, identify:
- The legal entity/operator and accountable contracting party.
- Whether Maketrail acts only as a discovery/communications intermediary or also as seller, agent, marketplace facilitator, reseller, payment recipient, or service provider.
- Applicable privacy/data-processing, consumer, marketing/communications, IP/takedown, tax, sanctions and recordkeeping obligations.
- Where personal data is processed/stored and which processors receive it.
- Complaint, refund/dispute and law-enforcement contact processes as applicable.

The inquiry-first workflow does not authorize payment collection, escrow, custody of funds, payouts, tax calculation, or cross-border sales. Any commerce corridor requires a separate decision covering seller onboarding, provider availability, fees, refunds, chargebacks, tax, sanctions, consumer rights and payout operations.

### Consequences and gate
Business owner, privacy/legal and finance/operations must approve a jurisdiction-specific operating model before launch. If that review is not complete, keep the product in a controlled non-transactional validation mode and do not represent it as a globally available marketplace.

## 8. D-14 — Support ownership and response expectations

### Proposed decision
Assign a named accountable operations owner for buyer inquiries, creator questions, rights complaints, takedowns and escalations before accepting live inquiries. A small team may share execution, but accountability and assignment must be explicit.

- Define intake categories, severity, assignment, escalation and handoff.
- Ensure sensitive cases are routed to authorized staff and follow D-04/D-06 access rules.
- Publish support hours and response-time expectations only when capacity and coverage are demonstrated.
- Acknowledge receipt without promising resolution time where none is supportable.
- Define a safe path for creator non-response, buyer follow-up, rights complaints and urgent safety/legal reports.
- Review queue age and unresolved cases operationally; do not silently abandon inquiries.
- Keep support notes separate from buyer/creator-visible messages and restrict them by assignment.

### Consequences and gate
A named owner, backup, escalation route and workable operating procedure are required before live inquiry intake. No SLA is approved by this proposal.

## 9. Approval record

| Decision | Proposed result | Status |
|---|---|---|
| D-08 | Minimal asynchronous notifications; email candidate only; no provider/guarantee selected | Approved by product owner — 2026-12-01; privacy/legal and operations follow-through remains |
| D-09 | Record-class retention/deletion with documented exceptions and legal hold | Approved by product owner — 2026-12-01; actual schedules require privacy/legal and operations approval |
| D-10 | Minimal explicit public creator profile; private account/evidence data excluded | Approved by product owner — 2026-12-01; final field disclosure requires privacy review |
| D-11 | One evidence-led initial category and category-specific required fields | Approved by product owner — 2026-12-01; category selection still requires evidence |
| D-12 | Creator-declared authoritative license separated from explanatory summary and service terms | Approved by product owner — 2026-12-01; legal review remains a launch gate |
| D-13 | Jurisdiction-specific operating model; no assumed global commerce | Approved by product owner — 2026-12-01; jurisdiction-specific legal/business determination remains open |
| D-14 | Named accountable support owner; no unsupported SLA | Approved by product owner — 2026-12-01; named owner and operating procedure remain to be assigned |

**Approver:** Product owner  
**Approval date:** 2026-12-01  
**Approval scope:** D-08–D-14 approved as written at product-policy level. Named control owners must complete privacy/legal, business, operational and evidence-dependent follow-through before production use.  
**Amendments:** None recorded

Approval must be explicit for each decision. If a decision is amended, record the agreed wording and any owner-specific conditions. Approval of D-08–D-14 would not itself authorize implementation, production data collection, public launch, payments, or architecture selection.

## Related source documents

- [Cross-feature contract review](../architecture/feature-contract-review.md)
- [MVP scope](../product/mvp-scope.md)
- [User journeys](../product/user-journeys.md)
- [Identity and access](../features/identity-and-access.md)
- [Public catalog and product detail](../features/public-catalog-and-product-detail.md)
- [Creator listing publishing and review](../features/creator-listing-publishing-and-review.md)
- [Buyer–creator product inquiry](../features/buyer-creator-product-inquiry.md)
- [Decision 0003 — approved trust operations and access control](0003-trust-operations-and-access-control.md)
