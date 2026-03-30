import Link from "next/link";
import { books } from "@/lib/plottea-data";

export default function HomePage() {
  const featuredBooks = Object.values(books).slice(0, 2);

  return (
    <main className="app-shell">
      <div className="page-glow page-glow-left" />
      <div className="page-glow page-glow-right" />

      <section className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">Spoiler-safe AI reading companion</p>
          <h1>PlotTea</h1>
          <p className="hero-text">
            The reading app that reacts like your book bestie, not your English
            teacher.
          </p>

          <div className="hero-pills">
            <span>Multi-page reading flow</span>
            <span>Add your own books</span>
            <span>Character tea by chapter</span>
          </div>

          <div className="hero-actions">
            <Link className="primary-link" href="/books">
              Open library
            </Link>
            <Link className="secondary-link" href="/books/add">
              Add a book
            </Link>
          </div>
        </div>

        <div className="book-card stacked-card">
          <p className="book-label">What PlotTea can do now</p>
          <div className="feature-list">
            <div>
              <strong>Browse books</strong>
              <p>Start from a library instead of a single hard-coded screen.</p>
            </div>
            <div>
              <strong>Pick any chapter</strong>
              <p>Switch chapters from a detail page and keep things spoiler-safe.</p>
            </div>
            <div>
              <strong>Add reviews</strong>
              <p>Log your thoughts chapter by chapter like a dramatic reading diary.</p>
            </div>
            <div>
              <strong>See all characters</strong>
              <p>Keep a full cast list with detailed descriptions and vibes.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="panel landing-panel">
        <div className="panel-header">
          <div>
            <p className="panel-kicker">Featured books</p>
            <h2>Start a new spiral</h2>
          </div>
          <Link className="secondary-link" href="/books">
            See full library
          </Link>
        </div>

        <div className="library-grid">
          {featuredBooks.map((book) => (
            <article key={book.id} className="library-card">
              <p className="card-eyebrow">Featured read</p>
              <h3>{book.title}</h3>
              <p className="book-meta">{book.meta}</p>
              <p className="card-copy">{book.description}</p>
              <div className="card-footer">
                <span>{book.chapters} chapters</span>
                <Link className="inline-link" href={`/books/${book.id}`}>
                  Open book page
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
