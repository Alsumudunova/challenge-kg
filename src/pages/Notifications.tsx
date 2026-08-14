import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notification.service";
import type { AppNotification, NotificationType } from "../types";
import PageLoading from "../components/ui/PageLoading";
import EmptyState from "../components/ui/EmptyState";
import ErrorState from "../components/ui/ErrorState";
import "./Notifications.css";

const TYPE_ICON: Record<NotificationType, string> = {
  reminder: "⏰",
  invite: "✉️",
  achievement: "🏆",
  social: "💬",
};

export default function Notifications() {
  const { appUser } = useAuth();
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const [error, setError] = useState(false);

  async function load() {
    if (!appUser) return;
    setError(false);
    try {
      const list = await listNotifications(appUser.id);
      setItems(list);
    } catch (err) {
      console.error("Notifications load failed:", err);
      setError(true);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appUser?.id]);

  async function handleMarkAll() {
    if (!appUser) return;
    await markAllNotificationsRead(appUser.id);
    load();
  }

  async function handleOpen(n: AppNotification) {
    if (!n.read) {
      await markNotificationRead(n.id);
      load();
    }
  }

  const unreadCount = items?.filter((n) => !n.read).length ?? 0;

  return (
    <div className="container section">
      <div className="flex-between">
        <h1 className="section-title" style={{ marginBottom: 0 }}>
          Билдирүүлөр
        </h1>
        {unreadCount > 0 && (
          <button className="btn btn-outline btn-sm" onClick={handleMarkAll}>
            Баарын окулду деп белгилөө
          </button>
        )}
      </div>

      {error && <ErrorState onRetry={load} />}
      {!error && items === null && <PageLoading />}
      {items && items.length === 0 && (
        <EmptyState icon="🔔" title="Билдирүү жок" description="Жаңы билдирүүлөр бул жерде көрүнөт." />
      )}
      {items && items.length > 0 && (
        <ul className="notification-list">
          {items.map((n) => (
            <li
              key={n.id}
              className={`card notification-item${n.read ? "" : " unread"}`}
              onClick={() => handleOpen(n)}
            >
              <span className="notification-icon">{TYPE_ICON[n.type] ?? "🔔"}</span>
              <div className="notification-body">
                <strong>{n.title}</strong>
                <p>{n.message}</p>
              </div>
              {!n.read && <span className="notification-dot" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
