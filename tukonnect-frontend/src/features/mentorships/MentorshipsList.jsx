import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchMentors, 
  fetchMentorshipCategories,
  sendMentorshipRequest,
  searchMentors
} from '../../store/slices/mentorshipsSlice';

const MentorshipsList = () => {
  const [filters, setFilters] = useState({
    category: '',
    experience_level: '',
    search: '',
    location: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [requestData, setRequestData] = useState({
    message: '',
    preferred_time: '',
    goals: ''
  });

  const dispatch = useDispatch();
  const { 
    mentors = [], 
    categories = [], 
    isLoading = false, 
    error = null, 
    success = null,
    pagination = { count: 0, next: null, previous: null }
  } = useSelector((state) => state.mentorships || {});

  const { isAuthenticated = false } = useSelector((state) => state.auth || {});

  useEffect(() => {
    // Fetch mentors when component mounts
    // Note: fetchMentorshipCategories commented out because backend endpoint doesn't exist
    dispatch(fetchMentors(filters));
    // dispatch(fetchMentorshipCategories());
  }, [dispatch]);

  useEffect(() => {
    // Fetch mentors when filters change
    if (filters.search) {
      dispatch(searchMentors(filters));
    } else {
      dispatch(fetchMentors(filters));
    }
  }, [dispatch, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setCurrentPage(1);
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      alert('Please login to send mentorship requests');
      return;
    }

    if (!requestData.message.trim()) {
      alert('Please provide a message');
      return;
    }

    try {
      await dispatch(sendMentorshipRequest({
        mentor: selectedMentor.id,
        message: requestData.message,
        preferred_time: requestData.preferred_time,
        goals: requestData.goals
      })).unwrap();
      
      setShowRequestModal(false);
      setSelectedMentor(null);
      setRequestData({ message: '', preferred_time: '', goals: '' });
    } catch (error) {
      console.error('Send request failed:', error);
    }
  };

  const openRequestModal = (mentor) => {
    setSelectedMentor(mentor);
    setShowRequestModal(true);
  };

  const getExperienceColor = (level) => {
    switch (level) {
      case 'entry': return 'bg-success bg-opacity-10 text-success';
      case 'mid': return 'bg-warning bg-opacity-10 text-warning';
      case 'senior': return 'bg-primary bg-opacity-10 text-primary';
      case 'expert': return 'bg-info bg-opacity-10 text-info';
      default: return 'bg-light text-theme-primary';
    }
  };

  const getRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <i key={i} className="bi bi-star-fill text-warning"></i>
      );
    }

    if (hasHalfStar) {
      stars.push(
        <i key="half" className="bi bi-star-half text-warning"></i>
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <i key={`empty-${i}`} className="bi bi-star text-muted"></i>
      );
    }

    return stars;
  };

  return (
    <div className="min-vh-100 bg-light py-4">
      <div className="container">
        {/* Header */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col-md-8">
                <h1 className="h2 fw-bold text-theme-primary mb-2">Find a Mentor</h1>
                <p className="text-muted mb-0">
                  Connect with experienced professionals to advance your career
                </p>
              </div>
              <div className="col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex flex-column flex-sm-row gap-2 justify-content-md-end">
                  <Link to="/mentorships/requests" className="btn btn-outline-primary btn-sm">
                    My Requests
                  </Link>
                  <Link to="/mentorships/sessions" className="btn btn-outline-primary btn-sm">
                    My Sessions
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
                  placeholder="Search mentors..."
                  className="form-control form-control-sm"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>

              {/* Category */}
              <div className="col-md-2">
                <label className="form-label fw-medium small">
                  Category
                </label>
                {/* Categories filter commented out - backend endpoint doesn't exist */}
                {/* <select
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
                </select> */}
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
                  <option value="expert">Expert Level</option>
                </select>
              </div>

              {/* Location */}
              <div className="col-md-2">
                <label className="form-label fw-medium small">
                  Location
                </label>
                <input
                  type="text"
                  placeholder="City, Country"
                  className="form-control form-control-sm"
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                />
              </div>

              {/* Clear Filters */}
              <div className="col-md-3 d-flex align-items-end">
                <button
                  onClick={() => setFilters({ category: '', experience_level: '', search: '', location: '' })}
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
            {typeof error === 'string' ? error : 'Failed to load mentors'}
          </div>
        )}

        {/* Mentors Grid */}
        {isLoading ? (
          <div className="row g-4">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="col-lg-4 col-md-6">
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
        ) : mentors.length === 0 ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <i className="bi bi-person-check text-muted" style={{ fontSize: '3rem' }}></i>
              <h3 className="h5 fw-medium text-theme-primary mt-3 mb-2">No mentors found</h3>
              <p className="text-muted">
                {Object.values(filters).some(filter => filter) 
                  ? 'Try adjusting your filters to see more mentors.'
                  : 'Check back later for new mentor profiles.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {mentors.map((mentor) => (
              <div key={mentor.id} className="col-lg-4 col-md-6">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body d-flex flex-column">
                    {/* Mentor Header */}
                    <div className="d-flex align-items-start gap-3 mb-3">
                      {mentor.profile_picture ? (
                        <img
                          src={mentor.profile_picture}
                          alt={mentor.user?.first_name || mentor.user?.username}
                          className="rounded-circle"
                          style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                        />
                      ) : (
                        <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center" 
                             style={{ width: '60px', height: '60px' }}>
                          <span className="fs-4 fw-bold text-primary">
                            {(mentor.user?.first_name || mentor.user?.username || 'M')[0]}
                          </span>
                        </div>
                      )}
                      <div className="flex-grow-1">
                        <h3 className="h5 fw-semibold text-theme-primary mb-1">
                          {mentor.user?.first_name} {mentor.user?.last_name}
                        </h3>
                        <p className="text-muted small mb-1">{mentor.title}</p>
                        <div className="d-flex align-items-center gap-2">
                          <div className="d-flex align-items-center">
                            {getRatingStars(mentor.rating || 0)}
                          </div>
                          <span className="small text-muted">
                            ({mentor.reviews_count || 0} reviews)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Mentor Bio */}
                    <p className="text-muted small mb-3 flex-grow-1" style={{ 
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {mentor.bio}
                    </p>

                    {/* Mentor Tags */}
                    <div className="d-flex flex-wrap gap-2 mb-3">
                      <span className={`badge ${getExperienceColor(mentor.experience_level)}`}>
                        {mentor.experience_level_display || mentor.experience_level}
                      </span>
                      {mentor.categories && mentor.categories.map((category, index) => (
                        <span key={index} className="badge bg-light text-theme-primary">
                          {category}
                        </span>
                      ))}
                      {mentor.location && (
                        <span className="badge bg-secondary bg-opacity-10 text-secondary">
                          <i className="bi bi-geo-alt me-1"></i>
                          {mentor.location}
                        </span>
                      )}
                    </div>

                    {/* Mentor Stats */}
                    <div className="d-flex justify-content-between align-items-center mb-3 small text-muted">
                      <div className="d-flex align-items-center gap-1">
                        <i className="bi bi-people"></i>
                        <span>{mentor.mentees_count || 0} mentees</span>
                      </div>
                      <div className="d-flex align-items-center gap-1">
                        <i className="bi bi-clock"></i>
                        <span>{mentor.availability || 'Available'}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="d-flex gap-2">
                      <button
                        onClick={() => openRequestModal(mentor)}
                        className="btn btn-primary btn-sm flex-grow-1"
                        disabled={!isAuthenticated}
                      >
                        <i className="bi bi-send me-1"></i>
                        Request Mentorship
                      </button>
                      <Link
                        to={`/mentorships/${mentor.id}`}
                        className="btn btn-outline-primary btn-sm"
                      >
                        View Profile
                      </Link>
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
              Showing {mentors.length} of {pagination.count} mentors
            </div>
            <div className="d-flex gap-2">
              {pagination.previous && (
                <button
                  onClick={() => {
                    setCurrentPage(prev => prev - 1);
                    dispatch(fetchMentors({ ...filters, page: currentPage - 1 }));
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
                    dispatch(fetchMentors({ ...filters, page: currentPage + 1 }));
                  }}
                  className="btn btn-outline-secondary btn-sm"
                >
                  Next
                </button>
              )}
            </div>
          </div>
        )}

        {/* Request Modal */}
        {showRequestModal && selectedMentor && (
          <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">
                    Request Mentorship from {selectedMentor.user?.first_name} {selectedMentor.user?.last_name}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowRequestModal(false)}
                  ></button>
                </div>
                <form onSubmit={handleSendRequest}>
                  <div className="modal-body">
                    <div className="mb-3">
                      <label className="form-label">Message</label>
                      <textarea
                        className="form-control"
                        rows="4"
                        placeholder="Tell the mentor about yourself and what you hope to learn..."
                        value={requestData.message}
                        onChange={(e) => setRequestData(prev => ({ ...prev, message: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Preferred Time</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., Weekends, Evenings, etc."
                        value={requestData.preferred_time}
                        onChange={(e) => setRequestData(prev => ({ ...prev, preferred_time: e.target.value }))}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Goals</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="What do you want to achieve through mentorship?"
                        value={requestData.goals}
                        onChange={(e) => setRequestData(prev => ({ ...prev, goals: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setShowRequestModal(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      Send Request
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

export default MentorshipsList;