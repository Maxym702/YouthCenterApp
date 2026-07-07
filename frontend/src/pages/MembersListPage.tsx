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
import { fetchMembers } from '../api/members.api';
import { Member, MemberStatus, MembershipType } from '../types/api';

const statusOptions = [
  { value: '', label: 'Усі статуси' },
  { value: 'active', label: 'Активний' },
  { value: 'suspended', label: 'Призупинений' },
  { value: 'expired', label: 'Прострочений' },
];

const typeOptions = [
  { value: '', label: 'Усі типи' },
  { value: 'student', label: 'Студент' },
  { value: 'standard', label: 'Стандартний' },
  { value: 'honorary', label: 'Почесний' },
];

export function MembersListPage() {
  const navigate = useNavigate();
  const { page, limit, setPage, setTotalPages, totalPages } = usePagination(20);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [membershipType, setMembershipType] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    fetchMembers({
      page,
      limit,
      search: search || undefined,
      status: (status || undefined) as MemberStatus | undefined,
      membershipType: (membershipType || undefined) as MembershipType | undefined,
    })
      .then((response) => {
        setMembers(response.data);
        setTotalPages(response.meta?.totalPages ?? 1);
      })
      .finally(() => setIsLoading(false));
  }, [page, limit, search, status, membershipType, setTotalPages]);

  const columns: TableColumn<Member>[] = [
    {
      key: 'name',
      header: "Ім'я",
      render: (member) => (
        <Link to={`/members/${member.id}`} className="font-medium text-accent hover:underline">
          {member.firstName} {member.lastName}
        </Link>
      ),
      sortAccessor: (member) => `${member.lastName} ${member.firstName}`,
    },
    { key: 'email', header: 'Email', render: (member) => member.user?.email ?? '—' },
    { key: 'type', header: 'Тип', render: (member) => member.membershipType },
    {
      key: 'status',
      header: 'Статус',
      render: (member) => <Badge status={member.status}>{member.status}</Badge>,
    },
    {
      key: 'expiresAt',
      header: 'Закінчення',
      render: (member) => (member.expiresAt ? new Date(member.expiresAt).toLocaleDateString('uk-UA') : '—'),
      sortAccessor: (member) => member.expiresAt ?? '',
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-medium text-text-primary">Члени організації</h1>
        <Button onClick={() => navigate('/members/new')}>+ Додати члена</Button>
      </div>

      <Card>
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Input
            placeholder="Пошук за ім'ям або email"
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
          <Select
            value={membershipType}
            onChange={(value) => {
              setPage(1);
              setMembershipType(value);
            }}
            options={typeOptions}
            searchable={false}
            placeholder="Тип членства"
          />
        </div>

        {isLoading ? (
          <Spinner />
        ) : (
          <>
            <Table columns={columns} data={members} keyExtractor={(member) => member.id} />
            <div className="mt-4 flex items-center justify-between text-sm text-text-secondary">
              <span>
                Сторінка {page} з {totalPages}
              </span>
              <div className="flex gap-2">
                <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  Назад
                </Button>
                <Button
                  variant="secondary"
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                >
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
