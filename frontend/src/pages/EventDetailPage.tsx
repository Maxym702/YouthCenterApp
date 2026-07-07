import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/Select';
import { Input } from '../components/ui/Input';
import { Spinner } from '../components/ui/Spinner';
import { useToast } from '../components/ui/ToastProvider';
import { CapacityBar } from '../components/events/CapacityBar';
import { useRole } from '../hooks/useRole';
import {
  deleteEvent,
  fetchEvent,
  fetchEventRegistrations,
  updateEventStatus,
} from '../api/events.api';
import { cancelRegistration, markAttendance, registerForEvent } from '../api/registrations.api';
import { fetchMembers } from '../api/members.api';
import { sendGroupNotification } from '../api/notifications.api';
import { EventItem, EventStatus, Registration } from '../types/api';

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasRole } = useRole();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [memberOptions, setMemberOptions] = useState<{ value: string; label: string }[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [reminderMessage, setReminderMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [myRegistration, setMyRegistration] = useState<Registration | null>(null);

  const canManage = hasRole('admin', 'coordinator');
  const isMember = hasRole('member');

  async function load() {
    if (!id) return;
    setIsLoading(true);
    const eventData = await fetchEvent(id);
    setEvent(eventData);
    if (canManage) {
      const regs = await fetchEventRegistrations(id);
      setRegistrations(regs);
    }
    setIsLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleStatusChange(status: EventStatus) {
    if (!id) return;
    const updated = await updateEventStatus(id, status);
    setEvent(updated);
    showToast('success', 'Статус заходу оновлено');
  }

  async function handleDelete() {
    if (!id) return;
    if (!confirm('Скасувати та видалити цей захід?')) return;
    await deleteEvent(id);
    showToast('success', 'Захід видалено');
    navigate('/events');
  }

  async function openRegisterModal() {
    const response = await fetchMembers({ page: 1, limit: 100 });
    setMemberOptions(
      response.data.map((member) => ({
        value: member.id,
        label: `${member.firstName} ${member.lastName} (${member.user?.email ?? ''})`,
      })),
    );
    setIsRegisterModalOpen(true);
  }

  async function handleManualRegister() {
    if (!id || !selectedMemberId) return;
    setIsSubmitting(true);
    try {
      await registerForEvent(id, selectedMemberId);
      showToast('success', 'Учасника зареєстровано');
      setIsRegisterModalOpen(false);
      setSelectedMemberId('');
      await load();
    } catch {
      showToast('error', 'Не вдалося зареєструвати учасника');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSendReminder() {
    if (!event) return;
    setIsSubmitting(true);
    try {
      const userIds = registrations
        .filter((registration) => registration.status === 'confirmed' && registration.member?.userId)
        .map((registration) => registration.member!.userId as string);

      if (userIds.length === 0) {
        showToast('warning', 'Немає підтверджених учасників для нагадування');
        return;
      }

      await sendGroupNotification({
        title: `Нагадування: ${event.title}`,
        message: reminderMessage || `Нагадуємо про захід "${event.title}".`,
        type: 'reminder',
        userIds,
      });
      showToast('success', 'Нагадування надіслано');
      setIsReminderModalOpen(false);
      setReminderMessage('');
    } catch {
      showToast('error', 'Не вдалося надіслати нагадування');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCancelRegistration(registrationId: string) {
    await cancelRegistration(registrationId);
    showToast('success', 'Реєстрацію скасовано');
    await load();
  }

  async function handleMarkAttendance(registrationId: string, attended: boolean) {
    await markAttendance(registrationId, attended);
    await load();
  }

  async function handleSelfRegister() {
    if (!id) return;
    setIsSubmitting(true);
    try {
      const result = await registerForEvent(id);
      setMyRegistration({
        id: result.id,
        memberId: '',
        eventId: id,
        status: result.status,
        attended: false,
        registeredAt: new Date().toISOString(),
      } as Registration);
      showToast(
        'success',
        result.status === 'confirmed' ? 'Реєстрацію підтверджено' : 'Вас додано до списку очікування',
      );
    } catch {
      showToast('error', 'Не вдалося зареєструватися на захід');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSelfCancel() {
    if (!myRegistration) return;
    await cancelRegistration(myRegistration.id);
    setMyRegistration(null);
    showToast('success', 'Реєстрацію скасовано');
  }

  if (isLoading) return <Spinner size="lg" />;
  if (!event) return <p className="text-text-secondary">Захід не знайдено</p>;

  const confirmedCount = registrations.filter((r) => r.status === 'confirmed').length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-medium text-text-primary">{event.title}</h1>
          <p className="mt-1 text-sm text-text-secondary">
            {new Date(event.startDate).toLocaleString('uk-UA')} —{' '}
            {new Date(event.endDate).toLocaleString('uk-UA')}
          </p>
        </div>
        <Badge status={event.status}>{event.status}</Badge>
      </div>

      <Card>
        <p className="mb-2 text-sm text-text-secondary">{event.description}</p>
        <p className="mb-4 text-sm text-text-muted">📍 {event.location ?? 'Місце не вказано'}</p>
        <CapacityBar
          current={canManage ? confirmedCount : event._count?.registrations ?? 0}
          max={event.maxParticipants}
        />
      </Card>

      {isMember && (
        <Card title="Моя реєстрація">
          {myRegistration ? (
            <div className="flex items-center gap-3">
              <Badge status={myRegistration.status}>{myRegistration.status}</Badge>
              <Button variant="danger" onClick={handleSelfCancel}>
                Скасувати реєстрацію
              </Button>
            </div>
          ) : event.status === 'registration_open' ? (
            <Button onClick={handleSelfRegister} isLoading={isSubmitting}>
              Зареєструватися на захід
            </Button>
          ) : (
            <p className="text-sm text-text-secondary">Реєстрація на цей захід наразі недоступна</p>
          )}
        </Card>
      )}

      {canManage && (
        <Card title="Швидкі дії">
          <div className="flex flex-wrap gap-2">
            {(event.status === 'draft' || event.status === 'published') && (
              <Button variant="secondary" onClick={() => handleStatusChange('registration_open')}>
                Відкрити реєстрацію
              </Button>
            )}
            {event.status === 'registration_open' && (
              <Button variant="secondary" onClick={() => handleStatusChange('registration_closed')}>
                Закрити реєстрацію
              </Button>
            )}
            {event.status !== 'completed' && event.status !== 'cancelled' && (
              <Button variant="secondary" onClick={() => handleStatusChange('completed')}>
                Позначити проведеним
              </Button>
            )}
            {event.status !== 'cancelled' && event.status !== 'completed' && (
              <Button variant="danger" onClick={() => handleStatusChange('cancelled')}>
                Скасувати захід
              </Button>
            )}
            <Button variant="secondary" onClick={openRegisterModal}>
              Зареєструвати вручну
            </Button>
            <Button variant="secondary" onClick={() => setIsReminderModalOpen(true)}>
              Надіслати нагадування
            </Button>
            {hasRole('admin') && (
              <Button variant="secondary" onClick={() => navigate(`/events/${event.id}/edit`)}>
                Редагувати
              </Button>
            )}
            {hasRole('admin') && (
              <Button variant="danger" onClick={handleDelete}>
                Видалити
              </Button>
            )}
          </div>
        </Card>
      )}

      {canManage && (
        <Card title="Учасники">
          {registrations.length === 0 ? (
            <p className="text-sm text-text-secondary">Ще немає реєстрацій</p>
          ) : (
            <ul className="divide-y-[0.5px] divide-border">
              {registrations.map((registration) => (
                <li key={registration.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-text-primary">
                      {registration.member?.firstName} {registration.member?.lastName}
                    </p>
                    <p className="text-xs text-text-muted">{registration.member?.phone}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge status={registration.status}>{registration.status}</Badge>
                    {registration.status !== 'cancelled' && (
                      <>
                        <Button
                          variant={registration.attended ? 'primary' : 'ghost'}
                          onClick={() => handleMarkAttendance(registration.id, !registration.attended)}
                        >
                          {registration.attended ? 'Відвідав ✓' : 'Позначити відвідування'}
                        </Button>
                        <Button variant="danger" onClick={() => handleCancelRegistration(registration.id)}>
                          Скасувати
                        </Button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      <Modal isOpen={isRegisterModalOpen} onClose={() => setIsRegisterModalOpen(false)} title="Реєстрація учасника">
        <div className="flex flex-col gap-4">
          <Select
            label="Член організації"
            value={selectedMemberId}
            onChange={setSelectedMemberId}
            options={memberOptions}
            placeholder="Оберіть учасника"
          />
          <Button onClick={handleManualRegister} isLoading={isSubmitting} disabled={!selectedMemberId}>
            Зареєструвати
          </Button>
        </div>
      </Modal>

      <Modal isOpen={isReminderModalOpen} onClose={() => setIsReminderModalOpen(false)} title="Надіслати нагадування">
        <div className="flex flex-col gap-4">
          <Input
            label="Текст повідомлення"
            value={reminderMessage}
            onChange={(e) => setReminderMessage(e.target.value)}
            placeholder={`Нагадуємо про захід "${event.title}"`}
          />
          <Button onClick={handleSendReminder} isLoading={isSubmitting}>
            Надіслати всім підтвердженим учасникам
          </Button>
        </div>
      </Modal>
    </div>
  );
}
