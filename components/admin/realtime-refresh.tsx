"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function RealtimeRefresh({
  tables,
  intervalSeconds = 30,
}: {
  tables: string[];
  intervalSeconds?: number;
}) {
  const router = useRouter();
  const tableKey = tables.join(",");

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    const tableList = tableKey.split(",").filter(Boolean);
    let channel: ReturnType<NonNullable<typeof supabase>["channel"]> | null = null;

    if (supabase) {
      channel = supabase.channel(`admin-realtime-${tableKey}`);
      for (const table of tableList) {
        channel.on(
          "postgres_changes",
          { event: "*", schema: "public", table },
          () => router.refresh(),
        );
      }
      channel.subscribe();
    }

    const interval = window.setInterval(() => router.refresh(), intervalSeconds * 1000);

    return () => {
      window.clearInterval(interval);
      if (supabase && channel) void supabase.removeChannel(channel);
    };
  }, [router, tableKey, intervalSeconds]);

  return (
    <span className="inline-flex items-center gap-1.5 text-[0.62rem] font-medium text-ink-soft/55">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-moss" />
      Live
    </span>
  );
}
