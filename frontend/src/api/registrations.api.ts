import { apiClient } from './client';
import { ApiResponse, Registration, RegistrationStatus } from '../types/api';

export interface RegistrationsQuery {
  page: number;
  limit: number;
  eventId?: string;
  memberId?: string;
  status?: RegistrationStatus;
}

export async function fetchRegistrations(query: RegistrationsQuery) {
  const response = await apiClient.get<ApiResponse<Registration[]>>('/registrations', {
    params: query,
  });
  return response.data;
}

export interface RegistrationResult {
  id: string;
  status: RegistrationStatus;
  memberEmail: string;
  eventTitle: string;
}

export async function registerForEvent(eventId: string, memberId?: string) {
  const response = await apiClient.post<{ data: RegistrationResult }>('/registrations', {
    eventId,
    memberId,
  });
  return response.data.data;
}

export async function cancelRegistration(id: string) {
  await apiClient.delete(`/registrations/${id}`);
}

export async function markAttendance(id: string, attended: boolean) {
  const response = await apiClient.patch<{ data: Registration }>(`/registrations/${id}/attend`, {
    attended,
  });
  return response.data.data;
}
