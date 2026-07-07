import { FormEvent, useState } from 'react';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { sendGroupNotification } from '../../api/notifications.api';
import { NotificationType, UserRole } from '../../types/api';

const roleOptions = [
  { value: '', label: 'Усі активні користувачі' },
  { value: 'admin', label: 'Адміністратори' },
  { value: 'coordinator', label: 'Координатори' },
  { value: 'member', label: 'Члени центру' },
];

const typeOptions = [
  { value: 'general', label: 'Загальне' },
  { value: 'reminder', label: 'Нагадування' },
  { value: 'membership', label: 'Членство' },
  { value: 'registration', label: 'Реєстрація' },
];

interface SendNotificationFormProps {
  onSent: (count: number) => void;
}

export function SendNotificationForm({ onSent }: SendNotificationFormProps) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<NotificationType>('general');
  const [targetRole, setTargetRole] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      const result = await sendGroupNotification({
        title,
        message,
        type,
        targetRole: (targetRole || undefined) as UserRole | undefined,
      });
      onSent(result.sentCount);
      setTitle('');
      setMessage('');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input label="Заголовок" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-text-secondary">Повідомлення</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          required
          className="rounded-md border-[0.5px] border-border bg-card px-3 py-2 text-sm text-text-primary shadow-none focus:outline-none focus:ring-2 focus:ring-accent/40"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Select label="Тип" value={type} onChange={(v) => setType(v as NotificationType)} options={typeOptions} searchable={false} />
        <Select label="Отримувачі" value={targetRole} onChange={setTargetRole} options={roleOptions} searchable={false} />
      </div>
      <Button type="submit" isLoading={isSubmitting}>
        Надіслати розсилку
      </Button>
    </form>
  );
}
