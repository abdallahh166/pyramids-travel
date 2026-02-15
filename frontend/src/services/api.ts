import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

/** Plain axios for refresh call only (avoids interceptor loop). */
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const isLoginRequest = error.config?.url?.includes('/auth/login');
    const isRefreshRequest = error.config?.url?.includes('/auth/refresh');
    if (error.response?.status === 401 && !isLoginRequest && !isRefreshRequest) {
      const refreshToken = localStorage.getItem('refreshToken');
      const retried = (error.config as { __retriedRefresh?: boolean })?.__retriedRefresh;
      if (refreshToken && !retried) {
        try {
          const res = await refreshClient.post<{ success: boolean; data?: { token: string; refreshToken?: string } }>(
            '/auth/refresh',
            { refreshToken }
          );
          const body = res.data;
          if (body?.data?.token) {
            localStorage.setItem('token', body.data.token);
            if (body.data.refreshToken) localStorage.setItem('refreshToken', body.data.refreshToken);
            (error.config as { __retriedRefresh?: boolean }).__retriedRefresh = true;
            error.config.headers.Authorization = `Bearer ${body.data.token}`;
            return api.request(error.config);
          }
        } catch {
          // Refresh failed; fall through to clear and redirect
        }
      }
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);
