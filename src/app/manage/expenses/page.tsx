"use client";

import { useState } from "react";
import { ErrorNote, Field, inputClass, Loading, PageHeader, PrimaryButton } from "@/components/manage/ui";
import { useLoad } from "@/components/manage/useLoad";
import { parseAmount, taka } from "@/lib/bn";
import { bnDate, monthStartISO, todayISO } from "@/lib/manager/dates";
import { getStore } from "@/lib/manager/store";
import type { Expense } from "@/lib/manager/types";

const categories = ["ভাড়া", "বিদ্যুৎ", "বেতন", "বই কেনা", "যাতায়াত", "চা-নাস্তা", "অন্যান্য"];

export default function ExpensesPage() {
  const store = getStore();
  const { data, error, reload } = useLoad(() => store.listExpenses(monthStartISO()));
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayISO());
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const n = parseAmount(amount);
    if (n <= 0) return setFormError("টাকার পরিমাণ লিখুন।");
    setBusy(true); setFormError(null);
    try {
      await store.addExpense({ spentOn: date, category, amount: n, note: note.trim() || null });
      setAmount(""); setNote(""); reload();
    } catch (err) { setFormError((err as Error).message); } finally { setBusy(false); }
  }

  const byDay = new Map<string, Expense[]>();
  for (const x of data ?? []) byDay.set(x.spentOn, [...(byDay.get(x.spentOn) ?? []), x]);
  const monthTotal = (data ?? []).reduce((n, x) => n + x.amount, 0);

  return (
    <>
      <PageHeader title="খরচ" />

      <form id="new" onSubmit={add} className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-[#c7820c] bg-card p-3.5">
        <div className="grid grid-cols-2 gap-2.5">
          <Field label="কত টাকা">
            <input inputMode="numeric" placeholder="০" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} />
          </Field>
          <Field label="তারিখ">
            <input type="date" max={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
          </Field>
        </div>
        <div role="group" aria-label="খরচের ধরন" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)}
              className={`h-10 rounded-full border-[1.5px] px-3.5 text-sm font-semibold ${c === category ? "border-red bg-red text-cream" : "border-line"}`}>
              {c}
            </button>
          ))}
        </div>
        <Field label="নোট (ইচ্ছা হলে)">
          <input value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} />
        </Field>
        <ErrorNote message={formError} />
        <PrimaryButton type="submit" disabled={busy}>{busy ? "সেভ হচ্ছে…" : "খরচ যোগ করুন"}</PrimaryButton>
      </form>

      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-bold">এই মাসের খরচ</h2>
        <span className="text-lg font-bold">{taka(monthTotal)}</span>
      </div>

      <ErrorNote message={error} />
      {!data ? <Loading /> : data.length === 0 ? <p className="text-muted">এই মাসে কোনো খরচ লেখা হয়নি।</p> : (
        [...byDay.entries()].map(([day, list]) => (
          <section key={day} className="flex flex-col gap-1.5">
            <h3 className="text-sm font-semibold text-muted">{day === todayISO() ? "আজ" : bnDate(day)}</h3>
            <ul className="overflow-hidden rounded-2xl border-[1.5px] border-line bg-card">
              {list.map((x) => (
                <li key={x.id} className="flex items-center gap-3 border-b border-dashed border-line px-3.5 py-2.5 last:border-0">
                  <div className="flex min-w-0 flex-1 flex-col leading-snug">
                    <span className="font-semibold">{x.category}</span>
                    {x.note && <span className="truncate text-[13px] text-muted">{x.note}</span>}
                  </div>
                  <span className="font-bold">{taka(x.amount)}</span>
                  {confirming === x.id ? (
                    <button type="button" onClick={() => store.deleteExpense(x.id).then(reload)} className="h-9 rounded-lg bg-red px-3 text-sm font-bold text-cream">মুছুন</button>
                  ) : (
                    <button type="button" aria-label={`${x.category} খরচ মুছুন`} onClick={() => setConfirming(x.id)} className="size-9 rounded-lg text-xl text-muted">×</button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
