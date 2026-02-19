import api from './axios';

export const authAPI = {
  // User registration
  register: (userData) => api.post('/auth/register/', userData),
  
  // User login
  login: (credentials) => api.post('/auth/jwt/obtain/', credentials),
  
  // Token refresh
  refreshToken: (refreshToken) => api.post('/auth/jwt/refresh/', { refresh: refreshToken }),
  
  // Get user profile
  getProfile: () => api.get('/auth/profile/'),
  
  // Update user profile
  updateProfile: (userData) => api.put('/auth/profile/', userData),
  
  // Change password
  changePassword: (passwordData) => api.post('/auth/profile/change-password/', passwordData),
  
  // Upload profile picture
  uploadProfilePicture: (formData) => api.post('/auth/profile/upload-picture/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  
  // Delete profile picture
  deleteProfilePicture: () => api.delete('/auth/profile/delete-picture/'),
  
  // List users (admin only)
  listUsers: (params = {}) => api.get('/auth/list/', { params }),
  
  // Password reset
  requestPasswordReset: (email) => api.post('/auth/password-reset/', { email }),
  confirmPasswordReset: (token, newPassword, confirmPassword) => api.post('/auth/password-reset/confirm/', {
    token,
    new_password: newPassword,
    confirm_password: confirmPassword
  }),
};
