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
  getRecruiterJobs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/jobs/recruiter/my-jobs${query ? `?${query}` : ''}`);
  },
  getRecruiterStats: () => request('/jobs/recruiter/stats'),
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
  getStats: () => request('/applications/stats'),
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
