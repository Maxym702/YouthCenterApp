import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Spinner';
import { Modal } from '../components/ui/Modal';
import { fetchPublicUpcomingEvents, PublicUpcomingEvent } from '../api/events.api';

export function LandingPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<PublicUpcomingEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<PublicUpcomingEvent | null>(null);

  useEffect(() => {
    fetchPublicUpcomingEvents()
      .then(setEvents)
      .finally(() => setIsLoading(false));
  }, []);

  function goToLogin() {
    navigate('/login');
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="flex h-16 items-center justify-between border-b-[0.5px] border-border bg-card px-4 sm:px-6">
        <Link to="/" className="text-lg font-medium text-text-primary hover:text-accent">
          Молодіжний центр
        </Link>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={goToLogin}>
            Увійти
          </Button>
          <Button onClick={goToLogin}>Реєстрація</Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <h1 className="mb-6 text-2xl font-medium text-text-primary">Найближчі заходи</h1>

        {isLoading ? (
          <Spinner size="lg" />
        ) : events.length === 0 ? (
          <EmptyState title="Найближчим часом заходів не заплановано" />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <Card
                key={event.id}
                className="cursor-pointer transition-colors hover:bg-surface"
                onClick={() => setSelectedEvent(event)}
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h3 className="font-medium text-text-primary">{event.title}</h3>
                  <Badge status={event.status}>{event.status}</Badge>
                </div>
                <p className="text-sm text-text-secondary">
                  {new Date(event.startDate).toLocaleString('uk-UA')}
                </p>
                <p className="mt-1 text-sm text-text-secondary">📍 {event.location ?? 'Місце не вказано'}</p>
                <p className="mt-2 text-sm font-medium text-success">
                  Вільних місць: {event.availableSeats}
                </p>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Modal
        isOpen={selectedEvent !== null}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title}
      >
        {selectedEvent && (
          <div className="flex flex-col gap-3">
            {selectedEvent.description && (
              <p className="text-sm text-text-secondary">{selectedEvent.description}</p>
            )}
            <p className="text-sm text-text-secondary">
              🗓 {new Date(selectedEvent.startDate).toLocaleString('uk-UA')} —{' '}
              {new Date(selectedEvent.endDate).toLocaleString('uk-UA')}
            </p>
            <p className="text-sm text-text-secondary">📍 {selectedEvent.location ?? 'Місце не вказано'}</p>
            <p className="text-sm text-success">Вільних місць: {selectedEvent.availableSeats}</p>
            <Badge status={selectedEvent.status}>{selectedEvent.status}</Badge>
            <Button onClick={goToLogin} className="mt-2">
              Зареєструватися на захід
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
