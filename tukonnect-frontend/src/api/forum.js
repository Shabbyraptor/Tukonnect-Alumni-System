import api from './axios';
import requestCache from '../utils/requestCache';

// Forum API service
export const forumAPI = {
  // Get all threads
  getThreads: async (params = {}) => {
    const response = await api.get('/forum/threads/', { params });
    return response.data;
  },

  // Get thread details
  getThread: async (threadId) => {
    const response = await api.get(`/forum/threads/${threadId}/`);
    return response.data;
  },

  // Create new thread
  createThread: async (threadData) => {
    const response = await api.post('/forum/threads/create/', threadData);
    return response.data;
  },

  // Update thread
  updateThread: async (threadId, threadData) => {
    const response = await api.patch(`/forum/threads/${threadId}/update/`, threadData);
    return response.data;
  },

  // Delete thread
  deleteThread: async (threadId) => {
    const response = await api.delete(`/forum/threads/${threadId}/delete/`);
    return response.data;
  },

  // Get thread posts
  getThreadPosts: async (threadId, params = {}) => {
    const response = await api.get(`/forum/threads/${threadId}/posts/`, { params });
    return response.data;
  },

  // Create new post
  createPost: async (postData) => {
    const response = await api.post('/forum/posts/create/', postData);
    return response.data;
  },

  // Update post
  updatePost: async (postId, postData) => {
    const response = await api.patch(`/forum/posts/${postId}/update/`, postData);
    return response.data;
  },

  // Delete post
  deletePost: async (postId) => {
    const response = await api.delete(`/forum/posts/${postId}/delete/`);
    return response.data;
  },

  // Like/Unlike thread
  toggleThreadLike: async (threadId) => {
    const response = await api.post(`/forum/threads/${threadId}/like/`);
    return response.data;
  },

  // Like/Unlike post
  togglePostLike: async (threadId, postId) => {
    const response = await api.post(`/forum/threads/${threadId}/posts/${postId}/like/`);
    return response.data;
  },

  // Get thread categories
  getCategories: async () => {
    const response = await api.get('/forum/categories/');
    return response.data;
  },

  // Get thread tags
  getTags: async () => {
    const response = await api.get('/forum/tags/');
    return response.data;
  },

  // Search threads
  searchThreads: async (searchParams) => {
    const response = await api.get('/forum/search/', { params: searchParams });
    return response.data;
  },

  // Get user's threads (only works for authenticated user)
  getUserThreads: async (params = {}) => {
    const response = await api.get('/forum/my-threads/', { params });
    return response.data;
  },

  // Get user's posts (only works for authenticated user)
  getUserPosts: async (params = {}) => {
    const response = await api.get('/forum/my-posts/', { params });
    return response.data;
  },

  // Get forum statistics
  getStats: async () => {
    return requestCache.get('forum-stats', async () => {
      const response = await api.get('/forum/stats/');
      return response.data;
    });
  },

  // Get popular threads
  getPopularThreads: async (params = {}) => {
    const response = await api.get('/forum/popular/', { params });
    return response.data;
  },

  // Get recent threads
  getRecentThreads: async (params = {}) => {
    const response = await api.get('/forum/recent/', { params });
    return response.data;
  },

  // Pin/Unpin thread
  toggleThreadPin: async (threadId) => {
    const response = await api.post(`/forum/threads/${threadId}/pin/`);
    return response.data;
  },

  // Lock/Unlock thread
  toggleThreadLock: async (threadId) => {
    const response = await api.post(`/forum/threads/${threadId}/lock/`);
    return response.data;
  },

  // Report thread
  reportThread: async (threadId, reportData) => {
    const response = await api.post(`/forum/threads/${threadId}/report/`, reportData);
    return response.data;
  },

  // Report post
  reportPost: async (threadId, postId, reportData) => {
    const response = await api.post(`/forum/threads/${threadId}/posts/${postId}/report/`, reportData);
    return response.data;
  }
};

export default forumAPI;
