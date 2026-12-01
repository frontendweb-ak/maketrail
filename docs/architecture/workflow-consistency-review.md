# Inquiry-first workflow consistency and failure-mode review

**Status:** Architecture discovery review — proposed controls, not approved implementation requirements  
**Version:** 0.1  
**Last updated:** 2026-12-01  
**Scope:** Creator listing submission/review/publication, buyer-creator inquiry, authorization changes, audit, and asynchronous notifications

## 1. Purpose and limits

This review pressure-tests the inquiry-first workflow against races, retries, stale authorization, partial failures, and delayed projections. It translates the logical flows in the [domain model](domain-model.md) into failure scenarios and observable correctness expectations.

This is a desk-based design review, not a code review, penetration test, concurrency test, or security certification. Controls are recommendations until product, operations, security, and engineering approve the underlying workflow. No database, queue, framework, or deployment technology is selected.

The current MVP does not include checkout, payment, orders, entitlements, downloads, or artifact execution. Those future flows are not treated as launch requirements here.

## 2. Correctness properties to preserve

1. **Authorization at action time:** every protected operation evaluates current account state, capability, resource relationship, assignment, workflow state, and field scope on the server.
2. **One authoritative transition:** a stale client or concurrent request cannot overwrite a newer valid state.
3. **Immutable review subject:** a reviewer decision applies to the exact submitted revision reviewed, not a later edit.
4. **No accidental publication:** only an explicitly approved revision can become the current public revision.
5. **Inquiry privacy:** only the buyer, currently authorized routed creator, and appropriately assigned support can read their permitted fields.
6. **Attributable history:** message, status transition, review decision, support action, and audit event identify the actual actor and outcome.
7. **Retry safety:** retrying a request or background task does not duplicate a business action.
8. **Projection safety:** caches, search indexes, and notifications never override authoritative publication or authorization state.
9. **Recoverable partial work:** failures leave a known retryable or reviewable state, not an ambiguous half-completed business record.
10. **No silent access transfer:** creator ownership/capability changes do not silently grant a successor access to historical private inquiries.

## 3. Failure-mode matrix

| ID | Failure / race | Required behavior to evaluate | Evidence or test oracle |
|---|---|---|---|
| WF-01 | Creator capability is revoked while a listing editor is open | Save and submit requests after revocation are denied using current server-side grants; already-rendered UI is not authority | Revoke capability, replay stale editor save/submit; verify no mutation and an attributable denial |
| WF-02 | Listing changes after creator submits but before reviewer decides | Reviewer decision remains bound to immutable submitted revision; creator edits create a new revision or are blocked until review ends | Submit revision A, attempt edit to B, review A; verify decision and public content reference A only |
| WF-03 | Two reviewers decide on the same submission concurrently | Only one valid terminal decision wins; conflicting second decision is rejected or explicitly escalated, never silently overwrites first | Concurrent approve/reject requests; verify one canonical outcome and complete audit |
| WF-04 | Approval races with publication or suspension | Publication verifies current approved revision and absence of blocking suspension at the transition point; stale approval cannot republish a suspended listing | Race publish against suspend; verify suspended state wins under explicit precedence and public reads fail closed |
| WF-05 | Buyer submits inquiry while listing is unpublished, suspended, or being suspended | Eligibility is checked at the authoritative write boundary; no inquiry is created after the listing is ineligible | Race inquiry creation with suspension; verify a single serialized outcome: valid inquiry before suspension or rejection after it |
| WF-06 | Buyer double-clicks submit, retries after timeout, or client resends | One logical submission produces one inquiry and one initial message; duplicate response is safely returned or identified | Replay same idempotency identity/request; verify no duplicate inquiry/message/audit transition |
| WF-07 | Creator capability/ownership changes after inquiry routing | Former creator loses access on subsequent reads/writes; historical routing remains attributable; open inquiry follows an approved support disposition | Revoke old creator, query and reply as old/new creator; verify denial until explicit reassignment and audit |
| WF-08 | Buyer and creator send messages/status actions concurrently | Messages remain individually attributed; status transition uses current state and does not regress or lose a message; conflict is retried or returned clearly | Concurrent buyer reply and creator response; verify both accepted messages are preserved and next-actor state is deterministic |
| WF-09 | Notification provider is unavailable after inquiry/message commit | Business action remains committed; delivery is retryable and observable; retry does not duplicate inquiry/message or disclose excess content | Force delivery failure and retry; verify record exists once, delivery attempt history is visible to operations |
| WF-10 | Notification is delivered late or out of order | Notification links to current authorized detail; content does not claim stale status as authoritative; user sees current state after opening | Delay/reorder notifications around multiple transitions; verify no stale notification grants access or rewrites state |
| WF-11 | Search/cache projection still contains a listing after suspension/unpublication | Public detail and inquiry endpoints recheck authoritative state; stale index/cache cannot expose private/unpublished content or accept new inquiries | Suspend/unpublish while projection is stale; verify direct read and inquiry fail closed until projection catches up |
| WF-12 | Audit write fails while a sensitive transition succeeds | Sensitive business transition must not become unaudited; either commit the transition and required audit together or fail safely/recoverably | Inject audit persistence failure for review, publication, routing, and privileged access; verify no silent unaudited success |
| WF-13 | Support assignment changes while an operator has a case open | Every sensitive support action rechecks current assignment; old assignee loses access; new assignee receives only case-scoped access | Reassign case then replay old operator action; verify denial and audit |
| WF-14 | User account is disabled or session revoked during a long-lived session | Subsequent protected requests fail; cached role/session data cannot continue access | Disable/revoke then replay existing session against private reads/writes |
| WF-15 | A background retry runs after a human has already resolved the case | Retry checks current state and operation identity; it cannot reopen, reassign, publish, or notify based on stale assumptions | Run delayed retry after manual resolution; verify no state regression and explicit no-op/conflict record |
| WF-16 | Public listing response is served from an old cache after a new revision is published | Cache invalidation/versioning does not leak draft data or present mixed fields from different revisions; current public pointer is authoritative | Publish revision B while cache holds A; verify response is wholly A or B according to documented cache policy, never mixed or private |

## 4. Cross-cutting control requirements

### 4.1 Concurrency and transition control

- Treat each state-changing operation as a conditional transition from an expected current state/revision.
- Define a single winner for competing transitions; reject stale commands rather than applying last-write-wins to business state.
- Bind reviewer decisions and publication actions to stable revision identifiers.
- Define explicit precedence for suspension, unpublication, account disablement, and capability revocation.
- Do not hold long-running transactions open while sending email, scanning uploads, or calling external providers.
- If a multi-step operation cannot be atomic, expose a pending/reviewable state and define retry, compensation, and reconciliation ownership.

These are logical requirements. Optimistic concurrency, row locking, serializable transactions, or another mechanism may be compared later; none is selected here.

### 4.2 Idempotency and retries

- Identify which user commands need a stable idempotency identity, especially inquiry creation and other operations that may be retried after an ambiguous timeout.
- Persist enough operation outcome to return a safe repeat response without creating duplicate business records.
- Give each asynchronous delivery/task a stable identity and bounded retry policy.
- Separate a business event from each delivery attempt; a retry is not a new message, inquiry, review decision, or status transition.
- Define dead-letter/manual-recovery ownership and ensure replay rechecks current authorization and state.

### 4.3 Authorization and revocation

- Re-evaluate current permissions on every sensitive request; do not rely on a role copied into a token or client store for the full lifetime of a session.
- Enforce resource-level relationships and reviewer/support assignments at the action boundary.
- Reassignment must revoke the former assignee's access without deleting historical attribution.
- Successor creator access to historical inquiries requires explicit, audited reassignment and an approved privacy rule.
- Exceptional administrator access must be purpose-bound, limited, audited, and reviewable.

### 4.4 Audit and observability

- Define which transitions require a durable audit record and whether that record is part of the same consistency boundary as the business transition.
- Capture actor, target, action, timestamp, outcome, reason where required, and correlation/operation identity.
- Do not put credentials, recovery tokens, full message bodies, or unnecessary personal data into audit metadata.
- Monitor repeated authorization denials, conflicting transitions, retry exhaustion, stale projection lag, and failed notification delivery.
- Provide a reconciliation view for unresolved partial operations; logs alone are not a recovery workflow.

### 4.5 Public projection and privacy

- Public catalog/detail reads must enforce current publication state and field visibility even when served through a cache or search index.
- Invalidate or version public projections after publish, unpublish, suspension, and creator-profile visibility changes.
- Private inquiry and support data must never be copied into public search documents, analytics payloads, or notification previews.
- A notification is a pointer to an authorized page, not an authorization token or source of current business status.

## 5. Decisions that remain open

| ID | Decision | Why it matters |
|---|---|---|
| WF-D01 | Exact listing transition graph and who may publish | Determines concurrency rules and permission checks |
| WF-D02 | Exact inquiry states, including creator decline and buyer follow-up semantics | Determines which concurrent actions are valid |
| WF-D03 | Suspension precedence and disposition of existing inquiries | Determines safe handling of open cases |
| WF-D04 | Creator ownership change and historical inquiry reassignment policy | Determines revocation and privacy boundaries |
| WF-D05 | Support assignment/reassignment and emergency access policy | Determines case-level access at action time |
| WF-D06 | Required audit events, retention, and failure behavior | Determines transaction boundary and recovery |
| WF-D07 | Notification channel, retry window, content, and operator recovery | Determines delivery and privacy requirements |
| WF-D08 | Public cache/search freshness objective and fail-closed behavior | Determines acceptable stale visibility |
| WF-D09 | Idempotency behavior and retention for inquiry creation | Determines duplicate-request semantics |
| WF-D10 | Account disablement, deletion, and open-inquiry disposition | Determines retention and access behavior |

No decision in this table is approved by this review. Resolve product/operations semantics first, then derive implementation-specific controls.

## 6. Minimum scenario-based acceptance suite

Before implementation approval, convert at least the following into executable tests at the appropriate unit, integration, and end-to-end layers:

1. Revoked creator cannot save, submit, or respond using an existing session.
2. Reviewer cannot decide a revision other than the exact submitted revision assigned to them.
3. Two conflicting reviewer decisions cannot both succeed.
4. A suspended listing cannot be republished by a stale publish request.
5. Inquiry creation racing with suspension produces one valid, explainable outcome.
6. Repeated inquiry submission after timeout does not duplicate the inquiry or initial message.
7. Former creator and former support assignee lose access after revocation/reassignment.
8. Concurrent messages are not lost and status does not regress.
9. Notification failure/retry does not undo or duplicate business state.
10. Delayed notifications cannot disclose content or grant access after permission revocation.
11. Stale public search/cache cannot expose unpublished content or permit inquiry creation.
12. Required audit failure cannot silently accompany a successful sensitive transition.
13. Delayed background work cannot overwrite a newer human decision.
14. Account/session revocation blocks subsequent protected requests.

The exact test framework and persistence mechanism are deferred until implementation is authorized.

## 7. Review outcome and next gate

**Outcome:** The logical design now identifies the principal failure classes and expected correctness properties. It is not yet implementation-ready because state semantics, revocation disposition, audit policy, idempotency contract, and cache freshness are unresolved.

Recommended next step: product, operations, and security owners resolve WF-D01 through WF-D10 (or explicitly accept risks), then update the existing feature specifications and authorization matrix so they share one canonical transition contract. Only after that should engineering derive schema constraints, API concurrency behavior, and executable tests.

## Related documents

- [Conceptual domain model](domain-model.md)
- [Cross-feature contract review](feature-contract-review.md)
- [Architecture readiness](readiness-assessment.md)
- [Threat model](threat-model.md)
- [Security baseline](security.md)
- [Creator listing publishing and review](../features/creator-listing-publishing-and-review.md)
- [Buyer-to-creator product inquiry](../features/buyer-creator-product-inquiry.md)
- [MVP authorization matrix](../product/authorization-matrix.md)
