import api from './axios';

// Jobs API service
export const jobsAPI = {
  // Get all jobs
  getJobs: async (params = {}) => {
    const response = await api.get('/jobs/', { params });
    return response.data;
  },

  // Create a new job
  createJob: async (jobData) => {
    const response = await api.post('/jobs/create/', jobData);
    return response.data;
  },

  // Get job details
  getJob: async (jobId) => {
    const response = await api.get(`/jobs/${jobId}/`);
    return response.data;
  },

  // Apply for a job
  applyForJob: async (jobId, applicationData) => {
    const response = await api.post('/jobs/applications/create/', { ...applicationData, job: jobId });
    return response.data;
  },

  // Get user's job applications
  getApplications: async (params = {}) => {
    const response = await api.get('/jobs/applications/', { params });
    return response.data;
  },

  // Get application details
  getApplication: async (applicationId) => {
    const response = await api.get(`/jobs/applications/${applicationId}/`);
    return response.data;
  },

  // Update application status
  updateApplication: async (applicationId, updateData) => {
    const response = await api.patch(`/jobs/applications/${applicationId}/update/`, updateData);
    return response.data;
  },

  // Withdraw application
  withdrawApplication: async (applicationId) => {
    const response = await api.delete(`/jobs/applications/${applicationId}/delete/`);
    return response.data;
  },

  // Get job categories
  getCategories: async () => {
    const response = await api.get('/jobs/categories/');
    return response.data;
  },

  // Note: These endpoints don't exist in the backend yet
  // Get job types
  // getTypes: async () => {
  //   const response = await api.get('/jobs/types/');
  //   return response.data;
  // },

  // Get job locations
  // getLocations: async () => {
  //   const response = await api.get('/jobs/locations/');
  //   return response.data;
  // },

  // Search jobs (using the main jobs endpoint with search params)
  searchJobs: async (searchParams) => {
    const response = await api.get('/jobs/', { params: searchParams });
    return response.data;
  },

  // Get job statistics
  getStats: async () => {
    const response = await api.get('/jobs/stats/');
    return response.data;
  },

  // Note: These endpoints don't exist in the backend yet
  // Get saved jobs
  // getSavedJobs: async () => {
  //   const response = await api.get('/jobs/saved/');
  //   return response.data;
  // },

  // Save/unsave job
  // toggleSaveJob: async (jobId) => {
  //   const response = await api.post(`/jobs/${jobId}/save/`);
  //   return response.data;
  // },

  // Get job recommendations
  // getRecommendations: async () => {
  //   const response = await api.get('/jobs/recommendations/');
  //   return response.data;
  // },

  // Get company details
  // getCompany: async (companyId) => {
  //   const response = await api.get(`/jobs/companies/${companyId}/`);
  //   return response.data;
  // },

  // Get company jobs
  // getCompanyJobs: async (companyId, params = {}) => {
  //   const response = await api.get(`/jobs/companies/${companyId}/jobs/`, { params });
  //   return response.data;
  // }
};

export default jobsAPI;
