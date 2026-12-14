import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_BLOG_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:3001');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json'
  }
});

const normalizeError = (error, fallbackMsg) => {
  if (error.code === 'ERR_NETWORK' || !error.response) {
    return new Error(
      `Cannot connect to JSON Server REST API at ${API_BASE_URL}/blogs. Ensure JSON Server is running ("npm run server" or "npm run dev").`
    );
  }
  const serverMessage =
    error.response?.data?.message || error.response?.statusText || fallbackMsg;
  return new Error(`API Error (${error.response.status}): ${serverMessage}`);
};

export const fetchAllBlogs = async () => {
  try {
    const response = await apiClient.get('/blogs');
    const list = Array.isArray(response.data) ? response.data : [];
    return list.sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  } catch (error) {
    throw normalizeError(error, 'Failed to fetch blog posts.');
  }
};

export const fetchBlogById = async (id) => {
  try {
    const response = await apiClient.get(`/blogs/${id}`);
    return response.data;
  } catch (error) {
    throw normalizeError(error, 'Failed to fetch selected blog post.');
  }
};

export const createBlogPost = async (blogData) => {
  try {
    const response = await apiClient.post('/blogs', blogData);
    return response.data;
  } catch (error) {
    throw normalizeError(error, 'Failed to create blog post.');
  }
};

export const updateBlogPost = async (id, blogData) => {
  try {
    const response = await apiClient.put(`/blogs/${id}`, blogData);
    return response.data;
  } catch (error) {
    throw normalizeError(error, 'Failed to update blog post.');
  }
};

export const deleteBlogPost = async (id) => {
  try {
    await apiClient.delete(`/blogs/${id}`);
    return id;
  } catch (error) {
    throw normalizeError(error, 'Failed to delete blog post.');
  }
};
