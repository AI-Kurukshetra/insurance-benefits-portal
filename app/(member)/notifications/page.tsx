"use client";

import { useMemo } from "react";
import EmptyState from "../../../components/shared/EmptyState";
import NotificationsList from "../../../components/notifications/NotificationsList";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "../../../hooks/useNotifications";
import { useRealtime } from "../../../providers/RealtimeProvider";

export default function NotificationsPage() {
  const { data, isLoading, error, refetch } = useNotifications();
  const { mutateAsync: markAllRead, isPending: markingAll } = useMarkAllNotificationsRead();
  const { mutateAsync: markRead } = useMarkNotificationRead();
  const { latestNotification, connected } = useRealtime();

  const notifications = data?.data ?? [];
  const unreadCount = useMemo(() => notifications.filter((note) => !note.is_read).length, [notifications]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Notifications</h1>
          <p className="mt-1 text-sm text-slate-500">
            {connected ? "Live updates connected" : "Realtime connection offline"}
          </p>
        </div>
        <button
          className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 disabled:opacity-50"
          disabled={markingAll || unreadCount === 0}
          onClick={() => markAllRead()}
        >
          Mark all read
        </button>
      </div>

      {latestNotification && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-700">
          New: {latestNotification.title}
        </div>
      )}

      {isLoading && <p className="text-sm text-slate-500">Loading notifications</p>}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Unable to load notifications. <button onClick={() => refetch()} className="underline">Retry</button>
        </div>
      )}

      {!isLoading && !error && notifications.length === 0 && (
        <EmptyState title="No notifications" description="You're all caught up." />
      )}

      {!isLoading && !error && notifications.length > 0 && (
        <NotificationsList notifications={notifications} onRead={(id) => markRead(id)} />
      )}
    </div>
  );
}
