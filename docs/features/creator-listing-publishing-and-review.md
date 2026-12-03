# CRT-002–CRT-006 — Creator listing publishing and review

**Status:** Draft feature specification — controlled first-slice implementation authorized under sprint 001; public publication requires real rights evidence  
**Version:** 0.1  
**Last updated:** 2026-12-01  
**Priority:** P0 candidate; priority does not constitute approval  
**Owner:** Product, Trust & Operations (to be assigned)  
**Scope:** Creator-owned listing drafts, rights and license declarations, submission, independent review, publication, feedback, and audit history

This specification defines the creator-to-publication workflow for the inquiry-first MVP. It does not select a database schema, file-storage provider, identity-verification provider, code-scanning service, or application framework. It does not authorize execution of submitted software.

## 1. Problem and target users

Maketrail needs a controlled way for eligible creators to describe products they are authorized to distribute, submit accurate technical and commercial information, and receive a clear review outcome. Operations needs a consistent, conflict-free process to assess listing completeness, rights declarations, content policy, and public claims before publication.

**Actors:** creator, assigned listing reviewer, restricted operations administrator, and public buyer (read-only consumer of the resulting published revision).

## 2. Goals

- Let an explicitly enabled creator create and maintain product listing drafts.
- Capture the minimum information a buyer needs to evaluate the product and its rights.
- Require an attributable ownership/distribution-rights declaration and license/price/delivery/support disclosures.
- Allow a creator to submit a specific revision for review and see its status.
- Allow an authorized reviewer to inspect the submitted revision and relevant evidence, request changes, reject, or approve it.
- Publish only an approved revision through an explicit, auditable publication transition.
- Preserve revision history and the exact content/review decision that led to publication.
- Prevent creators from reviewing or approving their own listings and prevent reviewers from changing creator content silently.
- Support correction, resubmission, suspension, and takedown without erasing the audit trail.

## 3. Non-goals

- Checkout, payments, orders, licenses granted by purchase, payouts, or escrow.
- Managed source-code hosting, executable previews, automated deployment, or running submitted packages.
- Automatic ownership certification, legal opinions, malware-free/security certification, or universal compatibility verification.
- GitHub OAuth/repository ownership integration in this release.
- Organization/team collaboration or multi-user creator workspaces.
- Creator subscriptions, premium listing placement, performance analytics, or promotional campaigns.
- Full KYC/KYB or payout eligibility; creator publishing eligibility is not a financial onboarding decision.
- A configurable multi-stage enterprise moderation engine.

## 4. User stories

- As an enabled creator, I can create a draft without making it public.
- As a creator, I can explain the product, intended use, technical requirements, license, price/quote model, delivery, and support.
- As a creator, I can declare my ownership or authority to distribute the product and provide supporting information when requested.
- As a creator, I can submit a complete revision and see that it is awaiting review.
- As a creator, I can understand review feedback, make changes in a new revision, and resubmit.
- As a reviewer, I can review only assigned submissions and inspect the exact revision and evidence submitted.
- As a reviewer, I can record a reasoned decision without editing the creator's submission.
- As an operator, I can suspend or unpublish a listing when rights, safety, policy, or accuracy concerns arise.
- As a buyer, I see only the current approved public revision, never drafts or review material.

## 5. Listing content requirements

### 5.1 Creator identity and eligibility

1. Only an authenticated account with explicitly granted creator capability can create or submit a listing. Creator capability is granted by an authorized operator after lightweight eligibility checks: reachable account/basic profile, rights-authority declaration, contact route, and acceptance of creator terms/IP rules. This is not ownership certification or blanket KYC/KYB.
2. A creator profile must exist and meet the minimum public identity requirements before first publication. Profile completion is not identity verification.
3. An individual creator must be able to publish without creating an organization or team workspace.
4. Creator profile fields exposed publicly must be explicitly classified as public; private account contact details are never copied into listing payloads by default.
5. Changes to creator capability or account status must be enforced on every server request, including already-open editor sessions.

### 5.2 Listing draft fields

The editor should capture, where applicable to the selected category:

- Product name, concise summary, problem/use case, audience, and detailed description.
- Product type/category and relevant technology/stack tags.
- Current product version and version-specific supported environments, dependencies, prerequisites, and known limitations.
- Demo, documentation, screenshots, changelog, and external references.
- License identifier/name, authoritative license text or reference, permitted-use summary, and material restrictions.
- Price model: free, fixed price, quote required, or not yet publicly disclosed. Currency and price rules remain subject to business/legal decisions.
- Delivery method and prerequisites, stated without implying platform-hosted downloads if delivery is external or creator-managed.
- Maintenance status, release/update information where known, and known issues.
- Support scope, included duration/terms if offered, exclusions, and expected contact route.
- Ownership/distribution-rights declaration and any requested supporting evidence.
- Required policy acknowledgements and confirmation that submitted material may be reviewed and displayed under the platform's publishing terms.

D-11 approves selecting one narrow initial category using buyer demand, credible product supply/rights paths and review capacity. The first launch category is **Developer Tools**: software products, developer utilities, SDKs, APIs, templates, plugins and related digital tools. Its submission requirements are category-specific; do not make every optional field mandatory. A creator can save an incomplete draft and see the exact blockers preventing submission.

For the first Developer Tools release, submission requires: product summary, problem/use case, target audience, detailed description, at least one technology tag, at least one supported environment, product version, identifiable license name and authoritative license URL, price model (and amount/currency for fixed-price offers), delivery method, support scope, maintenance status, explicit rights declaration, and creator-terms acceptance. Demo and documentation URLs, dependencies, prerequisites, limitations, and release notes remain optional unless a later category policy makes them mandatory.

### 5.3 Rights and license declarations

1. Before submission, the creator must affirm that they own the submitted work or have sufficient rights/authority to offer it under the stated license and commercial terms.
2. The declaration records the submitting user, listing revision, declaration text/version, timestamp, and relevant context.
3. The creator identifies third-party dependencies/components and applicable licenses to the extent required by the selected category and policy.
4. A declaration is an attributable claim, not proof of ownership or a legal determination.
5. Reviewer evidence requests must be specific and proportionate. Do not collect credentials, private repository secrets, unrelated customer data, or unnecessary identity documents.
6. Evidence access is restricted to assigned reviewers and specifically authorized trust/operations staff; evidence is never exposed publicly or to buyers.
7. If rights are disputed or cannot be substantiated to the required standard, publication is blocked pending resolution. The policy for rejection, appeal, and takedown must be defined before launch.
8. License changes that materially affect buyer rights require a new revision and review. Published license terms must not be silently overwritten. Display the creator-declared license and authoritative terms; any platform summary is clearly non-authoritative. Product license remains separate from implementation, support and maintenance agreements.

### 5.4 Draft save and editing

1. Creators can save drafts incrementally, including incomplete drafts.
2. Drafts are private to the owning creator and any explicitly authorized collaborator if collaboration is later approved; no organization access is implied.
3. The server validates field types, lengths, allowed values, URLs, and category rules. Client validation improves usability but is not authoritative.
4. Saving a draft does not submit it, publish it, or create a public URL.
5. A creator may edit a draft at any time. Editing a submitted revision must not mutate the snapshot under review; edits create or update a separate draft revision.
6. Concurrent edits must not silently overwrite another saved version. Use optimistic concurrency or an equivalent conflict-detection mechanism.
7. Deleting a draft is permitted only when it is not the source of a published listing or an active review/audit record; deletion/retention policy remains to be finalized.

## 6. Submission and review lifecycle

### 6.1 Proposed states

| State | Meaning | Publicly visible |
|---|---|---:|
| Draft | Creator is preparing content | No |
| Submitted | Immutable revision awaits review/assignment | No |
| In review | Assigned reviewer is assessing the revision | No |
| Changes requested | Reviewer requires creator action | No |
| Resubmitted | New revision submitted after feedback | No |
| Approved | Review passed; publication action may proceed | Not until published |
| Published | Approved revision is the current public listing | Yes |
| Rejected | This submitted revision was not accepted | No |
| Suspended | Previously public listing is temporarily unavailable | No |
| Unpublished | Listing is intentionally no longer public | No |
| Withdrawn | Creator withdrew the submission before final publication | No |

State transitions must be server-controlled and validated against current persisted state. A UI status change or client-supplied status is never sufficient.

### 6.2 Creator actions

- Create and save a draft.
- Edit an owned draft.
- Run a submission-readiness check and see field-level issues.
- Submit a specific revision after required declarations and acknowledgements.
- View current review status and creator-visible feedback.
- Create a revised draft and resubmit after changes are requested.
- Withdraw a submission where policy permits.
- Request review/appeal of a rejection under the published policy.
- Request unpublication of a published listing; platform takedown and suspension authority remains with operations.

Creators cannot self-approve, self-publish, assign reviewers, edit review outcomes, alter immutable submitted snapshots, or access another creator's drafts/evidence.

### 6.3 Reviewer actions

1. A reviewer sees only submissions assigned to them or explicitly placed in an authorized unassigned queue.
2. Before review, the system checks reviewer capability, assignment, and conflict of interest.
3. A reviewer cannot review or decide on a listing they own, authored, materially contributed to, or have another declared conflict with.
4. Reviewers assess completeness, rights/license declarations, content policy, accuracy of public claims, external references, and required evidence.
5. Reviewers may record:
   - **Request changes** with actionable, creator-visible reasons and field references.
   - **Reject** with a reason code and explanation.
   - **Approve** with a checklist/outcome and any bounded public review statement permitted by policy.
6. Reviewers cannot edit submitted content or represent creator declarations as independently verified.
7. Reviewer decisions record actor, timestamp, revision ID, decision, reason, checklist outcome, evidence references, and policy version.
8. Reviewer approval and publication are separate proposed transitions. Approval does not make the listing public.
9. An actor with explicit publishing permission (separate from reviewer permission) publishes the exact approved revision. The same person may hold both capabilities only if the resource-level conflict policy permits it; the reviewer cannot publish a listing they authored or materially contributed to.
10. Review assignment, reassignment, and override are restricted and audited.

### 6.4 Publication and post-publication changes

1. Only an approved revision may be published.
2. Publishing selects an exact approved revision as the current public revision and records who/what published it and when.
3. The publication transition triggers public catalog/detail visibility and the relevant cache/index/sitemap invalidation requirements from [Public catalog and product detail](public-catalog-and-product-detail.md).
4. A creator editing a published listing creates a new draft revision; the currently published revision remains public until the new revision passes review and is published.
5. Material changes to product identity, license, price model, delivery, supported environments, dependencies, rights declarations, or support promises require review before replacing the public revision.
6. Minor typo/content corrections may use a narrower policy only after it is defined; do not create an unreviewed bypass.
7. A listing may be suspended/unpublished by authorized operations staff for rights disputes, safety/security reports, misleading claims, prohibited content, or legal requirements. Suspension blocks public discovery and new inquiries. Rights/legal/safety/security/creator-access concerns route open inquiries to assigned support; temporary non-risk unavailability may remain with the currently authorized creator; ambiguous cases default to support. No automatic transfer.
8. Suspension must immediately block new inquiries and remove the listing from public discovery under the public catalog invalidation policy.
9. Reinstatement requires a recorded decision and a valid approved revision; a suspension cannot be cleared solely by creator-side UI action.
10. Historical public revisions and decision records follow record-class retention rules, legal holds and jurisdiction-specific review; no universal retention period is assumed. Public URLs must not expose historical private content.

## 7. Review checklist and evidence boundaries

The initial reviewer checklist should be small, explicit, and tied to policy:

- Listing is complete for its category and understandable to a buyer.
- Creator capability and required declarations are present.
- Ownership/distribution authority declaration is complete; any required evidence has been reviewed by an authorized person.
- License is identifiable and consistent with the stated offer to the extent the reviewer can assess.
- Product description, screenshots, demo, and links do not contain prohibited or clearly misleading material.
- Compatibility, security, maintenance, and support statements are attributed and not overstated.
- Price/quote, delivery, and support expectations are internally consistent.
- Public fields contain no private data or third-party confidential information.
- Any independent verification statement has bounded, recorded evidence and limitations.

The checklist does not make a reviewer a lawyer, security auditor, or compatibility tester. Review outcome must describe what was actually reviewed and what was not.

**Submitted code is untrusted.** No reviewer may execute uploaded source, binaries, install scripts, containers, or packages on a developer workstation, production application server, or shared primary infrastructure. Any future technical verification requires a separately designed isolated environment, threat model, authorization, and approval.

## 8. Permissions and separation of duties

| Action | Creator owner | Assigned reviewer | Publishing operator/admin |
|---|---:|---:|---:|
| Create/edit own draft | Allow | Deny | Only if explicitly assigned support action |
| Read another creator's draft | Deny | Only assigned review snapshot/evidence | Exceptional, purpose-limited access with audit |
| Submit own revision | Allow | Deny | Deny |
| Read assigned submission | Own listing view only | Allow | Explicit operational need |
| Request changes/reject/approve | Deny | Allow, if no conflict | Restricted override only with reason/audit |
| Publish approved revision | Deny | Deny by default | Allow under explicit publishing permission |
| Suspend/unpublish listing | Request only | Flag/recommend only | Allow with policy/reason |
| View private rights evidence | Own submitted evidence | Assigned reviewer | Restricted trust/operations role |
| Change reviewer assignment | Deny | Deny | Authorized reviewer manager/admin |
| Edit review/audit history | Deny | Deny | Deny; append correction event instead |

All permissions are enforced server-side at resource/action/field level. The canonical access model is [the MVP authorization matrix](../product/authorization-matrix.md). Privileged access, assignment changes, overrides, publication, suspension, and evidence access are auditable.

## 9. Audit and revision integrity

Record immutable or append-only audit events for:
- Draft creation, deletion/withdrawal, and material edits.
- Revision creation, submission, resubmission, and snapshot identity.
- Rights declaration acceptance and declaration/policy version.
- Evidence upload, access, replacement, and disposition.
- Review assignment/reassignment and conflict checks.
- Review checklist completion and decisions with reasons.
- Approval, publication, suspension, unpublication, reinstatement, and takedown.
- Creator capability changes affecting listing access.

Audit records should include actor, action, target resource/revision, timestamp, outcome, reason/correlation context, and policy version where relevant. Do not log credentials, secret tokens, full private evidence contents, or unnecessary personal data. Corrections are appended as new events; historical decisions are not silently rewritten.

## 10. UX states and failure handling

| Situation | Expected behavior |
|---|---|
| Creator capability missing/revoked | Deny editor/submission access; explain how to request access without exposing internal role details |
| New draft | Clear empty editor and save-draft path |
| Incomplete draft | Save allowed; submission readiness lists blocking fields |
| Save failure | Preserve local form input safely and allow retry |
| Concurrent edit | Detect conflict and offer reload/compare/reapply; never silently overwrite |
| Submitted/in-review | Read-only snapshot with clear status and submission timestamp |
| Changes requested | Show actionable feedback and affected fields; allow a new revision |
| Rejected | Show creator-visible reason and policy-based appeal route |
| Approved, not published | Explain publication is pending; do not show a public link prematurely |
| Published | Show current public status and preview/link |
| Suspended/unpublished | Explain public unavailability and creator next steps where appropriate |
| Evidence required | Explain why it is needed, accepted formats, access restrictions, and retention summary |
| Unsafe/invalid URL or file | Reject with actionable validation; do not preview or execute |
| Reviewer conflict | Block review and route for reassignment |
| Unauthorized direct URL/API | Deny without revealing another creator's private listing or evidence |

## 11. Security, privacy, and abuse requirements

- Enforce creator ownership and reviewer assignment server-side; do not rely on route guards or hidden buttons.
- Prevent IDOR across listing IDs, revision IDs, evidence IDs, review tasks, and creator profile IDs.
- Use immutable submitted snapshots so creators cannot alter content while review is in progress.
- Validate all fields, file types, sizes, content types, and URLs; treat filenames and MIME headers as untrusted.
- Store any submitted evidence privately with least-privilege access, retention limits, malware-scanning strategy, and access audit before accepting uploads.
- Do not accept secrets, credentials, private customer datasets, or unrelated personal data as rights evidence.
- Escape/sanitize rendered creator content; prevent stored XSS, SSRF through server-side URL previews, unsafe schemes, and active content embedding.
- Do not fetch arbitrary external URLs server-side without an explicit SSRF-safe design. Link validation should not become an unrestricted URL fetcher.
- Apply rate limits and abuse controls to draft creation, submission, evidence upload, and review actions.
- Protect against spam listings, impersonation, repeated policy evasion, malicious links, and reviewer harassment.
- Preserve evidence and audit history needed for a rights complaint or takedown while limiting access and retention.
- Define appeal and correction routes so a moderation error can be challenged without editing historical audit records.
- Avoid claiming legal compliance, ownership certification, malware-free status, or security certification from the presence of a declaration or review.

## 12. Acceptance criteria

1. Only authenticated accounts with explicitly granted creator capability can create or submit listings.
2. A creator can save an incomplete draft without publishing it.
3. Drafts and submitted revisions are inaccessible to other creators and the public.
4. Submission is blocked when category-required fields, rights declaration, license information, or required acknowledgements are missing.
5. A submitted revision is immutable for the duration of its review; subsequent creator edits create a distinct revision.
6. The creator can see current status and creator-visible feedback for only their own listings.
7. A reviewer can access only assigned submissions and evidence within their permission scope.
8. A reviewer cannot review or decide on their own listing or a conflicted submission.
9. Review decisions require an explicit outcome and reason/checklist appropriate to that outcome.
10. A reviewer cannot silently alter creator-submitted content.
11. Only an approved revision can be published, and publication records the exact revision and publishing actor.
12. Public catalog/detail APIs expose only the current published revision; draft, submitted, changes-requested, rejected, suspended, and unpublished revisions remain private.
13. Editing a published listing does not change public content until the new revision passes review and is published.
14. Suspension/unpublication removes the listing from public discovery and blocks new inquiries under the catalog feature's freshness policy.
15. Rights evidence is private, access-controlled, and access-audited; it is not returned in public payloads.
16. No submitted code/package is executed as part of routine listing review.
17. Privileged grants, assignments, decisions, publication, suspension, and evidence access create attributable audit events.
18. Unauthorized direct API/URL access is denied even when the caller manipulates IDs, status values, or role claims.
19. Creator-facing and reviewer-facing screens provide loading, empty, validation, error, conflict, access-denied, and recovery states.
20. The creator can understand that submission review is not a guarantee of legal ownership, security, compatibility, or production readiness.

## 13. Test scenarios

### Positive
- Enabled creator creates and saves an incomplete draft.
- Creator completes required fields and submits a revision with rights declaration.
- Creator sees submitted status and cannot modify the in-review snapshot.
- Reviewer opens an assigned submission and records a changes-requested outcome with actionable field feedback.
- Creator creates a new revision and resubmits.
- Conflict-free reviewer approves the exact resubmitted revision.
- Authorized publishing operator publishes the approved revision.
- Public catalog/detail show the newly published revision and no private review data.
- Authorized operator suspends a published listing; public discovery and inquiry eligibility are removed.

### Negative / security
- Buyer or visitor attempts to create/edit/submit a listing.
- Creator A guesses Creator B's draft, revision, evidence, or submission IDs.
- Creator modifies a submitted revision through a stale editor or direct API call.
- Creator supplies a forged creator ID, owner ID, role, reviewer ID, or status transition.
- Reviewer accesses an unassigned submission or evidence record.
- Reviewer attempts to review their own listing or a conflicted listing.
- Reviewer attempts to edit submitted creator content or rewrite a prior decision.
- Creator attempts to approve or publish their own listing.
- Unapproved, rejected, suspended, or unpublished revision is requested through public catalog, direct detail, search, or sitemap.
- Evidence URL/file contains unsafe content, oversized payload, deceptive MIME type, or a path traversal filename.
- Rich text contains script/event handlers; external URL uses an unsafe scheme or triggers server-side request forgery.
- Rights evidence is included in a public API response, HTML source, logs, or analytics payload.
- Suspension occurs while a creator or buyer has a stale page open; unauthorized publish/inquiry action is rejected.
- Audit history is altered or deleted by a user who can perform ordinary review actions.
- A declaration is rendered as a verified ownership or security certification without independent evidence.

## 14. Dependencies and unresolved product decisions

| Decision | Current proposal | Resolution gate |
|---|---|---|
| Creator onboarding/eligibility | Explicit creator capability; exact eligibility process open | Product and abuse policy |
| Public creator profile minimum | Minimum public identity needed for first publication; profile mockup remains pending approval | Product/design |
| Category-specific required fields | Small required core plus conditional fields | Initial category and sample listings |
| Rights declaration wording | Explicit attributable declaration; exact text/policy open | Legal/product review |
| Evidence requirements | Risk-based, proportionate, private; do not collect by default without reason | Trust/legal policy |
| License catalog and custom licenses | Show authoritative terms; accepted license policy not selected | Legal/product |
| Price and delivery options | Free/fixed/quote/undisclosed; delivery disclosure only | Business model |
| Review checklist and rejection reasons | Small standard checklist with reason codes | Operations policy |
| Review assignment | Assigned reviewer; queue/unassigned workflow needs operational decision | Operations |
| Approval vs publication | Separate publish action is safer baseline | Operations/security |
| Appeal and takedown SLA | Required policy but no SLA assumed | Operations/legal |
| Evidence upload | Only if a concrete review need exists and secure private storage is designed | Security/architecture |
| External repository connection | Deferred; no OAuth or ownership inference | Separate discovery |
| Verification claims | Publication review distinct from independent technical verification | Trust policy |
| Retention/deletion | Preserve necessary decision/audit history with defined limits | Privacy/legal |

## 15. Rollout and operational requirements

Before release:
- Define creator eligibility and public profile minimum.
- Approve category-specific required listing fields and rights/license declarations.
- Define reviewer assignment, conflict-of-interest, decision reasons, appeal, and takedown policies.
- Decide whether publication is a separate operator action after approval.
- Establish private evidence handling, retention, and access auditing before enabling evidence uploads.
- Define the no-execution rule for submitted code and any separately authorized isolated verification process.
- Test publication state across catalog, detail, search, sitemap, cache, and inquiry eligibility.
- Train reviewers on the difference between completeness/policy review and legal/security/compatibility certification.
- Ensure an accountable operations owner can process submissions, complaints, and takedowns.

## 16. Approval boundary

The inquiry-first MVP implementation is authorized within the existing approved repository scope. This feature specification does not authorize identity verification, KYC/KYB, repository OAuth, evidence-upload infrastructure, code scanning/execution, payment onboarding, or public launch. D-01, D-04–D-07 and D-11–D-12 are approved product policies; Developer Tools is the selected first launch category. Legal review of license/terms, reviewer conflict controls, suspension procedures, appeals and named operational ownership remain launch gates. The separation of reviewer approval from publication is approved in decision 0002.

## Related documents

- [Feature map](feature-map.md)
- [Identity and access](identity-and-access.md)
- [Public catalog and product detail](public-catalog-and-product-detail.md)
- [Product listing field policy](../product/listing-field-policy.md)
- [MVP screen specifications](../product/mvp-screen-specifications.md)
- [MVP authorization matrix](../product/authorization-matrix.md)
- [End-to-end workflows](../product/user-journeys.md)
- [Conceptual domain model](../architecture/domain-model.md)
- [Security baseline](../architecture/security.md)
- [Mockup register](../design-system/mockup-register.md)

## 17. Approved policy alignment — D-04–D-07, D-11 and D-12

- **Creator grant (D-05):** operator-granted capability after lightweight eligibility checks; signup/profile completion alone is insufficient. No blanket KYC/KYB is implied.
- **Suspension (D-04):** public visibility and new inquiry creation stop immediately. Existing inquiries follow risk-based support disposition; no automatic successor transfer.
- **Access changes (D-06):** former creator access is revoked. Open cases move to assigned support. A successor receives only explicitly reassigned, scoped access after relationship verification and privacy review; buyer notice/consent policy must be implemented.
- **Staff conflicts (D-07):** no conflicted self-review/self-publication; support remains assigned-case only; exceptional administrator access is reasoned, audited and reviewable.
- **Category (D-11):** Developer Tools is selected as the first launch category; its first-release mandatory submission fields are defined in section 5.2.
- **License (D-12):** authoritative creator-declared license terms are primary; platform explanation is non-authoritative. Legal review remains a launch gate.

No item above approves an application build, physical schema, upload/execution environment, or public launch.
