// Create post
const createPost = async (username, content) => {
  const response = await axios.post('/api/posts/', { username, content });
  return response.data;
};

// Get all posts
const getPosts = async () => {
  const response = await axios.get('/api/posts/');
  return response.data;
};

// Like post
const likePost = async (postId) => {
  const response = await axios.patch(`/api/posts/${postId}/like/`);
  return response.data;
};

// Dislike post
const dislikePost = async (postId) => {
  const response = await axios.patch(`/api/posts/${postId}/dislike/`);
  return response.data;
};