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
        "group fixed bottom-5 right-5 z-[60] grid h-12 w-12 place-items-center rounded-full border border-moss/20 bg-cream-soft/95 shadow-[0_14px_30px_-14px_rgba(24,35,27,0.55)] backdrop-blur transition-all duration-300 hover:border-moss/45 hover:bg-white active:scale-95 focus-visible:outline-moss md:bottom-8 md:right-8 print:hidden",
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <span aria-hidden="true" className="relative grid place-items-center">
        <span className="text-[1.5rem] leading-none transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110">
          🐱
        </span>
        <span className="absolute -right-2.5 -top-2.5 grid h-[1.15rem] w-[1.15rem] place-items-center rounded-full border border-cream-soft bg-gold text-ink shadow-sm">
          <ArrowUp className="h-2.5 w-2.5" strokeWidth={2.8} />
        </span>
      </span>
    </button>
  );
}
