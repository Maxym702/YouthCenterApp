import { useMemo, useRef, useState } from 'react';
import { useEffect } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label?: string;
  value: string;
  options: SelectOption[];
  placeholder?: string;
  onChange: (value: string) => void;
  searchable?: boolean;
}

export function Select({
  label,
  value,
  options,
  placeholder = 'Оберіть...',
  onChange,
  searchable = true,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredOptions = useMemo(() => {
    if (!searchable || !search) return options;
    return options.filter((option) => option.label.toLowerCase().includes(search.toLowerCase()));
  }, [options, search, searchable]);

  const selectedLabel = options.find((option) => option.value === value)?.label;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative flex flex-col gap-1" ref={containerRef}>
      {label && <span className="text-sm font-medium text-text-secondary">{label}</span>}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center justify-between rounded-md border-[0.5px] border-border bg-card px-3 py-2
          text-left text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/40"
      >
        <span className={selectedLabel ? 'text-text-primary' : 'text-text-muted'}>
          {selectedLabel ?? placeholder}
        </span>
        <span className="text-text-muted">▾</span>
      </button>

      {isOpen && (
        <div className="absolute z-20 mt-1 w-full rounded-md border-[0.5px] border-border bg-card">
          {searchable && (
            <input
              autoFocus
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Пошук..."
              className="w-full border-b-[0.5px] border-border bg-transparent px-3 py-2 text-sm
                text-text-primary placeholder:text-text-muted focus:outline-none"
            />
          )}
          <ul className="max-h-56 overflow-y-auto py-1">
            {filteredOptions.length === 0 && (
              <li className="px-3 py-2 text-sm text-text-muted">Нічого не знайдено</li>
            )}
            {filteredOptions.map((option) => (
              <li key={option.value}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                    setSearch('');
                  }}
                  className={`block w-full px-3 py-2 text-left text-sm hover:bg-surface ${
                    option.value === value ? 'bg-surface text-accent' : 'text-text-secondary'
                  }`}
                >
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
