export interface MembersReportData {
  totalMembers: number;
  byStatus: Record<string, number>;
  byType: Record<string, number>;
  growth: { month: string; count: number }[];
  expiringSoon: {
    id: string;
    fullName: string;
    email: string;
    expiresAt: string;
  }[];
}

export interface EventsReportData {
  totalEvents: number;
  byStatus: Record<string, number>;
  attendance: {
    totalRegistrations: number;
    totalAttended: number;
    attendanceRate: number;
  };
  popularEvents: { title: string; registrationsCount: number }[];
}
