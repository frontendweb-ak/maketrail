# Maketrail conceptual domain model

**Status:** Inquiry-first MVP logical model — proposed for architecture review; not a physical schema or implementation authorization  
**Version:** 0.2  
**Last updated:** 2026-12-02

## 1. Modeling rules

This document names business concepts and relationships. It is not a physical database schema.

- Model business meaning and lifecycle before tables.
- Separate a creator, product, listing, and product version.
- Separate a product license from an implementation service agreement.
- Separate a buyer identity from the optional organization on whose behalf they act.
- Separate inquiry messages from workflow status, support notes, audit events and notification attempts.
- Keep future commerce and service concepts outside the active MVP model.
- Keep platform-wide records distinct from personal, creator, and organization-owned records.
- Preserve historical facts that explain what a buyer accepted and what the platform did.

## 2. Main concepts

### Identity and participation
- **User:** an individual human account.
- **User credential/session:** authentication material and active sessions; never treat it as the user's business role.
- **Creator profile:** public creator identity, linked to an individual user or a studio/organization when that model is validated.
- **Organization:** optional business workspace, not required for marketplace participation.
- **Organization membership:** user-to-organization relationship with status and scoped role.
- **Platform role:** permission to perform an operator function; distinct from organization membership.

### Product and catalog
- **Product:** the enduring commercial/software offering.
- **Product version:** a specific release of that product with immutable version-specific technical and artifact metadata.
- **Listing:** the marketplace presentation of a product, including publication state, description, price/quote model, and discoverability fields.
- **Category/taxonomy term:** platform-managed classification.
- **License offer:** rights and terms offered for a product/version or purchase; exact model requires legal/product review.
- **Compatibility claim:** creator-declared supported environments, distinct from test evidence.
- **Artifact:** optional downloadable file or external delivery reference for a specific product version.
- **Documentation/demo reference:** external or hosted supporting material.

### Trust and operations
- **Rights declaration:** creator assertion about ownership or distribution authority.
- **Evidence record:** reference to material reviewed, reviewer, time, scope, and outcome.
- **Verification record:** bounded result for a particular version, checks, environment, date, and limitations.
- **Moderation case:** review workflow for listing, rights, abuse, report, or takedown.
- **Audit event:** attributable record of a sensitive action or material state change.
- **Support case:** operational record tied to a buyer, creator, listing, or order.

### Buyer engagement and operations
- **Inquiry:** authenticated buyer question/request linked to a published listing and its creator routing at creation time.
- **Inquiry message:** append-only, attributed message in the inquiry conversation.
- **Inquiry status:** authoritative next-responsible-actor state.
- **Support case/assignment:** restricted operational record for staff intervention; assignment controls support access.
- **Moderation/takedown case:** review workflow for listing, rights, abuse, report, suspension or removal.
- **Audit event:** attributable record of a sensitive action or material state change.
- **Notification attempt:** operational delivery record downstream of a committed business change.

## 3. MVP relationship overview

\`\`\`mermaid
flowchart TD
  User[User] --> Session[Session]
  User --> CreatorProfile[Creator profile]
  User --> CreatorGrant[Creator capability grant]
  CreatorProfile --> Product[Product]
  Product --> Listing[Listing]
  Listing --> Revision[Listing revisions]
  Revision --> Rights[Rights declaration]
  Revision --> Submission[Review submission]
  Submission --> Decision[Review decision]
  Decision --> Publication[Publication state]
  Category[Provisional taxonomy] --> Listing
  User --> Inquiry[Buyer inquiry]
  Listing --> Inquiry
  Inquiry --> Message[Inquiry messages]
  Inquiry --> Support[Support case / assignment]
  Listing --> Moderation[Moderation / takedown case]
  Inquiry --> Audit[Audit events]
  Listing --> Audit
  Inquiry --> Notification[Notification attempts]
\`\`\`

The diagram is conceptual. It does not prescribe cardinality, aggregate roots, table structure, event infrastructure or API shape.\
\


The diagram is conceptual. Not every relationship is one-to-one, and exact cardinality depends on the final license and commerce model.

## 4. Ownership and access classification

| Data class | Examples | Access principle |
|---|---|---|
| Public marketplace | Published listings, public creator profiles, categories | Public read; only approved publishing workflow can change |
| User-private | Credentials, sessions, private profile settings | User and narrowly authorized operations |
| Creator-controlled | Draft listings, product versions, rights declarations | Creator owner/collaborators and authorized reviewers |
| Organization-scoped (optional) | Membership, shared inquiry, team collection, organization order context | Active membership plus resource-specific permission |
| Transaction-private | Orders, accepted terms, payment references, entitlements | Buyer, relevant seller/creator as needed, restricted operations |
| Platform-restricted | Moderation evidence, fraud signals, audit, policy configuration | Explicit operator permission and audit |
| External-provider data | Provider customer/account/event references | Minimum necessary references; provider remains authoritative for its own state |

A resource can involve multiple parties without being owned by all of them. For example, a creator may respond to one buyer inquiry without gaining access to the buyer's entire account or organization.

## 5. Future lifecycle boundaries (not part of the MVP)

### Product and listing
Product concept → product version/draft → listing submitted → review → changes requested / approved / rejected → published → suspended / archived.

A product can have multiple versions. A new version does not silently rewrite the version or license facts attached to an earlier purchase.

### Inquiry
The approved inquiry statuses represent the next responsible actor: **Submitted**, **Awaiting creator**, **Awaiting buyer**, **Needs operator review**, **Closed**, and **Withdrawn**. The exact transitions and actor permissions are defined in the inquiry feature contract. Close and Withdraw are distinct; Withdrawn is terminal for ordinary party messaging. Only Closed may be reopened by explicitly authorized support. No inquiry automatically converts to a quote or order.

### Order and payment
Order draft or pending → payment pending → confirmed / failed / cancelled → fulfilled (where applicable) → refunded / disputed / partially adjusted as policy allows.

Do not collapse payment state and order state into one status field. A payment provider event may arrive late, duplicate, or out of order.

### Entitlement and delivery
Not granted → active after required verified conditions → suspended/revoked/expired according to policy. Keep delivery attempts and access events separately traceable.

### Service engagement
Requested → scoped → proposed → accepted → in progress → delivered → accepted / disputed / cancelled. This is not the same lifecycle as a product download or license purchase.

## 6. Future commerce invariants (not MVP requirements)

1. Only approved and published listings are public.
2. Every published product listing resolves to an identifiable product and version policy.
3. Creator-declared claims are not represented as independent verification.
4. Rights and verification evidence are scoped, attributable, and time/version aware.
5. Accepted license and commercial terms are snapshotted for each order item.
6. Browser redirects never establish payment success.
7. Provider events are authenticated, deduplicated, and processed idempotently.
8. Entitlements are granted only by server-side policy after the required order/payment state.
9. A refund or dispute triggers an explicit entitlement policy, not an accidental status side effect.
10. Product license and service agreement remain separate legal/commercial concepts.
11. Organization membership is checked for organization-scoped resources; it does not grant access to all marketplace data.
12. Sensitive operator actions are attributable and auditable.

## 7. Inquiry-first MVP ownership and data flows

This section makes the conceptual boundaries more operational for the current inquiry-first MVP. It is still a logical model: names below do not prescribe tables, collections, API endpoints, event infrastructure, or a database transaction implementation.

### 7.1 Record ownership and authoritative source

| Record / information | Business owner | Authoritative writer | Other access |
|---|---|---|---|
| User account and sessions | Individual user / platform identity boundary | Identity capability | User self-service; narrowly authorized identity operations |
| Creator profile | Creator identity | Authorized creator; restricted operations for policy actions | Public projection exposes only explicitly public fields |
| Creator capability grant | Platform | Authorized grant operator or approved provisioning process | Creator may see capability status; no self-grant |
| Product and product version | Creator relationship | Authorized creator | Reviewer reads the submitted scope; public reads only what a published listing exposes |
| Listing draft and revision | Creator relationship | Authorized creator before submission | Reviewer reads immutable submitted revision; no silent reviewer edits |
| Submission and review decision | Platform review process | Assigned conflict-free reviewer | Creator receives decision and actionable feedback; operations has audited access |
| Publication pointer/state | Platform catalog | Explicitly authorized publishing actor | Public catalog reads current published revision only |
| Rights declaration and supporting evidence | Creator supplies; platform retains review record | Creator submits; reviewer records assessment | Creator sees own submission; assigned reviewer sees evidence; support only when assigned and justified |
| Inquiry and messages | Buyer-originated, shared only within the inquiry relationship | Buyer, routed creator, or visibly attributed support actor for their respective messages | Buyer and currently authorized recipient; support only while assigned |
| Inquiry routing and support assignment | Platform operations | Routing policy/system or assigned support operator | Parties see only buyer/creator-safe status and responses |
| Audit event | Platform | Server-side business/security operations | Restricted, purpose-bound audit readers |
| Notification delivery attempt | Platform delivery process | Notification worker/provider adapter | Minimal operational metadata; notification is not the business record |

Ownership here means responsibility for the business record, not unrestricted access or legal ownership of all content. Access is separately authorized for each actor, resource, action, state, and field.

### 7.2 Logical aggregates and consistency boundaries

Treat these as candidate consistency boundaries, not a final aggregate-root design:

- **Identity/access:** account state, sessions, capability grants and revocation. Authorization must use current server-side grants and resource relationships; cached client roles are never authoritative.
- **Creator/catalog:** creator profile, product identity, version metadata, listing draft/revisions, submission, review outcome and publication state. A submitted revision is immutable. The currently published revision is an explicit reference, not “whatever the latest draft contains.”
- **Inquiry:** buyer, product/listing context, routed recipient snapshot, current next-actor status, messages and support assignment. A message does not itself grant access or change ownership.
- **Trust/operations:** review evidence, moderation/support cases, privileged decisions and audit. These records must not be folded into public listing content or ordinary inquiry messages.
- **Notification delivery:** delivery attempts and provider outcomes are operational records downstream of committed business changes. They must not be the source of truth for listing or inquiry state.

The current MVP does not include quotes, orders, payment attempts, provider events, refunds, disputes, fees, ledgers, payouts, entitlements, artifact delivery grants, service offers or service agreements as active workflows. They must not be inferred as required MVP aggregates, endpoints, tables or screens without a formal scope change.

### 7.3 End-to-end logical flows

**A. Creator submits a listing**

1. The server verifies the authenticated user, active creator capability, creator-to-listing relationship, account state and required fields.
2. The system captures a specific revision and its rights/license declarations as the submission being reviewed.
3. Submission state, immutable revision reference, submission metadata and the corresponding audit event must commit consistently.
4. The assigned reviewer is selected under conflict-of-interest rules. The creator cannot review their own submission.
5. Reviewer feedback/decision references that exact revision. A request for changes leads to a new creator revision; it does not mutate the reviewed revision.
6. Approval and publication remain separate proposed transitions. Publication makes one approved revision current for public reads.

**B. Buyer creates an inquiry**

1. The server verifies the authenticated buyer and confirms the target listing is currently published and accepts inquiries.
2. The server derives the creator recipient from the authoritative listing relationship; it never trusts a client-supplied recipient.
3. The inquiry stores the relevant listing/revision context and a recipient/routing snapshot sufficient to explain where the request was sent.
4. Inquiry creation, initial status/routing and audit metadata must be committed consistently.
5. A notification may be queued after the business record commits. Failed email delivery must not roll back or erase the inquiry.
6. Later ownership or capability changes trigger the approved access-revocation/support disposition; they do not silently transfer historical access.

**C. Parties exchange inquiry messages**

1. Each request rechecks current account state, capability, inquiry relationship, assignment and allowed transition.
2. The message is attributed to its actual author and appended to the inquiry history; ordinary parties cannot edit or erase another party's message.
3. Message creation, the resulting next-actor status (when applicable), and audit metadata must remain consistent.
4. The server returns only fields visible to that party. Internal notes and private contact/evidence data are separate.
5. Notification delivery follows the committed message and status change; notification retries must not create duplicate messages or business transitions.

**D. Listing is suspended or creator access is revoked**

1. The platform records the actor, reason, scope and effective decision.
2. Public visibility and new inquiry eligibility are blocked from the authoritative listing state, not merely hidden in the UI or search index.
3. Open inquiry disposition is handled under an explicit policy. The current cross-feature recommendation is to preserve history and route sensitive cases to assigned support; it is not yet approved.
4. Former creator access is revoked on subsequent protected requests. Historical inquiry access is not automatically transferred to a successor.
5. Search/cache projections and notifications are updated asynchronously, while every read path checks authoritative publication and authorization state.

### 7.4 Transaction and asynchronous-work guidance

These are consistency requirements for future design; they do not mandate a particular database or queue.

| Operation | Must remain consistent | May happen asynchronously |
|---|---|---|
| Submit listing revision | Revision capture, submission state/reference, audit event | Reviewer notification |
| Record review decision | Decision, target revision, listing workflow state, audit event | Creator notification |
| Publish approved revision | Approved-revision check, current published revision/state, audit event | Search indexing, cache invalidation, publication notification |
| Create inquiry | Eligibility check, inquiry, recipient snapshot, initial status, audit event | Email/push notification |
| Append inquiry message | Message, permitted status transition, audit event | Notification delivery |
| Suspend listing | Authoritative suspended/publication state, decision/audit record | Search/cache removal; bounded processing of affected inquiries where a single atomic operation is impractical |
| Revoke capability | Grant revocation and audit record; subsequent authorization denial | Session/cache invalidation and operational follow-up, provided stale authorization cannot remain effective |

Where a workflow spans many records, do not use an unbounded transaction merely to simulate atomicity. Define a visible intermediate state, idempotent follow-up, retry behavior and reconciliation ownership. Public and private reads must fail closed against authoritative state while asynchronous projections catch up.

A logical outbox or equivalent reliable handoff may be evaluated if the chosen persistence and delivery design needs it; no specific pattern or infrastructure is selected here.

### 7.5 Data-flow and authorization invariants

1. Client-supplied user, creator, recipient, role, assignment, publication and status identifiers are claims to validate, never authority.
2. Every private read/write checks the current principal, capability, resource relationship, workflow state and field scope on the server.
3. Public catalog responses resolve only the current published revision and explicitly public creator fields; drafts, evidence, internal notes and private contact data are excluded.
4. Review decisions bind to an immutable submitted revision. A later edit cannot change what the reviewer approved.
5. Inquiry recipient/routing history remains attributable even if creator ownership or access later changes.
6. Message authorship, business status, support notes and notification attempts remain distinct facts.
7. Audit records identify actor, action, target, time, outcome and reason where required, without duplicating credentials, secrets or full message bodies.
8. Search indexes, caches, exports and notifications are projections; they cannot override authoritative access or publication state.
9. Retries of asynchronous work must be safe and must not duplicate business records or transitions.
10. Future commerce records must snapshot accepted license/commercial terms and remain separate from inquiry and service workflows.

## 8. MVP assumptions and questions before physical schema design

- Is one creator profile sufficient per user for the first release?
- Does Product need a distinct entity from Listing in the first implementation, or can a simpler relationship preserve revision history?
- What minimum version/compatibility granularity do the selected listing fields require?
- Which listing fields are mandatory at draft, submission and publication?
- What support-case linkage and assignment representation fits the approved workflows?
- Which audit event classes and retention periods apply after jurisdiction-specific review?
- Which notification provider and delivery guarantees are feasible?

These questions do not block the conceptual MVP boundary. Resolve only when a selected feature or implementation contract needs the answer; prefer the simplest model that preserves the invariants.

## 9. Related documents

- [Architecture strategy](architecture-strategy.md)
- [Tenancy model](tenancy-model.md)
- [Transaction lifecycle](../product/transaction-lifecycle.md)
- [Business model](../strategy/business-model.md)
- [Threat model](threat-model.md)
