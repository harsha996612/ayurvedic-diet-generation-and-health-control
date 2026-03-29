import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ayurveda-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses (expired/invalid token)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ayurveda-token');
      localStorage.removeItem('ayurveda-user');
      localStorage.removeItem('ayurveda-userType');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// ─── Auth APIs ──────────────────────────────────────────────

export const authAPI = {
  // Patient
  registerPatient: (data: { name: string; email: string; password: string; age?: number; gender?: string; hospitalName?: string }) =>
    api.post('/patients/register', data),
  loginPatient: (data: { email: string; password: string }) =>
    api.post('/patients/login', data),
  getPatientProfile: () =>
    api.get('/patients/profile'),
  updatePatientProfile: (data: any) =>
    api.put('/patients/profile', data),

  // Doctor
  registerDoctor: (data: { name: string; email: string; password: string; phone?: string; hospital?: string; hospitalAddress?: string; district?: string; specialties?: string }) =>
    api.post('/doctors/register', data),
  loginDoctor: (data: { email: string; password: string }) =>
    api.post('/doctors/login', data),
  getDoctorProfile: () =>
    api.get('/doctors/profile'),
};

// ─── Patient APIs ───────────────────────────────────────────

export const patientAPI = {
  getAll: () =>
    api.get('/doctors/all').then(() => api.get('/patients/profile')),
  // Doctors can see patients via their appointments/diet-plans
  deletePatient: (id: string) =>
    api.delete(`/patients/${id}`),
  updatePatient: (data: any) =>
    api.put('/patients/profile', data),
};

// ─── Diet Plan APIs ─────────────────────────────────────────

export const dietPlanAPI = {
  create: (data: any) =>
    api.post('/diet-plans', data),
  update: (id: string, data: any) =>
    api.put(`/diet-plans/${id}`, data),
  getByPatient: (patientId: string) =>
    api.get(`/diet-plans/patient/${patientId}`),
  getByDoctor: () =>
    api.get('/diet-plans/doctor'),
};

// ─── Appointment APIs ───────────────────────────────────────

export const appointmentAPI = {
  book: (data: any) =>
    api.post('/appointments/book', data),
  getMy: () =>
    api.get('/appointments/my'),
};

// ─── Report APIs ────────────────────────────────────────────

export const reportAPI = {
  upload: (formData: FormData) =>
    api.post('/reports/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getByPatient: (patientId: string) =>
    api.get(`/reports/patient/${patientId}`),
  getByDoctor: () =>
    api.get('/reports/doctor'),
  updateStatus: (id: string, status: string) =>
    api.put(`/reports/${id}/status`, { status }),
  download: (id: string) =>
    api.get(`/reports/${id}/download`, { responseType: 'blob' }),
};

// ─── Notification APIs ──────────────────────────────────────

export const notificationAPI = {
  create: (data: any) =>
    api.post('/notifications', data),
  getAll: () =>
    api.get('/notifications'),
  markRead: (id: string) =>
    api.put(`/notifications/${id}/read`),
  markAllRead: () =>
    api.put('/notifications/read-all'),
};

export default api;
