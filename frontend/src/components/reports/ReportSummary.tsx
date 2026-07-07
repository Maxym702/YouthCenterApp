import { ReactNode } from 'react';
import { Card } from '../ui/Card';

interface ReportSummaryProps {
  title: string;
  value: ReactNode;
}

export function ReportSummary({ title, value }: ReportSummaryProps) {
  return (
    <Card>
      <p className="text-sm text-text-secondary">{title}</p>
      <p className="mt-1 text-2xl font-medium text-text-primary">{value}</p>
    </Card>
  );
}
