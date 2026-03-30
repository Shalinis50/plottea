"use client";

import { useEffect, useRef, useState } from "react";
import {
  books,
  defaultBookId,
  getAssistantReply,
  getChapterReactions,
  getHeatLevel,
  getScreamLine,
  moodReplies
} from "@/lib/plottea-data";

export default function HomePage() {
  const [selectedBookId, setSelectedBookId] = useState(defaultBookId);
  const [chapter, setChapter] = useState(5);
  const [input, setInput] = useState("");
  const [moodMessage, setMoodMessage] = useState(
    "Pick the vibe and PlotTea will match your energy."
  );
  const chatEndRef = useRef(null);

  const selectedBook = books[selectedBookId];
  const reactions = getChapterReactions(selectedBookId, chapter);
  const [messages, setMessages] = useState(() =>
    createIntroMessages({
      bookTitle: selectedBook.title,
      chapter,
      vibeLine: selectedBook.vibeLine
    })
  );

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(promptText) {
    const trimmed = promptText.trim();
    if (!trimmed) {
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
          bookId: selectedBookId,
          chapter,
          message: trimmed
        })
      });

      const data = await response.json();

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "ai",
          text:
            data.reply ??
            getAssistantReply({
              bookId: selectedBookId,
              chapter,
              message: trimmed
            })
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
    setMessages(
      createIntroMessages({
        bookTitle: selectedBook.title,
        chapter: nextChapter,
        vibeLine: selectedBook.vibeLine
      })
    );
  }

  function handleMoodSelect(mood) {
    setMoodMessage(moodReplies[mood]);
  }

  function handleBookChange(bookId) {
    const nextBook = books[bookId];
    setSelectedBookId(bookId);
    setChapter(5);
    setMessages(
      createIntroMessages({
        bookTitle: nextBook.title,
        chapter: 5,
        vibeLine: nextBook.vibeLine
      })
    );
  }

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
            <span>No spoilers past your chapter</span>
            <span>BookTok-style reactions</span>
            <span>Live reader chaos</span>
          </div>

          <div className="book-picker">
            {Object.values(books).map((book) => (
              <button
                key={book.id}
                className={book.id === selectedBookId ? "book-chip active" : "book-chip"}
                onClick={() => handleBookChange(book.id)}
                type="button"
              >
                {book.title}
              </button>
            ))}
          </div>
        </div>

        <div className="book-card">
          <p className="book-label">Currently spiraling over</p>
          <h2>{selectedBook.title}</h2>
          <p className="book-meta">{selectedBook.meta}</p>

          <div className="progress-wrap">
            <label htmlFor="chapter-slider">Where are you in the book?</label>
            <div className="slider-row">
              <input
                id="chapter-slider"
                type="range"
                min="1"
                max={selectedBook.chapters}
                value={chapter}
                onChange={(event) => handleChapterChange(Number(event.target.value))}
              />
              <span>Chapter {chapter}</span>
            </div>
          </div>

          <button
            className="scream-button"
            onClick={() =>
              setMessages((current) => [
                ...current,
                {
                  id: crypto.randomUUID(),
                  role: "ai",
                  text: `${getScreamLine(selectedBookId, chapter)} And yes, this is still spoiler-safe.`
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
              <h3>Talk to your reading bestie</h3>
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
            {selectedBook.prompts.map((prompt) => (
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
              <h3>What readers said at this exact point</h3>
            </div>
            <span className="chapter-badge">Unlocked to chapter {chapter}</span>
          </div>

          <div className="heatmap-card">
            <p className="heatmap-label">Reaction heat</p>
            <div className="heatmap" aria-label="Reaction heatmap">
              {Array.from({ length: selectedBook.chapters }, (_, index) => {
                const chapterNumber = index + 1;
                const heatLevel = getHeatLevel(selectedBookId, chapterNumber, chapter);

                return (
                  <div
                    key={chapterNumber}
                    className={`heat-dot ${heatLevel}`}
                    title={
                      chapterNumber <= chapter
                        ? `Chapter ${chapterNumber} reaction zone`
                        : `Chapter ${chapterNumber} locked until you get there`
                    }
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
              <p className="panel-kicker">Reader mood</p>
              <h3>How chaotic was that chapter?</h3>
            </div>
          </div>

          <div className="mood-grid">
            {Object.keys(moodReplies).map((mood) => (
              <button
                key={mood}
                className="mood-button"
                onClick={() => handleMoodSelect(mood)}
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
              <p className="panel-kicker">Character tea</p>
              <h3>Zero-spoiler dossier</h3>
            </div>
          </div>

          <div className="tea-cards">
            {selectedBook.characters.map((character) => (
              <div key={character.name} className="tea-card">
                <span className="tea-name">{character.name}</span>
                <p>{character.description}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}

function createIntroMessages({ bookTitle, chapter, vibeLine }) {
  return [
    {
      id: crypto.randomUUID(),
      role: "ai",
      text: `Chapter ${chapter}? Oh we are in the tasty trust-issues zone. I can talk vibes, motives, and suspicious behavior, but I will not spoil one crumb past where you are.`
    },
    {
      id: crypto.randomUUID(),
      role: "ai",
      text: `${bookTitle} is currently serving ${vibeLine}. We can spiral safely from here.`
    }
  ];
}
