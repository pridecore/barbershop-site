export default function Marquee({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`} aria-hidden>
      <div className="marquee">
        {[0, 1].map((i) => (
          <span key={i} className="flex items-center font-display text-[13px] font-semibold uppercase tracking-[.28em] md:text-sm">
            {items.map((t) => <span key={t} className="flex items-center">{t}<i className="mx-7 text-[10px] not-italic text-lime md:mx-10">✦</i></span>)}
          </span>
        ))}
      </div>
    </div>
  );
}
