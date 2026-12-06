"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BookCover } from "@/components/BookCover";
import { ChatIcon, SearchIcon } from "@/components/icons";
import { StockPill } from "@/components/StockPill";
import { whatsappLink } from "@/config/shop";
import { toBn } from "@/lib/bn";
import { askMessage, levels, subtitle, type Book, type LevelId } from "@/lib/catalog";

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
      <label className="flex h-13 items-center gap-3 rounded-2xl border-2 border-dashed border-teal bg-card px-4 focus-within:border-solid">
        <SearchIcon className="shrink-0 text-teal" />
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

      <ul className="grid gap-2.5 md:grid-cols-2">
        {shown.map((b) => (
          <li key={b.id} className="flex items-center gap-3 rounded-2xl border-[1.5px] border-line bg-card p-2.5">
            <Link href={`/books/${b.id}/`} className="flex min-w-0 flex-1 items-center gap-3">
              <BookCover book={b} size="sm" />
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-base font-bold leading-snug">{b.title}</span>
                <span className="text-[13px] text-muted">
                  {subtitle(b)}
                </span>
                <StockPill stock={b.stock} />
              </div>
            </Link>
            <a
              href={whatsappLink(askMessage(b))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${b.title} সম্পর্কে WhatsApp-এ জিজ্ঞেস করুন`}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-teal text-cream"
            >
              <ChatIcon size={18} />
            </a>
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
