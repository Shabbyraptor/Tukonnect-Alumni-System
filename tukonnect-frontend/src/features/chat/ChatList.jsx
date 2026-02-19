import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchRooms, 
  searchRooms,
  joinRoom,
  leaveRoom,
  fetchUnreadCounts
} from '../../store/slices/chatSlice';
import ProfilePicture from '../../components/ui/ProfilePicture';

const ChatList = () => {
  const [filters, setFilters] = useState({
    search: '',
    room_type: '', // public, private, direct
    is_member: '', // true, false, all
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const dispatch = useDispatch();
  const { 
    rooms, 
    unreadCounts,
    isLoading, 
    error, 
    success,
    pagination 
  } = useSelector((state) => state.chat);

  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      // Fetch rooms and unread counts when component mounts
      dispatch(fetchRooms(filters));
      dispatch(fetchUnreadCounts());
    }
  }, [dispatch, isAuthenticated]);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    // Fetch rooms when filters change
    if (filters.search) {
      dispatch(searchRooms(filters));
    } else {
      dispatch(fetchRooms(filters));
    }
  }, [dispatch, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setCurrentPage(1);
  };

  const handleJoinRoom = async (roomId) => {
    if (!isAuthenticated) {
      alert('Please login to join chat rooms');
      return;
    }

    try {
      await dispatch(joinRoom(roomId)).unwrap();
    } catch (error) {
      console.error('Join room failed:', error);
    }
  };

  const handleLeaveRoom = async (roomId) => {
    if (!isAuthenticated) {
      alert('Please login to leave chat rooms');
      return;
    }

    try {
      await dispatch(leaveRoom(roomId)).unwrap();
    } catch (error) {
      console.error('Leave room failed:', error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInHours < 168) { // 7 days
      return `${Math.floor(diffInHours / 24)}d ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }
  };

  const getRoomTypeBadge = (type) => {
    switch (type) {
      case 'public':
        return <span className="badge bg-success"><i className="bi bi-globe me-1"></i>Public</span>;
      case 'private':
        return <span className="badge bg-warning"><i className="bi bi-lock me-1"></i>Private</span>;
      case 'direct':
        return <span className="badge bg-primary"><i className="bi bi-chat me-1"></i>Direct</span>;
      default:
        return <span className="badge bg-secondary"><i className="bi bi-question-circle me-1"></i>Unknown</span>;
    }
  };

  const getRoomTypeIcon = (type) => {
    switch (type) {
      case 'public':
        return <i className="bi bi-globe text-success fs-4"></i>;
      case 'private':
        return <i className="bi bi-lock text-warning fs-4"></i>;
      case 'direct':
        return <i className="bi bi-chat text-primary fs-4"></i>;
      default:
        return <i className="bi bi-question-circle text-muted fs-4"></i>;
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
                  <h3 className="h5 fw-medium text-theme-primary mt-3 mb-2">Authentication Required</h3>
                  <p className="text-muted mb-4">
                    Please login to access chat rooms.
                  </p>
                  <Link to="/login" className="btn btn-primary">
                    <i className="bi bi-box-arrow-in-right me-2"></i>Login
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
    <div className="min-vh-100 bg-light py-4">
      <div className="container">
        {/* Header */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between">
                  <div className="mb-3 mb-md-0">
                    <h1 className="h3 mb-1 fw-bold text-theme-primary">
                      <i className="bi bi-chat-dots me-2 text-primary"></i>
                      Chat Rooms
                      <span className={`badge rounded-pill ms-2 ${isOnline ? 'bg-success' : 'bg-warning'}`}>
                        <i className={`bi ${isOnline ? 'bi-wifi' : 'bi-wifi-off'} me-1`}></i>
                        {isOnline ? 'Online' : 'Offline'}
                      </span>
                    </h1>
                    <p className="text-muted mb-0">
                      Connect and chat with the Tukonnect community
                      {!isOnline && <span className="text-warning ms-2">• Messages will be sent when online</span>}
                    </p>
                  </div>
                  <div className="d-flex gap-2">
                    <button className="btn btn-outline-primary btn-sm">
                      <i className="bi bi-search me-1"></i>Find Users
                    </button>
                    <button className="btn btn-primary btn-sm">
                      <i className="bi bi-plus-circle me-1"></i>Create Room
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <div className="row g-3">
                  <div className="col-md-3">
                    <label className="form-label fw-semibold">Search</label>
                    <input
                      type="text"
                      placeholder="Search rooms..."
                      className="form-control"
                      value={filters.search}
                      onChange={(e) => handleFilterChange('search', e.target.value)}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-semibold">Room Type</label>
                    <select
                      className="form-select"
                      value={filters.room_type}
                      onChange={(e) => handleFilterChange('room_type', e.target.value)}
                    >
                      <option value="">All Types</option>
                      <option value="public">Public</option>
                      <option value="private">Private</option>
                      <option value="direct">Direct Message</option>
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-semibold">Membership</label>
                    <select
                      className="form-select"
                      value={filters.is_member}
                      onChange={(e) => handleFilterChange('is_member', e.target.value)}
                    >
                      <option value="">All Rooms</option>
                      <option value="true">Joined</option>
                      <option value="false">Not Joined</option>
                    </select>
                  </div>
                  <div className="col-md-3 d-flex align-items-end">
                    <button
                      onClick={() => setFilters({ search: '', room_type: '', is_member: '' })}
                      className="btn btn-outline-secondary w-100"
                    >
                      <i className="bi bi-x-circle me-1"></i>Clear Filters
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="row mb-4">
            <div className="col-12">
              <div className="alert alert-success alert-dismissible fade show" role="alert">
                <i className="bi bi-check-circle me-2"></i>
                {success}
                <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="row mb-4">
            <div className="col-12">
              <div className="alert alert-danger alert-dismissible fade show" role="alert">
                <i className="bi bi-exclamation-triangle me-2"></i>
                {typeof error === 'string' ? error : 'Failed to load chat rooms'}
                <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
              </div>
            </div>
          </div>
        )}

        {/* Rooms List */}
        <div className="row">
          <div className="col-12">
            {isLoading ? (
              <div className="row g-3">
                {[...Array(5)].map((_, index) => (
                  <div key={index} className="col-12">
                    <div className="card border-0 shadow-sm">
                      <div className="card-body p-4">
                        <div className="d-flex align-items-start">
                          <div className="placeholder-glow">
                            <div className="placeholder rounded" style={{ width: '48px', height: '48px' }}></div>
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
            ) : rooms.length === 0 ? (
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5">
                  <i className="bi bi-chat-dots text-muted" style={{ fontSize: '3rem' }}></i>
                  <h5 className="text-muted mt-3 mb-2">No chat rooms found</h5>
                  <p className="text-muted mb-4">
                    {Object.values(filters).some(filter => filter) 
                      ? 'Try adjusting your filters to see more rooms.'
                      : 'Be the first to create a chat room!'}
                  </p>
                  <button className="btn btn-primary">
                    <i className="bi bi-plus-circle me-2"></i>Create New Room
                  </button>
                </div>
              </div>
            ) : (
              <div className="row g-3">
                {rooms.map((room) => (
                  <div key={room.id} className="col-12">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body p-4">
                        <div className="d-flex align-items-start">
                          {/* Room Icon */}
                          <div className="flex-shrink-0 me-3">
                            <div className="d-flex align-items-center justify-content-center bg-light rounded" style={{ width: '48px', height: '48px' }}>
                              {getRoomTypeIcon(room.room_type)}
                            </div>
                          </div>

                          {/* Room Content */}
                          <div className="flex-grow-1">
                            <div className="d-flex justify-content-between align-items-start mb-3">
                              <div className="flex-grow-1">
                                <h5 className="card-title mb-1">
                                  <Link 
                                    to={`/chat/${room.id}`}
                                    className="text-decoration-none text-theme-primary"
                                  >
                                    {room.name}
                                  </Link>
                                </h5>
                                <p className="text-muted small mb-2">
                                  {room.description}
                                </p>
                                
                                {/* Room Meta */}
                                <div className="d-flex flex-wrap gap-3 text-muted small mb-3">
                                  <span><i className="bi bi-calendar me-1"></i>Created {formatDate(room.created_at)}</span>
                                  <span><i className="bi bi-people me-1"></i>{room.member_count || 0} members</span>
                                  {room.last_message && (
                                    <span><i className="bi bi-clock me-1"></i>Last activity {formatDate(room.last_message.created_at)}</span>
                                  )}
                                </div>

                                {/* Room Tags */}
                                <div className="d-flex flex-wrap gap-2 mb-3">
                                  {getRoomTypeBadge(room.room_type)}
                                  {room.is_member && (
                                    <span className="badge bg-success">
                                      <i className="bi bi-check-circle me-1"></i>Joined
                                    </span>
                                  )}
                                  {room.is_archived && (
                                    <span className="badge bg-secondary">
                                      <i className="bi bi-archive me-1"></i>Archived
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Room Stats */}
                              <div className="d-flex align-items-center gap-3">
                                <div className="text-center">
                                  <div className="h5 mb-0 text-theme-primary">
                                    {room.member_count || 0}
                                  </div>
                                  <small className="text-muted">members</small>
                                </div>
                                {unreadCounts[room.id] > 0 && (
                                  <div className="text-center">
                                    <div className="h5 mb-0 text-danger">
                                      {unreadCounts[room.id]}
                                    </div>
                                    <small className="text-muted">unread</small>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Last Message Preview */}
                            {room.last_message && (
                              <div className="alert alert-light mb-3">
                                <div className="d-flex align-items-center">
                                  <span className="fw-semibold me-2">
                                    {room.last_message.author?.username || 'Anonymous'}:
                                  </span>
                                  <span className="text-muted small text-truncate">
                                    {room.last_message.content}
                                  </span>
                                </div>
                              </div>
                            )}

                            {/* Room Actions */}
                            <div className="d-flex justify-content-between align-items-center">
                              <div className="d-flex align-items-center gap-3">
                                <Link
                                  to={`/chat/${room.id}`}
                                  className="btn btn-outline-primary btn-sm"
                                >
                                  <i className="bi bi-chat me-1"></i>Enter Chat
                                </Link>
                                {room.is_member && (
                                  <span className="text-success small">
                                    <i className="bi bi-check-circle me-1"></i>Member
                                  </span>
                                )}
                              </div>
                              <div className="btn-group btn-group-sm" role="group">
                                {room.is_member ? (
                                  <button
                                    onClick={() => handleLeaveRoom(room.id)}
                                    className="btn btn-outline-danger"
                                  >
                                    <i className="bi bi-box-arrow-right me-1"></i>Leave
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleJoinRoom(room.id)}
                                    className="btn btn-primary"
                                  >
                                    <i className="bi bi-person-plus me-1"></i>Join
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

        {/* Pagination */}
        {pagination.rooms.count > 0 && (
          <div className="row mt-4">
            <div className="col-12">
              <div className="d-flex justify-content-between align-items-center">
                <div className="text-muted small">
                  Showing {rooms.length} of {pagination.rooms.count} rooms
                </div>
                <div className="btn-group" role="group">
                  {pagination.rooms.previous && (
                    <button
                      onClick={() => {
                        setCurrentPage(prev => prev - 1);
                        dispatch(fetchRooms({ ...filters, page: currentPage - 1 }));
                      }}
                      className="btn btn-outline-secondary btn-sm"
                    >
                      <i className="bi bi-chevron-left me-1"></i>Previous
                    </button>
                  )}
                  {pagination.rooms.next && (
                    <button
                      onClick={() => {
                        setCurrentPage(prev => prev + 1);
                        dispatch(fetchRooms({ ...filters, page: currentPage + 1 }));
                      }}
                      className="btn btn-outline-secondary btn-sm"
                    >
                      Next<i className="bi bi-chevron-right ms-1"></i>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatList;
