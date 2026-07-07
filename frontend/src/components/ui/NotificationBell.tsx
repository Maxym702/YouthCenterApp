import { useEffect, useRef, useState } from 'react';
import { fetchNotifications, markNotificationRead } from '../../api/notifications.api';
import { AppNotification } from '../../types/api';

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  async function loadNotifications() {
    try {
      const response = await fetchNotifications(1, 10);
      setNotifications(response.data);
    } catch {
      setNotifications([]);
    }
  }

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;

  async function handleMarkRead(id: string) {
    await markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((notification) => (notification.id === id ? { ...notification, isRead: true } : notification)),
    );
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative rounded-full p-2 text-text-secondary hover:bg-card"
        aria-label="Сповіщення"
      >
        🔔
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-danger-bg text-[10px] text-danger-badge-fg">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-30 mt-2 w-80 rounded-xl border-[0.5px] border-border bg-card shadow-none">
          <div className="border-b-[0.5px] border-border px-4 py-2 text-sm font-medium text-text-secondary">
            Сповіщення
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && (
              <li className="px-4 py-6 text-center text-sm text-text-muted">Немає сповіщень</li>
            )}
            {notifications.map((notification) => (
              <li
                key={notification.id}
                className={`cursor-pointer border-b-[0.5px] border-border px-4 py-3 text-sm hover:bg-surface ${
                  notification.isRead ? 'text-text-secondary' : 'font-medium text-text-primary'
                }`}
                onClick={() => handleMarkRead(notification.id)}
              >
                <p>{notification.title}</p>
                <p className="mt-0.5 text-xs font-normal text-text-muted">{notification.message}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
