# First vertical slice — inquiry-first MVP

**Status:** Authorized for controlled first-slice implementation — public intake remains gated  
**Version:** 0.2  
**Last updated:** 2026-12-02  
**Branch:** develop

## Outcome

A buyer can open a published product, sign in, submit a product-specific inquiry, and later see a persisted creator response. The creator can receive the inquiry, reply within the authorized workspace, and see the conversation's current state.

This is the first end-to-end slice of the approved inquiry-first MVP. Controlled implementation is authorized; production deployment and live public intake are not. It does not complete a purchase, grant a license, deliver software, accept a quote, or manage implementation.

## Scope

### Included

1. One selected initial product category and a small, rights-reviewed set of seed listings.
2. Public published-product detail and the minimum catalog entry point needed to reach it.
3. Sign-in/session handling sufficient for private buyer and creator actions.
4. Buyer inquiry creation and buyer-owned inquiry history/detail.
5. Creator inquiry list/detail and persisted asynchronous replies.
6. Minimum creator listing draft/submission and operator review/publication controls needed to create legitimate published listings.
7. Minimum support/operator intervention, authorization, audit, abuse protection and recovery controls required by these flows.
8. Essential loading, empty, validation, failure, access-denied and closed/withdrawn states.

### Explicitly excluded

Checkout, payment collection, orders, quote acceptance, entitlements, managed downloads, wallets, escrow, payouts, refunds, chargebacks, attachments, real-time chat, direct buyer contact disclosure, implementation project management, organizations/team workspaces, native apps, AI features, advanced search and analytics dashboards.

## Delivery sequence

### 0. Start gate — resolved for controlled implementation; remaining gates are sequenced

- Initial buyer segment: agencies. Initial catalog category: reusable software modules. Keep taxonomy curated and provisional; do not invent seed products or publish listings without real creator/rights/license evidence.
- Implement the three approved inquiry defaults in section 15.6 of [the inquiry feature specification](../features/buyer-creator-product-inquiry.md) and decision 0006: creator-facing identity, Close versus Withdraw, and optional context fields.
- Use the existing [authorization matrix](../product/authorization-matrix.md) as the first-slice policy baseline: public published-only reads; buyer-owned inquiry access; explicitly authorized creator/listing relationships; assigned reviewer access; separate approval and publication capabilities; assigned-case support; deny-by-default resource and field checks. Implement only the roles/actions required by the slice.
- Use the project owner's documented React/Next.js, Node.js/TypeScript, Prisma and PostgreSQL experience as the delivery constraint. Keep production spend, provider and region choices open; local development must not depend on a production vendor.
- Implement only screens with approved references/specifications. MT-PDP-001 and MT-CRT-INQ-001 are approved desktop references. MT-BUY-INQ-001 remains approval-pending and its quote/order-oriented concept is not an implementation target; buyer inquiry UI remains gated until the existing design is revised and approved. Backend/domain work may proceed without that visual approval.

**Exit:** scope, initial segment/category, first-slice authorization baseline and local technology baseline are set. Buyer inquiry UI, real seed publication, production identity/provider, hosting, jurisdiction/legal review and live support coverage remain explicit downstream gates.

### 1. Thin technical foundation — begin now

- Implement the accepted Next.js + TypeScript modular monolith, PostgreSQL and Prisma baseline under ADR-0001.
- Establish the application structure, environment configuration, database migration workflow, session handling, error handling, logging and automated checks.
- Define the minimum domain records and constraints from the approved feature contracts; avoid speculative entities for deferred commerce.
- Establish authorization and audit primitives before exposing private resources.

**Exit:** a deployable development environment and a reviewed persistence/authentication baseline exist. No production launch or public intake.

### 2. Seed and publish one legitimate product

- Implement the minimum creator listing draft, revision submission and review workflow.
- Keep reviewer approval separate from publication; prevent self-review and unauthorized publication.
- Capture creator rights/license declarations and the minimum category-specific technical facts.
- Publish only an approved, eligible listing with a usable product detail page.

**Exit:** an authorized operator can publish a reviewed listing and the public can see only its current published projection.

### 3. Buyer inquiry path

- Implement sign-in return-to-product behavior.
- Implement product-specific inquiry submission with server-derived listing/creator identity.
- Enforce current listing eligibility, authenticated buyer identity, rate limits and safe retry behavior at submission time.
- Persist inquiry and initial message consistently.
- Implement buyer-owned inquiry list/detail and the approved buyer actions.

**Exit:** a buyer can submit once, safely retry, and see only their own persisted inquiry and history.

### 4. Creator response path

- Route the inquiry to the creator authorized for the listing.
- Implement creator list/detail with resource-level authorization.
- Implement append-only, attributable asynchronous replies and the approved status transitions.
- Recheck authorization and listing/creator eligibility on every action; handle revocation or suspension without silently transferring access.
- Keep notifications secondary to persisted in-app state and privacy-safe.

**Exit:** the authorized creator can reply; the buyer can retrieve that persisted response; unauthorized users cannot read or mutate either side.

### 5. Verify the slice and review

- Run positive end-to-end tests for publish → view → sign in → inquire → creator reply → buyer reads response.
- Run focused negative tests for cross-buyer access, cross-creator access, stale/unpublished listings, revoked capability, closed/withdrawn messages, unsafe content, duplicate retries and private-field leakage.
- Verify audit attribution, notification failure behavior, recovery paths and responsive/accessibility behavior for the implemented screens.
- Demonstrate the flow to the product owner and record actual results, known limitations and deferred issues.

**Exit:** acceptance evidence is reviewed; unresolved risks have explicit owners/dispositions. Passing tests alone does not establish production readiness.

## Minimum acceptance criteria

- Only currently published, eligible listings are publicly visible and can receive new inquiries.
- Inquiry creation requires authentication; listing and recipient are resolved server-side.
- Buyer and creator access is checked on every read and mutation at resource level.
- Buyer contact details and internal support notes are not exposed to creators or buyers respectively.
- Inquiry and messages remain persisted and attributable; email/notification failure does not lose the conversation.
- Ordinary users cannot alter message history, impersonate another actor, or bypass lifecycle rules.
- Reviewer approval and publication are separate authorized actions.
- No checkout, order, payment, license transfer or software delivery state appears in the slice.
- The UI uses approved visual references; pending visuals are not treated as approved.

## Release boundary

Completing this slice means the core workflow has been built and reviewed in a controlled environment. It does not authorize live public inquiry intake.

Before live intake, assign a real support owner and backup, confirm workable coverage and escalation, complete jurisdiction-specific privacy/legal review and user notices, and verify the operational/security controls for the actual deployment.

## Working rules

- Build one vertical slice; do not implement deferred screens or capabilities.
- Reuse existing feature, policy and architecture documents. Add a new decision record only when a real decision is made.
- Do not select production vendors, infrastructure or deployment regions by assumption. Keep identity behind a provider-neutral adapter until a managed provider is selected.
- Do not execute marketplace-submitted code as a verification shortcut.
- Report only work actually completed and checks actually run.

## References

- [Approved MVP scope](../product/mvp-scope.md)
- [Inquiry feature specification](../features/buyer-creator-product-inquiry.md)
- [Creator listing and review](../features/creator-listing-publishing-and-review.md)
- [Public catalog and product detail](../features/public-catalog-and-product-detail.md)
- [Authorization matrix](../product/authorization-matrix.md)
- [MVP screen specifications](../product/mvp-screen-specifications.md)
- [Mockup register](../design-system/mockup-register.md)
- [Lean delivery reset](../architecture/readiness-assessment.md)