import { apiClient } from './client';

export interface MembersReportData {
  totalMembers: number;
  byStatus: Record<string, number>;
  byType: Record<string, number>;
  growth: { month: string; count: number }[];
  expiringSoon: { id: string; fullName: string; email: string; expiresAt: string }[];
}

export interface EventsReportData {
  totalEvents: number;
  byStatus: Record<string, number>;
  attendance: { totalRegistrations: number; totalAttended: number; attendanceRate: number };
  popularEvents: { title: string; registrationsCount: number }[];
}

export async function fetchMembersReport(from?: string, to?: string) {
  const response = await apiClient.get<{ data: MembersReportData }>('/reports/members', {
    params: { from, to, format: 'json' },
  });
  return response.data.data;
}

export async function fetchEventsReport(from?: string, to?: string) {
  const response = await apiClient.get<{ data: EventsReportData }>('/reports/events', {
    params: { from, to, format: 'json' },
  });
  return response.data.data;
}

export async function downloadReport(
  type: 'members' | 'events',
  format: 'pdf' | 'xlsx',
  from?: string,
  to?: string,
) {
  const response = await apiClient.get(`/reports/${type}`, {
    params: { from: from || undefined, to: to || undefined, format },
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${type}-report.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
