import type { Notification } from "../../lib/types";
import NotificationItem from "./NotificationItem";

interface NotificationsListProps {
  notifications: Notification[];
  onRead?: (id: string) => void;
}

export default function NotificationsList({ notifications, onRead }: NotificationsListProps) {
  return (
    <div className="space-y-3">
      {notifications.map((note) => (
        <NotificationItem key={note.id} notification={note} onRead={onRead} />
      ))}
    </div>
  );
}
