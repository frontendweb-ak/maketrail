# Trust operations and access-control policy

**Status:** Accepted — product owner approval recorded; control-owner follow-through remains  
**Version:** 0.1  
**Date:** 2026-12-01  
**Decision IDs:** D-04, D-05, D-06, D-07  
**Scope:** Listing suspension, creator capability grants, historical inquiry access, and staff role conflicts  
**Authority:** This proposal is not an approved ADR, authorization freeze, or implementation authorization.

## 1. Context

The core listing and inquiry workflow decisions D-01–D-03 are accepted in [decision 0002](0002-listing-publication-and-inquiry-workflow.md). The next unresolved layer is operational trust: what happens when a listing or creator becomes ineligible, who may become a creator, who can access old private inquiries, and how staff duties avoid conflicts.

The recommendations aim to preserve buyer privacy and historical evidence while allowing a small operations team to run the marketplace. They do not require enterprise organization workspaces, mandatory KYC/KYB, or a large staff hierarchy.

## 2. D-04 — Suspension and open inquiry disposition

### Proposed decision

Suspension immediately removes the listing from public discovery and blocks new inquiries. Existing inquiries are preserved; their disposition depends on the reason and risk.

1. **Rights, legal, safety, security, fraud or creator-access concern:** move every affected open inquiry to Needs operator review, assign it to support, and revoke creator access where the underlying creator/listing relationship is no longer trusted.
2. **Temporary non-risk unavailability** (for example, maintenance or creator capacity pause): existing inquiries may remain with the currently authorized creator if the creator remains eligible and the suspension reason does not affect the trustworthiness of that relationship. The buyer receives a neutral status explanation where the interruption materially affects the conversation.
3. **Unclear or mixed reason:** default to Needs operator review until an authorized operator records a safe disposition.
4. Do not automatically transfer historical inquiries to a new creator or owner.
5. Restoring public visibility requires an authorized restoration decision, resolution of the suspension basis, and confirmation that the currently published revision remains approved and eligible. If material rights, safety, license or product claims changed, require a fresh review and separate publication action.

Suspension is a listing-level restriction; it must not erase the listing, prior public revision, inquiry history or audit trail.

### Consequences

- Suspension reason codes must distinguish trust/safety restrictions from ordinary temporary unavailability.
- Inquiry routing changes and creator access revocation are effective on subsequent server-authorized requests.
- The public catalog and inquiry creation endpoints must check authoritative suspension state even if search/cache projections are stale.
- Emergency suspension must be possible for an appropriately authorized operator and must be audited; appeal and review procedures remain to be defined.

## 3. D-05 — Creator capability grant and eligibility

### Proposed decision

Creator capability is explicitly granted by an authorized onboarding/review operator after a lightweight eligibility check. Account registration, profile completion, or a user-selected “creator” role does not grant publishing access.

The initial eligibility check should be proportionate to a software-product marketplace and require:

- A reachable account and a basic creator identity/profile.
- A declaration that the applicant owns the product or has authority to distribute and license it.
- A clear contact route for rights questions, complaints and takedown requests.
- Acceptance of creator terms and marketplace content/IP rules.
- A review of obvious completeness and risk signals before enabling listing submission.

Supporting rights evidence may be requested for a particular listing or where risk warrants it. This baseline is not a claim of legal ownership verification. Do not require government identity checks, company registration, KYC/KYB or payout onboarding merely to obtain creator publishing capability unless a separate legal, fraud or payment requirement justifies it.

Capability grants, restrictions and revocations must be attributable, reasoned and auditable. Granting creator capability does not approve any listing; each listing still follows D-01 review and publication controls.

### Consequences

- The product needs a creator-access request/onboarding path and an operator decision.
- Creator profile claims and rights declarations must be clearly identified as creator-provided unless independently checked.
- A creator capability may be suspended or revoked independently of account login and buyer access.
- A capability grant does not automatically confer organization/team access, reviewer, publisher, support or administrator permissions.

## 4. D-06 — Historical inquiry access after creator or ownership change

### Proposed decision

When a creator loses capability, an account is disabled, or listing ownership/management changes:

1. Revoke the former creator's access to affected inquiries immediately on subsequent server requests.
2. Preserve the original recipient, message authorship, timestamps, state transitions and audit history.
3. Route open inquiries to an assigned support queue. Closed inquiries remain retained under the applicable record-retention policy and are not exposed to a successor by default.
4. A successor may receive access only through an explicit, audited reassignment by an authorized operator after verifying the successor's relationship to the listing and considering the buyer's privacy expectations.
5. Reassignment must specify the inquiry set and scope of history exposed. Provide only the minimum necessary history for continuity; never expose unrelated buyer inquiries or internal review/support notes.
6. Notify the buyer of a material change in the person or organization handling the inquiry, using an approved communication channel. Do not disclose internal moderation or security details.

A new creator relationship must not silently inherit the former creator's access. Reassignment does not change historical message authorship or imply that the successor authored prior statements.

### Consequences

- Current access is evaluated from current grants and assignment, not from a recipient snapshot alone.
- Support becomes the continuity owner until a specific reassignment is approved.
- The system must distinguish historical attribution from current access.
- Buyer notice wording and whether additional consent is required must be resolved with privacy/legal review before successor reassignment is enabled in production.

## 5. D-07 — Staff multi-role and resource conflict policy

### Proposed decision

A small operations team may hold multiple explicit staff capabilities where necessary, but permissions remain distinct and conflict checks apply to each resource and action.

Minimum rules:

- A person cannot review, approve, or independently verify a listing they own, authored, materially contributed to, or have another declared conflict with.
- A person cannot publish a listing revision they authored or materially contributed to. If the same person holds reviewer and publisher capabilities, a different eligible person must perform the conflicting action on that resource.
- A support operator may also hold reviewer or publisher capability, but cannot act in a support case where they are a party, the creator whose conduct is under review, or otherwise conflicted.
- Support access is assigned-case only and does not imply listing-review, publication, rights-verification or general administrator access.
- Assignment and reassignment authority is separately granted; a reviewer cannot grant themselves access to a conflicted submission.
- Emergency administrator access is exceptional, time-bounded where feasible, reasoned, audited and subject to subsequent review. It must not silently bypass immutable history or erase a prior decision.
- Every sensitive action rechecks current role grants, resource relationship, assignment, workflow state and conflict status on the server.

### Consequences

- Role grants are capabilities, not broad labels that imply access to every resource.
- Assignment records and conflict declarations are operational controls that need an accountable owner.
- The UI must make conflicts and unavailable actions understandable without exposing sensitive internal role details.
- A second person is required only for a conflicting action on a particular resource, not for every routine action or every staff role.

## 6. Cross-decision acceptance criteria

If approved:

1. A suspended listing is absent from public discovery/detail and rejects new inquiries even when caches are stale.
2. Existing inquiries affected by trust/safety suspension move to assigned support without losing messages or audit history.
3. Temporary non-risk unavailability does not unnecessarily expose private inquiry history to unrelated staff.
4. Creator capability cannot be self-granted through signup, profile fields or client-supplied role claims.
5. Creator rights declarations are not represented as independent verification.
6. Capability revocation blocks stale sessions from reading or mutating protected creator resources.
7. A former creator cannot access historical inquiries after relationship revocation.
8. A successor receives no historical inquiry access without an explicit, audited, scoped reassignment.
9. Historical message authorship is immutable when an inquiry is reassigned.
10. Staff cannot approve or publish a resource where they have a disqualifying conflict.
11. Support assignment changes revoke the former assignee's access on subsequent requests.
12. Emergency access is attributable, purpose-limited and reviewable.

## 7. Approval record

| Decision | Proposed result | Status |
|---|---|---|
| D-04 | Risk-based suspension disposition; preserve history; sensitive cases to assigned support | Approved by product owner — 2026-12-01; operational/security controls remain |
| D-05 | Explicit operator-granted creator capability after lightweight eligibility check | Approved by product owner — 2026-12-01; operational eligibility procedure remains |
| D-06 | Revoke former creator; support queue; explicit scoped successor reassignment | Approved by product owner — 2026-12-01; privacy/legal review remains a production gate |
| D-07 | Multiple staff capabilities allowed with resource-level conflict checks and assigned support | Approved by product owner — 2026-12-01; security/operations control design remains |

**Approver:** Product owner  
**Approval date:** 2026-12-01  
**Approval scope:** D-04–D-07 approved as written at product-policy level. Named control owners must complete operational, security and privacy/legal follow-through before production use.  
**Amendments:** None recorded

Approval of this proposal would resolve only D-04–D-07. It would not approve retention schedules, contact disclosure, notification channels, creator appeal policy, jurisdiction, commerce, a technology stack, or implementation.

## Related source documents

- [Cross-feature contract review](../architecture/feature-contract-review.md)
- [Workflow consistency review](../architecture/workflow-consistency-review.md)
- [Creator listing publishing and review](../features/creator-listing-publishing-and-review.md)
- [Buyer–creator product inquiry](../features/buyer-creator-product-inquiry.md)
- [Identity and access](../features/identity-and-access.md)
- [MVP authorization matrix](../product/authorization-matrix.md)
- [Decision 0002 — approved listing and inquiry workflow](0002-listing-publication-and-inquiry-workflow.md)
