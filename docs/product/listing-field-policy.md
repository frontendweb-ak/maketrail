# Product listing field policy — shared core and category-specific requirements

**Status:** Product working proposal — shared field principles only; initial category and mandatory category-specific fields are not approved  
**Version:** 0.1  
**Last updated:** 2026-12-01  
**Scope:** Creator listing draft, submission and publication data; public product detail disclosure

## 1. Purpose and decision boundary

This document separates information that every marketplace listing needs from information that depends on the product category. It is intended to prevent two failure modes:

1. A generic form that omits information buyers need to evaluate a particular kind of software.
2. A bloated form that makes every creator provide irrelevant technical fields.

**No initial category is selected here.** D-11 approves choosing one narrow category using buyer demand, credible product supply/rights paths and review capacity. It does not approve a category or the candidate field examples below.

Drafts remain saveable while incomplete. A field is a submission blocker or publication blocker only when its purpose, validation rule and category applicability are approved. Unknown facts must never be inferred or silently converted into positive claims.

## 2. Field lifecycle and visibility

Use four distinct field states in product policy:

- **Draft input:** creator may save an incomplete value or leave it blank.
- **Submission requirement:** required before a revision can enter review.
- **Publication requirement:** reviewer must be able to confirm the required declaration/disclosure before the revision can become public.
- **Optional disclosure:** may be shown when supplied and useful; absence does not block submission or publication.

A field can be private to reviewers, creator-visible only, or public. Visibility is not implied by collection. Collecting evidence does not mean publishing it.

## 3. Shared listing core — proposed baseline

These fields are candidates for all product categories. The table deliberately separates minimum buyer-facing content from rights/review controls.

| Field | Purpose | Proposed requirement | Visibility / handling |
|---|---|---|---|
| Product name | Identify the offering | Required for submission and publication | Public when published |
| Short problem/use-case summary | Explain what the product solves | Required for submission and publication | Public when published |
| Intended buyer/user | Help buyers assess relevance | Required for publication; draft may be incomplete | Public when published |
| Product type/category | Place the product in the selected taxonomy | Required before submission; allowed values controlled by approved taxonomy | Public label |
| Product/version identity | Identify what is being offered and prevent ambiguous compatibility claims | Required for publication; allow an explicit “unversioned/continuous release” value only if policy accepts it | Public |
| Main capabilities | Explain what the product does | Required for publication; concise and bounded | Public |
| Known limitations/exclusions | Prevent overclaiming and clarify fit | Required for publication, including an explicit “not yet documented” review outcome where the creator lacks a known list | Public disclosure; do not fabricate a clean bill of health |
| Supported environment/stack | Help assess technical fit | Required only where applicable to the product; category policy must define accepted “not applicable/unknown” values | Public, labeled creator-declared unless tested |
| License identity and authoritative terms/reference | Tell buyer which rights are offered | Required before submission/review; reviewer confirms a usable authoritative license reference before approval | Public license identity/reference; internal review notes private |
| Ownership/distribution-rights declaration | Record creator's authority to offer the product | Required before submission; versioned and attributable | Declaration status may be summarized; evidence private |
| Price/quote status | Avoid misleading commercial ambiguity | Required before publication as one explicit state: free, fixed price, quote required, or not publicly disclosed | Public |
| Delivery approach | Explain how buyer obtains/uses the product after separate agreement | Required before publication; distinguish creator-managed, buyer-accessible repository/package, hosted service, or other approved method | Public summary; no implied platform delivery |
| Support boundary | Explain whether support is offered and what it covers | Required before publication, including an explicit “no support included” option | Public |
| Maintenance status | Set expectations about updates and lifecycle | Required before publication as maintained, maintenance-limited, discontinued, or unknown/undeclared; exact vocabulary requires approval | Public, attributed |
| Documentation/demo reference | Enable evaluation | Optional for draft; publication requirement depends on category and evidence of buyer need | Public URL only after safe validation |
| Changelog/release history | Help evaluate product maturity | Optional shared field; may become category-specific requirement | Public if supplied and reliable |
| Creator public identity | Attribute the offer | Required minimum public creator identity before publication under the approved privacy model | Explicitly public fields only |
| Verification statement | Communicate what the platform actually checked | Never required as a creator claim; platform may display only a bounded evidence-backed status | Public summary only when independently supported |

The terms “required” above are proposed product defaults, not an approved physical schema or final submission validator. Product and legal review must confirm exact wording, acceptable values, and license policy.

## 4. Rights, license and third-party components

The creator's declaration and the license offered to the buyer are separate facts:

- Record who made the rights declaration, for which listing revision, under which declaration text/version, and when.
- Identify material third-party dependencies/components and their applicable licenses to the extent required by the selected category and policy.
- Do not treat a repository being public, a directory listing, or possession of a copy as proof of distribution rights.
- Do not imply that the platform's publication review is legal advice, ownership certification, or independent technical verification.
- Keep submitted evidence private, purpose-limited and access-audited. Do not request repository credentials, secrets, unrelated customer data, or identity documents without a separately approved necessity.
- A material license or rights change requires a new revision and review; never silently replace terms on a published revision.

## 5. Category-specific field matrix — examples only

These are candidate questions to test after selecting a category. They are not mandatory fields and do not establish that the category belongs in the MVP.

| Candidate category | Potential buyer-critical fields | Possible category-specific review questions |
|---|---|---|
| Authentication, roles and organizations | Supported auth protocols/providers; session/token model; MFA/SSO scope; role/permission model; organization/tenant isolation assumptions; supported framework/runtime versions | Does the product distinguish authentication from authorization? What identity providers and deployment modes are actually supported? Are organization boundaries described and evidenced? |
| Payments, subscriptions and billing | Supported payment providers/countries/currencies; one-time vs recurring flows; webhook/event behavior; tax/invoice boundaries; subscription lifecycle coverage; test/sandbox requirements | Are provider integrations current and permitted? Are webhook verification, retries and idempotency described? Which financial/legal functions are explicitly not covered? |
| Notifications and messaging | Channels/providers; delivery model; retry behavior; template/localization support; rate limits; preference/consent handling; event or queue dependencies | Are delivery guarantees described accurately? Are retries/deduplication and sensitive-content controls explained? Which providers and versions were actually tested? |
| Admin and business operations | Supported data model/workflows; role/permission granularity; audit history; import/export behavior; extensibility; supported UI/backend stack | Are privileged actions and audit behavior described? Can permissions be scoped by resource? What data export and retention behavior exists? |
| File management and storage | Storage providers; upload/download limits; file-type handling; access model; retention/deletion; encryption claims; regional/data-residency constraints | Are public/private object boundaries clear? Are file validation and access controls described? Are encryption/security claims supported by bounded evidence? |

Category-specific requirements should be limited to facts that materially affect buyer fit, safe evaluation, rights, or the review decision. Do not ask for an entire security questionnaire by default.

## 6. Recommended decision method for selecting the first category

Score candidate categories only after collecting comparable evidence. Use a 1–5 rating with a written evidence note; “unknown” must remain unknown rather than being scored optimistically.

| Criterion | Weight | Evidence required |
|---|---:|---|
| Repeated buyer pain and urgency | 30% | Recent concrete agency project examples, rebuild/integration cost, upcoming requirements |
| Credible product supply and rights path | 25% | Specific products, identifiable responsible creators, license and distribution authority path |
| Buyer evaluation clarity | 15% | Small set of comparable technical fields buyers actually use to reject/select a product |
| Safe and repeatable reviewability | 15% | Reviewers can assess declarations, license, links and relevant evidence without executing untrusted code |
| Support and integration feasibility | 10% | Creator availability, documentation, bounded integration expectations |
| Initial operating simplicity | 5% | Manageable variation in versions, environments, rights and support |

A category should not win solely because it is technically interesting, has many directory entries, or is familiar to the founding team. A high weighted score does not replace a credible buyer requirement and at least a small set of rights-clear product candidates.

## 7. Evidence gate before field requirements are frozen

Before selecting a category-specific mandatory field set, obtain:

1. At least one concrete, recent buyer requirement from a target agency, with the buyer's current alternative and decision constraints recorded.
2. More than one relevant candidate product for that requirement, or a documented reason why the category is inherently single-supplier at launch.
3. A credible rights/license path for each candidate proposed for public listing.
4. Creator-provided version, compatibility, delivery and support facts sufficient to draft the detail page.
5. A reviewer/operations owner who can assess the proposed category-specific declarations and handle exceptions.
6. A clear explanation of which claims are creator-declared versus independently checked.

These are minimum decision inputs, not a claim that the research has been completed. Interview-count targets in the broader validation plan are not prerequisites to make a narrow, evidence-backed decision.

## 8. Consequences for existing feature specifications

- Creator draft forms should support incomplete saves and explain submission blockers; do not make every field required at draft creation.
- Submission validation must use the approved category field matrix, not a universal “all fields required” rule.
- Reviewer checklists must follow the selected category's required fields and rights/license policy.
- Public product detail should render only applicable, supplied fields and label creator declarations accurately.
- Filters should be enabled only when published listing data is normalized and sufficiently complete.
- No dedicated schema, enum set, API, upload system or search infrastructure is selected by this policy.

## 9. Approval boundary and next step

This document is a working proposal. It does not select the initial category, approve final field labels/values, approve a listing schema, authorize application implementation, or establish legal sufficiency.

**Next evidence task:** qualify one buyer requirement and assess matching product candidates against the category criteria. Once that evidence exists, select the narrow category and replace the example matrix with an approved category-specific required/optional/conditional field table.
