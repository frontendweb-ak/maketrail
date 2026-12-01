# 0006 — Inquiry contract defaults

**Status:** Accepted  
**Date:** 2026-12-01  
**Decision owner:** Product owner

## Context

The inquiry-first MVP needs a small set of explicit defaults for creator-facing buyer identity, buyer closure actions, and inquiry form fields. These choices were documented as recommendations in COMMS-003 and were awaiting product-owner approval. The product owner explicitly approved all three on 2026-12-01.

## Decision

For the inquiry-first MVP:

1. **Creator-facing buyer identity:** show a buyer-chosen in-platform display name, separate from legal/account identity and contact details. If the buyer has not set one, show the neutral label “Buyer”. The display name is user-controlled, subject to moderation, and is not an identity-verification claim.
2. **Close and Withdraw remain distinct actions:**
   - **Close** means the conversation is complete.
   - **Withdraw** means the buyer retracts the inquiry and does not want further engagement.
   Both actions end ordinary party messaging. Only a Closed inquiry may be reopened by explicitly authorized support under the existing policy; Withdrawn remains terminal for ordinary party messaging.
3. **Inquiry fields:** require only the message/question. Intended use, technology/stack version, and coarse timeline are optional. Do not collect budget or contact details in the initial inquiry form.

## Consequences

- Creator-facing identity must not expose legal identity or private contact fields by default.
- The buyer UI must explain Close versus Withdraw clearly and avoid ambiguous labels.
- Buyers can submit an inquiry without filling optional context fields.
- Category-specific evidence may justify a future change to optional-field usefulness or requiredness, but not an unreviewed implementation change.
- Privacy, moderation, retention, jurisdiction-specific legal review, detailed authorization and support operating dependencies remain applicable.
- This decision does not approve a physical schema, API contract, visual design, architecture, application implementation, or live public inquiry intake.

## Alternatives considered

- Use only a neutral “Buyer” label for every inquiry: rejected as the default because a buyer-chosen display name improves distinguishability without disclosing legal identity.
- Combine Close and Withdraw into one action: rejected because completed conversations and retracted requests have different meanings.
- Require structured context or collect a budget: rejected for the initial form because it adds friction and collects data before usefulness is established.

## Revisit triggers

Revisit only with buyer/creator usability evidence, category-specific evidence, privacy/legal findings, or a documented operational issue. Record any change as a superseding decision.

## Related records

- [Inquiry feature specification](../features/buyer-creator-product-inquiry.md)
- [Approved inquiry-first MVP scope](0005-inquiry-first-mvp-scope.md)
- [Trust operations and access control](0003-trust-operations-and-access-control.md)
