import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  searchAll,
  searchUsers,
  searchTopics,
  searchJobs,
  searchEvents,
  searchForum,
  setQuery,
  setSearchType,
  clearResults,
  addToHistory
} from '../store/slices/searchSlice';

const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  
  const {
    results,
    query,
    isLoading,
    error,
    success,
    filters,
    pagination
  } = useSelector((state) => state.search);

  const [localQuery, setLocalQuery] = useState('');

  useEffect(() => {
    const queryParam = searchParams.get('q');
    const typeParam = searchParams.get('type') || 'all';
    
    if (queryParam) {
      setLocalQuery(queryParam);
      dispatch(setQuery(queryParam));
      dispatch(setSearchType(typeParam));
      dispatch(addToHistory(queryParam));
      
      // Perform search based on type
      if (typeParam === 'all') {
        dispatch(searchAll(queryParam));
      } else if (typeParam === 'users') {
        dispatch(searchUsers(queryParam));
      } else if (typeParam === 'topics') {
        dispatch(searchTopics(queryParam));
      } else if (typeParam === 'jobs') {
        dispatch(searchJobs(queryParam));
      } else if (typeParam === 'events') {
        dispatch(searchEvents(queryParam));
      } else if (typeParam === 'forum') {
        dispatch(searchForum(queryParam));
      }
    }
  }, [searchParams, dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (localQuery.trim()) {
      setSearchParams({ q: localQuery, type: filters.type });
    }
  };

  const handleTypeChange = (type) => {
    dispatch(setSearchType(type));
    setSearchParams({ q: localQuery, type });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const renderUserResult = (user) => (
    <div key={user.id} className="card mb-3">
      <div className="card-body">
        <div className="d-flex align-items-center">
          <div className="me-3">
            {user.profile_picture_url ? (
              <img
                src={user.profile_picture_url}
                alt={user.first_name}
                className="rounded-circle"
                style={{ width: '50px', height: '50px', objectFit: 'cover' }}
              />
            ) : (
              <div
                className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: '50px', height: '50px' }}
              >
                {user.first_name?.[0] || user.username?.[0] || 'U'}
              </div>
            )}
          </div>
          <div className="flex-grow-1">
            <h5 className="card-title mb-1">
              <Link to={`/profile/${user.id}`} className="text-decoration-none">
                {user.first_name} {user.last_name}
              </Link>
            </h5>
            <p className="card-text text-muted mb-1">
              {user.role && (
                <span className="badge bg-primary me-2">
                  {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                </span>
              )}
              {user.faculty && (
                <span className="badge bg-secondary me-2">{user.faculty}</span>
              )}
            </p>
            {user.bio && (
              <p className="card-text small">{user.bio}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderJobResult = (job) => (
    <div key={job.id} className="card mb-3">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <div className="flex-grow-1">
            <h5 className="card-title">
              <Link to={`/jobs/${job.id}`} className="text-decoration-none">
                {job.title}
              </Link>
            </h5>
            <p className="card-text text-muted mb-2">
              <strong>{job.company}</strong> • {job.location}
            </p>
            <p className="card-text small">{job.description}</p>
            <div className="d-flex gap-2 mb-2">
              <span className="badge bg-primary">{job.employment_type_display}</span>
              <span className="badge bg-success">{job.experience_level_display}</span>
              {job.is_remote && <span className="badge bg-info">Remote</span>}
            </div>
          </div>
          <div className="text-end">
            <p className="text-muted small mb-0">
              Posted {formatDate(job.created_at)}
            </p>
            {job.salary_min && job.salary_max && (
              <p className="text-success fw-bold mb-0">
                ${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderEventResult = (event) => (
    <div key={event.id} className="card mb-3">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <div className="flex-grow-1">
            <h5 className="card-title">
              <Link to={`/events/${event.id}`} className="text-decoration-none">
                {event.title}
              </Link>
            </h5>
            <p className="card-text text-muted mb-2">
              <i className="bi bi-calendar me-1"></i>
              {formatDate(event.start_date)}
              {event.location && (
                <>
                  <br />
                  <i className="bi bi-geo-alt me-1"></i>
                  {event.location}
                </>
              )}
            </p>
            <p className="card-text small">{event.description}</p>
            <div className="d-flex gap-2">
              <span className="badge bg-primary">{event.category_display}</span>
              <span className="badge bg-success">
                {event.attendee_count} attending
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderForumResult = (thread) => (
    <div key={thread.id} className="card mb-3">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <div className="flex-grow-1">
            <h5 className="card-title">
              <Link to={`/forum/threads/${thread.id}`} className="text-decoration-none">
                {thread.title}
              </Link>
            </h5>
            <p className="card-text text-muted mb-2">
              by <strong>{thread.author_name}</strong> • {formatDate(thread.created_at)}
            </p>
            <p className="card-text small">{thread.description}</p>
            <div className="d-flex gap-2">
              <span className="badge bg-primary">{thread.category_display}</span>
              <span className="badge bg-secondary">
                {thread.reply_count} replies
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTopicResult = (topic) => (
    <div key={topic.id} className="card mb-3">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center">
          <div className="flex-grow-1">
            <h5 className="card-title">
              <Link to={`/forum?tag=${topic.name}`} className="text-decoration-none">
                #{topic.name}
              </Link>
            </h5>
            <p className="card-text text-muted">
              {topic.post_count} posts • {topic.follower_count} followers
            </p>
          </div>
          <div className="text-end">
            <span className="badge bg-primary">Topic</span>
          </div>
        </div>
      </div>
    </div>
  );

  const getCurrentResults = () => {
    if (filters.type === 'all') return results.all;
    return results[filters.type] || [];
  };

  const getTotalResults = () => {
    if (filters.type === 'all') return pagination.totalResults;
    return getCurrentResults().length;
  };

  const searchTypes = [
    { key: 'all', label: 'All', icon: 'bi-search' },
    { key: 'users', label: 'People', icon: 'bi-people' },
    { key: 'topics', label: 'Topics', icon: 'bi-tags' },
    { key: 'jobs', label: 'Jobs', icon: 'bi-briefcase' },
    { key: 'events', label: 'Events', icon: 'bi-calendar' },
    { key: 'forum', label: 'Forum', icon: 'bi-chat-dots' }
  ];

  return (
    <div className="min-vh-100 bg-theme-secondary py-4">
      <div className="container">
        {/* Header */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="d-flex align-items-center mb-3">
              <Link to="/" className="btn btn-outline-secondary me-3">
                <i className="bi bi-arrow-left"></i>
              </Link>
              <div>
                <h1 className="h3 mb-0">Search Results</h1>
                <p className="text-muted mb-0">
                  {query && `Results for "${query}"`}
                </p>
              </div>
            </div>

            {/* Search Form */}
            <form onSubmit={handleSearch} className="mb-4">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search for people, topics, jobs, events..."
                  value={localQuery}
                  onChange={(e) => setLocalQuery(e.target.value)}
                />
                <button className="btn btn-primary" type="submit">
                  <i className="bi bi-search"></i>
                </button>
              </div>
            </form>

            {/* Search Type Tabs */}
            <ul className="nav nav-tabs">
              {searchTypes.map((type) => (
                <li className="nav-item" key={type.key}>
                  <button
                    className={`nav-link ${filters.type === type.key ? 'active' : ''}`}
                    onClick={() => handleTypeChange(type.key)}
                  >
                    <i className={`${type.icon} me-1`}></i>
                    {type.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Results */}
        <div className="row">
          <div className="col-12">
            {error && (
              <div className="alert alert-danger" role="alert">
                <i className="bi bi-exclamation-triangle me-2"></i>
                {error}
              </div>
            )}

            {success && (
              <div className="alert alert-success" role="alert">
                <i className="bi bi-check-circle me-2"></i>
                {success}
              </div>
            )}

            {isLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Searching...</span>
                </div>
                <p className="mt-3 text-muted">Searching...</p>
              </div>
            ) : (
              <>
                {getCurrentResults().length === 0 ? (
                  <div className="text-center py-5">
                    <i className="bi bi-search text-muted" style={{ fontSize: '3rem' }}></i>
                    <h4 className="mt-3 text-muted">No results found</h4>
                    <p className="text-muted">
                      Try different keywords or search in a different category.
                    </p>
                  </div>
                ) : (
                  <div className="row">
                    <div className="col-12">
                      <p className="text-muted mb-3">
                        Showing {getCurrentResults().length} of {getTotalResults()} results
                      </p>
                      
                      {filters.type === 'all' && (
                        <div>
                          {results.users.length > 0 && (
                            <div className="mb-4">
                              <h5 className="mb-3">
                                <i className="bi bi-people me-2"></i>
                                People ({results.users.length})
                              </h5>
                              {results.users.slice(0, 3).map(renderUserResult)}
                              {results.users.length > 3 && (
                                <div className="text-center">
                                  <button
                                    className="btn btn-outline-primary"
                                    onClick={() => handleTypeChange('users')}
                                  >
                                    View all {results.users.length} people
                                  </button>
                                </div>
                              )}
                            </div>
                          )}

                          {results.jobs.length > 0 && (
                            <div className="mb-4">
                              <h5 className="mb-3">
                                <i className="bi bi-briefcase me-2"></i>
                                Jobs ({results.jobs.length})
                              </h5>
                              {results.jobs.slice(0, 3).map(renderJobResult)}
                              {results.jobs.length > 3 && (
                                <div className="text-center">
                                  <button
                                    className="btn btn-outline-primary"
                                    onClick={() => handleTypeChange('jobs')}
                                  >
                                    View all {results.jobs.length} jobs
                                  </button>
                                </div>
                              )}
                            </div>
                          )}

                          {results.events.length > 0 && (
                            <div className="mb-4">
                              <h5 className="mb-3">
                                <i className="bi bi-calendar me-2"></i>
                                Events ({results.events.length})
                              </h5>
                              {results.events.slice(0, 3).map(renderEventResult)}
                              {results.events.length > 3 && (
                                <div className="text-center">
                                  <button
                                    className="btn btn-outline-primary"
                                    onClick={() => handleTypeChange('events')}
                                  >
                                    View all {results.events.length} events
                                  </button>
                                </div>
                              )}
                            </div>
                          )}

                          {results.forum.length > 0 && (
                            <div className="mb-4">
                              <h5 className="mb-3">
                                <i className="bi bi-chat-dots me-2"></i>
                                Forum Posts ({results.forum.length})
                              </h5>
                              {results.forum.slice(0, 3).map(renderForumResult)}
                              {results.forum.length > 3 && (
                                <div className="text-center">
                                  <button
                                    className="btn btn-outline-primary"
                                    onClick={() => handleTypeChange('forum')}
                                  >
                                    View all {results.forum.length} posts
                                  </button>
                                </div>
                              )}
                            </div>
                          )}

                          {results.topics.length > 0 && (
                            <div className="mb-4">
                              <h5 className="mb-3">
                                <i className="bi bi-tags me-2"></i>
                                Topics ({results.topics.length})
                              </h5>
                              {results.topics.slice(0, 3).map(renderTopicResult)}
                              {results.topics.length > 3 && (
                                <div className="text-center">
                                  <button
                                    className="btn btn-outline-primary"
                                    onClick={() => handleTypeChange('topics')}
                                  >
                                    View all {results.topics.length} topics
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {filters.type === 'users' && results.users.map(renderUserResult)}
                      {filters.type === 'jobs' && results.jobs.map(renderJobResult)}
                      {filters.type === 'events' && results.events.map(renderEventResult)}
                      {filters.type === 'forum' && results.forum.map(renderForumResult)}
                      {filters.type === 'topics' && results.topics.map(renderTopicResult)}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchResults;
