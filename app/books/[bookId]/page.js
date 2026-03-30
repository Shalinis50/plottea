"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  books,
  getChapterReactions,
  getHeatLevel,
  getScreamLine,
  moodReplies
} from "@/lib/plottea-data";
import { useStoredBook } from "@/lib/use-stored-books";

export default function BookDetailPage({ params }) {
  const { bookId } = params;
  const customBook = useStoredBook(bookId);
  const book = books[bookId] ?? customBook;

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

  return <BookExperience key={book.id} book={book} />;
}

function BookExperience({ book }) {
  const [chapter, setChapter] = useState(1);
  const [input, setInput] = useState("");
  const [moodMessage, setMoodMessage] = useState(
    "Pick the vibe and PlotTea will match your energy."
  );
  const chatEndRef = useRef(null);
  const [messages, setMessages] = useState(() => createIntroMessages(book, 1));

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const reactions = useMemo(
    () => (book ? getChapterReactions(book.id, chapter, book) : []),
    [book, chapter]
  );

  async function sendMessage(promptText) {
    const trimmed = promptText.trim();
    if (!trimmed || !book) {
      return;
    }

    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      text: trimmed
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          bookId: book.id,
          chapter,
          message: trimmed,
          book
        })
      });

      const data = await response.json();

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "ai",
          text: data.reply
        }
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "ai",
          text: "Tiny app hiccup, but the spoiler shield is still on. Try that again and I will keep the chaos contained."
        }
      ]);
    }
  }

  function handleChapterChange(nextChapter) {
    setChapter(nextChapter);
    setMessages(createIntroMessages(book, nextChapter));
  }

  return (
    <main className="app-shell">
      <div className="page-glow page-glow-left" />
      <div className="page-glow page-glow-right" />

      <section className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">Book page</p>
          <h1 className="page-title">{book.title}</h1>
          <p className="book-meta">{book.meta}</p>
          <p className="hero-text">{book.description}</p>

          <div className="hero-actions">
            <Link className="secondary-link" href="/books">
              Library
            </Link>
            <Link className="primary-link" href={`/books/${book.id}/review`}>
              Add review
            </Link>
          </div>
        </div>

        <div className="book-card">
          <p className="book-label">Reading checkpoint</p>
          <label className="select-label" htmlFor="chapter-select">
            Pick your chapter
          </label>
          <select
            id="chapter-select"
            className="chapter-select"
            value={chapter}
            onChange={(event) => handleChapterChange(Number(event.target.value))}
          >
            {Array.from({ length: book.chapters }, (_, index) => (
              <option key={index + 1} value={index + 1}>
                Chapter {index + 1}
              </option>
            ))}
          </select>

          <button
            className="scream-button"
            onClick={() =>
              setMessages((current) => [
                ...current,
                {
                  id: crypto.randomUUID(),
                  role: "ai",
                  text: `${getScreamLine(book.id, chapter, book)} And yes, this is still spoiler-safe.`
                }
              ])
            }
            type="button"
          >
            Enter Scream Mode
          </button>
        </div>
      </section>

      <section className="dashboard-grid">
        <article className="panel chat-panel">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">PlotTea chat</p>
              <h2>Talk through chapter {chapter}</h2>
            </div>
            <span className="status-badge">Spoiler shield active</span>
          </div>

          <div className="chat-log">
            {messages.map((message) => (
              <article key={message.id} className={`bubble ${message.role}`}>
                <p>{message.text}</p>
              </article>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="quick-prompts">
            {book.prompts.map((prompt) => (
              <button
                key={prompt.label}
                className="prompt-chip"
                onClick={() => sendMessage(prompt.text)}
                type="button"
              >
                {prompt.label}
              </button>
            ))}
          </div>

          <form
            className="chat-form"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              name="chat"
              type="text"
              placeholder="Type your latest reading spiral..."
              autoComplete="off"
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
            <button type="submit">Send</button>
          </form>
        </article>

        <article className="panel reaction-panel">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">Chapter reactions</p>
              <h2>Reader heat by chapter</h2>
            </div>
            <span className="chapter-badge">Chapter {chapter}</span>
          </div>

          <div className="heatmap-card">
            <p className="heatmap-label">Reaction heat</p>
            <div className="heatmap">
              {Array.from({ length: book.chapters }, (_, index) => {
                const chapterNumber = index + 1;

                return (
                  <div
                    key={chapterNumber}
                    className={`heat-dot ${getHeatLevel(book.id, chapterNumber, chapter, book)}`}
                    title={`Chapter ${chapterNumber}`}
                  />
                );
              })}
            </div>
          </div>

          <div className="reaction-list">
            {reactions.map((reaction, index) => (
              <article key={reaction} className="reaction-card">
                <strong>{index === 0 ? "Top reader scream" : "Reader reaction"}</strong>
                <p>{reaction}</p>
              </article>
            ))}
          </div>
        </article>

        <article className="panel vibe-panel">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">Mood</p>
              <h2>How chaotic was that chapter?</h2>
            </div>
          </div>

          <div className="mood-grid">
            {Object.keys(moodReplies).map((mood) => (
              <button
                key={mood}
                className="mood-button"
                onClick={() => setMoodMessage(moodReplies[mood])}
                type="button"
              >
                {mood}
              </button>
            ))}
          </div>

          <div className="mood-output">{moodMessage}</div>
        </article>

        <article className="panel tea-panel">
          <div className="panel-header">
            <div>
              <p className="panel-kicker">Character guide</p>
              <h2>All the character descriptions</h2>
            </div>
          </div>

          <div className="tea-cards">
            {book.characters.map((character) => (
              <article key={character.name} className="tea-card detailed-card">
                <span className="tea-name">{character.name}</span>
                {character.role ? <p className="card-note">{character.role}</p> : null}
                <p>{character.description}</p>
              </article>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}

function createIntroMessages(book, chapter) {
  return [
    {
      id: crypto.randomUUID(),
      role: "ai",
      text: `Chapter ${chapter}? Perfect. I am only talking about ${book.title} up to that point, so your future emotional damage stays sealed.`
    },
    {
      id: crypto.randomUUID(),
      role: "ai",
      text: `${book.title} is serving ${book.vibeLine}. I am ready to gossip responsibly.`
    }
  ];
}
