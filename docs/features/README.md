# Feature specifications

The [feature map](feature-map.md) is the master inventory of proposed capabilities, priorities, dependencies, and candidate MVP boundaries.

Detailed feature specifications belong in this directory. Create or finalize them when a feature is included in the approved MVP boundary or separately selected through a scope decision. Pre-MVP market validation is optional under decision 0007. Each specification must follow the template in the feature map and include acceptance criteria, permissions, failure states, security/privacy considerations, and test scenarios.

## Current draft specifications

- [Identity and access](identity-and-access.md) — draft requirements aligned with approved identity/access policies; provider/session integration remains gated.
- [Public catalog and product detail](public-catalog-and-product-detail.md) — first-slice implementation authorized; public UI must follow approved screen references.
- [Creator listing publishing and review](creator-listing-publishing-and-review.md) — first-slice implementation authorized; publication requires real creator and rights/license evidence.
- [Buyer-to-creator product inquiry](buyer-creator-product-inquiry.md) — first-slice domain implementation authorized; buyer inquiry UI and live intake remain gated.

An MVP label in the feature map means the capability belongs to the approved product boundary. Controlled first-slice implementation is authorized by ADR-0001 and sprint 001; follow each feature's screen, identity-provider, data and launch gates.
