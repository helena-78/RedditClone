// services/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

// Create post
export const createPost = async (username, title, content) => {
  const data = { content };

  if (username && username.trim() !== '') {
    data.username = username;
  }

  if (title && title.trim() !== '') {
    data.title = title;
  }

  const response = await axios.post(`${API_BASE_URL}/api/posts/`, data);
  return response.data;
};

// export const createPost = async (username, title, content) => {
//   throw new Error("Test error in creating a post");
// };

// Get all posts
export const getPosts = async () => {
  const response = await axios.get(`${API_BASE_URL}/api/posts/`);
  return response.data;
};

// export const getPosts = async () => {
//   throw new Error('Test error in getPosts');
// };

// Like post
export const likePost = async (postId) => {
  const response = await axios.patch(`${API_BASE_URL}/api/posts/${postId}/like/`);
  return response.data;
};

// export const likePost = async (postId) => {
//   throw new Error('Test error in likePost');
// };

// Dislike post
export const dislikePost = async (postId) => {
  const response = await axios.patch(`${API_BASE_URL}/api/posts/${postId}/dislike/`);
  return response.data;
};
