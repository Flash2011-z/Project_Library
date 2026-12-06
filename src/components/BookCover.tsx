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
    <div className={`${colors[book.color]} ${sizes[size]} ${pad[size]} shrink-0`}>
      <div className="flex h-full flex-col justify-between rounded-[inherit] border-[1.5px] border-dashed border-cream/70 p-2">
        {size !== "sm" && (
          <>
            <span className="text-[11px] font-semibold text-[#ffd68c]">{book.publisher || levelLabel(book.level)}</span>
            <span className="text-[15px] font-bold leading-tight text-cream">{book.title}</span>
          </>
        )}
      </div>
    </div>
  );
}
