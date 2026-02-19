import axios from './axios';
import requestCache from '../utils/requestCache';

const articlesAPI = {
  // Get all articles with optional filters
  getArticles: async (params = {}) => {
    try {
      const response = await axios.get('/articles/', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching articles:', error);
      throw error;
    }
  },

  // Get a single article by ID
  getArticle: async (id) => {
    try {
      const response = await axios.get(`/articles/${id}/`);
      return response.data;
    } catch (error) {
      console.error('Error fetching article:', error);
      throw error;
    }
  },

  // Create a new article
  createArticle: async (articleData) => {
    try {
      // Set appropriate headers based on data type
      const config = {};
      if (articleData instanceof FormData) {
        config.headers = {
          'Content-Type': 'multipart/form-data',
        };
      } else {
        config.headers = {
          'Content-Type': 'application/json',
        };
      }
      
      const response = await axios.post('/articles/', articleData, config);
      return response.data;
    } catch (error) {
      console.error('Error creating article:', error);
      throw error;
    }
  },

  // Update an article
  updateArticle: async (id, articleData) => {
    try {
      const response = await axios.put(`/articles/${id}/`, articleData);
      return response.data;
    } catch (error) {
      console.error('Error updating article:', error);
      throw error;
    }
  },

  // Delete an article
  deleteArticle: async (id) => {
    try {
      const response = await axios.delete(`/articles/${id}/`);
      return response.data;
    } catch (error) {
      console.error('Error deleting article:', error);
      throw error;
    }
  },

  // Toggle like/unlike for an article
  toggleLike: async (id, isLiked) => {
    try {
      const response = await axios.post(`/articles/${id}/like/`, { is_liked: isLiked });
      return response.data;
    } catch (error) {
      console.error('Error toggling article like:', error);
      throw error;
    }
  },

  // Toggle bookmark for an article
  toggleBookmark: async (id) => {
    try {
      const response = await axios.post(`/articles/${id}/bookmark/`);
      return response.data;
    } catch (error) {
      console.error('Error toggling article bookmark:', error);
      throw error;
    }
  },

  // Get comments for an article
  getComments: async (id) => {
    try {
      const response = await axios.get(`/articles/${id}/comments/`);
      return response.data;
    } catch (error) {
      console.error('Error fetching article comments:', error);
      throw error;
    }
  },

  // Add a comment to an article
  addComment: async (id, commentData) => {
    try {
      const response = await axios.post(`/articles/${id}/comments/`, commentData);
      return response.data;
    } catch (error) {
      console.error('Error adding article comment:', error);
      throw error;
    }
  },

  // Toggle like/unlike for a comment
  toggleCommentLike: async (commentId, isLiked) => {
    try {
      const response = await axios.post(`/articles/comments/${commentId}/like/`, { is_liked: isLiked });
      return response.data;
    } catch (error) {
      console.error('Error toggling comment like:', error);
      throw error;
    }
  },

  // Get featured articles
  getFeaturedArticles: async () => {
    return requestCache.get('featured-articles', async () => {
      try {
        const response = await axios.get('/articles/featured/');
        return response.data;
      } catch (error) {
        console.error('Error fetching featured articles:', error);
        throw error;
      }
    });
  },

  // Get trending articles
  getTrendingArticles: async () => {
    return requestCache.get('trending-articles', async () => {
      try {
        const response = await axios.get('/articles/trending/');
        return response.data;
      } catch (error) {
        console.error('Error fetching trending articles:', error);
        throw error;
      }
    });
  },

  // Get user's bookmarked articles
  getBookmarkedArticles: async () => {
    try {
      const response = await axios.get('/articles/bookmarked/');
      return response.data;
    } catch (error) {
      console.error('Error fetching bookmarked articles:', error);
      throw error;
    }
  },

  // Get user's articles
  getUserArticles: async () => {
    try {
      const response = await axios.get('/articles/my-articles/');
      return response.data;
    } catch (error) {
      console.error('Error fetching user articles:', error);
      throw error;
    }
  },

  // Search articles
  searchArticles: async (query, filters = {}) => {
    try {
      const params = { search: query, ...filters };
      const response = await axios.get('/articles/', { params });
      return response.data;
    } catch (error) {
      console.error('Error searching articles:', error);
      throw error;
    }
  },

  // Get articles by category
  getArticlesByCategory: async (category) => {
    try {
      const response = await axios.get('/articles/', { params: { category } });
      return response.data;
    } catch (error) {
      console.error('Error fetching articles by category:', error);
      throw error;
    }
  },

  // Get articles by author
  getArticlesByAuthor: async (authorId) => {
    try {
      const response = await axios.get('/articles/', { params: { author: authorId } });
      return response.data;
    } catch (error) {
      console.error('Error fetching articles by author:', error);
      throw error;
    }
  },

  // Get articles by tags
  getArticlesByTags: async (tags) => {
    try {
      const response = await axios.get('/articles/', { 
        params: { tags: Array.isArray(tags) ? tags : [tags] } 
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching articles by tags:', error);
      throw error;
    }
  }
};

export default articlesAPI;
