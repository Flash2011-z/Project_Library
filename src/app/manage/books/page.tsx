"use client";

import { useState } from "react";
import { BookCover } from "@/components/BookCover";
import { ErrorNote, Field, inputClass, Loading, PageHeader, PrimaryButton, Segmented } from "@/components/manage/ui";
import { useLoad } from "@/components/manage/useLoad";
import { StockPill } from "@/components/StockPill";
import { parseAmount, taka, toBn } from "@/lib/bn";
import { isBookCategory, levels, subtitle } from "@/lib/catalog";
import { compressPhoto } from "@/lib/manager/photo";
import { getStore } from "@/lib/manager/store";
import { CameraIcon } from "@/components/icons";
import type { Book } from "@/lib/manager/types";

const colors: { id: Book["color"]; className: string; label: string }[] = [
  { id: "teal", className: "bg-teal", label: "সবুজ" },
  { id: "red", className: "bg-red", label: "লাল" },
  { id: "marigold", className: "bg-[#c7820c]", label: "হলুদ" },
  { id: "plum", className: "bg-plum", label: "বেগুনি" },
  { id: "ink", className: "bg-[#2a1a14]", label: "কালো" },
];

const blank = (): Book => ({
  id: "b-" + Date.now().toString(36),
  title: "", level: "ssc", classLabel: "", subject: "", publisher: "",
  edition: toBn(new Date().getFullYear() + 1), price: null, stock: "in", color: "teal", isNew: true,
});

export default function BooksPage() {
  const store = getStore();
  const { data, error, reload } = useLoad(() => store.listBooks());
  const [editing, setEditing] = useState<Book | null>(null);
  const [query, setQuery] = useState("");

  if (editing) {
    return <BookForm initial={editing} isNew={!data?.some((b) => b.id === editing.id)} onClose={() => { setEditing(null); reload(); }} />;
  }

  const shown = (data ?? []).filter((b) => !query.trim() || `${b.title} ${b.classLabel} ${b.subject}`.includes(query.trim()));

  return (
    <>
      <PageHeader
        title="বই ও জিনিস"
        action={<button type="button" onClick={() => setEditing(blank())} className="h-11 rounded-full bg-teal px-4 font-bold text-cream">+ নতুন</button>}
      />
      <p className="text-sm text-muted">এখানে যা থাকবে, ওয়েবসাইটে ক্রেতারা সেটাই দেখবেন।</p>
      <input type="search" aria-label="বই খুঁজুন" placeholder="বই খুঁজুন" value={query} onChange={(e) => setQuery(e.target.value)} className={inputClass} />
      <ErrorNote message={error} />
      {!data ? <Loading /> : (
        <ul className="flex flex-col gap-2">
          {shown.map((b) => (
            <li key={b.id}>
              <button type="button" onClick={() => setEditing(b)} className="flex w-full items-center gap-3 rounded-2xl border-[1.5px] border-line bg-card p-2.5 text-left">
                <BookCover book={b} size="sm" />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-snug">
                  <span className="font-bold">{b.title}</span>
                  <span className="text-[13px] text-muted">{subtitle(b)} · {b.price ? taka(b.price) : "দাম দেওয়া নেই"}</span>
                  <StockPill stock={b.stock} />
                </div>
                <span className="text-sm font-semibold text-teal-ink">বদলান</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function BookForm({ initial, isNew, onClose }: { initial: Book; isNew: boolean; onClose: () => void }) {
  const store = getStore();
  const [b, setB] = useState<Book>(initial);
  const [priceText, setPriceText] = useState(initial.price ? toBn(initial.price) : "");
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);

  async function pickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoBusy(true); setError(null);
    try {
      const small = await compressPhoto(file);
      const url = await store.uploadPhoto(b.id, small);
      setB((x) => ({ ...x, image: url }));
    } catch (err) {
      setError("ছবি আপলোড হয়নি: " + (err as Error).message);
    } finally {
      setPhotoBusy(false);
    }
  }
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = (patch: Partial<Book>) => setB((x) => ({ ...x, ...patch }));
  const bookish = isBookCategory(b.level);

  async function save() {
    if (!b.title.trim()) return setError("নাম লিখুন।");
    setBusy(true); setError(null);
    try {
      const price = parseAmount(priceText);
      await store.saveBook({ ...b, title: b.title.trim(), group: b.group?.trim() || undefined, price: price > 0 ? price : null });
      onClose();
    } catch (e) { setError((e as Error).message); setBusy(false); }
  }

  return (
    <>
      <PageHeader title={isNew ? "নতুন বই" : "বই বদলান"} back={null}
        action={<button type="button" onClick={onClose} className="h-11 px-3 font-semibold text-muted">বাতিল</button>} />

      <div className="flex items-center gap-4 rounded-2xl bg-red p-4">
        <div className="w-24"><BookCover book={{ ...b, title: b.title || "বইয়ের নাম" }} /></div>
        <div className="flex flex-1 flex-col gap-2">
          <label className={`flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-cream px-3 text-[15px] font-bold text-red ${photoBusy ? "opacity-60" : ""}`}>
            <CameraIcon size={18} />
            {photoBusy ? "ছবি তৈরি হচ্ছে…" : b.image ? "ছবি বদলান" : "ছবি তুলুন / দিন"}
            {/* No `capture` attribute, so phones offer both the camera and the gallery. */}
            <input type="file" accept="image/*" className="sr-only" disabled={photoBusy} onChange={pickPhoto} />
          </label>
          {b.image ? (
            <button type="button" onClick={() => set({ image: null })} className="text-sm font-semibold text-cream underline underline-offset-4">ছবি সরান</button>
          ) : (
            <p className="text-xs leading-snug text-[#ffe3b3]">ছবি না দিলে এই রঙের মলাট দেখাবে।</p>
          )}
        </div>
      </div>

      <Field label={bookish ? "বইয়ের নাম" : "জিনিসের নাম"}><input value={b.title} onChange={(e) => set({ title: e.target.value })} className={inputClass} /></Field>
      <Field label="ধরন">
        <select value={b.level} onChange={(e) => set({ level: e.target.value as Book["level"] })} className={inputClass}>
          {levels.map((l) => <option key={l.id} value={l.id}>{l.label} ({l.hint})</option>)}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-2.5">
        {bookish && <Field label="শ্রেণি"><input placeholder="যেমন: ৮ম শ্রেণি" value={b.classLabel} onChange={(e) => set({ classLabel: e.target.value })} className={inputClass} /></Field>}
        <Field label={bookish ? "বিষয়" : "কী জিনিস"}><input placeholder={bookish ? "যেমন: গণিত" : "যেমন: খাতা"} value={b.subject} onChange={(e) => set({ subject: e.target.value })} className={inputClass} /></Field>
        {bookish && (
          <>
            <Field label="বিভাগ (ইচ্ছা হলে)"><input placeholder="বিজ্ঞান" value={b.group ?? ""} onChange={(e) => set({ group: e.target.value })} className={inputClass} /></Field>
            <Field label="প্রকাশক"><input value={b.publisher} onChange={(e) => set({ publisher: e.target.value })} className={inputClass} /></Field>
            <Field label="সংস্করণ"><input value={b.edition} onChange={(e) => set({ edition: e.target.value })} className={inputClass} /></Field>
          </>
        )}
        <Field label="দাম (খালি = মেসেজে জানাবেন)"><input inputMode="numeric" value={priceText} onChange={(e) => setPriceText(e.target.value)} className={inputClass} /></Field>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-muted">স্টক</span>
        <Segmented label="স্টক" value={b.stock} onChange={(stock) => set({ stock })}
          options={[{ id: "in", label: "আছে" }, { id: "low", label: "অল্প" }, { id: "out", label: "শেষ" }]} />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-muted">মলাটের রং</span>
        <div role="group" aria-label="মলাটের রং" className="flex gap-2.5">
          {colors.map((c) => (
            <button key={c.id} type="button" aria-label={c.label} aria-pressed={b.color === c.id} onClick={() => set({ color: c.id })}
              className={`size-11 rounded-full ${c.className} ${b.color === c.id ? "ring-[3px] ring-marigold ring-offset-2 ring-offset-paper" : ""}`} />
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-[15px] font-semibold">
        <input type="checkbox" checked={!!b.isNew} onChange={(e) => set({ isNew: e.target.checked })} className="size-5 accent-[var(--teal)]" />
        হোম পেজে &ldquo;নতুন এসেছে&rdquo; তে দেখান
      </label>

      <ErrorNote message={error} />
      <PrimaryButton type="button" disabled={busy || photoBusy} onClick={save}>{busy ? "সেভ হচ্ছে…" : "সেভ করুন"}</PrimaryButton>
      {!isNew && (
        confirmDelete ? (
          <button type="button" onClick={() => store.deleteBook(b.id).then(onClose)} className="h-12 rounded-2xl bg-red font-bold text-cream">হ্যাঁ, বইটি মুছে ফেলুন</button>
        ) : (
          <button type="button" onClick={() => setConfirmDelete(true)} className="h-12 font-semibold text-red-ink">বইটি তালিকা থেকে মুছুন</button>
        )
      )}
    </>
  );
}
