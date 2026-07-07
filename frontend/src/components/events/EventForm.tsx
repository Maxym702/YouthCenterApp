import { FormEvent, useState } from 'react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { CreateEventPayload } from '../../api/events.api';
import { EventItem } from '../../types/api';

function toDateTimeLocal(value?: string): string {
  if (!value) return '';
  return value.slice(0, 16);
}

interface EventFormProps {
  initial?: EventItem;
  onSubmit: (payload: CreateEventPayload) => Promise<void>;
  isSubmitting: boolean;
}

export function EventForm({ initial, onSubmit, isSubmitting }: EventFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [startDate, setStartDate] = useState(toDateTimeLocal(initial?.startDate));
  const [endDate, setEndDate] = useState(toDateTimeLocal(initial?.endDate));
  const [location, setLocation] = useState(initial?.location ?? '');
  const [maxParticipants, setMaxParticipants] = useState(initial?.maxParticipants ?? 20);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await onSubmit({
      title,
      description: description || undefined,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      location: location || undefined,
      maxParticipants,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input label="Назва заходу" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-text-secondary">Опис</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="rounded-md border-[0.5px] border-border bg-card px-3 py-2 text-sm text-text-primary shadow-none focus:outline-none focus:ring-2 focus:ring-accent/40"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Початок"
          type="datetime-local"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          required
        />
        <Input
          label="Завершення"
          type="datetime-local"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          required
        />
      </div>
      <Input label="Місце проведення" value={location} onChange={(e) => setLocation(e.target.value)} />
      <Input
        label="Максимальна кількість учасників"
        type="number"
        min={1}
        value={maxParticipants}
        onChange={(e) => setMaxParticipants(Number(e.target.value))}
        required
      />
      <Button type="submit" isLoading={isSubmitting}>
        Зберегти
      </Button>
    </form>
  );
}
