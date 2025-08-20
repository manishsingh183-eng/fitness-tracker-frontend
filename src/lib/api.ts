import axios from 'axios';

const API_BASE_URL = 'https://localhost:7250';

// Create axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle unauthorized requests
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (username: string, password: string) =>
    api.post('/auth/login', { username, password }),
  register: (username: string, email: string, password: string) =>
    api.post('/auth/register', { username, email, password }),
};

// Workouts API
export const workoutsAPI = {
  create: (data: {
    date: string;
    sets: Array<{
      exerciseName: string;
      reps: number;
      weight: number;
    }>;
  }) => api.post('/workouts', data),
  getAll: () => api.get('/workouts'),
  delete: (id: number) => api.delete(`/workouts/${id}`),
};

// Food logs API
export const foodLogsAPI = {
  create: (data: {
    foodName: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    dateLogged: string;
  }) => api.post('/foodlogs', data),
  getByDate: (date: string) => api.get(`/foodlogs/${date}`),
};