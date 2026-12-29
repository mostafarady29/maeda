import Link from "next/link";

/** مائدة — the SaaS product logo */
export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-800 text-white shadow-lg shadow-brand-900/25">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
          <path d="M6 3v7a2 2 0 0 0 2 2v9M6 3v5M10 3v5M3.5 3v7a2.5 2.5 0 0 0 5 0" />
          <path d="M17 21V3c2.5 1.5 4 4.5 4 8 0 2.5-1.5 4-4 4.5" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className={`block font-display text-xl font-extrabold ${light ? "text-white" : "text-ink"}`}>مائدة</span>
        <span className={`block text-[10px] font-semibold tracking-[0.25em] ${light ? "text-white/60" : "text-muted"}`}>MAEDA</span>
      </span>
    </Link>
  );
}

/** زيتون — the demo restaurant brand used across customer & kitchen screens */
export function ZaytoonLogo({
  href = "/menu?table=5",
  light = false,
  compact = false,
}: {
  href?: string;
  light?: boolean;
  compact?: boolean;
}) {
  const inner = (
    <span className="flex items-center gap-2.5">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-olive-500 to-olive-800 text-white shadow-lg shadow-olive-900/20 ring-2 ring-sand-100">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
          <path d="M4 19c5-1 11-5 14-14" />
          <path d="M8 14c-2.2-.2-3.8-1.4-4.5-3.5 2.3-.2 4 .7 5 2.4" />
          <path d="M11.5 10.5C11.3 8.3 12.3 6.5 14.3 5.6c.4 2.1-.3 3.9-2 5.1" />
          <ellipse cx="15.5" cy="12.2" rx="2.4" ry="3" transform="rotate(35 15.5 12.2)" fill="currentColor" stroke="none" />
          <ellipse cx="19.5" cy="7.5" rx="2" ry="2.6" transform="rotate(35 19.5 7.5)" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className={`block font-display text-xl font-extrabold ${light ? "text-white" : "text-ink"}`}>زيتون</span>
        {!compact && (
          <span className={`block text-[10px] font-semibold tracking-[0.2em] ${light ? "text-white/55" : "text-muted"}`}>
            مطبخ شامي • ZAYTOON
          </span>
        )}
      </span>
    </span>
  );
  if (!href) return inner;
  return (
    <Link href={href} className="inline-flex">
      {inner}
    </Link>
  );
}
