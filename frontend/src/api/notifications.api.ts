import { apiClient } from './client';
import { ApiResponse, AppNotification, NotificationType, UserRole } from '../types/api';

export async function fetchNotifications(page: number, limit: number, isRead?: boolean) {
  const response = await apiClient.get<ApiResponse<AppNotification[]>>('/notifications', {
    params: { page, limit, isRead },
  });
  return response.data;
}

export async function markNotificationRead(id: string) {
  const response = await apiClient.patch<{ data: AppNotification }>(`/notifications/${id}/read`);
  return response.data.data;
}

export async function markAllNotificationsRead() {
  await apiClient.patch('/notifications/read-all');
}

export async function deleteNotification(id: string) {
  await apiClient.delete(`/notifications/${id}`);
}

export interface SendNotificationPayload {
  title: string;
  message: string;
  type: NotificationType;
  targetRole?: UserRole;
  userIds?: string[];
}

export async function sendGroupNotification(payload: SendNotificationPayload) {
  const response = await apiClient.post<{ data: { sentCount: number } }>(
    '/notifications/send',
    payload,
  );
  return response.data.data;
}
