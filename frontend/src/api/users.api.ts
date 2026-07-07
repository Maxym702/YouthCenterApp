import { apiClient } from './client';
import { ApiResponse, User, UserRole } from '../types/api';

export async function fetchMe() {
  const response = await apiClient.get<{ data: User }>('/users/me');
  return response.data.data;
}

export async function fetchUsers(page: number, limit: number) {
  const response = await apiClient.get<ApiResponse<User[]>>('/users', {
    params: { page, limit },
  });
  return response.data;
}

export async function createUser(payload: { email: string; role: UserRole }) {
  const response = await apiClient.post<{ data: User }>('/users', payload);
  return response.data.data;
}

export async function updateUser(id: string, payload: Partial<{ email: string; role: UserRole; isActive: boolean }>) {
  const response = await apiClient.patch<{ data: User }>(`/users/${id}`, payload);
  return response.data.data;
}

export async function deactivateUser(id: string) {
  await apiClient.delete(`/users/${id}`);
}
