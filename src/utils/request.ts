import axios from 'axios';
import { ElMessage } from 'element-plus';

const service = axios.create({
  baseURL: '', // Use proxy
  timeout: 10000,
});

// Request interceptor
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
service.interceptors.response.use(
  (response) => {
    const res = response.data;
    // In SysUserController.login, the token is in the header, but Result.success might also be used.
    // Let's check the header for token on login if needed, or if the back-end returns it in data.
    // Based on SysUserController.java: response.setHeader("Authorization", "Bearer " + token);
    // So we might need to check headers here.
    
    if (response.headers.authorization) {
        const token = response.headers.authorization.replace('Bearer ', '');
        localStorage.setItem('token', token);
    }

    if (res.code === 200) {
      return res.data;
    } else {
      ElMessage.error(res.message || 'Error');
      if (res.code === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      return Promise.reject(new Error(res.message || 'Error'));
    }
  },
  (error) => {
    ElMessage.error(error.message || 'Network Error');
    return Promise.reject(error);
  }
);

export default service;
