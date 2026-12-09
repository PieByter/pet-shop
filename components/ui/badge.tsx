import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type BadgeTone = "gold" | "sage" | "sky" | "coral" | "neutral" | "moss" | "outline";

const tones: Record<BadgeTone, string> = {
  gold: "bg-gold-light text-[#7a5a0a] border-gold/40",
  sage: "bg-sage text-moss-dark border-moss/15",
  sky: "bg-sky text-[#285463] border-[#b9d7e0]",
  coral: "bg-coral-light text-coral-dark border-coral/20",
  neutral: "bg-ink/5 text-ink-soft border-ink/10",
  moss: "bg-moss text-cream-soft border-moss",
  outline: "bg-transparent text-ink-soft border-ink/15",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold leading-none tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
