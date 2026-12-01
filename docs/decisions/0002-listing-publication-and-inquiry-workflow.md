# Listing publication and inquiry workflow policy

**Status:** Accepted — product owner approval recorded  
**Version:** 0.2  
**Date:** 2026-12-01  
**Decision IDs:** D-01, D-02, D-03  
**Scope:** Creator listing review/publication and buyer–creator inquiry lifecycle  
**Authority:** D-01, D-02 and D-03 are approved product workflow decisions. This does not freeze every dependent feature contract or authorize implementation.

## 1. Context

The creator publishing, inquiry, user journey and authorization documents now share the same proposed workflow semantics. Before implementation-ready contracts can be prepared, the product owner must choose the business rules that determine who may publish a listing and how an inquiry moves between buyer and creator.

The recommendations below prioritize buyer clarity, creator fairness, marketplace trust, attributable decisions and a small first-release state model.

## 2. D-01 — Separate review approval from publication

### Proposed decision

A reviewer decision and a publication action are two distinct actions.

1. An assigned, non-conflicted reviewer evaluates one immutable submitted listing revision.
2. The reviewer may request changes, reject, or approve that exact revision.
3. Approval does not make the listing public.
4. A separately authorized publishing actor publishes the exact approved revision after rechecking that it remains eligible and is not suspended.
5. The public listing continues to serve its previous published revision while a replacement revision is being reviewed.
6. If no prior published revision exists, the listing remains absent from public discovery until publication succeeds.

A person may hold reviewer and publisher capabilities where operationally necessary, but must not publish a revision they authored or materially contributed to. The authorization policy must enforce resource-level conflict checks. This does not require a separate employee or microservice.

### Alternatives considered

- **Automatic publication on approval:** simpler operations, but increases impact of reviewer mistakes and blurs review and release authority.
- **Creator self-publication after approval:** reduces staff work, but weakens the controlled publication boundary for an early trust-sensitive marketplace.
- **Recommended: separate approval and publication:** creates a clear auditable gate without requiring a complex organization structure.

### Consequences

- The interface needs distinct review and publication statuses/actions.
- Audit history records reviewer and publisher separately.
- A publication action must be idempotent and bound to the approved revision.
- Publication must recheck current listing state to prevent approval/publication races.
- Review approval must not be described as code execution, security certification or production-safety verification.

## 3. D-02 — Inquiry state represents the next responsible actor

### Proposed decision

Use six semantic states. A state indicates who is expected to act next, not who sent the last message.

| State | Meaning |
|---|---|
| Submitted | Inquiry has been persisted and is awaiting initial routing/eligibility processing |
| Awaiting creator | A currently authorized creator is expected to respond |
| Awaiting buyer | The buyer is expected to answer a creator/support question or continue the conversation |
| Needs operator review | Assigned support/operator action is required |
| Closed | The inquiry has ended through completion, explicit creator decline, or an authorized support closure |
| Withdrawn | The buyer has withdrawn the inquiry; ordinary party messaging is terminal |

### Proposed transitions

- Submitted → Awaiting creator after successful routing to the listing's current authorized creator.
- Submitted → Needs operator review when routing or policy checks require intervention.
- Submitted → Withdrawn when the buyer withdraws before meaningful creator handling.
- Awaiting creator → Awaiting buyer when the creator sends a response or requests clarification.
- Awaiting creator → Needs operator review when a policy, abuse, access or routing issue needs support.
- Awaiting creator → Closed through explicit creator decline or authorized closure.
- Awaiting buyer → Awaiting creator when the buyer replies.
- Awaiting buyer → Needs operator review when support intervention is required.
- Awaiting buyer → Closed or Withdrawn when the buyer ends the inquiry under the applicable action policy.
- Needs operator review → Awaiting creator or Awaiting buyer when support resolves the issue and identifies the next responsible party.
- Needs operator review → Closed when support records a resolution.
- Closed → Needs operator review only through an explicit, reasoned support reopen action.
- Withdrawn is terminal for ordinary buyer/creator messaging.

Messages are separately attributed and append-only for ordinary parties. A message delivery notification does not itself change business state. Concurrent or stale transitions must not overwrite a newer state.

### Consequences

- UI labels may say “Your response needed” or “Creator response needed”, but the underlying semantic state remains stable.
- The application must show the next action clearly to the responsible party.
- Notifications are derived from persisted state changes and are not the source of truth.
- Support intervention and reassignment remain attributable and case-scoped.

## 4. D-03 — Creator decline is an explicit close action

### Proposed decision

A routed creator may decline an inquiry using an explicit action. Decline closes the inquiry; it does not introduce a separate top-level state.

The creator must select or provide a buyer-safe reason from a controlled set. Internal moderation notes, sensitive evidence and private staff reasoning must not be exposed as the buyer-facing reason. The action records the actor, timestamp, reason code, optional safe explanation and resulting state in the audit/history.

A creator cannot silently close, delete or erase an inquiry. A creator decline is not a platform finding that the buyer acted improperly, and must not be represented as a moderation decision.

Support may review or reopen a closed inquiry only through an explicit assigned-case action with a reason. Reopening does not restore access to a former creator if the creator/listing relationship has been revoked.

### Alternatives considered

- **Separate Declined state:** more explicit analytics, but adds a state that largely duplicates Closed and complicates every consumer of the state machine.
- **Creator cannot decline:** forces creators to leave unsuitable or out-of-scope inquiries unresolved and shifts routine triage to support.
- **Recommended: explicit decline action ending in Closed:** simple lifecycle, clear buyer communication and auditable attribution.

### Consequences

- Product must define a small buyer-safe decline reason taxonomy before launch.
- Analytics may distinguish closure reason without adding a new lifecycle state.
- Support policy must define when a decline can be reviewed or reopened.
- The creator must not be able to alter the inquiry's buyer, listing, recipient or historical messages through the decline action.

## 5. Invariants and acceptance criteria

If approved, the workflow must satisfy all of the following:

1. Only an authorized, non-conflicted reviewer can approve the exact submitted revision.
2. Approval alone never makes an unpublished listing public.
3. Only an authorized publisher can publish an approved revision; the action is revision-bound and audited.
4. A newer draft cannot silently replace the currently published revision.
5. A suspended or otherwise ineligible listing cannot be published through a stale approval.
6. Inquiry state always represents the next responsible actor.
7. Only the routed, currently authorized creator can respond or decline.
8. Creator decline is explicit, buyer-visible in safe form, attributable and auditable.
9. Ordinary parties cannot erase messages or silently close an inquiry.
10. Support access and intervention are assigned, scoped and attributable.
11. Duplicate requests and retries cannot create duplicate inquiries, messages, closure events or publication effects.
12. Revoked access is rechecked at action time; historical access is never transferred silently.

## 6. Approval record

| Decision | Approved result | Status |
|---|---|---|
| D-01 | Separate approval and publication | **Approved** — 2026-12-01 |
| D-02 | Six inquiry states; status means next responsible actor | **Approved** — 2026-12-01 |
| D-03 | Explicit creator decline closes with a safe reason and audit | **Approved** — 2026-12-01 |

**Approver:** User / Maketrail product owner  
**Approval date:** 2026-12-01  
**Approval recorded:** Explicit approval of D-01, D-02 and D-03 as written  
**Amendments:** None; approved without changes

Approval of this proposal resolves only D-01 through D-03. It does not approve suspension disposition, creator eligibility, staff role conflicts, privacy/retention, notifications, launch jurisdictions, payment/commerce, architecture, or implementation.

## Related source documents

- [Cross-feature contract review](../architecture/feature-contract-review.md)
- [Creator listing publishing and review](../features/creator-listing-publishing-and-review.md)
- [Buyer–creator product inquiry](../features/buyer-creator-product-inquiry.md)
- [MVP authorization matrix](../product/authorization-matrix.md)
- [End-to-end user journeys](../product/user-journeys.md)
