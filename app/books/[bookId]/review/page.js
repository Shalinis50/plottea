"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { books } from "@/lib/plottea-data";
import { saveReview, useStoredBook, useStoredReviews } from "@/lib/use-stored-books";

export default function ReviewPage({ params }) {
  const { bookId } = params;
  const customBook = useStoredBook(bookId);
  const reviews = useStoredReviews(bookId);
  const book = books[bookId] ?? customBook;
  const [chapter, setChapter] = useState(1);
  const [rating, setRating] = useState("5");
  const [reviewText, setReviewText] = useState("");

  const sortedReviews = useMemo(
    () => [...reviews].sort((a, b) => b.createdAt - a.createdAt),
    [reviews]
  );

  if (!book) {
    return (
      <main className="app-shell">
        <section className="panel form-panel">
          <h1 className="page-title">Book not found</h1>
          <Link className="primary-link" href="/books">
            Back to library
          </Link>
        </section>
      </main>
    );
  }

  function handleSubmit(event) {
    event.preventDefault();

    saveReview(bookId, {
      chapter,
      rating: Number(rating),
      text: reviewText.trim()
    });

    setReviewText("");
  }

  return (
    <main className="app-shell">
      <section className="panel form-panel review-layout">
        <div className="panel-header">
          <div>
            <p className="panel-kicker">Review page</p>
            <h1 className="page-title">Review {book.title}</h1>
          </div>
          <div className="hero-actions">
            <Link className="secondary-link" href={`/books/${bookId}`}>
              Back to book
            </Link>
            <Link className="secondary-link" href="/books">
              Library
            </Link>
          </div>
        </div>

        <div className="review-grid">
          <form className="book-form" onSubmit={handleSubmit}>
            <label>
              Chapter
              <select value={chapter} onChange={(event) => setChapter(Number(event.target.value))}>
                {Array.from({ length: book.chapters }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    Chapter {index + 1}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Rating
              <select value={rating} onChange={(event) => setRating(event.target.value)}>
                <option value="5">5 - obsessed</option>
                <option value="4">4 - very into it</option>
                <option value="3">3 - suspicious but seated</option>
                <option value="2">2 - not fully convinced</option>
                <option value="1">1 - respectfully struggling</option>
              </select>
            </label>

            <label>
              Your review
              <textarea
                value={reviewText}
                onChange={(event) => setReviewText(event.target.value)}
                rows="7"
                placeholder="Chapter 8 had me pacing. The tension was criminal."
                required
              />
            </label>

            <button className="primary-button" type="submit">
              Save review
            </button>
          </form>

          <div className="review-feed">
            <div className="review-summary-card">
              <p className="panel-kicker">Saved reviews</p>
              <h2>{sortedReviews.length} thoughts logged</h2>
              <p className="card-copy">
                Use this as your spoiler-safe reading diary. Keep it messy. Keep it honest.
              </p>
            </div>

            {sortedReviews.map((review) => (
              <article key={review.id} className="reaction-card review-card">
                <strong>
                  Chapter {review.chapter} • {review.rating}/5
                </strong>
                <p>{review.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
