import { api } from './api';
import type { Package, PackageListItem, PackageFilters, PaginatedResponse } from '../types/package.types';
import type { ApiResponse } from '../types/api.types';

export const adminPackageService = {
  getAll: async (filters: PackageFilters): Promise<PaginatedResponse<PackageListItem>> => {
    const response = await api.get<any, ApiResponse<PaginatedResponse<PackageListItem>>>('/packages', { params: filters });
    return response.data;
  },

  create: async (data: Partial<Package>): Promise<Package> => {
    const response = await api.post<any, ApiResponse<Package>>('/packages', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Package>): Promise<Package> => {
    const response = await api.put<any, ApiResponse<Package>>(`/packages/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/packages/${id}`);
  },

  toggleActive: async (id: number): Promise<void> => {
    await api.patch(`/packages/${id}/toggle-active`);
  },
};
