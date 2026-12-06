import { ChatIcon } from "./icons";

/** The main call to action: fixed at the bottom on phones, a floating pill on larger screens. */
export function WhatsAppBar({ href, label }: { href: string; label: string }) {
  return (
    <>
      <div aria-hidden="true" className="h-28 md:h-0" />
      <div className="fixed inset-x-0 bottom-0 z-20 bg-linear-to-t from-paper via-paper/95 to-paper/0 px-5 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:inset-x-auto md:right-8 md:bottom-8 md:bg-none md:p-0">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-teal px-7 text-[17px] font-bold text-cream shadow-[0_0_0_4px_var(--paper),0_0_0_6px_var(--marigold)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <ChatIcon />
          {label}
        </a>
      </div>
    </>
  );
}
