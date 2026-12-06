import { levelLabel, type Book } from "@/lib/catalog";

const colors: Record<Book["color"], string> = {
  teal: "bg-teal",
  red: "bg-red",
  marigold: "bg-[#c7820c]",
  plum: "bg-plum",
  ink: "bg-[#2a1a14]",
};

type Size = "sm" | "md" | "lg";
const sizes: Record<Size, string> = {
  sm: "w-13 h-[70px] rounded-md",
  md: "w-full aspect-[3/4] rounded-xl",
  lg: "w-32 h-44 rounded-xl ring-2 ring-cream/40 shadow-[0_14px_26px_rgba(42,26,20,0.35)]",
};
const pad: Record<Size, string> = { sm: "p-1", md: "p-1.5", lg: "p-2" };

/** The product photo, or a drawn cover with a kantha-stitch border when there is none. */
export function BookCover({ book, size = "md" }: { book: Book; size?: Size }) {
  if (book.image) {
    return (
      <div className={`${sizes[size]} shrink-0 overflow-hidden bg-wash`}>
        {/* Static export: no image optimiser, photos are already compressed on upload. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={book.image} alt={book.title} loading="lazy" decoding="async" className="size-full object-cover" />
      </div>
    );
  }
  return (
    <div className={`${colors[book.color]} ${sizes[size]} relative shrink-0 overflow-hidden`}>
      {/* Spine shadow and a soft sheen, so the cover reads as a real book. */}
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[9%] bg-black/22 shadow-[1px_0_0_rgba(255,246,229,0.18)]" />
      <span aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-white/14 via-transparent to-black/18" />
      <div className={`relative flex h-full flex-col ${pad[size]} pl-[13%]`}>
        <div className="flex h-full flex-col rounded-[inherit] border-[1.5px] border-dashed border-cream/60 p-2">
          {size !== "sm" && (
            <>
              <span className="self-start rounded-full bg-cream/16 px-2 py-0.5 text-[11px] font-semibold text-[#ffe3b3]">{book.classLabel || levelLabel(book.level)}</span>
              <Motif />
              <span className={`${size === "lg" ? "text-[15px]" : "text-[17px]"} font-bold leading-tight text-cream`}>{book.title}</span>
              {book.subject && <span className="mt-0.5 text-[11px] text-cream/75">{book.subject}</span>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** A small kantha-style diamond row, centred in the empty part of the cover. */
function Motif() {
  return (
    <span aria-hidden="true" className="my-auto flex items-center justify-center gap-1.5 py-2 text-[#ffd68c]/70">
      <span className="h-px w-5 border-t-[1.5px] border-dashed border-current" />
      <svg width="14" height="14" viewBox="0 0 14 14"><path d="M7 1l6 6-6 6-6-6z" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="7" cy="7" r="1.6" fill="currentColor" /></svg>
      <span className="h-px w-5 border-t-[1.5px] border-dashed border-current" />
    </span>
  );
}
