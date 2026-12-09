import Image from "next/image";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const palettes = [
  "from-[#e8f0e2] via-[#f6f1e2] to-[#f4dacb]",
  "from-[#f7e6d7] via-[#fbf3e6] to-[#e2ece0]",
  "from-[#e3edf0] via-[#f5f1e7] to-[#f0dfca]",
  "from-[#f6e3e1] via-[#fcf4ea] to-[#e9eddb]",
  "from-[#e9e3f1] via-[#f7f1e8] to-[#f3ddcf]",
  "from-[#e5efe9] via-[#f9f2e2] to-[#f3cdb9]",
];

function hash(value: string): number {
  return [...value].reduce((total, char) => total + char.charCodeAt(0), 0);
}

export function PetVisual({
  name,
  emoji,
  imageUrl,
  className,
  imageClassName,
  emojiClassName,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw",
  priority,
  children,
}: {
  name: string;
  emoji: string;
  imageUrl?: string | null;
  className?: string;
  imageClassName?: string;
  emojiClassName?: string;
  sizes?: string;
  priority?: boolean;
  children?: ReactNode;
}) {
  const palette = palettes[hash(name) % palettes.length];

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-[1.6rem] bg-gradient-to-br",
        palette,
        className,
      )}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={name}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("object-cover", imageClassName)}
        />
      ) : (
        <>
          <span className="absolute -right-7 -top-8 h-28 w-28 rounded-full bg-white/45" />
          <span className="absolute -bottom-10 -left-5 h-32 w-32 rounded-full bg-white/30" />
          <span className="absolute left-6 top-6 h-2.5 w-2.5 rounded-full bg-white/70" />
          <span className="relative grid h-full w-full place-items-center">
            <span
              className={cn(
                "select-none text-[4.5rem] drop-shadow-[0_12px_18px_rgba(24,35,27,0.12)] transition-transform duration-500 group-hover:scale-110 md:text-[5.2rem]",
                emojiClassName,
              )}
              role="img"
              aria-label={name}
            >
              {emoji}
            </span>
          </span>
        </>
      )}
      {children}
    </div>
  );
}
