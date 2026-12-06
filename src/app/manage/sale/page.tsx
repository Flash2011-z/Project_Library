"use client";

import { useMemo, useState } from "react";
import { ErrorNote, Field, inputClass, PageHeader, PrimaryButton, Segmented } from "@/components/manage/ui";
import { useLoad } from "@/components/manage/useLoad";
import { parseAmount, taka, toBn } from "@/lib/bn";
import { normalizePhone, receiptSms } from "@/lib/manager/baki";
import { addDays, todayISO } from "@/lib/manager/dates";
import { getStore } from "@/lib/manager/store";
import type { SaleItemInput } from "@/lib/manager/types";

type Line = SaleItemInput & { key: number };
let nextKey = 1;

const reminders = [
  { id: "0", label: "সেদিনই" },
  { id: "3", label: "৩ দিন পর" },
  { id: "7", label: "৭ দিন পর" },
] as const;

export default function NewSalePage() {
  const store = getStore();
  const { data: books } = useLoad(() => store.listBooks());

  const [lines, setLines] = useState<Line[]>([]);
  const [pick, setPick] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [mode, setMode] = useState<"cash" | "baki">("cash");
  const [paidNowText, setPaidNowText] = useState("");
  const [dueDate, setDueDate] = useState(addDays(todayISO(), 7));
  const [remind, setRemind] = useState<"0" | "3" | "7">("3");
  const [sendSms, setSendSms] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const total = lines.reduce((n, l) => n + l.qty * l.unitPrice, 0);
  const paidNow = mode === "cash" ? total : Math.min(parseAmount(paidNowText), total);
  const due = total - paidNow;
  const validPhone = normalizePhone(phone);
  const sms = useMemo(() => receiptSms(name, total, due, due > 0 ? dueDate : null), [name, total, due, dueDate]);

  const suggestions = useMemo(() => {
    const q = pick.trim();
    if (!q || !books) return [];
    return books.filter((b) => `${b.title} ${b.classLabel} ${b.subject}`.includes(q)).slice(0, 5);
  }, [pick, books]);

  function addLine(item: Omit<SaleItemInput, "qty">) {
    setLines((ls) => [...ls, { ...item, qty: 1, key: nextKey++ }]);
    setPick("");
  }
  function update(key: number, patch: Partial<Line>) {
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  }

  async function save() {
    setError(null);
    if (lines.length === 0) return setError("অন্তত একটি বই যোগ করুন।");
    if (lines.some((l) => !l.name.trim())) return setError("প্রতিটি লাইনে বইয়ের নাম লিখুন।");
    if (due > 0 && !name.trim()) return setError("বাকিতে দিলে ক্রেতার নাম লিখুন।");
    if (due > 0 && !validPhone) return setError("বাকিতে দিলে সঠিক মোবাইল নম্বর লিখুন, যাতে মনে করিয়ে SMS পাঠানো যায়।");
    if (phone.trim() && !validPhone) return setError("মোবাইল নম্বরটি ঠিক নেই। ১১ সংখ্যার নম্বর লিখুন।");
    setBusy(true);
    try {
      await store.recordSale({
        customerName: name.trim(),
        customerPhone: validPhone ?? "",
        items: lines.map(({ bookId, name: n, qty, unitPrice }) => ({ bookId, name: n.trim(), qty, unitPrice })),
        paidNow,
        dueDate: due > 0 ? dueDate : null,
        remindAfterDays: Number(remind),
        smsBody: validPhone && sendSms ? sms : null,
      });
      setDone(due > 0 ? `${taka(total)} বিক্রি সেভ হয়েছে, বাকি ${taka(due)}।` : `${taka(total)} বিক্রি সেভ হয়েছে।`);
      setLines([]); setName(""); setPhone(""); setMode("cash"); setPaidNowText("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <>
        <PageHeader title="নতুন বিক্রি" />
        <div className="rise flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-teal bg-card p-8 text-center">
          <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-full bg-teal text-3xl text-cream">✓</span>
          <p className="text-lg font-bold">{done}</p>
          <PrimaryButton type="button" onClick={() => setDone(null)}>আরেকটি বিক্রি</PrimaryButton>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="নতুন বিক্রি" />

      <section aria-label="বইয়ের তালিকা" className="flex flex-col gap-2 rounded-2xl border-[1.5px] border-line bg-card p-3">
        {lines.map((l) => (
          <div key={l.key} className="flex flex-col gap-2 border-b border-dashed border-line pb-2">
            <div className="flex items-center gap-2">
              <input aria-label="বইয়ের নাম" value={l.name} onChange={(e) => update(l.key, { name: e.target.value })} className={`${inputClass} h-11 flex-1`} />
              <button type="button" aria-label="সরিয়ে দিন" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))} className="size-11 shrink-0 rounded-full text-xl text-muted">×</button>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-xl bg-wash">
                <button type="button" aria-label="কমান" onClick={() => update(l.key, { qty: Math.max(1, l.qty - 1) })} className="size-11 text-xl font-bold">−</button>
                <span className="w-8 text-center font-bold" aria-label="সংখ্যা">{toBn(l.qty)}</span>
                <button type="button" aria-label="বাড়ান" onClick={() => update(l.key, { qty: l.qty + 1 })} className="size-11 text-xl font-bold">+</button>
              </div>
              <span className="text-muted">×</span>
              <input
                aria-label="দাম (প্রতিটি)"
                inputMode="numeric"
                placeholder="দাম"
                value={l.unitPrice ? toBn(l.unitPrice) : ""}
                onChange={(e) => update(l.key, { unitPrice: parseAmount(e.target.value) })}
                className={`${inputClass} h-11 w-24`}
              />
              <span className="ml-auto font-bold">{taka(l.qty * l.unitPrice)}</span>
            </div>
          </div>
        ))}

        <div className="relative">
          <input
            aria-label="বই যোগ করুন"
            placeholder="+ বইয়ের নাম লিখে যোগ করুন"
            value={pick}
            onChange={(e) => setPick(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && pick.trim()) { e.preventDefault(); addLine({ bookId: null, name: pick.trim(), unitPrice: 0 }); }
            }}
            className={`${inputClass} border-dashed border-teal`}
          />
          {pick.trim() && (
            <ul className="mt-1.5 flex flex-col overflow-hidden rounded-xl border-[1.5px] border-line">
              {suggestions.map((b) => (
                <li key={b.id}>
                  <button type="button" onClick={() => addLine({ bookId: b.id, name: `${b.title} (${b.classLabel})`, unitPrice: b.price ?? 0 })}
                    className="flex w-full items-center justify-between gap-2 bg-card px-3 py-2.5 text-left hover:bg-wash">
                    <span>{b.title} <span className="text-sm text-muted">· {b.classLabel}</span></span>
                    {b.price ? <span className="text-sm font-semibold">{taka(b.price)}</span> : null}
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => addLine({ bookId: null, name: pick.trim(), unitPrice: 0 })} className="w-full bg-wash px-3 py-2.5 text-left font-semibold text-teal">
                  “{pick.trim()}” যোগ করুন
                </button>
              </li>
            </ul>
          )}
        </div>

        <div className="flex items-baseline justify-between border-t-[1.5px] border-ink pt-2">
          <span className="font-bold">মোট</span>
          <span className="text-2xl font-bold">{taka(total)}</span>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2.5">
        <Field label="ক্রেতার মোবাইল">
          <input inputMode="tel" autoComplete="off" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
        </Field>
        <Field label="নাম">
          <input autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </Field>
      </div>

      <Segmented label="পরিশোধ" value={mode} onChange={setMode} options={[{ id: "cash", label: "নগদ" }, { id: "baki", label: "বাকি" }]} />

      {mode === "baki" && (
        <section className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-red bg-card p-3.5">
          <div className="grid grid-cols-2 gap-2.5">
            <Field label="এখন কত দিলেন">
              <input inputMode="numeric" placeholder="০" value={paidNowText} onChange={(e) => setPaidNowText(e.target.value)} className={inputClass} />
            </Field>
            <Field label="কবে বাকি দেবেন">
              <input type="date" min={todayISO()} value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <p className="text-[15px]">বাকি থাকছে <strong className="text-red">{taka(due)}</strong></p>
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-muted">তারিখ পার হলে কবে মনে করিয়ে SMS যাবে</span>
            <Segmented label="মনে করানোর সময়" value={remind} onChange={setRemind} options={[...reminders]} />
          </div>
        </section>
      )}

      {validPhone && total > 0 && (
        <section className="flex flex-col gap-1.5">
          <label className="flex items-center gap-2.5 text-[15px] font-semibold">
            <input type="checkbox" checked={sendSms} onChange={(e) => setSendSms(e.target.checked)} className="size-5 accent-[var(--teal)]" />
            ক্রেতাকে SMS পাঠান
          </label>
          {sendSms && <p className="rounded-2xl bg-mint px-4 py-2.5 text-sm leading-relaxed text-teal-deep">{sms}</p>}
        </section>
      )}

      <ErrorNote message={error} />
      <PrimaryButton type="button" disabled={busy} onClick={save}>
        {busy ? "সেভ হচ্ছে…" : validPhone && sendSms ? "সেভ করুন ও SMS পাঠান" : "সেভ করুন"}
      </PrimaryButton>
    </>
  );
}
