"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function AutoRefresh({ seconds = 20 }: { seconds?: number }) {
  const router = useRouter();

  useEffect(() => {
    const timer = window.setInterval(() => {
      router.refresh();
    }, seconds * 1000);
    return () => window.clearInterval(timer);
  }, [router, seconds]);

  return (
    <span className="inline-flex items-center gap-1.5 text-[0.62rem] font-medium text-ink-soft/55">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-moss" />
      Diperbarui otomatis
    </span>
  );
}
