# Decision 0005 — Inquiry-first MVP product scope

**Status:** Accepted — product scope approved; architecture and implementation not approved  
**Date:** 2026-12-01  
**Decision owner:** Product owner

## Context

The Maketrail MVP definition was developed as a bounded first release focused on public discovery of curated software listings and authenticated, private, product-specific inquiries. The scope deliberately excludes checkout, payment collection, orders, entitlements, managed downloads, payouts, guest inquiries, real-time chat, and implementation project management.

Product-policy decisions D-01–D-14 were approved separately. Those decisions did not themselves approve the MVP scope. The scope document (version 0.3) was presented for explicit product-owner approval.

## Decision

The product owner explicitly approved the inquiry-first MVP scope in `docs/product/mvp-scope.md` on 2026-12-01.

The approved product boundary includes:
- A curated public catalog of reviewed and separately published listings.
- Product detail information sufficient to evaluate declared fit, creator identity, version, compatibility, license reference, price/quote basis, documentation/demo, delivery approach, maintenance and support boundaries.
- Authenticated-only, product-specific buyer inquiries with private history and persisted asynchronous responses.
- Creator capability granted explicitly by operations; creator listing drafts, immutable submitted revisions, review feedback and separate publication.
- Restricted operations for review, publication, suspension/takedown, assigned inquiry support and audit.
- Server-side resource-level authorization, private buyer data by default, and trust/security controls required for the included workflow.

The approved scope explicitly excludes:
- Checkout, payments, orders, invoices, entitlements, managed downloads, wallets, escrow, platform-held funds, payouts, refunds and chargeback processing.
- Guest inquiry, direct buyer contact disclosure by default, attachments and real-time chat.
- Implementation-service contracting, project management, milestone tracking and service payments.
- Native mobile apps, AI matching, advanced recommendation infrastructure, code execution/hosting, subscriptions, coupons, enterprise procurement features and broad analytics dashboards.

The approved scope is an inquiry and next-step handoff product. It does not complete a purchase, grant a license, transfer product rights, deliver software, or manage implementation.

## Approval boundaries

This decision approves the product scope only. It does **not**:
- Approve or freeze the end-to-end user journeys, detailed feature contracts, field-level authorization matrix, screen interaction specifications or responsive behavior.
- Select a technology stack, database vendor, hosting provider, deployment model, email provider or other technical vendor.
- Freeze architecture or authorize application implementation, infrastructure procurement or production deployment.
- Resolve the actual initial category, launch jurisdiction, legal terms, privacy/retention schedule, named support owner/backup or other evidence-dependent operating controls.
- Authorize live public inquiry intake or public launch.

Those items remain subject to the gates and follow-up work recorded in the MVP scope and architecture readiness assessment.

## Alternatives considered

1. **Approve a broader transactional marketplace MVP.** Rejected for this release because checkout, payment, fulfillment, rights transfer and implementation operations would add substantial legal, financial, trust and operational dependencies before the core discovery-to-inquiry outcome is validated.
2. **Continue with an undefined broad marketplace scope.** Rejected because it would leave the first-release outcome and exclusions ambiguous.
3. **Approve the bounded inquiry-first scope.** Accepted because it establishes a coherent, testable product boundary while keeping commerce and delivery as separately approved future capabilities.

## Consequences

- Product definition and architecture discovery may proceed against this approved boundary.
- Feature contracts, authorization, screen specifications, category-specific fields and operational controls still require completion and review.
- Implementation remains blocked until explicitly authorized after the relevant product, security, architecture and operational gates pass.
- Any material expansion into commerce, delivery, contact disclosure or other excluded capability requires a formal scope change and separate approval.

## Revisit triggers

Revisit this decision only if credible buyer/supply evidence, legal or operational constraints, security findings, or a material change in business strategy demonstrates that the approved boundary is no longer viable. Record any change as a superseding decision; do not silently broaden the MVP.
