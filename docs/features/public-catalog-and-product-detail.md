# MKT-001 / MKT-002 — Public catalog and product detail

**Status:** Draft feature specification — D-04, D-10–D-13 policy alignment recorded; implementation not approved  
**Version:** 0.1  
**Last updated:** 2026-12-01  
**Priority:** P0 candidate; priority does not constitute approval  
**Owner:** Product and Design (to be assigned)  
**Scope:** Public discovery of currently published listings and buyer evaluation on a product detail page

This specification defines the public-facing catalog and product evaluation capability for the inquiry-first MVP. It does not select a search engine, frontend framework, database schema, hosting provider, or commerce provider.

## 1. Problem and target users

A buyer needs to discover relevant reusable software and judge its fit before contacting a creator. The catalog must expose only listings that are eligible for public discovery. The detail page must make technical fit, license, creator identity, limitations, and support expectations understandable without overstating verification.

**Primary users:** unauthenticated visitors and prospective buyers. Creators and operators are content suppliers/reviewers, not the audience for public catalog controls.

## 2. Goals

- Provide a public, shareable catalog of currently published listings.
- Let visitors browse a narrow, curated set of available products.
- Support only useful filters backed by complete, normalized listing data.
- Present consistent product detail information in buyer evaluation order.
- Clearly distinguish creator declarations, publication review, and independent verification evidence.
- Provide an inquiry entry point only while the listing is eligible.
- Protect drafts, rejected/suspended listings, private creator data, and review evidence.
- Preserve durable, indexable public product URLs where a listing is public.

## 3. Non-goals

- Checkout, cart, payment, order, entitlement, downloads, refunds, or payouts.
- Product comparison, wishlists, saved collections, recommendations, personalization, or AI matching.
- Advanced relevance ranking, dedicated search infrastructure, autocomplete, faceted analytics, or typo-tolerant search unless later evidence requires them.
- Public creator directory as a separate discovery product; creator identity is shown in product context.
- User reviews, ratings, sales/download counts, or popularity badges without a verified underlying mechanism.
- Automatic code execution, security certification, compatibility testing, or claims that a product is production-safe.
- Creator editing/publishing workflow and operations review workflow; these are specified separately.

## 4. User stories

- As a visitor, I can browse currently published products without signing in.
- As a buyer, I can narrow the catalog using a small number of meaningful, trustworthy filters.
- As a buyer, I can open a product detail page and understand what it does, what it supports, which license applies, how it is delivered, and what support is offered.
- As a buyer, I can distinguish a creator's claim from a platform review or independent test.
- As a buyer, I can ask a question about an eligible product without mistaking the inquiry for a purchase.
- As a creator, I can be confident that only the approved public revision and public profile fields are shown.
- As an operator, I can suspend a listing and have it disappear from all public discovery paths.

## 5. Functional requirements

### 5.1 Public catalog and publication eligibility

1. Public catalog queries return only listings whose current revision is approved and published and whose publication window/status permits discovery.
2. Draft, submitted, changes-requested, rejected, suspended, archived, or otherwise unpublished revisions are never returned by public catalog, category, search, sitemap, feed, or public detail APIs.
3. Public visibility is evaluated server-side for every request; client-side filtering is not a security boundary.
4. A listing's public URL must not reveal whether a non-public listing exists. Return a consistent not-found or unavailable response according to the approved disclosure policy.
5. When a listing is suspended/unpublished, new inquiries are blocked immediately after the authoritative state change. Cached content and search indexes must be invalidated or bounded by an approved freshness policy. For rights, legal, safety, security or creator-access concerns, affected open inquiries move to assigned support; temporary non-risk unavailability may remain with the currently authorized creator. Ambiguous cases default to support. No automatic historical transfer.
6. Catalog pages use stable, deterministic pagination. Avoid duplicate/missing items when new listings are published during browsing; use cursor pagination or an equivalent stable strategy if required by the selected data architecture.
7. Default sort must be deterministic and explainable (for example, curated/manual ordering or recently published). Do not claim popularity or quality ranking without reliable data and policy.
8. Empty catalog and empty-filter results provide clear next steps without inventing product recommendations or sample inventory.
9. If there are too few eligible listings to support a filter/category, omit or disable that filter rather than presenting misleading empty taxonomy.

### 5.2 Search and filters

1. The initial release may use curated browse and basic text search; a dedicated search engine is not a requirement.
2. Searchable fields may include public product name, concise problem/use-case description, and public creator name.
3. Candidate filters are category and primary technology/stack. Add supported version, license, or price filters only when the data is normalized, complete enough, and useful for the selected launch category.
4. Filter options must be derived only from currently published listings.
5. Search/filter parameters are validated, bounded, and normalized; unknown or malformed values return safe validation behavior.
6. Search results never expose private listing fields, rights evidence, internal review notes, unpublished creator data, or inquiry records.
7. The UI must distinguish no results from search failure and provide a clear reset path.
8. Search relevance tuning, advanced facets, and ranking experiments are deferred until catalog size and buyer evidence justify them.

### 5.3 Product cards and catalog summaries

A public card should show only the minimum facts useful for choosing what to inspect:
- Product name and concise problem/use-case summary.
- Public creator identity.
- One or a small number of relevant category/technology labels.
- Price or quote indication only when explicitly supplied and current.
- A truthful status/verification label only if its meaning is defined and evidence supports it.

Do not show fabricated ratings, reviews, sales, download counts, compatibility badges, security claims, "popular" labels, or unverified savings claims. Card content must not imply purchase availability if the product is inquiry-only.

### 5.4 Product detail page

The detail page presents, where applicable and supported by creator data and policy:
1. Product name, concise summary, intended user/problem, and current product/version identity.
2. Main capabilities and limitations.
3. Demo/media and documentation references.
4. Supported stack, versions, dependencies, runtime/environment claims, and known incompatibilities.
5. License name/type, permitted-use summary, restrictions, and authoritative license terms/reference.
6. Fixed price or quote basis; clearly state when price is not published or must be discussed.
7. Delivery method and prerequisites; do not imply platform downloads when delivery is creator-managed.
8. Maintenance status, last-updated information when reliable, changelog, and known issues.
9. Support scope, response/maintenance expectations only when explicitly committed, and support exclusions.
10. Public creator identity and relevant capabilities.
11. Publication/review/verification information with clear scope and limitations.
12. Product-specific inquiry action and what happens next.

Required information for a listing to be publishable is determined by the selected category and creator publishing policy. A field that is unknown must be shown as unknown/not provided or omitted; never infer it.

### 5.5 Trust and verification language

1. "Published" means the listing passed the defined marketplace publication review; it does not mean the code was executed or security-certified.
2. Creator-declared ownership, compatibility, maintenance, and support claims must be identified as declarations unless independently evidenced. Creator capability grant and profile review do not constitute identity, ownership or product verification.
3. Independent verification, if offered, must reference a bounded verification record: exact product version, date, environment, checks performed, result, and limitations.
4. No generic "verified" badge may appear without a public definition and corresponding current evidence.
5. If verification evidence expires or a new version is published, the page must not imply the new version inherited prior verification unless policy explicitly says so.
6. Rights evidence, reviewer notes, private complaints, and internal moderation rationale remain private.

### 5.6 Inquiry handoff

1. The product detail page links to the product-specific inquiry flow only while the listing is eligible for new inquiries.
2. The inquiry request carries the product reference from trusted server context; client-supplied product IDs are revalidated.
3. The page explains that an inquiry is a question/request, not an order, purchase, license grant, or payment.
4. If the listing becomes unavailable before submission, the inquiry is rejected safely and the visitor is shown an explanation and a return path.
5. Authentication and buyer inquiry behavior follow [Identity and access](identity-and-access.md) and the product inquiry specification; this feature does not define guest inquiry.
6. The page must not present checkout, buy-now, download, order, or entitlement actions in this inquiry-first release.

## 6. Content model and data boundaries

This is a logical content contract, not a physical schema.

| Public concept | Minimum meaning | Public exposure |
|---|---|---|
| Product | Stable offering identity | Public name and summary when linked to published listing |
| Listing revision | Specific approved public presentation | Current published revision only |
| Product version | Version-specific technical facts | Only fields approved for public display |
| Creator profile | Public creator identity | Explicit public fields only |
| Category/technology | Curated discoverability taxonomy | Public labels |
| License offer | Rights terms associated with listing/version | Public license summary and authoritative terms |
| Compatibility claim | Creator-declared supported environment | Public, explicitly labeled as declared |
| Documentation/demo reference | Buyer evaluation resource | Public URL/media after safe validation |
| Verification record | Bounded independent evidence | Public summary only when policy and evidence support disclosure |

Never include in public response payloads: account email/private contact data, credentials/session data, rights evidence files, reviewer notes, support cases, inquiry content, internal risk flags, or unpublished revisions.

## 7. Permissions and authorization

- Visitor/buyer: read current published listings and explicitly public creator fields.
- Creator: no additional access through public endpoints; private listing management is covered by creator features.
- Reviewer/support/admin: public read is not a substitute for their restricted review/case endpoints.
- Public endpoints must not accept a client role or creator ID as proof of authorization.
- Public API and rendered page must enforce the same publication and field-visibility rules.
- Inquiry creation must re-check listing eligibility and actor identity at mutation time to prevent stale-page submission.

Canonical resource-level rules remain in [the MVP authorization matrix](../product/authorization-matrix.md).

## 8. UX states and recovery

| State | Expected experience |
|---|---|
| Initial loading | Stable skeleton/placeholder without invented product claims |
| Catalog populated | Published listings with clear summaries and relevant filters |
| Catalog empty | Explain catalog is being curated; no fake listings |
| Filter/search no results | Explain no matches and offer reset/broaden action |
| Search/query invalid | Safe validation message; preserve valid prior filters where possible |
| Listing unavailable | Not-found/unavailable state without leaking private status |
| Listing suspended after page load | Block inquiry and refresh the public detail state |
| Optional data missing | Omit or label not provided; preserve page hierarchy |
| Demo/docs external resource unavailable | Explain link issue; do not imply platform resource is healthy |
| Network/server failure | Retry affordance and non-destructive recovery |
| Inquiry action requires sign-in | Preserve safe product context through authentication |

## 9. Security, privacy, and abuse considerations

- Prevent IDOR and enumeration of draft, rejected, suspended, and private listings.
- Sanitize and safely render creator-supplied text and rich content; defend against stored/reflected XSS and unsafe URL schemes.
- Validate outbound URLs and media references; avoid embedding arbitrary active content or executable files.
- Apply rate limits and abuse controls to search and public endpoints without blocking ordinary browsing.
- Use safe pagination and query bounds to prevent expensive query abuse.
- Do not expose private creator/buyer contact data in HTML source, metadata, JSON-LD, analytics, page caches, or error messages.
- Prevent search-engine indexing of private workspace routes and non-public listing content.
- Ensure canonical URLs, metadata, structured data, and sitemap entries include only published listings.
- Avoid third-party tracking/media that leaks sensitive query or user information; privacy review required before adding analytics or external embeds.
- A takedown/suspension must propagate to catalog, direct detail, search, sitemap, cached responses, and inquiry eligibility.

## 10. Analytics and measurement

Capture only events justified by a defined privacy basis and measurement need:
- Public catalog view.
- Search submitted (avoid storing sensitive free-text if unnecessary).
- Filter selected.
- Product detail viewed.
- Documentation/demo link clicked.
- Inquiry action selected / inquiry flow started.

Do not count clicks as purchases, verified demand, or successful integrations. Define retention, consent/legal basis, aggregation, and bot filtering before analytics is enabled. Do not add analytics infrastructure as a dependency of the core catalog.

## 11. Dependencies and open decisions

| Decision | Current proposal | Resolution gate |
|---|---|---|
| Initial category/taxonomy | D-11 policy approved: select one narrow category from credible supply and buyer evidence; category itself remains unselected | Buyer/creator evidence |
| Catalog acquisition model | Curated published catalog | Product approval |
| Search launch scope | Curated browse + simple text search only if useful; no dedicated search engine | Product/architecture discovery |
| Initial filters | Category and primary technology only when data completeness supports them | Selected category and sample listing review |
| Sorting | Deterministic curated or recent ordering; no popularity ranking | Product/design approval |
| Required detail fields | Category-specific; unknown facts not inferred | Creator workflow and trust policy |
| License presentation | D-12 policy approved: creator-declared authoritative terms plus clearly non-authoritative explanation; qualified legal review remains a launch gate | Legal/product |
| Verification labels | No generic verified badge without bounded evidence definition | Trust policy |
| Price model | Fixed/quote/undisclosed as explicit values; no checkout | Business model decision |
| External demos/docs | Allowed only under safe URL/media policy | Security/design |
| Public creator profile | D-10 policy approved: minimal explicit public fields; final disclosure and display rules require privacy review | Product/privacy |
| SEO/structured data | Public published pages only | Technical architecture/privacy |

## 12. Acceptance criteria

1. An unauthenticated visitor can browse the public catalog and open a published product detail page.
2. Public catalog, category, search, sitemap, and detail responses contain only current published listing revisions.
3. Draft, submitted, changes-requested, rejected, suspended, and archived listings cannot be discovered or queried through public routes.
4. A user cannot infer private listing existence from response differences beyond the approved not-found/unavailable behavior.
5. Catalog cards show only supported public summary fields; no fabricated rating, sales, downloads, or trust claims appear.
6. Product detail shows the required category-specific evaluation facts or clearly marks them unavailable.
7. License, price/quote basis, delivery, support, compatibility, and limitations are not misleadingly hidden or inferred.
8. Creator-declared compatibility and ownership claims are not represented as independently verified.
9. A verification label is rendered only when a current, bounded evidence record supports it.
10. Public payloads and metadata contain no private creator contact, review evidence, operator notes, or buyer inquiries.
11. Search and filters return only eligible published records and safely handle malformed/bounded input.
12. A suspended/unpublished listing becomes unavailable for new discovery and inquiry after the authoritative state transition and cache/index invalidation policy.
13. A stale product detail page cannot submit an inquiry for an ineligible listing.
14. Product detail inquiry CTA clearly indicates inquiry/request, not purchase or order.
15. Public pages work with keyboard navigation, semantic headings/labels, visible focus, sufficient contrast, and responsive layouts.
16. Empty, no-result, loading, error, unavailable, and stale-content states have defined behavior.

## 13. Test scenarios

### Positive
- Visitor opens catalog and sees only eligible published products.
- Visitor searches by public product name and creator name.
- Visitor filters by an enabled category or technology and receives matching published products.
- Visitor opens a published detail page and sees public evaluation fields.
- Detail page displays declared compatibility and license information with clear attribution.
- Inquiry action opens the product-specific inquiry flow for an eligible listing.
- Public sitemap and metadata include an eligible listing.

### Negative / security
- Public catalog request attempts to include draft/rejected/suspended listing states.
- Direct detail request guesses a private listing identifier or slug.
- Search results attempt to leak private creator fields or review evidence.
- Public API receives creator/user/role IDs in query parameters to bypass publication filtering.
- Listing is suspended while a cached detail page remains open; inquiry submission is rejected.
- Creator-supplied rich text includes script/event handlers or unsafe URL schemes.
- External demo URL uses an unsafe scheme or malformed host.
- Pagination/filter parameters are manipulated to request unbounded result sets or expensive queries.
- Sitemap/structured metadata attempts to include unpublished listings.
- A previous version's verification record is incorrectly shown as evidence for a newer version.
- A page displays fabricated rating/download/popularity or production-safety claims.

## 14. Rollout and operational requirements

Before public release:
- Define publication eligibility and cache/index invalidation ownership.
- Establish category-specific minimum listing content and license presentation.
- Establish verification language and review evidence rules.
- Define content moderation and takedown escalation for public listing material and external links.
- Review privacy, cookies/analytics, SEO metadata, and applicable legal disclosures for launch jurisdictions.
- Test public/unpublished visibility at every read path, not only the UI.
- Ensure operators can suspend/unpublish a listing and verify its removal from public discovery.

## 15. Approval boundary

This is a proposed feature specification, not an approved implementation task. It does not authorize a search provider, database schema, SEO/analytics vendor, external media embed, code delivery, checkout, or deployment. D-04 and D-10–D-13 are approved product policies. The actual category, field matrix, public copy, legal terms, jurisdiction-specific disclosures and operational controls remain unresolved and must be reviewed before engineering/launch.

## Related documents

- [Feature map](feature-map.md)
- [Identity and access](identity-and-access.md)
- [MVP screen specifications](../product/mvp-screen-specifications.md)
- [End-to-end workflows](../product/user-journeys.md)
- [MVP authorization matrix](../product/authorization-matrix.md)
- [Product listing field policy](../product/listing-field-policy.md)
- [Conceptual domain model](../architecture/domain-model.md)
- [Security baseline](../architecture/security.md)

## 16. Approved policy alignment — D-04, D-10–D-13

- **Suspension (D-04):** remove suspended listings from every public path and reject new inquiries against authoritative state. Risk-related suspensions route open inquiries to assigned support; temporary non-risk unavailability may remain with an authorized creator; ambiguous cases default to support. No automatic transfer to a successor.
- **Creator profile (D-10):** public fields are limited to display name, short biography/capability summary, creator-supplied public portfolio links, attributed experience claims, and public listings. Private account/contact data, application evidence and internal trust notes remain private. Final field disclosure needs privacy review.
- **Category (D-11):** one narrow category is the policy direction, but no category has been selected. Selection requires credible product supply, rights/license paths, a concrete buyer problem and review capacity. The required-field matrix must be category-specific.
- **License (D-12):** display the creator-declared license and authoritative terms; any platform explanation is explicitly non-authoritative. Keep software license separate from implementation, support and maintenance terms. Qualified legal review is a launch gate.
- **Jurisdiction (D-13):** do not represent the marketplace as globally available. A jurisdiction-specific operating model and review of platform/seller roles, privacy, consumer, tax, sanctions, IP and data-processing duties must precede live public inquiries or transactions.

These approvals settle policy direction only; they do not supply category evidence, legal advice, final legal text, or launch authorization.
