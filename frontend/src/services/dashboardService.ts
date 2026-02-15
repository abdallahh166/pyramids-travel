import { api } from './api';
import type { ApiResponse } from '../types/api.types';
import type { DashboardStats } from '../types/auth.types';

export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    const [inquiryStatsRes, packagesRes, recentInquiriesRes] = await Promise.all([
      api.get<unknown, ApiResponse<InquiryStatistics>>('/inquiries/statistics'),
      api.get<unknown, ApiResponse<PaginatedPackages>>('/packages', { params: { page: 1, pageSize: 1 } }),
      api.get<unknown, ApiResponse<PaginatedInquiries>>('/inquiries', { params: { page: 1, pageSize: 5 } }),
    ]);

    const inquiryStats = inquiryStatsRes.data;
    const packagesData = packagesRes.data;
    const recentData = recentInquiriesRes.data;

    // Compute total views - fetch packages with larger page size to sum viewCount
    let totalViews = 0;
    try {
      const allPackagesRes = await api.get<unknown, ApiResponse<PaginatedPackages>>('/packages', {
        params: { page: 1, pageSize: 500 },
      });
      totalViews = (allPackagesRes.data?.items || []).reduce((sum, p) => sum + (p.viewCount || 0), 0);
    } catch {
      totalViews = 0;
    }

    return {
      activePackages: packagesData?.totalCount ?? 0,
      totalInquiries: inquiryStats?.totalInquiries ?? 0,
      newInquiries: inquiryStats?.newInquiries ?? 0,
      totalViews,
      recentInquiries: (recentData?.items || []).map((inq) => ({
        id: inq.id,
        fullName: inq.fullName,
        email: inq.email,
        packageTitle: inq.packageTitleEn || null,
        createdAt: inq.createdAt,
        status: inq.status || 'New',
      })),
    };
  },
};

interface InquiryStatistics {
  totalInquiries: number;
  newInquiries: number;
  inProgressInquiries: number;
  respondedInquiries: number;
  closedInquiries: number;
}

interface PaginatedPackages {
  items: Array<{ viewCount?: number }>;
  totalCount: number;
}

interface PaginatedInquiries {
  items: Array<{
    id: number;
    fullName: string;
    email: string;
    packageTitleEn?: string;
    createdAt: string;
    status?: string;
  }>;
}
