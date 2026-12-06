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
  sm: "w-13 h-[70px] p-1 rounded-md",
  md: "w-full aspect-[3/4] p-1.5 rounded-xl",
  lg: "w-32 h-44 p-2 rounded-xl ring-2 ring-cream/40 shadow-[0_14px_26px_rgba(42,26,20,0.35)]",
};

/** A drawn book cover with a kantha-stitch border, used until real cover photos exist. */
export function BookCover({ book, size = "md" }: { book: Book; size?: Size }) {
  return (
    <div className={`${colors[book.color]} ${sizes[size]} shrink-0`}>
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
