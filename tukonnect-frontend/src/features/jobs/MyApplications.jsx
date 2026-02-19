import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchApplications, 
  withdrawApplication
} from '../../store/slices/jobsSlice';

const MyApplications = () => {
  const [applicationStatus, setApplicationStatus] = useState('all'); // all, pending, accepted, rejected

  const dispatch = useDispatch();
  const { applications, isLoading, error, success } = useSelector((state) => state.jobs);
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchApplications({ status: applicationStatus }));
    }
  }, [dispatch, applicationStatus, isAuthenticated]);

  const handleWithdrawApplication = async (applicationId) => {
    if (window.confirm('Are you sure you want to withdraw this application?')) {
      try {
        await dispatch(withdrawApplication(applicationId)).unwrap();
      } catch (error) {
        console.error('Withdraw application failed:', error);
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'withdrawn': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'accepted':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'rejected':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      default:
        return null;
    }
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
                    Please login to view your job applications.
                  </p>
                  <Link to="/login" className="btn btn-primary">
                    Login
                  </Link>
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
        {/* Header */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col-md-8">
                <h1 className="h2 fw-bold text-primary mb-2">My Applications</h1>
                <p className="text-muted mb-0">
                  Track the status of your job applications
                </p>
              </div>
              <div className="col-md-4 text-md-end mt-3 mt-md-0">
                <Link to="/jobs" className="btn btn-outline-primary">
                  <i className="bi bi-briefcase me-2"></i>
                  Browse Jobs
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white border-0">
            <ul className="nav nav-tabs nav-fill border-0" role="tablist">
              <li className="nav-item">
                <button
                  className={`nav-link border-0 fw-medium ${
                    applicationStatus === 'all' ? 'active text-primary' : 'text-muted'
                  }`}
                  onClick={() => setApplicationStatus('all')}
                  type="button"
                >
                  <i className="bi bi-list-ul me-2"></i>
                  All Applications
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link border-0 fw-medium ${
                    applicationStatus === 'pending' ? 'active text-primary' : 'text-muted'
                  }`}
                  onClick={() => setApplicationStatus('pending')}
                  type="button"
                >
                  <i className="bi bi-clock me-2"></i>
                  Pending
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link border-0 fw-medium ${
                    applicationStatus === 'accepted' ? 'active text-primary' : 'text-muted'
                  }`}
                  onClick={() => setApplicationStatus('accepted')}
                  type="button"
                >
                  <i className="bi bi-check-circle me-2"></i>
                  Accepted
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link border-0 fw-medium ${
                    applicationStatus === 'rejected' ? 'active text-primary' : 'text-muted'
                  }`}
                  onClick={() => setApplicationStatus('rejected')}
                  type="button"
                >
                  <i className="bi bi-x-circle me-2"></i>
                  Rejected
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="alert alert-success alert-dismissible fade show" role="alert">
            {success}
            <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
          </div>
        )}

        {error && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            {typeof error === 'string' ? error : 'Failed to load applications'}
            <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
          </div>
        )}

        {/* Applications List */}
        {isLoading ? (
          <div className="row g-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <div className="d-flex align-items-start gap-3">
                      <div className="bg-light rounded" style={{ width: '48px', height: '48px' }}></div>
                      <div className="flex-grow-1">
                        <div className="bg-light rounded mb-2" style={{ height: '20px', width: '75%' }}></div>
                        <div className="bg-light rounded mb-3" style={{ height: '16px', width: '50%' }}></div>
                        <div className="bg-light rounded" style={{ height: '16px', width: '25%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <i className="bi bi-briefcase text-muted" style={{ fontSize: '3rem' }}></i>
              <h3 className="h5 fw-medium text-dark mt-3 mb-2">
                {applicationStatus === 'all' ? 'No applications yet' :
                 applicationStatus === 'pending' ? 'No pending applications' :
                 applicationStatus === 'accepted' ? 'No accepted applications' :
                 'No rejected applications'}
              </h3>
              <p className="text-muted mb-4">
                {applicationStatus === 'all' ? 'You haven\'t applied for any jobs yet.' :
                 applicationStatus === 'pending' ? 'You don\'t have any pending applications.' :
                 applicationStatus === 'accepted' ? 'You don\'t have any accepted applications.' :
                 'You don\'t have any rejected applications.'}
              </p>
              <Link to="/jobs" className="btn btn-primary">
                <i className="bi bi-briefcase me-2"></i>
                Browse Jobs
              </Link>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {applications.map((application) => (
              <div key={application.id} className="col-12">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body">
                    <div className="d-flex align-items-start gap-3">
                      {/* Company Logo */}
                      <div className="flex-shrink-0">
                        {application.job?.company_logo ? (
                          <img
                            src={application.job.company_logo}
                            alt={application.job.company_name}
                            className="rounded"
                            style={{ width: '48px', height: '48px', objectFit: 'cover' }}
                          />
                        ) : (
                          <div className="bg-light rounded d-flex align-items-center justify-content-center" 
                               style={{ width: '48px', height: '48px' }}>
                            <i className="bi bi-building text-muted" style={{ fontSize: '1.25rem' }}></i>
                          </div>
                        )}
                      </div>

                      {/* Application Info */}
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div className="flex-grow-1">
                            <h5 className="card-title mb-1">{application.job?.title}</h5>
                            <p className="card-text text-muted small mb-1">
                              {application.job?.company_name}
                            </p>
                            <p className="card-text text-muted small">
                              {application.job?.location}
                            </p>
                          </div>
                          <div className="ms-3">
                            <span className={`badge ${getStatusColor(application.status)} d-flex align-items-center`}>
                              {getStatusIcon(application.status)}
                              <span className="ms-1 text-capitalize">{application.status}</span>
                            </span>
                          </div>
                        </div>

                        {/* Application Details */}
                        <div className="d-flex gap-4 small text-muted mb-3">
                          <div className="d-flex align-items-center">
                            <i className="bi bi-calendar me-2"></i>
                            Applied {formatDate(application.applied_date)}
                          </div>
                          {application.job?.job_type && (
                            <div className="d-flex align-items-center">
                              <i className="bi bi-briefcase me-2"></i>
                              {application.job.job_type_display || application.job.job_type}
                            </div>
                          )}
                        </div>

                        {/* Cover Letter Preview */}
                        {application.cover_letter && (
                          <div className="mb-3">
                            <p className="text-muted small" style={{ 
                              display: '-webkit-box', 
                              WebkitLineClamp: 2, 
                              WebkitBoxOrient: 'vertical', 
                              overflow: 'hidden' 
                            }}>
                              {application.cover_letter}
                            </p>
                          </div>
                        )}

                        {/* Application Notes */}
                        {application.notes && (
                          <div className="mb-3 p-3 bg-light rounded">
                            <p className="small fw-medium text-dark mb-1">Notes:</p>
                            <p className="small text-muted mb-0">{application.notes}</p>
                          </div>
                        )}

                        {/* Application Actions */}
                        <div className="d-flex justify-content-between align-items-center">
                          <div className="d-flex gap-2">
                            {application.resume && (
                              <span className="badge bg-info">
                                Resume Attached
                              </span>
                            )}
                            {application.portfolio_url && (
                              <span className="badge bg-success">
                                Portfolio Link
                              </span>
                            )}
                          </div>
                          <div className="d-flex gap-2">
                            <Link
                              to={`/jobs/${application.job?.id}`}
                              className="btn btn-outline-primary btn-sm"
                            >
                              View Job
                            </Link>
                            {application.status === 'pending' && (
                              <button
                                onClick={() => handleWithdrawApplication(application.id)}
                                className="btn btn-outline-danger btn-sm"
                              >
                                Withdraw
                              </button>
                            )}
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
      </div>
    </div>
  );
};

export default MyApplications;
