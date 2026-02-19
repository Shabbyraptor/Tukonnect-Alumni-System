import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchEvent, 
  rsvpToEvent,
  deleteRSVP,
  clearCurrentEvent 
} from '../../store/slices/eventsSlice';

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [rsvpStatus, setRsvpStatus] = useState('');
  const [rsvpComment, setRsvpComment] = useState('');
  const [showRSVPForm, setShowRSVPForm] = useState(false);

  const { currentEvent, isLoading, error } = useSelector((state) => state.events);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (id) {
      dispatch(fetchEvent(id));
    }
    
    return () => {
      dispatch(clearCurrentEvent());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (currentEvent?.user_rsvp) {
      setRsvpStatus(currentEvent.user_rsvp.status);
      setRsvpComment(currentEvent.user_rsvp.comment || '');
    }
  }, [currentEvent]);

  const handleRSVP = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      alert('Please login to RSVP to events');
      return;
    }

    if (!rsvpStatus) {
      alert('Please select an RSVP status');
      return;
    }

    try {
      await dispatch(rsvpToEvent({ 
        id: currentEvent.id, 
        rsvpData: { status: rsvpStatus, comment: rsvpComment } 
      })).unwrap();
      setShowRSVPForm(false);
    } catch (error) {
      console.error('RSVP failed:', error);
    }
  };

  const handleDeleteRSVP = async () => {
    if (!isAuthenticated) {
      alert('Please login to manage your RSVPs');
      return;
    }

    if (window.confirm('Are you sure you want to cancel your RSVP?')) {
      try {
        await dispatch(deleteRSVP(currentEvent.id)).unwrap();
        setRsvpStatus('');
        setRsvpComment('');
        setShowRSVPForm(false);
      } catch (error) {
        console.error('Delete RSVP failed:', error);
      }
    }
  };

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

  const getStatusColor = (status) => {
    switch (status) {
      case 'going': return 'bg-success';
      case 'maybe': return 'bg-warning';
      case 'not_going': return 'bg-danger';
      default: return 'bg-secondary';
    }
  };

  if (isLoading) {
    return (
      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-10">
              <div className="card border-0 shadow-sm">
                <div className="card-body p-5">
                  <div className="bg-light rounded mb-3" style={{ height: '32px', width: '75%' }}></div>
                  <div className="bg-light rounded mb-4" style={{ height: '20px', width: '50%' }}></div>
                  <div className="bg-light rounded mb-4" style={{ height: '120px' }}></div>
                  <div className="bg-light rounded" style={{ height: '48px' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !currentEvent) {
    return (
      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5">
                  <i className="bi bi-exclamation-triangle text-muted" style={{ fontSize: '3rem' }}></i>
                  <h3 className="h5 fw-medium text-dark mt-3 mb-2">Event not found</h3>
                  <p className="text-muted mb-4">
                    The event you're looking for doesn't exist or has been removed.
                  </p>
                  <Link to="/events" className="btn btn-primary">
                    <i className="bi bi-arrow-left me-2"></i>
                    Back to Events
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
        {/* Back Button */}
        <div className="mb-4">
          <button
            onClick={() => navigate(-1)}
            className="btn btn-outline-secondary btn-sm"
          >
            <i className="bi bi-arrow-left me-2"></i>
            Back to Events
          </button>
        </div>

        <div className="row g-4">
          {/* Main Content */}
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                {/* Event Image */}
                {currentEvent.image_url && (
                  <div className="mb-4">
                    <img
                      src={currentEvent.image_url}
                      alt={currentEvent.title}
                      className="img-fluid rounded"
                      style={{ height: '300px', objectFit: 'cover', width: '100%' }}
                    />
                  </div>
                )}

                {/* Event Header */}
                <div className="mb-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h1 className="h2 fw-bold text-primary mb-2">
                        {currentEvent.title}
                      </h1>
                      <div className="d-flex align-items-center gap-3 small text-muted">
                        <span className={`badge ${getStatusColor(currentEvent.category)}`}>
                          {currentEvent.category_display}
                        </span>
                        <span>Created by {currentEvent.created_by_name}</span>
                      </div>
                    </div>
                  </div>

                  {/* Event Details */}
                  <div className="row g-3 mb-4">
                    <div className="col-md-6">
                      <div className="d-flex align-items-center text-muted">
                        <i className="bi bi-calendar me-3"></i>
                        <div>
                          <p className="fw-medium text-dark mb-0">{formatDate(currentEvent.date)}</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="d-flex align-items-center text-muted">
                        <i className="bi bi-geo-alt me-3"></i>
                        <div>
                          <p className="fw-medium text-dark mb-0">{currentEvent.location}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="mb-4">
                    <h3 className="h5 fw-semibold text-dark mb-3">About this event</h3>
                    <p className="text-muted lh-lg" style={{ whiteSpace: 'pre-wrap' }}>
                      {currentEvent.description}
                    </p>
                  </div>

                  {/* Attendees Count */}
                  <div className="d-flex justify-content-between align-items-center p-3 bg-light rounded">
                    <div className="d-flex gap-4">
                      <div className="text-center">
                        <p className="h4 fw-bold text-success mb-0">{currentEvent.going_count}</p>
                        <p className="small text-muted mb-0">Going</p>
                      </div>
                      <div className="text-center">
                        <p className="h4 fw-bold text-warning mb-0">{currentEvent.maybe_count}</p>
                        <p className="small text-muted mb-0">Maybe</p>
                      </div>
                      <div className="text-center">
                        <p className="h4 fw-bold text-muted mb-0">{currentEvent.attendees_count}</p>
                        <p className="small text-muted mb-0">Total</p>
                      </div>
                    </div>
                    {currentEvent.max_attendees && (
                      <div className="text-end">
                        <p className="small text-muted mb-0">Capacity</p>
                        <p className="fw-medium text-dark mb-0">{currentEvent.max_attendees}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-lg-4">
            {/* RSVP Section */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <h3 className="h5 fw-semibold text-dark mb-3">RSVP</h3>
                
                {currentEvent.user_rsvp ? (
                  <div>
                    <div className="mb-3">
                      <span className={`badge ${getStatusColor(currentEvent.user_rsvp.status)}`}>
                        You're {currentEvent.user_rsvp.status_display}
                      </span>
                    </div>
                    
                    {currentEvent.user_rsvp.comment && (
                      <div className="mb-3">
                        <p className="small text-muted mb-1">Your comment:</p>
                        <p className="small text-dark">{currentEvent.user_rsvp.comment}</p>
                      </div>
                    )}
                    
                    <div className="d-grid gap-2">
                      <button
                        onClick={() => setShowRSVPForm(true)}
                        className="btn btn-outline-primary"
                      >
                        Update RSVP
                      </button>
                      <button
                        onClick={handleDeleteRSVP}
                        className="btn btn-outline-danger btn-sm"
                      >
                        Cancel RSVP
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    {!isAuthenticated ? (
                      <div className="text-center">
                        <p className="text-muted mb-3">Please login to RSVP to this event</p>
                        <Link to="/login" className="btn btn-primary w-100">
                          Login
                        </Link>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowRSVPForm(true)}
                        className="btn btn-primary w-100"
                      >
                        RSVP to Event
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Event Info */}
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h3 className="h5 fw-semibold text-dark mb-3">Event Information</h3>
                <div className="d-flex flex-column gap-3">
                  <div>
                    <p className="small fw-medium text-muted mb-1">Created</p>
                    <p className="small text-dark mb-0">
                      {new Date(currentEvent.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="small fw-medium text-muted mb-1">Status</p>
                    <p className="small text-dark mb-0 text-capitalize">
                      {currentEvent.is_active ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                  {currentEvent.is_past && (
                    <div className="p-3 bg-warning bg-opacity-10 border border-warning border-opacity-25 rounded">
                      <p className="small text-warning mb-0">This event has already occurred</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RSVP Modal */}
        {showRSVPForm && (
          <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">RSVP to Event</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowRSVPForm(false)}
                  ></button>
                </div>
                
                <form onSubmit={handleRSVP}>
                  <div className="modal-body">
                    <div className="mb-3">
                      <label className="form-label">
                        Will you attend?
                      </label>
                      <select
                        value={rsvpStatus}
                        onChange={(e) => setRsvpStatus(e.target.value)}
                        className="form-select"
                        required
                      >
                        <option value="">Select an option</option>
                        <option value="going">Going</option>
                        <option value="maybe">Maybe</option>
                        <option value="not_going">Not Going</option>
                      </select>
                    </div>
                    
                    <div className="mb-3">
                      <label className="form-label">
                        Comment (optional)
                      </label>
                      <textarea
                        value={rsvpComment}
                        onChange={(e) => setRsvpComment(e.target.value)}
                        className="form-control"
                        rows={3}
                        placeholder="Add a comment..."
                      />
                    </div>
                  </div>
                  
                  <div className="modal-footer">
                    <button
                      type="button"
                      onClick={() => setShowRSVPForm(false)}
                      className="btn btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                    >
                      Submit RSVP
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

export default EventDetail;
