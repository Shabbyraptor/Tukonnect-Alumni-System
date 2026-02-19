import api from './axios';

export const notificationsAPI = {
  // Get all notifications for the logged-in user
  getNotifications: (params = {}) => api.get('/notifications/', { params }),
  
  // Get notification statistics
  getNotificationStats: () => api.get('/notifications/stats/'),
  
  // Get notification details (automatically marks as read)
  getNotification: (id) => api.get(`/notifications/${id}/`),
  
  // Mark notification as read
  markAsRead: (id) => api.post(`/notifications/${id}/mark-read/`),
  
  // Mark all notifications as read
  markAllAsRead: () => api.post('/notifications/mark-all-read/'),
  
  // Delete notification
  deleteNotification: (id) => api.delete(`/notifications/${id}/delete/`),
  
  // Delete all notifications
  deleteAllNotifications: () => api.delete('/notifications/delete-all/'),
  
  // Create notification (admin only)
  createNotification: (notificationData) => api.post('/notifications/create/', notificationData),
  
  // Bulk create notifications (admin only)
  bulkCreateNotifications: (bulkData) => api.post('/notifications/bulk-create/', bulkData),
};
