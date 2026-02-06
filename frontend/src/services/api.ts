import axios from 'axios';
import Cookies from 'js-cookie';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = Cookies.get('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const apiService = {
  // Auth
  login: async (username: string, password: string) => {
    const response = await api.post('/api/auth/login', { username, password });
    return response.data;
  },

  // Dashboard
  getDashboardStats: async () => {
    const response = await api.get('/api/dashboard/stats');
    return response.data;
  },

  // Users
  getUsers: async () => {
    const response = await api.get('/api/users');
    return response.data;
  },

  getUserDetail: async (userId: string) => {
    const response = await api.get(`/api/users/${userId}`);
    return response.data;
  },

  // Alerts
  getAlerts: async () => {
    const response = await api.get('/api/alerts');
    return response.data;
  },

  // Events
  sendEvent: async (eventData: any) => {
    const response = await api.post('/api/events', eventData);
    return response.data;
  },

  // Settings
  getSettings: async () => {
    const response = await api.get('/api/settings');
    return response.data;
  },

  updateSettings: async (settings: any) => {
    const response = await api.post('/api/settings', settings);
    return response.data;
  },
};
