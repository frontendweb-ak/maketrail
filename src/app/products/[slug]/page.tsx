import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicListingBySlug } from "@/modules/listing/application/public-listings";
import { prisma } from "@/infra/database/prisma";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

async function loadListing(slug: string) {
  return getPublicListingBySlug(prisma, slug);
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const listing = await loadListing(slug);
  if (!listing) return { title: "Product unavailable · Maketrail" };

  const summary = listing.content.summary;
  return {
    title: `${listing.name} · Maketrail`,
    description: typeof summary === "string"
      ? summary
      : `Explore ${listing.name} by ${listing.creator.publicName} on Maketrail.`,
    robots: { index: true, follow: true },
  };
}

function textValue(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function listValue(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    : [];
}

function priceLabel(content: Record<string, unknown>) {
  if (content.priceModel === "FREE") return "Free";
  if (content.priceModel === "QUOTE_REQUIRED") return "Quote required";
  if (content.priceModel === "UNDISCLOSED") return "Price not provided";
  if (content.priceModel === "FIXED_PRICE" && typeof content.priceAmount === "number") {
    const currency = typeof content.currency === "string" ? content.currency : "INR";
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }).format(content.priceAmount);
    } catch {
      return `Fixed price · ${content.priceAmount} ${currency}`;
    }
  }
  return "Discuss pricing";
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="detail-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const listing = await loadListing(slug);
  if (!listing) notFound();

  const content = listing.content;
  const description = textValue(content.description);
  const problemUseCase = textValue(content.problemUseCase);
  const audience = textValue(content.audience);
  const limitations = textValue(content.limitations);
  const prerequisites = textValue(content.prerequisites);
  const deliveryMethod = textValue(content.deliveryMethod);
  const supportScope = textValue(content.supportScope);
  const maintenanceStatus = textValue(content.maintenanceStatus);
  const technologies = listValue(content.technologyTags);
  const environments = listValue(content.supportedEnvironments);
  const dependencies = listValue(content.dependencies);
  const demoUrl = textValue(content.demoUrl);
  const documentationUrl = textValue(content.documentationUrl);
  const licenseUrl = textValue(content.licenseUrl);
  const licenseName = textValue(content.licenseName);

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

      <div className="product-detail-wrap">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/products">Products</Link>
          <span aria-hidden="true">/</span>
          <span>{listing.category.name}</span>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{listing.name}</span>
        </nav>

        <section className="product-detail-hero">
          <div className="detail-main">
            <p className="eyebrow">{listing.category.name}</p>
            <h1>{listing.name}</h1>
            {textValue(content.summary) ? <p className="detail-summary">{textValue(content.summary)}</p> : null}
            <div className="detail-byline">
              <span>Created by <strong>{listing.creator.publicName}</strong></span>
              {listing.version?.versionLabel ? <span>Version {listing.version.versionLabel}</span> : null}
            </div>
            {technologies.length ? (
              <div className="product-tags detail-tags">
                {technologies.map((technology) => <span key={technology}>{technology}</span>)}
              </div>
            ) : null}
          </div>
          <aside className="inquiry-panel" aria-label="Product inquiry">
            <p className="eyebrow">Pricing</p>
            <p className="detail-price">{priceLabel(content)}</p>
            <p className="inquiry-explainer">
              This is an inquiry-first marketplace. Contacting a creator is a question,
              not a purchase, order or license grant.
            </p>
            {listing.acceptsInquiries ? (
              <div className="inquiry-disabled">
                <strong>Buyer sign-in is not connected yet</strong>
                <span>Inquiry submission will be available after the authentication flow is implemented.</span>
              </div>
            ) : (
              <div className="inquiry-disabled">
                <strong>Inquiries are currently unavailable</strong>
                <span>You can still review the published product information below.</span>
              </div>
            )}
          </aside>
        </section>

        <div className="product-detail-layout">
          <div className="product-detail-content">
            {problemUseCase ? (
              <DetailSection title="What it helps you do"><p>{problemUseCase}</p></DetailSection>
            ) : null}
            {description ? (
              <DetailSection title="Overview"><p className="long-description">{description}</p></DetailSection>
            ) : null}
            {audience ? <DetailSection title="Who it is for"><p>{audience}</p></DetailSection> : null}
            {(technologies.length || environments.length || dependencies.length || prerequisites) ? (
              <DetailSection title="Technical fit">
                {technologies.length ? <div className="detail-fact"><h3>Technology</h3><p>{technologies.join(" · ")}</p></div> : null}
                {environments.length ? <div className="detail-fact"><h3>Supported environments</h3><p>{environments.join(" · ")}</p></div> : null}
                {dependencies.length ? <div className="detail-fact"><h3>Dependencies</h3><p>{dependencies.join(" · ")}</p></div> : null}
                {prerequisites ? <div className="detail-fact"><h3>Prerequisites</h3><p>{prerequisites}</p></div> : null}
              </DetailSection>
            ) : null}
            {(limitations || listing.version?.releaseNotes) ? (
              <DetailSection title="Limitations and release notes">
                {limitations ? <div className="detail-fact"><h3>Known limitations</h3><p>{limitations}</p></div> : null}
                {listing.version?.releaseNotes ? <div className="detail-fact"><h3>Release notes</h3><p>{listing.version.releaseNotes}</p></div> : null}
              </DetailSection>
            ) : null}
            {(licenseName || licenseUrl) ? (
              <DetailSection title="License">
                {licenseName ? <p><strong>{licenseName}</strong></p> : null}
                <p className="declaration-note">License information is declared by the creator. Review the authoritative terms before use.</p>
                {licenseUrl ? <a className="text-link" href={licenseUrl} target="_blank" rel="noopener noreferrer">Read license terms ↗</a> : null}
              </DetailSection>
            ) : null}
            {(deliveryMethod || supportScope || maintenanceStatus) ? (
              <DetailSection title="Delivery and support">
                {deliveryMethod ? <div className="detail-fact"><h3>Delivery</h3><p>{deliveryMethod}</p></div> : null}
                {supportScope ? <div className="detail-fact"><h3>Support</h3><p>{supportScope}</p></div> : null}
                {maintenanceStatus ? <div className="detail-fact"><h3>Maintenance</h3><p>{maintenanceStatus}</p></div> : null}
              </DetailSection>
            ) : null}
          </div>

          <aside className="product-resources">
            <h2>Product resources</h2>
            {demoUrl || documentationUrl ? (
              <ul>
                {demoUrl ? <li><a href={demoUrl} target="_blank" rel="noopener noreferrer">View demo ↗</a></li> : null}
                {documentationUrl ? <li><a href={documentationUrl} target="_blank" rel="noopener noreferrer">Read documentation ↗</a></li> : null}
              </ul>
            ) : <p>No public demo or documentation link has been provided.</p>}
            <div className="publication-note">
              <strong>What publication means</strong>
              <p>This listing passed the marketplace publication review. It does not mean the software was independently tested, security-certified or guaranteed to be production-safe.</p>
            </div>
          </aside>
        </div>
      </div>

      <footer className="public-footer">
        <Link className="wordmark" href="/">maketrail<span>.</span></Link>
        <p>Understand the product before you contact its creator.</p>
      </footer>
    </main>
  );
}
