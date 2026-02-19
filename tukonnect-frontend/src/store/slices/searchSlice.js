import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import searchAPI from '../../api/search';

// Async thunks for search functionality
export const searchAll = createAsyncThunk(
  'search/searchAll',
  async (query, { rejectWithValue }) => {
    try {
      const response = await searchAPI.searchAll(query);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const searchUsers = createAsyncThunk(
  'search/searchUsers',
  async (query, { rejectWithValue }) => {
    try {
      const response = await searchAPI.searchUsers(query);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const searchTopics = createAsyncThunk(
  'search/searchTopics',
  async (query, { rejectWithValue }) => {
    try {
      const response = await searchAPI.searchTopics(query);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const searchJobs = createAsyncThunk(
  'search/searchJobs',
  async (query, { rejectWithValue }) => {
    try {
      const response = await searchAPI.searchJobs(query);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const searchEvents = createAsyncThunk(
  'search/searchEvents',
  async (query, { rejectWithValue }) => {
    try {
      const response = await searchAPI.searchEvents(query);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const searchForum = createAsyncThunk(
  'search/searchForum',
  async (query, { rejectWithValue }) => {
    try {
      const response = await searchAPI.searchForum(query);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  // Search results
  results: {
    users: [],
    topics: [],
    jobs: [],
    events: [],
    forum: [],
    all: []
  },
  
  // Search state
  query: '',
  isLoading: false,
  error: null,
  success: null,
  
  // Search history
  history: [],
  
  // Filters
  filters: {
    type: 'all', // 'all', 'users', 'topics', 'jobs', 'events', 'forum'
    sortBy: 'relevance' // 'relevance', 'date', 'popularity'
  },
  
  // Pagination
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalResults: 0,
    hasNext: false,
    hasPrevious: false
  }
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setQuery: (state, action) => {
      state.query = action.payload;
    },
    
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    
    setSortBy: (state, action) => {
      state.filters.sortBy = action.payload;
    },
    
    setSearchType: (state, action) => {
      state.filters.type = action.payload;
    },
    
    clearResults: (state) => {
      state.results = {
        users: [],
        topics: [],
        jobs: [],
        events: [],
        forum: [],
        all: []
      };
      state.query = '';
      state.error = null;
      state.success = null;
    },
    
    addToHistory: (state, action) => {
      const query = action.payload.toLowerCase().trim();
      if (query && !state.history.includes(query)) {
        state.history.unshift(query);
        // Keep only last 10 searches
        if (state.history.length > 10) {
          state.history = state.history.slice(0, 10);
        }
      }
    },
    
    clearHistory: (state) => {
      state.history = [];
    },
    
    setCurrentPage: (state, action) => {
      state.pagination.currentPage = action.payload;
    },
    
    clearError: (state) => {
      state.error = null;
    },
    
    clearSuccess: (state) => {
      state.success = null;
    }
  },
  
  extraReducers: (builder) => {
    builder
      // Search All
      .addCase(searchAll.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchAll.fulfilled, (state, action) => {
        state.isLoading = false;
        state.results.all = action.payload.results || [];
        state.pagination = {
          currentPage: action.payload.current_page || 1,
          totalPages: action.payload.total_pages || 1,
          totalResults: action.payload.total_results || 0,
          hasNext: action.payload.has_next || false,
          hasPrevious: action.payload.has_previous || false
        };
        state.success = `Found ${action.payload.total_results || 0} results`;
      })
      .addCase(searchAll.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Search failed';
      })
      
      // Search Users
      .addCase(searchUsers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.results.users = action.payload.results || [];
        state.success = `Found ${action.payload.total_results || 0} users`;
      })
      .addCase(searchUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'User search failed';
      })
      
      // Search Topics
      .addCase(searchTopics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchTopics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.results.topics = action.payload.results || [];
        state.success = `Found ${action.payload.total_results || 0} topics`;
      })
      .addCase(searchTopics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Topic search failed';
      })
      
      // Search Jobs
      .addCase(searchJobs.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchJobs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.results.jobs = action.payload.results || [];
        state.success = `Found ${action.payload.total_results || 0} jobs`;
      })
      .addCase(searchJobs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Job search failed';
      })
      
      // Search Events
      .addCase(searchEvents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchEvents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.results.events = action.payload.results || [];
        state.success = `Found ${action.payload.total_results || 0} events`;
      })
      .addCase(searchEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Event search failed';
      })
      
      // Search Forum
      .addCase(searchForum.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchForum.fulfilled, (state, action) => {
        state.isLoading = false;
        state.results.forum = action.payload.results || [];
        state.success = `Found ${action.payload.total_results || 0} forum posts`;
      })
      .addCase(searchForum.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Forum search failed';
      });
  }
});

export const {
  setQuery,
  setFilters,
  setSortBy,
  setSearchType,
  clearResults,
  addToHistory,
  clearHistory,
  setCurrentPage,
  clearError,
  clearSuccess
} = searchSlice.actions;

export default searchSlice.reducer;
