import axios from 'axios';
import { STORAGE_KEYS } from '../constants/textos';

export const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para injetar o Token JWT e a Empresa Ativa em cada requisição
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const empresaAtivaId = localStorage.getItem(STORAGE_KEYS.EMPRESA_ATIVA_ID);
    if (empresaAtivaId) {
      config.headers['X-Empresa-Id'] = empresaAtivaId;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Interceptor para capturar 401 (não autorizado) e redirecionar para login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem(STORAGE_KEYS.EMPRESA_ATIVA);
      localStorage.removeItem(STORAGE_KEYS.EMPRESA_ATIVA_ID);
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);
