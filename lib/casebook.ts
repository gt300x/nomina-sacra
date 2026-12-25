"use client";
import { useSyncExternalStore } from "react";

// The visitor's own case book, kept in their browser.
export type Verdict = "yes" | "no" | "unsure";
export type Book = Record<string, Verdict>;
const KEY = "casebook", ID = "browser-id", EMPTY: Book = {};
let raw: string | null = null, book: Book = EMPTY;
const listeners = new Set<() => void>();

function read(): Book {
  let now: string | null = null;
  try { now = localStorage.getItem(KEY); } catch { return book; }
  if (now !== raw) { raw = now; try { book = now ? JSON.parse(now) : EMPTY; } catch { book = EMPTY; } }
  return book;
}
const subscribe = (f: () => void) => { listeners.add(f); addEventListener("storage", f); return () => { listeners.delete(f); removeEventListener("storage", f); }; };
export const useCasebook = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export function record(id: string, v: Verdict) {
  const next = { ...read(), [id]: v };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { book = next; }
  listeners.forEach((f) => f());
}
let fallback = "";
export function browserId() {
  try {
    const id = localStorage.getItem(ID) ?? crypto.randomUUID();
    localStorage.setItem(ID, id);
    return id;
  } catch { return (fallback ||= crypto.randomUUID()); }
}
