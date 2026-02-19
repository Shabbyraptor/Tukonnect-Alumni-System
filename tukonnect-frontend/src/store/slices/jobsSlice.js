import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { jobsAPI } from '../../api';

// Async thunks for jobs operations
export const fetchJobs = createAsyncThunk(
  'jobs/fetchJobs',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.getJobs(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchJob = createAsyncThunk(
  'jobs/fetchJob',
  async (jobId, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.getJob(jobId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const applyForJob = createAsyncThunk(
  'jobs/applyForJob',
  async ({ jobId, applicationData }, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.applyForJob(jobId, applicationData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchApplications = createAsyncThunk(
  'jobs/fetchApplications',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.getApplications(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchJobCategories = createAsyncThunk(
  'jobs/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.getCategories();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Note: fetchJobTypes and fetchJobLocations removed - these endpoints don't exist in backend

export const searchJobs = createAsyncThunk(
  'jobs/searchJobs',
  async (searchParams, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.searchJobs(searchParams);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchJobStats = createAsyncThunk(
  'jobs/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.getStats();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Note: These functions are commented out because the backend endpoints don't exist yet
// export const fetchSavedJobs = createAsyncThunk(
//   'jobs/fetchSavedJobs',
//   async (_, { rejectWithValue }) => {
//     try {
//       const response = await jobsAPI.getSavedJobs();
//       return response;
//     } catch (error) {
//       return rejectWithValue(error.response?.data || error.message);
//     }
//   }
// );

// export const toggleSaveJob = createAsyncThunk(
//   'jobs/toggleSaveJob',
//   async (jobId, { rejectWithValue }) => {
//     try {
//       const response = await jobsAPI.toggleSaveJob(jobId);
//       return { jobId, response };
//     } catch (error) {
//       return rejectWithValue(error.response?.data || error.message);
//     }
//   }
// );

export const withdrawApplication = createAsyncThunk(
  'jobs/withdrawApplication',
  async (applicationId, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.withdrawApplication(applicationId);
      return { applicationId, response };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createJob = createAsyncThunk(
  'jobs/createJob',
  async (jobData, { rejectWithValue }) => {
    try {
      // Transform frontend field names to backend field names
      const transformedData = {
        title: jobData.title,
        description: jobData.description,
        company: jobData.company_name, // Map company_name to company
        location: jobData.location,
        employment_type: jobData.job_type, // Map job_type to employment_type
        experience_level: jobData.experience_level,
        salary_min: jobData.salary_range ? parseFloat(jobData.salary_range.split('-')[0].replace(/[^0-9.]/g, '')) : null,
        salary_max: jobData.salary_range ? parseFloat(jobData.salary_range.split('-')[1]?.replace(/[^0-9.]/g, '')) : null,
        requirements: jobData.requirements,
        benefits: jobData.benefits,
        is_remote: jobData.is_remote,
        deadline: jobData.application_deadline ? new Date(jobData.application_deadline).toISOString() : null
      };

      // Remove null/undefined values
      Object.keys(transformedData).forEach(key => {
        if (transformedData[key] === null || transformedData[key] === undefined || transformedData[key] === '') {
          delete transformedData[key];
        }
      });

      console.log('Sending job data:', transformedData);
      const response = await jobsAPI.createJob(transformedData);
      return response;
    } catch (error) {
      console.error('Create job error:', error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  jobs: [],
  currentJob: null,
  applications: [],
  categories: [],
  types: [],
  locations: [],
  savedJobs: [],
  stats: {},
  loading: false,
  error: null,
  success: null,
  pagination: {
    jobs: { count: 0, next: null, previous: null },
    applications: { count: 0, next: null, previous: null }
  }
};

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    clearJobError: (state) => {
      state.error = null;
    },
    clearJobSuccess: (state) => {
      state.success = null;
    },
    clearCurrentJob: (state) => {
      state.currentJob = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch jobs
      .addCase(fetchJobs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.loading = false;
        console.log('fetchJobs response:', action.payload);
        // Handle different response formats
        if (Array.isArray(action.payload)) {
          state.jobs = action.payload;
          state.pagination.jobs = { count: action.payload.length, next: null, previous: null };
        } else if (action.payload && action.payload.results) {
          // Paginated response
          state.jobs = action.payload.results;
          state.pagination.jobs = {
            count: action.payload.count || 0,
            next: action.payload.next,
            previous: action.payload.previous
          };
        } else if (action.payload && typeof action.payload === 'object') {
          // Empty object or other object response - treat as empty array
          state.jobs = [];
          state.pagination.jobs = { count: 0, next: null, previous: null };
        } else {
          // Fallback for any other case
          state.jobs = [];
          state.pagination.jobs = { count: 0, next: null, previous: null };
        }
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch job
      .addCase(fetchJob.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJob.fulfilled, (state, action) => {
        state.loading = false;
        state.currentJob = action.payload;
      })
      .addCase(fetchJob.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Apply for job
      .addCase(applyForJob.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(applyForJob.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Application submitted successfully';
        // Add to applications if it's a list
        if (Array.isArray(state.applications)) {
          state.applications.unshift(action.payload);
        }
      })
      .addCase(applyForJob.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch applications
      .addCase(fetchApplications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchApplications.fulfilled, (state, action) => {
        state.loading = false;
        state.applications = action.payload.results || action.payload;
        state.pagination.applications = {
          count: action.payload.count || 0,
          next: action.payload.next,
          previous: action.payload.previous
        };
      })
      .addCase(fetchApplications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch categories
      .addCase(fetchJobCategories.fulfilled, (state, action) => {
        state.categories = action.payload.categories || action.payload;
      })

      // Note: fetchJobTypes and fetchJobLocations cases removed - these endpoints don't exist

      // Search jobs
      .addCase(searchJobs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchJobs.fulfilled, (state, action) => {
        state.loading = false;
        console.log('searchJobs response:', action.payload);
        // Handle different response formats
        if (Array.isArray(action.payload)) {
          state.jobs = action.payload;
          state.pagination.jobs = { count: action.payload.length, next: null, previous: null };
        } else if (action.payload && action.payload.results) {
          // Paginated response
          state.jobs = action.payload.results;
          state.pagination.jobs = {
            count: action.payload.count || 0,
            next: action.payload.next,
            previous: action.payload.previous
          };
        } else if (action.payload && typeof action.payload === 'object') {
          // Empty object or other object response - treat as empty array
          state.jobs = [];
          state.pagination.jobs = { count: 0, next: null, previous: null };
        } else {
          // Fallback for any other case
          state.jobs = [];
          state.pagination.jobs = { count: 0, next: null, previous: null };
        }
      })
      .addCase(searchJobs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch stats
      .addCase(fetchJobStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })

      // Note: Fetch saved jobs case commented out because backend endpoint doesn't exist yet
      // .addCase(fetchSavedJobs.fulfilled, (state, action) => {
      //   state.savedJobs = action.payload.results || action.payload;
      // })

      // Note: Toggle save job cases commented out because backend endpoint doesn't exist yet
      // .addCase(toggleSaveJob.pending, (state) => {
      //   state.loading = true;
      //   state.error = null;
      // })
      // .addCase(toggleSaveJob.fulfilled, (state, action) => {
      //   state.loading = false;
      //   state.success = action.payload.response.message || 'Job saved/unsaved successfully';
      //   // Update the job in the list if it exists
      //   const jobIndex = state.jobs.findIndex(job => job.id === action.payload.jobId);
      //   if (jobIndex !== -1) {
      //     state.jobs[jobIndex].is_saved = !state.jobs[jobIndex].is_saved;
      //   }
      //   // Update current job if it matches
      //   if (state.currentJob && state.currentJob.id === action.payload.jobId) {
      //     state.currentJob.is_saved = !state.currentJob.is_saved;
      //   }
      // })
      // .addCase(toggleSaveJob.rejected, (state, action) => {
      //   state.loading = false;
      //   state.error = action.payload;
      // })

      // Withdraw application
      .addCase(withdrawApplication.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(withdrawApplication.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Application withdrawn successfully';
        // Remove from applications
        state.applications = state.applications.filter(app => app.id !== action.payload.applicationId);
      })
      .addCase(withdrawApplication.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create job
      .addCase(createJob.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createJob.fulfilled, (state, action) => {
        state.loading = false;
        state.success = 'Job created successfully';
        // Add the new job to the beginning of the jobs list
        state.jobs.unshift(action.payload);
      })
      .addCase(createJob.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearJobError, clearJobSuccess, clearCurrentJob } = jobsSlice.actions;
export default jobsSlice.reducer;
