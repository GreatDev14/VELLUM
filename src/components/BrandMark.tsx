import Link from "next/link";

interface BrandMarkProps {
  className?: string;
  href?: string;
}

export default function BrandMark({
  className = "",
  href = "/",
}: BrandMarkProps) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2.5 focus-gold rounded-full pr-2 ${className}`}
      aria-label="Vellum"
    >
      <span className="relative flex h-7 w-7 items-center justify-center rounded-full border border-gold/50 bg-noir-soft/80 shadow-[0_0_16px_-2px_rgba(201,169,110,0.45)] transition-transform duration-300 group-hover:scale-105">
        <span className="h-2.5 w-2.5 rounded-full bg-gold shadow-[0_0_10px_rgba(201,169,110,0.9)]" />
      </span>
      <span className="font-editorial text-xl font-semibold tracking-[0.2em] uppercase text-ivory">
        Vellum
      </span>
    </Link>
  );
}
