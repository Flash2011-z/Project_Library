import { shop } from "@/config/shop";
import { ClockIcon, PhoneIcon, PinIcon } from "./icons";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-12 w-full max-w-5xl px-5">
      <div className="rounded-3xl border-2 border-dashed border-line p-6">
        <h2 className="font-display text-2xl text-red-ink">দোকানে আসুন</h2>
        <ul className="mt-4 grid gap-3 text-[15px] sm:grid-cols-3">
          <li className="flex items-start gap-3">
            <PinIcon className="mt-0.5 shrink-0 text-teal-ink" />
            <a href={shop.mapUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
              {shop.address}
            </a>
          </li>
          <li className="flex items-start gap-3">
            <ClockIcon className="mt-0.5 shrink-0 text-teal-ink" />
            <span>{shop.hours}</span>
          </li>
          <li className="flex items-start gap-3">
            <PhoneIcon className="mt-0.5 shrink-0 text-teal-ink" />
            <a href={`tel:+${shop.whatsapp}`} className="underline-offset-4 hover:underline">
              {shop.phoneDisplay}
            </a>
          </li>
        </ul>
      </div>
      <p className="py-6 text-center text-sm text-muted">
        © {shop.name} · {shop.nameEn}
      </p>
    </footer>
  );
}
