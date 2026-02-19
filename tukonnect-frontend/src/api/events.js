import api from './axios';

export const eventsAPI = {
  // Get all events
  getEvents: (params = {}) => api.get('/events/', { params }),
  
  // Get event details
  getEvent: (id) => api.get(`/events/${id}/`),
  
  // Create event (admin only)
  createEvent: (eventData) => api.post('/events/create/', eventData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  
  // Update event (admin only)
  updateEvent: (id, eventData) => api.put(`/events/${id}/update/`, eventData),
  
  // Delete event (admin only)
  deleteEvent: (id) => api.delete(`/events/${id}/delete/`),
  
  // Get event attendees
  getEventAttendees: (id) => api.get(`/events/${id}/attendees/`),
  
  // RSVP to event
  rsvpToEvent: (id, rsvpData) => api.post(`/events/${id}/rsvp/`, rsvpData),
  
  // Delete RSVP
  deleteRSVP: (id) => api.delete(`/events/${id}/rsvp/delete/`),
  
  // Get user's RSVP status
  getRSVPStatus: (id) => api.get(`/events/${id}/rsvp-status/`),
  
  // Get user's events
  getUserEvents: (type = 'all') => api.get('/events/my-events/', { params: { type } }),
  
  // Get event categories
  getCategories: () => api.get('/events/categories/'),
  
  // Get event statistics (admin only)
  getStats: () => api.get('/events/stats/'),
};
