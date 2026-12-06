"use client";

import { useSyncExternalStore } from "react";
import type { Book } from "@/lib/catalog";

/**
 * "আমার তালিকা": the customer's shopping list, kept in this browser only.
 * Nothing is ordered online; the list is sent to the shop as one WhatsApp message.
 */
export type ListItem = { id: string; title: string; detail: string; price: number | null; qty: number };

const KEY = "islamia-list-v1";
const listeners = new Set<() => void>();
let cache: ListItem[] | null = null;
const EMPTY: ListItem[] = [];

function read(): ListItem[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]") as ListItem[];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: ListItem[]) {
  cache = items;
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) { cache = null; l(); }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useList(): ListItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function toListItem(b: Book, detail: string): ListItem {
  return { id: b.id, title: b.title, detail, price: b.price, qty: 1 };
}

export const list = {
  add(items: ListItem[]) {
    const cur = [...read()];
    for (const it of items) if (!cur.some((c) => c.id === it.id)) cur.push(it);
    write(cur);
  },
  remove(id: string) {
    write(read().filter((i) => i.id !== id));
  },
  setQty(id: string, qty: number) {
    write(qty <= 0 ? read().filter((i) => i.id !== id) : read().map((i) => (i.id === id ? { ...i, qty } : i)));
  },
  clear() {
    write([]);
  },
};

export function listTotals(items: ListItem[]) {
  return {
    count: items.reduce((n, i) => n + i.qty, 0),
    total: items.reduce((n, i) => n + (i.price ?? 0) * i.qty, 0),
    unpriced: items.some((i) => i.price == null),
  };
}
