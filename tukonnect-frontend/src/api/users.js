import axios from './axios';

const usersAPI = {
  // Get user profile by ID
  getUserProfile: async (userId) => {
    const response = await axios.get(`/users/${userId}/`);
    return response.data;
  },

  // Get current user profile
  getCurrentUserProfile: async () => {
    const response = await axios.get('/auth/profile/');
    return response.data;
  },

  // Update user profile
  updateUserProfile: async (profileData) => {
    const response = await axios.put('/auth/profile/', profileData);
    return response.data;
  },

  // Upload profile picture
  uploadProfilePicture: async (file) => {
    const formData = new FormData();
    formData.append('profile_picture', file);
    
    const response = await axios.put('/auth/profile/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete profile picture
  deleteProfilePicture: async () => {
    const response = await axios.delete('/auth/profile/');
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
  }
};

export default usersAPI;
