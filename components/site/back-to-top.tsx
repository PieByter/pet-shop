"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";

import { cn } from "@/lib/utils";

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setVisible(window.scrollY > 480);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goToTop = () => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={goToTop}
      aria-label="Kembali ke bagian atas halaman"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      title="Kembali ke atas"
      className={cn(
        "group fixed bottom-5 right-5 z-[60] inline-flex h-11 items-center gap-2 rounded-full border border-cream-soft/20 bg-ink px-4 text-cream-soft shadow-[0_16px_35px_-18px_rgba(24,35,27,0.8)] transition-all duration-300 hover:bg-moss-dark focus-visible:outline-cream-soft md:bottom-8 md:right-8 print:hidden",
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
      <span className="text-[0.72rem] font-semibold">Ke atas</span>
    </button>
  );
}
