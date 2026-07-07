interface CapacityBarProps {
  current: number;
  max: number;
}

export function CapacityBar({ current, max }: CapacityBarProps) {
  const percentage = max > 0 ? Math.min(100, Math.round((current / max) * 100)) : 0;
  const isFull = current >= max;

  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-text-secondary">
        <span>
          Заповненість: {current} / {max}
        </span>
        <span>{percentage}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
        <div
          className={`h-full rounded-full ${isFull ? 'bg-danger' : 'bg-accent'}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
