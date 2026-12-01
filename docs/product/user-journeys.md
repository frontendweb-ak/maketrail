# Maketrail MVP end-to-end workflows

**Status:** Working workflow definition — inquiry-first MVP scope approved; detailed workflow and feature contracts not approved or frozen  
**Version:** 0.2  
**Last updated:** 2026-12-01  
**Scope source:** [MVP scope](mvp-scope.md)  
**Decision owner:** Product (to be assigned)

These workflows refine the existing journey hypotheses into a candidate first-release operating model. They are not route contracts, UI specifications, API contracts, or authorization implementation. Conditional commerce steps remain excluded until the payment and seller model is approved.

## 1. Buyer discovers and evaluates a product

**Actor:** Agency owner, technical lead, or SaaS engineering lead.

1. Buyer arrives with a concrete problem or searches the catalog.
2. Buyer filters by category, stack, supported versions, price, license, and verification level.
3. Buyer opens a product detail page.
4. Buyer reviews demo, documentation, changelog, compatibility, dependencies, license, maintenance, limitations, and support.
5. Buyer compares shortlisted products.
6. An authenticated buyer submits a product-specific inquiry or requests a demo.
7. Buyer decides whether to purchase, reject, or request implementation help.

**Success outcome:** Buyer can make an informed decision without relying on unsupported quality claims.

**Failure cases:** Missing license, unclear ownership, unsupported stack, stale product, no demo/docs, creator unresponsive, unclear price.

## 2. Creator submits a product

**Actor:** Independent developer or studio.

1. Creator creates an account and profile.
2. Creator starts a product listing.
3. Creator enters product description, supported stack, versions, dependencies, demo, docs, license, pricing, delivery method, maintenance status, and support terms.
4. Creator declares ownership and distribution rights.
5. Creator submits the listing.
6. Operations reviews completeness, policy, and rights information.
7. Listing is approved, rejected, or returned with requested changes.
8. Approved listing becomes visible with an accurate publication/verification label.

**Success outcome:** A legitimate, understandable listing is available to buyers.

**Failure cases:** Rights cannot be established, license conflicts, prohibited content, missing required details, misleading claims.

## 3. Buyer purchases a product

**Actor:** Buyer with a qualified requirement.

1. Buyer selects a product and reviews its commercial terms.
2. Buyer confirms license, price, taxes/fees where applicable, delivery, and refund terms.
3. Buyer completes checkout or the approved purchase process.
4. Payment provider confirms the transaction through a trusted server-side event or reconciliation process.
5. Order and entitlement records are created idempotently.
6. Buyer receives authorized download access or delivery instructions.
7. Creator receives the order notification and applicable fulfillment details.
8. Buyer can access order and license information later.

**Success outcome:** Payment, order, license entitlement, and delivery state are consistent and auditable.

**Critical controls:** Never grant paid access based only on a client redirect. Handle duplicate, delayed, failed, and out-of-order payment events. Do not promise payouts or escrow until provider/legal arrangements are approved.

## 4. Buyer gets implementation help

**Actor:** Buyer and creator or qualified implementation partner.

1. Buyer identifies implementation needs.
2. Buyer reviews service provider, scope, deliverables, indicative price, and availability.
3. Buyer and provider agree technical requirements, access, milestones, acceptance criteria, and support responsibilities.
4. Work proceeds under an explicit agreement.
5. Buyer reviews the result against agreed acceptance criteria.
6. Support and maintenance obligations continue only as contracted.

**Success outcome:** Product purchase and implementation responsibilities are clear and the buyer reaches a working integration.

**Failure cases:** Unclear scope, incompatible environment, missing access, IP dispute, missed deliverables, ambiguous support boundary.

## 5. Operations reviews a listing

**Actor:** Marketplace moderator or verifier.

1. Reviewer opens a submitted listing and creator declaration.
2. Reviewer checks completeness, rights evidence, license, claims, and policy compliance.
3. If independent verification is requested, reviewer records the exact version, environment, checks, results, and limitations.
4. Reviewer approves, rejects, or requests changes.
5. System records reviewer, timestamp, status transition, and reason.
6. Public listing displays only the claims supported by recorded evidence.

**Success outcome:** Buyers see accurate publication and verification information.

**Critical controls:** Reviewer actions are auditable. Submitted code is untrusted and must not be executed in production or on primary application infrastructure.

## 6. Refund, dispute, or takedown

**Actor:** Buyer, creator, operations, or payment provider.

1. A report or dispute is received.
2. Operations classifies the issue: payment, delivery, license/ownership, quality claim, abuse, or support.
3. Relevant listing/order evidence is preserved.
4. Access or listing status is restricted when necessary to reduce harm.
5. The issue is handled under published terms and payment-provider rules.
6. Parties receive a clear outcome and next steps.
7. Repeated or serious violations may lead to listing removal or account restrictions.

**Success outcome:** Issues are handled consistently with evidence and an auditable record.

## Cross-journey requirements

- Clear identity and role permissions.
- Explicit product status and commercial terms.
- Versioned and traceable listing changes.
- Audit trail for moderation, verification, order, and entitlement events.
- Accessible, understandable error and recovery states.
- No unsubstantiated verification, security, compatibility, or production-readiness claims.


## 7. Proposed first-release workflow boundary

The first release should prove the repeatable path from a visitor's software need to a legitimate product inquiry and an accountable next step. It should not require a custom checkout, wallet, escrow, automated payout, or platform-hosted code delivery.

### Included in the inquiry-first baseline

- Public visitors can browse published listings and open product details.
- Product detail pages expose creator, product/version, supported environment claims, license, price or quote basis, demo/docs, delivery method, maintenance, support, and known limitations.
- Only an authenticated buyer can submit a product-specific inquiry; guest inquiry is excluded from the approved MVP scope.
- An authenticated buyer can review only their own submitted inquiries, messages and status. Visitors cannot create or read inquiries.
- A creator can create and maintain a creator profile, draft a product listing, submit it for review, and see review feedback.
- A creator can respond to inquiries routed to that creator, subject to platform policy and controlled disclosure of buyer information.
- An authorized operator can review listing completeness, rights declarations, licensing information, and policy compliance; request changes, approve, reject, suspend, or unpublish a listing; and manage inquiry/support cases.
- Publication and moderation decisions are auditable.

### Explicitly conditional, not assumed baseline

- Custom checkout, payment collection, refunds, chargebacks, commission calculation, seller onboarding, and payouts.
- Order/entitlement records and automated artifact downloads.
- Platform-managed file storage or code hosting.
- Paid implementation-service checkout or milestone management.
- Buyer organizations, team seats, approval workflows, and shared procurement.

A manually agreed acquisition outside the software workflow may be used only under a reviewed, compliant arrangement with clear contracting parties and terms. The application must not represent an inquiry as an order, an invoice as paid, or a payment as confirmed without trusted evidence.

## 8. Detailed buyer workflow

**Primary actor:** visitor or buyer evaluating a reusable software product for a real project.

1. **Enter discovery:** arrive through the marketplace home, a category/search result, or a shared product URL.
2. **Find candidates:** browse the curated published catalog. MVP filters should be limited to validated fields such as category and supported technology; do not add advanced ranking or comparison tools by default.
3. **Evaluate:** open product detail and inspect the problem solved, creator, product/version, compatibility claims, license, price/quote basis, docs/demo, delivery method, maintenance, known limitations, and support.
4. **Resolve uncertainty:** authenticate, then submit a product-specific question or request a demo. The proposed minimal form requires one message; intended use, relevant stack/version and a coarse timeframe remain optional pending category evidence. Contact details and budget are not collected in the form.
5. **Receive acknowledgement:** see a clear confirmation and reference. The inquiry follows the proposed next-actor status contract: Submitted, Awaiting creator, Awaiting buyer, Needs operator review, Closed, or Withdrawn. Message authorship is separate from status.
6. **Continue privately:** buyer can view their own inquiry and authorized responses. No other buyer can discover it by changing an identifier or URL.
7. **Decide next step:** buyer may continue discussion, decline, or proceed under separately agreed commercial terms. The MVP does not imply checkout unless that capability passes its own approval gate.
8. **Close:** buyer or authorized operator closes/withdraws the inquiry; history and relevant audit events remain available according to retention policy.

**Buyer success:** the buyer can identify a plausible product, understand the important constraints and rights, get a useful response, and know the next step without misleading purchase or verification claims.

**Buyer failure/recovery cases:** no suitable listing; missing or unclear license; unsupported stack; stale or incomplete listing; creator does not respond; invalid/abusive inquiry; email delivery failure; account recovery issue; inquiry withdrawn; product unpublished while inquiry is open. Each case needs a clear message and safe next action.

## 9. Detailed creator workflow

**Primary actor:** individual developer or small studio authorized to distribute a reusable product.

1. **Create account and creator profile:** establish the human account and creator identity. Organization/studio membership remains optional and requires a separately approved model.
2. **Start draft:** create a product listing that is private to its authorized creator until submission and approval.
3. **Provide listing information:** enter problem/use case, description, product/version, supported stack and versions, dependencies, demo/docs, license and distribution-rights declaration, price/quote basis, delivery method, maintenance status, known limitations, and support terms.
4. **Save and resume:** incomplete drafts remain private; validation errors identify missing or inconsistent required fields.
5. **Submit:** creator confirms accuracy and submits the selected listing version. Submitted content becomes read-only or revision-controlled while under review; the exact edit model is a UI/technical decision.
6. **Review outcome:** creator sees Pending review, Changes requested, Approved (not yet public), Published, Rejected, or Suspended as applicable, with a reason and safe remediation path.
7. **Revise:** when changes are requested, creator edits a new draft/revision and resubmits. Prior review decisions remain auditable.
8. **Respond to inquiries:** creator receives only inquiries assigned to their product and may respond, request clarification, or decline. Contact details are disclosed only as needed by the approved communication policy.
9. **Maintain listing:** creator can submit version/compatibility/documentation updates. Material changes may trigger re-review and must not silently overwrite historical order/license terms if commerce is later enabled.

**Creator success:** a legitimate creator can explain their product accurately, submit it for review, understand decisions, and respond to genuine buyer interest.

**Creator failure/recovery cases:** incomplete draft; rights evidence insufficient; license conflict; misleading or prohibited claim; reviewer requests changes; listing rejected/suspended; creator loses distribution rights; creator account compromised; creator cannot respond. Suspension/unpublishing must stop new discovery while preserving appropriate historical records and open-case handling.

## 10. Detailed operations workflow

**Actors:** reviewer/moderator and support operator. Finance/security responsibilities require separate permissions if payment or sensitive cases are introduced.

### Listing review

1. Reviewer opens a queued submission and sees the creator, listing revision, declarations, and evidence references needed for review.
2. Reviewer checks completeness, ownership/distribution-rights basis, license, third-party dependency notices, product claims, demo/docs, supported versions, delivery/support terms, and policy eligibility.
3. Reviewer records a decision: request changes, approve the exact submitted revision, reject with reason, or escalate/hold. Approval does not itself publish.
4. A separately authorized publishing actor publishes only the approved revision; approval alone does not make it public. A later material change may require another review.
5. Reviewer records actor, timestamp, reason, decision, and evidence reference. Public labels describe publication/review status accurately and do not imply code verification.
6. If a bounded independent verification is performed, it is a separate record with version, date, environment, checks, results, limitations, and reviewer. It is not implied by listing approval.

### Inquiry and support handling

1. Operator opens an inquiry/case queue and accesses only the records permitted by their role.
2. Operator classifies the case, assigns an owner, and records status/next action.
3. Operator may request clarification, route a product question to the relevant creator, restrict unsafe content, or close the case with a reason.
4. Operator does not silently alter buyer/creator messages or make commercial commitments on their behalf.
5. Sensitive access and high-impact actions are audited.

### Moderation, suspension and takedown

1. Receive a report, rights complaint, safety issue, policy breach, or credible abuse signal.
2. Preserve relevant evidence and open a case.
3. Apply proportionate temporary restriction where needed to prevent ongoing harm; record the reason and scope.
4. Investigate using authorized evidence only. Do not execute submitted software in production or on primary developer machines.
5. Decide restore, request changes, restrict, suspend, or remove; notify affected parties as appropriate.
6. Record appeal/escalation path, retention obligations, and any downstream impact on open inquiries or future orders.

**Operations success:** publication, inquiry routing, moderation and support are consistent, permissioned, explainable, and auditable.

## 11. Cross-workflow state and access rules

These are proposed business rules to validate before technical design:

- A listing is publicly visible only when its current revision is approved and published.
- Drafts, review evidence, private creator data, inquiries, and operator notes are never public.
- A creator may manage only their own profile/listings and inquiries explicitly routed to them.
- A buyer may access only their own inquiries and responses authorized for them.
- A reviewer may make listing decisions only within assigned reviewer permissions; support access does not automatically grant approval or financial authority.
- Suspension/unpublishing blocks new discovery and inquiry creation for that listing. Existing inquiries move to a controlled state with a clear explanation.
- A listing approval is not independent code verification, security certification, compatibility guarantee, or production-safety claim.
- Product license, implementation-service agreement, and support obligations remain distinct.
- If commerce is introduced later, order, payment attempt, provider event, refund, license snapshot, entitlement, and delivery are separate records with explicit transitions. Client-side status never establishes payment.
- Every privileged state change records actor, timestamp, reason, and relevant before/after state.

### Proposed inquiry states

The shared proposal defines status by the next responsible actor:

| State | Meaning | Typical next outcomes |
|---|---|---|
| Submitted | Inquiry and initial message are persisted; routing/eligibility processing is pending | Awaiting creator, Needs operator review, Withdrawn |
| Awaiting creator | Routed to an authorized creator; creator action is next | Awaiting buyer, Needs operator review, Closed, Withdrawn |
| Awaiting buyer | Creator/support requested information; buyer action is next | Awaiting creator, Needs operator review, Closed, Withdrawn |
| Needs operator review | Assigned support action is next | Awaiting creator, Awaiting buyer, Closed |
| Closed | Concluded with attributed reason/outcome; support may explicitly reopen to operator review | Needs operator review |
| Withdrawn | Buyer withdrew; terminal for ordinary party messaging | No ordinary transition |

Creator decline is an explicit action that closes with a buyer-visible standard reason, actor and audit event; it is not a separate state. Support may reopen Closed with a reason. Historical access is not automatically transferred after creator changes. These semantics are approved product policy under decision 0002; detailed implementation controls remain subject to security/operations review.

## 12. Remaining workflow choices and implementation gates

1. Whether buyer inquiry requires an account or a verified-email guest path; D-01–D-14 do not decide guest inquiry.
2. Which buyer contact fields are necessary and when creators can see them.
3. Whether creator-to-buyer communication is in-product, email-mediated, or operator-mediated for the first release.
4. Whether creators can publish only individual listings or require an operator-assisted onboarding step.
5. The actual initial category and its category-specific mandatory fields (D-11 selection principle is approved; category is not selected).
6. Whether price is fixed, quote-based, or both for the first release.
7. The named reviewers/support owner, actual assignment procedure, appeals process and staff operating coverage (D-07/D-14 policy direction is approved).
8. Which public verification/publication labels can be supported by actual evidence and operational capability (D-10/D-12 do not authorize a verified badge).
9. Which exact mockup screens correspond to the included workflows and which pending mockups should be deferred.
10. Whether any order/payment/delivery capability is required for a later launch corridor; no commerce is approved by D-13.

## 13. Workflow acceptance criteria for the next review

The workflow definition can be considered ready for product approval when:
- Buyer, creator, and operator happy paths are unambiguous.
- Every private resource has an explicit owner/authorized audience.
- Listing and inquiry states, transitions, and failure paths are documented.
- Listing approval and independent verification are clearly separated.
- Inquiry-first baseline is distinguished from conditional commerce.
- The minimum screen set is mapped to existing mockup IDs without changing their approval statuses.
- Open decisions have an owner and a clear resolution gate.
- Product, security, and operations owners have reviewed the workflow.

D-01–D-14 product-policy decisions are approved in [decision 0002](../decisions/0002-listing-publication-and-inquiry-workflow.md), [decision 0003](../decisions/0003-trust-operations-and-access-control.md), and [decision 0004](../decisions/0004-mvp-launch-and-operating-policy.md). The broader workflow remains proposed until the approved policies are reconciled into detailed requirements, evidence-dependent choices are made, control owners complete their work, and the MVP scope is separately approved.

## 14. Approved policy alignment — D-01–D-14

The policy baseline is approved; this workflow document is being reconciled to it, not re-opening those decisions.

- **Listing/inquiry states and publication (D-01–D-03):** reviewer approval and publication are separate; inquiry status describes the next responsible actor; creator decline closes with a standard buyer-visible reason and audit.
- **Suspension and access (D-04–D-07):** suspension blocks public discovery/new inquiries and applies risk-based support routing; creator capability is explicitly granted; former creator access is revoked with no automatic successor inheritance; staff conflicts are checked per resource and support remains assigned-case only.
- **Notifications and records (D-08–D-09):** notifications are minimal asynchronous hints (email candidate, no provider/guarantee); retention is record-class/purpose-specific with jurisdictional legal review, legal holds and derived-copy/backup expiry.
- **Public profile and listing content (D-10–D-12):** minimal explicit public creator fields; one evidence-led initial category (not yet selected); creator-declared authoritative license terms with non-authoritative platform explanation and qualified legal review.
- **Launch/support (D-13–D-14):** no assumed global launch or commerce; jurisdiction-specific operating model review precedes live public inquiry intake/transactions; a named accountable support owner and workable assignment/escalation process are required before live inquiries; no unsupported SLA.

### Explicit gates still open

- Authenticated-only versus verified-email guest inquiry and the exact buyer/contact fields disclosed to creators.
- Actual category, candidate product evidence and category-specific required-field matrix.
- Jurisdiction/corridor, operator/seller roles, privacy/legal assessment and record-class retention schedules.
- Named operations owner/backup, support assignment, escalation, appeals and capacity.
- Notification provider/channel, sender identity, consent/preferences and deliverability validation.
- Legal review of platform terms, creator terms, license display and complaint/takedown wording.
- MVP screen set and feature-level acceptance/security test approval.

These are implementation/launch gates and unresolved product choices, not a reopening of D-01–D-14 policy approvals.


## 11. Inquiry contract alignment

The approved MVP scope requires authenticated-only inquiry creation and excludes guest inquiry. The proposed detailed form, field visibility, messaging and state-transition contract is maintained in [COMMS-003](../features/buyer-creator-product-inquiry.md), section 15. That contract remains pending product-owner review; this journey document does not independently approve it. Do not reintroduce guest inquiry or buyer contact disclosure through screen copy or implementation.
