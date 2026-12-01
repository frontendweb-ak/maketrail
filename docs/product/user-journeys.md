# Maketrail MVP end-to-end workflows

**Status:** Working workflow definition — approved MVP scope and product-policy decisions reconciled; detailed workflow and authorization contracts remain open  
**Version:** 0.2  
**Last updated:** 2026-12-01  
**Scope source:** [MVP scope](mvp-scope.md)  
**Decision owner:** Product (to be assigned)

These workflows describe the approved inquiry-first MVP boundary and incorporate product decisions 0002–0006. They remain business-level workflows, not route contracts, UI specifications, API contracts, or implementation-ready authorization rules. Commerce and implementation-service management are excluded from this release.

## 1. Buyer discovers, evaluates and inquires

**Actor:** Public visitor, then authenticated buyer.

1. A visitor enters the curated marketplace or opens a shared published-product link.
2. The visitor browses only currently published listings and uses only reliable, supported filters.
3. The visitor opens a product detail page and evaluates the creator, current version, declared compatibility and limitations, authoritative license, price/quote basis, documentation/demo, delivery approach, maintenance and support boundaries.
4. If interested, the visitor signs in or creates an account. Inquiry creation is authenticated-only; guest inquiry is excluded.
5. The buyer submits one required question/message. Intended use, stack/version and coarse timeline are optional. The buyer's display identity is their chosen in-platform display name, or the neutral label “Buyer” if none is set. Legal identity, email, phone and budget are not included in the creator-facing inquiry by default.
6. The system persists the inquiry and initial message, confirms submission, and routes it to the currently authorized creator. The buyer can see only their own inquiry and its authorized responses.
7. Buyer and creator continue asynchronously. State reflects the next responsible actor. Minimal notifications may prompt a return to the authenticated workspace; persisted inquiry state remains authoritative.
8. The buyer may close a completed conversation or withdraw/retract the inquiry. These are distinct actions; both end ordinary party messaging. Only Closed may be reopened by authorized support under policy; Withdrawn is terminal for ordinary party messaging.
9. The inquiry ends with a clear next step outside the platform if the parties choose to proceed under separately agreed terms. The MVP does not take payment, create an order, grant a license, deliver software, or manage implementation.

**Success outcome:** The buyer can evaluate a legitimate listing, ask a private product-specific question, receive an attributable response, and understand the next step without mistaking an inquiry for a transaction.

**Failure/recovery cases:** No suitable listing; missing/unclear license; unsupported or stale compatibility claim; product becomes suspended; creator does not respond; invalid/abusive message; account recovery issue; notification delivery failure; creator access revoked. Each case must preserve private history and provide a safe next action.

## 2. Creator onboarding and listing publication

**Actor:** Individual developer or studio representative using one human account.

1. The person creates an account and requests creator capability; signup or profile completion does not grant publishing access.
2. An authorized onboarding operator checks reachable account/basic profile, rights-authority declaration, contact route and acceptance of creator terms/IP rules. This lightweight eligibility check is not ownership certification or KYC/KYB.
3. If granted creator capability, the creator creates a private draft and supplies the category-relevant product, version, compatibility, license, price/quote, delivery, maintenance, limitations and support information.
4. The creator may save an incomplete draft. Before submission, they affirm their authority to distribute/license the product and the accuracy of the submitted revision.
5. Submission captures an immutable revision. The assigned, non-conflicted reviewer checks completeness, rights/license declarations, claims and policy compliance, then requests changes, rejects, or approves that exact revision with an attributable reason.
6. Approval does not publish. A separately authorized, non-conflicted publishing actor publishes the exact approved revision after checking current eligibility and suspension state.
7. The creator sees review/publication status and safe feedback. A requested change creates a new revision; the currently published revision remains unchanged until a later revision is reviewed and separately published.
8. Creator capability may be restricted or revoked independently of account login. The creator loses access to protected creator resources on subsequent server-authorized requests.

**Success outcome:** A creator with an explicit capability grant can submit a rights-declared listing and understand review and publication outcomes.

**Failure/recovery cases:** Eligibility not granted; incomplete submission; rights evidence insufficient; license conflict; misleading/prohibited claim; requested changes; rejection/appeal; suspension/takedown; creator capability revoked; account compromise.

## 3. Operations, support and moderation

**Actors:** Assigned listing reviewer/publisher, assigned support operator, authorized trust/operations decision-maker.

1. A reviewer handles only assigned submissions and evidence, checks resource-level conflicts, and records a decision against the immutable revision.
2. A separate authorized publisher performs publication. Review approval and publication are distinct; a person may hold both capabilities but cannot perform a conflicting action on their own/authored/materially contributed resource.
3. A support case is created for buyer/creator reports, rights complaints, access changes, moderation escalations or inquiry routing failures. Case status is distinct from the six buyer–creator inquiry states.
4. Each active support case has one eligible assignee. Assignment/reassignment is reasoned and audited; support sees only the assigned case and minimum necessary linked data. Support does not impersonate a party or rewrite messages.
5. On a rights, legal, safety, security, fraud or creator-access suspension, the listing is removed from public discovery, new inquiries are blocked, and affected open inquiries move to assigned support. For temporary non-risk unavailability, an eligible creator may continue an existing inquiry with a neutral explanation. Ambiguous/mixed cases default to support review.
6. If creator capability/account/listing relationship is revoked or changed, former creator access is revoked. Open inquiries route to assigned support. A successor receives no history by default; any later access requires explicit, audited, scoped reassignment and privacy/legal review.
7. Support may close or reopen cases and may transition an inquiry only under assigned permissions, with a reason and audit. Emergency restrictions are attributable and reviewable; restoration requires resolution of the restriction and fresh review/publication where material content or rights changed.
8. Rights complaints, appeals and takedowns are preserved and handled under the selected jurisdiction's reviewed process. No unsupported legal conclusions or response-time promises are made.

**Success outcome:** Listing publication, inquiry continuity, access changes and complaints are handled by accountable, non-conflicted people with least-privilege access and preserved history.

**Critical controls:** No self-review or conflicted publication; no automatic historical inquiry transfer; no routine unrestricted administrator browsing; no execution of submitted software in trusted environments.

## 4. Explicitly out of scope for this MVP

- Checkout, payment collection, refunds, chargebacks, commissions, seller onboarding for payments and payouts.
- Orders, invoices, entitlements, paid downloads, managed artifact delivery or platform-held funds.
- Implementation-service contracting, milestone/project management or service payments.
- Buyer organizations/team workspaces, guest inquiry, real-time chat and attachments.
- Automated code execution, hosting, certification or broad independent verification.

These capabilities require separate scope and operating decisions; they must not appear as completed workflows or implied promises in MVP screens.

## Cross-journey requirements

- Clear identity, explicit capabilities and resource-level authorization.
- Published listing revision is authoritative for public reads; private revisions and evidence never leak.
- Inquiry and support-case lifecycles are separate, attributable and auditable.
- Buyer contact/account identity is private by default; creator sees the approved buyer display name and inquiry content only.
- Notification delivery is asynchronous and minimal; persisted business state is authoritative.
- Every workflow has accessible loading, empty, error, denied and recovery states.
- No unsubstantiated ratings, sales, downloads, verification badges, creator commitments or quality claims.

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

These are approved business-policy rules; detailed implementation controls remain to be specified and tested:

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

The approved inquiry contract defines status by the next responsible actor:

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

Resolved by approved decisions and not to be reopened without new evidence/formal change:
- Inquiry is authenticated-only; no guest path (approved MVP scope, decision 0005).
- Creator-facing buyer identity is a buyer-chosen in-platform display name or neutral “Buyer”; no default contact disclosure (decision 0006 and approved policy).
- Close and Withdraw are distinct buyer actions; Withdrawn is terminal for ordinary party messaging (decision 0006).
- Initial inquiry requires only a message/question; intended use, stack/version and coarse timeline are optional; no budget/contact fields (decision 0006).
- Listing approval and publication are separate; inquiry states represent next responsible actor; creator decline closes with a safe reason (decision 0002).
- Risk-based suspension, explicit creator capability grant, scoped historical inquiry reassignment and per-resource staff conflict controls (decision 0003).
- Minimal asynchronous notifications, record-class retention, minimal public creator profile, evidence-led category selection, authoritative license presentation, jurisdiction-specific operating model and named support accountability (decision 0004).

Still open and gated:
1. Select the actual initial category and produce its required/optional field matrix from buyer and creator evidence.
2. Identify real candidate listings and verify credible rights/license, documentation and delivery paths; do not treat desk research as qualification.
3. Select the launch jurisdiction/corridor and complete qualified privacy/legal review for the actual data and communications model.
4. Assign a named support owner and backup, confirm coverage/escalation contacts, and demonstrate the support walkthrough before live inquiry intake.
5. Define actual record-class retention schedules and legal-hold/deletion procedures with qualified privacy/legal advice.
6. Select notification provider/sender and consent/preferences only after jurisdiction, privacy, security and deliverability review.
7. Complete feature-level resource/action and field-disclosure authorization, including exact reviewer/publisher/support assignments and negative tests.
8. Reconcile the MVP screen set with the mockup register and complete implementation-ready responsive, interaction, accessibility and failure-state specifications.
9. Confirm team, budget and delivery constraints before technology/deployment decisions.
10. Obtain explicit implementation authorization after the relevant feature, security, architecture and operational gates pass.

## 13. Workflow acceptance criteria for the next review

The workflow definition can be considered ready for implementation specification when:
- Buyer, creator, and operator happy paths are unambiguous.
- Every private resource has an explicit owner/authorized audience.
- Listing and inquiry states, transitions, and failure paths are documented.
- Listing approval and independent verification are clearly separated.
- Inquiry-first baseline is distinguished from conditional commerce.
- The minimum screen set is mapped to existing mockup IDs without changing their approval statuses.
- Open decisions have an owner and a clear resolution gate.
- Product, security, and operations owners have reviewed the workflow.

Product policies D-01–D-14 are approved in [decisions 0002–0004](../decisions/README.md); the inquiry-first MVP scope is approved in [decision 0005](../decisions/0005-inquiry-first-mvp-scope.md); inquiry contract defaults are approved in [decision 0006](../decisions/0006-inquiry-contract-defaults.md). The remaining work is implementation-level workflow, authorization, evidence and operating readiness—not another round of product-policy approval.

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

The approved MVP scope requires authenticated-only inquiry creation and excludes guest inquiry. Decisions 0002 and 0006 approve the inquiry state semantics, creator decline, buyer display identity, Close/Withdraw distinction and minimal form fields. The detailed resource authorization and field-disclosure implementation contract remains in [COMMS-003](../features/buyer-creator-product-inquiry.md); do not reintroduce guest inquiry, budget collection or buyer contact disclosure through screen copy or implementation.
