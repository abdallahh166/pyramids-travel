import { api } from './api';
import type { LoginRequest, LoginResponse, User } from '../types/auth.types';
import type { ApiResponse } from '../types/api.types';

export const authService = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<any, ApiResponse<LoginResponse>>('/auth/login', data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  refresh: async (refreshToken: string): Promise<LoginResponse> => {
    const response = await api.post<any, ApiResponse<LoginResponse>>('/auth/refresh', { refreshToken });
    return response.data;
  },

  validateToken: async (): Promise<User> => {
    const response = await api.get<any, ApiResponse<User>>('/auth/validate');
    return response.data;
  },
};
