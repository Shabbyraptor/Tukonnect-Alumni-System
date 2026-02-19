import axios from './axios';

const chatAPI = {
  // Create or get direct message room with another user
  createDirectMessage: async (userId) => {
    const response = await axios.post('/chat/direct-message/', {
      user_id: userId
    });
    return response.data;
  },

  // Get chat rooms for the current user
  getChatRooms: async (params = {}) => {
    const response = await axios.get('/chat/rooms/', { params });
    return response.data;
  },

  // Get a specific chat room
  getRoom: async (roomId) => {
    const response = await axios.get(`/chat/rooms/${roomId}/`);
    return response.data;
  },

  // Create a new chat room
  createRoom: async (roomData) => {
    const response = await axios.post('/chat/rooms/create/', roomData);
    return response.data;
  },

  // Update a chat room
  updateRoom: async (roomId, roomData) => {
    const response = await axios.put(`/chat/rooms/${roomId}/`, roomData);
    return response.data;
  },

  // Join a chat room
  joinRoom: async (roomId) => {
    const response = await axios.post(`/chat/rooms/${roomId}/join/`);
    return response.data;
  },

  // Leave a chat room
  leaveRoom: async (roomId) => {
    const response = await axios.post(`/chat/rooms/${roomId}/leave/`);
    return response.data;
  },

  // Note: Room members are included in the room detail response

  // Invite users to a chat room
  inviteToRoom: async (roomId, userIds) => {
    const response = await axios.post(`/chat/rooms/${roomId}/invite/`, {
      user_ids: userIds
    });
    return response.data;
  },

  // Send join request to a private room
  sendJoinRequest: async (roomId, message = '') => {
    const response = await axios.post(`/chat/rooms/${roomId}/join-request/`, {
      message: message
    });
    return response.data;
  },

  // Get join requests for a room (admin only)
  getJoinRequests: async (roomId) => {
    const response = await axios.get(`/chat/rooms/${roomId}/join-requests/`);
    return response.data;
  },

  // Approve or reject join request
  handleJoinRequest: async (roomId, requestId, action) => {
    const response = await axios.post(`/chat/rooms/${roomId}/join-requests/${requestId}/`, {
      action: action // 'approve' or 'reject'
    });
    return response.data;
  },

  // Get messages for a specific room
  getRoomMessages: async (roomId, params = {}) => {
    const response = await axios.get(`/chat/rooms/${roomId}/messages/`, { params });
    return response.data;
  },

  // Send a message to a room
  sendMessage: async (roomId, content, messageType = 'text') => {
    const response = await axios.post('/chat/messages/create/', {
      chatroom: roomId,
      content: content,
      message_type: messageType
    });
    return response.data;
  },

  // Update a message
  updateMessage: async (messageId, content) => {
    const response = await axios.put(`/chat/messages/${messageId}/`, {
      content: content
    });
    return response.data;
  },

  // Delete a message
  deleteMessage: async (messageId) => {
    const response = await axios.delete(`/chat/messages/${messageId}/`);
    return response.data;
  },

  // Mark messages as read
  markMessagesAsRead: async (roomId, messageIds) => {
    const response = await axios.post(`/chat/rooms/${roomId}/mark-read/`, {
      message_ids: messageIds
    });
    return response.data;
  },

  // Get unread message counts
  getUnreadCounts: async () => {
    const response = await axios.get('/chat/unread-counts/');
    return response.data;
  },

  // Search rooms
  searchRooms: async (query, filters = {}) => {
    const response = await axios.get('/chat/rooms/search/', {
      params: { q: query, ...filters }
    });
    return response.data;
  },

  // Get user's chat summary
  getChatSummary: async () => {
    const response = await axios.get('/chat/summary/');
    return response.data;
  },

  // Get online users in a room
  getOnlineUsers: async (roomId) => {
    const response = await axios.get(`/chat/rooms/${roomId}/online-users/`);
    return response.data;
  }
};

export { chatAPI };