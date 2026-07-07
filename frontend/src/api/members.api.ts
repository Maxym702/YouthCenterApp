import { apiClient } from './client';
import { ApiResponse, Member, MemberStatus, MembershipType, Registration } from '../types/api';

export interface MembersQuery {
  page: number;
  limit: number;
  status?: MemberStatus;
  membershipType?: MembershipType;
  search?: string;
}

export async function fetchMembers(query: MembersQuery) {
  const response = await apiClient.get<ApiResponse<Member[]>>('/members', { params: query });
  return response.data;
}

export async function fetchMember(id: string) {
  const response = await apiClient.get<{ data: Member }>(`/members/${id}`);
  return response.data.data;
}

export async function fetchMemberEvents(id: string) {
  const response = await apiClient.get<{ data: Registration[] }>(`/members/${id}/events`);
  return response.data.data;
}

export interface CreateMemberPayload {
  userId: string;
  firstName: string;
  lastName: string;
  birthDate?: string;
  phone?: string;
  membershipType: MembershipType;
  joinedAt: string;
  expiresAt?: string;
}

export async function createMember(payload: CreateMemberPayload) {
  const response = await apiClient.post<{ data: Member }>('/members', payload);
  return response.data.data;
}

export async function updateMember(id: string, payload: Partial<CreateMemberPayload>) {
  const response = await apiClient.patch<{ data: Member }>(`/members/${id}`, payload);
  return response.data.data;
}

export async function updateMemberStatus(id: string, status: MemberStatus) {
  const response = await apiClient.patch<{ data: Member }>(`/members/${id}/status`, { status });
  return response.data.data;
}

export async function deleteMember(id: string) {
  await apiClient.delete(`/members/${id}`);
}
