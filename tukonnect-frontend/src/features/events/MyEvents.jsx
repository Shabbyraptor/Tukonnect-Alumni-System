import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserEvents } from '../../store/slices/eventsSlice';

const MyEvents = () => {
  const [eventType, setEventType] = useState('all'); // all, created, rsvped

  const dispatch = useDispatch();
  const { userEvents, isLoading, error } = useSelector((state) => state.events);
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchUserEvents(eventType));
    }
  }, [dispatch, eventType, isAuthenticated]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'going': return 'bg-green-100 text-green-800';
      case 'maybe': return 'bg-yellow-100 text-yellow-800';
      case 'not_going': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEventTypeColor = (type) => {
    switch (type) {
      case 'created': return 'bg-blue-100 text-blue-800';
      case 'rsvped': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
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
                    Please login to view your events.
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
                <h1 className="h2 fw-bold text-primary mb-2">My Events</h1>
                <p className="text-muted mb-0">
                  Events you've created or RSVPed to
                </p>
              </div>
              <div className="col-md-4 text-md-end mt-3 mt-md-0">
                <Link to="/events" className="btn btn-outline-primary">
                  <i className="bi bi-calendar-event me-2"></i>
                  Browse All Events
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
                    eventType === 'all' ? 'active text-primary' : 'text-muted'
                  }`}
                  onClick={() => setEventType('all')}
                  type="button"
                >
                  <i className="bi bi-calendar3 me-2"></i>
                  All Events
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link border-0 fw-medium ${
                    eventType === 'rsvped' ? 'active text-primary' : 'text-muted'
                  }`}
                  onClick={() => setEventType('rsvped')}
                  type="button"
                >
                  <i className="bi bi-person-check me-2"></i>
                  RSVPed Events
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link border-0 fw-medium ${
                    eventType === 'created' ? 'active text-primary' : 'text-muted'
                  }`}
                  onClick={() => setEventType('created')}
                  type="button"
                >
                  <i className="bi bi-plus-circle me-2"></i>
                  Created Events
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            {typeof error === 'string' ? error : 'Failed to load your events'}
            <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
          </div>
        )}

        {/* Events List */}
        {isLoading ? (
          <div className="row g-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <div className="d-flex align-items-start gap-3">
                      <div className="bg-light rounded" style={{ width: '64px', height: '64px' }}></div>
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
        ) : userEvents.length === 0 ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <i className="bi bi-calendar-x text-muted" style={{ fontSize: '3rem' }}></i>
              <h3 className="h5 fw-medium text-dark mt-3 mb-2">
                {eventType === 'all' ? 'No events yet' :
                 eventType === 'rsvped' ? 'No RSVPed events' :
                 'No created events'}
              </h3>
              <p className="text-muted mb-4">
                {eventType === 'all' ? 'You haven\'t created or RSVPed to any events yet.' :
                 eventType === 'rsvped' ? 'You haven\'t RSVPed to any events yet.' :
                 'You haven\'t created any events yet.'}
              </p>
              <Link to="/events" className="btn btn-primary">
                <i className="bi bi-calendar-event me-2"></i>
                Browse Events
              </Link>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {userEvents.map((event) => (
              <div key={event.id} className="col-12">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body">
                    <div className="d-flex align-items-start gap-3">
                      {/* Event Image */}
                      {event.image_url ? (
                        <img
                          src={event.image_url}
                          alt={event.title}
                          className="rounded"
                          style={{ width: '64px', height: '64px', objectFit: 'cover' }}
                        />
                      ) : (
                        <div className="bg-light rounded d-flex align-items-center justify-content-center" 
                             style={{ width: '64px', height: '64px' }}>
                          <i className="bi bi-calendar-event text-muted" style={{ fontSize: '1.5rem' }}></i>
                        </div>
                      )}

                      {/* Event Info */}
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div className="flex-grow-1">
                            <h5 className="card-title mb-1">{event.title}</h5>
                            <p className="card-text text-muted small mb-2" style={{ 
                              display: '-webkit-box', 
                              WebkitLineClamp: 2, 
                              WebkitBoxOrient: 'vertical', 
                              overflow: 'hidden' 
                            }}>
                              {event.description}
                            </p>
                          </div>
                          <div className="d-flex flex-column gap-2 ms-3">
                            <span className={`badge ${getEventTypeColor(event.event_type || 'rsvped')}`}>
                              {event.event_type === 'created' ? 'Created' : 'RSVPed'}
                            </span>
                            {event.rsvp_status && (
                              <span className={`badge ${getStatusColor(event.rsvp_status)}`}>
                                {event.rsvp_status_display || event.rsvp_status}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Event Details */}
                        <div className="d-flex gap-4 small text-muted mb-3">
                          <div className="d-flex align-items-center">
                            <i className="bi bi-calendar me-2"></i>
                            {formatDate(event.date)}
                          </div>
                          <div className="d-flex align-items-center">
                            <i className="bi bi-geo-alt me-2"></i>
                            {event.location}
                          </div>
                          <div className="d-flex align-items-center">
                            <i className="bi bi-people me-2"></i>
                            {event.attendees_count} attending
                          </div>
                        </div>

                        {/* Event Status */}
                        <div className="d-flex justify-content-between align-items-center">
                          <div className="d-flex gap-2">
                            <span className="badge bg-secondary">
                              {event.category_display || event.category}
                            </span>
                            {event.is_past && (
                              <span className="badge bg-warning">
                                Past Event
                              </span>
                            )}
                            {event.is_upcoming && (
                              <span className="badge bg-success">
                                Upcoming
                              </span>
                            )}
                          </div>
                          <Link
                            to={`/events/${event.id}`}
                            className="btn btn-outline-primary btn-sm"
                          >
                            View Details
                          </Link>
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

export default MyEvents;
