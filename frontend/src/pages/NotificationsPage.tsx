import { useEffect, useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Spinner';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/ToastProvider';
import { useRole } from '../hooks/useRole';
import { SendNotificationForm } from '../components/notifications/SendNotificationForm';
import {
  deleteNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications.api';
import { AppNotification } from '../types/api';

const typeLabels: Record<string, string> = {
  registration: 'Реєстрація',
  reminder: 'Нагадування',
  membership: 'Членство',
  general: 'Загальне',
};

export function NotificationsPage() {
  const { hasRole } = useRole();
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);

  async function load() {
    setIsLoading(true);
    try {
      const response = await fetchNotifications(1, 50);
      setNotifications(response.data);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleMarkRead(id: string) {
    await markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((notification) => (notification.id === id ? { ...notification, isRead: true } : notification)),
    );
  }

  async function handleMarkAllRead() {
    await markAllNotificationsRead();
    setNotifications((prev) => prev.map((notification) => ({ ...notification, isRead: true })));
  }

  async function handleDelete(id: string) {
    await deleteNotification(id);
    setNotifications((prev) => prev.filter((notification) => notification.id !== id));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-medium text-text-primary">Сповіщення</h1>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleMarkAllRead}>
            Позначити всі прочитаними
          </Button>
          {hasRole('admin', 'coordinator') && (
            <Button onClick={() => setIsSendModalOpen(true)}>Масова розсилка</Button>
          )}
        </div>
      </div>

      <Card>
        {isLoading ? (
          <Spinner />
        ) : notifications.length === 0 ? (
          <EmptyState title="Немає сповіщень" description="Тут з'являтимуться нові сповіщення" />
        ) : (
          <ul className="divide-y-[0.5px] divide-border">
            {notifications.map((notification) => (
              <li
                key={notification.id}
                className={`flex items-start justify-between gap-4 py-3 ${
                  notification.isRead ? '' : 'bg-surface'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-text-primary">{notification.title}</p>
                    <Badge tone="blue">{typeLabels[notification.type]}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-text-secondary">{notification.message}</p>
                  <p className="mt-1 text-xs text-text-muted">
                    {new Date(notification.sentAt).toLocaleString('uk-UA')}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {!notification.isRead && (
                    <Button variant="ghost" onClick={() => handleMarkRead(notification.id)}>
                      Прочитано
                    </Button>
                  )}
                  <Button variant="ghost" onClick={() => handleDelete(notification.id)}>
                    Видалити
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal isOpen={isSendModalOpen} onClose={() => setIsSendModalOpen(false)} title="Масова розсилка" size="lg">
        <SendNotificationForm
          onSent={(count) => {
            showToast('success', `Надіслано ${count} користувачам`);
            setIsSendModalOpen(false);
          }}
        />
      </Modal>
    </div>
  );
}
