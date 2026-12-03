import Link from "next/link";

export default function HomePage() {
  return (
    <main className="marketplace-page">
      <header className="public-header">
        <Link className="wordmark" href="/">maketrail<span>.</span></Link>
        <nav aria-label="Main navigation">
          <Link href="/products">Explore</Link>
          <a href="#how-it-works">How it works</a>
          <a href="#creators">For creators</a>
        </nav>
        <span className="header-signin" aria-disabled="true" title="Authentication is not configured yet">Sign in</span>
      </header>

      <section className="home-hero">
        <p className="eyebrow">A marketplace for reusable software</p>
        <h1>Good software building blocks. Better project outcomes.</h1>
        <p className="home-hero-copy">
          Discover reusable tools and modules, understand how they fit your stack,
          and speak directly with the people who build them.
        </p>
        <div className="home-actions">
          <Link className="primary-action" href="/products">Explore published products <span aria-hidden="true">↗</span></Link>
          <a className="secondary-action" href="#how-it-works">How Maketrail works</a>
        </div>
        <p className="home-note">Explore first. Ask questions before making a commitment. No checkout or downloads in this release.</p>
      </section>

      <section className="home-explainer" id="how-it-works">
        <div>
          <p className="eyebrow">A clearer way to evaluate</p>
          <h2>Know what you are considering before you contact a creator.</h2>
        </div>
        <div className="explainer-steps">
          <article>
            <span>01</span>
            <h3>Discover</h3>
            <p>Browse published software products and find solutions relevant to your project.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Evaluate</h3>
            <p>Review declared compatibility, license, limitations, delivery and support details.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Ask</h3>
            <p>When inquiries are enabled, contact the creator to clarify fit and next steps.</p>
          </article>
        </div>
      </section>

      <section className="creator-invite" id="creators">
        <div>
          <p className="eyebrow">For software creators</p>
          <h2>Make your reusable work easier to discover.</h2>
          <p>Prepare a clear product listing with technical details, licensing and support expectations. Listings are reviewed before they become public.</p>
        </div>
        <p className="creator-invite-note">Creator onboarding is not enabled yet. Public listing discovery is the first active marketplace slice.</p>
      </section>

      <footer className="public-footer">
        <Link className="wordmark" href="/">maketrail<span>.</span></Link>
        <p>Discover carefully presented software. Ask before you commit.</p>
      </footer>
    </main>
  );
}
