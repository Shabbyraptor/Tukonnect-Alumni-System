import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchNotifications, 
  markNotificationAsRead, 
  markAllNotificationsAsRead,
  deleteNotification,
  fetchNotificationStats 
} from '../../store/slices/notificationsSlice';
import ProfilePicture from '../../components/ui/ProfilePicture';

const Notifications = () => {
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [showDropdown, setShowDropdown] = useState(false);

  const dispatch = useDispatch();
  const { 
    notifications = [], 
    stats = { unread_count: 0, total_count: 0 }, 
    isLoading = false, 
    error = null 
  } = useSelector((state) => state.notifications || {});

  useEffect(() => {
    // Fetch notifications and stats when component mounts
    dispatch(fetchNotifications());
    dispatch(fetchNotificationStats());
  }, [dispatch]);

  const handleMarkAsRead = async (notificationId) => {
    try {
      await dispatch(markNotificationAsRead(notificationId)).unwrap();
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await dispatch(markAllNotificationsAsRead()).unwrap();
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    if (window.confirm('Are you sure you want to delete this notification?')) {
      try {
        await dispatch(deleteNotification(notificationId)).unwrap();
      } catch (error) {
        console.error('Failed to delete notification:', error);
      }
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'unread') return !notification.is_read;
    if (filter === 'read') return notification.is_read;
    return true; // all
  });

  // Debug logging
  console.log('Notifications component - notifications:', notifications);
  console.log('Notifications component - notifications type:', typeof notifications);
  console.log('Notifications component - notifications length:', notifications?.length);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'job':
        return (
          <div className="d-flex align-items-center justify-content-center rounded-circle bg-primary bg-opacity-10" style={{ width: '48px', height: '48px' }}>
            <i className="bi bi-briefcase text-primary fs-5"></i>
          </div>
        );
      case 'event':
        return (
          <div className="d-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10" style={{ width: '48px', height: '48px' }}>
            <i className="bi bi-calendar-event text-success fs-5"></i>
          </div>
        );
      case 'mentorship':
        return (
          <div className="d-flex align-items-center justify-content-center rounded-circle bg-info bg-opacity-10" style={{ width: '48px', height: '48px' }}>
            <i className="bi bi-people text-info fs-5"></i>
          </div>
        );
      case 'forum':
        return (
          <div className="d-flex align-items-center justify-content-center rounded-circle bg-warning bg-opacity-10" style={{ width: '48px', height: '48px' }}>
            <i className="bi bi-chat-dots text-warning fs-5"></i>
          </div>
        );
      case 'chat':
        return (
          <div className="d-flex align-items-center justify-content-center rounded-circle bg-secondary bg-opacity-10" style={{ width: '48px', height: '48px' }}>
            <i className="bi bi-chat text-secondary fs-5"></i>
          </div>
        );
      case 'message':
        return (
          <div className="d-flex align-items-center justify-content-center rounded-circle bg-primary bg-opacity-10" style={{ width: '48px', height: '48px' }}>
            <i className="bi bi-envelope text-primary fs-5"></i>
          </div>
        );
      case 'connection':
        return (
          <div className="d-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10" style={{ width: '48px', height: '48px' }}>
            <i className="bi bi-person-plus text-success fs-5"></i>
          </div>
        );
      default:
        return (
          <div className="d-flex align-items-center justify-content-center rounded-circle bg-light" style={{ width: '48px', height: '48px' }}>
            <i className="bi bi-bell text-muted fs-5"></i>
          </div>
        );
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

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
                      <i className="bi bi-bell me-2 text-primary"></i>
                      Notifications
                    </h1>
                    <p className="text-muted mb-0">
                      <span className="badge bg-primary me-2">{stats.unread_count || 0}</span>
                      unread of <span className="fw-semibold">{stats.total_count || 0}</span> total
                    </p>
                  </div>
                  <div className="d-flex gap-2">
                    <select
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                      className="form-select"
                      style={{ width: 'auto' }}
                    >
                      <option value="all">All Notifications</option>
                      <option value="unread">Unread Only</option>
                      <option value="read">Read Only</option>
                    </select>
                    {stats.unread_count > 0 && (
                      <button
                        onClick={handleMarkAllAsRead}
                        className="btn btn-outline-primary btn-sm"
                      >
                        <i className="bi bi-check-all me-1"></i>
                        Mark All Read
                      </button>
                    )}
                  </div>
                </div>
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
                {typeof error === 'string' ? error : 'Failed to load notifications'}
                <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
              </div>
            </div>
          </div>
        )}

        {/* Notifications List */}
        <div className="row">
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              {isLoading ? (
                <div className="card-body p-5 text-center">
                  <div className="spinner-border text-primary mb-3" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="text-muted mb-0">Loading notifications...</p>
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div className="card-body p-5 text-center">
                  <div className="mb-4">
                    <i className="bi bi-bell-slash text-muted" style={{ fontSize: '3rem' }}></i>
                  </div>
                  <h5 className="text-muted mb-2">
                    {filter === 'all' ? 'No notifications yet' : 
                     filter === 'unread' ? 'No unread notifications' : 
                     'No read notifications'}
                  </h5>
                  <p className="text-muted mb-0">
                    {filter === 'all' ? 'You\'ll see notifications here when you receive messages, connection requests, and other updates.' : 
                     filter === 'unread' ? 'All caught up! No unread notifications.' : 
                     'No read notifications to show.'}
                  </p>
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {filteredNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`list-group-item list-group-item-action border-0 ${
                        !notification.is_read ? 'bg-primary bg-opacity-5' : ''
                      }`}
                    >
                      <div className="d-flex align-items-start">
                        <div className="flex-shrink-0 me-3">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-grow-1">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <h6 className={`mb-1 fw-semibold ${
                              !notification.is_read ? 'text-theme-primary' : 'text-muted'
                            }`}>
                              {notification.title}
                            </h6>
                            <div className="d-flex align-items-center gap-2">
                              <small className="text-muted">
                                {formatTimeAgo(notification.created_at)}
                              </small>
                              {!notification.is_read && (
                                <span className="badge bg-primary rounded-pill" style={{ width: '8px', height: '8px' }}></span>
                              )}
                            </div>
                          </div>
                          
                          {notification.message && (
                            <p className="text-muted mb-2 small">
                              {notification.message}
                            </p>
                          )}
                          
                          <div className="d-flex justify-content-between align-items-center">
                            <span className="badge bg-light text-theme-primary border">
                              <i className={`bi ${
                                notification.type === 'job' ? 'bi-briefcase' :
                                notification.type === 'event' ? 'bi-calendar-event' :
                                notification.type === 'mentorship' ? 'bi-people' :
                                notification.type === 'forum' ? 'bi-chat-dots' :
                                notification.type === 'chat' ? 'bi-chat' :
                                notification.type === 'message' ? 'bi-envelope' :
                                notification.type === 'connection' ? 'bi-person-plus' :
                                'bi-bell'
                              } me-1`}></i>
                              {notification.type_display || notification.type}
                            </span>
                            
                            <div className="btn-group btn-group-sm" role="group">
                              {!notification.is_read && (
                                <button
                                  onClick={() => handleMarkAsRead(notification.id)}
                                  className="btn btn-outline-primary btn-sm"
                                  title="Mark as read"
                                >
                                  <i className="bi bi-check"></i>
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteNotification(notification.id)}
                                className="btn btn-outline-danger btn-sm"
                                title="Delete notification"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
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
        </div>
      </div>
    </div>
  );
};

export default Notifications;
