"use client";

import Link from "next/link";
import { useLoad } from "@/components/manage/useLoad";
import { ErrorNote, Loading } from "@/components/manage/ui";
import { PhoneIcon } from "@/components/icons";
import { taka, toBn } from "@/lib/bn";
import { bakiStatus } from "@/lib/manager/baki";
import { bnLongToday } from "@/lib/manager/dates";
import { getStore } from "@/lib/manager/store";

export default function Overview() {
  const store = getStore();
  const { data, error, reload } = useLoad(async () => {
    const [summary, baki, sms] = await Promise.all([store.summary(), store.listOpenBaki(), store.smsStatus()]);
    return { summary, sms, dueToday: baki.filter((s) => bakiStatus(s) !== "soon").slice(0, 4) };
  });

  return (
    <>
      <header className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-[28px] leading-tight text-red-ink">দোকানের হিসাব</h1>
          <p className="text-sm text-muted">{bnLongToday()}</p>
        </div>
        <button type="button" onClick={() => store.signOut().then(() => location.reload())} className="h-11 rounded-full border-[1.5px] border-line px-4 text-sm font-semibold text-muted">
          লগ আউট
        </button>
      </header>

      <ErrorNote message={error} />
      {!data ? (
        <Loading />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rise flex flex-col gap-1 rounded-2xl bg-teal p-4 text-cream">
              <span className="text-sm">আজকের বিক্রি</span>
              <span className="text-[26px] font-bold leading-tight">{taka(data.summary.todaySales)}</span>
              <span className="text-xs text-[#cdebe6]">{toBn(data.summary.todaySaleCount)}টি বিক্রি</span>
            </div>
            <Link href="/manage/expenses/" className="rise rise-2 flex flex-col gap-1 rounded-2xl border-[1.5px] border-line bg-card p-4">
              <span className="text-sm text-muted">আজকের খরচ</span>
              <span className="text-[26px] font-bold leading-tight">{taka(data.summary.todayExpenses)}</span>
              <span className="text-xs text-muted">এই মাসে {taka(data.summary.monthExpenses)}</span>
            </Link>
            <Link href="/manage/baki/" className="rise rise-3 flex flex-col gap-1 rounded-2xl border-[1.5px] border-line bg-card p-4">
              <span className="text-sm text-muted">মোট বাকি পাওনা</span>
              <span className="text-[26px] font-bold leading-tight">{taka(data.summary.totalDue)}</span>
              <span className="text-xs text-muted">{toBn(data.summary.debtorCount)} জনের কাছে</span>
            </Link>
            <Link href="/manage/baki/?f=late" className="rise rise-4 flex flex-col gap-1 rounded-2xl bg-red p-4 text-cream">
              <span className="text-sm">মেয়াদ পার হয়েছে</span>
              <span className="text-[26px] font-bold leading-tight">{toBn(data.summary.overdueCount)} জন</span>
              <span className="text-xs text-[#ffd9d4]">দেখুন →</span>
            </Link>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-line bg-card px-4 py-3">
            <div className="flex justify-between text-[15px]">
              <span className="text-muted">এই মাসের বিক্রি</span>
              <span className="font-bold">{taka(data.summary.monthSales)}</span>
            </div>
            <div className="mt-1 flex justify-between text-[15px]">
              <span className="text-muted">বিক্রি থেকে খরচ বাদে</span>
              <span className="font-bold text-teal-ink">{taka(data.summary.monthSales - data.summary.monthExpenses)}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              { href: "/manage/sale/", label: "নতুন বিক্রি", sym: "+", c: "bg-mint text-teal-ink" },
              { href: "/manage/expenses/#new", label: "খরচ লিখুন", sym: "−", c: "bg-sand text-marigold-deep" },
              { href: "/manage/baki/", label: "বাকির খাতা", sym: "৳", c: "bg-blush text-red-ink" },
            ].map((a) => (
              <Link key={a.href} href={a.href} className="flex h-24 flex-col items-center justify-center gap-1.5 rounded-2xl border-[1.5px] border-line bg-card text-sm font-bold transition-transform active:scale-[0.98]">
                <span aria-hidden="true" className={`flex size-10 items-center justify-center rounded-full text-2xl font-bold ${a.c}`}>{a.sym}</span>
                {a.label}
              </Link>
            ))}
          </div>

          <section aria-label="SMS" className="flex items-center gap-3 rounded-2xl border-[1.5px] border-line bg-card px-4 py-3 text-sm">
            <span className="flex-1">
              <strong>SMS</strong>
              {store.mode === "demo"
                ? ` · ডেমোতে কোনো SMS যায় না (${toBn(data.sms.pending)}টি তৈরি হয়েছে)`
                : ` · ৩০ দিনে ${toBn(data.sms.sent30d)}টি গেছে${data.sms.pending ? ` · ${toBn(data.sms.pending)}টি যাচ্ছে` : ""}`}
              {data.sms.failed > 0 && <span className="font-bold text-red-deep"> · {toBn(data.sms.failed)}টি যায়নি</span>}
            </span>
            {data.sms.failed > 0 && (
              <button type="button" onClick={() => store.retryFailedSms().then(reload)} className="h-10 rounded-xl bg-teal px-3 font-bold text-cream">আবার পাঠান</button>
            )}
          </section>

          <section aria-labelledby="due-today" className="flex flex-col gap-2">
            <h2 id="due-today" className="text-lg font-bold">আজ বা আগে টাকা দেওয়ার কথা</h2>
            {data.dueToday.length === 0 && <p className="text-sm text-muted">কেউ নেই।</p>}
            {data.dueToday.map((s) => (
              <div key={s.id} className="flex items-center gap-2.5 rounded-2xl border-[1.5px] border-line bg-card py-2 pr-2 pl-3.5">
                <div className="flex min-w-0 flex-1 flex-col leading-snug">
                  <span className="font-semibold">{s.customerName || "নাম নেই"}</span>
                  <span className="truncate text-[13px] text-muted">{s.items}</span>
                </div>
                <span className="font-bold">{taka(s.due)}</span>
                {s.customerPhone && (
                  <a href={`tel:${s.customerPhone}`} aria-label={`${s.customerName ?? ""} কে ফোন করুন`} className="flex size-11 items-center justify-center rounded-full bg-mint text-teal-deep">
                    <PhoneIcon size={18} />
                  </a>
                )}
              </div>
            ))}
          </section>
        </>
      )}
    </>
  );
}
