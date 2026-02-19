import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { chatAPI } from '../../api';

// Async thunks for chat operations
export const fetchRooms = createAsyncThunk(
  'chat/fetchRooms',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await chatAPI.getRooms(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchRoom = createAsyncThunk(
  'chat/fetchRoom',
  async (roomId, { rejectWithValue }) => {
    try {
      const response = await chatAPI.getRoom(roomId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createRoom = createAsyncThunk(
  'chat/createRoom',
  async (roomData, { rejectWithValue }) => {
    try {
      const response = await chatAPI.createRoom(roomData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateRoom = createAsyncThunk(
  'chat/updateRoom',
  async ({ roomId, roomData }, { rejectWithValue }) => {
    try {
      const response = await chatAPI.updateRoom(roomId, roomData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteRoom = createAsyncThunk(
  'chat/deleteRoom',
  async (roomId, { rejectWithValue }) => {
    try {
      const response = await chatAPI.deleteRoom(roomId);
      return { roomId, response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const joinRoom = createAsyncThunk(
  'chat/joinRoom',
  async (roomId, { rejectWithValue }) => {
    try {
      const response = await chatAPI.joinRoom(roomId);
      return { roomId, response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const leaveRoom = createAsyncThunk(
  'chat/leaveRoom',
  async (roomId, { rejectWithValue }) => {
    try {
      const response = await chatAPI.leaveRoom(roomId);
      return { roomId, response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchRoomMessages = createAsyncThunk(
  'chat/fetchRoomMessages',
  async ({ roomId, params = {} }, { rejectWithValue }) => {
    try {
      const response = await chatAPI.getRoomMessages(roomId, params);
      return { roomId, messages: response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Note: Room members are included in the room detail response, no separate fetch needed

export const searchRooms = createAsyncThunk(
  'chat/searchRooms',
  async (searchParams, { rejectWithValue }) => {
    try {
      const response = await chatAPI.searchRooms(searchParams);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchChatStats = createAsyncThunk(
  'chat/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await chatAPI.getStats();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ roomId, content, messageType = 'text' }, { rejectWithValue }) => {
    try {
      const response = await chatAPI.sendMessage(roomId, content, messageType);
      return { roomId, message: response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message || error);
    }
  }
);

export const markMessagesAsRead = createAsyncThunk(
  'chat/markMessagesAsRead',
  async ({ roomId, messageIds }, { rejectWithValue }) => {
    try {
      const response = await chatAPI.markMessagesAsRead(roomId, messageIds);
      return { roomId, messageIds, response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchUnreadCounts = createAsyncThunk(
  'chat/fetchUnreadCounts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await chatAPI.getAllUnreadCounts();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  rooms: [],
  currentRoom: null,
  roomMessages: {},
  unreadCounts: {},
  stats: {},
  loading: false,
  error: null,
  success: null,
  pagination: {
    rooms: { count: 0, next: null, previous: null },
    messages: { count: 0, next: null, previous: null }
  }
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    clearChatError: (state) => {
      state.error = null;
    },
    clearChatSuccess: (state) => {
      state.success = null;
    },
    clearCurrentRoom: (state) => {
      state.currentRoom = null;
    },
    clearRoomMessages: (state, action) => {
      const roomId = action.payload;
      delete state.roomMessages[roomId];
    },
    // WebSocket message handlers
    addMessage: (state, action) => {
      const { roomId, message } = action.payload;
      if (state.roomMessages[roomId]) {
        state.roomMessages[roomId].push(message);
      }
    },
    updateMessage: (state, action) => {
      const { roomId, messageId, message } = action.payload;
      if (state.roomMessages[roomId]) {
        const index = state.roomMessages[roomId].findIndex(m => m.id === messageId);
        if (index !== -1) {
          state.roomMessages[roomId][index] = message;
        }
      }
    },
    deleteMessage: (state, action) => {
      const { roomId, messageId } = action.payload;
      if (state.roomMessages[roomId]) {
        state.roomMessages[roomId] = state.roomMessages[roomId].filter(m => m.id !== messageId);
      }
    },
    updateRoomInfo: (state, action) => {
      const { roomId, roomData } = action.payload;
      // Update room in rooms list
      const roomIndex = state.rooms.findIndex(room => room.id === roomId);
      if (roomIndex !== -1) {
        state.rooms[roomIndex] = { ...state.rooms[roomIndex], ...roomData };
      }
      // Update current room if it matches
      if (state.currentRoom && state.currentRoom.id === roomId) {
        state.currentRoom = { ...state.currentRoom, ...roomData };
      }
    },
    updateUnreadCount: (state, action) => {
      const { roomId, count } = action.payload;
      state.unreadCounts[roomId] = count;
    },
    setOnlineUsers: (state, action) => {
      const { roomId, users } = action.payload;
      if (state.roomMembers[roomId]) {
        state.roomMembers[roomId] = state.roomMembers[roomId].map(member => ({
          ...member,
          is_online: users.includes(member.id)
        }));
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch rooms
      .addCase(fetchRooms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = action.payload.results || action.payload;
        state.pagination.rooms = {
          count: action.payload.count || 0,
          next: action.payload.next,
          previous: action.payload.previous
        };
      })
      .addCase(fetchRooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch room
      .addCase(fetchRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.currentRoom = action.payload;
      })
      .addCase(fetchRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create room
      .addCase(createRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Room created successfully';
        // Add to rooms list
        if (Array.isArray(state.rooms)) {
          state.rooms.unshift(action.payload);
        }
      })
      .addCase(createRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update room
      .addCase(updateRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Room updated successfully';
        // Update in rooms list
        const index = state.rooms.findIndex(room => room.id === action.payload.id);
        if (index !== -1) {
          state.rooms[index] = action.payload;
        }
        // Update current room if it matches
        if (state.currentRoom && state.currentRoom.id === action.payload.id) {
          state.currentRoom = action.payload;
        }
      })
      .addCase(updateRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete room
      .addCase(deleteRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Room deleted successfully';
        // Remove from rooms list
        state.rooms = state.rooms.filter(room => room.id !== action.payload.roomId);
        // Clear current room if it matches
        if (state.currentRoom && state.currentRoom.id === action.payload.roomId) {
          state.currentRoom = null;
        }
      })
      .addCase(deleteRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Join room
      .addCase(joinRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(joinRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Joined room successfully';
        const { roomId } = action.payload;
        // Update room in list
        const roomIndex = state.rooms.findIndex(room => room.id === roomId);
        if (roomIndex !== -1) {
          state.rooms[roomIndex].is_member = true;
          state.rooms[roomIndex].member_count = (state.rooms[roomIndex].member_count || 0) + 1;
        }
      })
      .addCase(joinRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Leave room
      .addCase(leaveRoom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(leaveRoom.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Left room successfully';
        const { roomId } = action.payload;
        // Update room in list
        const roomIndex = state.rooms.findIndex(room => room.id === roomId);
        if (roomIndex !== -1) {
          state.rooms[roomIndex].is_member = false;
          state.rooms[roomIndex].member_count = Math.max(0, (state.rooms[roomIndex].member_count || 0) - 1);
        }
      })
      .addCase(leaveRoom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch room messages
      .addCase(fetchRoomMessages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoomMessages.fulfilled, (state, action) => {
        state.loading = false;
        const { roomId, messages } = action.payload;
        state.roomMessages[roomId] = messages.results || messages;
        state.pagination.messages = {
          count: messages.count || 0,
          next: messages.next,
          previous: messages.previous
        };
      })
      .addCase(fetchRoomMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Note: Room members are included in the room detail response

      // Send message
      .addCase(sendMessage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.loading = false;
        const { roomId, message } = action.payload;
        if (state.roomMessages[roomId]) {
          state.roomMessages[roomId].push(message);
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Search rooms
      .addCase(searchRooms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.rooms = action.payload.results || action.payload;
        state.pagination.rooms = {
          count: action.payload.count || 0,
          next: action.payload.next,
          previous: action.payload.previous
        };
      })
      .addCase(searchRooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch stats
      .addCase(fetchChatStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })

      // Mark messages as read
      .addCase(markMessagesAsRead.fulfilled, (state, action) => {
        const { roomId, messageIds } = action.payload;
        if (state.roomMessages[roomId]) {
          state.roomMessages[roomId] = state.roomMessages[roomId].map(message => 
            messageIds.includes(message.id) ? { ...message, is_read: true } : message
          );
        }
        // Update unread count
        state.unreadCounts[roomId] = 0;
      })

      // Fetch unread counts
      .addCase(fetchUnreadCounts.fulfilled, (state, action) => {
        state.unreadCounts = action.payload;
      });
  }
});

export const { 
  clearChatError, 
  clearChatSuccess, 
  clearCurrentRoom, 
  clearRoomMessages,
  addMessage,
  updateMessage,
  deleteMessage,
  updateRoomInfo,
  updateUnreadCount,
  setOnlineUsers
} = chatSlice.actions;
export default chatSlice.reducer;
