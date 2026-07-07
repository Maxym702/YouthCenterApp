import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { useToast } from '../components/ui/ToastProvider';
import { MemberForm } from '../components/members/MemberForm';
import { createMember, fetchMember, updateMember, CreateMemberPayload } from '../api/members.api';
import { Member } from '../types/api';

export function MemberFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [member, setMember] = useState<Member | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchMember(id)
        .then(setMember)
        .finally(() => setIsLoading(false));
    }
  }, [id]);

  async function handleSubmit(payload: CreateMemberPayload) {
    setIsSubmitting(true);
    try {
      if (id) {
        await updateMember(id, payload);
        showToast('success', 'Дані члена оновлено');
      } else {
        await createMember(payload);
        showToast('success', 'Члена створено');
      }
      navigate('/members');
    } catch {
      showToast('error', 'Не вдалося зберегти дані');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <Spinner size="lg" />;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <h1 className="text-2xl font-medium text-text-primary">
        {isEditing ? 'Редагування члена' : 'Новий член організації'}
      </h1>
      <Card>
        <MemberForm initial={member} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
      </Card>
    </div>
  );
}
