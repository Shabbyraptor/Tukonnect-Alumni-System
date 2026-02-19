import axios from './axios';

const mentorshipsAPI = {
  // Get available mentors
  getMentors: async (params = {}) => {
    const response = await axios.get('/mentorships/mentors/', { params });
    return response.data;
  },

  // Get a specific mentor
  getMentor: async (mentorId) => {
    const response = await axios.get(`/mentorships/mentors/${mentorId}/`);
    return response.data;
  },

  // Send a mentorship request (alias for createMentorshipRequest)
  sendRequest: async (requestData) => {
    const response = await axios.post('/mentorships/requests/create/', requestData);
    return response.data;
  },

  // Create a mentorship request
  createMentorshipRequest: async (mentorId, data) => {
    const response = await axios.post('/mentorships/requests/create/', {
      mentor: mentorId,
      ...data
    });
    return response.data;
  },

  // Get mentorship requests for the current user
  getRequests: async (params = {}) => {
    const response = await axios.get('/mentorships/requests/', { params });
    return response.data;
  },

  // Get mentorship requests for the current user (alias)
  getMentorshipRequests: async (type = 'all') => {
    const response = await axios.get(`/mentorships/requests/?type=${type}`);
    return response.data;
  },

  // Update mentorship request (accept/reject)
  updateRequest: async (requestId, updateData) => {
    const response = await axios.post(`/mentorships/requests/${requestId}/update/`, updateData);
    return response.data;
  },

  // Update mentorship request status (alias)
  updateMentorshipRequest: async (requestId, status) => {
    const response = await axios.post(`/mentorships/requests/${requestId}/update/`, {
      status: status
    });
    return response.data;
  },

  // Get mentorship sessions
  getSessions: async (params = {}) => {
    const response = await axios.get('/mentorships/sessions/', { params });
    return response.data;
  },

  // Get mentorship categories
  getCategories: async () => {
    const response = await axios.get('/mentorships/categories/');
    return response.data;
  },

  // Get mentorship stats
  getStats: async () => {
    const response = await axios.get('/mentorships/stats/');
    return response.data;
  },

  // Search mentors
  searchMentors: async (searchParams) => {
    const response = await axios.get('/mentorships/mentors/', { params: searchParams });
    return response.data;
  },

  // Cancel mentorship request
  cancelRequest: async (requestId) => {
    const response = await axios.delete(`/mentorships/requests/${requestId}/`);
    return response.data;
  },

  // Get available mentors (alias)
  getAvailableMentors: async () => {
    const response = await axios.get('/mentorships/mentors/');
    return response.data;
  },

  // Get user's mentorship summary
  getMentorshipSummary: async () => {
    const response = await axios.get('/mentorships/summary/');
    return response.data;
  }
};

export { mentorshipsAPI };