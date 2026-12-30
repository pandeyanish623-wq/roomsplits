import { useCallback, useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";
import Button from "../ui/Button";
import { EmptyState } from "./StateFeedback";
import { getFriendlyErrorMessage } from "../../utils/security";

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await api.get("/notifications/my");
      setNotifications(res.data?.data?.notifications || []);
      setUnreadCount(res.data?.data?.unreadCount || 0);
    } catch {
      // ignore silently if unauthenticated
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      loadNotifications();
    } catch (err) {
      toast.error(
        getFriendlyErrorMessage(err, "Could not mark notification as read.")
      );
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      loadNotifications();
    } catch (err) {
      toast.error(
        getFriendlyErrorMessage(
          err,
          "Could not mark all notifications as read."
        )
      );
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#590907]">
          <Bell className="h-5 w-5" />
          Notifications
          {unreadCount > 0 && (
            <span className="rounded-full bg-[#590907] px-2 py-0.5 text-[11px] font-semibold text-white">
              {unreadCount} new
            </span>
          )}
        </h2>

        {unreadCount > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={markAllRead}
            className="min-h-[44px] sm:min-h-0 text-xs font-semibold text-[#590907]"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState title="No notifications yet" />
      ) : (
        <div className="space-y-2">
          {notifications.slice(0, 10).map((n) => (
            <div
              key={n._id}
              className={`flex flex-col justify-between gap-2 rounded-xl border p-4 sm:flex-row sm:items-center ${
                n.isRead
                  ? "border-[#E8D2B5]/60 bg-white"
                  : "border-[#590907]/30 bg-[#E8D2B5]/30"
              }`}
            >
              <div>
                <p className="text-xs font-bold text-[#2B1D1B]">{n.title}</p>
                <p className="mt-0.5 text-xs text-[#5C4D4B]">{n.message}</p>
              </div>
              {!n.isRead && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => markRead(n._id)}
                  className="min-h-[44px] sm:min-h-0 shrink-0 border-[#E8D2B5] text-[11px] text-[#590907]"
                >
                  Mark read
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
