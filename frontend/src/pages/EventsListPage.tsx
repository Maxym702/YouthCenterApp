import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Table, TableColumn } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { usePagination } from '../hooks/usePagination';
import { useRole } from '../hooks/useRole';
import { fetchEvents } from '../api/events.api';
import { EventItem, EventStatus } from '../types/api';

const statusOptions = [
  { value: '', label: 'Усі статуси' },
  { value: 'draft', label: 'Чернетка' },
  { value: 'published', label: 'Опубліковано' },
  { value: 'registration_open', label: 'Реєстрація відкрита' },
  { value: 'registration_closed', label: 'Реєстрація закрита' },
  { value: 'completed', label: 'Завершено' },
  { value: 'cancelled', label: 'Скасовано' },
];

export function EventsListPage() {
  const navigate = useNavigate();
  const { hasRole } = useRole();
  const { page, limit, setPage, setTotalPages, totalPages } = usePagination(20);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    fetchEvents({ page, limit, search: search || undefined, status: (status || undefined) as EventStatus | undefined })
      .then((response) => {
        setEvents(response.data);
        setTotalPages(response.meta?.totalPages ?? 1);
      })
      .finally(() => setIsLoading(false));
  }, [page, limit, search, status, setTotalPages]);

  const columns: TableColumn<EventItem>[] = [
    {
      key: 'title',
      header: 'Назва',
      render: (event) => (
        <Link to={`/events/${event.id}`} className="font-medium text-accent hover:underline">
          {event.title}
        </Link>
      ),
      sortAccessor: (event) => event.title,
    },
    {
      key: 'startDate',
      header: 'Дата',
      render: (event) => new Date(event.startDate).toLocaleString('uk-UA'),
      sortAccessor: (event) => event.startDate,
    },
    { key: 'location', header: 'Місце', render: (event) => event.location ?? '—' },
    {
      key: 'participants',
      header: 'Учасники',
      render: (event) => `${event._count?.registrations ?? 0} / ${event.maxParticipants}`,
    },
    {
      key: 'status',
      header: 'Статус',
      render: (event) => <Badge status={event.status}>{event.status}</Badge>,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-medium text-text-primary">Заходи</h1>
        {hasRole('admin', 'coordinator') && (
          <Button onClick={() => navigate('/events/new')}>+ Створити захід</Button>
        )}
      </div>

      <Card>
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            placeholder="Пошук за назвою"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
          />
          <Select
            value={status}
            onChange={(value) => {
              setPage(1);
              setStatus(value);
            }}
            options={statusOptions}
            searchable={false}
            placeholder="Статус"
          />
        </div>

        {isLoading ? (
          <Spinner />
        ) : (
          <>
            <Table columns={columns} data={events} keyExtractor={(event) => event.id} />
            <div className="mt-4 flex items-center justify-between text-sm text-text-secondary">
              <span>
                Сторінка {page} з {totalPages}
              </span>
              <div className="flex gap-2">
                <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  Назад
                </Button>
                <Button variant="secondary" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                  Далі
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
