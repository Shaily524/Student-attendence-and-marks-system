import axios from 'axios';

const api = axios.create({
  // baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
baseURL: "/api/v1",
  headers: { 'Content-Type': 'application/json' },
});

// Attach token from localStorage on every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ─── Auth ────────────────────────────────
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// ─── Admin ───────────────────────────────
export const adminAPI = {
  // Students
  createStudent: (data) => api.post('/admin/students', data),
  getStudents: (params) => api.get('/admin/students', { params }),
  updateStudent: (id, data) => api.put(`/admin/students/${id}`, data),
  deleteStudent: (id) => api.delete(`/admin/students/${id}`),

  // Teachers
  createTeacher: (data) => api.post('/admin/teachers', data),
  getTeachers: () => api.get('/admin/teachers'),
  deleteTeacher: (id) => api.delete(`/admin/teachers/${id}`),

  // Classes
  createClass: (data) => api.post('/admin/classes', data),
  getClasses: () => api.get('/admin/classes'),
  updateClass: (id, data) => api.put(`/admin/classes/${id}`, data),
  deleteClass: (id) => api.delete(`/admin/classes/${id}`),

  // Subjects
  createSubject: (data) => api.post('/admin/subjects', data),
  getSubjects: () => api.get('/admin/subjects'),
  updateSubject: (id, data) => api.put(`/admin/subjects/${id}`, data),
  deleteSubject: (id) => api.delete(`/admin/subjects/${id}`),

  // Exams
  createExam: (data) => api.post('/admin/exams', data),
  getExams: () => api.get('/admin/exams'),
  updateExam: (id, data) => api.put(`/admin/exams/${id}`, data),
  deleteExam: (id) => api.delete(`/admin/exams/${id}`),

  // Reports
  getDashboard: () => api.get('/admin/dashboard'),
  getDefaulters: (threshold) => api.get('/admin/defaulters', { params: { threshold } }),
};

// ─── Attendance ──────────────────────────
export const attendanceAPI = {
  mark: (data) => api.post('/attendance', data),
  getAll: (params) => api.get('/attendance', { params }),
  update: (id, data) => api.put(`/attendance/${id}`, data),
  getStudentsForClass: (classId, subjectId) =>
    api.get('/attendance/students', { params: { class: classId, subject: subjectId } }),
  getMy: () => api.get('/attendance/my'),
};

// ─── Marks ───────────────────────────────
export const marksAPI = {
  create: (data) => api.post('/marks', data),
  getAll: (params) => api.get('/marks', { params }),
  update: (id, data) => api.put(`/marks/${id}`, data),
  getMy: (params) => api.get('/marks/my', { params }),
};

// ─── Teacher ─────────────────────────────
export const teacherAPI = {
  getMe: () => api.get('/teacher/me'),
};

// ─── Student ─────────────────────────────
export const studentAPI = {
  getMe: () => api.get('/student/me'),
};
