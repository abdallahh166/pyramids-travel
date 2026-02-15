export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  expiresAt: string;
  user: User;
}

export interface DashboardStats {
  activePackages: number;
  totalInquiries: number;
  newInquiries: number;
  totalViews: number;
  recentInquiries: RecentInquiry[];
}

export interface RecentInquiry {
  id: number;
  fullName: string;
  email: string;
  packageTitle: string;
  createdAt: string;
  status: string;
}
