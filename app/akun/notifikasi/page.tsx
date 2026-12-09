import type { Metadata } from "next";
import Link from "next/link";
import { Bell, Check, CheckCheck, ExternalLink } from "lucide-react";

import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { getUserNotifications } from "@/lib/data/account";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Notifikasi" };
export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const { user } = await requireUser("/akun/notifikasi");
  const notifications = await getUserNotifications(user.id, 50);
  const unread = notifications.filter((item) => !item.is_read).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Notifikasi</p>
          <h1 className="text-3xl">Kabar terbaru</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Pembayaran, reservasi, adopsi, dan pengingat dalam satu tempat.
          </p>
        </div>
        {unread > 0 ? (
          <form action={markAllNotificationsReadAction}>
            <Button type="submit" variant="secondary" size="sm">
              <CheckCheck className="h-4 w-4" /> Tandai semua dibaca
            </Button>
          </form>
        ) : null}
      </div>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-16 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-sand/50">
            <Bell className="h-8 w-8 text-moss/50" />
          </span>
          <h2 className="mt-4 text-2xl">Belum ada notifikasi</h2>
          <p className="mt-2 max-w-sm text-sm text-ink-soft">
            Update pesanan, reservasi, dan pengingat akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((item) => (
            <article
              key={item.id}
              className={`flex flex-col gap-3 rounded-[1.5rem] border p-4 sm:flex-row sm:items-start ${
                item.is_read
                  ? "border-sand-dark/40 bg-cream-soft/70"
                  : "border-moss/25 bg-sage/25"
              }`}
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                  item.is_read ? "bg-sand/50 text-ink-soft/60" : "bg-moss text-cream-soft"
                }`}
              >
                <Bell className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[0.85rem] font-semibold text-ink">{item.title}</h2>
                  {!item.is_read ? <span className="h-1.5 w-1.5 rounded-full bg-coral" /> : null}
                </div>
                {item.body ? (
                  <p className="mt-1 text-[0.75rem] leading-relaxed text-ink-soft">{item.body}</p>
                ) : null}
                <p className="mt-1 text-[0.62rem] text-ink-soft/50">{formatDateTime(item.created_at)}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                {item.link ? (
                  <Link
                    href={item.link}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-sand-dark bg-white px-3 text-[0.66rem] font-semibold text-ink-soft hover:border-moss/30 hover:text-moss"
                  >
                    Buka <ExternalLink className="h-3 w-3" />
                  </Link>
                ) : null}
                {!item.is_read ? (
                  <form action={markNotificationReadAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <button
                      type="submit"
                      className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[0.64rem] font-semibold text-ink-soft/60 hover:bg-white hover:text-moss"
                    >
                      <Check className="h-3 w-3" /> Tandai dibaca
                    </button>
                  </form>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
