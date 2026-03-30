"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveCustomBook } from "@/lib/use-stored-books";

const initialState = {
  title: "",
  author: "",
  chapters: "12",
  description: "",
  meta: "",
  characterText: ""
};

export default function AddBookPage() {
  const router = useRouter();
  const [formState, setFormState] = useState(initialState);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormState((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const characters = formState.characterText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, ...rest] = line.split(" - ");
        return {
          name: name.trim(),
          description: (rest.join(" - ") || "Needs more tea added soon.").trim()
        };
      });

    const book = saveCustomBook({
      title: formState.title.trim(),
      author: formState.author.trim(),
      chapters: Number(formState.chapters) || 1,
      description: formState.description.trim(),
      meta:
        formState.meta.trim() ||
        `${formState.author.trim() || "Unknown author"} • added by you • custom reading notes`,
      characters
    });

    router.push(`/books/${book.id}`);
  }

  return (
    <main className="app-shell">
      <section className="panel form-panel">
        <div className="panel-header">
          <div>
            <p className="panel-kicker">Add a book</p>
            <h1 className="page-title">Build your own reading room</h1>
          </div>
          <Link className="secondary-link" href="/books">
            Back to library
          </Link>
        </div>

        <form className="book-form" onSubmit={handleSubmit}>
          <label>
            Book title
            <input
              name="title"
              value={formState.title}
              onChange={handleChange}
              placeholder="The Night Circus"
              required
            />
          </label>

          <label>
            Author
            <input
              name="author"
              value={formState.author}
              onChange={handleChange}
              placeholder="Erin Morgenstern"
            />
          </label>

          <label>
            Number of chapters
            <input
              min="1"
              name="chapters"
              type="number"
              value={formState.chapters}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Book vibe / short description
            <textarea
              name="description"
              value={formState.description}
              onChange={handleChange}
              placeholder="A dreamy, dangerous circus romance with secret competition energy."
              rows="4"
              required
            />
          </label>

          <label>
            Meta line
            <input
              name="meta"
              value={formState.meta}
              onChange={handleChange}
              placeholder="Fantasy • rivals to lovers • atmospheric chaos"
            />
          </label>

          <label>
            Characters
            <textarea
              name="characterText"
              value={formState.characterText}
              onChange={handleChange}
              placeholder={"Celia - Brilliant, guarded magician with impossible pressure.\nMarco - Charming rival with dangerous secrets."}
              rows="7"
              required
            />
          </label>

          <button className="primary-button" type="submit">
            Save book
          </button>
        </form>
      </section>
    </main>
  );
}
