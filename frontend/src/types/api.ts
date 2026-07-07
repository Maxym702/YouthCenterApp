export type UserRole = 'admin' | 'coordinator' | 'member';

export type MembershipType = 'student' | 'standard' | 'honorary';

export type MemberStatus = 'active' | 'suspended' | 'expired';

export type EventStatus =
  | 'draft'
  | 'published'
  | 'registration_open'
  | 'registration_closed'
  | 'completed'
  | 'cancelled';

export type RegistrationStatus = 'confirmed' | 'waitlist' | 'cancelled';

export type NotificationType = 'registration' | 'reminder' | 'membership' | 'general';

export interface ApiResponse<T> {
  data: T;
  meta: PaginationMeta | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface Member {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  birthDate: string | null;
  phone: string | null;
  membershipType: MembershipType;
  status: MemberStatus;
  joinedAt: string;
  expiresAt: string | null;
  user?: { id: string; email: string; isActive: boolean };
}

export interface EventItem {
  id: string;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string;
  location: string | null;
  maxParticipants: number;
  status: EventStatus;
  createdAt: string;
  _count?: { registrations: number };
}

export interface Registration {
  id: string;
  memberId: string;
  eventId: string;
  status: RegistrationStatus;
  attended: boolean;
  registeredAt: string;
  member?: { id: string; userId?: string; firstName: string; lastName: string; phone?: string | null };
  event?: { id: string; title: string; startDate: string };
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  sentAt: string;
}
