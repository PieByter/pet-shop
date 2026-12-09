import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { PrintButton } from "@/components/admin/print-button";
import { requireAdminAccess } from "@/lib/auth";
import { getAdminOrder } from "@/lib/data/admin";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrderLabelPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminAccess("orders");
  const { id } = await params;
  const { order } = await getAdminOrder(id);
  if (!order) notFound();
  const address = (order.address_snapshot ?? {}) as Record<string, string>;

  return (
    <div className="space-y-4">
      <div className="no-print flex items-center justify-between">
        <Link href={`/admin/pesanan/${order.id}`} className="inline-flex items-center gap-2 text-[0.75rem] font-semibold text-ink-soft hover:text-moss">
          <ArrowLeft className="h-4 w-4" /> Kembali ke pesanan
        </Link>
        <PrintButton />
      </div>

      <div className="mx-auto max-w-xl rounded-[1.5rem] border-2 border-ink bg-white p-8 text-ink print:rounded-none print:border print:p-6">
        <div className="flex items-start justify-between border-b-2 border-ink pb-4">
          <div>
            <p className="font-display text-2xl font-bold">pawnesia</p>
            <p className="text-[0.6rem] uppercase tracking-[0.2em] text-ink-soft">Pet Shop · Hotel · Adopsi</p>
          </div>
          <div className="text-right text-[0.65rem]">
            <p className="font-bold">LABEL PENGIRIMAN</p>
            <p>{formatDate(order.created_at)}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-4">
          <div>
            <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-ink-soft">Penerima</p>
            <p className="mt-1 text-lg font-bold">{address.recipient_name ?? "—"}</p>
            <p className="text-sm">{address.phone ?? ""}</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed">
              {address.address_line ?? "Alamat tidak tersedia"}
              <br />
              {address.city ?? ""}{address.province ? `, ${address.province}` : ""} {address.postal_code ?? ""}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl bg-sand/30 p-3 text-[0.7rem]">
            <div>
              <p className="text-[0.55rem] uppercase text-ink-soft">No. pesanan</p>
              <p className="font-mono font-bold">{order.order_number}</p>
            </div>
            <div>
              <p className="text-[0.55rem] uppercase text-ink-soft">Kurir</p>
              <p className="font-bold">{order.courier ?? "—"}</p>
            </div>
            <div>
              <p className="text-[0.55rem] uppercase text-ink-soft">Resi</p>
              <p className="font-mono font-bold">{order.tracking_number ?? "________________"}</p>
            </div>
            <div>
              <p className="text-[0.55rem] uppercase text-ink-soft">Jumlah item</p>
              <p className="font-bold">{order.items?.reduce((sum, item) => sum + item.quantity, 0) ?? "—"}</p>
            </div>
          </div>

          <div className="border-t border-dashed border-ink/30 pt-3 text-[0.65rem]">
            <p className="font-bold">Pengirim:</p>
            <p>Pawnesia · Jl. Melati Raya No. 18, Kebayoran Baru, Jakarta Selatan</p>
            <p>+62 812-3456-7890 · halo@pawnesia.id</p>
          </div>

          <div className="flex items-center justify-between border-t-2 border-ink pt-3">
            <p className="text-[0.55rem] uppercase tracking-[0.14em] text-ink-soft">Terima kasih sudah belanja 🐾</p>
            <div className="h-10 w-28 border border-ink/20 text-center text-[0.5rem] leading-[2.5rem]">QR / Barcode</div>
          </div>
        </div>
      </div>
    </div>
  );
}
