import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchMentorshipRequests, 
  updateMentorshipRequest,
  cancelMentorshipRequest
} from '../../store/slices/mentorshipsSlice';

const MentorshipRequests = () => {
  const [requestType, setRequestType] = useState('all'); // all, sent, received
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [responseData, setResponseData] = useState({
    status: '',
    message: ''
  });

  const dispatch = useDispatch();
  const { requests, isLoading, error, success } = useSelector((state) => state.mentorships);
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchMentorshipRequests({ type: requestType }));
    }
  }, [dispatch, requestType, isAuthenticated]);

  const handleResponse = async (e) => {
    e.preventDefault();
    
    if (!responseData.status) {
      alert('Please select a response');
      return;
    }

    try {
      await dispatch(updateMentorshipRequest({
        requestId: selectedRequest.id,
        updateData: {
          status: responseData.status,
          response_message: responseData.message
        }
      })).unwrap();
      
      setShowResponseModal(false);
      setSelectedRequest(null);
      setResponseData({ status: '', message: '' });
    } catch (error) {
      console.error('Update request failed:', error);
    }
  };

  const handleCancelRequest = async (requestId) => {
    if (window.confirm('Are you sure you want to cancel this mentorship request?')) {
      try {
        await dispatch(cancelMentorshipRequest(requestId)).unwrap();
      } catch (error) {
        console.error('Cancel request failed:', error);
      }
    }
  };

  const openResponseModal = (request) => {
    setSelectedRequest(request);
    setShowResponseModal(true);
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
      case 'cancelled': return 'bg-gray-100 text-gray-800';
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
                    Please login to view your mentorship requests.
                  </p>
                  <a href="/login" className="btn btn-primary">
                    Login
                  </a>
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
                <h1 className="h2 fw-bold text-primary mb-2">Mentorship Requests</h1>
                <p className="text-muted mb-0">
                  Manage your mentorship requests and responses
                </p>
              </div>
              <div className="col-md-4 text-md-end mt-3 mt-md-0">
                <a href="/mentorships" className="btn btn-outline-primary">
                  <i className="bi bi-people me-2"></i>
                  Browse Mentors
                </a>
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
                    requestType === 'all' ? 'active text-primary' : 'text-muted'
                  }`}
                  onClick={() => setRequestType('all')}
                  type="button"
                >
                  <i className="bi bi-list-ul me-2"></i>
                  All Requests
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link border-0 fw-medium ${
                    requestType === 'sent' ? 'active text-primary' : 'text-muted'
                  }`}
                  onClick={() => setRequestType('sent')}
                  type="button"
                >
                  <i className="bi bi-send me-2"></i>
                  Sent Requests
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link border-0 fw-medium ${
                    requestType === 'received' ? 'active text-primary' : 'text-muted'
                  }`}
                  onClick={() => setRequestType('received')}
                  type="button"
                >
                  <i className="bi bi-inbox me-2"></i>
                  Received Requests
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
            {typeof error === 'string' ? error : 'Failed to load requests'}
            <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
          </div>
        )}

        {/* Requests List */}
        {isLoading ? (
          <div className="row g-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <div className="d-flex align-items-start gap-3">
                      <div className="bg-light rounded-circle" style={{ width: '48px', height: '48px' }}></div>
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
        ) : requests.length === 0 ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <i className="bi bi-chat-dots text-muted" style={{ fontSize: '3rem' }}></i>
              <h3 className="h5 fw-medium text-dark mt-3 mb-2">
                {requestType === 'all' ? 'No requests yet' :
                 requestType === 'sent' ? 'No sent requests' :
                 'No received requests'}
              </h3>
              <p className="text-muted mb-4">
                {requestType === 'all' ? 'You haven\'t sent or received any mentorship requests yet.' :
                 requestType === 'sent' ? 'You haven\'t sent any mentorship requests yet.' :
                 'You haven\'t received any mentorship requests yet.'}
              </p>
              <a href="/mentorships" className="btn btn-primary">
                <i className="bi bi-people me-2"></i>
                Browse Mentors
              </a>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {requests.map((request) => (
              <div key={request.id} className="col-12">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body">
                    <div className="d-flex align-items-start gap-3">
                      {/* Profile Picture */}
                      <div className="flex-shrink-0">
                        {request.mentor?.profile_picture_url ? (
                          <img
                            src={request.mentor.profile_picture_url}
                            alt={request.mentor.full_name}
                            className="rounded-circle"
                            style={{ width: '48px', height: '48px', objectFit: 'cover' }}
                          />
                        ) : (
                          <div className="bg-light rounded-circle d-flex align-items-center justify-content-center" 
                               style={{ width: '48px', height: '48px' }}>
                            <i className="bi bi-person text-muted" style={{ fontSize: '1.25rem' }}></i>
                          </div>
                        )}
                      </div>

                      {/* Request Info */}
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div className="flex-grow-1">
                            <h5 className="card-title mb-1">
                              {request.mentor?.full_name || request.mentee?.full_name}
                            </h5>
                            <p className="card-text text-muted small mb-1">
                              {request.mentor?.title || request.mentee?.title}
                            </p>
                            <p className="card-text text-muted small">
                              {requestType === 'sent' ? 'Requested mentorship from' : 'Requested mentorship from you'}
                            </p>
                          </div>
                          <div className="ms-3">
                            <span className={`badge ${getStatusColor(request.status)} d-flex align-items-center`}>
                              {getStatusIcon(request.status)}
                              <span className="ms-1 text-capitalize">{request.status}</span>
                            </span>
                          </div>
                        </div>

                        {/* Request Message */}
                        <div className="mb-3">
                          <p className="text-muted small" style={{ 
                            display: '-webkit-box', 
                            WebkitLineClamp: 3, 
                            WebkitBoxOrient: 'vertical', 
                            overflow: 'hidden' 
                          }}>
                            {request.message}
                          </p>
                        </div>

                        {/* Request Details */}
                        <div className="d-flex gap-4 small text-muted mb-3">
                          <div className="d-flex align-items-center">
                            <i className="bi bi-calendar me-2"></i>
                            {formatDate(request.created_at)}
                          </div>
                          {request.preferred_time && (
                            <div className="d-flex align-items-center">
                              <i className="bi bi-clock me-2"></i>
                              {request.preferred_time}
                            </div>
                          )}
                        </div>

                        {/* Response Message */}
                        {request.response_message && (
                          <div className="mb-3 p-3 bg-light rounded">
                            <p className="small fw-medium text-dark mb-1">Response:</p>
                            <p className="small text-muted mb-0">{request.response_message}</p>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="d-flex justify-content-between align-items-center">
                          <div className="d-flex gap-2">
                            {request.goals && (
                              <span className="badge bg-info">
                                Has Goals
                              </span>
                            )}
                          </div>
                          <div className="d-flex gap-2">
                            {requestType === 'received' && request.status === 'pending' && (
                              <button
                                onClick={() => openResponseModal(request)}
                                className="btn btn-primary btn-sm"
                              >
                                Respond
                              </button>
                            )}
                            {requestType === 'sent' && request.status === 'pending' && (
                              <button
                                onClick={() => handleCancelRequest(request.id)}
                                className="btn btn-outline-danger btn-sm"
                              >
                                Cancel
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

        {/* Response Modal */}
        {showResponseModal && selectedRequest && (
          <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">
                    Respond to {selectedRequest.mentee?.full_name}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowResponseModal(false)}
                  ></button>
                </div>
                
                <form onSubmit={handleResponse}>
                  <div className="modal-body">
                    <div className="mb-3">
                      <label className="form-label">
                        Response *
                      </label>
                      <select
                        value={responseData.status}
                        onChange={(e) => setResponseData(prev => ({ ...prev, status: e.target.value }))}
                        className="form-select"
                        required
                      >
                        <option value="">Select response</option>
                        <option value="accepted">Accept Request</option>
                        <option value="rejected">Decline Request</option>
                      </select>
                    </div>
                    
                    <div className="mb-3">
                      <label className="form-label">
                        Message
                      </label>
                      <textarea
                        value={responseData.message}
                        onChange={(e) => setResponseData(prev => ({ ...prev, message: e.target.value }))}
                        className="form-control"
                        rows={4}
                        placeholder="Add a message to the mentee..."
                      />
                    </div>
                  </div>
                  
                  <div className="modal-footer">
                    <button
                      type="button"
                      onClick={() => setShowResponseModal(false)}
                      className="btn btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                    >
                      Send Response
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MentorshipRequests;
