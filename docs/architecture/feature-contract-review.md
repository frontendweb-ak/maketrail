# Cross-feature contract review

**Status:** Review completed; D-01–D-15 and inquiry contract defaults (decision 0006) approved; implementation-readiness gates remain  
**Version:** 0.1  
**Last updated:** 2026-12-01  
**Scope:** Identity/access, public catalog, creator publishing/review, buyer-creator inquiry, and their shared product/architecture documents

This is a reconciliation control, not a new feature specification or implementation approval. It records shared contracts, conflicts found in the drafts, and recommended resolutions. Detailed requirements remain in their existing source documents.

## 1. Review outcome

The feature drafts share a transition contract across creator publishing, buyer inquiry, authorization and user journeys. Product owner approval has resolved D-01–D-15 and the inquiry contract defaults in decision 0006 at product-policy level. Detailed workflow/authorization specifications, operational controls, security tests, privacy/legal review, jurisdiction-specific follow-through and market evidence remain open. This does not constitute implementation readiness.

**No architecture freeze or implementation authorization is implied.** Approved product policies are authoritative; remaining recommendations and detailed controls must not be treated as approved until their relevant owners resolve them.

## 2. Shared end-to-end contract

1. A visitor reads only the current published listing revision and explicitly public creator fields.
2. An authenticated buyer submits an inquiry only while the listing accepts inquiries.
3. The system derives the creator recipient from the listing's authoritative ownership/management relationship.
4. Buyer and authorized creator exchange asynchronous, inquiry-scoped messages; support intervenes only in assigned cases.
5. Creator edits to a published listing create a separate draft revision.
6. A conflict-free reviewer assesses an immutable submitted revision; a separately authorized publication action makes an approved revision public.
7. Suspension removes the listing from public discovery, blocks new inquiries, and routes existing inquiries through a defined support disposition.
8. Private reads, privileged actions, status transitions, and notification attempts are protected and auditable.

An inquiry is not a quote, order, contract, license grant, payment, or service agreement. Publication review is not independent technical verification.

## 3. Cross-feature contract matrix

| Concern | Shared contract | Detailed source |
|---|---|---|
| Human identity | One account per person; buyer is default; creator and operator capabilities are explicitly granted | [Identity and access](../features/identity-and-access.md) |
| Resource access | Capability plus resource relationship, current state, action and field scope; deny by default | [Authorization matrix](../product/authorization-matrix.md) |
| Public listing | Only current approved-and-published revision; private revisions/evidence never leak through APIs, SEO, caches or errors | [Public catalog](../features/public-catalog-and-product-detail.md) |
| Listing authorship | Creator manages own drafts; submitted revisions immutable during review | [Creator publishing](../features/creator-listing-publishing-and-review.md) |
| Review/publication | No self-review; approval and publication separate by default | [Creator publishing](../features/creator-listing-publishing-and-review.md) |
| Inquiry creation | Authenticated buyer; eligible published listing; recipient derived server-side | [Inquiry](../features/buyer-creator-product-inquiry.md) |
| Inquiry visibility | Buyer sees own inquiry; creator sees routed inquiries and the buyer-chosen in-platform display name (or neutral “Buyer”); buyer contact fields remain private; support sees assigned cases | [Authorization matrix](../product/authorization-matrix.md) |
| Messaging | Asynchronous, inquiry-scoped, attributable, append-only for ordinary users; support messages identified | [Inquiry](../features/buyer-creator-product-inquiry.md) |
| Contact privacy | Platform-mediated communication; buyer-chosen display name or neutral “Buyer”; no creator access to buyer email/phone/address/organization/external handles by default | [Identity](../features/identity-and-access.md) and [inquiry](../features/buyer-creator-product-inquiry.md) |
| Suspension | Blocks public discovery/new inquiries; existing inquiries retained and dispositioned | [Catalog](../features/public-catalog-and-product-detail.md) and [inquiry](../features/buyer-creator-product-inquiry.md) |
| Notifications | Delivery hint only; persisted business state is authoritative; retry cannot duplicate business events | [Inquiry](../features/buyer-creator-product-inquiry.md) |
| Audit | Append-only history with actor, target, action, timestamp, outcome and reason; no secrets/message-body duplication | [Authorization matrix](../product/authorization-matrix.md) |

## 4. Conflicts and gaps found

### CF-01 — Listing approval versus publication

**Conflict:** Creator publishing separates Approved from Published and recommends a distinct publishing operator. The authorization matrix currently says Submitted → Approved / Published by an assigned reviewer. The user journey says approval publishes the listing.

**Recommendation:** Use two transitions: reviewer decision to Approved, then separately authorized publication to Published. If automatic publication is later chosen, record it as an explicit policy with service identity and safeguards.

**Owner:** Product, Operations, Security.

### CF-02 — Creator decline versus inquiry lifecycle

**Conflict:** Inquiry specification offers creator decline but has no Declined state or complete transition. It also says creators cannot close inquiries.

**Recommendation:** Add a distinct creator Decline action that closes the inquiry with a buyer-visible standard reason, actor and audit event. Do not add a separate top-level state initially. Preserve history; creator cannot silently close or erase an inquiry.

**Owner:** Product, Operations.

### CF-03 — Inquiry status semantics are asymmetric

**Conflict:** Response received means creator replied, but the buyer's next reply has no defined state. The state describes the last message type rather than who must act next.

**Recommendation:** Define status as the next responsible party. Use Submitted, Awaiting creator, Awaiting buyer, Needs operator review, Closed, and Withdrawn. Treat Needs buyer information as a display label for Awaiting buyer, or select one canonical label. Attribute messages separately from status.

**Owner:** Product, Operations, Engineering.

### CF-04 — Listing suspension and open inquiries

**Gap:** Suspension blocks new inquiries, but disposition of existing inquiries is left open.

**Recommendation:** For rights, safety, legal, or creator-access concerns, preserve history and move open inquiries to Needs operator review. For temporary non-risk unavailability, support may leave an inquiry open with an explanation. No automatic transfer to a new creator.

**Owner:** Trust/Operations, Product.

### CF-05 — Creator ownership/capability changes

**Gap:** Recipient is snapshotted at inquiry submission, but full behavior on account disablement, product ownership change, or capability revocation is undefined.

**Recommendation:** Revoke former creator access immediately. Do not transfer historical inquiry access automatically. Move open inquiries to assigned support; successor access requires explicit audited reassignment and privacy review. Preserve historical attribution.

**Owner:** Product, Operations, Security.

### CF-06 — Creator capability and profile onboarding

**Gap:** Creator access requires explicit onboarding, and publication requires a minimum public profile, but grant authority and exact public fields are undefined.

**Recommendation:** Creator capability remains a controlled grant; a profile form or self-selected role must not grant it. Define lightweight eligibility and minimum public profile fields. No organization workspace or identity verification is implied.

**Owner:** Product, Trust/Operations.

### CF-07 — Reviewer/support separation

**Gap:** One staff member may hold multiple capabilities, but per-resource conflict and assignment operations are not fully defined.

**Recommendation:** Allow multiple grants only where necessary; enforce per-resource conflict checks. A person cannot review their own listing or act as creator and reviewer on the same resource. Support remains case-assigned. Exceptional admin access requires purpose, elevated authorization, audit and subsequent review.

**Owner:** Security, Operations.

### CF-08 — Notification and privacy contract

**Gap:** Email is a candidate notification channel, but verification, consent, retention and preference policy remain unresolved.

**Recommendation:** Persist business state first. Notifications are asynchronous, minimal-content delivery attempts with authenticated links and repeated authorization. Do not expose full inquiry content or private contact details in email. Select provider/channel only after launch-region and privacy review.

**Owner:** Product, Privacy/Legal, Architecture.

## 5. Canonical proposed state semantics

These are shared business semantics for review, not approved enum names or a physical schema.

### Listing

Draft → Submitted → In review → Changes requested → Resubmitted → In review → Approved → Published.

Exception/terminal states: Rejected, Withdrawn, Suspended, Unpublished.

Rules:
- Approved is not public.
- Published selects one exact approved revision.
- Editing a published listing creates a new draft; public content remains unchanged until replacement publication.
- Suspension blocks public visibility and new inquiry creation.
- Restore requires an authorized decision and an approved revision.

### Inquiry

Recommended semantic states:
- **Submitted:** persisted, awaiting routing/abuse decision.
- **Awaiting creator:** routed; creator action is next.
- **Awaiting buyer:** creator/support requested information or buyer action is next.
- **Needs operator review:** assigned support action is next.
- **Closed:** completed, declined or closed with actor/reason recorded.
- **Withdrawn:** buyer withdrew; terminal for ordinary party messaging.

Rules:
- State represents the next responsible party, not the last message author.
- Messages are independently attributed and append-only for ordinary users.
- Buyer reply after Awaiting buyer returns to Awaiting creator.
- Creator response without a question moves to Awaiting buyer.
- Creator decline closes with an explicit reason; support may review/reopen under policy.
- Support may reopen Closed to Needs operator review; Withdrawn is terminal for ordinary support flow.
- The transition graph and labels are approved product semantics; API/state implementation still requires a separate implementation authorization.

## 6. Architecture implications — discovery only

1. **Identity/authorization:** authenticated principal, capability grants, resource relationships, field-level response shaping and revocation.
2. **Revisioned listing lifecycle:** stable product identity, immutable submitted revision, review decision and current published revision pointer.
3. **Inquiry aggregate:** buyer, listing/revision context, recipient snapshot, next-actor status, append-only messages, support assignment and audit history.
4. **Reliable notification delivery:** business state persists independently of email delivery; retries are idempotent. This is a logical requirement, not a mandate for a specific outbox implementation.
5. **Audit trail:** business events and sensitive access are recorded separately from user-visible messages.
6. **Public/private read boundary:** public projections must enforce publication and field visibility.
7. **Operational moderation:** assigned review/support queues and suspension/takedown controls are needed before open self-service publishing.

Do not derive a physical schema, API endpoints, event broker, database, framework, hosting topology or provider choice from this list.

## 7. Decisions required before implementation-ready contracts

| ID | Decision | Recommendation | Blocking scope |
|---|---|---|---|
| D-01 | Approval vs publication | Separate reviewer approval and publishing permission | Creator publishing |
| D-02 | Canonical inquiry states | State represents next responsible actor | Inquiry UI/API/tests |
| D-03 | Creator decline | Close with explicit reason and audit | Inquiry |
| D-04 | Suspension disposition | **Approved by product owner — 2026-12-01**; operational/security procedure remains to be completed. | Listing + inquiry |
| D-05 | Creator capability grant | **Approved by product owner — 2026-12-01**; operational eligibility procedure remains to be completed. | Identity + creator |
| D-06 | Historical inquiry access after creator change | **Approved by product owner — 2026-12-01**; privacy/legal review remains a production gate. | Inquiry + authorization |
| D-07 | Multi-role staff conflicts | **Approved by product owner — 2026-12-01**; security/operations control design remains to be completed. | Identity + operations |
| D-08 | Notification policy | **Approved by product owner — 2026-12-01**; privacy/legal and operations follow-through remains. | Notifications |
| D-09 | Retention/deletion | **Approved by product owner — 2026-12-01**; actual schedules require jurisdiction-specific review. | All private data |
| D-10 | Minimum public creator profile | **Approved by product owner — 2026-12-01**; final field disclosure requires privacy review. | Creator + catalog |
| D-11 | Initial category/required fields | **Approved by product owner — 2026-12-01**; category selection still requires evidence. | Catalog + creator |
| D-12 | License presentation/terms | **Approved by product owner — 2026-12-01**; legal review remains a launch gate. | Public catalog |
| D-13 | Launch jurisdictions/operating model | **Approved by product owner — 2026-12-01**; jurisdiction-specific operating model is not yet determined. | Launch/commerce |
| D-14 | Support ownership/expectations | **Approved by product owner — 2026-12-01**; named owner and operating procedure remain to be assigned. | Inquiry/operations |

## 7.1 Decision disposition and approval path

The recommendations below classify remaining decisions so reversible product behavior is not blocked by unrelated legal or operational questions. D-01–D-14 are accepted product-policy decisions; named control owners must still complete their operational, security, privacy/legal and business responsibilities. This section does not authorize implementation.

| Decision | Recommended disposition | Approval needed from | Gate |
|---|---|---|---|
| D-01 Approval vs publication | Separate reviewer approval and explicit publication of the exact approved revision. | **Approved by product owner — 2026-12-01**; operational/security controls still required | Before implementation-ready listing contract |
| D-02 Inquiry states | Six shared semantic states; status means the next responsible actor. UI labels may be refined without changing semantics. | **Approved by product owner — 2026-12-01**; operational labels/controls still required | Before implementation-ready inquiry contract |
| D-03 Creator decline | Explicit decline closes with a standard buyer-visible reason, preserved history and audit; no separate top-level state. | **Approved by product owner — 2026-12-01**; reason taxonomy and support review policy remain to define | Before implementation-ready inquiry contract |
| D-04 Suspension disposition | Remove listing from public discovery and block new inquiries. Route open inquiries to assigned support for rights, legal, safety, security or creator-access risks; preserve creator handling for temporary non-risk unavailability only while the creator remains authorized. Ambiguous cases default to support. | Product + Trust/Operations + Security | Before moderation workflow freeze |
| D-05 Creator capability grant | Explicit operator grant after lightweight account/profile, rights-authority declaration, contactability and terms check. No automatic capability from signup/profile completion; no blanket KYC/KYB requirement absent a separate need. | Product + Trust/Operations | Before creator onboarding freeze |
| D-06 Historical inquiry access | Revoke former creator access immediately; route open cases to assigned support. Successor access requires explicit audited reassignment, verified relationship, minimum necessary history and privacy/legal review; buyer notice/consent policy must be resolved. | Product + Operations + Security + Privacy/Legal | Before inquiry authorization freeze |
| D-07 Staff role conflicts | Allow multiple explicit staff capabilities, but enforce per-resource conflict checks for review, publication and support. Support remains assigned-case only; emergency admin access is exceptional, reasoned, audited and reviewable. | Security + Operations | Before staff authorization freeze |
| D-08 Notifications | Keep notification delivery asynchronous and minimal. Do not select a provider or promise a channel until privacy, jurisdiction and operational capability are reviewed. | Product + Privacy/Legal + Architecture | Before notification implementation |
| D-09 Retention/deletion | Do not invent a universal retention period. Define schedules by record class, purpose, applicable law, deletion exceptions and legal hold. | Privacy/Legal + Operations | Before collecting production personal data |
| D-10 Public creator profile | Publish only fields necessary to evaluate legitimacy and capability; keep private contact/account data hidden. Exact required fields need product and privacy review. | Product + Privacy/Legal | Before creator profile/public catalog freeze |
| D-11 Initial category/required fields | Select one narrow initial category and derive required listing fields from real candidate products and buyer evaluation needs. Avoid a generic mandatory-field catalogue. | Product | Before listing form freeze |
| D-12 License presentation/terms | Show the creator-declared license and authoritative terms clearly; do not paraphrase legal rights as a platform guarantee. Obtain legal review of wording and platform terms. | Product + Privacy/Legal | Before public listing launch |
| D-13 Launch jurisdictions/operating model | Keep jurisdiction and transaction model explicitly undecided. Review platform/seller roles, consumer obligations, taxes, sanctions and data processing before enabling transactions. | Business owner + Privacy/Legal + Finance/Operations | Before commerce or public launch |
| D-14 Support ownership/expectations | Name an accountable support owner, define assignment/escalation and publish no response-time promise until capacity is demonstrated. | Business owner + Operations | Before accepting live inquiries |

### Approval sequence

1. **Product workflow decisions:** D-01, D-02 and D-03. These define the core listing and inquiry behavior and should be resolved together.
2. **Trust and access operations:** D-04, D-05, D-06 and D-07. Resolve before staff workflows and resource authorization are frozen.
3. **MVP content and onboarding:** D-10 and D-11. Resolve against the selected initial category and genuine listing candidates.
4. **Launch policy gates:** D-08, D-09, D-12, D-13 and D-14. These require the relevant privacy/legal, business or operations owner; engineering must not guess them.

A recommendation may be accepted, amended or rejected by its named owner. Approved policies are recorded under `docs/decisions/` and reflected in source feature documents. Implementation must not begin until the remaining scope-specific gates are resolved and separately authorized.

## 7.2 Approved scope and inquiry defaults

The inquiry-first MVP product boundary is approved in [decision 0005](../decisions/0005-inquiry-first-mvp-scope.md). The following inquiry defaults are approved in [decision 0006](../decisions/0006-inquiry-contract-defaults.md):

- Authenticated buyer inquiry only; no guest inquiry.
- Creator sees a buyer-chosen in-platform display name, or neutral “Buyer” if none is set; legal identity/contact details remain private.
- Close means the conversation is complete; Withdraw means the buyer retracts the inquiry. Both end ordinary party messaging; only Closed may be reopened by authorized support.
- One message/question is required. Intended use, stack/version and coarse timeline are optional. No budget or contact details in the initial form.
- No checkout, payments, orders, entitlements, managed downloads, payouts, escrow or implementation project management in the approved MVP.

These approvals settle product defaults, not the complete authorization matrix, field-level enforcement, launch jurisdiction, legal terms, staffing, architecture or implementation.

## 8. Stable working constraints for architecture discovery

- One human account; buyer default; creator/reviewer/support/admin capabilities explicit and distinct.
- Public visitors read published listing data only.
- Creators manage own listings; submitted review revisions are immutable.
- No self-review and no routine admin browsing of private inquiry content.
- Buyer inquiries are authenticated, product-specific, asynchronous and private.
- Buyer contact data is private by default; platform-mediated communication.
- No guest inquiry, real-time chat, attachments, checkout, payment, order, payout or entitlement in this feature set.
- Submitted code/packages are not executed in trusted environments.
- Modular monolith remains an architecture hypothesis, not a selected implementation.

## 9. Exit criteria

Before implementation-ready contracts:
- Product/operations approve listing and inquiry state semantics.
- Authorization matrix matches approved transitions and field visibility.
- Creator eligibility/profile minimum, reviewer assignment and support ownership are defined.
- Suspension and creator-access revocation behavior for open inquiries is approved.
- Retention, contact disclosure and notification policies receive privacy/legal review.
- Initial category and category-specific listing fields are selected from evidence.
- MVP scope and screen specifications match the approved workflows.
- Architecture discovery compares constraints and alternatives without prematurely selecting vendors or stack.

## Related documents

- [Feature specifications](../features/README.md)
- [Identity and access](../features/identity-and-access.md)
- [Public catalog and product detail](../features/public-catalog-and-product-detail.md)
- [Creator listing publishing and review](../features/creator-listing-publishing-and-review.md)
- [Buyer-to-creator product inquiry](../features/buyer-creator-product-inquiry.md)
- [MVP authorization matrix](../product/authorization-matrix.md)
- [End-to-end user journeys](../product/user-journeys.md)
- [MVP scope](../product/mvp-scope.md)
- [Architecture readiness](readiness-assessment.md)
- [Security baseline](security.md)
- [Threat model](threat-model.md)
