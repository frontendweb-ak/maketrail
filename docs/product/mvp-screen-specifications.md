# Inquiry-first MVP screen specification

**Status:** Working specification — proposed, not approved or frozen  
**Version:** 0.1  
**Last updated:** 2026-12-01  
**Scope basis:** [MVP scope](mvp-scope.md), [end-to-end workflows](user-journeys.md), [authorization matrix](authorization-matrix.md), and [information architecture](information-architecture.md)

This document narrows the proposed inquiry-first release into task-based screens and observable behavior. It is a product/design handoff, not a final route contract, visual redesign, API contract, or implementation authorization.

## 1. Scope guardrails

The baseline covers public discovery, product evaluation, authenticated product inquiries, creator listing submission/review, creator inquiry responses, and restricted listing/support operations.

Not included by implication: checkout, orders, payment collection, entitlements, managed downloads, creator payouts, organizations, team workspaces, real-time chat, analytics dashboards, and implementation-service project management.

A product inquiry is not an order. Listing approval is not code verification. Creator-declared compatibility is not independently tested compatibility.

## 2. Screen inventory and release disposition

| Screen / task | Candidate route | MVP disposition | Existing mockup |
|---|---|---|---|
| Marketplace home | / | Include if it is the primary public entry point | MT-MKT-001 — APPROVED / FROZEN desktop visual |
| Product catalog | /products | Include curated published listings; narrow filters | No standalone approved mockup identified |
| Product detail | /products/{slug} | Include; core evaluation and inquiry entry point | MT-PDP-001 — APPROVED / FROZEN desktop visual |
| Sign in / recovery | /sign-in, /recover | Include only the authentication paths required for private inquiry history and creator access | No approved mockup identified |
| Buyer inquiries list | /buyer/inquiries | Include for authenticated buyer history | MT-BUY-INQ-001 — approval status remains as recorded in mockup register |
| Buyer inquiry detail | /buyer/inquiries/{id} | Include; private thread/status and safe next actions | No separately approved detail mockup identified |
| Creator profile setup | /studio/profile | Include only minimum public identity needed to publish | MT-CRT-PROFILE-001 — approval pending |
| Creator product list | /studio/products | Include draft/submitted/published status and create/edit entry | MT-CRT-PROD-001 — APPROVED / FROZEN desktop visual |
| Creator product editor / submission | /studio/products/new, /studio/products/{id}/edit | Include guided draft, validation, rights declaration and submit | MT-CRT-001 — APPROVED / FROZEN visual covers the initial publishing concept; it is not a complete form specification |
| Creator submission status | /studio/submissions/{id} | Include review outcome, actionable feedback and resubmission | No separately approved mockup identified |
| Creator inquiries list/detail | /studio/inquiries, /studio/inquiries/{id} | Include assigned inquiries and attributable response actions | MT-CRT-INQ-001 — APPROVED / FROZEN visual; verify whether it covers both list and detail before implementation |
| Operations listing review queue/detail | /ops/listings, /ops/listings/{id} | Include assigned review work and decision evidence | MT-OPS-001 — APPROVED / FROZEN desktop visual |
| Operations inquiry/support case | /ops/support/{id} | Include only if operator intervention is part of the operating model | No approved mockup identified |
| Legal/help/policy pages | /legal/*, /help | Required policies and support entry points for the actual launch scope | Content pages; no visual approval assumed |

Mockup approval status must always be read from [the mockup register](../design-system/mockup-register.md). This table does not approve or freeze any pending mockup, and a screen ID does not prove the screen is required in the final release. Reconcile any ambiguity in the register before implementation.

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

## 8. Handoff and completion criteria

This screen specification is ready for approval only when:
- Product confirms the included route/screen set and inquiry identity/contact model.
- Design maps every included screen to an approved visual or explicitly commissions a new mockup.
- The authorization matrix covers every screen action and private field.
- Empty, loading, error, denied, recovery and responsive states are specified for each included task.
- Feature specifications are written for the selected capabilities with acceptance and negative authorization tests.
- Architecture discovery confirms viable identity, messaging/notification, audit and data boundaries.

No screen in this document is implementation-authorized by its inclusion here.
