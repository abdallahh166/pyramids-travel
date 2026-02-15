import { api } from './api';
import type { Inquiry } from '../types/inquiry.types';
import type { ApiResponse } from '../types/api.types';
import type { PaginatedResponse } from '../types/package.types';

export const adminInquiryService = {
  getAll: async (filters: Record<string, unknown>): Promise<PaginatedResponse<Inquiry>> => {
    const response = await api.get<unknown, ApiResponse<PaginatedResponse<Inquiry>>>('/inquiries', { params: filters });
    return response.data;
  },

  getById: async (id: number): Promise<Inquiry> => {
    const response = await api.get<unknown, ApiResponse<Inquiry>>(`/inquiries/${id}`);
    return response.data;
  },

  updateStatus: async (id: number, status: string): Promise<Inquiry> => {
    const response = await api.patch<unknown, ApiResponse<Inquiry>>(`/inquiries/${id}/status`, { status });
    return response.data;
  },

  updatePriority: async (id: number, priority: string): Promise<Inquiry> => {
    const response = await api.patch<unknown, ApiResponse<Inquiry>>(`/inquiries/${id}/priority`, { priority });
    return response.data;
  },

  assignInquiry: async (id: number, assignedToUserId: number | null): Promise<Inquiry> => {
    const response = await api.patch<unknown, ApiResponse<Inquiry>>(`/inquiries/${id}/assign`, { assignedToUserId });
    return response.data;
  },

  addNotes: async (id: number, adminNotes: string): Promise<Inquiry> => {
    const response = await api.patch<unknown, ApiResponse<Inquiry>>(`/inquiries/${id}/notes`, { adminNotes });
    return response.data;
  },

  respond: async (id: number, responseMessage: string): Promise<Inquiry> => {
    const response = await api.post<unknown, ApiResponse<Inquiry>>(`/inquiries/${id}/respond`, { responseMessage });
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/inquiries/${id}`);
  },
};
