import Link from "next/link";
import { shop } from "@/config/shop";
import { BackIcon, SearchIcon } from "./icons";
import { ListButton } from "./ListButton";

const roundBtn =
  "flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-teal-ink text-teal-ink transition-colors hover:bg-mint";

export function SiteHeader({ backHref, title }: { backHref?: string; title?: string }) {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center gap-3 px-5 pt-4 pb-2">
      {backHref && (
        <Link href={backHref} aria-label="ফিরে যান" className={roundBtn}>
          <BackIcon />
        </Link>
      )}
      {title ? (
        <h1 className="flex-1 font-display text-[28px] leading-tight text-red-ink">{title}</h1>
      ) : (
        <Link href="/" className="flex-1 font-display text-[30px] leading-none text-red-ink">
          {shop.name}
        </Link>
      )}
      <Link href="/books/" aria-label="বই খুঁজুন" className={roundBtn}>
        <SearchIcon />
      </Link>
      <ListButton />
    </header>
  );
}
