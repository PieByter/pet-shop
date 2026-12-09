"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarHeart,
  Coffee,
  HeartHandshake,
  Hotel,
  LayoutDashboard,
  MapPin,
  PawPrint,
  ReceiptText,
  Scissors,
  UserRound,
  Bell,
} from "lucide-react";

import { cn } from "@/lib/utils";

const items = [
  { href: "/akun", label: "Ringkasan", icon: LayoutDashboard, exact: true },
  { href: "/akun/pesanan", label: "Pesanan", icon: ReceiptText },
  { href: "/akun/hewan", label: "Profil hewan", icon: PawPrint },
  { href: "/akun/alamat", label: "Alamat", icon: MapPin },
  { href: "/akun/hotel", label: "Pet hotel", icon: Hotel },
  { href: "/akun/layanan", label: "Grooming & klinik", icon: Scissors },
  { href: "/akun/adopsi", label: "Adopsi", icon: HeartHandshake },
  { href: "/akun/kafe", label: "Reservasi kafe", icon: Coffee },
  { href: "/akun/notifikasi", label: "Notifikasi", icon: Bell },
  { href: "/akun/profil", label: "Profil akun", icon: UserRound },
];

export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1.5 overflow-x-auto pb-1 hide-scrollbar lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0">
      {items.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[0.8rem] font-semibold transition lg:shrink",
              active
                ? "bg-moss text-cream-soft"
                : "text-ink-soft hover:bg-ink/[0.04] hover:text-ink",
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
      <Link
        href="/akun/hotel"
        className="hidden items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[0.8rem] font-semibold text-ink-soft lg:flex"
      >
        <CalendarHeart className="h-4 w-4" />
        Jadwal mendatang
      </Link>
    </nav>
  );
}
