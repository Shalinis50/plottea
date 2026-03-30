"use client";

import Link from "next/link";
import { useMemo } from "react";
import { books } from "@/lib/plottea-data";
import { useStoredBooks } from "@/lib/use-stored-books";

export default function BooksPage() {
  const customBooks = useStoredBooks();
  const allBooks = useMemo(
    () => [...Object.values(books), ...customBooks],
    [customBooks]
  );

  return (
    <main className="app-shell">
      <div className="page-glow page-glow-left" />
      <div className="page-glow page-glow-right" />

      <section className="panel page-banner">
        <div>
          <p className="eyebrow">Library</p>
          <h1 className="page-title">Choose your next obsession</h1>
          <p className="hero-text">
            Browse built-in reads or add your own book so PlotTea can hold your
            hand through the chaos.
          </p>
        </div>

        <div className="hero-actions">
          <Link className="secondary-link" href="/">
            Home
          </Link>
          <Link className="primary-link" href="/books/add">
            Add a book
          </Link>
        </div>
      </section>

      <section className="library-grid spacious-grid">
        {allBooks.map((book) => (
          <article key={book.id} className="library-card">
            <p className="card-eyebrow">{book.source === "custom" ? "Your added book" : "Built in"}</p>
            <h2 className="card-title">{book.title}</h2>
            <p className="book-meta">{book.meta}</p>
            <p className="card-copy">{book.description}</p>
            <div className="tag-row">
              <span>{book.chapters} chapters</span>
              <span>{book.characters.length} characters</span>
            </div>
            <div className="card-actions">
              <Link className="inline-link" href={`/books/${book.id}`}>
                Open details
              </Link>
              <Link className="inline-link" href={`/books/${book.id}/review`}>
                Add review
              </Link>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
