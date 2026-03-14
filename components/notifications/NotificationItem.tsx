import { Bell } from "lucide-react";
import type { Notification } from "../../lib/types";
import { timeAgo } from "../../lib/utils";

interface NotificationItemProps {
  notification: Notification;
  onRead?: (id: string) => void;
}

export default function NotificationItem({ notification, onRead }: NotificationItemProps) {
  return (
    <div className={`rounded-2xl border p-5 ${notification.is_read ? "border-slate-200 bg-white" : "border-sky-200 bg-sky-50"}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Bell className="h-4 w-4" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900">{notification.title}</h3>
        </div>
        <span className="text-xs text-slate-400">{timeAgo(notification.created_at)}</span>
      </div>
      <p className="mt-2 text-sm text-slate-600">{notification.message}</p>
      {!notification.is_read && onRead && (
        <button onClick={() => onRead(notification.id)} className="mt-3 text-xs text-sky-600">
          Mark as read
        </button>
      )}
    </div>
  );
}
