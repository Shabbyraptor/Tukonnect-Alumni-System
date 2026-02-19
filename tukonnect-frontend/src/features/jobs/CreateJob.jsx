import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createJob } from '../../store/slices/jobsSlice';

const CreateJob = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    company_name: '',
    company_logo: null,
    location: '',
    job_type: '',
    experience_level: '',
    category: '',
    salary_range: '',
    requirements: '',
    benefits: '',
    application_deadline: '',
    is_remote: false,
    contact_email: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { isLoading, error, success } = useSelector((state) => state.jobs);
  const { isAuthenticated } = useSelector((state) => state.auth);

  const jobTypes = [
    { value: 'full_time', label: 'Full Time' },
    { value: 'part_time', label: 'Part Time' },
    { value: 'contract', label: 'Contract' },
    { value: 'internship', label: 'Internship' },
    { value: 'freelance', label: 'Freelance' }
  ];

  const experienceLevels = [
    { value: 'entry', label: 'Entry Level' },
    { value: 'mid', label: 'Mid Level' },
    { value: 'senior', label: 'Senior Level' },
    { value: 'executive', label: 'Executive' }
  ];

  const categories = [
    { value: 'technology', label: 'Technology' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'sales', label: 'Sales' },
    { value: 'finance', label: 'Finance' },
    { value: 'hr', label: 'Human Resources' },
    { value: 'design', label: 'Design' },
    { value: 'operations', label: 'Operations' },
    { value: 'customer_service', label: 'Customer Service' }
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        company_logo: file
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Job title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Job description is required';
    }

    if (!formData.company_name.trim()) {
      newErrors.company_name = 'Company name is required';
    }

    if (!formData.location.trim() && !formData.is_remote) {
      newErrors.location = 'Job location is required for non-remote positions';
    }

    if (!formData.job_type) {
      newErrors.job_type = 'Job type is required';
    }

    if (!formData.experience_level) {
      newErrors.experience_level = 'Experience level is required';
    }

    if (!formData.category) {
      newErrors.category = 'Job category is required';
    }

    if (!formData.contact_email.trim()) {
      newErrors.contact_email = 'Contact email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.contact_email)) {
      newErrors.contact_email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      alert('Please login to post jobs');
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await dispatch(createJob(formData)).unwrap();
      navigate(`/jobs/${response.id}`);
    } catch (error) {
      console.error('Create job failed:', error);
      setErrors({ submit: 'Failed to create job posting. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/jobs');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5">
                  <i className="bi bi-shield-exclamation text-muted" style={{ fontSize: '3rem' }}></i>
                  <h3 className="h5 fw-medium text-dark mt-3 mb-2">Authentication Required</h3>
                  <p className="text-muted mb-4">
                    Please login to post job opportunities.
                  </p>
                  <button
                    onClick={() => navigate('/login')}
                    className="btn btn-primary"
                  >
                    Login
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-light py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            {/* Header */}
            <div className="d-flex align-items-center mb-4">
              <button
                onClick={() => navigate('/jobs')}
                className="btn btn-outline-secondary me-3"
              >
                <i className="bi bi-arrow-left"></i>
              </button>
              <div>
                <h1 className="h3 mb-0">Post a Job</h1>
                <p className="text-muted mb-0">Share your job opportunity with the community</p>
              </div>
            </div>

            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <form onSubmit={handleSubmit}>
                  {/* Job Information */}
                  <div className="row mb-4">
                    <div className="col-12">
                      <h5 className="fw-semibold mb-3">Job Information</h5>
                    </div>
                    <div className="col-12 mb-3">
                      <label htmlFor="title" className="form-label">Job Title *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder="e.g., Senior Software Engineer"
                      />
                      {errors.title && (
                        <div className="invalid-feedback">{errors.title}</div>
                      )}
                    </div>
                    <div className="col-12 mb-3">
                      <label htmlFor="description" className="form-label">Job Description *</label>
                      <textarea
                        className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                        id="description"
                        name="description"
                        rows="6"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="Describe the role, responsibilities, and what you're looking for..."
                        maxLength="2000"
                      />
                      <div className="form-text">
                        {formData.description.length}/2000 characters
                      </div>
                      {errors.description && (
                        <div className="invalid-feedback">{errors.description}</div>
                      )}
                    </div>
                  </div>

                  {/* Company Information */}
                  <div className="row mb-4">
                    <div className="col-12">
                      <h5 className="fw-semibold mb-3">Company Information</h5>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="company_name" className="form-label">Company Name *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.company_name ? 'is-invalid' : ''}`}
                        id="company_name"
                        name="company_name"
                        value={formData.company_name}
                        onChange={handleInputChange}
                        placeholder="Your company name"
                      />
                      {errors.company_name && (
                        <div className="invalid-feedback">{errors.company_name}</div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="company_logo" className="form-label">Company Logo</label>
                      <input
                        type="file"
                        className="form-control"
                        id="company_logo"
                        name="company_logo"
                        accept="image/*"
                        onChange={handleImageChange}
                      />
                      <div className="form-text">
                        Recommended size: 200x200 pixels. Max size: 2MB.
                      </div>
                    </div>
                    <div className="col-12 mb-3">
                      <label htmlFor="contact_email" className="form-label">Contact Email *</label>
                      <input
                        type="email"
                        className={`form-control ${errors.contact_email ? 'is-invalid' : ''}`}
                        id="contact_email"
                        name="contact_email"
                        value={formData.contact_email}
                        onChange={handleInputChange}
                        placeholder="hr@company.com"
                      />
                      {errors.contact_email && (
                        <div className="invalid-feedback">{errors.contact_email}</div>
                      )}
                    </div>
                  </div>

                  {/* Job Details */}
                  <div className="row mb-4">
                    <div className="col-12">
                      <h5 className="fw-semibold mb-3">Job Details</h5>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="job_type" className="form-label">Job Type *</label>
                      <select
                        className={`form-select ${errors.job_type ? 'is-invalid' : ''}`}
                        id="job_type"
                        name="job_type"
                        value={formData.job_type}
                        onChange={handleInputChange}
                      >
                        <option value="">Select job type</option>
                        {jobTypes.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                      {errors.job_type && (
                        <div className="invalid-feedback">{errors.job_type}</div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="experience_level" className="form-label">Experience Level *</label>
                      <select
                        className={`form-select ${errors.experience_level ? 'is-invalid' : ''}`}
                        id="experience_level"
                        name="experience_level"
                        value={formData.experience_level}
                        onChange={handleInputChange}
                      >
                        <option value="">Select experience level</option>
                        {experienceLevels.map((level) => (
                          <option key={level.value} value={level.value}>
                            {level.label}
                          </option>
                        ))}
                      </select>
                      {errors.experience_level && (
                        <div className="invalid-feedback">{errors.experience_level}</div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="category" className="form-label">Category *</label>
                      <select
                        className={`form-select ${errors.category ? 'is-invalid' : ''}`}
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                      >
                        <option value="">Select category</option>
                        {categories.map((category) => (
                          <option key={category.value} value={category.value}>
                            {category.label}
                          </option>
                        ))}
                      </select>
                      {errors.category && (
                        <div className="invalid-feedback">{errors.category}</div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="salary_range" className="form-label">Salary Range</label>
                      <input
                        type="text"
                        className="form-control"
                        id="salary_range"
                        name="salary_range"
                        value={formData.salary_range}
                        onChange={handleInputChange}
                        placeholder="e.g., $50,000 - $70,000"
                      />
                    </div>
                    <div className="col-12 mb-3">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="is_remote"
                          name="is_remote"
                          checked={formData.is_remote}
                          onChange={handleInputChange}
                        />
                        <label className="form-check-label" htmlFor="is_remote">
                          This is a remote position
                        </label>
                      </div>
                    </div>
                    {!formData.is_remote && (
                      <div className="col-12 mb-3">
                        <label htmlFor="location" className="form-label">Job Location *</label>
                        <input
                          type="text"
                          className={`form-control ${errors.location ? 'is-invalid' : ''}`}
                          id="location"
                          name="location"
                          value={formData.location}
                          onChange={handleInputChange}
                          placeholder="e.g., San Francisco, CA"
                        />
                        {errors.location && (
                          <div className="invalid-feedback">{errors.location}</div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Additional Information */}
                  <div className="row mb-4">
                    <div className="col-12">
                      <h5 className="fw-semibold mb-3">Additional Information</h5>
                    </div>
                    <div className="col-12 mb-3">
                      <label htmlFor="requirements" className="form-label">Requirements</label>
                      <textarea
                        className="form-control"
                        id="requirements"
                        name="requirements"
                        rows="4"
                        value={formData.requirements}
                        onChange={handleInputChange}
                        placeholder="List the key requirements and qualifications..."
                        maxLength="1000"
                      />
                      <div className="form-text">
                        {formData.requirements.length}/1000 characters
                      </div>
                    </div>
                    <div className="col-12 mb-3">
                      <label htmlFor="benefits" className="form-label">Benefits</label>
                      <textarea
                        className="form-control"
                        id="benefits"
                        name="benefits"
                        rows="3"
                        value={formData.benefits}
                        onChange={handleInputChange}
                        placeholder="List the benefits and perks offered..."
                        maxLength="500"
                      />
                      <div className="form-text">
                        {formData.benefits.length}/500 characters
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="application_deadline" className="form-label">Application Deadline</label>
                      <input
                        type="date"
                        className="form-control"
                        id="application_deadline"
                        name="application_deadline"
                        value={formData.application_deadline}
                        onChange={handleInputChange}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  </div>

                  {/* Guidelines */}
                  <div className="alert alert-info mb-4">
                    <h6 className="alert-heading">
                      <i className="bi bi-info-circle me-2"></i>
                      Job Posting Guidelines
                    </h6>
                    <ul className="mb-0 small">
                      <li>Provide accurate and detailed job information</li>
                      <li>Use clear and professional language</li>
                      <li>Include all necessary requirements and qualifications</li>
                      <li>Be transparent about salary and benefits when possible</li>
                      <li>Follow equal opportunity employment practices</li>
                    </ul>
                  </div>

                  {/* Error Message */}
                  {errors.submit && (
                    <div className="alert alert-danger" role="alert">
                      <i className="bi bi-exclamation-triangle me-2"></i>
                      {errors.submit}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="d-flex justify-content-end gap-3">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={handleCancel}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={isSubmitting || isLoading}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Posting...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-briefcase me-2"></i>
                          Post Job
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateJob;
