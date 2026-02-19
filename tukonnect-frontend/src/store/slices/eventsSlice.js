import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { eventsAPI } from '../../api';

// Async thunks
export const fetchEvents = createAsyncThunk(
  'events/fetchEvents',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await eventsAPI.getEvents(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchEvent = createAsyncThunk(
  'events/fetchEvent',
  async (id, { rejectWithValue }) => {
    try {
      const response = await eventsAPI.getEvent(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createEvent = createAsyncThunk(
  'events/createEvent',
  async (eventData, { rejectWithValue }) => {
    try {
      const response = await eventsAPI.createEvent(eventData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateEvent = createAsyncThunk(
  'events/updateEvent',
  async ({ id, eventData }, { rejectWithValue }) => {
    try {
      const response = await eventsAPI.updateEvent(id, eventData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteEvent = createAsyncThunk(
  'events/deleteEvent',
  async (id, { rejectWithValue }) => {
    try {
      await eventsAPI.deleteEvent(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const rsvpToEvent = createAsyncThunk(
  'events/rsvpToEvent',
  async ({ id, rsvpData }, { rejectWithValue }) => {
    try {
      const response = await eventsAPI.rsvpToEvent(id, rsvpData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteRSVP = createAsyncThunk(
  'events/deleteRSVP',
  async (id, { rejectWithValue }) => {
    try {
      await eventsAPI.deleteRSVP(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchUserEvents = createAsyncThunk(
  'events/fetchUserEvents',
  async (type = 'all', { rejectWithValue }) => {
    try {
      const response = await eventsAPI.getUserEvents(type);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchEventCategories = createAsyncThunk(
  'events/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await eventsAPI.getCategories();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  events: [],
  currentEvent: null,
  userEvents: [],
  categories: [],
  isLoading: false,
  error: null,
  pagination: {
    count: 0,
    next: null,
    previous: null,
  },
};

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentEvent: (state) => {
      state.currentEvent = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Events
      .addCase(fetchEvents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.isLoading = false;
        // Handle both paginated and non-paginated responses
        if (action.payload.results) {
          // Paginated response
          state.events = action.payload.results;
          state.pagination = {
            count: action.payload.count,
            next: action.payload.next,
            previous: action.payload.previous,
          };
        } else if (Array.isArray(action.payload)) {
          // Direct array response
          state.events = action.payload;
          state.pagination = {
            count: action.payload.length,
            next: null,
            previous: null,
          };
        } else {
          // Fallback
          state.events = [];
          state.pagination = {
            count: 0,
            next: null,
            previous: null,
          };
        }
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Single Event
      .addCase(fetchEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentEvent = action.payload;
      })
      .addCase(fetchEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create Event
      .addCase(createEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.events && Array.isArray(state.events)) {
          state.events.unshift(action.payload);
        } else {
          state.events = [action.payload];
        }
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update Event
      .addCase(updateEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.events && Array.isArray(state.events)) {
          const index = state.events.findIndex(event => event.id === action.payload.id);
          if (index !== -1) {
            state.events[index] = action.payload;
          }
        }
        if (state.currentEvent?.id === action.payload.id) {
          state.currentEvent = action.payload;
        }
      })
      .addCase(updateEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Delete Event
      .addCase(deleteEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.events && Array.isArray(state.events)) {
          state.events = state.events.filter(event => event.id !== action.payload);
        }
        if (state.currentEvent?.id === action.payload) {
          state.currentEvent = null;
        }
      })
      .addCase(deleteEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // RSVP to Event
      .addCase(rsvpToEvent.fulfilled, (state, action) => {
        if (state.currentEvent) {
          state.currentEvent.user_rsvp = action.payload.rsvp;
        }
      })
      // Delete RSVP
      .addCase(deleteRSVP.fulfilled, (state, action) => {
        if (state.currentEvent) {
          state.currentEvent.user_rsvp = null;
        }
      })
      // Fetch User Events
      .addCase(fetchUserEvents.fulfilled, (state, action) => {
        state.userEvents = action.payload.results;
      })
      // Fetch Categories
      .addCase(fetchEventCategories.fulfilled, (state, action) => {
        state.categories = action.payload.categories;
      });
  },
});

export const { clearError, clearCurrentEvent } = eventsSlice.actions;
export default eventsSlice.reducer;
