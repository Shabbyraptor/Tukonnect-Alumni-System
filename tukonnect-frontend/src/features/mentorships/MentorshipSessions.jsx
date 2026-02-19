import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMentorshipSessions } from '../../store/slices/mentorshipsSlice';
import ProfilePicture from '../../components/ui/ProfilePicture';

const MentorshipSessions = () => {
  const [sessionType, setSessionType] = useState('all'); // all, upcoming, past
  const [selectedSession, setSelectedSession] = useState(null);
  const [showSessionModal, setShowSessionModal] = useState(false);

  const dispatch = useDispatch();
  const { sessions, isLoading, error } = useSelector((state) => state.mentorships);
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchMentorshipSessions({ type: sessionType }));
    }
  }, [dispatch, sessionType, isAuthenticated]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSessionStatusBadge = (status) => {
    switch (status) {
      case 'scheduled':
        return <span className="badge bg-primary"><i className="bi bi-calendar-check me-1"></i>Scheduled</span>;
      case 'completed':
        return <span className="badge bg-success"><i className="bi bi-check-circle me-1"></i>Completed</span>;
      case 'cancelled':
        return <span className="badge bg-danger"><i className="bi bi-x-circle me-1"></i>Cancelled</span>;
      case 'in_progress':
        return <span className="badge bg-warning"><i className="bi bi-clock me-1"></i>In Progress</span>;
      default:
        return <span className="badge bg-secondary"><i className="bi bi-question-circle me-1"></i>Unknown</span>;
    }
  };

  const isSessionUpcoming = (sessionDate) => {
    return new Date(sessionDate) > new Date();
  };

  const isSessionPast = (sessionDate) => {
    return new Date(sessionDate) < new Date();
  };

  const openSessionModal = (session) => {
    setSelectedSession(session);
    setShowSessionModal(true);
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
                    Please login to view your mentorship sessions.
                  </p>
                  <a href="/login" className="btn btn-primary">
                    <i className="bi bi-box-arrow-in-right me-2"></i>Login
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
    <div className="min-vh-100 bg-light py-4">
      <div className="container">
        {/* Header */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between">
                  <div className="mb-3 mb-md-0">
                    <h1 className="h3 mb-1 fw-bold text-dark">
                      <i className="bi bi-people me-2 text-primary"></i>
                      Mentorship Sessions
                    </h1>
                    <p className="text-muted mb-0">
                      Track and manage your mentorship sessions
                    </p>
                  </div>
                  <div className="d-flex gap-2">
                    <a href="/mentorships" className="btn btn-outline-primary btn-sm">
                      <i className="bi bi-search me-1"></i>Browse Mentors
                    </a>
                    <a href="/mentorships/requests" className="btn btn-outline-secondary btn-sm">
                      <i className="bi bi-list-ul me-1"></i>My Requests
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-0">
                <ul className="nav nav-tabs nav-fill" role="tablist">
                  <li className="nav-item" role="presentation">
                    <button
                      className={`nav-link ${sessionType === 'all' ? 'active' : ''}`}
                      onClick={() => setSessionType('all')}
                    >
                      <i className="bi bi-list me-1"></i>All Sessions
                    </button>
                  </li>
                  <li className="nav-item" role="presentation">
                    <button
                      className={`nav-link ${sessionType === 'upcoming' ? 'active' : ''}`}
                      onClick={() => setSessionType('upcoming')}
                    >
                      <i className="bi bi-calendar-check me-1"></i>Upcoming
                    </button>
                  </li>
                  <li className="nav-item" role="presentation">
                    <button
                      className={`nav-link ${sessionType === 'past' ? 'active' : ''}`}
                      onClick={() => setSessionType('past')}
                    >
                      <i className="bi bi-clock-history me-1"></i>Past Sessions
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="row mb-4">
            <div className="col-12">
              <div className="alert alert-danger alert-dismissible fade show" role="alert">
                <i className="bi bi-exclamation-triangle me-2"></i>
                {typeof error === 'string' ? error : 'Failed to load sessions'}
                <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
              </div>
            </div>
          </div>
        )}

        {/* Sessions List */}
        <div className="row">
          <div className="col-12">
            {isLoading ? (
              <div className="row g-3">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="col-12">
                    <div className="card border-0 shadow-sm">
                      <div className="card-body p-4">
                        <div className="d-flex align-items-start">
                          <div className="placeholder-glow">
                            <div className="placeholder rounded-circle" style={{ width: '48px', height: '48px' }}></div>
                          </div>
                          <div className="flex-grow-1 ms-3">
                            <div className="placeholder-glow">
                              <span className="placeholder col-6 mb-2"></span>
                              <span className="placeholder col-4 mb-2"></span>
                              <span className="placeholder col-3"></span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : sessions.length === 0 ? (
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5">
                  <i className="bi bi-calendar-x text-muted" style={{ fontSize: '3rem' }}></i>
                  <h5 className="text-muted mt-3 mb-2">
                    {sessionType === 'all' ? 'No sessions yet' :
                     sessionType === 'upcoming' ? 'No upcoming sessions' :
                     'No past sessions'}
                  </h5>
                  <p className="text-muted mb-4">
                    {sessionType === 'all' ? 'You don\'t have any mentorship sessions yet.' :
                     sessionType === 'upcoming' ? 'You don\'t have any upcoming sessions.' :
                     'You don\'t have any past sessions.'}
                  </p>
                  <a href="/mentorships" className="btn btn-primary">
                    <i className="bi bi-search me-2"></i>Browse Mentors
                  </a>
                </div>
              </div>
            ) : (
              <div className="row g-3">
                {sessions.map((session) => (
                  <div key={session.id} className="col-12">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body p-4">
                        <div className="d-flex align-items-start">
                          {/* Profile Picture */}
                          <div className="flex-shrink-0 me-3">
                            <ProfilePicture
                              user={session.mentor || session.mentee}
                              size="md"
                              showBorder={true}
                            />
                          </div>

                          {/* Session Info */}
                          <div className="flex-grow-1">
                            <div className="d-flex justify-content-between align-items-start mb-3">
                              <div>
                                <h5 className="card-title mb-1 fw-semibold">
                                  {session.mentor?.full_name || session.mentee?.full_name}
                                </h5>
                                <p className="text-muted small mb-1">
                                  {session.mentor?.title || session.mentee?.title}
                                </p>
                                <span className="badge bg-light text-dark">
                                  {session.mentor ? 'Mentor' : 'Mentee'}
                                </span>
                              </div>
                              <div>
                                {getSessionStatusBadge(session.status)}
                              </div>
                            </div>

                            {/* Session Details */}
                            <div className="row g-2 mb-3">
                              <div className="col-sm-6">
                                <div className="d-flex align-items-center text-muted small">
                                  <i className="bi bi-calendar-event me-2"></i>
                                  {formatDate(session.scheduled_date)}
                                </div>
                              </div>
                              <div className="col-sm-6">
                                <div className="d-flex align-items-center text-muted small">
                                  <i className="bi bi-clock me-2"></i>
                                  {session.duration || '60'} minutes
                                </div>
                              </div>
                              {session.location && (
                                <div className="col-sm-6">
                                  <div className="d-flex align-items-center text-muted small">
                                    <i className="bi bi-geo-alt me-2"></i>
                                    {session.location}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Session Description */}
                            {session.description && (
                              <div className="mb-3">
                                <p className="text-muted small mb-0">
                                  {session.description}
                                </p>
                              </div>
                            )}

                            {/* Session Notes */}
                            {session.notes && (
                              <div className="alert alert-light mb-3">
                                <h6 className="alert-heading small mb-1">Notes:</h6>
                                <p className="small mb-0">{session.notes}</p>
                              </div>
                            )}

                            {/* Session Actions */}
                            <div className="d-flex justify-content-between align-items-center">
                              <div className="d-flex gap-2">
                                {session.meeting_link && (
                                  <span className="badge bg-success">
                                    <i className="bi bi-camera-video me-1"></i>Online Meeting
                                  </span>
                                )}
                                {isSessionUpcoming(session.scheduled_date) && (
                                  <span className="badge bg-primary">
                                    <i className="bi bi-arrow-up-circle me-1"></i>Upcoming
                                  </span>
                                )}
                                {isSessionPast(session.scheduled_date) && (
                                  <span className="badge bg-secondary">
                                    <i className="bi bi-clock-history me-1"></i>Past
                                  </span>
                                )}
                              </div>
                              <div className="btn-group btn-group-sm" role="group">
                                <button
                                  onClick={() => openSessionModal(session)}
                                  className="btn btn-outline-primary"
                                >
                                  <i className="bi bi-eye me-1"></i>View Details
                                </button>
                                {session.meeting_link && isSessionUpcoming(session.scheduled_date) && (
                                  <a
                                    href={session.meeting_link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-primary"
                                  >
                                    <i className="bi bi-camera-video me-1"></i>Join Meeting
                                  </a>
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

        {/* Session Details Modal */}
        {showSessionModal && selectedSession && (
          <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-lg">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">
                    <i className="bi bi-calendar-event me-2"></i>
                    Session Details
                  </h5>
                  <button 
                    type="button" 
                    className="btn-close" 
                    onClick={() => setShowSessionModal(false)}
                  ></button>
                </div>
                <div className="modal-body">
                  <div className="row g-3 mb-4">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Date & Time</label>
                      <p className="text-muted mb-0">
                        {formatDate(selectedSession.scheduled_date)}
                      </p>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Duration</label>
                      <p className="text-muted mb-0">
                        {selectedSession.duration || '60'} minutes
                      </p>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Status</label>
                      <div>
                        {getSessionStatusBadge(selectedSession.status)}
                      </div>
                    </div>
                    {selectedSession.location && (
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Location</label>
                        <p className="text-muted mb-0">{selectedSession.location}</p>
                      </div>
                    )}
                  </div>

                  {/* Participants */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">Participants</label>
                    <div className="row g-2">
                      {selectedSession.mentor && (
                        <div className="col-md-6">
                          <div className="d-flex align-items-center p-3 bg-light rounded">
                            <ProfilePicture
                              user={selectedSession.mentor}
                              size="sm"
                              showBorder={true}
                              className="me-3"
                            />
                            <div>
                              <p className="mb-0 fw-semibold">{selectedSession.mentor.full_name}</p>
                              <small className="text-muted">Mentor</small>
                            </div>
                          </div>
                        </div>
                      )}
                      {selectedSession.mentee && (
                        <div className="col-md-6">
                          <div className="d-flex align-items-center p-3 bg-light rounded">
                            <ProfilePicture
                              user={selectedSession.mentee}
                              size="sm"
                              showBorder={true}
                              className="me-3"
                            />
                            <div>
                              <p className="mb-0 fw-semibold">{selectedSession.mentee.full_name}</p>
                              <small className="text-muted">Mentee</small>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  {selectedSession.description && (
                    <div className="mb-4">
                      <label className="form-label fw-semibold">Description</label>
                      <p className="text-muted mb-0">{selectedSession.description}</p>
                    </div>
                  )}

                  {/* Notes */}
                  {selectedSession.notes && (
                    <div className="mb-4">
                      <label className="form-label fw-semibold">Notes</label>
                      <div className="alert alert-light">
                        <p className="mb-0">{selectedSession.notes}</p>
                      </div>
                    </div>
                  )}

                  {/* Meeting Link */}
                  {selectedSession.meeting_link && (
                    <div className="mb-4">
                      <label className="form-label fw-semibold">Meeting Link</label>
                      <div className="d-flex align-items-center">
                        <a
                          href={selectedSession.meeting_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline-primary btn-sm me-2"
                        >
                          <i className="bi bi-camera-video me-1"></i>Join Meeting
                        </a>
                        <small className="text-muted">{selectedSession.meeting_link}</small>
                      </div>
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <button
                    onClick={() => setShowSessionModal(false)}
                    className="btn btn-secondary"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MentorshipSessions;
