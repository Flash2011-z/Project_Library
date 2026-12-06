"use client";

import Link from "next/link";
import { useState } from "react";
import { whatsappLink } from "@/config/shop";
import { requestStockAlert } from "@/lib/alerts";
import type { Book } from "@/lib/catalog";
import { list, toListItem, useList } from "@/lib/list";
import { BellIcon, CheckIcon, PlusIcon } from "./icons";

type Size = "card" | "large";

const base = "flex items-center justify-center gap-1.5 rounded-xl border-[1.5px] font-bold transition-colors";
const sizes: Record<Size, string> = { card: "h-10 w-full text-sm", large: "h-13 w-full text-base" };

/** "+ তালিকায় নিন" for books in stock; "এলে জানাবেন?" for books that are out. */
export function AddToList({ book, detail, size = "card" }: { book: Book; detail: string; size?: Size }) {
  const items = useList();
  if (book.stock === "out") return <NotifyMe book={book} size={size} />;

  const inList = items.some((i) => i.id === book.id);
  if (inList) {
    return (
      <Link href="/list/" className={`${base} ${sizes[size]} border-teal bg-teal text-cream`}>
        <CheckIcon size={16} /> তালিকায় আছে
      </Link>
    );
  }
  return (
    <button type="button" onClick={() => list.add([toListItem(book, detail)])} className={`${base} ${sizes[size]} border-teal-ink bg-card text-teal-ink hover:bg-mint`}>
      <PlusIcon size={16} /> তালিকায় নিন
    </button>
  );
}

function NotifyMe({ book, size }: { book: Book; size: Size }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  if (state === "done") {
    return <p className={`${base} ${sizes[size]} border-mint bg-mint text-teal-deep`}><CheckIcon size={16} /> এলে SMS-এ জানাব</p>;
  }
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={`${base} ${sizes[size]} border-marigold bg-sand text-marigold-deep`}>
        <BellIcon size={16} /> এলে জানাবেন?
      </button>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setState("busy");
    try {
      const saved = await requestStockAlert(book.id, phone);
      if (!saved) window.open(whatsappLink(`আসসালামু আলাইকুম। "${book.title}" এলে এই নম্বরে জানাবেন: ${phone}`), "_blank", "noopener");
      setState("done");
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-1.5">
      <div className="flex gap-1.5">
        <label className="sr-only" htmlFor={`alert-${book.id}`}>মোবাইল নম্বর</label>
        <input id={`alert-${book.id}`} inputMode="tel" autoFocus placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)}
          className="h-10 min-w-0 flex-1 rounded-xl border-[1.5px] border-line bg-card px-2.5 text-sm outline-none focus:border-teal-ink" />
        <button type="submit" disabled={state === "busy"} className="h-10 shrink-0 rounded-xl bg-ink px-3 text-sm font-bold text-paper disabled:opacity-50">জানাবেন</button>
      </div>
      {error && <p role="alert" className="text-xs font-semibold text-red-deep">{error}</p>}
    </form>
  );
}
