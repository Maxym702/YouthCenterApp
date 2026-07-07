import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { useRole } from '../hooks/useRole';
import { fetchMembers } from '../api/members.api';
import { fetchEvents } from '../api/events.api';
import { fetchMembersReport } from '../api/reports.api';
import { fetchNotifications } from '../api/notifications.api';
import { EventItem, AppNotification } from '../types/api';

interface DashboardStats {
  activeMembers: number | null;
  eventsThisMonth: number | null;
  expiringSoon: number | null;
}

function startOfMonthIso(): string {
  const date = new Date();
  date.setDate(1);
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
}

function endOfMonthIso(): string {
  const date = new Date();
  date.setMonth(date.getMonth() + 1, 0);
  date.setHours(23, 59, 59, 999);
  return date.toISOString();
}

export function DashboardPage() {
  const { hasRole } = useRole();
  const [stats, setStats] = useState<DashboardStats>({
    activeMembers: null,
    eventsThisMonth: null,
    expiringSoon: null,
  });
  const [upcomingEvents, setUpcomingEvents] = useState<EventItem[]>([]);
  const [recentNotifications, setRecentNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const [eventsThisMonthRes, upcomingRes, notificationsRes] = await Promise.all([
          fetchEvents({ page: 1, limit: 1, from: startOfMonthIso(), to: endOfMonthIso() }),
          fetchEvents({ page: 1, limit: 5, from: new Date().toISOString() }),
          fetchNotifications(1, 5),
        ]);

        setUpcomingEvents(upcomingRes.data);
        setRecentNotifications(notificationsRes.data);

        let activeMembers: number | null = null;
        let expiringSoon: number | null = null;

        if (hasRole('admin', 'coordinator')) {
          const membersRes = await fetchMembers({ page: 1, limit: 1, status: 'active' });
          activeMembers = membersRes.meta?.total ?? 0;
        }

        if (hasRole('admin')) {
          const report = await fetchMembersReport();
          expiringSoon = report.expiringSoon.length;
        }

        setStats({
          activeMembers,
          eventsThisMonth: eventsThisMonthRes.meta?.total ?? 0,
          expiringSoon,
        });
      } finally {
        setIsLoading(false);
      }
    }

    load();
  }, [hasRole]);

  if (isLoading) {
    return <Spinner size="lg" />;
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-medium text-text-primary">Панель керування</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {stats.activeMembers !== null && (
          <Card>
            <p className="text-sm text-text-secondary">Активні члени</p>
            <p className="mt-1 text-3xl font-medium text-text-primary">{stats.activeMembers}</p>
          </Card>
        )}
        <Card>
          <p className="text-sm text-text-secondary">Заходи цього місяця</p>
          <p className="mt-1 text-3xl font-medium text-text-primary">{stats.eventsThisMonth}</p>
        </Card>
        {stats.expiringSoon !== null && (
          <Card>
            <p className="text-sm text-text-secondary">Членство закінчується (30 дн.)</p>
            <p className="mt-1 text-3xl font-medium text-text-primary">{stats.expiringSoon}</p>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Найближчі заходи">
          {upcomingEvents.length === 0 ? (
            <p className="text-sm text-text-secondary">Немає запланованих заходів</p>
          ) : (
            <ul className="flex flex-col divide-y-[0.5px] divide-border">
              {upcomingEvents.map((event) => (
                <li key={event.id} className="flex items-center justify-between py-2">
                  <Link to={`/events/${event.id}`} className="text-sm font-medium text-accent hover:underline">
                    {event.title}
                  </Link>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-text-muted">
                      {new Date(event.startDate).toLocaleDateString('uk-UA')}
                    </span>
                    <Badge status={event.status}>{event.status}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Остання активність">
          {recentNotifications.length === 0 ? (
            <p className="text-sm text-text-secondary">Немає активності</p>
          ) : (
            <ul className="flex flex-col divide-y-[0.5px] divide-border">
              {recentNotifications.map((notification) => (
                <li key={notification.id} className="py-2">
                  <p className="text-sm font-medium text-text-primary">{notification.title}</p>
                  <p className="text-xs text-text-muted">{notification.message}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
