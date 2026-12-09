import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "Lihat semua",
  className,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  align?: "left" | "center";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:flex-col md:items-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
        <h2 className="text-3xl leading-[1.1] text-ink md:text-[2.65rem]">{title}</h2>
        {description ? (
          <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{description}</p>
        ) : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-moss hover:text-moss-dark"
        >
          {linkLabel}
          <span className="grid h-7 w-7 place-items-center rounded-full bg-moss/8 transition group-hover:bg-moss group-hover:text-cream-soft">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      ) : null}
    </div>
  );
}
