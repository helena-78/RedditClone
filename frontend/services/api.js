// services/api.js
import axios from 'axios';

const API_BASE_URL = 'https://django-startup-okk.cloud.ut.ee/';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ====================== AUTH ======================

export const registerUser = async (userData) => {
  const response = await api.post('/api/register/', userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post('/api/login/', credentials);
  const { access } = response.data;
  localStorage.setItem('token', access);
  return response.data;
};

export const logoutUser = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('refresh');
  localStorage.removeItem('username');
};

// ====================== POSTS ======================

export const createPost = async (formData) => {
  const response = await api.post('/api/posts/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getPosts = async () => {
  const response = await api.get('/api/posts/');
  return response.data;
};

export const likePost = async (postId) => {
  const response = await api.patch(`/api/posts/${postId}/like/`);
  return response.data;
};

export const dislikePost = async (postId) => {
  const response = await api.patch(`/api/posts/${postId}/dislike/`);
  return response.data;
};

export const changePassword = async (currentPassword, newPassword) => {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('User not authenticated');

  const response = await axios.post(
    'https://django-startup-okk.cloud.ut.ee//api/change-password/',
    {
      current_password: currentPassword,
      new_password: newPassword,
    },
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  return response.data;
};

export const togglePrivacy = async (postId) => {
  const token = localStorage.getItem('token');
  const res = await axios.post(
    `https://django-startup-okk.cloud.ut.ee//api/posts/${postId}/toggle_privacy/`,
    {},
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};

export const voteOnPost = async (postId, value) => {
  const token = localStorage.getItem('token');
  const res = await axios.post(
    `https://django-startup-okk.cloud.ut.ee//api/posts/${postId}/vote/`,
    { value },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return res.data;
};
