import Link from "next/link";
import { BackIcon } from "@/components/icons";

export function PageHeader({ title, back = "/manage/", action }: { title: string; back?: string | null; action?: React.ReactNode }) {
  return (
    <header className="flex min-h-12 items-center gap-2.5">
      {back && (
        <Link href={back} aria-label="ফিরে যান" className="flex size-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-line bg-card">
          <BackIcon />
        </Link>
      )}
      <h1 className="flex-1 font-display text-[28px] leading-tight text-red-ink">{title}</h1>
      {action}
    </header>
  );
}

export const inputClass =
  "h-12 w-full rounded-xl border-[1.5px] border-line bg-card px-3 text-base text-ink outline-none transition-colors placeholder:text-muted/55 focus:border-teal-ink";

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-1 text-[13px] font-semibold text-muted">
      {label}
      {children}
      {hint && <span className="text-xs font-normal">{hint}</span>}
    </label>
  );
}

export function Segmented<T extends string>({
  value, options, onChange, label,
}: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="grid gap-1.5 rounded-2xl bg-wash p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={`h-11 rounded-xl text-[15px] font-bold transition-colors ${on ? "bg-card text-red-ink shadow-sm" : "text-muted"}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function PrimaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-teal text-[17px] font-bold text-cream transition-opacity disabled:opacity-50 ${props.className ?? ""}`}
    />
  );
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return <p role="alert" className="rounded-xl bg-blush px-4 py-3 text-sm font-semibold text-red-deep">{message}</p>;
}

export function Loading() {
  return <p className="py-10 text-center text-muted">লোড হচ্ছে…</p>;
}
