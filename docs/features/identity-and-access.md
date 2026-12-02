# IDN-001 / IDN-002 / IDN-004 — Account access and authorization

**Status:** Draft feature specification — controlled first-slice implementation authorized; authentication provider/session integration remains gated  
**Version:** 0.2  
**Last updated:** 2026-12-01  
**Priority:** P0 candidate; priority does not constitute approval  
**Owner:** Product and Security (to be assigned)  
**Scope:** Inquiry-first MVP identity, authentication, account recovery, role assignment, and resource-level authorization

This specification consolidates the minimum identity capabilities required by the inquiry-first workflows. It does not select an authentication provider, session technology, database schema, or application framework.

## 1. Problem and target users

Maketrail needs to distinguish an authenticated human from the permissions that person has on a specific resource. A signed-in buyer must not gain creator or operations access automatically; a creator must not gain access to another creator's listings or inquiries; and privileged staff must receive only the permissions needed for assigned work.

**Target actors:** public visitor, buyer, creator, listing reviewer, support operator, and restricted platform administrator.

## 2. Goals

- Support one human account that can act as a buyer and, when explicitly enabled, as a creator.
- Provide reliable sign-in, sign-out, account recovery, and session revocation.
- Keep authentication separate from role and resource authorization.
- Enforce least privilege and deny by default on every protected server-side operation.
- Support auditable grants/revocations of privileged roles.
- Prevent self-review and conflicts of interest for a user's own listing.
- Provide safe recovery and access-denied experiences.

## 3. Non-goals

- Organization accounts, team membership, shared workspaces, SSO, enterprise provisioning.
- Payment, payout, finance, order, or entitlement permissions.
- Guest inquiry; the approved MVP requires an authenticated buyer account (decision 0005).
- Choosing an identity provider, passwordless/MFA method, session cookie/token strategy, or database schema.
- Fine-grained configurable policy engine or customer-defined roles.
- Automated risk scoring or behavioral profiling.

## 4. User stories

- As a visitor, I can browse public listings without creating an account.
- As a buyer, I can authenticate, use a buyer-chosen in-platform display name (or neutral “Buyer” fallback), and access only inquiries I submitted.
- As a creator, I can access creator functions only after creator capability is explicitly granted and can manage only my own resources.
- As a reviewer, I can review only assigned submissions and cannot review my own listing.
- As support, I can access only assigned cases and cannot approve or publish listings.
- As an administrator, I can grant/revoke privileged capabilities through a restricted, audited process.
- As a user, I can recover access without exposing whether another person's account exists.

## 5. Functional requirements

### 5.1 Account and authentication

1. A user account represents one human identity; buyer and creator are capabilities, not separate login identities.
2. Public catalog and published product details remain accessible without authentication.
3. Protected buyer, creator, and operations actions require an authenticated session.
4. Sign-in and recovery responses must not reveal account existence to unauthenticated callers.
5. Account recovery must use a verified channel and a short-lived, single-use recovery mechanism; exact delivery and credential method remain technical decisions.
6. Users can sign out; security-sensitive recovery and account compromise workflows can revoke active sessions.
7. Authentication state must not be trusted from client storage alone. Every protected request is authenticated server-side.
8. Safe return-to-task behavior may preserve an internal route after sign-in, but external/open redirect destinations must be rejected.
9. Email verification policy and whether it is mandatory for every account action remain open until product and abuse requirements are confirmed.

### 5.2 Capability and role assignment

1. A newly registered account receives no creator, reviewer, support, or administrator privilege by default.
2. Buyer capability is the default authenticated participation context; it grants access only to resources owned by that user.
3. Creator capability requires an explicit operator grant after the lightweight eligibility checks in D-05: reachable account/basic profile, rights-authority declaration, contact route, and acceptance of creator terms/IP rules. This is not proof of ownership and does not imply blanket KYC/KYB.
4. Reviewer and support capabilities are granted only by an authorized administrator or controlled operations process.
5. Platform administration is restricted, separate from routine reviewer/support work, and requires elevated safeguards.
6. Role grants and revocations record grantor, recipient, scope, timestamp, reason, and resulting permissions.
7. A role change must take effect on subsequent server-authorized requests; stale client state cannot preserve revoked access.
8. A person may hold multiple capabilities, but conflicting actions on the same resource are denied. A creator cannot approve, reject, or independently verify their own listing.

### 5.3 Resource-level authorization

1. Every protected read and mutation checks authenticated identity, required capability, resource relationship, resource state, and action-specific policy.
2. User-supplied resource IDs, role names, status values, creator IDs, and ownership claims are untrusted inputs.
3. Buyers can read/update/withdraw only their own inquiries and buyer-visible responses.
4. Creators can manage only their own profile/listings and inquiries routed to those listings while authorized.
5. Reviewers can access assigned submissions/evidence and perform only allowed review transitions.
6. Support operators can access assigned cases and minimum necessary context; support does not imply listing approval or role management.
7. Administrators do not receive routine unrestricted access to private inquiry content. Exceptional access requires explicit purpose, elevated permission, and audit.
8. Public access is restricted to explicitly public creator fields and the current published listing revision.
9. Authorization must be enforced consistently for page data, APIs, exports, search results, background jobs, and notification payloads.

## 6. Proposed capability matrix

This is a concise feature-level summary. The canonical resource/action and field-level matrix remains [the MVP authorization matrix](../product/authorization-matrix.md).

| Capability | Default | Grant condition | Key restriction |
|---|---|---|---|
| Public visitor | Yes, no account | None | Published/public data only |
| Buyer | Authenticated account | Successful authentication | Own inquiries only |
| Creator | No | Explicit creator onboarding/profile authorization | Own listings and routed inquiries |
| Listing reviewer | No | Restricted operator grant | Assigned reviews; no self-review |
| Support operator | No | Restricted operator grant | Assigned cases; no publication authority |
| Platform administrator | No | Exceptional restricted grant | Role administration/emergency actions audited |

## 7. Data and privacy requirements

- Store only account data needed for authentication, recovery, communication, and legal obligations.
- Keep private contact details separate from public creator profile fields. The public profile is limited to a display name/approved creator name, short biography/capability summary, creator-supplied public portfolio links, attributed experience claims, and public listings; exact field disclosure remains subject to privacy review.
- Do not expose buyer email/contact details to creators by default.
- Do not include credentials, recovery tokens, session secrets, or unnecessary personal data in application logs or audit metadata.
- Provide a defined process for account closure, data access/deletion requests, and retention exceptions before production data collection. Retention must be defined by record class, purpose, jurisdiction, legal basis, trigger, deletion/anonymization behavior, backup expiry and legal-hold exception; no universal period is assumed.
- Record privileged access to sensitive inquiry/evidence records with actor, target, purpose, time, and outcome.

## 8. Failure, abuse, and recovery states

| Scenario | Expected behavior |
|---|---|
| Invalid credentials or unknown account | Generic failure response; no account enumeration |
| Expired/revoked session | Deny protected request; require re-authentication |
| Account recovery token expired/reused | Reject; allow safe restart without revealing account state |
| User lacks capability | Deny action; show safe explanation and appropriate request path |
| User has role but not resource relationship | Deny without disclosing resource existence |
| Creator attempts self-review | Deny and record security-relevant event |
| Role revoked while session active | Subsequent protected requests reflect revocation |
| Repeated sign-in/recovery abuse | Apply risk-appropriate rate limiting and monitoring; thresholds are operational decisions |
| Privileged grant/revocation fails | Do not partially apply; expose clear operator error and preserve audit consistency |

## 9. Security considerations

- Deny-by-default server authorization; no client-only role gates.
- Prevent insecure direct object reference (IDOR) across inquiries, listings, evidence, and support cases.
- Protect against credential stuffing, brute force, recovery abuse, session fixation/theft, CSRF where cookie-based sessions are used, and open redirects.
- Use secure transport and appropriately protected credential/session storage; exact controls depend on the selected identity architecture.
- Require stronger authentication or step-up verification for high-impact operator actions where risk assessment warrants it.
- Apply separation of duties, assignment checks, self-review denial, and auditable emergency access.
- Avoid leaking private data through search, caches, logs, analytics, notification previews, or error messages.
- Define account compromise response, session revocation, privileged account recovery, and incident escalation before launch.

## 10. Analytics and audit events

Operational/security events:
- Account registration and verification outcome (without secrets).
- Sign-in success/failure and rate-limit outcome, with privacy-conscious retention.
- Recovery requested/completed/failed.
- Session revoked or expired where relevant.
- Creator capability granted/revoked.
- Reviewer/support/admin capability granted/revoked.
- Privileged access to sensitive records, including purpose.
- Authorization denial for sensitive resources, with enough metadata for monitoring but no sensitive payload.
- Self-review/conflict denial.

Analytics must not collect passwords, tokens, full recovery links, or message contents.

## 11. Dependencies and open decisions

| Decision | Current position | Owner / gate |
|---|---|---|
| Buyer inquiry identity | Authenticated-only; guest inquiry excluded by approved MVP scope | Resolved by decision 0005 |
| Authentication method/provider | Not selected | Architecture discovery |
| Session model and revocation | Required behavior specified; mechanism open | Architecture/security |
| Email verification | Required channel for recovery; mandatory account verification policy open | Product/security |
| MFA / step-up | Evaluate for reviewer/admin actions | Security risk assessment |
| Creator onboarding | Explicit operator grant after lightweight eligibility checks; operational checklist and accountable grantor remain to be assigned | Operations |
| Privileged role provisioning | Restricted, audited grant/revoke required | Operations/security |
| Account closure and retention | Policy and jurisdiction review required | Legal/privacy |
| Support/admin exceptional access | Purpose-bound, audited; exact approval path open | Security/operations |

## 12. Acceptance criteria

1. A visitor can browse published catalog and product details without an account.
2. An unauthenticated caller cannot read or mutate private buyer, creator, or operations resources.
3. A buyer can read and update only their own inquiries; changing an identifier cannot expose another buyer's record.
4. A creator can manage only creator resources for which they have an active ownership/authorization relationship.
5. A creator cannot approve/reject/verify their own listing, even if they also hold reviewer capability.
6. A reviewer cannot access unassigned submissions or perform support-only/administrator-only actions.
7. A support operator cannot publish, approve, reject, or grant roles.
8. A user with no explicit operations capability cannot access operations data or actions.
9. Revoking a role or session removes access on subsequent protected requests.
10. Sign-in and recovery behavior does not reveal whether an arbitrary email/account exists.
11. A forged client role, user ID, creator ID, or resource ID never grants access.
12. Privileged role grants/revocations and exceptional sensitive access produce attributable audit events.
13. Public listing and creator responses never include private contact data or review evidence.
14. Authorization checks apply equally to API reads/writes, exports, search, background tasks, and notification content.

## 13. Test scenarios

### Positive
- Authenticated buyer creates an inquiry for a currently published product and reads it afterward.
- Authorized creator edits their own draft and responds to an inquiry routed to their product.
- Assigned reviewer reads a submission and records an allowed decision on another creator's listing.
- Assigned support operator reads an assigned case and records an attributed support action.
- Authorized administrator grants/revokes an operations capability and the change is audited.

### Negative / abuse
- Buyer A requests Buyer B's inquiry by ID, slug, or alternate endpoint.
- Creator A requests Creator B's listing, inquiry, or private evidence.
- Creator with reviewer capability attempts to review their own listing.
- Support operator attempts to approve or publish a listing.
- Reviewer attempts to access an unassigned submission.
- User changes role/user/resource identifiers in request payloads or client state.
- Revoked user reuses an existing session to access a protected resource.
- Recovery endpoint is probed for account enumeration or token replay.
- Private contact/evidence is requested through search, export, notification, or cache paths.
- A public endpoint is called with a draft, rejected, or suspended listing identifier.

## 14. Rollout and operational requirements

Before any public release:
- Document account recovery and compromised-account handling.
- Establish privileged account provisioning and emergency revocation ownership.
- Define audit access and retention policy.
- Test role revocation and session invalidation end to end.
- Monitor authentication abuse and sensitive authorization denials.
- Complete privacy/legal review for the actual launch countries and data flows.
- Ensure support can recover legitimate users without bypassing authorization controls.

## 15. Approval boundary

This is a draft feature specification, not an approved implementation task. It does not authorize a provider choice, schema migration, UI implementation, deployment, or launch. The approved product-policy baseline includes explicit creator grants, resource-level conflict checks, assigned-case support, authenticated-only buyer inquiries, and the decision 0006 buyer display-name/privacy defaults. The detailed capability/field matrix, control-owner procedures, jurisdiction-specific retention schedule, security review and feature acceptance criteria remain to be reviewed before engineering authorization.

## Related documents

- [Feature map](feature-map.md)
- [MVP authorization matrix](../product/authorization-matrix.md)
- [MVP screen specifications](../product/mvp-screen-specifications.md)
- [End-to-end workflows](../product/user-journeys.md)
- [Security baseline](../architecture/security.md)
- [Threat model](../architecture/threat-model.md)

## 16. Approved policy alignment — D-04–D-07, D-09–D-10 and inquiry identity defaults

The following policy decisions are approved in [decision 0003](../decisions/0003-trust-operations-and-access-control.md) and [decision 0004](../decisions/0004-mvp-launch-and-operating-policy.md):

- Creator access is a separately granted capability; account creation or profile completion never grants it automatically.
- Staff capabilities may coexist, but resource-level conflicts prohibit review/publication of a listing a person owns, authored or materially contributed to. Support is assigned-case only; exceptional administrator access is purpose-bound, audited and reviewable.
- Former creator access is revoked immediately on subsequent server authorization checks. Open inquiries move to assigned support; successor access requires explicit, audited, scoped reassignment and privacy review. No automatic inheritance.
- Public creator profile data is explicitly classified and minimal. Creator capability or profile review is not a “verified creator” claim.
- Retention is defined by record class and purpose with jurisdiction-specific legal review, legal-hold handling and deletion of derived copies/backups. No retention period is selected here.
- Buyer inquiry requires an authenticated account; creators see the buyer-chosen in-platform display name or neutral “Buyer” fallback, never legal identity/contact details by default.

These are approved product policies, not a completed staff operating procedure, privacy assessment, retention schedule, or implementation authorization.
