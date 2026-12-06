"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PhoneIcon } from "@/components/icons";
import { ErrorNote, inputClass, Loading, PageHeader, Segmented } from "@/components/manage/ui";
import { useLoad } from "@/components/manage/useLoad";
import { parseAmount, taka, toBn } from "@/lib/bn";
import { bakiStatus, reminderSms, statusLabel, type BakiStatus } from "@/lib/manager/baki";
import { bnDate, dhakaDate, todayISO } from "@/lib/manager/dates";
import { getStore } from "@/lib/manager/store";
import type { SaleBalance } from "@/lib/manager/types";

type Filter = "all" | BakiStatus;

const tone: Record<BakiStatus, { bar: string; pill: string }> = {
  late: { bar: "border-l-red", pill: "bg-blush text-red-deep" },
  today: { bar: "border-l-marigold", pill: "bg-sand text-marigold-deep" },
  soon: { bar: "border-l-teal-ink", pill: "bg-mint text-teal-deep" },
};

export default function BakiPage() {
  return (
    <Suspense fallback={<Loading />}>
      <BakiLedger />
    </Suspense>
  );
}

function BakiLedger() {
  const store = getStore();
  const { data, error, reload } = useLoad(() => store.listOpenBaki());
  const f = useSearchParams().get("f");
  const [filter, setFilter] = useState<Filter>(f === "late" || f === "today" || f === "soon" ? f : "all");

  const today = todayISO();
  const rows = (data ?? []).filter((s) => filter === "all" || bakiStatus(s, today) === filter);
  const total = (data ?? []).reduce((n, s) => n + s.due, 0);
  const people = new Set((data ?? []).map((s) => s.customerPhone ?? s.id)).size;

  return (
    <>
      <PageHeader title="বাকির খাতা" />

      <div className="flex items-center justify-between rounded-2xl bg-[#2a1a14] px-4 py-3.5 text-[#fff6e5]">
        <div className="flex flex-col leading-tight">
          <span className="text-[13px] text-[#e8d9c4]">মোট পাওনা</span>
          <span className="text-[26px] font-bold">{taka(total)}</span>
        </div>
        <span className="text-right text-[13px] text-[#e8d9c4]">{toBn(people)} জন</span>
      </div>

      <Segmented
        label="ছাঁকনি"
        value={filter}
        onChange={setFilter}
        options={[{ id: "all", label: "সব" }, { id: "late", label: "মেয়াদ পার" }, { id: "today", label: "আজ" }, { id: "soon", label: "সামনে" }]}
      />

      <ErrorNote message={error} />
      {!data ? <Loading /> : rows.length === 0 ? (
        <p className="py-8 text-center text-muted">এই তালিকায় কেউ নেই।</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {rows.map((s) => <BakiRow key={s.id} sale={s} today={today} onChange={reload} />)}
        </ul>
      )}
    </>
  );
}

function BakiRow({ sale, today, onChange }: { sale: SaleBalance; today: string; onChange: () => void }) {
  const store = getStore();
  const status = bakiStatus(sale, today);
  const [paying, setPaying] = useState(false);
  const [amount, setAmount] = useState(String(sale.due));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const remindedToday = sale.lastRemindedAt ? dhakaDate(sale.lastRemindedAt) === today : false;

  async function run(fn: () => Promise<void>) {
    setBusy(true); setError(null);
    try { await fn(); onChange(); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <li className={`flex flex-col gap-2 rounded-2xl border-[1.5px] border-l-[6px] border-line bg-card p-3 ${tone[status].bar}`}>
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-snug">
          <div className="flex justify-between gap-2">
            <span className="font-bold">{sale.customerName || "নাম নেই"}</span>
            <span className="font-bold">{taka(sale.due)}</span>
          </div>
          <span className="truncate text-[13px] text-muted">{sale.items}</span>
          <span className="text-[13px] text-muted">
            {bnDate(dhakaDate(sale.soldAt))}-এ নেওয়া{sale.dueDate ? ` · কথা ছিল ${bnDate(sale.dueDate)}` : ""}
          </span>
          <span className={`mt-0.5 self-start rounded-full px-2.5 py-0.5 text-xs font-bold ${tone[status].pill}`}>{statusLabel(sale, today)}</span>
        </div>
      </div>

      {paying ? (
        <div className="flex items-center gap-2">
          <input aria-label="কত টাকা পেলেন" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} className={`${inputClass} h-11 flex-1`} />
          <button type="button" disabled={busy} onClick={() => {
            const n = Math.min(parseAmount(amount), sale.due);
            if (n <= 0) return setError("টাকার পরিমাণ লিখুন।");
            run(() => store.recordPayment(sale.id, n));
          }} className="h-11 rounded-xl bg-teal px-4 font-bold text-cream disabled:opacity-50">সেভ</button>
          <button type="button" onClick={() => setPaying(false)} className="h-11 px-2 text-sm text-muted">বাতিল</button>
        </div>
      ) : (
        <div className="flex gap-2">
          <button type="button" onClick={() => setPaying(true)} className="h-11 flex-1 rounded-xl bg-teal font-bold text-cream">টাকা পেলাম</button>
          {sale.customerPhone && (
            <>
              <button
                type="button"
                disabled={busy || remindedToday}
                onClick={() => run(() => store.queueSms(sale.customerPhone!, reminderSms(sale), "reminder", sale.id))}
                className="h-11 flex-1 rounded-xl border-[1.5px] border-teal-ink font-bold text-teal-ink disabled:border-line disabled:text-muted"
              >
                {remindedToday ? "আজ SMS গেছে ✓" : "মনে করিয়ে SMS"}
              </button>
              <a href={`tel:${sale.customerPhone}`} aria-label="ফোন করুন" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-mint text-teal-deep">
                <PhoneIcon size={18} />
              </a>
            </>
          )}
        </div>
      )}
      <ErrorNote message={error} />
    </li>
  );
}
