# MVP logical architecture and module boundaries

**Status:** Proposed architecture for the approved inquiry-first MVP — owner review required; not an implementation or stack approval  
**Version:** 0.1  
**Last updated:** 2026-12-02  
**Branch:** `develop`

## 1. Purpose and scope

This document translates the approved inquiry-first MVP into a small set of business modules and explicit ownership boundaries. It is the current MVP-specific logical architecture reference. It does not select a programming language, framework, database, identity provider, cloud, deployment topology, or vendor.

The MVP supports:
- Public discovery of a small, manually curated set of published listings.
- Public product detail and explicitly public creator information.
- Authenticated buyer inquiries and private inquiry history.
- Creator profile/capability, listing drafts, submissions, review feedback and routed inquiry responses.
- Restricted operations for creator access, listing review/publication, support/takedown and audit.

It explicitly excludes checkout, orders, payment collection, license purchase/acceptance, entitlements, platform-managed downloads, payouts, service contracting, real-time chat, attachments, organizations and native mobile applications.

Market interviews, creator recruitment and paid experiments are optional under [decision 0007](../decisions/0007-pre-mvp-validation-is-optional.md). The first catalog can be provisionally categorized and manually curated. Do not describe assumptions as validated evidence.

## 2. Architecture recommendation

**Recommendation for evaluation:** one modular application (a modular monolith) with a responsive web client and a restricted operations surface, backed by one transactional application API and one primary relational data store.

This is a proposed starting point, not a frozen decision. It minimizes deployment and operational complexity while preserving business boundaries that can be tested. Separate deployables, microservices, Kubernetes, event streaming and a dedicated search cluster are not justified by the approved MVP scope alone.

Logical shape:

```mermaid
flowchart TB
  Visitor[Public visitor] --> Web[Responsive web application]
  Buyer[Authenticated buyer] --> Web
  Creator[Creator] --> Web
  Operator[Authorized operations staff] --> Ops[Restricted operations UI]
  Web --> API[Application API]
  Ops --> API
  API --> IAM[Identity and access]
  API --> CREATOR[Creator profile and capability]
  API --> CATALOG[Catalog and listing lifecycle]
  API --> TRUST[Review and trust operations]
  API --> INQUIRY[Inquiry and messages]
  API --> SUPPORT[Support and case handling]
  API --> AUDIT[Audit]
  API --> NOTIFY[Notification delivery]
  IAM --> DB[(Transactional data store)]
  CREATOR --> DB
  CATALOG --> DB
  TRUST --> DB
  INQUIRY --> DB
  SUPPORT --> DB
  AUDIT --> DB
  NOTIFY --> DB
  NOTIFY --> EMAIL[Email provider]
```

The diagram shows logical modules, not separate services or independently owned databases. All protected actions pass through server-side authorization. The client and operations UI are untrusted callers.

## 3. Module boundaries and ownership

| Module | Owns authoritative records and rules | Exposes to other modules | Must not own/do |
|---|---|---|---|
| Identity and access | User account state, sessions integration boundary, platform capability grants/revocations, authorization decisions | Current principal, active capabilities, authorization checks | Creator business profile, listing state, inquiry content |
| Creator profile and capability | Creator public profile, creator status/capability lifecycle and profile visibility | Public creator projection; current creator relationship/capability facts | Grant its own platform capability; decide listing approval |
| Catalog and listing | Product identity, versions/metadata, listing drafts/revisions, submission state, approved-publication pointer and public projection | Published listing reads; creator/reviewer listing commands through authorized application workflows | Review its own submissions; expose drafts/evidence; silently publish |
| Trust and review | Review assignments, immutable revision decisions, rights/evidence references, reports, takedown/suspension decisions | Review outcome and restriction decisions | Edit creator-submitted revisions; treat declarations as verified facts |
| Inquiry and communication | Inquiry, routing/recipient snapshot, append-only party messages, party-visible status and close/withdraw lifecycle | Authorized inquiry views/actions; minimal notification intents | Expose private contact data by default; become real-time chat or file transfer |
| Support and operations | Support cases, assignments, intervention records, escalation/takedown workflow | Assigned-case access and explicit support actions | Blanket access to all inquiries/listings; bypass normal authorization without audited break-glass policy |
| Audit | Attributable security/business audit records for sensitive actions and transitions | Restricted audit queries | Act as the business source of truth or store credentials/full message bodies |
| Notification delivery | Notification intents, attempts, provider outcomes and retry state | Delivery status for operational monitoring | Own listing/inquiry state; block a committed business action on email failure |

### Shared application responsibilities (not a business module)

- **API/application composition:** validates request shape, authenticates the principal, invokes owning module use cases, maps results and applies rate limits.
- **Authorization policy enforcement:** evaluates current principal, capability, resource relationship, state, field visibility and conflict restrictions. Resource-owning modules provide authoritative facts; no UI-only role checks.
- **Persistence transaction coordination:** commits state changes and required audit/outbox intent consistently where the selected store supports it.
- **Public read projection:** returns only the currently published listing revision and approved public creator fields. It is a query shape, not a second authority.
- **Background execution:** delivers notifications and maintains derived projections with idempotent retries. It does not become the source of business truth.

## 4. Critical ownership rules

1. Each business record has one authoritative owning module. Other modules request changes through its application interface; no cross-module direct table writes.
2. Identity answers who is authenticated and what current platform capabilities are granted. Resource modules decide whether the actor is related to the requested resource and whether its current state permits the action.
3. Creator profile and creator capability are separate: a public profile does not itself grant permission to submit or respond.
4. Catalog owns listing lifecycle and the current published revision pointer. Trust/review records the decision against an immutable submitted revision. Approval and publication remain distinct actions.
5. Inquiry owns party messages and its next-responsible-actor status. Support intervention is separately attributed and scoped to an assigned case.
6. Audit is append-oriented evidence of actions, not a replacement for the authoritative listing, inquiry or account state.
7. Notifications are downstream. A provider outage must not erase or roll back a committed inquiry, message, review decision or publication.
8. Public catalog, caches and search projections are derived. Every public read must be bounded by authoritative publication and restriction state.

## 5. Primary request and workflow paths

### Public discovery

1. Web requests catalog/detail data.
2. Catalog reads only the current published revision and explicitly public creator projection.
3. Drafts, reviewer notes, rights evidence, private profile fields and inquiries are never part of the public response.
4. Search/filter behavior starts with structured fields and a small provisional taxonomy; no dedicated search service is required by this design.

### Creator listing submission and publication

1. Identity authenticates the user; access policy confirms current creator capability and resource relationship.
2. Catalog validates fields and captures a specific immutable submitted revision.
3. Trust/review assigns a conflict-free reviewer and stores decision/evidence references against that revision.
4. Approval does not publish. A separately authorized publisher publishes the exact approved revision.
5. Public catalog reads resolve only that published revision.
6. Suspension/takedown immediately affects authoritative public reads; derived caches/indexes are invalidated asynchronously and must fail closed.

### Buyer inquiry and creator response

1. Identity authenticates the buyer; Catalog confirms the target listing is currently published and inquiry-eligible.
2. Inquiry derives the creator recipient from the listing relationship; a client cannot nominate a recipient.
3. Inquiry stores product/listing context and recipient/routing snapshot, then creates the initial status and audit record consistently.
4. Only the buyer and currently authorized routed creator can access party content; support access requires a current assignment and purpose.
5. Messages are appended with actual authorship and the approved next-actor state transition.
6. Notifications are attempted after the business transaction commits; retries cannot duplicate messages or transitions.
7. Close and Withdraw remain distinct. Withdrawn is terminal for ordinary party messaging; only explicitly authorized support may reopen a Closed inquiry.

### Support and moderation

1. Staff actions require specific current capabilities and, where applicable, assignment and conflict checks.
2. Reviewers cannot review their own authored/materially contributed listing.
3. Reviewer approval does not grant publication permission.
4. Support does not inherit review or publication permission.
5. Privileged actions record actor, target, action, reason, outcome and time.
6. Suspension, creator capability revocation and assignment changes are enforced on subsequent requests; stale client state never preserves access.

## 6. Consistency and asynchronous work

| Operation | Must commit consistently | May be asynchronous |
|---|---|---|
| Submit listing | Immutable revision, submission state/reference, audit record | Reviewer notification |
| Review decision | Decision bound to revision, workflow state, audit record | Creator notification |
| Publish listing | Approved-revision check, publication pointer/state, audit record | Cache/search projection update, notification |
| Create inquiry | Eligibility check, inquiry, recipient snapshot, initial state, audit record | Email notification |
| Append message | Message, permitted status transition, audit record | Notification delivery |
| Suspend listing/revoke capability | Authoritative restriction/grant state and audit record | Cache invalidation, session/projection cleanup, support follow-up |

Do not introduce a distributed transaction or message broker by default. A durable outbox or equivalent may be evaluated when selecting persistence and job execution. If asynchronous delivery is used, jobs need stable identifiers, idempotency, bounded retries, observable failure and a recovery path.

## 7. Data boundary and persistence guidance

- A single relational transactional store is the leading candidate because the MVP has related records, permission checks, immutable revisions, workflow transitions and audit requirements. Vendor selection remains open.
- A shared physical database does not erase module ownership. Keep persistence access behind module-owned repositories/use cases and prohibit casual cross-module writes.
- Keep public projections separate from private operational records at the API boundary; separate physical databases are not required solely for this logical separation.
- Store private evidence and internal notes with restricted access and retention rules. The MVP does not require artifact uploads or platform-managed software storage.
- Use explicit state transitions, optimistic concurrency/version checks where needed, and idempotency keys for retryable commands.
- Do not create order, payment, ledger, entitlement, download, payout or service-agreement tables for this MVP simply because they exist in the future conceptual domain model.

## 8. External integrations

The only likely external integration required for the included workflow is transactional email, plus the selected authentication/session mechanism if managed identity is used. Both remain subject to technical and operational evaluation.

Email is not the communication system of record. The inquiry/message record is authoritative; email contains minimal notification content and should direct the user to authenticated access.

Not included: payment provider, payout provider, artifact scanner, code execution sandbox, GitHub OAuth, analytics warehouse, real-time messaging provider or dedicated search service.

## 9. Explicit non-goals and future extraction seams

Do not build now:
- Commerce, checkout, orders, payment/refund/dispute/payout and financial ledger.
- Entitlements, managed artifact delivery and download authorization.
- Service contracting, project management and milestone workflows.
- Organization tenancy, team workspaces and enterprise procurement.
- Real-time chat, attachments, push notification center or native mobile.
- AI matching, dedicated search infrastructure, event streaming, microservices or Kubernetes.

If future load, team autonomy, security isolation or provider constraints justify extraction, module seams provide candidates. Extraction must be driven by measured operational need, not by the diagram.

## 10. Decisions still required before implementation authorization

- Approve the minimum resource/action and field-level authorization contract for the selected screens and workflows.
- Complete workflow edge cases and suspension/revocation disposition for open inquiries.
- Confirm the MVP screen set against the frozen mockup register and finish interaction, responsive, accessibility and error states.
- Establish a proportionate support owner/backup and legal/privacy readiness before live public inquiry intake.
- Compare stack and deployment options against actual team, budget, delivery and operational constraints.
- Decide whether email delivery is needed for first release and define failure/retry and account recovery behavior.

No technology, vendor, deployment topology or implementation is approved by this document.

## Related documents

- [Approved MVP scope](../product/mvp-scope.md)
- [Decision 0005 — Inquiry-first MVP scope](../decisions/0005-inquiry-first-mvp-scope.md)
- [Decision 0006 — Inquiry contract defaults](../decisions/0006-inquiry-contract-defaults.md)
- [Decision 0007 — Pre-MVP validation is optional](../decisions/0007-pre-mvp-validation-is-optional.md)
- [Conceptual domain model](domain-model.md)
- [System design](system-design.md)
- [Authorization matrix](../product/authorization-matrix.md)
- [Feature specifications](../features/README.md)
- [Architecture readiness](readiness-assessment.md)
