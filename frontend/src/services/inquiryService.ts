import { api } from './api';
import type { CreateInquiryPayload } from '../types/inquiry.types';
import type { ApiResponse } from '../types/api.types';

export const inquiryService = {
  create: async (data: CreateInquiryPayload): Promise<{ id: number; status: string }> => {
    const response = await api.post<any, ApiResponse<{ id: number; status: string }>>('/inquiries', data);
    return response.data;
  },
};
