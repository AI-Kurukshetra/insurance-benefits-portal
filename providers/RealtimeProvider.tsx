"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "../lib/supabase/client";
import type { Notification } from "../lib/types";

interface RealtimeContextValue {
  latestNotification: Notification | null;
  connected: boolean;
}

const RealtimeContext = createContext<RealtimeContextValue>({ latestNotification: null, connected: false });

export function useRealtime() {
  return useContext(RealtimeContext);
}

export default function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const [latestNotification, setLatestNotification] = useState<Notification | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel("realtime:notifications")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        (payload) => {
          setLatestNotification(payload.new as Notification);
        }
      )
      .subscribe((status) => {
        setConnected(status === "SUBSCRIBED");
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const value = useMemo(() => ({ latestNotification, connected }), [latestNotification, connected]);

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}
