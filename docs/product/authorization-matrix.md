# MVP authorization and action matrix

**Status:** Working proposal — D-01–D-15 and decision 0006 product policies approved; detailed authorization matrix not approved or frozen  
**Version:** 0.3  
**Last updated:** 2026-12-01  
**Scope:** Inquiry-first productized MVP; commerce and organization permissions are excluded unless separately approved.

This document translates the proposed workflows in [User journeys](user-journeys.md) into resource-level access rules. It is a product/security handoff, not an implementation-specific RBAC design. Every rule must be enforced server-side; hiding a button or route is not authorization.

## 1. Authorization principles

1. Deny by default. Grant the minimum action on the minimum resource for the minimum time.
2. A role is not blanket access. Check both role and relationship to the specific resource.
3. Public access applies only to the currently published listing revision and explicitly public creator fields.
4. Buyers see only inquiries they submitted and responses intended for them.
5. Creators see only their own profile/listings and inquiries explicitly routed to their products.
6. Review, support, and platform administration are distinct duties. Multiple explicit staff capabilities may coexist, but resource-level conflicts apply; support is assigned-case only and does not imply publication authority.
7. No person may review, approve, independently verify or publish a listing they own, authored or materially contributed to; declared conflicts also disqualify.
8. Every privileged decision and sensitive access records actor, timestamp, target, action, reason where applicable, and outcome.
9. Client-supplied IDs, role names, status values, or organization claims are never trusted without server-side checks.
10. Authenticated buyer inquiry is required by the approved MVP scope. Guest/anonymous inquiry is excluded from this release. Organization workspaces, checkout, order, payout, and entitlement permissions are outside this baseline.

## 2. Actors

| Actor | Meaning | Baseline access |
|---|---|---|
| Visitor | Unauthenticated public user | Published catalog and public listing/profile fields; cannot create or read inquiries |
| Buyer | Authenticated user who submitted an inquiry | Own inquiries and buyer-visible responses |
| Creator | User authorized for a creator profile/listing | Own creator resources and inquiries routed to those listings |
| Listing reviewer | Explicitly assigned reviewer permission | Assigned listing submissions, rights evidence, review decisions |
| Support operator | Explicitly granted and case-assigned support permission | Assigned cases only; minimum context; no automatic access to all inquiries |
| Platform administrator | Restricted platform-level operator | Account/role administration and emergency controls; not routine content reviewer by default |

A person may hold more than one role, but conflicting duties must be blocked for the same resource. In particular, a creator cannot review their own listing.

## 3. Resource/action matrix

Legend: **Yes** = allowed within stated relationship; **No** = denied; **Limited** = only specified fields/actions.

| Resource / action | Visitor | Buyer | Creator | Reviewer | Support | Platform admin |
|---|---:|---:|---:|---:|---:|---:|
| Read published listing | Yes | Yes | Yes | Yes | Yes | Yes |
| Read unpublished listing | No | No | Own only | Assigned | Case-limited | Exceptional |
| Read public creator profile | Yes | Yes | Yes | Yes | Yes | Yes |
| Edit creator profile | No | No | Own only | No | No | Exceptional |
| Create/edit listing draft | No | No | Own only | No | No | No |
| Submit own listing | No | No | Yes | No | No | No |
| Read rights/review evidence | No | No | Own submitted evidence/status only | Assigned | Case-limited | Exceptional |
| Request changes / approve / reject | No | No | No | Assigned; conflict check | No | Exceptional audited override |
| Suspend / unpublish listing | No | No | Request only | Authorized reviewer | Escalate only | Emergency authority |
| Create product inquiry | No | Yes, authenticated buyer only | Yes, only when acting as authenticated buyer on another creator's product | No | No | No |
| Read inquiry | No | Own only | Routed to own listing | No by default | Assigned case only | Exceptional |
| Respond to inquiry | No | Own buyer response | Routed inquiry only | No | Only as operator, visibly attributed | Exceptional |
| Change inquiry routing/status | No | Withdraw/close own inquiry within policy | Respond/request clarification/decline | No | Assigned case actions | Exceptional |
| Read private operator notes | No | No | No | Assigned review notes | Assigned case notes | Exceptional |
| Manage roles/permissions | No | No | No | No | No | Yes, audited |
| Read audit records | No | No | Own action history where exposed | Assigned review audit | Assigned case audit | Restricted |

**Interpretation:** “Exceptional” is not a normal user-interface capability. It requires a documented reason, elevated authorization, audit logging, and review. Platform administrators should not routinely browse private user content.

## 4. Listing lifecycle permissions

This table follows the approved product workflow semantics in [decision 0002](../decisions/0002-listing-publication-and-inquiry-workflow.md). The detailed authorization assignments and controls remain a working proposal, not an approved implementation policy. D-01–D-15 and decision 0006 settle product-policy direction only; they do not freeze this matrix.

| Transition/action | Authorized actor | Required controls |
|---|---|---|
| Draft → Submitted | Listing creator | Current creator capability and resource relationship; required fields/declarations complete; immutable submitted revision captured |
| Submitted → In review | System or assigned reviewer workflow | Assignment and conflict checks; exact submitted revision fixed |
| In review → Changes requested | Assigned reviewer | Actionable reason and field references; reviewer is not conflicted |
| In review → Rejected | Assigned reviewer | Reason/policy basis and appeal route; reviewer is not conflicted |
| In review → Approved | Assigned reviewer | Decision bound to exact immutable revision; approval does not publish |
| Approved → Published | Actor with explicit publishing permission | Recheck approved revision, current listing state and suspension restrictions; record publisher and audit |
| Published → New draft revision | Listing creator | Existing public revision remains unchanged until new revision is reviewed and published |
| Published → Suspended / Unpublished | Authorized moderation/publishing operator | Scope, reason, effective time, risk-based inquiry disposition and audit; public reads/new inquiries fail closed |
| Suspended → Approved / Published | Authorized reviewer then publishing actor | Restriction resolved; required fresh review; publication is separate. Restore only after authorized decision; material changes require fresh review |
| Any eligible creator-owned draft/submission → Withdrawn | Listing creator, subject to policy | Preserve review/audit history; cannot withdraw a published record to erase history |

Approval means the exact revision passed the defined publication review. It does not mean the software was executed, security-certified, independently compatibility-tested, or guaranteed production-safe.

## 5. Inquiry lifecycle permissions

The six canonical states and their meaning as the next responsible actor are approved by D-02; creator decline closes the inquiry with a safe buyer-visible reason under D-03. The detailed actor-to-transition authorization table below remains a working proposal and must be reconciled with COMMS-003 before feature/authorization freeze. The transient **Submitted** state is a persisted creation/routing state, not a normal long-lived work queue.

| From | To | Who may initiate | Conditions |
|---|---|---|---|
| Submitted | Awaiting creator | System/routing process | Listing is eligible; current authorized creator is resolved |
| Submitted | Needs operator review | System or assigned support | Routing, abuse, eligibility or policy issue requires intervention |
| Submitted | Withdrawn | Buyer | Buyer owns inquiry; initial processing has not made withdrawal invalid |
| Awaiting creator | Awaiting buyer | Routed creator | Attributed response or explicit clarification request is persisted |
| Awaiting creator | Needs operator review | Assigned support/system policy | Issue requires intervention; reason and assignment recorded |
| Awaiting creator | Closed | Routed creator via explicit decline; buyer; or assigned support | Creator decline requires buyer-visible standard reason and audit; buyer/support closure requires reason where applicable |
| Awaiting creator | Withdrawn | Buyer | Buyer owns inquiry; withdrawal is recorded and further party messaging blocked |
| Awaiting buyer | Awaiting creator | Buyer | Requested information supplied; current creator routing revalidated |
| Awaiting buyer | Needs operator review | Assigned support/system policy | Routing, abuse or policy issue requires intervention |
| Awaiting buyer | Closed | Buyer or assigned support | Closure reason/outcome recorded |
| Awaiting buyer | Withdrawn | Buyer | Buyer owns inquiry; terminal for ordinary party messaging |
| Needs operator review | Awaiting creator | Assigned support | Issue resolved and current creator routing remains valid |
| Needs operator review | Awaiting buyer | Assigned support | Buyer action is explicitly required |
| Needs operator review | Closed | Assigned support | Resolution and reason recorded |
| Closed | Needs operator review | Assigned support | Explicit reopen request/reason; preserve closure history |
| Withdrawn | — | — | Terminal for ordinary party messaging; no ordinary reopen |

Controls:
- All transitions recheck current principal, capability, resource relationship, assignment, listing eligibility where relevant, and expected current state.
- Messages and status changes are attributed separately; ordinary users cannot edit or erase another party's messages.
- A creator cannot silently close an inquiry. Decline is an explicit close action with a reason.
- Support cannot impersonate a buyer or creator.
- Stale or concurrent transitions cannot overwrite a newer state; reject conflicts and preserve audit history.
- The system must not automatically transfer historical inquiry access to a new creator.

## 6. Field-level visibility and disclosure

| Information | Visitor | Buyer | Routed creator | Reviewer | Support | Platform administrator |
|---|---|---|---|---|---|---|
| Published listing content | Public fields | Public fields | Own listing | Review fields | Case-relevant | Public fields |
| Creator private contact/account data | No | No | Own data | Only if necessary for assigned review | Only if necessary for assigned case | Exceptional, reasoned and audited |
| Buyer project context and inquiry message | No | Own | Only fields/messages needed to respond | No by default | Assigned case only | Exceptional, reasoned and audited |
| Buyer-chosen display identity | No | Own | Buyer-chosen in-platform display name, or neutral “Buyer” if unset | No by default | Assigned case only | Exceptional, reasoned and audited |
| Buyer email, phone, address, organization and external handles | No | Own account data | **No** | No | Assigned case only where necessary | Exceptional, reasoned and audited |
| Rights evidence and private documents | No | No | Own submitted evidence | Assigned review | Case-limited | Exceptional, reasoned and audited |
| Internal review/support notes | No | No | Creator-visible feedback only | Assigned review | Assigned case | Exceptional, reasoned and audited |
| Other buyers' inquiries | No | No | No | No by default | No, unless separately assigned and justified | Exceptional, reasoned and audited |

Platform-mediated replies are the approved MVP boundary. Creators see the buyer-chosen in-platform display name, or the neutral label “Buyer” if none is set; this is not identity verification. Creators must not receive buyer email, phone, address, organization details or external handles. Support sees contact data only when necessary for an assigned case. Exceptional administrator access requires purpose, elevated authorization and audit; it is not routine browsing.

## 7. Minimum audit events

At minimum, record:
- Listing submitted, resubmitted, approved, rejected, suspended, restored, or unpublished.
- Rights/evidence review opened and decision recorded.
- Inquiry created, routed, assigned, responded to, withdrawn, closed, or reopened.
- Support/reviewer access to sensitive inquiry or evidence records, including the access purpose.
- Role grant/revocation and emergency administrative action.
- Failed authorization attempts for sensitive resources at a rate suitable for security monitoring.

Audit records should be append-only to ordinary application roles. Retention is defined by record class, purpose and jurisdiction; apply legal holds and derived-copy/backup expiry. Do not store message bodies, credentials, or unnecessary personal data in audit metadata.

## 8. Required authorization test cases

1. Buyer A cannot read, update, close, or export Buyer B's inquiry by changing an identifier.
2. Creator A cannot read inquiries routed to Creator B or another product.
3. Creator cannot approve, reject, or independently verify their own listing, even if they also hold reviewer permissions.
4. A reviewer cannot access unassigned private evidence or perform finance/payout actions.
5. Support cannot publish, approve, or change rights-review outcomes.
6. An unpublished, rejected, or suspended listing is absent from public catalog, direct public detail routes, and public search results.
7. A creator loses inquiry access when routing is removed or listing access is revoked, subject to documented case-retention needs.
8. A buyer cannot see internal notes, private rights evidence, or another party's contact details.
9. A user cannot gain permissions by editing client state, request payloads, URLs, or cached role data.
10. Revoked roles and expired sessions stop granting access on subsequent server-authorized requests.
11. Emergency admin actions require elevated authorization, a reason, and an audit event.
12. Every denied case is tested as deliberately as each allowed case.

## 9. Decisions required before authorization freeze

| Decision | Current proposal | Must be resolved by |
|---|---|---|
| Creator-facing buyer identity | D-06 approved: buyer-chosen in-platform display name, or neutral “Buyer” if unset; legal identity/contact remains private | Resolved by decision 0006 |
| Contact disclosure | No buyer contact disclosure to creators; platform-mediated replies only in this MVP | Privacy/legal review before live intake |
| Reviewer/support separation | D-07 approved: multiple grants allowed with resource-level conflicts; support assigned-case only | Security/operations |
| Creator onboarding | D-05 approved: explicit operator grant after lightweight eligibility checks; exact operating procedure remains | Product/operations |
| Review conflict handling | No self-review; define assignment and escalation | Operations/security |
| Admin override | Exceptional, reasoned, audited, and reviewable | Security/operations |
| Retention and deletion | D-09 approved: record-class schedule, documented purpose, legal hold and derived-copy/backup deletion; actual periods require jurisdiction review | Legal/privacy |
| Appeals | Define creator appeal path for rejection/suspension | Operations |

## 10. Handoff

This matrix is the input to:
1. Feature specifications for identity, listing submission/review, inquiry, and support.
2. API/resource authorization design and negative security tests.
3. Screen specifications for only the included MVP routes.
4. Architecture discovery for identity boundaries, audit events, notification delivery, and private data handling.

It does not approve checkout, orders, entitlements, payouts, organizations, or implementation. Those remain separately gated.

## Related documents

- [MVP scope](mvp-scope.md)
- [End-to-end workflows](user-journeys.md)
- [Information architecture](information-architecture.md)
- [Conceptual domain model](../architecture/domain-model.md)
- [Security baseline](../architecture/security.md)
- [Threat model](../architecture/threat-model.md)

## 11. Approved policy alignment — D-01–D-15 and inquiry defaults

This matrix must implement the approved policies in [decisions 0002–0006](../decisions/README.md):

- **D-01–D-03 listing/inquiry workflow:** reviewer approval and publication are separate; six inquiry states represent the next responsible actor; creator decline explicitly closes with a safe reason and audit.\n- **D-04 suspension:** public listing access and new inquiry creation are denied immediately. Rights/legal/safety/security/creator-access cases route open inquiries to assigned support. Temporary non-risk unavailability may remain with the currently authorized creator; ambiguous cases default to support.
- **D-05 creator grant:** explicit operator grant after lightweight eligibility checks; no self-grant via signup/profile.
- **D-06 creator change:** former creator access revoked; open inquiries to support; successor access only after explicit audited scoped reassignment, relationship verification and privacy review. No automatic historical access.
- **D-07 staff conflicts:** multiple capabilities may coexist, but conflict checks are resource-specific. No review/publication of own or materially contributed listings. Support is assigned-case only; emergency admin access is exceptional, reasoned, audited and reviewable.
- **D-08 notifications:** minimal asynchronous delivery hints; email candidate only; no provider/guarantee. Notification links require authentication and current authorization; payloads exclude message bodies/private contact/sensitive moderation detail.
- **D-09 retention:** record-class and purpose-specific schedules, legal holds, deletion/anonymization and backup/derived-copy expiry. Actual periods require jurisdiction-specific review.
- **D-10 profile:** only explicit minimal public fields; private contact, account/security data, application evidence and internal trust notes remain hidden.
- **D-13 jurisdiction:** no assumption of global availability; jurisdiction and operating model must be reviewed before live public inquiry intake or transactions.
- **D-14 support:** named accountable owner, backup, assignment and escalation required before live inquiry intake; no unsupported SLA.\n- **Decision 0005 MVP scope:** inquiry-first scope only; no guest inquiry, checkout, payments, orders, entitlements or managed delivery.\n- **Decision 0006 inquiry defaults:** buyer-chosen display name or neutral “Buyer”; Close and Withdraw are distinct; only a message/question is required, with intended use, stack/version and coarse timeline optional; no budget or contact fields.

The action/resource and field-level tables above remain a working matrix and require detailed security/operations review. Approved product policies do not constitute authorization-matrix freeze or implementation approval.


## 12. Inquiry contract alignment

The approved MVP scope excludes guest inquiry. Decision 0006 approves the creator-facing display identity (buyer-chosen in-platform name or neutral “Buyer”), the Close/Withdraw distinction, and the minimal inquiry form (one required message/question; intended use, stack/version and coarse timeline optional; no budget/contact fields). Platform-mediated replies remain the boundary; creator access to buyer contact fields is denied by default. The detailed field-level visibility, exceptional support/admin access and endpoint/resource authorization rules in this matrix still require security/operations review before authorization freeze.
