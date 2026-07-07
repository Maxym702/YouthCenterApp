import { Link, NavLink } from 'react-router-dom';
import { useRole } from '../../hooks/useRole';

interface NavItem {
  to: string;
  label: string;
  icon: string;
  roles?: ('admin' | 'coordinator' | 'member')[];
}

const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Панель керування', icon: '📊' },
  { to: '/members', label: 'Члени організації', icon: '👥', roles: ['admin', 'coordinator'] },
  { to: '/events', label: 'Заходи', icon: '📅' },
  { to: '/reports', label: 'Звітність', icon: '📈', roles: ['admin'] },
  { to: '/notifications', label: 'Сповіщення', icon: '🔔' },
  { to: '/settings', label: 'Налаштування', icon: '⚙️' },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { hasRole } = useRole();

  const visibleItems = navItems.filter((item) => !item.roles || hasRole(...item.roles));

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={onClose} aria-hidden />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r-[0.5px] border-border bg-card transition-transform
          md:static md:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <Link
          to="/"
          onClick={onClose}
          className="flex h-16 items-center border-b-[0.5px] border-border px-4 text-lg font-medium text-text-primary hover:text-accent"
        >
          Молодіжний центр
        </Link>
        <nav className="flex flex-col gap-1 p-3">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-surface text-accent' : 'text-text-secondary hover:bg-surface'
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
