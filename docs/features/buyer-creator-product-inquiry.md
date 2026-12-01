# COMMS-003 — Buyer-to-creator product inquiry

**Status:** Draft feature specification — D-02–D-08, D-13–D-14 policy alignment recorded; implementation not approved  
**Version:** 0.1  
**Last updated:** 2026-12-01  
**Priority:** P0 candidate; priority does not constitute approval  
**Owner:** Product, Trust & Operations (to be assigned)  
**Scope:** Authenticated buyer product inquiries, creator responses, controlled follow-up, support intervention, and auditable status history

This specification defines the inquiry-first interaction between a buyer and the creator of a published product. An inquiry is a request for information or a conversation about fit; it is not a purchase, order, quote acceptance, license grant, payment, or service agreement. This specification does not introduce real-time chat.

## 1. Problem and target users

A prospective buyer needs a safe, attributable way to ask a creator about a specific published product, explain a real use case, and clarify technical or commercial fit. The creator needs enough relevant context to respond without receiving unnecessary personal data or being exposed to unrelated buyers' inquiries. Operations needs limited intervention capability for routing, abuse, safety, and unresolved cases.

**Actors:** authenticated buyer, creator authorized for the product, assigned support operator, restricted platform administrator (exceptional access only), and public visitor (may view the product but cannot submit under the current baseline).

## 2. Goals

- Allow an authenticated buyer to create a product-specific inquiry for an eligible published listing.
- Capture enough structured context to qualify the request without collecting excessive personal or confidential data.
- Route the inquiry to the creator authorized for that listing at submission time.
- Let the buyer and routed creator exchange attributable, asynchronous messages in a persistent inquiry record.
- Support a small, explicit status lifecycle and clear next actions for both parties.
- Keep buyer contact details private unless a later approved policy requires specific disclosure.
- Provide assigned support staff with minimum necessary intervention tools and visible operator attribution.
- Preserve inquiry history and sensitive-action audit events.
- Notify parties of relevant events without treating email as the authoritative record.
- Prevent inquiries from becoming an accidental substitute for checkout, contract, or real-time chat.

## 3. Non-goals

- Guest inquiries or anonymous contact forms.
- Real-time presence, typing indicators, read receipts, WebSockets, voice/video calls, or general-purpose chat.
- Attachments, file exchange, source-code uploads, credentials, or arbitrary document sharing in the initial baseline.
- Public comments, community discussion, creator broadcast messages, or cross-product conversations.
- Automated sales qualification, AI summarization, sentiment scoring, or lead scoring.
- Checkout, purchase intent conversion, quote acceptance, order creation, payments, escrow, licensing, or service agreements.
- Automatic disclosure of buyer email, phone, company details, or direct contact handles to creators.
- Unrestricted admin browsing or impersonation of buyer/creator accounts.

## 4. User stories

- As an authenticated buyer, I can ask a question about an eligible published product and provide concise project context.
- As a buyer, I can see only my own inquiries, messages, and current status.
- As a buyer, I can add clarification, withdraw an inquiry, and close it when no longer needed.
- As a creator, I can see inquiries routed to products I am authorized to manage.
- As a creator, I can respond, ask for specific missing information, or decline an inquiry with a reason.
- As a creator, I cannot access another creator's inquiries or use the inquiry to obtain buyer contact information that was not approved for disclosure.
- As a support operator, I can intervene in an assigned case without impersonating either party or changing the historical messages.
- As an operator, I can route, pause, close, or reopen an inquiry only under defined permissions and with a recorded reason.
- As both parties, we can understand whether a message is from the buyer, creator, or support operator.

## 5. Inquiry creation

### 5.1 Eligibility and identity

1. Inquiry submission requires an authenticated buyer account under the current working baseline. Guest inquiry is excluded until a separate product/privacy decision.
2. The listing must be currently published, not suspended/unpublished, and explicitly accepting new inquiries at the time the server processes submission.
3. The creator recipient is derived from the listing's authoritative creator relationship. A client-supplied creator ID or recipient address is ignored.
4. The buyer cannot submit an inquiry on behalf of another user by changing request fields.
5. A creator may act as a buyer on another creator's product, but may not create an inquiry to their own listing under the baseline unless a clear legitimate use case is approved.
6. Submission revalidates the listing state, creator capability, buyer identity, and abuse controls. A stale product page cannot bypass current eligibility.
7. If the listing is no longer eligible, submission fails safely and the buyer is returned to the current product state.

### 5.2 Required and optional fields

Required:
- Product/listing reference, resolved from trusted server context.
- Inquiry subject or concise question.
- Inquiry message describing the buyer's question or intended outcome.
- Confirmation that the buyer is authorized to share the entered information and should not submit secrets or confidential third-party material.

Optional, only where needed:
- Intended use case / problem to solve.
- Relevant technology stack and versions.
- Environment constraints or integration context.
- Desired timeline or urgency, presented as buyer-provided preference and not a service commitment.
- Budget range, only if the product's inquiry qualification needs it and the buyer is told why it is requested.

Do not require organization name, phone number, personal address, repository credentials, production access, customer data, or budget unless an evidenced product requirement and privacy review justify the field. Free text has length limits and clear guidance not to include secrets or sensitive data.

### 5.3 Submission behavior

1. The server creates the inquiry and its initial message atomically or through a recoverable operation that cannot leave an orphaned partial record.
2. The inquiry records the buyer, listing, creator recipient at submission time, listing revision reference, creation timestamp, and initial status.
3. The inquiry snapshots only the minimum product identity needed for historical context. Public listing changes do not rewrite what product/version the buyer asked about.
4. The buyer receives a confirmation and can open the private inquiry detail page.
5. The creator receives an event/notification and can open the inquiry only after authorization checks.
6. Duplicate submissions caused by retries must be handled safely. Idempotency or duplicate-detection policy should avoid accidental repeated inquiries without preventing legitimate separate questions.
7. Submission success is based on persisted server state, not a client-side optimistic status.
8. An inquiry is not automatically a qualified lead, accepted quote, purchase intent, or commercial commitment.

## 6. Message and response behavior

### 6.1 Asynchronous, inquiry-scoped messages

1. Messages exist only within a specific inquiry; there is no global inbox conversation detached from a product.
2. Each message is attributable to the authenticated actor and records author type, author identity, timestamp, and persisted content.
3. The creator may respond only when currently authorized for the routed listing/inquiry and the inquiry state permits a response.
4. The buyer may respond only to their own inquiry and when it is not withdrawn/closed under the lifecycle rules.
5. Messages are append-only for ordinary users. Editing/deleting sent messages is not in the baseline; a correction is a new message. A moderation redaction, if necessary, is an audited operator action preserving a restricted record under retention policy.
6. Messages are delivered as asynchronous updates. Refresh/polling is a reversible UI/transport decision; no real-time chat infrastructure is implied.
7. Message content is plain text or a narrowly defined safe formatting subset. Arbitrary HTML, scripts, embeds, active links, and executable attachments are not accepted.
8. Link handling follows safe URL display and navigation rules; links must not be automatically fetched by the server.
9. Messages must not contain passwords, API keys, payment-card data, private repository tokens, or third-party confidential data. Provide contextual warnings and a report path.
10. A message must not be interpreted as an accepted quote, binding contract, license modification, or purchase.

### 6.2 Creator response actions

A routed creator may:
- Send a response.
- Request specific additional buyer information, moving the inquiry to **Awaiting buyer**.
- Decline the inquiry with a buyer-visible reason or safe standard response.
- Explicitly decline the inquiry, which closes it with a buyer-visible standard reason and audit record. A creator cannot silently close an inquiry.

A creator may not:
- Change the buyer identity, listing, or original inquiry content.
- Access buyer contact details outside the approved disclosure model.
- Close or erase an inquiry to hide a complaint or avoid support review.
- Change operator notes, support assignment, or audit history.
- Send bulk or unrelated promotional messages through inquiry threads.

### 6.3 Buyer response actions

A buyer may:
- Reply with clarification or additional context.
- Withdraw an inquiry before it has been converted into another approved workflow.
- Close their own inquiry when no further response is needed.
- Report abuse, misleading claims, or inappropriate communication.

A buyer may not:
- Change the assigned creator or operator.
- Edit/delete creator messages or operator notes.
- Reopen a closed inquiry directly; reopening requires support review under the proposed lifecycle.
- Send repeated messages to bypass rate limits or creator response controls.

## 7. Proposed inquiry lifecycle

**Status:** Shared product lifecycle semantics D-02/D-03 approved; detailed transition/authorization contract remains a working proposal.

The canonical status describes **who is expected to act next**, not the author of the most recent message.

| State | Meaning | Allowed next outcomes (subject to actor and conditions) |
|---|---|---|
| Submitted | Inquiry and initial message are persisted; routing/eligibility processing is pending | Awaiting creator, Needs operator review, Withdrawn |
| Awaiting creator | Inquiry is routed to an authorized creator; creator action is next | Awaiting buyer, Needs operator review, Closed, Withdrawn |
| Awaiting buyer | Creator or support has requested buyer information; buyer action is next | Awaiting creator, Needs operator review, Closed, Withdrawn |
| Needs operator review | Assigned support action is next | Awaiting creator, Awaiting buyer, Closed |
| Closed | Inquiry is concluded with an attributed reason/outcome | Needs operator review only through an explicit support reopen action |
| Withdrawn | Buyer withdrew the inquiry | Terminal for ordinary party messaging; administrative retention does not reopen party messaging |

### Transition rules

1. Successful creation persists the inquiry and initial message together, then routes it to **Awaiting creator** if the listing remains eligible and routing succeeds. If routing or policy review requires intervention, use **Needs operator review**. The transient Submitted state must not become a permanent orphaned queue.
2. A creator response without a clarification request moves Awaiting creator to Awaiting buyer. A creator response requesting specific information also moves to Awaiting buyer.
3. A buyer reply from Awaiting buyer moves to Awaiting creator, after rechecking the current authorized recipient.
4. A creator may **decline** an inquiry as an explicit action. The inquiry moves to Closed with a standard buyer-visible reason, actual actor, timestamp and audit event. Decline is not a separate top-level state; creators cannot silently close or erase inquiries.
5. A buyer may close or withdraw their own active inquiry under the approved UX policy. Withdrawal is terminal for ordinary party messaging.
6. Assigned support may move an inquiry to Needs operator review, request buyer information, restore valid creator routing, close with a reason, or reopen Closed to Needs operator review. Support actions are visibly attributed and audited.
7. No ordinary party message or status action is allowed after Closed or Withdrawn. A support reopen is an explicit new transition; it does not erase prior closure history.
8. Every transition checks current account state, capability, resource relationship, support assignment, listing eligibility where relevant, and expected current state on the server.
9. Messages are independently attributed and append-only for ordinary users. A message does not itself prove delivery of a notification.
10. Competing actions must not silently overwrite a newer state. A stale transition is rejected or returned as a conflict while preserving any separately valid message according to the final operation contract.
11. Suspension, creator revocation and reassignment follow the explicit disposition policy in [the cross-feature contract review](../architecture/feature-contract-review.md); historical access is never transferred automatically.

These semantics are proposed for cross-document consistency only. Product, operations, privacy and security owners must approve the transition graph and closure/withdrawal semantics before API or schema design.

## 8. Routing and ownership

1. Each inquiry has a server-derived recipient relationship based on the listing's authorized creator at submission time.
2. Listing ownership/management changes do not automatically expose historical inquiries to a new creator account without an explicit, audited reassignment policy.
3. If the original creator loses authorization, former creator access is revoked and the open inquiry moves to assigned support. Successor access is not automatic; it requires explicit audited scoped reassignment, relationship verification and privacy review.
4. Reassignment records old/new recipient, actor, reason, timestamp, scope of history exposed, and buyer-notice/consent handling.
5. A creator can access only inquiries routed to listings they are currently authorized to manage, subject to any approved historical access policy.
6. Support access is case-assigned and purpose-limited. Support cannot impersonate a buyer or creator.
7. A platform administrator has no routine unrestricted inquiry-content access. Exceptional access requires elevated authorization, stated purpose, and an audit event.
8. A listing suspension or takedown must trigger a defined inquiry disposition without disclosing internal moderation evidence to the buyer or creator beyond policy-approved information.

## 9. Contact privacy and disclosure

- Buyer email, phone, address, organization details, and external handles remain private by default.
- Creators receive only the inquiry fields and messages necessary to respond.
- Platform-mediated messaging is the baseline; no automatic direct email/phone disclosure.
- Notifications may be sent through platform-controlled channels without exposing private contact details to the recipient.
- Any future direct contact exchange requires an explicit product decision, clear disclosure to the buyer, purpose limitation, consent where required, and a separate privacy/security review.
- Do not place contact data in URLs, public pages, creator analytics, message previews visible to unauthorized users, or notification payloads beyond what is necessary.
- A buyer's project context is visible only to the buyer, the routed creator to the extent necessary to respond, and assigned support.
- Internal operator notes are separate from party-visible messages and never shown to buyer/creator.
- Do not add attachments in the first release; if later required, define private storage, quarantine, scanning, retention, and access policy first.

## 10. Support intervention and abuse handling

Support may, within an assigned case:
- View the minimum inquiry context required to resolve the reported issue.
- Pause routing or move the inquiry to Needs operator review.
- Send a support-authored message clearly labeled as support.
- Reassign the inquiry under a documented reason and policy.
- Close or reopen the inquiry with a recorded reason.
- Restrict messaging or escalate an account/listing/report under a separate permission.

Support may not:
- Impersonate a buyer or creator.
- Edit or delete party messages to rewrite history.
- Publish/suspend listings unless separately authorized for that duty.
- Access unrelated inquiries or browse all buyer communications.
- Export bulk inquiry content without a separately approved purpose and permission.

Abuse controls include per-account and per-IP rate limits, duplicate/spam detection, block/report mechanisms, creator notification throttling, input length bounds, and an operator escalation path. Avoid disclosing detection thresholds or sensitive abuse signals to suspected abusers. Do not use opaque automated scoring as the sole basis for account sanctions.

## 11. Notifications

Notifications are asynchronous delivery hints; persisted inquiry state is the source of truth. D-08 approves minimal-content notifications and email as a candidate only; no provider or delivery guarantee is selected.

Candidate events:
- Inquiry submitted/routed to creator.
- Creator response received by buyer (notification event; inquiry status moves to Awaiting buyer).
- Buyer reply received by creator.
- Creator requested buyer information.
- Inquiry withdrawn or closed.
- Inquiry assigned/reassigned or moved to support review.
- Support response or resolution.

Rules:
1. Notify only the relevant authorized party and avoid sending full message content or private project context in email by default.
2. Notification links require authentication and repeat authorization at destination; possession of a link is never access.
3. Do not include sensitive contact data, credentials, or confidential context in subject lines, push payloads, or URLs.
4. Delivery failure does not roll back the inquiry/message. Persist notification attempt/outcome separately and allow retry without duplicating messages. Do not include full inquiry messages, private contact details, credentials, attachments or sensitive moderation information in notification content.
5. Notification preferences, service-vs-marketing classification, channel availability and legal basis must be reviewed for the selected jurisdiction before launch.
6. In-app notification center is not required; a basic email notification may be enough if validated and compliant. Do not introduce COMMS-004 by implication.

## 12. Permissions and field-level access

| Action/resource | Buyer | Routed creator | Assigned support | Platform administrator |
|---|---:|---:|---:|---:|
| Create inquiry for eligible product | Own identity only | Only as buyer on another creator's product | No | No |
| Read inquiry | Own only | Routed inquiries only | Assigned case only | Exceptional audited access |
| Read messages | Own inquiry | Routed inquiry | Assigned case | Exceptional audited access |
| Send message | Own active inquiry | Routed active inquiry | Assigned case, support-attributed | No routine messaging |
| Withdraw inquiry | Own active inquiry | No | No | No |
| Close inquiry | Own active inquiry | No by default | Assigned case with reason | Exceptional override only |
| Reopen inquiry | No | No | Assigned case with reason | Exceptional override only |
| Reassign creator/support | No | No | If explicitly granted | Restricted audited action |
| Read internal notes | No | No | Assigned case only | Exceptional audited access |
| Read buyer private contact data | Own | No by default | Only if necessary for assigned case | Exceptional audited access |
| Read another party's unrelated inquiries | No | No | No | No routine access |

All access is enforced server-side at resource, action, and field level. Use the canonical [MVP authorization matrix](../product/authorization-matrix.md); this table is a feature summary, not a replacement.

## 13. Audit and data integrity

Record append-only audit events for:
- Inquiry creation, initial routing, and recipient snapshot.
- Message creation with author identity/type and inquiry reference (do not duplicate message body in audit).
- Status transitions, withdrawal, closure, reopening, and decline.
- Assignment/reassignment and support access to sensitive content.
- Report/block actions, moderation restrictions, and support intervention.
- Notification attempts and delivery outcomes where operationally useful.
- Failed authorization attempts for sensitive inquiry access at an appropriate security-monitoring level.

Audit records include actor/system, target inquiry/message, action, timestamp, outcome, reason/correlation reference, and relevant policy version. Ordinary users cannot modify or delete audit history. Message retention, account deletion, legal holds, data export, backup expiry and derived-copy deletion follow record-class schedules and jurisdiction-specific review; no universal retention period is assumed. Do not log full message bodies, credentials, or unnecessary personal data.

## 14. UX states and recovery

| Situation | Expected behavior |
|---|---|
| Sign-in required | Preserve a safe internal product context through authentication |
| Listing no longer accepts inquiries | Explain current unavailability; do not create a partial inquiry |
| Inquiry submit pending | Prevent accidental double submit and communicate progress |
| Submit failure | Preserve safe form input and allow retry |
| Inquiry list empty | Explain how to start from an eligible product |
| No creator response yet | Show awaiting status without promising a response time |
| New response | Clearly distinguish author and timestamp |
| Awaiting buyer | Highlight the requested information and provide reply action |
| Closed/withdrawn | Read-only history with clear status and permitted next step |
| Creator access revoked | Remove access; route open inquiry to assigned support; successor access only after explicit audited scoped reassignment and privacy review |
| Support review | Explain that the inquiry is being reviewed without exposing internal notes |
| Unauthorized ID/URL | Deny without revealing whether another user's inquiry exists |
| Notification failure | Keep inquiry accessible in workspace; show no false delivery claim |
| Message rejected by validation | Explain length/content issue and preserve safe text where possible |
| Rate limit reached | Provide a neutral retry-later message without exposing anti-abuse thresholds |

## 15. Security, privacy, and abuse requirements

- Prevent IDOR across inquiry IDs, message IDs, listing IDs, recipient IDs, and support case IDs.
- Re-check authentication, resource relationship, current listing eligibility, and allowed state for every read and mutation.
- Never trust client-supplied buyer, creator, author, status, routing, or operator fields.
- Enforce strict output encoding and safe plain-text rendering; prevent stored XSS and unsafe link schemes.
- Apply CSRF protection where cookie-based sessions are used; secure cookies and session revocation are architecture requirements.
- Rate-limit inquiry creation and messages per account and other suitable abuse dimensions; avoid IP-only blocking as the sole control.
- Prevent mass enumeration and scraping of inquiry resources and creator inboxes.
- Keep contact data, internal notes, and support-only fields out of party responses and notification payloads.
- Avoid attachments and server-side URL previews in the initial scope to reduce malware, SSRF, and data-exfiltration risk.
- Make notification delivery idempotent and separate from message persistence.
- Define retention, deletion, legal hold, privacy notice, and data-subject request handling for inquiry content before launch.
- Monitor unusual inquiry volume and abusive content with a human escalation path and privacy-aware logging.
- Do not use message contents for unrelated analytics, model training, marketing, or profiling without a separately reviewed lawful basis and disclosure.

## 16. Acceptance criteria

1. An authenticated buyer can create an inquiry only for a currently published listing accepting inquiries.
2. Inquiry creation records the authenticated buyer, listing/revision context, server-derived creator recipient, timestamp, and initial state.
3. A stale page cannot create an inquiry after the listing becomes suspended, unpublished, or otherwise ineligible.
4. A visitor cannot submit an inquiry under the current authenticated-only baseline.
5. The buyer can read only their own inquiries and party-visible messages.
6. A creator can read/respond only to inquiries routed to products they are currently authorized to manage.
7. A creator cannot access another creator's inquiry by guessing or modifying identifiers.
8. Buyer contact details remain private unless a separately approved disclosure policy permits otherwise.
9. Buyer and creator messages are attributable, timestamped, persisted, and immutable to ordinary users.
10. The system supports the defined asynchronous inquiry states and rejects invalid transitions.
11. Buyer and creator can distinguish party messages from support-authored messages.
12. Support can access only assigned cases and intervention actions require a reason and audit event.
13. Support cannot impersonate either party or silently rewrite/delete message history.
14. Inquiry routing changes are explicit, authorized, audited, and communicated according to policy.
15. Listing suspension and creator-access revocation have defined safe handling for existing open inquiries.
16. Notification failure does not lose or duplicate inquiry messages and does not produce a false delivery claim.
17. Rate limits and abuse reporting protect inquiry creation and messaging.
18. Internal notes, private contact details, and unrelated inquiry data never appear in party-visible responses or notifications.
19. No attachments, real-time chat, checkout, order, quote acceptance, or purchase state is implied by this feature.
20. Loading, empty, validation, failure, access-denied, closed, withdrawn, and support-review states are defined and recoverable.

## 17. Test scenarios

### Positive
- Authenticated buyer creates an inquiry from a published product detail page.
- Creator receives notification and sees the inquiry in their authorized inbox.
- Creator responds; buyer sees the attributed response and updated status.
- Creator requests additional information; buyer replies and the inquiry returns to creator.
- Buyer withdraws or closes their own inquiry; subsequent party messaging is blocked as specified.
- Buyer reports inappropriate communication; assigned support reviews the case.
- Support sends a clearly labeled response and records an intervention reason.
- Support reassigns an inquiry after creator access is revoked, preserving history.
- Notification delivery fails; message remains persisted and visible in the authorized workspace.

### Negative / security
- Unauthenticated visitor submits an inquiry.
- Buyer A reads, changes, closes, or sends a message to Buyer B's inquiry by changing IDs.
- Creator A reads or responds to an inquiry routed to Creator B.
- Creator changes buyer identity, recipient, listing, author, or status in request payload.
- Creator sends a message after inquiry is withdrawn/closed or after authorization is revoked.
- Buyer accesses internal notes, support-only messages, or another buyer's contact details.
- Support accesses an unassigned inquiry or attempts to impersonate a party.
- Administrator browses inquiry content without an explicit exceptional access grant and reason.
- Client submits an inquiry for a suspended/unpublished product using a stale detail page.
- Repeated submissions/messages bypass rate limits or duplicate on network retry.
- Message includes script/HTML payload, unsafe link scheme, oversized content, or secrets pattern.
- Notification payload includes full private inquiry text, email/phone, credentials, or private project context.
- Notification retry creates duplicate messages or changes inquiry state.
- Creator ownership changes while inquiries are open; access is not silently transferred.
- Audit records or message history are altered by a normal buyer/creator/support action.

## 18. Dependencies and unresolved decisions

| Decision | Current proposal | Resolution gate |
|---|---|---|
| Guest inquiry | Excluded; authenticated buyer only | Product/privacy |
| Contact disclosure | Platform-mediated; private by default | Product/privacy/legal |
| Creator recipient model | Listing owner/authorized creator resolved server-side | Creator publishing and ownership model |
| Creator decline/closure | **Approved:** explicit decline closes with a buyer-visible safe reason, actor and audit; no silent closure | Resolved by decision 0002 |
| Inquiry form fields | Short message plus optional use-case/stack/timeline context | Initial category and buyer evidence |
| Budget field | Optional only if proven useful | Buyer validation/privacy |
| Attachments | Excluded initially | Demonstrated need and secure storage design |
| Message formatting | Plain text/narrow safe subset | UX/security |
| Message edit/delete | No ordinary edit/delete; audited redaction only if necessary | Privacy/legal |
| Notification channels | Email candidate; no provider selected | Delivery/legal/architecture |
| Notification preferences | Transactional defaults and opt-out/legal policy to define | Product/legal |
| Response-time promise | No SLA displayed until creator commitments/operations capacity exist | Operations |
| Creator ownership change | Explicit reassignment or support queue; never silent transfer | Product/operations |
| Retention/deletion | Define retention and legal hold policy | Privacy/legal |
| Abuse handling | Rate limits, report/block, support escalation | Trust/operations |
| Support role | Assigned-case only, distinct from listing reviewer | Authorization/security |

## 19. Rollout and operational requirements

Before release:
- Confirm authenticated-only inquiry and contact-disclosure policy.
- Define creator recipient/ownership changes and handling for suspended listings.
- Approve inquiry fields, prohibited-content guidance, message retention, and abuse reporting.
- Define support assignment, intervention permissions, escalation, and response expectations.
- Select notification channels and establish privacy-safe payloads, retry, and delivery monitoring.
- Test resource authorization and field visibility across all endpoints and notification paths.
- Ensure inquiry records remain available if email/push delivery fails.
- Train support staff not to impersonate parties or disclose internal moderation/evidence data.
- Publish user-facing terms/privacy disclosures for inquiry content and communication.

## 20. Approval boundary

This remains a draft feature specification, not an approved implementation task. D-02/D-03 and D-04/D-06/D-08/D-09/D-13/D-14 policy direction is approved; privacy/legal, security and operations control work and unresolved inquiry-specific choices remain gated. It does not authorize guest inquiries, real-time chat, attachments, direct contact disclosure, a notification provider, AI analysis, checkout, payment, quotes, orders, service agreements, a physical schema, or deployment. D-02–D-08 and D-13–D-14 are approved product policies. Account/guest model, contact disclosure, jurisdiction-specific privacy/retention review, named support owner, notification provider/channel, detailed operating procedures and feature acceptance criteria remain gated before engineering/launch.

## Related documents

- [Feature map](feature-map.md)
- [Identity and access](identity-and-access.md)
- [Public catalog and product detail](public-catalog-and-product-detail.md)
- [Creator listing publishing and review](creator-listing-publishing-and-review.md)
- [MVP authorization matrix](../product/authorization-matrix.md)
- [MVP screen specifications](../product/mvp-screen-specifications.md)
- [End-to-end workflows](../product/user-journeys.md)
- [Transaction lifecycle](../product/transaction-lifecycle.md)
- [Conceptual domain model](../architecture/domain-model.md)
- [Security baseline](../architecture/security.md)

## 21. Approved policy alignment — D-04, D-06, D-08, D-09, D-13 and D-14

- **Suspension (D-04):** risk-related listing suspension routes affected open inquiries to assigned support; temporary non-risk unavailability may remain with the currently authorized creator; ambiguous cases default to support.
- **Creator access changes (D-06):** revoke former creator access immediately on subsequent server checks. Open inquiries go to assigned support. Successor access requires explicit audited scoped reassignment, verified relationship, minimum necessary history and privacy review; buyer notice/consent handling must be resolved.
- **Notifications (D-08):** minimal asynchronous delivery hints; email is a candidate, not a provider decision or guarantee. Never include full inquiry content, private contact details, credentials, attachments or sensitive moderation detail. Links require authentication and current authorization. Retry must not duplicate business events.
- **Retention (D-09):** retention is by record class and documented purpose, with jurisdiction-specific schedules, legal holds and deletion/expiry of derived copies and backups. No universal period is selected.
- **Jurisdiction (D-13):** do not accept live public inquiries or transactions until the operating jurisdiction/corridor and relevant legal/privacy obligations are reviewed. Inquiry-first does not imply checkout or payment capability.
- **Support (D-14):** a named accountable owner, backup, assignment and escalation process are required before live inquiry intake. Do not promise response times until capacity is demonstrated.

Still unresolved: authenticated-only versus guest inquiry, exact buyer fields disclosed to creators, channel/provider selection, legal schedules, and operational assignments. These are not silently decided by D-08–D-14.
