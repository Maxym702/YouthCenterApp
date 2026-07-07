import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Spinner } from '../components/ui/Spinner';
import { useToast } from '../components/ui/ToastProvider';
import { useRole } from '../hooks/useRole';
import {
  deleteMember,
  fetchMember,
  fetchMemberEvents,
  updateMemberStatus,
} from '../api/members.api';
import { Member, MemberStatus, Registration } from '../types/api';

const statusOptions = [
  { value: 'active', label: 'Активний' },
  { value: 'suspended', label: 'Призупинений' },
  { value: 'expired', label: 'Прострочений' },
];

const membershipLabels: Record<string, string> = {
  student: 'Студент',
  standard: 'Стандартний',
  honorary: 'Почесний',
};

export function MemberDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasRole } = useRole();
  const { showToast } = useToast();
  const [member, setMember] = useState<Member | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([fetchMember(id), fetchMemberEvents(id)])
      .then(([memberData, events]) => {
        setMember(memberData);
        setRegistrations(events);
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  async function handleStatusChange(status: string) {
    if (!id) return;
    const updated = await updateMemberStatus(id, status as MemberStatus);
    setMember(updated);
    showToast('success', 'Статус оновлено');
  }

  async function handleDelete() {
    if (!id) return;
    if (!confirm('Видалити цього члена? Дію неможливо скасувати.')) return;
    await deleteMember(id);
    showToast('success', 'Члена видалено');
    navigate('/members');
  }

  if (isLoading) return <Spinner size="lg" />;
  if (!member) return <p className="text-text-secondary">Члена не знайдено</p>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-medium text-text-primary">
          {member.firstName} {member.lastName}
        </h1>
        {hasRole('admin') && (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => navigate(`/members/${member.id}/edit`)}>
              Редагувати
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Видалити
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Профіль" className="lg:col-span-2">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-text-muted">Email</dt>
              <dd className="font-medium text-text-primary">{member.user?.email}</dd>
            </div>
            <div>
              <dt className="text-text-muted">Телефон</dt>
              <dd className="font-medium text-text-primary">{member.phone ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-text-muted">Тип членства</dt>
              <dd className="font-medium text-text-primary">{membershipLabels[member.membershipType]}</dd>
            </div>
            <div>
              <dt className="text-text-muted">Дата вступу</dt>
              <dd className="font-medium text-text-primary">
                {new Date(member.joinedAt).toLocaleDateString('uk-UA')}
              </dd>
            </div>
            <div>
              <dt className="text-text-muted">Дата закінчення</dt>
              <dd className="font-medium text-text-primary">
                {member.expiresAt ? new Date(member.expiresAt).toLocaleDateString('uk-UA') : '—'}
              </dd>
            </div>
          </dl>
        </Card>

        <Card title="Статус">
          <div className="mb-3">
            <Badge status={member.status}>{member.status}</Badge>
          </div>
          {hasRole('admin') && (
            <Select value={member.status} onChange={handleStatusChange} options={statusOptions} searchable={false} />
          )}
        </Card>
      </div>

      <Card title="Реєстрації на заходи">
        {registrations.length === 0 ? (
          <p className="text-sm text-text-secondary">Немає реєстрацій</p>
        ) : (
          <ul className="divide-y-[0.5px] divide-border">
            {registrations.map((registration) => (
              <li key={registration.id} className="flex items-center justify-between py-2 text-sm">
                <Link
                  to={`/events/${registration.eventId}`}
                  className="font-medium text-accent hover:underline"
                >
                  {registration.event?.title}
                </Link>
                <div className="flex items-center gap-2">
                  {registration.attended && <Badge tone="green">Відвідав</Badge>}
                  <Badge status={registration.status}>{registration.status}</Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
