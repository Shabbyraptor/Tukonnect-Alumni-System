import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchEvents, 
  fetchEventCategories,
  rsvpToEvent,
  deleteRSVP 
} from '../../store/slices/eventsSlice';

const EventsList = () => {
  const [filters, setFilters] = useState({
    category: '',
    time_filter: '',
    search: '',
  });
  const [currentPage, setCurrentPage] = useState(1);

  const dispatch = useDispatch();
  const { 
    events = [], 
    categories = [], 
    isLoading = false, 
    error = null, 
    pagination = { count: 0, next: null, previous: null }
  } = useSelector((state) => state.events || {});

  // Debug logging
  console.log('EventsList: Current state:', { events, isLoading, error, pagination });

  const { isAuthenticated = false } = useSelector((state) => state.auth || {});

  useEffect(() => {
    // Fetch events and categories when component mounts
    console.log('EventsList: Fetching events with filters:', filters);
    dispatch(fetchEvents(filters));
    dispatch(fetchEventCategories());
  }, [dispatch]);

  useEffect(() => {
    // Fetch events when filters change
    dispatch(fetchEvents(filters));
  }, [dispatch, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setCurrentPage(1);
  };

  const handleRSVP = async (eventId, status) => {
    if (!isAuthenticated) {
      alert('Please login to RSVP to events');
      return;
    }

    try {
      await dispatch(rsvpToEvent({ 
        id: eventId, 
        rsvpData: { status, comment: '' } 
      })).unwrap();
    } catch (error) {
      console.error('RSVP failed:', error);
    }
  };

  const handleDeleteRSVP = async (eventId) => {
    if (!isAuthenticated) {
      alert('Please login to manage your RSVPs');
      return;
    }

    try {
      await dispatch(deleteRSVP(eventId)).unwrap();
    } catch (error) {
      console.error('Delete RSVP failed:', error);
    }
  };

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

  const getRSVPButton = (event) => {
    if (!isAuthenticated) {
      return (
        <Link to="/login" className="btn btn-primary btn-sm">
          Login to RSVP
        </Link>
      );
    }

    const userRSVP = event.user_rsvp;
    
    if (userRSVP) {
      return (
        <div className="d-flex gap-2">
          <span className="small text-success fw-medium">
            {userRSVP.status_display}
          </span>
          <button
            onClick={() => handleDeleteRSVP(event.id)}
            className="btn btn-link btn-sm p-0 text-danger"
          >
            Cancel
          </button>
        </div>
      );
    }

    return (
      <div className="d-flex gap-2">
        <button
          onClick={() => handleRSVP(event.id, 'going')}
          className="btn btn-primary btn-sm"
        >
          Going
        </button>
        <button
          onClick={() => handleRSVP(event.id, 'maybe')}
          className="btn btn-outline-secondary btn-sm"
        >
          Maybe
        </button>
      </div>
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'going': return 'bg-success bg-opacity-10 text-success';
      case 'maybe': return 'bg-warning bg-opacity-10 text-warning';
      case 'not_going': return 'bg-danger bg-opacity-10 text-danger';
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
                <h1 className="h2 fw-bold text-theme-primary mb-2">Events</h1>
                <p className="text-theme-muted mb-0">
                  Discover and join networking events, workshops, and conferences
                </p>
              </div>
              <div className="col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex flex-column flex-sm-row gap-2 justify-content-md-end">
                  <Link to="/my-events" className="btn btn-outline-primary btn-sm">
                    My Events
                  </Link>
                  <Link to="/events/create" className="btn btn-primary btn-sm">
                    <i className="bi bi-plus-circle me-1"></i>
                    Create Event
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
              <div className="col-md-3">
                <label className="form-label fw-medium small">
                  Search
                </label>
                <input
                  type="text"
                  placeholder="Search events..."
                  className="form-control form-control-sm"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>

              {/* Category */}
              <div className="col-md-3">
                <label className="form-label fw-medium small">
                  Category
                </label>
                <select
                  className="form-select form-select-sm"
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                >
                  <option value="">All Categories</option>
                  {categories.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Time Filter */}
              <div className="col-md-3">
                <label className="form-label fw-medium small">
                  Time
                </label>
                <select
                  className="form-select form-select-sm"
                  value={filters.time_filter}
                  onChange={(e) => handleFilterChange('time_filter', e.target.value)}
                >
                  <option value="">All Time</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="past">Past</option>
                </select>
              </div>

              {/* Clear Filters */}
              <div className="col-md-3 d-flex align-items-end">
                <button
                  onClick={() => setFilters({ category: '', time_filter: '', search: '' })}
                  className="btn btn-outline-secondary btn-sm w-100"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="alert alert-danger" role="alert">
            {typeof error === 'string' ? error : 'Failed to load events'}
          </div>
        )}

        {/* Events Grid */}
        {isLoading ? (
          <div className="row g-4">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="col-md-6 col-lg-4">
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <div className="placeholder-glow">
                      <span className="placeholder col-6 mb-2"></span>
                      <span className="placeholder col-4 mb-3"></span>
                      <span className="placeholder col-12 mb-2"></span>
                      <span className="placeholder col-8 mb-2"></span>
                      <span className="placeholder col-4"></span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <i className="bi bi-calendar-event text-muted" style={{ fontSize: '3rem' }}></i>
              <h3 className="h5 fw-medium text-theme-primary mt-3 mb-2">No events found</h3>
              <p className="text-muted">
                {Object.values(filters).some(filter => filter) 
                  ? 'Try adjusting your filters to see more events.'
                  : 'Check back later for new events.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {events.map((event) => (
              <div key={event.id} className="col-md-6 col-lg-4">
                <div className="card border-0 shadow-sm h-100">
                  {/* Event Image */}
                  {event.image_url && (
                    <div className="card-img-top" style={{ height: '200px', overflow: 'hidden' }}>
                      <img
                        src={event.image_url}
                        alt={event.title}
                        className="w-100 h-100"
                        style={{ objectFit: 'cover' }}
                      />
                    </div>
                  )}

                  {/* Event Info */}
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex align-items-start justify-content-between mb-2">
                      <h3 className="h6 fw-semibold text-theme-primary mb-0" style={{ 
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {event.title}
                      </h3>
                      <span className={`badge ${getStatusColor(event.category)} ms-2`}>
                        {event.category_display}
                      </span>
                    </div>

                    <p className="text-muted small mb-3 flex-grow-1" style={{ 
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {event.description}
                    </p>

                    <div className="mb-3">
                      <div className="d-flex align-items-center small text-muted mb-1">
                        <i className="bi bi-calendar me-2"></i>
                        {formatDate(event.date)}
                      </div>
                      <div className="d-flex align-items-center small text-muted mb-1">
                        <i className="bi bi-geo-alt me-2"></i>
                        {event.location}
                      </div>
                      <div className="d-flex align-items-center small text-muted">
                        <i className="bi bi-people me-2"></i>
                        {event.attendees_count} attending
                      </div>
                    </div>

                    {/* RSVP Status */}
                    {event.user_rsvp && (
                      <div className="mb-3">
                        <span className={`badge ${getStatusColor(event.user_rsvp.status)}`}>
                          You're {event.user_rsvp.status_display}
                        </span>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="d-flex align-items-center justify-content-between mt-auto">
                      <Link
                        to={`/events/${event.id}`}
                        className="text-primary text-decoration-none small fw-medium"
                      >
                        View Details
                      </Link>
                      {getRSVPButton(event)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.count > 0 && (
          <div className="d-flex align-items-center justify-content-between mt-4">
            <div className="small text-muted">
              Showing {events.length} of {pagination.count} events
            </div>
            <div className="d-flex gap-2">
              {pagination.previous && (
                <button
                  onClick={() => {
                    setCurrentPage(prev => prev - 1);
                    dispatch(fetchEvents({ ...filters, page: currentPage - 1 }));
                  }}
                  className="btn btn-outline-secondary btn-sm"
                >
                  Previous
                </button>
              )}
              {pagination.next && (
                <button
                  onClick={() => {
                    setCurrentPage(prev => prev + 1);
                    dispatch(fetchEvents({ ...filters, page: currentPage + 1 }));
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

export default EventsList;