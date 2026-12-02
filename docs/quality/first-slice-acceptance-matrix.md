# First-slice cross-feature acceptance matrix

**Status:** QA working proposal — traceability and scenario design; implementation authorized under sprint 001; executable tests are pending  
**Version:** 0.1  
**Last updated:** 2026-12-01  
**Scope:** Public published-product discovery → authenticated buyer inquiry → routed creator response → restricted support intervention, including the listing publication boundary that makes the slice usable.

## 1. Purpose and authority

This matrix connects existing feature-level acceptance criteria into one end-to-end release slice. It does not replace or restate their detailed requirements. The feature specifications remain authoritative for field definitions, lifecycle semantics, UX behavior, and permissions; the authorization matrix remains authoritative for resource-level access rules; the workflow consistency review remains the source for cross-cutting race and recovery properties.

This is the QA handoff for the authorized first slice, not proof that any scenario has been tested. The application stack and Vitest unit-test framework are selected under ADR-0001 and the project scaffold; API contracts, physical schema, identity provider and executable end-to-end coverage are being implemented in sequence.

## 2. Source of truth and traceability

| Area | Authoritative source | Relevant sections |
|---|---|---|
| Public catalog/detail | [Public catalog and product detail](../features/public-catalog-and-product-detail.md) | Functional requirements; permissions; UX recovery; acceptance criteria; test scenarios |
| Creator listing/review/publication | [Creator listing publishing and review](../features/creator-listing-publishing-and-review.md) | Draft/submission/review; publication; permissions; audit; acceptance criteria; test scenarios |
| Buyer inquiry and creator response | [Buyer-creator product inquiry](../features/buyer-creator-product-inquiry.md) | Creation; messages; lifecycle; routing; privacy; support; notifications; acceptance criteria; test scenarios |
| Resource authorization | [MVP authorization matrix](../product/authorization-matrix.md) | Resource predicates; capability boundaries; field/action boundaries; conflict/reassignment; authorization decision order |
| Cross-feature failure behavior | [Workflow consistency review](../architecture/workflow-consistency-review.md) | WF-01–WF-16; correctness properties; recovery controls |

## 3. End-to-end acceptance scenarios

The scenarios below are the minimum coherent vertical-slice suite. IDs are stable for later mapping to executable tests. “Pass” means every listed observable outcome is demonstrated against the implemented system; screenshots or UI-only evidence do not substitute for server-side authorization and persistence checks.

| ID | Scenario | Preconditions / action | Required observable outcome | Traceability |
|---|---|---|---|---|
| SL-01 | Public discovery exposes only eligible listings | Seed one published listing and drafts, submitted, rejected, unpublished and suspended listings; browse catalog, search, category, direct detail and sitemap | Only the current published revision is discoverable. Private records return the approved unavailable behavior without existence leakage. No private fields appear in HTML, metadata, search documents or API payloads | Catalog AC 1–4, 10–12; Creator AC 12 |
| SL-02 | Published detail supports an informed inquiry decision | Open an eligible product detail with known and missing evaluation fields | Product/version, creator, declared compatibility, authoritative license reference, price/quote state, delivery, support and limitations are accurately attributed. Unknown fields are omitted or labeled unknown. Publication review is not presented as technical/security certification. CTA says inquiry, not purchase | Catalog AC 5–9, 14 |
| SL-03 | Only authenticated buyer can create a valid product inquiry | Attempt as visitor, then sign in and submit one required message with optional approved context | Visitor cannot submit. Authenticated buyer can create inquiry only for a currently eligible listing. Product and creator recipient are server-derived; buyer identity is authenticated; one inquiry and initial message persist as a coherent operation | Inquiry creation requirements 5.1–5.3; Identity/access feature |
| SL-04 | Stale listing state cannot accept an inquiry | Keep detail open, then suspend/unpublish the listing before submitting | Server rechecks authoritative publication/inquiry eligibility at write time and rejects submission safely. No inquiry/message is created. User receives a non-leaking unavailable explanation and return path | Catalog AC 12–13; Inquiry 5.1; WF-05, WF-11 |
| SL-05 | Buyer can read only their own inquiry and party-visible content | Create inquiries for Buyer A and Buyer B; request each other's IDs and private fields | Each buyer can read only their own inquiry and party-visible messages/status. Guessed IDs, forged buyer IDs, contact fields, internal notes, review evidence and unrelated records are denied or omitted | Inquiry permissions and privacy; Authorization matrix §§3.1, 3.3 |
| SL-06 | Routed creator can respond within current authority | Route inquiry to Creator A; attempt as unrelated Creator B and then Creator A | Only currently authorized routed creator can read allowed inquiry fields and respond in an allowed state. Creator sees buyer display name or “Buyer”, not private contact data. Messages are attributed and append-only. Response moves next-actor state according to the approved lifecycle | Inquiry §§6–9, 12; Authorization matrix §§3.1, 3.3 |
| SL-07 | Buyer and creator messages preserve deterministic state | Send creator response/request for clarification, then buyer reply; attempt prohibited replies after close/withdraw | Each accepted message is attributed and preserved. State reflects the next responsible actor. Closed/Withdrawn rules are enforced; ordinary party messages cannot reopen terminal inquiries. Stale or competing transitions cannot silently overwrite newer state | Inquiry lifecycle; WF-08 |
| SL-08 | Creator capability revocation removes access immediately | Open creator inquiry view, revoke creator capability or listing relationship, then replay read and reply requests | Former creator loses private inquiry and listing-management access on the next protected request. Existing session/UI state does not preserve authority. Open inquiry follows assigned-support disposition; successor access is not automatic | Authorization matrix §§3.1, 3.4; Inquiry routing; WF-01, WF-07, WF-14 |
| SL-09 | Support intervention is assigned, scoped and attributed | Assign case to Support A; attempt access as unassigned Support B; reassign to B and replay A's request | Only current assignee can access minimum case context and permitted actions. Former assignee immediately loses access. Support messages/actions are visibly attributed; no impersonation, party-message edits, unrelated inquiry access or implicit publish/review permission | Inquiry §10; Authorization matrix §§2–3.4; WF-13 |
| SL-10 | Listing approval and publication are separate, conflict-checked actions | Submit immutable revision; have assigned conflict-free reviewer approve; attempt public access before publish; then publish with explicit publisher capability | Approval alone does not expose listing. Conflicted reviewer/publisher and reviewer-only/support-only actors cannot publish. Authorized publisher publishes exact approved revision. Public catalog/detail then expose that revision only | Creator §§6–9, 12; Authorization matrix §4 |
| SL-11 | Suspension blocks public discovery and new inquiry while preserving safe case handling | Suspend a published listing with an open inquiry and stale catalog/detail caches | Public catalog, direct detail, search, sitemap and new inquiry fail closed according to approved freshness behavior. Open inquiry disposition follows risk-based support policy; no automatic transfer of historical access. Audit records suspension and disposition | Catalog §§5.1, 9, 12; Creator §6.4; Inquiry §8; WF-04, WF-05, WF-11 |
| SL-12 | Retry and notification failure do not duplicate or undo business state | Submit inquiry with an ambiguous client timeout; retry same logical operation. Simulate notification provider failure and retry delivery | One logical inquiry and initial message exist. Notification failure does not roll back persisted inquiry/message. Delivery attempts are observable and safely retryable. Notification contains minimal content and destination repeats authentication/authorization | Inquiry §§5.3, 11; WF-06, WF-09, WF-10 |
| SL-13 | Required audit failure cannot accompany silent privileged success | Inject audit persistence failure during review decision, publication, suspension, reassignment and support intervention | Sensitive transition and required audit have a defined atomic/recoverable outcome; no successful privileged action is silently unaudited. Audit captures actor, target, action, outcome, time and required reason without secrets or unnecessary personal data | Creator §9; Inquiry §13; Authorization matrix §1; WF-12 |
| SL-14 | Stale background work cannot reverse a newer decision | Queue notification/routing/retry work, resolve or reassign inquiry/listing, then execute delayed work | Worker rechecks operation identity, current state and current authorization. It cannot restore old routing, reopen a closed inquiry, publish a suspended listing, or send private content to a former recipient. No state regression occurs | Inquiry §§8, 11; WF-10, WF-13, WF-15 |
| SL-15 | Public projections never mix revisions or leak private data | Cache revision A; publish revision B; retain stale index/cache during invalidation window | Public response is wholly a permitted published revision under the approved freshness policy, never a mix of revisions or private/draft fields. Inquiry eligibility still checks authoritative state | Catalog §§5.1, 9; Creator §6.4; WF-16 |

## 4. Cross-cutting assertions for every protected scenario

- **Server authority:** actor, capability, resource relationship, assignment, state, field visibility and conflict are checked server-side at action time.
- **No IDOR:** changing resource IDs, creator IDs, buyer IDs, role claims, status values or URL parameters cannot expand access.
- **Least disclosure:** responses contain only fields required for the current actor and task; private contact data, internal notes and rights evidence remain restricted.
- **Attribution:** messages and privileged transitions identify the actual actor; corrections append history rather than rewrite it.
- **No false trust claims:** creator declarations, marketplace publication review and independent technical verification remain distinct.
- **Safe recovery:** errors preserve user-entered content where safe, expose actionable retry/conflict behavior, and do not create ambiguous partial business records.
- **No hidden commerce:** inquiry actions do not create quotes, orders, license grants, payments, downloads or service contracts.
- **No unsafe execution:** submitted source/packages are never executed as part of ordinary listing review.

## 5. Test-layer guidance

Choose test layers only after implementation design; this is a coverage guide, not a technology decision.

| Layer | What must be proven |
|---|---|
| Unit/domain | Allowed transitions, field visibility rules, eligibility predicates, conflict checks, idempotency decisions |
| API/integration | Server-side resource authorization, transaction boundaries, immutable revision references, audit behavior, assignment revocation, safe error responses |
| End-to-end | Buyer/creator/operator journeys, stale-page behavior, public/private rendering, authentication redirects and recovery UX |
| Concurrency/fault injection | Duplicate submit, competing transitions, revocation/reassignment races, suspension races, audit failure, notification outage and delayed retries |
| Security verification | IDOR, role/ID tampering, private-field leakage, unsafe content/URL handling, cache/search/sitemap leakage |

A passing unit suite alone cannot establish the vertical slice. Security and concurrency cases need integration-level evidence against the authoritative persistence and authorization boundaries.

## 6. Unresolved gates — do not silently convert into test assumptions

The following policy/operational details still need resolution before this suite can become a final implementation contract:

1. Initial launch category and its mandatory listing fields.
2. Exact creator eligibility and capability-grant procedure.
3. Reviewer queue/assignment model, reason codes, appeal route and takedown procedure.
4. Named support owner and backup, coverage, case assignment/reassignment rules and escalation.
5. Suspension disposition details for each risk class and buyer notice/consent handling.
6. Audit event catalog, retention, access and failure/reconciliation policy.
7. Idempotency identity, replay response and retention for inquiry creation.
8. Notification channel/provider, delivery policy, preferences and jurisdictional legal basis.
9. Public cache/search freshness objective and acceptable propagation bound.
10. Jurisdiction-specific privacy, terms, license, consumer and operational review.

These gates do not invalidate the scenario structure; they prevent unresolved values from being invented in implementation. Record the selected behavior in the relevant authoritative feature/decision document before implementation approval.

## 7. Approval boundary

This matrix is a QA working artifact for the implementation authorized by sprint 001. It does not authorize production infrastructure, a specific identity/notification provider, payment integration, evidence upload, code execution, or public launch. Derive executable tests from the existing feature contracts as each module is implemented; keep unresolved provider and launch gates explicit.

## Related documents

- [Feature specifications](../features/README.md)
- [MVP authorization matrix](../product/authorization-matrix.md)
- [Workflow consistency review](../architecture/workflow-consistency-review.md)
- [Architecture readiness assessment](../architecture/readiness-assessment.md)
