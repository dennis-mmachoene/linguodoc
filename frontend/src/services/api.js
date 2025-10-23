// src/services/api.js
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 120000, // 2 minutes for translation operations
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    // Get Clerk session token
    const token = await window.Clerk?.session?.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'An error occurred';
    return Promise.reject({ message, status: error.response?.status });
  }
);

// Auth API
export const authAPI = {
  validateSession: () => api.get('/auth/validate'),
  getCurrentUser: () => api.get('/auth/user'),
};

// Upload API
export const uploadAPI = {
  uploadFile: (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    
    return api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
  },
  extractContent: (fileId) => api.post('/upload/extract', { fileId }),
};

// Translation API
export const translationAPI = {
  translateDocument: (data) => api.post('/translate', data),
  getTranslation: (id) => api.get(`/translate/${id}`),
};

// History API
export const historyAPI = {
  getHistory: (params) => api.get('/history', { params }),
  getStats: () => api.get('/history/stats'),
  deleteTranslation: (id) => api.delete(`/history/${id}`),
  downloadTranslation: (id) => api.get(`/download/${id}`, {
    responseType: 'blob',
  }),
};

export default api;