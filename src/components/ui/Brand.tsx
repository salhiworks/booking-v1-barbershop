import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  size = 36,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center rounded-full border border-bronze-400/40 bg-gradient-to-br from-ink-700 to-ink-900",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <svg
        width={size * 0.55}
        height={size * 0.55}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-bronze-300"
      >
        <circle cx="6" cy="17" r="3" />
        <circle cx="18" cy="17" r="3" />
        <line x1="8.12" y1="14.88" x2="20" y2="3" strokeLinecap="round" />
        <line x1="4" y1="3" x2="15.88" y2="14.88" strokeLinecap="round" />
        <line x1="9" y1="17" x2="15" y2="17" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Wordmark({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const [first, ...rest] = name.split(" ");
  return (
    <span
      className={cn(
        "font-display text-[1.05rem] tracking-[0.18em] uppercase text-cream-50",
        className,
      )}
    >
      {first}
      {rest.length > 0 && (
        <span className="text-bronze-300"> {rest.join(" ")}</span>
      )}
    </span>
  );
}
