import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchJobs, 
  fetchJobCategories,
  searchJobs
  // toggleSaveJob - commented out because backend endpoint doesn't exist yet
} from '../../store/slices/jobsSlice';

const JobsList = () => {
  const [filters, setFilters] = useState({
    employment_type: '',
    location: '',
    experience_level: '',
    search: '',
  });
  const [currentPage, setCurrentPage] = useState(1);

  const dispatch = useDispatch();
  const { 
    jobs = [], 
    categories = [], 
    isLoading = false, 
    error = null, 
    success = null,
    pagination = { jobs: { count: 0, next: null, previous: null } }
  } = useSelector((state) => state.jobs || {});

  const { isAuthenticated = false } = useSelector((state) => state.auth || {});

  useEffect(() => {
    // Fetch jobs and metadata when component mounts
    console.log('JobsList - Loading jobs and categories...');
    console.log('JobsList - Current URL:', window.location.href);
    console.log('JobsList - Current pathname:', window.location.pathname);
    dispatch(fetchJobs(filters));
    dispatch(fetchJobCategories());
  }, [dispatch]);

  useEffect(() => {
    // Fetch jobs when filters change
    if (filters.search) {
      dispatch(searchJobs(filters));
    } else {
      dispatch(fetchJobs(filters));
    }
  }, [dispatch, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setCurrentPage(1);
  };

  const handleSaveJob = async (jobId) => {
    if (!isAuthenticated) {
      alert('Please login to save jobs');
      return;
    }

    // Note: Save job functionality is not available yet - backend endpoint doesn't exist
    alert('Save job functionality is not available yet');
    console.log('Save job functionality not implemented - backend endpoint missing');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getJobTypeColor = (type) => {
    switch (type) {
      case 'full_time': return 'bg-primary bg-opacity-10 text-primary';
      case 'part_time': return 'bg-success bg-opacity-10 text-success';
      case 'contract': return 'bg-warning bg-opacity-10 text-warning';
      case 'internship': return 'bg-info bg-opacity-10 text-info';
      case 'freelance': return 'bg-secondary bg-opacity-10 text-secondary';
      default: return 'bg-light text-theme-primary';
    }
  };

  const getExperienceColor = (level) => {
    switch (level) {
      case 'entry': return 'bg-success bg-opacity-10 text-success';
      case 'mid': return 'bg-warning bg-opacity-10 text-warning';
      case 'senior': return 'bg-primary bg-opacity-10 text-primary';
      case 'executive': return 'bg-info bg-opacity-10 text-info';
      default: return 'bg-light text-theme-primary';
    }
  };

  return (
    <div className="min-vh-100 bg-theme-secondary py-4">
      <div className="container">
        {/* Header */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col-md-8">
                <h1 className="h2 fw-bold text-theme-primary mb-2">Job Opportunities</h1>
                <p className="text-theme-muted mb-0">
                  Find your next career opportunity
                </p>
              </div>
              <div className="col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex flex-column flex-sm-row gap-2 justify-content-md-end">
                  <Link to="/my-applications" className="btn btn-outline-primary btn-sm">
                    My Applications
                  </Link>
                  <Link to="/jobs/create" className="btn btn-primary btn-sm">
                    <i className="bi bi-plus-circle me-1"></i>
                    Post Job
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <div className="row g-3">
              {/* Search */}
              <div className="col-md-2">
                <label className="form-label fw-medium small">
                  Search
                </label>
                <input
                  type="text"
                  placeholder="Job title, company..."
                  className="form-control form-control-sm"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>

              {/* Note: Category filter removed - not available in backend */}

              {/* Job Type */}
              <div className="col-md-2">
                <label className="form-label fw-medium small">
                  Job Type
                </label>
                <select
                  className="form-select form-select-sm"
                  value={filters.employment_type}
                  onChange={(e) => handleFilterChange('employment_type', e.target.value)}
                >
                  <option value="">All Types</option>
                  <option value="full_time">Full Time</option>
                  <option value="part_time">Part Time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                  <option value="freelance">Freelance</option>
                </select>
              </div>

              {/* Location */}
              <div className="col-md-2">
                <label className="form-label fw-medium small">
                  Location
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Enter location..."
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                />
              </div>

              {/* Experience Level */}
              <div className="col-md-2">
                <label className="form-label fw-medium small">
                  Experience
                </label>
                <select
                  className="form-select form-select-sm"
                  value={filters.experience_level}
                  onChange={(e) => handleFilterChange('experience_level', e.target.value)}
                >
                  <option value="">All Levels</option>
                  <option value="entry">Entry Level</option>
                  <option value="mid">Mid Level</option>
                  <option value="senior">Senior Level</option>
                  <option value="executive">Executive</option>
                </select>
              </div>

              {/* Clear Filters */}
              <div className="col-md-2 d-flex align-items-end">
                <button
                  onClick={() => setFilters({ employment_type: '', location: '', experience_level: '', search: '' })}
                  className="btn btn-outline-secondary btn-sm w-100"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="alert alert-success" role="alert">
            {success}
          </div>
        )}

        {error && (
          <div className="alert alert-danger" role="alert">
            {typeof error === 'string' ? error : 'Failed to load jobs'}
          </div>
        )}

        {/* Jobs Grid */}
        {isLoading ? (
          <div className="row g-3">
            {[...Array(5)].map((_, index) => (
              <div key={index} className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <div className="d-flex align-items-start justify-content-between">
                      <div className="flex-grow-1">
                        <div className="placeholder-glow">
                          <span className="placeholder col-6 mb-2"></span>
                          <span className="placeholder col-4 mb-4"></span>
                          <span className="placeholder col-3"></span>
                        </div>
                      </div>
                      <div className="placeholder" style={{ width: '80px', height: '32px' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <i className="bi bi-briefcase text-muted" style={{ fontSize: '3rem' }}></i>
              <h3 className="h5 fw-medium text-theme-primary mt-3 mb-2">No jobs found</h3>
              <p className="text-muted">
                {Object.values(filters).some(filter => filter) 
                  ? 'Try adjusting your filters to see more jobs.'
                  : 'Check back later for new job postings.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="row g-3">
            {(() => {
              console.log('JobsList - About to render jobs:', jobs);
              console.log('JobsList - Jobs length:', jobs?.length);
              console.log('JobsList - First job:', jobs?.[0]);
              if (jobs && jobs.length > 0) {
                console.log('JobsList - First job ID:', jobs[0].id);
                console.log('JobsList - First job keys:', Object.keys(jobs[0]));
              }
              return null;
            })()}
            {jobs.map((job) => (
              <div key={job.id} className="col-12">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body">
                    <div className="d-flex align-items-start justify-content-between">
                      <div className="flex-grow-1">
                        {/* Job Header */}
                        <div className="d-flex align-items-start gap-3 mb-3">
                          <div className="bg-light rounded-2 d-flex align-items-center justify-content-center" 
                               style={{ width: '48px', height: '48px' }}>
                            <i className="bi bi-building text-muted"></i>
                          </div>
                          <div className="flex-grow-1">
                            <h3 className="h5 fw-semibold text-theme-primary mb-1">
                              {job.title}
                            </h3>
                            <p className="text-muted small mb-1">{job.company}</p>
                            <div className="d-flex align-items-center gap-3 small text-muted">
                              <span><i className="bi bi-geo-alt me-1"></i>{job.location}</span>
                              <span>•</span>
                              <span><i className="bi bi-calendar me-1"></i>{formatDate(job.created_at)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Job Description */}
                        <p className="text-muted small mb-3" style={{ 
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}>
                          {job.description}
                        </p>

                        {/* Job Tags */}
                        <div className="d-flex flex-wrap gap-2 mb-3">
                          <span className={`badge ${getJobTypeColor(job.employment_type)}`}>
                            {job.employment_type_display || job.employment_type}
                          </span>
                          <span className={`badge ${getExperienceColor(job.experience_level)}`}>
                            {job.experience_level_display || job.experience_level}
                          </span>
                          {/* Note: Category badge removed - not available in backend */}
                          {(job.salary_min || job.salary_max) && (
                            <span className="badge bg-success bg-opacity-10 text-success">
                              {job.salary_min && job.salary_max 
                                ? `$${job.salary_min} - $${job.salary_max}`
                                : job.salary_min 
                                  ? `From $${job.salary_min}`
                                  : `Up to $${job.salary_max}`
                              }
                            </span>
                          )}
                        </div>

                        {/* Job Actions */}
                        <div className="d-flex align-items-center justify-content-between">
                          <div className="d-flex align-items-center gap-3">
                            <Link
                              to={`/jobs/${job.id}`}
                              className="text-primary text-decoration-none small fw-medium"
                              onClick={() => console.log('Job link clicked - job.id:', job.id, 'job:', job)}
                            >
                              View Details
                            </Link>
                            {/* Note: Applied status removed - not available in backend */}
                          </div>
                          <div className="d-flex align-items-center gap-2">
                            <button
                              onClick={() => handleSaveJob(job.id)}
                              className="btn btn-sm p-2 btn-outline-secondary"
                              title="Save job"
                            >
                              <i className="bi bi-heart"></i>
                            </button>
                            <Link
                              to={`/jobs/${job.id}`}
                              className="btn btn-primary btn-sm"
                              onClick={() => console.log('Apply link clicked - job.id:', job.id, 'job:', job)}
                            >
                              Apply Now
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.jobs.count > 0 && (
          <div className="d-flex align-items-center justify-content-between mt-4">
            <div className="small text-muted">
              Showing {jobs.length} of {pagination.jobs.count} jobs
            </div>
            <div className="d-flex gap-2">
              {pagination.jobs.previous && (
                <button
                  onClick={() => {
                    setCurrentPage(prev => prev - 1);
                    dispatch(fetchJobs({ ...filters, page: currentPage - 1 }));
                  }}
                  className="btn btn-outline-secondary btn-sm"
                >
                  Previous
                </button>
              )}
              {pagination.jobs.next && (
                <button
                  onClick={() => {
                    setCurrentPage(prev => prev + 1);
                    dispatch(fetchJobs({ ...filters, page: currentPage + 1 }));
                  }}
                  className="btn btn-outline-secondary btn-sm"
                >
                  Next
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobsList;