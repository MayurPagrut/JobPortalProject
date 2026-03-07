const API_BASE = 'http://localhost:3000/api';

// Helper to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

// Helper to get auth headers for file uploads (no Content-Type — let browser set it)
const getAuthHeadersMultipart = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Generic request handler
const request = async (endpoint, options = {}) => {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: getAuthHeaders(),
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
};

// ── Auth ──
export const authAPI = {
  login: (credentials) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getMe: () => request('/auth/me'),
};

// ── Jobs ──
export const jobsAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/jobs${query ? `?${query}` : ''}`);
  },
  getById: (id) => request(`/jobs/${id}`),
  create: (jobData) =>
    request('/jobs', { method: 'POST', body: JSON.stringify(jobData) }),
  update: (id, jobData) =>
    request(`/jobs/${id}`, { method: 'PUT', body: JSON.stringify(jobData) }),
  delete: (id) => request(`/jobs/${id}`, { method: 'DELETE' }),
  close: (id) => request(`/jobs/${id}/close`, { method: 'PUT' }),
  getRecruiterJobs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/jobs/recruiter/my-jobs${query ? `?${query}` : ''}`);
  },
  getRecruiterStats: () => request('/jobs/recruiter/stats'),
  getRecentApplications: () => request('/jobs/recruiter/recent-applications'),
  getRecommended: () => request('/jobs/recommended'),
};

// ── Applications ──
export const applicationsAPI = {
  apply: (applicationData) =>
    request('/applications', { method: 'POST', body: JSON.stringify(applicationData) }),
  getMyApplications: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/applications/my-applications${query ? `?${query}` : ''}`);
  },
  getById: (id) => request(`/applications/${id}`),
  getJobApplications: (jobId, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/applications/job/${jobId}${query ? `?${query}` : ''}`);
  },
  updateStatus: (id, statusData) =>
    request(`/applications/${id}/status`, { method: 'PUT', body: JSON.stringify(statusData) }),
  withdraw: (id) => request(`/applications/${id}`, { method: 'DELETE' }),
  getStats: () => request('/applications/stats/me'),
  bulkUpdateStatus: (data) =>
    request('/applications/bulk-status', { method: 'PUT', body: JSON.stringify(data) }),
  addNote: (id, notes) =>
    request(`/applications/${id}/notes`, { method: 'PUT', body: JSON.stringify({ notes }) }),
};

// ── Users ──
export const usersAPI = {
  getProfile: () => request('/users/profile/me'),
  updateProfile: (profileData) =>
    request('/users/profile/me', { method: 'PUT', body: JSON.stringify(profileData) }),
  changePassword: (passwordData) =>
    request('/users/profile/change-password', { method: 'PUT', body: JSON.stringify(passwordData) }),
};

// ── Upload ──
export const uploadAPI = {
  uploadResume: async (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    const res = await fetch(`${API_BASE}/upload/resume`, {
      method: 'POST',
      headers: getAuthHeadersMultipart(),
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Upload failed');
    return data;
  },
};

// ── Saved Jobs ──
export const savedJobsAPI = {
  save: (jobId) => request(`/saved-jobs/${jobId}`, { method: 'POST' }),
  unsave: (jobId) => request(`/saved-jobs/${jobId}`, { method: 'DELETE' }),
  getAll: () => request('/saved-jobs'),
  check: (jobId) => request(`/saved-jobs/check/${jobId}`),
};

// ── Messaging ──
export const messagingAPI = {
  getConversations: () => request('/conversations'),
  getOrCreate: (data) =>
    request('/conversations', { method: 'POST', body: JSON.stringify(data) }),
  getMessages: (convId) => request(`/conversations/${convId}/messages`),
  sendMessage: (convId, content) =>
    request(`/conversations/${convId}/messages`, { method: 'POST', body: JSON.stringify({ content }) }),
  getUnreadCount: () => request('/messages/unread-count'),
};

// ── Notifications ──
export const notificationsAPI = {
  getAll: () => request('/notifications'),
  markRead: (id) => request(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllRead: () => request('/notifications/read-all', { method: 'PUT' }),
  getUnreadCount: () => request('/notifications/unread-count'),
};

// ── Job Alerts ──
export const jobAlertsAPI = {
  getAll: () => request('/job-alerts'),
  create: (data) => request('/job-alerts', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/job-alerts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/job-alerts/${id}`, { method: 'DELETE' }),
};

// ── Companies ──
export const companyAPI = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/companies${q ? `?${q}` : ''}`);
  },
  getPublic: (name) => request(`/companies/${encodeURIComponent(name)}`),
  getMyProfile: () => request('/companies/recruiter/me'),
  saveProfile: (data) =>
    request('/companies/recruiter/me', { method: 'POST', body: JSON.stringify(data) }),
};
