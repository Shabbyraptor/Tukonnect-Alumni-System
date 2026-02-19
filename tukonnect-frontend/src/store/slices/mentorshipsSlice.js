import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { mentorshipsAPI } from '../../api';

// Async thunks for mentorships operations
export const fetchMentors = createAsyncThunk(
  'mentorships/fetchMentors',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await mentorshipsAPI.getMentors(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchMentor = createAsyncThunk(
  'mentorships/fetchMentor',
  async (mentorId, { rejectWithValue }) => {
    try {
      const response = await mentorshipsAPI.getMentor(mentorId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const sendMentorshipRequest = createAsyncThunk(
  'mentorships/sendRequest',
  async (requestData, { rejectWithValue }) => {
    try {
      const response = await mentorshipsAPI.sendRequest(requestData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchMentorshipRequests = createAsyncThunk(
  'mentorships/fetchRequests',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await mentorshipsAPI.getRequests(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateMentorshipRequest = createAsyncThunk(
  'mentorships/updateRequest',
  async ({ requestId, updateData }, { rejectWithValue }) => {
    try {
      const response = await mentorshipsAPI.updateRequest(requestId, updateData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchMentorshipSessions = createAsyncThunk(
  'mentorships/fetchSessions',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await mentorshipsAPI.getSessions(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchMentorshipCategories = createAsyncThunk(
  'mentorships/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await mentorshipsAPI.getCategories();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchMentorshipStats = createAsyncThunk(
  'mentorships/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await mentorshipsAPI.getStats();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const searchMentors = createAsyncThunk(
  'mentorships/searchMentors',
  async (searchParams, { rejectWithValue }) => {
    try {
      const response = await mentorshipsAPI.searchMentors(searchParams);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const cancelMentorshipRequest = createAsyncThunk(
  'mentorships/cancelRequest',
  async (requestId, { rejectWithValue }) => {
    try {
      const response = await mentorshipsAPI.cancelRequest(requestId);
      return { requestId, response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  mentors: [],
  currentMentor: null,
  requests: [],
  sessions: [],
  categories: [],
  stats: {},
  loading: false,
  error: null,
  success: null,
  pagination: {
    mentors: { count: 0, next: null, previous: null },
    requests: { count: 0, next: null, previous: null },
    sessions: { count: 0, next: null, previous: null }
  }
};

const mentorshipsSlice = createSlice({
  name: 'mentorships',
  initialState,
  reducers: {
    clearMentorshipError: (state) => {
      state.error = null;
    },
    clearMentorshipSuccess: (state) => {
      state.success = null;
    },
    clearCurrentMentor: (state) => {
      state.currentMentor = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch mentors
      .addCase(fetchMentors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMentors.fulfilled, (state, action) => {
        state.loading = false;
        console.log('fetchMentors response:', action.payload);
        // Handle different response formats
        if (Array.isArray(action.payload)) {
          state.mentors = action.payload;
          state.pagination.mentors = { count: action.payload.length, next: null, previous: null };
        } else if (action.payload && action.payload.results) {
          // Paginated response
          state.mentors = action.payload.results;
          state.pagination.mentors = {
            count: action.payload.count || 0,
            next: action.payload.next,
            previous: action.payload.previous
          };
        } else if (action.payload && typeof action.payload === 'object') {
          // Empty object or other object response - treat as empty array
          state.mentors = [];
          state.pagination.mentors = { count: 0, next: null, previous: null };
        } else {
          // Fallback for any other case
          state.mentors = [];
          state.pagination.mentors = { count: 0, next: null, previous: null };
        }
      })
      .addCase(fetchMentors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch mentor
      .addCase(fetchMentor.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMentor.fulfilled, (state, action) => {
        state.loading = false;
        state.currentMentor = action.payload;
      })
      .addCase(fetchMentor.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Send mentorship request
      .addCase(sendMentorshipRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendMentorshipRequest.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Mentorship request sent successfully';
        // Add to requests if it's a list
        if (Array.isArray(state.requests)) {
          state.requests.unshift(action.payload);
        }
      })
      .addCase(sendMentorshipRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch mentorship requests
      .addCase(fetchMentorshipRequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMentorshipRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.requests = action.payload.results || action.payload;
        state.pagination.requests = {
          count: action.payload.count || 0,
          next: action.payload.next,
          previous: action.payload.previous
        };
      })
      .addCase(fetchMentorshipRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update mentorship request
      .addCase(updateMentorshipRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateMentorshipRequest.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Mentorship request updated successfully';
        // Update the request in the list
        const index = state.requests.findIndex(req => req.id === action.payload.id);
        if (index !== -1) {
          state.requests[index] = action.payload;
        }
      })
      .addCase(updateMentorshipRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch mentorship sessions
      .addCase(fetchMentorshipSessions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMentorshipSessions.fulfilled, (state, action) => {
        state.loading = false;
        state.sessions = action.payload.results || action.payload;
        state.pagination.sessions = {
          count: action.payload.count || 0,
          next: action.payload.next,
          previous: action.payload.previous
        };
      })
      .addCase(fetchMentorshipSessions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch categories
      .addCase(fetchMentorshipCategories.fulfilled, (state, action) => {
        state.categories = action.payload.categories || action.payload;
      })

      // Fetch stats
      .addCase(fetchMentorshipStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })

      // Search mentors
      .addCase(searchMentors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchMentors.fulfilled, (state, action) => {
        state.loading = false;
        state.mentors = action.payload.results || action.payload;
        state.pagination.mentors = {
          count: action.payload.count || 0,
          next: action.payload.next,
          previous: action.payload.previous
        };
      })
      .addCase(searchMentors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Cancel mentorship request
      .addCase(cancelMentorshipRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelMentorshipRequest.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Mentorship request cancelled successfully';
        // Remove from requests
        state.requests = state.requests.filter(req => req.id !== action.payload.requestId);
      })
      .addCase(cancelMentorshipRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearMentorshipError, clearMentorshipSuccess, clearCurrentMentor } = mentorshipsSlice.actions;
export default mentorshipsSlice.reducer;
