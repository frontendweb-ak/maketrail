# COMMS-003 — Buyer-to-creator product inquiry

**Status:** Draft feature specification — inquiry product defaults (decisions 0002, 0005 and 0006) approved; detailed authorization/operations/privacy dependencies and implementation authorization remain open  
**Version:** 0.5  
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
- Keep buyer legal identity and contact details private; show the buyer-chosen in-platform display name or neutral “Buyer” fallback to the routed creator (decision 0006).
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

1. Inquiry submission requires an authenticated buyer account. Guest inquiry is excluded from the approved MVP scope (decision 0005).
2. The listing must be currently published, not suspended/unpublished, and explicitly accepting new inquiries at the time the server processes submission.
3. The creator recipient is derived from the listing's authoritative creator relationship. A client-supplied creator ID or recipient address is ignored.
4. The buyer cannot submit an inquiry on behalf of another user by changing request fields.
5. A creator may act as a buyer on another creator's product, but may not create an inquiry to their own listing under the baseline unless a clear legitimate use case is approved.
6. Submission revalidates the listing state, creator capability, buyer identity, and abuse controls. A stale product page cannot bypass current eligibility.
7. If the listing is no longer eligible, submission fails safely and the buyer is returned to the current product state.

### 5.2 Required and optional fields

The approved inquiry contract is defined in [section 15.1](#151-creation-form-and-data-minimization): product/listing is server-derived; one message/question is required; intended use, stack/version and coarse timeline are optional; budget, a separate subject field, contact details and attachments are excluded from the initial form. Any later change requires evidence and a product/privacy review.

Do not collect organization name, phone number, personal address, repository credentials, production access, customer data or budget merely for sales qualification. Any later field requires an evidenced purpose, necessity, visibility, retention and privacy review. Free text must have length limits and clear guidance not to include secrets or sensitive data.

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

The approved buyer actions and their exact distinction are defined in [section 15.3](#153-message-and-reply-rules) and [section 15.6](#156-product-decisions-and-recommended-defaults). Close and Withdraw remain separate actions with distinct meanings; usability feedback may inform a future formal change.

A buyer may reply while the inquiry is active, report abuse or misleading claims, and use only the approved terminal action(s). A buyer may not change the assigned creator/operator, edit or delete creator messages or operator notes, reopen a closed inquiry directly, or bypass rate limits.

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

The shared lifecycle semantics D-02/D-03 are approved. Detailed actor-to-transition authorization remains a working proposal and must be confirmed for the first implementation slice before API or schema design.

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
| Guest inquiry | Excluded; authenticated buyer only | Resolved by decision 0005 |
| Contact disclosure | Platform-mediated; buyer legal identity/contact private; buyer-chosen display name or neutral fallback | Product default approved by decision 0006; privacy/legal review before live intake |
| Creator recipient model | Listing owner/authorized creator resolved server-side | Creator publishing and ownership model |
| Creator decline/closure | **Approved:** explicit decline closes with a buyer-visible safe reason, actor and audit; no silent closure | Resolved by decision 0002 |
| Inquiry form fields | Short message plus optional use-case/stack/timeline context | Initial category and buyer evidence |
| Budget field | Excluded from initial inquiry form | Resolved by decision 0006; revisit only with evidence and formal change |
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
- Implement authenticated-only inquiry and the approved display-name/contact-privacy defaults; complete jurisdiction-specific privacy review before live intake.
- Define creator recipient/ownership changes and handling for suspended listings.
- Approve inquiry fields, prohibited-content guidance, message retention, and abuse reporting.
- Define support assignment, intervention permissions, escalation, and response expectations.
- Select notification channels and establish privacy-safe payloads, retry, and delivery monitoring.
- Test resource authorization and field visibility across all endpoints and notification paths.
- Ensure inquiry records remain available if email/push delivery fails.
- Train support staff not to impersonate parties or disclose internal moderation/evidence data.
- Publish user-facing terms/privacy disclosures for inquiry content and communication.

## 20. Approval boundary

This remains a draft feature specification, not an approved implementation task. Decisions 0002–0006 approve the inquiry state semantics, creator decline, authenticated-only buyer model, buyer display-name/contact-privacy defaults, Close/Withdraw distinction and minimal form fields. Detailed resource authorization, privacy/legal review, named support owner, notification provider/channel, retention schedules, operating procedures and feature acceptance criteria remain gated before engineering/launch. It does not authorize real-time chat, attachments, direct contact disclosure, AI analysis, checkout, payment, quotes, orders, service agreements, a physical schema, or deployment.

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

Still unresolved: category-specific evidence for optional field usefulness; channel/provider selection; legal schedules; and operational assignments. Product-owner approval of the inquiry defaults and creator-facing display identity is already recorded in decision 0006. Authenticated-only inquiry and platform-mediated, contact-private messaging are the approved MVP boundary, not open guest/contact-disclosure choices.


## 15. MVP inquiry contract — approved product defaults; implementation details pending

**Status:** Inquiry product defaults in this section are approved by decisions 0005 and 0006. Detailed API/schema, resource authorization, operational and privacy controls remain draft and are not authorized for implementation.

### 15.1 Creation form and data minimization

| Field | Requirement | Visibility / handling |
|---|---|---|
| Product/listing | Required, server-derived from the product page | Immutable relationship; client cannot select a creator recipient |
| Message / question | Required; one free-text field | Visible to the buyer, currently routed creator, and assigned support |
| Intended use / outcome | Optional short field | Visible only to the same authorized inquiry participants |
| Relevant stack and versions | Optional; buyer may select/enter only what is relevant | Visible only to the same authorized inquiry participants |
| Timeline | Optional, coarse preference (for example: no fixed date / within a month / later) | Explicitly not a creator delivery commitment |
| Buyer identity | Authenticated account is required | Buyer sees own account identity; creator-facing identity/disclosure requires the privacy decision below |
| Contact details | Not collected by this form | Email, phone, address, organization name and external handles are not exposed to creator |
| Budget | Not collected in the initial MVP form | May be reconsidered only with evidence and a separate privacy/product review |
| Attachments | Not supported | No files, credentials, repository links requiring access, or confidential third-party data |

Do not require a separate subject field: the product title and a short message preview identify the inquiry in lists. The form should explain why each optional field is useful and allow submission without it. The message field must warn users not to include secrets, credentials, personal data they do not need to share, or confidential third-party information. Apply documented length limits and server-side validation.

### 15.2 Identity and disclosure

- Authentication is mandatory; the public visitor can browse but cannot create or read inquiries.
- The server derives buyer ID, product ID, listing revision, and current authorized creator routing. Client-supplied buyer/creator IDs are ignored.
- The creator sees only the submitted inquiry fields and subsequent party-visible messages needed to respond. They do not receive buyer email, phone, address, organization details, or external contact handles.
- Platform-mediated messaging is the approved MVP communication boundary. No direct email relay, contact reveal, or off-platform contact exchange is included in the initial form/workflow.
- The creator sees the buyer-chosen in-platform display name, or neutral “Buyer” if none is set, plus only the submitted inquiry fields and party-visible messages needed to respond. This display name is not a verified identity claim.
- The creator does not receive buyer email, phone, address, organization details, legal identity or external contact handles by default. Support access to contact data is limited to what is necessary for an assigned case.
- Support access is limited to assigned cases and purpose; support messages are visibly labeled. Internal notes remain separate and hidden from both parties.
- No field may be added merely because it is convenient for sales qualification. Any additional personal or project field needs a stated purpose, necessity, visibility, retention and privacy review.

### 15.3 Message and reply rules

- One persisted inquiry thread is scoped to one product listing and the listing revision asked about.
- The initial message is created with the inquiry as one recoverable operation; success is shown only after persistence.
- Party messages are plain text, append-only and attributed. A correction is a new message; ordinary users cannot edit or delete sent messages.
- No attachments, arbitrary HTML, scripts, embeds, or automatic server-side link fetching.
- Buyer and creator messages are visible only to the buyer, currently authorized routed creator, and assigned support under current access policy. A creator change never silently transfers historical access.
- A creator may respond, request specific clarification, or explicitly decline with a safe buyer-visible reason. A decline closes the inquiry; there is no separate Declined status.
- A buyer may reply when the inquiry is awaiting buyer action, withdraw an active inquiry, or close it when no further response is needed. Both Close and Withdraw end ordinary party messaging. Only Closed may be reopened by explicitly authorized support; Withdrawn remains terminal for ordinary party messaging.
- Assigned support may intervene, route, close or reopen only under the approved policies, with actor, reason and audit history. Reopening a closed inquiry returns it to operator review; it does not erase prior history.
- A message does not constitute a quote acceptance, contract, license grant, purchase, payment or delivery instruction.

### 15.4 Canonical status and transition contract

The canonical state means the next responsible actor. The six approved states are:

| State | Next responsible actor | Meaning |
|---|---|---|
| Awaiting creator | Routed creator | Inquiry is persisted and available to the authorized creator |
| Awaiting buyer | Buyer | Creator/support has asked for information or sent a response requiring buyer follow-up |
| Needs operator review | Assigned support | Routing, safety, rights, access or support intervention is required |
| Closed | None | Concluded with an attributed reason; only explicit support reopening is possible |
| Withdrawn | None | Buyer has withdrawn; terminal for ordinary party actions |
| Submitted | System / routing | Transient persisted state only while routing is completed; it must not remain stuck without an operational recovery path |

Transition rules:
1. Successful submission becomes Awaiting creator when eligibility and routing succeed; otherwise it becomes Needs operator review. Submitted is not a normal long-lived queue.
2. A creator response or clarification request moves the inquiry to Awaiting buyer.
3. A buyer reply moves Awaiting buyer to Awaiting creator only after current listing, account and creator authorization are rechecked. If the creator is no longer eligible, route to Needs operator review.
4. Creator decline moves the inquiry to Closed with a buyer-visible safe reason and an audit event.
5. Buyer withdrawal moves an active inquiry to Withdrawn. Buyer close moves an active inquiry to Closed with a buyer-attributed reason.
6. Assigned support may route to a currently authorized creator, request buyer information, close with a reason, or reopen Closed to Needs operator review. Support cannot reopen Withdrawn for ordinary party messaging.
7. Every transition checks current actor authorization, resource relationship, assignment, listing status where relevant, and expected current state. Stale concurrent transitions must fail safely rather than overwrite a newer state.
8. Messages and status transitions are separate records; notification delivery does not determine or roll back status.

### 15.5 Notification behavior

- In-app inquiry history is authoritative. Notifications are asynchronous prompts to return.
- Email is the only candidate channel for this MVP; provider, delivery guarantee and legal basis are not selected.
- Notify only the relevant authorized party about a new inquiry, new reply, clarification request, withdrawal/closure, support intervention or reassignment.
- Use minimal content and authenticated links. Do not include full message bodies, project context, contact details, credentials or sensitive moderation information in email.
- Failed notification delivery never rolls back a persisted inquiry or message; retries must not duplicate the underlying record.

### 15.6 Approved product decisions

**Approved by the product owner on 2026-12-01; recorded in [decision 0006](../decisions/0006-inquiry-contract-defaults.md).** These defaults govern the inquiry-first MVP unless formally changed through a new decision.

| Decision | Recommended default | Rationale and trade-off | Status |
|---|---|---|---|
| Creator-facing buyer identity | Show a buyer-chosen in-platform display name, separate from legal/account identity; provide a neutral fallback if none is set | Gives the creator a human-readable way to address the buyer without exposing legal name or contact details. A neutral “Buyer” label maximizes privacy but makes multiple threads/conversations harder to distinguish. The display name must be explicitly user-controlled, moderated, and never treated as verified identity. | **Approved 2026-12-01** — privacy/legal review remains a launch dependency |
| Close versus Withdraw | Keep both actions with distinct meanings: **Close** means the conversation is complete; **Withdraw** means the buyer retracts the inquiry and does not want further engagement | Preserves the meaningful difference between a completed discussion and a retracted request. Two actions add UI complexity, so labels/help text must explain the distinction and the buyer should not be forced to choose between them without context. Both are terminal for ordinary party messaging; only Closed may be reopened by support under the approved policy. | **Approved 2026-12-01** — usability feedback may support a future change |
| Optional context fields | Keep intended use, stack/version and coarse timeline optional; omit budget and contact fields | Lets buyers submit with only a message while giving creators useful context when available. Making fields mandatory before the initial category is selected risks unnecessary friction and poor-quality data. Validate usefulness against real creator responses before changing requiredness. | **Approved 2026-12-01** — validate usefulness before changing requiredness |

**Additional operational and compliance dependencies (not substitutes for these three product decisions):**
- Unanswered inquiry ownership and escalation must follow the support operating model; named Support Owner and Backup Owner remain unassigned.
- Record-class retention, privacy notice, lawful basis, deletion and jurisdiction-specific requirements remain legal/privacy gates under D-09/D-13.
- Final creator display-name rules, abuse reporting/moderation and public/private profile fields must be consistent with the approved public creator profile policy (D-10).
- Implement these approved defaults, while keeping API/schema and screen details subject to the remaining feature, authorization, privacy and security review.

### 15.7 Acceptance examples for the proposed contract

- An unauthenticated visitor can browse a published listing but cannot create or retrieve an inquiry.
- A buyer can submit with only the required message; optional context can be left blank.
- A client cannot redirect an inquiry to another creator or spoof the buyer identity.
- The creator cannot retrieve buyer contact fields or another creator's inquiries.
- A buyer cannot retrieve another buyer's inquiry by changing an identifier.
- A creator who loses listing authorization immediately loses access to the inquiry; open cases follow the approved support-routing policy.
- A duplicate network retry does not create a second inquiry/message.
- A failed email does not undo the persisted inquiry or reply.
- Closed and Withdrawn inquiries reject ordinary party messages; only the explicitly authorized support reopen path applies to Closed.
- No inquiry UI or notification describes the interaction as purchase, order, quote acceptance, license grant or delivery entitlement.
