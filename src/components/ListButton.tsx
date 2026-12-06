"use client";

import Link from "next/link";
import { listTotals, useList } from "@/lib/list";
import { toBn } from "@/lib/bn";
import { ListIcon } from "./icons";

/** Header button to "আমার তালিকা", with a count badge. */
export function ListButton() {
  const { count } = listTotals(useList());
  return (
    <Link href="/list/" aria-label={`আমার তালিকা, ${toBn(count)}টি`} className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-teal text-cream">
      <ListIcon />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-paper bg-marigold px-1 text-xs font-bold text-ink">
          {toBn(count)}
        </span>
      )}
    </Link>
  );
}
