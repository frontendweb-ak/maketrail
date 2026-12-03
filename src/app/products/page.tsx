import Link from "next/link";
import { listPublicListings } from "@/modules/listing/application/public-listings";
import { prisma } from "@/infra/database/prisma";

type ProductsPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

function priceLabel(item: {
  priceModel: unknown;
  priceAmount: unknown;
  currency: unknown;
}) {
  if (item.priceModel === "FREE") return "Free";
  if (item.priceModel === "QUOTE_REQUIRED") return "Quote required";
  if (item.priceModel === "UNDISCLOSED") return "Price not provided";
  if (item.priceModel === "FIXED_PRICE" && typeof item.priceAmount === "number") {
    const currency = typeof item.currency === "string" ? item.currency : "INR";
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }).format(item.priceAmount);
    } catch {
      return `Fixed price · ${item.priceAmount} ${currency}`;
    }
  }
  return "Ask creator";
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const result = await listPublicListings(prisma, {
    ...(query ? { q: query } : {}),
    limit: 24,
  });

  return (
    <main className="marketplace-page">
      <header className="public-header">
        <Link className="wordmark" href="/">maketrail<span>.</span></Link>
        <nav aria-label="Main navigation">
          <Link aria-current="page" href="/products">Explore</Link>
          <Link href="/#how-it-works">How it works</Link>
          <Link href="/#creators">For creators</Link>
        </nav>
        <span className="header-signin" aria-disabled="true" title="Authentication is not configured yet">Sign in</span>
      </header>

      <section className="catalog-intro">
        <p className="eyebrow">The Maketrail marketplace</p>
        <h1>Find the right building blocks for your next project.</h1>
        <p className="catalog-lede">
          Explore reusable software products. Review their technical fit, license
          and support terms, then contact the creator with your questions.
        </p>
        <form className="catalog-search" action="/products" method="get" role="search">
          <label className="sr-only" htmlFor="product-search">Search products or creators</label>
          <input
            id="product-search"
            type="search"
            name="q"
            placeholder="Search products or creators"
            defaultValue={query}
            maxLength={120}
          />
          <button type="submit">Search marketplace</button>
        </form>
      </section>

      <section className="catalog-results" aria-labelledby="catalog-results-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Curated discovery</p>
            <h2 id="catalog-results-title">{query ? "Search results" : "Published products"}</h2>
          </div>
          <p className="result-count">
            {result.items.length}{result.nextCursor ? "+" : ""} {result.items.length === 1 ? "product" : "products"}
          </p>
        </div>

        {result.items.length === 0 ? (
          <div className="empty-catalog">
            <span className="empty-mark" aria-hidden="true">—</span>
            <h3>{query ? "No products match that search." : "The catalog is being curated."}</h3>
            <p>
              {query
                ? "Try a different product name or creator, or clear your search to browse the catalog."
                : "New products will appear here after they have completed the marketplace review and publication process."}
            </p>
            {query ? <Link href="/products">Clear search</Link> : null}
          </div>
        ) : (
          <div className="product-grid">
            {result.items.map((item) => (
              <article className="product-card" key={item.id}>
                <div className="product-card-topline">
                  <span className="category-label">{item.category.name}</span>
                  {item.versionLabel ? <span className="version-label">v{item.versionLabel}</span> : null}
                </div>
                <h3><Link href={`/products/${item.slug}`}>{item.name}</Link></h3>
                <p className="product-summary">{typeof item.summary === "string" && item.summary.length > 0 ? item.summary : typeof item.problemUseCase === "string" && item.problemUseCase.length > 0 ? item.problemUseCase : "Product details are available on the product page."}</p>
                <div className="product-tags">
                  {Array.isArray(item.technologyTags)
                    ? item.technologyTags.slice(0, 3).map((tag) => (
                      typeof tag === "string" ? <span key={tag}>{tag}</span> : null
                    ))
                    : null}
                </div>
                <div className="product-card-footer">
                  <span className="creator-byline">By {item.creatorName}</span>
                  <span className="product-price">{priceLabel(item)}</span>
                </div>
                <Link className="text-link" href={`/products/${item.slug}`}>
                  Explore product <span aria-hidden="true">↗</span>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="public-footer">
        <Link className="wordmark" href="/">maketrail<span>.</span></Link>
        <p>Discover carefully presented software. Ask before you commit.</p>
      </footer>
    </main>
  );
}
