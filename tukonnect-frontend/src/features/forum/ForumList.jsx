import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchThreads, 
  fetchCategories,
  fetchTags,
  searchThreads,
  toggleThreadLike
} from '../../store/slices/forumSlice';

const ForumList = () => {
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    sort: 'latest', // latest, popular, most_replied
  });
  const [currentPage, setCurrentPage] = useState(1);

  const dispatch = useDispatch();
  const { 
    threads = [], 
    categories = [], 
    tags = [],
    isLoading = false, 
    error = null, 
    success = null,
    pagination = { count: 0, next: null, previous: null }
  } = useSelector((state) => state.forum || {});

  const { isAuthenticated = false } = useSelector((state) => state.auth || {});

  useEffect(() => {
    // Fetch threads and metadata when component mounts
    dispatch(fetchThreads(filters));
    dispatch(fetchCategories());
    // Note: Tags endpoint not available in backend yet
    // dispatch(fetchTags());
  }, [dispatch]);

  useEffect(() => {
    // Fetch threads when filters change
    if (filters.search) {
      dispatch(searchThreads(filters));
    } else {
      dispatch(fetchThreads(filters));
    }
  }, [dispatch, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setCurrentPage(1);
  };

  const handleLike = async (threadId) => {
    if (!isAuthenticated) {
      alert('Please login to like threads');
      return;
    }

    try {
      await dispatch(toggleThreadLike(threadId)).unwrap();
    } catch (error) {
      console.error('Like failed:', error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'general': return 'bg-primary bg-opacity-10 text-primary';
      case 'tech': return 'bg-info bg-opacity-10 text-info';
      case 'career': return 'bg-success bg-opacity-10 text-success';
      case 'networking': return 'bg-warning bg-opacity-10 text-warning';
      case 'events': return 'bg-danger bg-opacity-10 text-danger';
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
                <h1 className="h2 fw-bold text-theme-primary mb-2">Community Forum</h1>
                <p className="text-theme-muted mb-0">
                  Join discussions, ask questions, and share knowledge
                </p>
              </div>
              <div className="col-md-4 text-md-end mt-3 mt-md-0">
                <Link to="/forum/new" className="btn btn-primary">
                  <i className="bi bi-plus-circle me-2"></i>
                  New Thread
                </Link>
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
                  placeholder="Search threads..."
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

              {/* Note: Tags filter removed - backend endpoint not available yet */}

              {/* Sort */}
              <div className="col-md-2">
                <label className="form-label fw-medium small">
                  Sort By
                </label>
                <select
                  className="form-select form-select-sm"
                  value={filters.sort}
                  onChange={(e) => handleFilterChange('sort', e.target.value)}
                >
                  <option value="latest">Latest</option>
                  <option value="popular">Popular</option>
                  <option value="most_replied">Most Replied</option>
                </select>
              </div>

              {/* Clear Filters */}
              <div className="col-md-3 d-flex align-items-end">
                <button
                  onClick={() => setFilters({ category: '', search: '', sort: 'latest' })}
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
            {typeof error === 'string' ? error : 'Failed to load threads'}
          </div>
        )}

        {/* Threads List */}
        {isLoading ? (
          <div className="row g-3">
            {[...Array(5)].map((_, index) => (
              <div key={index} className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <div className="placeholder-glow">
                      <span className="placeholder col-6 mb-2"></span>
                      <span className="placeholder col-4 mb-3"></span>
                      <span className="placeholder col-8 mb-2"></span>
                      <span className="placeholder col-3"></span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : threads.length === 0 ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <i className="bi bi-chat-dots text-muted" style={{ fontSize: '3rem' }}></i>
              <h3 className="h5 fw-medium text-theme-primary mt-3 mb-2">No threads found</h3>
              <p className="text-muted">
                {Object.values(filters).some(filter => filter) 
                  ? 'Try adjusting your filters to see more threads.'
                  : 'Be the first to start a discussion!'}
              </p>
              <Link to="/forum/new" className="btn btn-primary mt-3">
                Start a Thread
              </Link>
            </div>
          </div>
        ) : (
          <div className="row g-3">
            {threads.map((thread) => (
              <div key={thread.id} className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <div className="d-flex align-items-start justify-content-between">
                      <div className="flex-grow-1">
                        {/* Thread Header */}
                        <div className="d-flex align-items-start gap-3 mb-3">
                          <div className="bg-secondary rounded-circle d-flex align-items-center justify-content-center" 
                               style={{ width: '40px', height: '40px' }}>
                            <span className="small fw-medium text-theme-primary">
                              {(thread.created_by_username || thread.created_by_name || 'U').charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-grow-1">
                            <div className="d-flex align-items-center gap-2 mb-1">
                              <h3 className="h5 fw-semibold text-theme-primary mb-0">
                                <Link to={`/forum/${thread.id}`} className="text-decoration-none text-theme-primary">
                                  {thread.title}
                                </Link>
                              </h3>
                              {thread.is_pinned && (
                                <span className="badge bg-warning bg-opacity-10 text-warning">
                                  <i className="bi bi-pin-angle-fill me-1"></i>
                                  Pinned
                                </span>
                              )}
                              {thread.is_locked && (
                                <span className="badge bg-danger bg-opacity-10 text-danger">
                                  <i className="bi bi-lock-fill me-1"></i>
                                  Locked
                                </span>
                              )}
                            </div>
                            <div className="d-flex align-items-center gap-3 small text-muted">
                              <span>by {thread.created_by_username || thread.created_by_name || 'Anonymous'}</span>
                              <span>•</span>
                              <span>{formatDate(thread.created_at)}</span>
                              <span>•</span>
                              <span>{thread.views_count} views</span>
                            </div>
                          </div>
                        </div>

                        {/* Thread Content */}
                        <p className="text-muted small mb-3" style={{ 
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}>
                          {thread.content}
                        </p>

                        {/* Thread Tags */}
                        <div className="d-flex flex-wrap gap-2 mb-3">
                          <span className={`badge ${getCategoryColor(thread.category)}`}>
                            {thread.category_display || thread.category}
                          </span>
                          {thread.tags && Array.isArray(thread.tags) && thread.tags.map((tag, index) => (
                            <span key={index} className="badge bg-light text-theme-primary">
                              #{tag}
                            </span>
                          ))}
                        </div>

                        {/* Thread Stats */}
                        <div className="d-flex align-items-center justify-content-between">
                          <div className="d-flex align-items-center gap-3 small text-muted">
                            <div className="d-flex align-items-center gap-1">
                              <i className="bi bi-heart"></i>
                              <span>{thread.likes_count}</span>
                            </div>
                            <div className="d-flex align-items-center gap-1">
                              <i className="bi bi-chat"></i>
                              <span>{thread.replies_count} replies</span>
                            </div>
                            {thread.last_activity && (
                              <div className="d-flex align-items-center gap-1">
                                <i className="bi bi-clock"></i>
                                <span>Last activity {formatDate(thread.last_activity)}</span>
                              </div>
                            )}
                          </div>
                          
                          <div className="d-flex align-items-center gap-2">
                            <button
                              onClick={() => handleLike(thread.id)}
                              className={`btn btn-sm p-2 ${
                                thread.is_liked 
                                  ? 'btn-outline-danger' 
                                  : 'btn-outline-secondary'
                              }`}
                              title={thread.is_liked ? 'Unlike' : 'Like'}
                            >
                              <i className={`bi ${thread.is_liked ? 'bi-heart-fill' : 'bi-heart'}`}></i>
                            </button>
                            <Link
                              to={`/forum/${thread.id}`}
                              className="btn btn-primary btn-sm"
                            >
                              View Thread
                            </Link>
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

        {/* Pagination */}
        {pagination.count > 0 && (
          <div className="d-flex align-items-center justify-content-between mt-4">
            <div className="small text-muted">
              Showing {threads.length} of {pagination.count} threads
            </div>
            <div className="d-flex gap-2">
              {pagination.previous && (
                <button
                  onClick={() => {
                    setCurrentPage(prev => prev - 1);
                    dispatch(fetchThreads({ ...filters, page: currentPage - 1 }));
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
                    dispatch(fetchThreads({ ...filters, page: currentPage + 1 }));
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

export default ForumList;