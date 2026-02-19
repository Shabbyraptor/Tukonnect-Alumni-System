import axios from './axios';

const searchAPI = {
  // Search across all content types
  searchAll: async (query, filters = {}) => {
    const params = {
      q: query,
      ...filters
    };
    const response = await axios.get('/search/', { params });
    return response.data;
  },

  // Search users
  searchUsers: async (query, filters = {}) => {
    const params = {
      q: query,
      ...filters
    };
    const response = await axios.get('/search/users/', { params });
    return response.data;
  },

  // Search topics/tags
  searchTopics: async (query, filters = {}) => {
    const params = {
      q: query,
      ...filters
    };
    const response = await axios.get('/search/topics/', { params });
    return response.data;
  },

  // Search jobs
  searchJobs: async (query, filters = {}) => {
    const params = {
      q: query,
      ...filters
    };
    const response = await axios.get('/search/jobs/', { params });
    return response.data;
  },

  // Search events
  searchEvents: async (query, filters = {}) => {
    const params = {
      q: query,
      ...filters
    };
    const response = await axios.get('/search/events/', { params });
    return response.data;
  },

  // Search forum posts/threads
  searchForum: async (query, filters = {}) => {
    const params = {
      q: query,
      ...filters
    };
    const response = await axios.get('/search/forum/', { params });
    return response.data;
  },

  // Get search suggestions/autocomplete
  getSuggestions: async (query) => {
    const params = { q: query };
    const response = await axios.get('/search/suggestions/', { params });
    return response.data;
  },

  // Get trending searches
  getTrending: async () => {
    const response = await axios.get('/search/trending/');
    return response.data;
  },

  // Get search history for authenticated users
  getHistory: async () => {
    const response = await axios.get('/search/history/');
    return response.data;
  },

  // Save search query to history
  saveToHistory: async (query) => {
    const response = await axios.post('/search/history/', { query });
    return response.data;
  }
};

export default searchAPI;
