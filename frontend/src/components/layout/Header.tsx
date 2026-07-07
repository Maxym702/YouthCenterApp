import { NotificationBell } from '../ui/NotificationBell';
import { useAuth } from '../../hooks/useAuth';

interface HeaderProps {
  onToggleSidebar: () => void;
}

const roleLabels: Record<string, string> = {
  admin: 'Адміністратор',
  coordinator: 'Координатор',
  member: 'Член центру',
};

export function Header({ onToggleSidebar }: HeaderProps) {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-16 items-center justify-between border-b-[0.5px] border-border bg-card px-4">
      <button
        type="button"
        onClick={onToggleSidebar}
        className="rounded-md p-2 text-text-secondary hover:bg-surface md:hidden"
        aria-label="Меню"
      >
        ☰
      </button>

      <div className="flex-1" />

      <div className="flex items-center gap-4">
        <NotificationBell />
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-text-primary">{user?.email}</p>
          <p className="text-xs text-text-muted">{user ? roleLabels[user.role] : ''}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="rounded-md px-3 py-2 text-sm text-text-secondary hover:bg-surface"
        >
          Вийти
        </button>
      </div>
    </header>
  );
}
