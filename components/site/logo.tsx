import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)}>
      <span className="relative grid h-10 w-10 place-items-center rounded-[0.9rem] bg-moss text-cream-soft shadow-[0_8px_18px_-10px_rgba(37,92,67,0.8)] transition group-hover:rotate-[-4deg] group-hover:bg-moss-dark">
        <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
          <ellipse cx="10" cy="9.5" rx="3.1" ry="4" transform="rotate(-24 10 9.5)" fill="currentColor" opacity="0.95" />
          <ellipse cx="16" cy="7.3" rx="3.1" ry="4.2" fill="currentColor" opacity="0.95" />
          <ellipse cx="22" cy="9.5" rx="3.1" ry="4" transform="rotate(24 22 9.5)" fill="currentColor" opacity="0.95" />
          <path
            d="M16 14.2c4.6 0 8.2 3.5 8.2 7.4 0 3-2.4 4.7-5.1 3.9-1.1-.3-2-.8-3.1-.8s-2 .5-3.1.8c-2.7.8-5.1-.9-5.1-3.9 0-3.9 3.6-7.4 8.2-7.4Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.45rem] font-semibold tracking-[-0.04em]",
            tone === "light" ? "text-cream-soft" : "text-ink",
          )}
        >
          pawnesia
        </span>
        <span
          className={cn(
            "mt-0.5 text-[0.56rem] font-semibold uppercase tracking-[0.24em]",
            tone === "light" ? "text-cream-soft/60" : "text-ink-soft/60",
          )}
        >
          pet shop · hotel · adopsi
        </span>
      </span>
    </Link>
  );
}
