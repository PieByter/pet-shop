"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-cream-soft"
    >
      <Printer className="h-4 w-4" /> Cetak label
    </button>
  );
}
