import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { setQuery, addToHistory } from '../../store/slices/searchSlice';
import { fetchNotificationStats } from '../../store/slices/notificationsSlice';
import ProfilePicture from '../ui/ProfilePicture';

const MediumNavbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { isAuthenticated = false, user = null } = useSelector((state) => state.auth || {});
  const { stats: notificationStats = { unread_count: 0 } } = useSelector((state) => state.notifications || {});
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Fetch notification stats when user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchNotificationStats());
      // Set up polling for real-time updates (every 30 seconds)
      const interval = setInterval(() => {
        dispatch(fetchNotificationStats());
      }, 30000);
      
      return () => clearInterval(interval);
    }
  }, [dispatch, isAuthenticated]);

  const handleLogout = () => {
    console.log('Logout button clicked');
    dispatch(logout());
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Add to search history
      dispatch(addToHistory(searchQuery.trim()));
      // Navigate to search results page
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}&type=all`);
    }
  };

  const navigationLinks = [
    { name: 'Home', path: '/' },
    { name: 'Articles', path: '/articles' },
    { name: 'Events', path: '/events' },
    { name: 'Forum', path: '/forum' },
    { name: 'Jobs', path: '/jobs' },
    { name: 'Mentorships', path: '/mentorships' },
  ];

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm border-bottom border-primary-subtle">
      <div className="container">
        {/* Brand */}
        <Link to="/" className="navbar-brand fw-bold fs-3 text-primary text-decoration-none">
          Tukonnect
        </Link>

        {/* Mobile Toggle Button */}
        <button 
          className="navbar-toggler border-0" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
          aria-controls="navbarNav" 
          aria-expanded="false" 
          aria-label="Toggle navigation"
          onClick={() => console.log('Mobile toggle button clicked')}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Collapsible Content */}
        <div className="collapse navbar-collapse" id="navbarNav">
          {/* Navigation Links */}
          <ul className="navbar-nav me-auto flex-wrap">
            {navigationLinks.map((link) => (
              <li className="nav-item" key={link.name}>
                <Link
                  to={link.path}
                  className="nav-link fw-medium text-theme-primary px-3"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>

          {/* Search and User Menu */}
          <div className="d-flex align-items-center gap-3 flex-shrink-0">
            {/* Search Input */}
            <form onSubmit={handleSearch} className="d-flex d-none d-lg-flex">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control form-control-sm border-primary-subtle"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ minWidth: '160px', maxWidth: '220px' }}
                />
                <button 
                  className="btn btn-outline-primary btn-sm" 
                  type="submit"
                >
                  <i className="bi bi-search"></i>
                </button>
              </div>
            </form>
            
            {/* Mobile Search Button */}
            <button 
              className="btn btn-outline-primary btn-sm d-lg-none"
              type="button"
              onClick={() => {/* You can add a mobile search modal here */}}
            >
              <i className="bi bi-search"></i>
            </button>

            {/* User Menu */}
            {isAuthenticated ? (
              <div className="dropdown">
                <button
                  className="btn btn-outline-primary dropdown-toggle btn-sm d-flex align-items-center"
                  type="button"
                  id="userDropdown"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  onClick={() => console.log('User dropdown button clicked')}
                >
                  <ProfilePicture 
                    user={user} 
                    size="xs" 
                    className="me-2"
                  />
                  {user?.first_name || user?.username || 'User'}
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow-lg" aria-labelledby="userDropdown">
                  <li className="dropdown-header bg-light">
                    <div className="d-flex align-items-center">
                      <ProfilePicture 
                        user={user} 
                        size="sm" 
                        className="me-2"
                        showBorder={true}
                      />
                      <div>
                        <div className="fw-semibold text-theme-primary">
                          {user?.first_name && user?.last_name 
                            ? `${user.first_name} ${user.last_name}` 
                            : user?.first_name || user?.username || 'User'}
                        </div>
                        <small className="text-muted">{user?.email}</small>
                      </div>
                    </div>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <Link to="/profile" className="dropdown-item">
                      <i className="bi bi-person me-2"></i>
                      View Profile
                    </Link>
                  </li>
                  <li>
                    <Link to="/profile/edit" className="dropdown-item">
                      <i className="bi bi-pencil-square me-2"></i>
                      Edit Profile
                    </Link>
                  </li>
                  <li>
                    <Link to="/notifications" className="dropdown-item d-flex align-items-center justify-content-between">
                      <span>
                        <i className="bi bi-bell me-2"></i>
                        Notifications
                      </span>
                      {notificationStats.unread_count > 0 && (
                        <span className="badge bg-danger rounded-pill">
                          {notificationStats.unread_count > 99 ? '99+' : notificationStats.unread_count}
                        </span>
                      )}
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <Link to="/my-events" className="dropdown-item">
                      <i className="bi bi-calendar-event me-2"></i>
                      My Events
                    </Link>
                  </li>
                  <li>
                    <Link to="/my-applications" className="dropdown-item">
                      <i className="bi bi-briefcase me-2"></i>
                      My Applications
                    </Link>
                  </li>
                  <li>
                    <Link to="/mentorships/requests" className="dropdown-item">
                      <i className="bi bi-people me-2"></i>
                      My Mentorships
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button
                      onClick={handleLogout}
                      className="dropdown-item text-danger"
                    >
                      <i className="bi bi-box-arrow-right me-2"></i>
                      Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex gap-2">
                <Link to="/login" className="btn btn-outline-primary btn-sm">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default MediumNavbar;