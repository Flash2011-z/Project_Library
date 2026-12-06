"use client";

import { useMemo, useState } from "react";
import { ErrorNote, Field, inputClass, PageHeader, PrimaryButton, Segmented } from "@/components/manage/ui";
import { parseAmount, taka } from "@/lib/bn";
import { normalizePhone, receiptSms, smsParts } from "@/lib/manager/baki";
import { addDays, todayISO } from "@/lib/manager/dates";
import { getStore } from "@/lib/manager/store";

const reminders = [
  { id: "0", label: "সেদিনই" },
  { id: "3", label: "৩ দিন পর" },
  { id: "7", label: "৭ দিন পর" },
] as const;

export default function NewSalePage() {
  const store = getStore();
  const [amountText, setAmountText] = useState("");
  const [details, setDetails] = useState("");
  const [showDetails, setShowDetails] = useState(false);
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

  const total = parseAmount(amountText);
  const paidNow = mode === "cash" ? total : Math.min(parseAmount(paidNowText), total);
  const due = total - paidNow;
  const validPhone = normalizePhone(phone);
  const sms = useMemo(() => receiptSms(name, total, due, due > 0 ? dueDate : null), [name, total, due, dueDate]);

  async function save() {
    setError(null);
    if (total <= 0) return setError("মোট দাম লিখুন।");
    if (due > 0 && !name.trim()) return setError("বাকিতে দিলে ক্রেতার নাম লিখুন।");
    if (due > 0 && !validPhone) return setError("বাকিতে দিলে সঠিক মোবাইল নম্বর লিখুন, যাতে মনে করিয়ে SMS পাঠানো যায়।");
    if (phone.trim() && !validPhone) return setError("মোবাইল নম্বরটি ঠিক নেই। ১১ সংখ্যার নম্বর লিখুন।");
    setBusy(true);
    try {
      await store.recordSale({
        customerName: name.trim(),
        customerPhone: validPhone ?? "",
        // The cash memo is just a total; what was bought is an optional note.
        items: [{ bookId: null, name: details.trim() || "বই", qty: 1, unitPrice: total }],
        paidNow,
        dueDate: due > 0 ? dueDate : null,
        remindAfterDays: Number(remind),
        smsBody: validPhone && sendSms ? sms : null,
      });
      setDone(due > 0 ? `${taka(total)} বিক্রি সেভ হয়েছে, বাকি ${taka(due)}।` : `${taka(total)} বিক্রি সেভ হয়েছে।`);
      setAmountText(""); setDetails(""); setShowDetails(false); setName(""); setPhone(""); setMode("cash"); setPaidNowText("");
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
        <div className="rise flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-teal-ink bg-card p-8 text-center">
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

      <div className="grid grid-cols-2 gap-2.5">
        <Field label="ক্রেতার নাম">
          <input autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </Field>
        <Field label="মোবাইল নম্বর">
          <input inputMode="tel" autoComplete="off" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
        </Field>
      </div>

      <label className="flex flex-col gap-1 rounded-2xl border-[1.5px] border-line bg-card p-3.5 text-[13px] font-semibold text-muted">
        মোট দাম
        <div className="flex items-center gap-2">
          <span className="text-3xl font-bold text-ink">৳</span>
          <input
            inputMode="numeric"
            placeholder="০"
            value={amountText}
            onChange={(e) => setAmountText(e.target.value)}
            className="h-14 w-full bg-transparent text-4xl font-bold text-ink outline-none placeholder:text-muted/40"
          />
        </div>
      </label>

      {showDetails ? (
        <Field label="কী কী নিলেন (ইচ্ছা হলে)">
          <input placeholder="যেমন: ৮ম শ্রেণির বই সেট" value={details} onChange={(e) => setDetails(e.target.value)} className={inputClass} autoFocus />
        </Field>
      ) : (
        <button type="button" onClick={() => setShowDetails(true)} className="self-start text-[15px] font-semibold text-teal-ink">
          + কী কী নিলেন লিখুন (ইচ্ছা হলে)
        </button>
      )}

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
          <p className="text-[15px]">বাকি থাকছে <strong className="text-red-ink">{taka(due)}</strong></p>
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
            ক্রেতাকে SMS পাঠান <span className="font-normal text-muted">({smsParts(sms) === 1 ? "১টি SMS" : `${smsParts(sms)}টি SMS`})</span>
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
