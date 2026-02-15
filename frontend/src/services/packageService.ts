import { api } from './api';
import type { Package, PackageFilters, PaginatedResponse } from '../types/package.types';
import type { ApiResponse } from '../types/api.types';

export const packageService = {
  getAll: async (filters: PackageFilters): Promise<PaginatedResponse<Package>> => {
    const response = await api.get<any, ApiResponse<PaginatedResponse<Package>>>('/packages', { params: filters });
    return response.data;
  },

  getById: async (id: number): Promise<Package> => {
    const response = await api.get<any, ApiResponse<Package>>(`/packages/${id}`);
    return response.data;
  },

  getBySlug: async (slug: string): Promise<Package> => {
    const response = await api.get<any, ApiResponse<Package>>(`/packages/slug/${slug}`);
    return response.data;
  },

  getFeatured: async (count = 6): Promise<Package[]> => {
    const response = await api.get<any, ApiResponse<Package[]>>('/packages/featured', { params: { count } });
    return response.data;
  },
};
