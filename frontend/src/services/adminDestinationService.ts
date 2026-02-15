import { api } from './api';
import type { Destination, DestinationFilters, PaginatedResponse } from '../types/destination.types';
import type { ApiResponse } from '../types/api.types';

export const adminDestinationService = {
  getAll: async (filters?: DestinationFilters): Promise<Destination[]> => {
    const response = await api.get<any, ApiResponse<Destination[]>>('/destinations', { params: filters });
    return response.data;
  },

  getById: async (id: number): Promise<Destination> => {
    const response = await api.get<any, ApiResponse<Destination>>(`/destinations/${id}`);
    return response.data;
  },

  create: async (data: Partial<Destination>): Promise<Destination> => {
    const response = await api.post<any, ApiResponse<Destination>>('/destinations', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Destination>): Promise<Destination> => {
    const response = await api.put<any, ApiResponse<Destination>>(`/destinations/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/destinations/${id}`);
  },

  toggleActive: async (id: number): Promise<void> => {
    await api.patch(`/destinations/${id}/toggle-active`);
  },
};
