const pattern = ["bg-red", "bg-marigold", "bg-teal", "bg-marigold"];

/** The striped band at the top of the page, inspired by rickshaw-art borders. */
export function StitchBand({ thin = false }: { thin?: boolean }) {
  return (
    <div aria-hidden="true" className={`flex ${thin ? "h-1.5" : "h-3"}`}>
      {Array.from({ length: 16 }, (_, i) => (
        <div key={i} className={`flex-1 ${pattern[i % pattern.length]}`} />
      ))}
    </div>
  );
}
