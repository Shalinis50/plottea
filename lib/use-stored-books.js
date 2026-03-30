"use client";

import { useSyncExternalStore } from "react";
import { buildCustomBook } from "@/lib/plottea-data";

const BOOKS_KEY = "plottea-custom-books";
const REVIEWS_KEY = "plottea-book-reviews";

export function useStoredBooks() {
  return useSyncExternalStore(subscribeStorage, readCustomBooks, () => []);
}

export function useStoredBook(bookId) {
  const books = useStoredBooks();
  return books.find((book) => book.id === bookId) ?? null;
}

export function useStoredReviews(bookId) {
  return useSyncExternalStore(
    subscribeStorage,
    () => getStoredReviews(bookId),
    () => []
  );
}

export function readCustomBooks() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(BOOKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCustomBook(input) {
  const nextBook = buildCustomBook(input);
  const existing = readCustomBooks();
  const updated = [nextBook, ...existing.filter((book) => book.id !== nextBook.id)];

  window.localStorage.setItem(BOOKS_KEY, JSON.stringify(updated));
  emitStorageChange();

  return nextBook;
}

export function getStoredReviews(bookId) {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(REVIEWS_KEY);
    const reviews = raw ? JSON.parse(raw) : {};
    return reviews[bookId] ?? [];
  } catch {
    return [];
  }
}

export function saveReview(bookId, review) {
  const nextReview = {
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    ...review
  };

  const currentReviews = getStoredReviews(bookId);
  const payload = JSON.parse(window.localStorage.getItem(REVIEWS_KEY) || "{}");

  payload[bookId] = [nextReview, ...currentReviews];
  window.localStorage.setItem(REVIEWS_KEY, JSON.stringify(payload));
  emitStorageChange();

  return nextReview;
}

function subscribeStorage(onStoreChange) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handler = () => onStoreChange();

  window.addEventListener("storage", handler);
  window.addEventListener("plottea-storage", handler);

  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("plottea-storage", handler);
  };
}

function emitStorageChange() {
  window.dispatchEvent(new Event("plottea-storage"));
}
