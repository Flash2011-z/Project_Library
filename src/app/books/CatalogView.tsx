"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AddToList } from "@/components/AddToList";
import { BookCover } from "@/components/BookCover";
import { SearchIcon } from "@/components/icons";
import { taka, toBn } from "@/lib/bn";
import { levels, subtitle, type Book, type LevelId } from "@/lib/catalog";
import { list, toListItem, useList } from "@/lib/list";

type Filter = LevelId | "all";

function isLevel(v: string | null): v is LevelId {
  return levels.some((l) => l.id === v);
}

/** Reads ?level= from the URL (e.g. from the class buttons on the home page). */
export function CatalogFromUrl({ books }: { books: Book[] }) {
  const value = useSearchParams().get("level");
  const level: Filter = isLevel(value) ? value : "all";
  return <CatalogView key={level} books={books} initialLevel={level} />;
}

export function CatalogView({ books, initialLevel }: { books: Book[]; initialLevel: Filter }) {
  const [level, setLevel] = useState<Filter>(initialLevel);
  const [query, setQuery] = useState("");
  const chipRow = useRef<HTMLDivElement>(null);

  // Bring the chosen section's chip into view (the row scrolls sideways on phones).
  useEffect(() => {
    chipRow.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [level]);

  const shown = useMemo(() => {
    const q = toBn(query.trim().toLowerCase());
    return books.filter((b) => {
      if (level !== "all" && b.level !== level) return false;
      if (!q) return true;
      const hay = toBn([b.title, b.subject, b.classLabel, b.group ?? "", b.publisher].join(" ").toLowerCase());
      return q.split(/\s+/).every((word) => hay.includes(word));
    });
  }, [books, level, query]);

  const chips: { id: Filter; label: string }[] = [{ id: "all", label: "সব" }, ...levels];

  return (
    <div className="flex flex-col gap-4">
      <label className="flex h-13 items-center gap-3 rounded-2xl border-2 border-dashed border-teal-ink bg-card px-4 focus-within:border-solid">
        <SearchIcon className="shrink-0 text-teal-ink" />
        <span className="sr-only">বই খুঁজুন</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="বই, বিষয় বা শ্রেণি, যেমন: গণিত ৮ম"
          className="h-full flex-1 bg-transparent text-base outline-none placeholder:text-muted"
        />
      </label>

      <div ref={chipRow} role="group" aria-label="ধরন" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
        {chips.map((c) => {
          const on = level === c.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => setLevel(c.id)}
              className={`h-11 shrink-0 rounded-full border-[1.5px] px-4 text-sm font-semibold transition-colors ${
                on ? "border-red bg-red text-cream" : "border-line bg-card hover:border-red"
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      <p className="text-sm text-muted" aria-live="polite">
        {toBn(shown.length)}টি বই পাওয়া গেছে
      </p>

      {level !== "all" && !query.trim() && <SetCards books={shown} />}

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((b) => (
          <li key={b.id} className="flex flex-col gap-1.5 rounded-2xl border border-line bg-card p-2">
            <Link href={`/books/${b.id}/`} className="flex flex-col gap-1.5">
              <BookCover book={b} />
              <span className="text-sm leading-snug font-bold">{b.title}</span>
              <span className="truncate text-xs text-muted">{subtitle(b)}</span>
              <span className="flex items-center justify-between gap-1">
                <span className="text-base font-bold">{b.price ? taka(b.price) : "দাম: মেসেজ"}</span>
                <span className="flex items-center gap-1 text-xs font-semibold">
                  <span aria-hidden="true" className={`size-2 rounded-full ${dot[b.stock]}`} />
                  {short[b.stock]}
                </span>
              </span>
            </Link>
            <div className="mt-auto">
              <AddToList book={b} detail={subtitle(b)} />
            </div>
          </li>
        ))}
      </ul>

      {shown.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-line p-6 text-center">
          <p className="font-semibold">এই নামে কোনো বই পাওয়া যায়নি।</p>
          <p className="mt-1 text-sm text-muted">নিচের বোতাম চেপে আমাদের জিজ্ঞেস করুন, আনিয়ে দিতে পারব।</p>
        </div>
      )}
    </div>
  );
}

const dot: Record<Book["stock"], string> = { in: "bg-teal", low: "bg-marigold", out: "bg-red" };
const short: Record<Book["stock"], string> = { in: "আছে", low: "অল্প আছে", out: "শেষ" };

/** "পুরো সেট": every available guide for one class and group, added to the list in one tap. */
function SetCards({ books }: { books: Book[] }) {
  const items = useList();
  const groups = new Map<string, Book[]>();
  for (const b of books) {
    if (b.stock === "out" || !b.classLabel) continue;
    const key = [b.classLabel, b.group ?? ""].join("|");
    groups.set(key, [...(groups.get(key) ?? []), b]);
  }
  const sets = [...groups.entries()].filter(([, bs]) => bs.length >= 2);
  if (sets.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {sets.map(([key, bs]) => {
        const [cls, group] = key.split("|");
        const total = bs.reduce((n, b) => n + (b.price ?? 0), 0);
        const allIn = bs.every((b) => items.some((i) => i.id === b.id));
        return (
          <div key={key} className="flex items-center gap-3 rounded-2xl bg-[#2a1a14] p-3.5 text-[#fff6e5]">
            <div aria-hidden="true" className="relative h-14 w-16 shrink-0">
              <span className="absolute top-1.5 left-0 h-12 w-8 -rotate-8 rounded bg-red" />
              <span className="absolute top-0.5 left-4 h-12 w-8 rounded bg-teal" />
              <span className="absolute top-2 left-8 h-12 w-8 rotate-7 rounded bg-marigold" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col leading-snug">
              <span className="font-bold">পুরো {cls}{group ? ` ${group}` : ""} সেট</span>
              <span className="text-[13px] text-[#e8d9c4]">{toBn(bs.length)}টি গাইড একসাথে{total ? ` · ${taka(total)}` : ""}</span>
            </div>
            <button
              type="button"
              disabled={allIn}
              onClick={() => list.add(bs.map((b) => toListItem(b, subtitle(b))))}
              className="h-11 shrink-0 rounded-xl bg-marigold px-3.5 text-sm font-bold text-[#2a1a14] disabled:bg-mint disabled:text-teal-deep"
            >
              {allIn ? "নেওয়া হয়েছে ✓" : "সেট নিন"}
            </button>
          </div>
        );
      })}
    </div>
  );
}
