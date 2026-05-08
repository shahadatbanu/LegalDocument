/**
 * API CLIENT — All calls to Lexova backend.
 * No Stripe, no OpenAI. Everything handled server-side locally.
 */
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lexova_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('lexova_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ── Auth ──────────────────────────────────────────────────────────
export const authAPI = {
  register:       (data)         => api.post('/auth/register', data),
  login:          (data)         => api.post('/auth/login', data),
  getMe:          ()             => api.get('/auth/me'),
  updateProfile:  (data)         => api.put('/auth/update-profile', data),
  changePassword: (data)         => api.put('/auth/change-password', data),
  forgotPassword: (data)         => api.post('/auth/forgot-password', data),
  resetPassword:  (token, data)  => api.put(`/auth/reset-password/${token}`, data),
  verifyEmail:    (token)        => api.get(`/auth/verify-email/${token}`),
};

// ── Documents ─────────────────────────────────────────────────────
export const documentsAPI = {
  list:      (params) => api.get('/documents', { params }),
  get:       (id)     => api.get(`/documents/${id}`),
  create:    (data)   => api.post('/documents', data),
  update:    (id, data) => api.put(`/documents/${id}`, data),
  delete:    (id)     => api.delete(`/documents/${id}`),
  exportPDF: (id)     => api.get(`/documents/${id}/export-pdf`, { responseType: 'blob' }),
  share:     (id, data) => api.post(`/documents/${id}/share`, data),
};

// ── Templates ─────────────────────────────────────────────────────
export const templatesAPI = {
  list: (params) => api.get('/templates', { params }),
  get:  (id)     => api.get(`/templates/${id}`),
};

// ── E-Signature ───────────────────────────────────────────────────
export const esignAPI = {
  sendForSignature: (id, data)        => api.post(`/esign/${id}/send`, data),
  getSigningDoc:    (id, token)        => api.get(`/esign/sign/${id}/${token}`),
  sign:             (id, token, data)  => api.post(`/esign/sign/${id}/${token}`, data),
  decline:          (id, token, data)  => api.post(`/esign/decline/${id}/${token}`, data),
  getAuditTrail:    (id)              => api.get(`/esign/${id}/audit-trail`),
};

// ── Lawyers ───────────────────────────────────────────────────────
export const lawyersAPI = {
  list:          (params)  => api.get('/lawyers', { params }),
  get:           (id)      => api.get(`/lawyers/${id}`),
  search:        (params)  => api.get('/lawyers/search', { params }),
  getAvailability:(id, date)=> api.get(`/lawyers/${id}/availability`, { params: { date } }),
  createProfile: (data)    => api.post('/lawyers/profile', data),
  updateProfile: (data)    => api.put('/lawyers/profile', data),
};

// ── Bookings ──────────────────────────────────────────────────────
export const bookingsAPI = {
  list:         ()           => api.get('/bookings'),
  get:          (id)         => api.get(`/bookings/${id}`),
  create:       (data)       => api.post('/bookings', data),
  updateStatus: (id, status) => api.put(`/bookings/${id}/status`, { status }),
};

// ── Chat ──────────────────────────────────────────────────────────
export const chatAPI = {
  getConversations:  ()             => api.get('/chat/conversations'),
  createConversation:(data)         => api.post('/chat/conversations', data),
  getMessages:       (convId)       => api.get(`/chat/${convId}/messages`),
  sendMessage:       (convId, data) => api.post(`/chat/${convId}/messages`, data),
};

// ── Payments (local — no Stripe) ──────────────────────────────────
export const paymentsAPI = {
  getPlans:       ()        => api.get('/payments/plans'),
  subscribe:      (data)    => api.post('/payments/subscribe', data),
  cancel:         ()        => api.post('/payments/cancel'),
  recordPayment:  (data)    => api.post('/payments/payment-intent', data),
  getHistory:     ()        => api.get('/payments/history'),
};

// ── AI Assistant (built-in knowledge base) ────────────────────────
export const aiAPI = {
  chat:            (data)    => api.post('/ai/chat', data),
  analyze:         (data)    => api.post('/ai/analyze', data),
  suggestDocuments:(data)    => api.post('/ai/suggest-documents', data),
  getLegalInfo:    (params)  => api.get('/ai/legal-info', { params }),
};

// ── Admin ─────────────────────────────────────────────────────────
export const adminAPI = {
  getDashboard: ()              => api.get('/admin/dashboard'),
  getUsers:     (params)        => api.get('/admin/users', { params }),
  blockUser:    (id, blocked)   => api.put(`/admin/users/${id}/block`, { blocked }),
  verifyLawyer: (id, data)      => api.put(`/admin/lawyers/${id}/verify`, data),
  getRevenue:   (params)        => api.get('/admin/revenue', { params }),
};

// ── Business Registration ─────────────────────────────────────────
export const businessAPI = {
  list:   ()         => api.get('/business'),
  get:    (id)       => api.get(`/business/${id}`),
  create: (data)     => api.post('/business', data),
  update: (id, data) => api.put(`/business/${id}`, data),
};

// ── File Upload ───────────────────────────────────────────────────
export const storageAPI = {
  upload: (file, onProgress) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/storage/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: onProgress,
    });
  },
};
