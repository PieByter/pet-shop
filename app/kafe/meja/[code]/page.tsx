import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, QrCode, Sparkles } from "lucide-react";

import { TableOrderForm } from "@/components/cafe/table-order-form";
import { Badge } from "@/components/ui/badge";
import { demoCafeTables } from "@/lib/demo-data";
import { getMenuItems } from "@/lib/data/public";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Pesan dari meja" };
export const dynamic = "force-dynamic";

async function getTable(code: string) {
  if (!isSupabaseConfigured()) {
    return demoCafeTables.find((table) => table.code.toLowerCase() === code.toLowerCase()) ?? null;
  }
  const supabase = createSupabaseAdminClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("cafe_tables")
    .select("id, code, name, seats")
    .eq("code", code.toUpperCase())
    .maybeSingle();
  return data;
}

export default async function CafeTablePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const [table, { items }] = await Promise.all([getTable(code), getMenuItems()]);
  if (!table) notFound();
  const menu = items.filter((item) => item.is_active);

  return (
    <section className="container-page py-8 md:py-12">
      <Link href="/kafe" className="inline-flex items-center gap-2 text-[0.78rem] font-semibold text-ink-soft hover:text-moss">
        <ArrowLeft className="h-4 w-4" /> Kembali ke pet cafe
      </Link>

      <div className="mt-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2">
            <p className="eyebrow">Pesan dari meja</p>
            <Badge tone="sky">
              <QrCode className="h-3 w-3" /> {table.code}
            </Badge>
          </div>
          <h1 className="mt-2 text-3xl md:text-4xl">Selamat datang, {table.name}</h1>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">
            Pilih menu, kirim pesanan, lalu duduk santai. Dapur melihat pesananmu langsung.
          </p>
        </div>
        <div className="rounded-2xl border border-sand-dark/45 bg-gold-light/60 px-4 py-3">
          <p className="flex items-center gap-1.5 text-[0.7rem] font-semibold text-ink">
            <Sparkles className="h-3.5 w-3.5 text-gold" /> Tanpa akun, tanpa antre
          </p>
          <p className="mt-0.5 text-[0.62rem] text-ink-soft/65">Pembayaran di kasir setelah selesai.</p>
        </div>
      </div>

      <div className="mt-7">
        <TableOrderForm menu={menu} tableCode={table.code} tableName={table.name} />
      </div>
    </section>
  );
}
