import { api } from './api';
import type { Destination } from '../types/package.types';
import type { ApiResponse } from '../types/api.types';

export const destinationService = {
  getActive: async (): Promise<Destination[]> => {
    const response = await api.get<unknown, ApiResponse<Destination[]>>('/destinations/active');
    return response.data || [];
  },
};
