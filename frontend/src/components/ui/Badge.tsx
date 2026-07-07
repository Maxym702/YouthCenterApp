import { ReactNode } from 'react';

type Tone = 'gray' | 'green' | 'yellow' | 'red' | 'blue';

const toneClasses: Record<Tone, string> = {
  gray: 'bg-border text-text-secondary',
  green: 'bg-accent-bg text-accent-badge-fg',
  blue: 'bg-accent text-accent-fg',
  yellow: 'bg-warning-bg text-warning-fg',
  red: 'bg-danger-bg text-danger-badge-fg',
};

const statusToneMap: Record<string, Tone> = {
  active: 'green',
  confirmed: 'green',
  published: 'blue',
  registration_open: 'blue',
  suspended: 'yellow',
  waitlist: 'yellow',
  draft: 'gray',
  registration_closed: 'gray',
  expired: 'red',
  cancelled: 'red',
  completed: 'gray',
};

interface BadgeProps {
  children: ReactNode;
  tone?: Tone;
  status?: string;
}

export function Badge({ children, tone, status }: BadgeProps) {
  const resolvedTone = tone ?? (status ? statusToneMap[status] ?? 'gray' : 'gray');
  return (
    <span
      className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-medium ${toneClasses[resolvedTone]}`}
    >
      {children}
    </span>
  );
}
