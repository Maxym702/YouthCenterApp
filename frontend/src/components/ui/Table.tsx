import { ReactNode, useMemo, useState } from 'react';

export interface TableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  sortAccessor?: (row: T) => string | number;
}

interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  emptyMessage?: string;
}

export function Table<T>({ columns, data, keyExtractor, emptyMessage = 'Немає даних' }: TableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const sortedData = useMemo(() => {
    const column = columns.find((col) => col.key === sortKey);
    if (!column?.sortAccessor) return data;
    const copy = [...data];
    copy.sort((a, b) => {
      const aVal = column.sortAccessor!(a);
      const bVal = column.sortAccessor!(b);
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [data, columns, sortKey, sortDir]);

  function handleSort(column: TableColumn<T>) {
    if (!column.sortAccessor) return;
    if (sortKey === column.key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(column.key);
      setSortDir('asc');
    }
  }

  if (data.length === 0) {
    return <p className="p-6 text-center text-sm text-text-secondary">{emptyMessage}</p>;
  }

  return (
    <>
      <table className="hidden w-full text-left text-sm sm:table">
        <thead className="border-b-[0.5px] border-border text-xs uppercase text-text-muted">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-4 py-3 ${column.sortAccessor ? 'cursor-pointer select-none' : ''}`}
                onClick={() => handleSort(column)}
              >
                {column.header}
                {sortKey === column.key && (sortDir === 'asc' ? ' ▲' : ' ▼')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y-[0.5px] divide-border">
          {sortedData.map((row) => (
            <tr key={keyExtractor(row)} className="hover:bg-surface">
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3 text-text-primary">
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex flex-col gap-3 sm:hidden">
        {sortedData.map((row) => (
          <div key={keyExtractor(row)} className="rounded-xl border-[0.5px] border-border p-3">
            {columns.map((column) => (
              <div key={column.key} className="flex justify-between gap-2 py-1 text-sm">
                <span className="font-medium text-text-muted">{column.header}</span>
                <span className="text-right text-text-primary">{column.render(row)}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
