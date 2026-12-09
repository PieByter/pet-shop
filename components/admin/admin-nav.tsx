"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Coffee,
  HeartHandshake,
  Hotel,
  LayoutDashboard,
  Package,
  ReceiptText,
  Stethoscope,
  Ticket,
} from "lucide-react";

import { ADMIN_MODULES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const iconMap = {
  "layout-dashboard": LayoutDashboard,
  package: Package,
  receipt: ReceiptText,
  ticket: Ticket,
  stethoscope: Stethoscope,
  hotel: Hotel,
  "heart-handshake": HeartHandshake,
  coffee: Coffee,
} as const;

export function AdminNav({ modules }: { modules: string[] }) {
  const pathname = usePathname();
  const allowed = ADMIN_MODULES.filter((item) => modules.includes(item.key));

  return (
    <nav className="flex gap-1 overflow-x-auto pb-1 hide-scrollbar lg:flex-col lg:overflow-visible lg:pb-0">
      {allowed.map((item) => {
        const Icon = iconMap[item.icon as keyof typeof iconMap] ?? LayoutDashboard;
        const active =
          item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.key}
            href={item.href}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[0.8rem] font-semibold transition lg:shrink",
              active
                ? "bg-ink text-cream-soft"
                : "text-ink-soft hover:bg-ink/[0.04] hover:text-ink",
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
