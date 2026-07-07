import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { useToast } from '../components/ui/ToastProvider';
import { EventForm } from '../components/events/EventForm';
import { createEvent, fetchEvent, updateEvent, CreateEventPayload } from '../api/events.api';
import { EventItem } from '../types/api';

export function EventFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [event, setEvent] = useState<EventItem | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchEvent(id)
        .then(setEvent)
        .finally(() => setIsLoading(false));
    }
  }, [id]);

  async function handleSubmit(payload: CreateEventPayload) {
    setIsSubmitting(true);
    try {
      if (id) {
        await updateEvent(id, payload);
        showToast('success', 'Захід оновлено');
        navigate(`/events/${id}`);
      } else {
        const created = await createEvent(payload);
        showToast('success', 'Захід створено');
        navigate(`/events/${created.id}`);
      }
    } catch {
      showToast('error', 'Не вдалося зберегти захід');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <Spinner size="lg" />;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <h1 className="text-2xl font-medium text-text-primary">{isEditing ? 'Редагування заходу' : 'Новий захід'}</h1>
      <Card>
        <EventForm initial={event} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
      </Card>
    </div>
  );
}
