import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import NotificationBell from '../../features/notifications/NotificationBell';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-md shadow-lg border-b border-primary-200 dark:border-gray-700 transition-all duration-300 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Brand - HCI: Clear branding, visual hierarchy */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center group-hover:from-primary-600 group-hover:to-primary-700 transition-all duration-300 shadow-lg group-hover:shadow-xl transform group-hover:scale-105">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-400 dark:to-primary-500 bg-clip-text text-transparent">
                Tukonnect
              </span>
            </Link>
          </div>

          {/* Desktop Navigation - HCI: Clear navigation, consistent patterns */}
          <div className="hidden md:flex items-center space-x-1">
            <Link
              to="/"
              className="nav-link"
            >
              🏠 Home
            </Link>
            <Link
              to="/articles"
              className="nav-link"
            >
              📰 Articles
            </Link>
            <Link
              to="/jobs"
              className="nav-link"
            >
              💼 Jobs
            </Link>
            <Link
              to="/events"
              className="nav-link"
            >
              📅 Events
            </Link>
            <Link
              to="/mentorships"
              className="nav-link"
            >
              🎓 Mentorships
            </Link>
            <Link
              to="/forum"
              className="nav-link"
            >
              💬 Forum
            </Link>
            <Link
              to="/chat"
              className="nav-link"
            >
              💭 Chat
            </Link>

            {/* User Menu - HCI: Clear user actions, visual feedback */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-3 ml-2">
                <NotificationBell />
                
                <div className="relative">
                  <Link to="/profile" className="flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-all duration-200 group">
                    <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-primary-500 rounded-full flex items-center justify-center shadow-md group-hover:shadow-lg transform group-hover:scale-105 transition-all duration-200">
                      <span className="text-sm font-semibold text-white">
                        {user?.first_name?.[0] || user?.username?.[0] || 'U'}
                      </span>
                    </div>
                    <span className="text-sm font-semibold">{user?.first_name || user?.username}</span>
                  </Link>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="btn-outline text-sm"
                >
                  🚪 Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3 ml-2">
                <Link
                  to="/login"
                  className="nav-link"
                >
                  🔑 Login
                </Link>
                <Link
                  to="/register"
                  className="btn-primary"
                >
                  ✨ Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            <button
              onClick={toggleMenu}
              className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 p-2 transition-colors duration-200"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation - HCI: Clear mobile navigation, touch-friendly */}
        {isMenuOpen && (
          <div className="md:hidden animate-slide-in">
            <div className="px-4 pt-4 pb-6 space-y-2 border-t border-primary-200 dark:border-gray-700 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md">
              <Link
                to="/"
                className="flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-gray-700 block px-4 py-3 rounded-xl text-base font-medium transition-all duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="text-lg">🏠</span>
                <span>Home</span>
              </Link>
              <Link
                to="/articles"
                className="flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-gray-700 block px-4 py-3 rounded-xl text-base font-medium transition-all duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="text-lg">📰</span>
                <span>Articles</span>
              </Link>
              <Link
                to="/jobs"
                className="flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-gray-700 block px-4 py-3 rounded-xl text-base font-medium transition-all duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="text-lg">💼</span>
                <span>Jobs</span>
              </Link>
              <Link
                to="/events"
                className="flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-gray-700 block px-4 py-3 rounded-xl text-base font-medium transition-all duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="text-lg">📅</span>
                <span>Events</span>
              </Link>
              <Link
                to="/mentorships"
                className="flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-gray-700 block px-4 py-3 rounded-xl text-base font-medium transition-all duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="text-lg">🎓</span>
                <span>Mentorships</span>
              </Link>
              <Link
                to="/forum"
                className="flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-gray-700 block px-4 py-3 rounded-xl text-base font-medium transition-all duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="text-lg">💬</span>
                <span>Forum</span>
              </Link>
              <Link
                to="/chat"
                className="flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-gray-700 block px-4 py-3 rounded-xl text-base font-medium transition-all duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="text-lg">💭</span>
                <span>Chat</span>
              </Link>
              
              {isAuthenticated ? (
                <div className="pt-4 border-t border-primary-200 dark:border-gray-700 space-y-2">
                  <div className="flex items-center px-4 py-3 bg-primary-50 dark:bg-gray-700 rounded-xl">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-500 rounded-full flex items-center justify-center mr-3 shadow-md">
                      <span className="text-sm font-semibold text-white">
                        {user?.first_name?.[0] || user?.username?.[0] || 'U'}
                      </span>
                    </div>
                    <span className="text-base font-semibold text-gray-900 dark:text-white">
                      {user?.first_name || user?.username}
                    </span>
                  </div>
                  <Link
                    to="/profile"
                    className="flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-gray-700 block px-4 py-3 rounded-xl text-base font-medium transition-all duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span className="text-lg">👤</span>
                    <span>Profile</span>
                  </Link>
                  <Link
                    to="/notifications"
                    className="flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-gray-700 block px-4 py-3 rounded-xl text-base font-medium transition-all duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span className="text-lg">🔔</span>
                    <span>Notifications</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 block px-4 py-3 rounded-xl text-base font-medium w-full text-left transition-all duration-200"
                  >
                    <span className="text-lg">🚪</span>
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="pt-4 border-t border-primary-200 dark:border-gray-700 space-y-3">
                  <Link
                    to="/login"
                    className="flex items-center space-x-3 text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-gray-700 block px-4 py-3 rounded-xl text-base font-medium transition-all duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span className="text-lg">🔑</span>
                    <span>Login</span>
                  </Link>
                  <Link
                    to="/register"
                    className="btn-primary block text-center mx-4"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    ✨ Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
