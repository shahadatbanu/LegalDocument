import axios, { AxiosInstance } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const api: AxiosInstance = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('lexova_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/me', data),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data: any) => api.post('/auth/reset-password', data)
};

export const documentsAPI = {
  list: () => api.get('/documents'),
  create: (data: any) => api.post('/documents', data),
  get: (id: string) => api.get(`/documents/${id}`),
  update: (id: string, data: any) => api.put(`/documents/${id}`, data),
  delete: (id: string) => api.delete(`/documents/${id}`)
};

export const bookingsAPI = {
  list: () => api.get('/bookings'),
  create: (data: any) => api.post('/bookings', data),
  get: (id: string) => api.get(`/bookings/${id}`),
  update: (id: string, data: any) => api.put(`/bookings/${id}`, data),
  cancel: (id: string) => api.post(`/bookings/${id}/cancel`, {})
};

export const lawyersAPI = {
  list: (params: any = {}) => api.get('/lawyers', { params }),
  get: (id: string) => api.get(`/lawyers/${id}`)
};

export const templatesAPI = {
  list: (params: any = {}) => api.get('/templates', { params }),
  get: (id: string) => api.get(`/templates/${id}`)
};

export default api;
