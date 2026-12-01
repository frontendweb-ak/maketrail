# Initial category evidence comparison

**Status:** Desk-research synthesis — no category selected; no buyer or creator validation completed  
**Version:** 0.1  
**Last updated:** 2026-12-01  
**Decision supported:** Which single category should anchor the first Maketrail catalog and category-specific listing requirements?

## 1. Executive finding

**No category can currently be selected responsibly.** Existing records contain three possible agency interview leads and five creator/product discovery leads, but no direct buyer interviews, qualified buyer requirements, creator interviews, rights checks, repository reviews, or product tests.

The desk research is useful for planning outreach, not for scoring demand or supply. In particular:

- No buyer lead has supplied a concrete recent requirement for any candidate category.
- None of the five creator/product leads is yet qualified as a distributable product for Maketrail.
- Several creator leads are adjacent to developer tooling or infrastructure, but adjacency is not evidence that they solve a repeated agency purchase problem.
- The existing sample is a small India/NCR convenience sample and is not representative of the wider market.

Therefore, keep the five candidate categories open. Do not freeze category-specific mandatory fields, launch taxonomy, or product catalog around the current directory sample.

## 2. Evidence rules

Use these labels consistently:

- **Documented public signal:** what a public company/product page or directory entry says; not independently verified.
- **Hypothesis:** a possible relationship to a buyer problem or category that must be tested.
- **Unknown:** no evidence in the current research record.
- **Validated:** reserved for direct, permissioned evidence or independently checked product/rights evidence recorded in the private validation system.

No current row below is marked validated. No numeric category score is assigned because the two highest-weight criteria—buyer pain (30%) and credible supply/rights (25%)—are not evidenced. Assigning 1–5 scores to unknowns would create false precision.

## 3. Buyer evidence coverage

The current buyer prospect batch contains three organizations. Public service descriptions suggest they may be worth interviewing about repeated software delivery, but they do not identify a category-level need.

| Existing lead | Public-source signal in research file | Category evidence actually available | What must be learned |
|---|---|---|---|
| Mariox Software | Describes product engineering, custom platforms, APIs, integrations and ongoing support; scale claims are company-published | No category-specific buyer requirement; no interview | Ask for a recent project where a reusable module was rebuilt, bought or integrated; identify capability, stack/version, frequency, cost/time and decision |
| Easy Dots Technologies | Describes web/software applications, automation, e-commerce and business systems | No category-specific buyer requirement; no interview | Establish current custom-application delivery mix and identify one repeated capability and real project example |
| TechsBeta | Describes application/software services and several business-software examples | No category-specific buyer requirement; no interview | Establish whether named products are repeatable offerings or client projects; keep any discussion strictly outside gambling-related offerings |

**Interpretation:** These are interview targets, not evidence of demand. No category gets a buyer-demand advantage from this table.

## 4. Creator/product supply coverage

The existing creator leads are mapped only where their public descriptions suggest a possible relationship. These are not endorsements, product qualifications, or claims that the products can be redistributed.

| Existing lead | Publicly described product signal | Possible category relationship | Critical qualification gaps |
|---|---|---|---|
| MCPGram | MCP gateway/workspace connecting OAuth applications and external MCP servers, according to its public directory listing | Developer infrastructure / integration tooling; only a weak, unproven adjacency to identity and access | Confirm what is actually offered (hosted service, source, SDK, API or component); creator identity and control; license/rights; version and documentation; buyer-deployable integration model; support |
| Verse Engine by Ctruh | Browser-native 3D/XR engine, according to its public listing | Does not clearly map to the five current candidate categories | Establish what is licensable/distributable, source/API/SDK access, rights, supported environments, documentation, compatibility and support |
| code.live | Browser-based collection of developer utilities | Developer tools, but not clearly a reusable module matching the proposed wedge | Determine whether any component is independently distributable; source/license; ownership; API/embedding options; maintenance and buyer use case |
| MCPhq | Directory/ranking of MCP servers | Discovery/catalog product, not evidence of a reusable module in the candidate categories | Determine product ownership, data rights/provenance, API/data export rights and whether any distributable software product exists |
| Sendly | Peer-to-peer file sharing with optional encryption, per directory listing | File management/storage is a possible adjacency only | Confirm creator identity; actual product architecture and distributable component; license/SDK/API; threat model and evidence behind security claims; maintenance and support |

**Interpretation:** The current creator sample does not establish supply depth for authentication/RBAC, payments/billing, notifications/messaging, admin operations, or file management. Sendly is the closest apparent adjacency to file transfer, but its directory description is insufficient to qualify it. MCPGram is an adjacent integration/infrastructure lead, not evidence of an auth product.

## 5. Category comparison — current evidence state

| Candidate category | Buyer pain evidence | Relevant supply evidence | Reviewability from available data | Current assessment |
|---|---|---|---|---|
| Authentication, roles and organizations | Unknown | No directly matched qualified product; MCPGram is only adjacent | Could require careful permission/security review; no current review capacity evidence | Open; not selected |
| Payments, subscriptions and billing | Unknown | No directly matched candidate | Provider, country, webhook and financial behavior would increase review complexity | Open; not selected |
| Notifications and messaging | Unknown | No directly matched candidate | Delivery/retry/privacy claims need bounded review | Open; not selected |
| Admin and business operations | Unknown | No directly matched candidate; agency prospects describe business-software work but not a buyer requirement | Scope varies widely by workflow and domain | Open; not selected |
| File management and storage | Unknown | Sendly is a weak public-source adjacency, not a qualified distributable product | Security, storage, privacy and data-handling claims need careful evidence | Open; not selected |

This table is a coverage assessment, not a ranking. There is not enough evidence to apply the weighted selection method in [the listing field policy](../product/listing-field-policy.md#6-recommended-decision-method-for-selecting-the-first-category).

## 6. Provisional next research sequence

Keep the next cycle small and tied to the existing leads. Do not add more prospect lists until these leads have been qualified or disqualified.

### Buyer conversations

1. Start with one appropriate Mariox technical/delivery decision-maker, after manually confirming a current public contact route and role.
2. Ask about one recent project and the last concrete build-versus-buy-versus-reuse decision.
3. Do not prompt with the five candidate categories first. Let the participant name the repeated capability, then map it to the taxonomy.
4. If Mariox cannot provide a relevant example or is unavailable, move to Easy Dots or TechsBeta for a contrasting agency perspective. Keep TechsBeta discussion limited to lawful, unrelated software services.

### Creator/product conversations

1. Start with MCPGram and code.live only to test whether a real buyer-deployable reusable component exists and who controls its rights.
2. Treat Sendly as a conditional file-management contrast, not a preferred category.
3. Defer Verse Engine and MCPhq unless buyer discovery identifies a matching need or their product model proves more relevant.
4. Ask creators to demonstrate the actual distributable unit, license, version, docs, deployment requirements and support boundary. A public hosted product alone is not sufficient.

These are proposed research priorities based on relevance to the current question, not contact status. No outreach is recorded as completed.

## 7. Required evidence record for a category decision

Before selecting one category, capture at least:

- One specific recent buyer project/requirement and the actual current alternative.
- Frequency and cost/time/quality impact, distinguishing reported estimates from documented evidence.
- The technical constraints and the buyer's rejection criteria.
- At least two relevant product candidates where feasible; if only one exists, record why and treat supply concentration as a risk.
- For each candidate: responsible creator, distributable product unit, ownership/rights path, license, supported versions/environments, documentation/demo, delivery model and support availability.
- An identified reviewer who can assess the category-specific declarations and exceptions.
- A first-pass category-specific mandatory/optional/conditional field table.

Interview counts in the broader validation plan remain targets, not a requirement to complete every planned interview before making a narrow evidence-backed choice.

## 8. Decision and consequences

**Current decision: defer category selection.** Maintain the five candidate categories as hypotheses. Do not alter the approved inquiry-first MVP scope, publish category-specific filters, freeze category-specific required fields, or claim supply readiness.

This is not a no-go decision for Maketrail. It is a finding that the available desk research cannot support a category choice.

The next useful action is a small, permissioned buyer/creator discovery cycle using the existing leads. Update this comparison only when actual evidence changes a category's assessment; do not refresh it merely to add more directory names.

## 9. Sources and limitations

This synthesis uses only the existing public-source research record in [India validation prospect batch](../strategy/india-prospect-batch.md) and [30-day market validation plan](../strategy/market-validation.md), plus the current [MVP scope](mvp-scope.md) and [listing field policy](listing-field-policy.md).

The underlying desk research states that prospects have not been contacted and products have not been independently checked. No external source was rechecked for this synthesis. Public descriptions may be stale, incomplete or self-reported. No buyer demand, willingness to pay, ownership, license, compatibility, security, product quality, creator availability or transaction feasibility is established here.
