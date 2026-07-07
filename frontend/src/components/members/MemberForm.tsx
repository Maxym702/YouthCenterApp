import { FormEvent, useEffect, useState } from 'react';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { fetchUsers } from '../../api/users.api';
import { CreateMemberPayload } from '../../api/members.api';
import { Member, MembershipType } from '../../types/api';

const membershipOptions = [
  { value: 'student', label: 'Студент' },
  { value: 'standard', label: 'Стандартний' },
  { value: 'honorary', label: 'Почесний' },
];

interface MemberFormProps {
  initial?: Member;
  onSubmit: (payload: CreateMemberPayload) => Promise<void>;
  isSubmitting: boolean;
}

export function MemberForm({ initial, onSubmit, isSubmitting }: MemberFormProps) {
  const [userId, setUserId] = useState(initial?.userId ?? '');
  const [userOptions, setUserOptions] = useState<{ value: string; label: string }[]>([]);
  const [firstName, setFirstName] = useState(initial?.firstName ?? '');
  const [lastName, setLastName] = useState(initial?.lastName ?? '');
  const [birthDate, setBirthDate] = useState(initial?.birthDate?.slice(0, 10) ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [membershipType, setMembershipType] = useState<MembershipType>(
    initial?.membershipType ?? 'standard',
  );
  const [joinedAt, setJoinedAt] = useState(
    initial?.joinedAt?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
  );
  const [expiresAt, setExpiresAt] = useState(initial?.expiresAt?.slice(0, 10) ?? '');

  useEffect(() => {
    if (initial) return;
    fetchUsers(1, 100).then((response) => {
      setUserOptions(
        response.data
          .filter((user) => user.role === 'member')
          .map((user) => ({ value: user.id, label: user.email })),
      );
    });
  }, [initial]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await onSubmit({
      userId,
      firstName,
      lastName,
      birthDate: birthDate || undefined,
      phone: phone || undefined,
      membershipType,
      joinedAt,
      expiresAt: expiresAt || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {!initial && (
        <Select
          label="Обліковий запис користувача (роль: member)"
          value={userId}
          onChange={setUserId}
          options={userOptions}
          placeholder="Оберіть користувача"
        />
      )}
      <div className="grid grid-cols-2 gap-3">
        <Input label="Ім'я" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
        <Input label="Прізвище" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Дата народження"
          type="date"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
        />
        <Input label="Телефон" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <Select
        label="Тип членства"
        value={membershipType}
        onChange={(value) => setMembershipType(value as MembershipType)}
        options={membershipOptions}
        searchable={false}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Дата вступу"
          type="date"
          value={joinedAt}
          onChange={(e) => setJoinedAt(e.target.value)}
          required
        />
        <Input
          label="Дата закінчення членства"
          type="date"
          value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)}
        />
      </div>
      <Button type="submit" isLoading={isSubmitting} disabled={!initial && !userId}>
        Зберегти
      </Button>
    </form>
  );
}
