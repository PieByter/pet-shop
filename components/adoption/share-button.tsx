"use client";

import { Share2 } from "lucide-react";

export function ShareButton({ title, text }: { title: string; text: string }) {
  return (
    <button
      type="button"
      onClick={async () => {
        const url = window.location.href;
        if (navigator.share) {
          try {
            await navigator.share({ title, text, url });
            return;
          } catch {
            // Fall through to clipboard.
          }
        }
        await navigator.clipboard?.writeText(url);
      }}
      className="inline-flex h-10 items-center gap-2 rounded-full border border-sand-dark bg-white px-4 text-[0.78rem] font-semibold text-ink-soft transition hover:border-moss/30 hover:text-moss"
    >
      <Share2 className="h-3.5 w-3.5" /> Bagikan
    </button>
  );
}
