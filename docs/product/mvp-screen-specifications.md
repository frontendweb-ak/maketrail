# Inquiry-first MVP screen specification

**Status:** Screen-scope reconciliation — proposed, not approved or frozen  
**Version:** 0.3  
**Last updated:** 2026-12-01  
**Scope basis:** [MVP scope](mvp-scope.md), [end-to-end workflows](user-journeys.md), [authorization matrix](authorization-matrix.md), and [information architecture](information-architecture.md)

This document narrows the proposed inquiry-first release into task-based screens and observable behavior. It is a product/design handoff, not a final route contract, visual redesign, API contract, or implementation authorization.

## 1. Scope guardrails

The baseline covers public discovery, product evaluation, authenticated product inquiries, creator listing submission/review, creator inquiry responses, and restricted listing/support operations.

Not included by implication: checkout, orders, payment collection, entitlements, managed downloads, creator payouts, organizations, team workspaces, real-time chat, analytics dashboards, and implementation-service project management.

A product inquiry is not an order. Listing approval is not code verification. Creator-declared compatibility is not independently tested compatibility.

## 2. Reconciled screen inventory and release disposition

This is the smallest coherent **inquiry-first MVP candidate** derived from the current workflow and approved D-01–D-14 product policies. It is a proposed screen cut, not approval of the overall MVP, route contract, or implementation.

| Capability / screen | Candidate route or presentation | Disposition | Existing visual reference |
|---|---|---|---|
| Public marketplace entry | `/` | Required if this is the primary public entry; can link directly into curated catalog | `MT-MKT-001` — APPROVED / FROZEN desktop visual |
| Published product catalog | `/products` | Required; curated published listings, only reliable filters | No standalone approved catalog visual; may be a catalog state/extension of marketplace design, otherwise design a focused catalog view |
| Product detail | `/products/{slug}` | Required; evaluation, authoritative license, compatibility limits and inquiry entry | `MT-PDP-001` — APPROVED / FROZEN desktop visual; purchase-oriented elements must not imply checkout |
| Sign-in and account recovery | `/sign-in`, `/recover` | Required for authenticated buyer inquiries and private creator workspaces | No approved mockup |
| Buyer inquiry creation | Product-context form or step on `/products/{slug}` | Required; authenticated buyer only until guest path is separately decided | No approved mockup |
| Buyer inquiry list and detail | `/buyer/inquiries`, `/buyer/inquiries/{id}` | Required; buyer-owned history, private messages/status and safe actions | `MT-BUY-INQ-001` — **APPROVAL PENDING**; its current concept contains quote/order-conversion elements outside the inquiry-first baseline. Do not use as an approved visual target; a revised inquiry-only design and explicit approval are required. Detail coverage also needs confirmation |
| Creator product list | `/studio/products` | Required; drafts, submissions and published listing status | `MT-CRT-PROD-001` — APPROVED / FROZEN desktop visual |
| Creator product create/edit | `/studio/products/new`, `/studio/products/{id}/edit` | Required; guided draft, rights/license fields and submit/resubmit | `MT-CRT-001` — APPROVED / FROZEN desktop visual for the publishing concept; it is not a complete field/form specification |
| Creator submission status/detail | `/studio/submissions/{id}` or integrated submission detail | Required; immutable reviewed revision, outcome, feedback and resubmission | `MT-CRT-SUB-001` — APPROVED / FROZEN desktop visual |
| Creator inquiry list and detail | `/studio/inquiries`, `/studio/inquiries/{id}` | Required; creator-authorized routed inquiries and attributable responses | `MT-CRT-INQ-001` — APPROVED / FROZEN desktop visual; preserve its inquiry-specific scope and remove quote/order-conversion assumptions |
| Operations listing review queue/detail | `/ops/listings`, `/ops/listings/{id}` | Required; assigned review, evidence, separate approve/publish actions | `MT-OPS-001` — APPROVED / FROZEN desktop visual; publication must remain a distinct authorized action |
| Operations inquiry/support handling | Existing restricted case process or `/ops/support/{id}` | Operationally required only to the extent the approved support model needs platform intervention; a dedicated UI is conditional, not automatically a new MVP page | No approved mockup; use a controlled existing process only if assignment, access, audit, escalation and coverage are demonstrably workable |
| Public creator profile | `/creators/{slug}` | Conditional; include only if the selected category and buyer evidence show it materially improves evaluation | `MT-CRT-PROFILE-001` approval pending; do not use as a frozen target |
| Help and legal/policy content | `/help`, `/legal/*` | Required content for the actual launch scope; may be simple content pages rather than workspace screens | No visual approval assumed |

### 2.1 Explicitly deferred or not part of this screen cut

| Existing concept / screen | Disposition | Reason |
|---|---|---|
| Buyer overview/dashboard (`MT-BUY-001`) | Defer | No buyer dashboard is needed to create and track inquiries; route buyers to their intended inquiry |
| Buyer orders (`MT-BUY-ORD-001`) | Defer | No platform checkout/order capability is approved |
| Buyer product library (`MT-BUY-PROD-001`, parent mapping `MT-BUY-ACC-001`) | Defer | No entitlements or acquired-product delivery in inquiry-first baseline |
| Buyer implementation workspace (`MT-BUY-IMPL-001`) | Defer | Implementation project management is outside this baseline |
| Buyer support center (`MT-BUY-SUP-001`) | Defer as a buyer portal | No order/entitlement support model is approved; required support may be handled through the inquiry and controlled operations process |
| Creator overview/dashboard (`MT-CRT-OVW-001`) | Defer | No dashboard or earnings metrics needed; route creators to products, submissions or inquiries |
| Creator orders (`MT-CRT-ORD-001`) | Defer | No transactions/orders |
| Creator services (`MT-CRT-SVC-001`) | Defer | No service project-management workflow |
| Creator earnings/payouts (`MT-CRT-EARN-001`) | Defer | No payment, wallet or payout model |
| Creator verification dashboard (`MT-CRT-VER-001`) | Defer | No standalone verification product; listing rights evidence is handled in the submission/review workflow |
| Creator analytics (`MT-CRT-ANL-001`) | Defer | No validated analytics need or reliable baseline data |
| Creator team management (`MT-CRT-TEAM-001`) | Defer | Organization/team workspace is not required for the initial individual creator workflow |
| Creator profile editor (`MT-CRT-PROFILE-001`) | Defer as a standalone page | Collect only minimum required public identity during authorized creator setup; a separate profile workspace needs evidence and approval |
| Dedicated creator settings (`MT-CRT-SET-001`) | Defer | Only essential account/security controls need to exist; no broad creator settings area is implied |

Mockup status must be checked against the [mockup register](../design-system/mockup-register.md). This screen cut does not change any mockup's approval status. In particular, `MT-BUY-INQ-001` is recorded as approval pending; the register's stale individual approval entry has been corrected to match its approval summary. Pending visuals remain pending, and approved visuals are authoritative only for their depicted desktop scope.
## 3. Shared interaction and data rules

- Public pages render only the current published listing revision and explicitly public creator fields.
- Private workspace routes require an authenticated session and server-side resource authorization.
- Every page has loading, empty, error, access-denied, and recoverable-failure behavior appropriate to its task.
- Forms preserve safe user input across validation errors; secrets and sensitive contact data are never echoed into logs or URLs.
- Destructive or high-impact actions require clear consequences and confirmation; routine navigation does not.
- Status labels must reflect persisted server state, not optimistic client assumptions after a failed request.
- Every mutation returns a clear success or failure result and supports safe retry where appropriate.
- Email notifications may announce a change but are not the authoritative record; users can view current status in the authorized workspace.
- Do not display fabricated ratings, sales, downloads, verification badges, creator commitments, or inventory.

## 4. Screen-level requirements

### 4.1 Marketplace home and catalog

**User goal:** Find relevant published solutions quickly.

Required content and behavior:
- Explain the marketplace proposition without unsupported performance or trust claims.
- Show only currently published listings.
- Provide a catalog entry point and only the category/technology filters supported by sufficiently complete data.
- Product cards expose enough information to qualify relevance: product name, concise use case, creator, relevant technology, and price/quote indication where known.
- Empty results explain how to broaden or change the search; do not fabricate fallback inventory.
- Search/filter parameters must not reveal private or unpublished records.

Acceptance checks:
- Draft, rejected, suspended, and unpublished listings never appear in catalog, search, category results, or public detail routes.
- A product removed after a page was cached is revalidated before inquiry submission.
- No filter is shown if the underlying data cannot support reliable results.

### 4.2 Product detail

**User goal:** Decide whether the product is relevant and whether to contact its creator.

Required content and behavior:
- Problem solved, product summary, creator identity, current product/version information.
- Declared stack, versions, dependencies and compatibility limitations.
- License and permitted-use summary, with a link to the applicable terms.
- Fixed price or quote basis, clearly distinguished from an unavailable price.
- Documentation/demo links, maintenance/changelog, known limitations, delivery approach and support terms.
- Publication/review status explained without implying independent technical verification.
- Product-specific inquiry action, disabled with an explanation if the listing is not currently eligible.

Acceptance checks:
- Required evaluation facts are visible before the inquiry action.
- Creator declarations, platform review and independent verification are distinct.
- A stale or unpublished listing cannot accept a new inquiry.
- External links are safely rendered and clearly identified.

### 4.3 Authentication

**User goal:** Sign in or recover access to private inquiry and creator resources.

Required content and behavior:
- Clear sign-in, email verification if selected, and recovery paths.
- Preserve a safe return destination to the requested product/inquiry task.
- Explain restricted/suspended account states without exposing internal risk signals.
- Authentication does not automatically grant creator, reviewer, support, or administrator permissions.

Acceptance checks:
- Return URLs are allow-listed or otherwise validated against open-redirect abuse.
- Session expiry and revoked access lead to a recoverable sign-in path.
- Role and resource authorization are checked server-side after authentication.

### 4.4 Buyer inquiry creation

**User goal:** Ask a product-specific question or request a demo with enough context for a useful response.

Required fields (final required/optional status to be confirmed):
- Product reference (bound by the server from the product context, not trusted from editable client input).
- Intended use / project context.
- Relevant technology and version.
- Question or requested next step.
- Timeframe, optional unless a validated use case requires it.
- Contact/reply channel drawn from the authenticated account unless an approved alternative is adopted.

Behavior:
- Show privacy notice and explain which information the routed creator can see.
- Validate length, format, attachment policy (attachments are out of baseline unless separately approved), and abuse/rate limits.
- Prevent duplicate accidental submission through idempotent request handling or equivalent safeguards.
- Confirm submission with a reference and link to the private inquiry.

Acceptance checks:
- Anonymous/guest inquiry remains disabled until a product/privacy decision explicitly enables it.
- A buyer cannot create an inquiry for a non-published or ineligible listing.
- Buyer contact details are not disclosed to the creator by default.
- Rate limits and abuse handling do not reveal whether another user's inquiry exists.

### 4.5 Buyer inquiry list and detail

**User goal:** Track only their own requests and understand what action is needed.

List:
- Show buyer-owned inquiries with product, latest activity, current status, and last-updated time.
- Provide useful filters only if volume warrants them.
- Empty state links back to discovery.

Detail:
- Show inquiry context, product snapshot/reference, attributable messages/responses, status history appropriate for the buyer, and next safe action.
- Allow buyer withdrawal/closure only where the state policy permits.
- Never show internal review/support notes or another buyer's data.

Acceptance checks:
- Changing an inquiry ID never grants access to another buyer's record.
- Buyer sees only buyer-visible messages and fields.
- Closed/withdrawn inquiries preserve history but prevent unauthorized further replies.

### 4.6 Creator profile and product management

**User goal:** Establish a credible creator identity and manage only their own listings.

Profile:
- Minimum public identity and capability information required for the selected product category.
- Private account/contact settings remain separate from public profile fields.
- Studio/team collaboration is excluded from baseline.

Product list:
- Show each creator-owned listing with draft, submitted, changes-requested, published, suspended or rejected state as applicable.
- Provide create, edit, view feedback and resubmit actions only when allowed.
- No orders, earnings or payout panels in this inquiry-first release.

Acceptance checks:
- Creator A cannot enumerate or mutate Creator B's profile or listings.
- Public profile shows only explicitly public fields.
- Creator permissions do not imply reviewer or support permissions.

### 4.7 Creator product editor and submission

**User goal:** Submit a complete, legitimate listing for review.

Guided sections:
1. Product identity and buyer problem.
2. Product/version and technical compatibility claims.
3. Documentation, demo and supporting links.
4. License, price/quote basis, delivery and support terms.
5. Ownership/distribution-rights declaration and required evidence references.
6. Review summary and explicit submission confirmation.

Behavior:
- Save draft and resume.
- Show field-level validation and explain why a field is required.
- On submit, capture an immutable/revisioned submitted snapshot; do not let edits silently alter the version under review.
- Return a submission reference and expected next step without promising an unsupported review SLA.
- Changes requested create a new revision while preserving the prior review and evidence history.

Acceptance checks:
- Incomplete or inconsistent required fields cannot be submitted.
- Only the creator owner can edit their draft.
- Submission and resubmission are auditable.
- Approval applies only to the exact reviewed revision.
- Creator cannot approve or independently verify their own listing.

### 4.8 Creator inquiry list and detail

**User goal:** Respond to genuine inquiries routed to their own published products.

Required content and behavior:
- Show only inquiries routed to products the creator is currently authorized to manage.
- Expose only the buyer context and contact channel required to answer.
- Support attributable response, clarification request, decline where policy permits, and status progression.
- Do not expose internal operator notes or unrelated buyer/account data.

Acceptance checks:
- Creator A cannot read or respond to Creator B's inquiry.
- Revoked product access removes future access, while retention and support handling follow documented policy.
- Creator responses cannot impersonate the buyer or operator.

### 4.9 Operations listing review

**User goal:** Make a defensible publication decision using assigned evidence.

Required content and behavior:
- Queue limited to listings assigned/visible to the reviewer's permission.
- Display creator declaration, exact submitted revision, license, rights evidence references, technical claims, policy checklist and prior review history.
- Actions: request changes, approve, reject, hold/escalate, and (where separately authorized) suspend/unpublish.
- Require reason and evidence/outcome for decisions.
- Show explicit warning that listing approval is not code execution, security certification or production-safety assurance.

Acceptance checks:
- Reviewer cannot approve their own listing, including when the user also has creator access.
- Support-only users cannot publish or change rights-review outcomes.
- Every decision records actor, timestamp, target revision, reason and result.
- Public visibility changes only after the server accepts the authorized decision.

### 4.10 Operations inquiry/support case

**User goal:** Resolve an assigned inquiry or support issue without unnecessary access to private data.

Required content and behavior:
- Case assignment, issue classification, current state, relevant inquiry context, and next action.
- Access to sensitive buyer/creator fields only when justified for the assigned case.
- Operator messages/actions visibly attributed to the operator or platform.
- Escalation and closure reason where appropriate.

Acceptance checks:
- Support cannot approve listings, change rights-review outcomes, or access unassigned cases by default.
- Sensitive case access is logged with purpose.
- Operator cannot silently edit or impersonate party messages.

## 5. Cross-screen state model

The UI must use the proposed states and transitions in [end-to-end workflows](user-journeys.md) and [authorization matrix](authorization-matrix.md), not invent client-only states.

**Listing:** Draft → Submitted → Changes requested / Approved and published / Rejected; published listings may be Suspended, Restored or Archived through authorized actions.

**Inquiry:** Submitted → Awaiting creator / Needs operator review → Response received / Needs buyer information → Closed or Withdrawn, with support-only reopening under an explicit reason.

Exact labels and transition rules remain subject to product approval. Payment/order states are deliberately absent from this release baseline.

## 6. Responsive and accessibility requirements

- Treat approved desktop mockups as the visual reference only for their recorded scope; do not infer mobile layouts from desktop screenshots.
- Public discovery and product detail must reflow without hiding license, limitations, compatibility, or inquiry action.
- Creator forms must remain usable on narrow screens, with clear progress, validation, save/resume and focus management.
- Operations queue/detail must become a task-oriented mobile layout rather than a compressed wide table; desktop remains the primary review workspace unless usage evidence says otherwise.
- All controls need keyboard access, visible focus, semantic labels, sufficient contrast, and screen-reader status/error announcements.
- Preserve focus and context after validation errors, route transitions and asynchronous updates.

## 7. Dependencies and unresolved product decisions

Resolve before feature specs are approved:
1. Confirm authenticated-only inquiry or approve a verified-email guest path.
2. Approve the exact buyer fields and creator disclosure policy.
3. Choose platform-mediated messaging, email relay, or operator-mediated communication.
4. Decide whether creator onboarding is self-serve or operator-assisted at launch.
5. Select the initial product category and its mandatory listing fields.
6. Define fixed-price versus quote-only support for the initial category.
7. Assign reviewer/support roles and define appeals, escalation and suspension policy.
8. Decide whether catalog search is required at launch or curated browse is sufficient.
9. Confirm whether support case UI is needed or can be handled through an existing controlled process.

These are product/operational decisions, not reasons to start coding around assumptions.


## 8. Feature and acceptance/security coverage crosswalk

This crosswalk reuses the existing feature specifications and authorization matrix; it does not duplicate their requirements. Feature IDs are traceability references, not approval of every capability in the feature inventory.

| Screen/task group | Existing feature specification / IDs | Acceptance and security coverage to apply |
|---|---|---|
| Sign-in, recovery and protected workspace entry | `identity-and-access.md` — IDN-001, IDN-002, IDN-004 | Authentication/session recovery, role separation, revoked-session behavior, deny-by-default resource authorization, no privilege escalation, safe return destinations |
| Public catalog and product detail | `public-catalog-and-product-detail.md` — MKT-001, MKT-002 | Published-only visibility, current revision, no stale suspended listing inquiry, safe external links, no private-field leakage, no fabricated trust/commerce claims |
| Creator product list, editor and submission status | `creator-listing-publishing-and-review.md` — CRT-002–CRT-006; identity prerequisite IDN-004/CRT-001 as applicable | Creator capability grant, own-resource isolation, immutable submitted revision, reviewer conflict checks, separate approval/publication, audited decisions, safe rights/evidence handling |
| Buyer inquiry creation, list and detail | `buyer-creator-product-inquiry.md` — COMMS-003; identity prerequisite IDN-001/IDN-004 | Authenticated buyer ownership, idempotent creation, listing eligibility recheck, participant-only message visibility, no direct contact disclosure by default, no attachment/chat/quote/order assumptions |
| Creator inquiry list and detail | `buyer-creator-product-inquiry.md` — COMMS-003; creator authorization IDN-004 | Current routed creator authorization, former-creator revocation, no automatic successor inheritance, attributed responses, closed/withdrawn state enforcement |
| Operations listing review | `creator-listing-publishing-and-review.md` — CRT-005/CRT-006; OPS-001/OPS-002/OPS-003/OPS-008 | Assigned reviewer only, self-review/material-contribution conflict denial, exact revision decision, approval separate from publication, reasoned/audited action |
| Operations inquiry/support handling | `buyer-creator-product-inquiry.md` — COMMS-003; OPS-001/OPS-005/OPS-008 where applicable | Assigned-case-only access, minimum necessary fields, explicit support attribution, purpose-logged sensitive access, no impersonation, support owner/backup and escalation |

### 8.1 Minimum cross-feature negative security suite

These scenarios must carry into feature-level implementation plans. They are not evidence that tests have been implemented or run.

1. **Horizontal access:** buyer A cannot read, mutate, close or enumerate buyer B's inquiry; creator A cannot read or respond to creator B's routed inquiry.
2. **Vertical access:** buyer/creator cannot invoke reviewer, publisher, support or administrator actions by changing route, payload, role claims or client state.
3. **Revocation:** revoked creator, reviewer or support assignee loses access on the next protected server request; stale sessions, cached views and queued jobs cannot restore access.
4. **Publication race:** stale publish actions cannot publish a superseded revision, bypass suspension, or combine reviewer approval with publication.
5. **Listing eligibility:** draft, rejected, suspended or unpublished products cannot appear through direct routes, cached pages, search or background processing, and cannot accept inquiries.
6. **Inquiry idempotency/concurrency:** retries do not create duplicate inquiries/messages; concurrent state changes cannot overwrite newer state or permit messages after closure/withdrawal.
7. **Privacy boundary:** buyer contact, internal notes, private rights evidence and other parties' records never appear in unauthorized page data, APIs, exports, search, logs or notifications.
8. **Staff separation:** creators with reviewer capability cannot review their own or materially contributed listings; support cannot approve/publish or browse unassigned cases.
9. **Audit integrity:** sensitive transitions/access are attributable; required audit failure cannot silently accompany a successful high-impact action.
10. **Notification safety:** delivery/retry/reordering cannot duplicate business state, expose message content or grant access after revocation.

### 8.2 Coverage gaps that remain gates

- The authorization matrix remains a working proposal requiring security/operations review and approval.
- Existing feature specifications contain acceptance and test sections, but detailed criteria and cross-feature invariants are not approved as a release baseline.
- Buyer communication model, contact disclosure, authenticated-only versus guest inquiry, and attachment prohibition remain subject to stated product/privacy/security gates.
- A dedicated operations support UI is not required if a controlled existing process satisfies assignment, access, audit, escalation, retention and support coverage.
- Executable test design, API contracts, persistence constraints and concurrency controls follow only after feature contracts and architecture are approved.

## 9. Handoff and completion criteria

This screen specification is ready for approval only when:
- Product confirms the included route/screen set and inquiry identity/contact model.
- Design maps every included screen to an approved visual or explicitly commissions a new mockup.
- The authorization matrix covers every screen action and private field.
- Empty, loading, error, denied, recovery and responsive states are specified for each included task.
- Feature specifications are written for the selected capabilities with acceptance and negative authorization tests.
- Architecture discovery confirms viable identity, messaging/notification, audit and data boundaries.

No screen in this document is implementation-authorized by its inclusion here.


## 10. Screen-cut outcome and remaining gates

The current required screen candidate set is: public entry/catalog, product detail, sign-in/recovery, buyer inquiry create/list/detail, creator product list/editor/submission status, creator inquiry list/detail, operations listing review, and launch-required help/legal content. A dedicated operations support screen is conditional on the actual operating procedure; support ownership and workable case handling remain mandatory before live inquiry intake.

The only directly reusable approved desktop visuals for these core tasks are `MT-MKT-001`, `MT-PDP-001`, `MT-CRT-001`, `MT-CRT-PROD-001`, `MT-CRT-SUB-001`, `MT-CRT-INQ-001`, and `MT-OPS-001`. They still require responsive, interaction, accessibility and state specifications. Buyer inquiry visuals are not considered approved until the register conflict is resolved. Sign-in/recovery, buyer inquiry creation/detail, and any dedicated operations support experience have no confirmed approved visual target.

This reconciliation does not approve the MVP scope, approve this screen specification, freeze routes, commission new mockups, or authorize implementation.
