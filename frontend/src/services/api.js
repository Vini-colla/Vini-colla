import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${BACKEND_URL}/api`;

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    throw error;
  }
);

// Dashboard API
export const dashboardAPI = {
  getDashboard: () => api.get('/dashboard'),
  getAnalytics: () => api.get('/analytics'),
};

// Transactions API
export const transactionsAPI = {
  getAll: (params = {}) => api.get('/transacoes', { params }),
  getById: (id) => api.get(`/transacoes/${id}`),
  create: (data) => api.post('/transacoes', data),
  update: (id, data) => api.put(`/transacoes/${id}`, data),
  delete: (id) => api.delete(`/transacoes/${id}`),
  getSummary: () => api.get('/transacoes/resumo/dashboard'),
};

// Investments API
export const investmentsAPI = {
  getAll: () => api.get('/investimentos'),
  getById: (id) => api.get(`/investimentos/${id}`),
  create: (data) => api.post('/investimentos', data),
  update: (id, data) => api.put(`/investimentos/${id}`, data),
  delete: (id) => api.delete(`/investimentos/${id}`),
  calculate: (data) => api.post('/investimentos/calculadora', data),
  getSummary: () => api.get('/investimentos/resumo/dashboard'),
};

// Goals API
export const goalsAPI = {
  getAll: () => api.get('/metas'),
  getById: (id) => api.get(`/metas/${id}`),
  create: (data) => api.post('/metas', data),
  update: (id, data) => api.put(`/metas/${id}`, data),
  delete: (id) => api.delete(`/metas/${id}`),
  getSummary: () => api.get('/metas/resumo/dashboard'),
};

// Profile API
export const profileAPI = {
  get: () => api.get('/perfil'),
  create: (data) => api.post('/perfil', data),
  update: (data) => api.put('/perfil', data),
  delete: () => api.delete('/perfil'),
  getSummary: () => api.get('/perfil/resumo'),
  getRecommendations: () => api.get('/perfil/recomendacoes'),
  getIncomeOpportunities: () => api.get('/perfil/oportunidades'),
};

// AI API
export const aiAPI = {
  askQuestion: (data) => api.post('/dicas/pergunta', data),
  getPersonalizedTips: () => api.get('/dicas/personalizadas'),
  getQuickTips: () => api.get('/dicas/rapidas'),
  analyzeProfile: () => api.get('/perfil/analise'),
  simulateStrategy: (data) => api.post('/estrategias/simular', data),
};

// Health check
export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;