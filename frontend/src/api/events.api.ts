import { apiClient } from './client';
import { ApiResponse, EventItem, EventStatus, Registration } from '../types/api';

export interface EventsQuery {
  page: number;
  limit: number;
  status?: EventStatus;
  search?: string;
  from?: string;
  to?: string;
}

export async function fetchEvents(query: EventsQuery) {
  const response = await apiClient.get<ApiResponse<EventItem[]>>('/events', { params: query });
  return response.data;
}

export async function fetchEvent(id: string) {
  const response = await apiClient.get<{ data: EventItem }>(`/events/${id}`);
  return response.data.data;
}

export async function fetchEventRegistrations(id: string) {
  const response = await apiClient.get<{ data: Registration[] }>(`/events/${id}/registrations`);
  return response.data.data;
}

export interface CreateEventPayload {
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  location?: string;
  maxParticipants: number;
}

export async function createEvent(payload: CreateEventPayload) {
  const response = await apiClient.post<{ data: EventItem }>('/events', payload);
  return response.data.data;
}

export async function updateEvent(id: string, payload: Partial<CreateEventPayload>) {
  const response = await apiClient.patch<{ data: EventItem }>(`/events/${id}`, payload);
  return response.data.data;
}

export async function updateEventStatus(id: string, status: EventStatus) {
  const response = await apiClient.patch<{ data: EventItem }>(`/events/${id}/status`, { status });
  return response.data.data;
}

export async function deleteEvent(id: string) {
  await apiClient.delete(`/events/${id}`);
}

export interface PublicUpcomingEvent {
  id: string;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string;
  location: string | null;
  status: EventStatus;
  availableSeats: number;
}

export async function fetchPublicUpcomingEvents() {
  const response = await apiClient.get<{ data: PublicUpcomingEvent[] }>('/events/public/upcoming');
  return response.data.data;
}
