import { FormEvent, useEffect, useState } from 'react';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { Table, TableColumn } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/ToastProvider';
import { useRole } from '../hooks/useRole';
import { apiClient } from '../api/client';
import {
  createUser,
  deactivateUser,
  fetchMe,
  fetchUsers,
  updateUser,
} from '../api/users.api';
import { User, UserRole } from '../types/api';

function ProfileSection() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchMe().then((me) => setEmail(me.email));
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await apiClient.patch('/users/me', {
        email,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined,
      });
      showToast('success', 'Профіль оновлено');
      setCurrentPassword('');
      setNewPassword('');
    } catch {
      showToast('error', 'Не вдалося оновити профіль');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card title="Мій профіль">
      <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4">
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input
          label="Поточний пароль"
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="Заповніть для зміни пароля"
        />
        <Input
          label="Новий пароль"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <Button type="submit" isLoading={isSubmitting} className="w-fit">
          Зберегти
        </Button>
      </form>
    </Card>
  );
}

const roleOptions = [
  { value: 'admin', label: 'Адміністратор' },
  { value: 'coordinator', label: 'Координатор' },
  { value: 'member', label: 'Член центру' },
];

function UsersSection() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('member');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function load() {
    setIsLoading(true);
    const response = await fetchUsers(1, 100);
    setUsers(response.data);
    setIsLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate() {
    setIsSubmitting(true);
    try {
      await createUser({ email: newEmail, role: newRole });
      showToast('success', 'Користувача створено, тимчасовий пароль надіслано на email');
      setIsModalOpen(false);
      setNewEmail('');
      await load();
    } catch {
      showToast('error', 'Не вдалося створити користувача');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleActive(user: User) {
    if (user.isActive) {
      await deactivateUser(user.id);
    } else {
      await updateUser(user.id, { isActive: true });
    }
    await load();
  }

  const columns: TableColumn<User>[] = [
    { key: 'email', header: 'Email', render: (user) => user.email, sortAccessor: (user) => user.email },
    { key: 'role', header: 'Роль', render: (user) => roleOptions.find((r) => r.value === user.role)?.label },
    {
      key: 'status',
      header: 'Статус',
      render: (user) => <Badge tone={user.isActive ? 'green' : 'red'}>{user.isActive ? 'Активний' : 'Деактивовано'}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      render: (user) => (
        <Button variant="ghost" onClick={() => handleToggleActive(user)}>
          {user.isActive ? 'Деактивувати' : 'Активувати'}
        </Button>
      ),
    },
  ];

  return (
    <Card title="Користувачі системи">
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setIsModalOpen(true)}>+ Створити користувача</Button>
      </div>
      {!isLoading && <Table columns={columns} data={users} keyExtractor={(user) => user.id} />}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Новий користувач">
        <div className="flex flex-col gap-4">
          <Input label="Email" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} required />
          <Select
            label="Роль"
            value={newRole}
            onChange={(v) => setNewRole(v as UserRole)}
            options={roleOptions}
            searchable={false}
          />
          <Button onClick={handleCreate} isLoading={isSubmitting} disabled={!newEmail}>
            Створити (тимчасовий пароль надішлеться на email)
          </Button>
        </div>
      </Modal>
    </Card>
  );
}

export function SettingsPage() {
  const { hasRole } = useRole();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-medium text-text-primary">Налаштування</h1>
      <ProfileSection />
      {hasRole('admin') && <UsersSection />}
    </div>
  );
}
