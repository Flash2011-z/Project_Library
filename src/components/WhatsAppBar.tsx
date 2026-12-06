"use client";

import Link from "next/link";
import { taka, toBn } from "@/lib/bn";
import { listTotals, useList } from "@/lib/list";
import { ArrowIcon, ChatIcon } from "./icons";

/**
 * The main call to action, fixed at the bottom on phones and floating on larger screens.
 * Once something is in the list it becomes the list bar instead.
 */
export function WhatsAppBar({ href, label }: { href: string; label: string }) {
  const { count, total } = listTotals(useList());

  return (
    <>
      <div aria-hidden="true" className="h-28 md:h-0" />
      <div className="fixed inset-x-0 bottom-0 z-20 bg-linear-to-t from-paper via-paper/95 to-paper/0 px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] md:inset-x-auto md:right-8 md:bottom-8 md:bg-none md:p-0">
        {count > 0 ? (
          <Link href="/list/" className="rise flex h-15 items-center gap-3 rounded-2xl bg-[#2a1a14] pr-2 pl-5 text-[#fbf4e6] shadow-[0_12px_30px_rgba(42,26,20,0.3)] ring-1 ring-white/10 md:w-96">
            <span className="flex flex-1 flex-col leading-tight">
              <span className="text-[13px] opacity-80">আমার তালিকা · {toBn(count)}টি</span>
              <span className="text-lg font-bold">{total > 0 ? taka(total) : "দাম জানতে পাঠান"}</span>
            </span>
            <span className="flex h-11 items-center gap-2 rounded-xl bg-marigold px-4 text-[15px] font-bold text-[#2a1a14]">
              WhatsApp-এ পাঠান <ArrowIcon size={18} />
            </span>
          </Link>
        ) : (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-teal px-7 text-[17px] font-bold text-cream shadow-[0_0_0_4px_var(--paper),0_0_0_6px_var(--marigold)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <ChatIcon />
            {label}
          </a>
        )}
      </div>
    </>
  );
}
