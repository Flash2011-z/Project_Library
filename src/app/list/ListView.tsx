"use client";

import Link from "next/link";
import { ChatIcon } from "@/components/icons";
import { whatsappLink } from "@/config/shop";
import { taka, toBn } from "@/lib/bn";
import { list, listTotals, useList, type ListItem } from "@/lib/list";

function message(items: ListItem[], total: number, unpriced: boolean): string {
  const lines = items.map((i) => `• ${i.title}${i.detail ? ` (${i.detail})` : ""}${i.qty > 1 ? ` ×${toBn(i.qty)}` : ""}`);
  const sum = total > 0 ? `\nআনুমানিক ${taka(total)}${unpriced ? " (কয়েকটির দাম জানা নেই)" : ""}` : "";
  return `আসসালামু আলাইকুম। এগুলো লাগবে:\n${lines.join("\n")}${sum}\nআছে কিনা জানাবেন?`;
}

export function ListView() {
  const items = useList();
  const { count, total, unpriced } = listTotals(items);

  if (items.length === 0) {
    return (
      <div className="rise mt-6 flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-line p-8 text-center">
        <p className="text-lg font-bold">তালিকা এখনো খালি</p>
        <p className="text-sm text-muted">যে গাইডগুলো লাগবে, “+ তালিকায় নিন” চেপে যোগ করুন। তারপর এক বারে দোকানে পাঠান।</p>
        <Link href="/books/" className="mt-1 rounded-xl bg-teal px-5 py-3 font-bold text-cream">গাইড খুঁজুন</Link>
      </div>
    );
  }

  const text = message(items, total, unpriced);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">যা যা লাগবে বেছে নিন, তারপর এক ট্যাপে দোকানে পাঠান। আমরা সব রেডি করে রাখব। অনলাইনে কোনো টাকা দিতে হবে না।</p>

      <ul className="flex flex-col gap-2">
        {items.map((i) => (
          <li key={i.id} className="flex items-center gap-3 rounded-2xl border border-line bg-card p-2.5">
            <div className="flex min-w-0 flex-1 flex-col leading-snug">
              <span className="font-bold">{i.title}</span>
              <span className="text-[13px] text-muted">
                {i.detail}
                {i.detail && " · "}
                {i.price ? taka(i.price) : "দাম জানতে হবে"}
              </span>
            </div>
            <div className="flex items-center rounded-xl bg-wash">
              <button type="button" aria-label={`${i.title} একটি কমান`} onClick={() => list.setQty(i.id, i.qty - 1)} className="h-11 w-10 text-lg font-bold">−</button>
              <span className="w-6 text-center font-bold">{toBn(i.qty)}</span>
              <button type="button" aria-label={`${i.title} একটি বাড়ান`} onClick={() => list.setQty(i.id, i.qty + 1)} className="h-11 w-10 text-lg font-bold">+</button>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex items-baseline justify-between border-t-[1.5px] border-ink pt-2">
        <span className="font-bold">{toBn(count)}টি, আনুমানিক</span>
        <span className="text-2xl font-bold">{taka(total)}</span>
      </div>

      <section aria-labelledby="preview">
        <h2 id="preview" className="mb-1.5 text-sm font-semibold text-muted">WhatsApp-এ এই বার্তা যাবে</h2>
        <p className="ml-auto max-w-sm rounded-2xl rounded-br-sm bg-mint px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line text-teal-deep">{text}</p>
      </section>

      <a
        href={whatsappLink(text)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-teal text-[17px] font-bold text-cream shadow-[0_0_0_4px_var(--paper),0_0_0_6px_var(--marigold)]"
      >
        <ChatIcon /> তালিকা WhatsApp-এ পাঠান
      </a>
      <button type="button" onClick={() => list.clear()} className="self-center py-2 text-sm text-muted underline underline-offset-4">
        তালিকা খালি করুন
      </button>
    </div>
  );
}
