import axios from 'axios';

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL ||
  process.env.REACT_APP_API_URL ||
  'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const submitReport = async (reportData) => {
  const response = await api.post('/report', reportData);
  return response.data;
};

export const uploadReports = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post('/reports/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getJobStatus = async (jobId) => {
  const response = await api.get(`/job-status/${jobId}`);
  return response.data;
};

export const getDashboard = async (month, startMonth = null, endMonth = null) => {
  const token = localStorage.getItem('adminToken');
  const params = {};
  if (startMonth && endMonth) {
    params.start_month = startMonth;
    params.end_month = endMonth;
  } else if (month) {
    params.month = month;
  }
  
  const response = await api.get('/dashboard', { 
    params,
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return response.data;
};

export const adminLogin = async (username, password) => {
  const response = await api.post('/admin/login', {
    username,
    password,
  });
  return response.data;
};

export const adminLogout = async () => {
  const token = localStorage.getItem('adminToken');
  try {
    await api.post('/admin/logout', {}, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  } catch (error) {
    // Even if logout fails on server, clear local token
    console.error('Logout error:', error);
  } finally {
    localStorage.removeItem('adminToken');
  }
};

export const checkAuth = async () => {
  const token = localStorage.getItem('adminToken');
  if (!token) {
    return { authenticated: false };
  }
  
  const response = await api.get('/admin/check-auth', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return response.data;
};

export default api;

