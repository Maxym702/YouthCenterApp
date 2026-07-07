import { useEffect, useState } from 'react';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { useToast } from '../components/ui/ToastProvider';
import { ReportSummary } from '../components/reports/ReportSummary';
import { downloadReport, fetchEventsReport, fetchMembersReport, MembersReportData, EventsReportData } from '../api/reports.api';

export function ReportsPage() {
  const { showToast } = useToast();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [membersReport, setMembersReport] = useState<MembersReportData | null>(null);
  const [eventsReport, setEventsReport] = useState<EventsReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  async function handleDownload(type: 'members' | 'events', format: 'pdf' | 'xlsx') {
    try {
      await downloadReport(type, format, from, to);
    } catch {
      showToast('error', 'Не вдалося завантажити звіт');
    }
  }

  async function load() {
    setIsLoading(true);
    try {
      const [members, events] = await Promise.all([
        fetchMembersReport(from || undefined, to || undefined),
        fetchEventsReport(from || undefined, to || undefined),
      ]);
      setMembersReport(members);
      setEventsReport(events);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-medium text-text-primary">Звітність</h1>

      <Card>
        <div className="flex flex-wrap items-end gap-3">
          <Input label="Від" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input label="До" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          <Button onClick={load}>Застосувати</Button>
        </div>
      </Card>

      {isLoading || !membersReport || !eventsReport ? (
        <Spinner size="lg" />
      ) : (
        <>
          <Card title="Звіт по членству">
            <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <ReportSummary title="Усього членів" value={membersReport.totalMembers} />
              <ReportSummary
                title="Закінчується (30 дн.)"
                value={membersReport.expiringSoon.length}
              />
              <ReportSummary
                title="Активних"
                value={membersReport.byStatus.active ?? 0}
              />
            </div>
            <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <h4 className="mb-2 text-sm font-medium text-text-secondary">За статусом</h4>
                <ul className="text-sm text-text-secondary">
                  {Object.entries(membersReport.byStatus).map(([status, count]) => (
                    <li key={status} className="flex justify-between border-b-[0.5px] border-border py-1">
                      <span>{status}</span>
                      <span>{count}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-2 text-sm font-medium text-text-secondary">За типом членства</h4>
                <ul className="text-sm text-text-secondary">
                  {Object.entries(membersReport.byType).map(([type, count]) => (
                    <li key={type} className="flex justify-between border-b-[0.5px] border-border py-1">
                      <span>{type}</span>
                      <span>{count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => handleDownload('members', 'pdf')}>
                Завантажити PDF
              </Button>
              <Button variant="secondary" onClick={() => handleDownload('members', 'xlsx')}>
                Завантажити XLSX
              </Button>
            </div>
          </Card>

          <Card title="Звіт по заходах">
            <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <ReportSummary title="Усього заходів" value={eventsReport.totalEvents} />
              <ReportSummary
                title="Рівень відвідуваності"
                value={`${(eventsReport.attendance.attendanceRate * 100).toFixed(1)}%`}
              />
              <ReportSummary title="Реєстрацій усього" value={eventsReport.attendance.totalRegistrations} />
            </div>
            <div className="mb-4">
              <h4 className="mb-2 text-sm font-medium text-text-secondary">Найпопулярніші заходи</h4>
              <ul className="text-sm text-text-secondary">
                {eventsReport.popularEvents.map((event) => (
                  <li key={event.title} className="flex justify-between border-b-[0.5px] border-border py-1">
                    <span>{event.title}</span>
                    <span>{event.registrationsCount} реєстрацій</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => handleDownload('events', 'pdf')}>
                Завантажити PDF
              </Button>
              <Button variant="secondary" onClick={() => handleDownload('events', 'xlsx')}>
                Завантажити XLSX
              </Button>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
