import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import usersAPI from '../api/users';
import { forumAPI } from '../api/forum';
import { mentorshipsAPI } from '../api/mentorships';
import ProfilePicture from '../components/ui/ProfilePicture';
import { fetchFeaturedArticles, fetchTrendingArticles, toggleArticleLike, toggleArticleBookmark } from '../store/slices/articlesSlice';
import requestCache from '../utils/requestCache';

const UnifiedHome = () => {
  const dispatch = useDispatch();
  const { isAuthenticated = false, user = null } = useSelector((state) => state.auth || {});
  const { featuredArticles, trendingArticles, loading: articlesLoading } = useSelector((state) => state.articles || {});
  
  const [clapCount, setClapCount] = useState(42);
  const [hasClapped, setHasClapped] = useState(false);
  
  // Article interaction states
  const [selectedTag, setSelectedTag] = useState(null);
  const [showDropdown, setShowDropdown] = useState(null);
  const [showAllArticles, setShowAllArticles] = useState(false);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [connectedUsers, setConnectedUsers] = useState(new Set());

  // Connect modal state
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectFormData, setConnectFormData] = useState({
    subject: '',
    message: '',
    expected_duration: '',
    goals: ''
  });

  // State for trending topics
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [loadingTopics, setLoadingTopics] = useState(true);
  const hasFetchedTopics = useRef(false);
  const hasFetchedArticles = useRef(false);
  const [retryCount, setRetryCount] = useState(0);

  // Memoize articles to prevent unnecessary re-renders
  const articles = useMemo(() => {
    const allArticles = [...featuredArticles, ...trendingArticles];
    return allArticles.filter((article, index, self) => 
      index === self.findIndex(a => a.id === article.id)
    );
  }, [featuredArticles, trendingArticles]);

  // Fetch trending topics from forums and articles
  const fetchTrendingTopics = async () => {
    if (hasFetchedTopics.current) return; // Prevent multiple fetches
    
    try {
      setLoadingTopics(true);
      hasFetchedTopics.current = true;
      
      // Fetch forum stats and article tags
      const [forumStats] = await Promise.all([
        forumAPI.getStats().catch(() => ({ tag_counts: {} }))
      ]);

      // Get article tags from the current articles in state
      const articleTags = {};
      const currentArticles = [...featuredArticles, ...trendingArticles];
      const uniqueArticles = currentArticles.filter((article, index, self) => 
        index === self.findIndex(a => a.id === article.id)
      );
      
      uniqueArticles.forEach(article => {
        if (article.tags && Array.isArray(article.tags)) {
          article.tags.forEach(tag => {
            articleTags[tag] = (articleTags[tag] || 0) + 1;
          });
        }
      });

      // Combine forum and article tag counts
      const combinedTopics = {};
      
      // Add forum tags
      if (forumStats.tag_counts) {
        Object.entries(forumStats.tag_counts).forEach(([tag, count]) => {
          combinedTopics[tag] = (combinedTopics[tag] || 0) + count;
        });
      }
      
      // Add article tags
      Object.entries(articleTags).forEach(([tag, count]) => {
        combinedTopics[tag] = (combinedTopics[tag] || 0) + count;
      });

      // Convert to array and sort by count
      const sortedTopics = Object.entries(combinedTopics)
        .map(([name, posts]) => ({ name, posts }))
        .sort((a, b) => b.posts - a.posts)
        .slice(0, 6); // Show top 6 topics

      setTrendingTopics(sortedTopics);
    } catch (error) {
      console.error('Error fetching trending topics:', error);
      // Fallback to mock data if API fails
      setTrendingTopics([
        { name: "Networking", posts: 124 },
        { name: "Career Growth", posts: 89 },
        { name: "Remote Work", posts: 156 },
        { name: "Mentorship", posts: 67 },
        { name: "Job Search", posts: 203 },
        { name: "Professional Development", posts: 78 }
      ]);
    } finally {
      setLoadingTopics(false);
    }
  };

  // Fetch articles and suggested users
  useEffect(() => {
    // Prevent multiple fetches
    if (hasFetchedArticles.current) return;
    
    // Fetch both featured and trending articles
    hasFetchedArticles.current = true;
    
    const fetchArticles = async () => {
      try {
        await Promise.all([
          dispatch(fetchFeaturedArticles()),
          dispatch(fetchTrendingArticles())
        ]);
        // Reset retry count on success
        setRetryCount(0);
      } catch (error) {
        console.warn('Error fetching articles:', error);
        // Only retry if we haven't exceeded max retries
        if (retryCount < 3) {
          console.log(`Retrying article fetch (attempt ${retryCount + 1}/3)`);
          setRetryCount(prev => prev + 1);
          // Reset the flag to allow retry
          hasFetchedArticles.current = false;
          // Clear cache to force fresh requests
          requestCache.clearPattern('articles');
        } else {
          console.error('Max retries reached for article fetch');
        }
      }
    };
    
    fetchArticles();
  }, [dispatch, retryCount]);

  // Fetch trending topics when articles are loaded and not loading
  useEffect(() => {
    if (!articlesLoading && (featuredArticles.length > 0 || trendingArticles.length > 0)) {
      fetchTrendingTopics();
    }
  }, [articlesLoading, featuredArticles.length, trendingArticles.length]);

  // Fetch suggested users
  const fetchSuggestedUsers = async () => {
    if (!isAuthenticated) return;
    
    setIsLoadingUsers(true);
    try {
      // Search for users with different roles and interests
      const [alumniUsers, adminUsers] = await Promise.all([
        usersAPI.searchUsers('', { role: 'alumni' }),
        usersAPI.searchUsers('', { role: 'admin' })
      ]);
      
      // Combine and filter out current user
      const allUsers = [...(alumniUsers.results || []), ...(adminUsers.results || [])];
      const filteredUsers = allUsers
        .filter(u => u.id !== user?.id) // Exclude current user
        .slice(0, 3); // Limit to 3 suggestions
      
      setSuggestedUsers(filteredUsers);
    } catch (error) {
      console.error('Error fetching suggested users:', error);
      // Fallback to mock data if API fails
      setSuggestedUsers([
        {
          id: 1,
          username: "alexthompson",
          first_name: "Alex",
          last_name: "Thompson",
          bio: "Tech recruiter helping students find their dream jobs",
          role: "alumni",
          profile_picture: null
        },
        {
          id: 2,
          username: "mariagarcia",
          first_name: "Maria",
          last_name: "Garcia",
          bio: "Career coach specializing in tech transitions",
          role: "alumni",
          profile_picture: null
        },
        {
          id: 3,
          username: "jameswilson",
          first_name: "James",
          last_name: "Wilson",
          bio: "Startup founder sharing lessons learned",
          role: "admin",
          profile_picture: null
        }
      ]);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  // Load suggested users when component mounts
  useEffect(() => {
    fetchSuggestedUsers();
  }, [isAuthenticated, user?.id]);

  // Cleanup cache when component unmounts
  useEffect(() => {
    return () => {
      // Clear cache on unmount to prevent stale data
      requestCache.clear();
    };
  }, []);

  // Manual retry function
  const handleRetryArticles = () => {
    console.log('Manual retry triggered');
    console.log('Current cache state:', requestCache.cache);
    console.log('Current pending requests:', requestCache.pendingRequests);
    
    // Clear all caches
    requestCache.clear();
    hasFetchedArticles.current = false;
    setRetryCount(0);
    
    console.log('Cache cleared, making new requests...');
    dispatch(fetchFeaturedArticles());
    dispatch(fetchTrendingArticles());
  };

  const handleClap = (articleId) => {
    if (!hasClapped) {
      setClapCount(clapCount + 1);
      setHasClapped(true);
    }
  };

  // Article interaction handlers
  const handleLike = (articleId, isLiked) => {
    if (!isAuthenticated) {
      alert('Please sign in to like articles');
      return;
    }
    
    dispatch(toggleArticleLike({ id: articleId, isLiked: !isLiked }));
  };

  const handleBookmark = (articleId) => {
    if (!isAuthenticated) {
      alert('Please sign in to bookmark articles');
      return;
    }
    
    dispatch(toggleArticleBookmark(articleId));
  };

  const handleTagClick = (tag) => {
    setSelectedTag(selectedTag === tag ? null : tag);
  };

  const handleDropdownToggle = (articleId) => {
    setShowDropdown(showDropdown === articleId ? null : articleId);
  };

  const handleShare = (articleId) => {
    if (navigator.share) {
      navigator.share({
        title: articles.find(a => a.id === articleId)?.title,
        url: `${window.location.origin}/articles/${articleId}`
      });
    } else {
      navigator.clipboard.writeText(`${window.location.origin}/articles/${articleId}`);
      alert('Article link copied to clipboard!');
    }
    setShowDropdown(null);
  };

  const handleReport = (articleId) => {
    alert('Report functionality would be implemented here');
    setShowDropdown(null);
  };

  const handleConnectUser = (user) => {
    if (!isAuthenticated) {
      alert('Please login to connect with users');
      return;
    }
    
    setSelectedUser(user);
    setShowConnectModal(true);
  };

  const handleConnectSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!connectFormData.subject.trim()) {
      alert('Please provide a subject for your connection request.');
      return;
    }
    
    if (!connectFormData.message.trim()) {
      alert('Please provide a message for your connection request.');
      return;
    }
    
    try {
      setIsConnecting(true);
      await mentorshipsAPI.createMentorshipRequest(selectedUser.id, {
        subject: connectFormData.subject.trim(),
        message: connectFormData.message.trim(),
        expected_duration: connectFormData.expected_duration,
        goals: connectFormData.goals.trim()
      });
      
      setShowConnectModal(false);
      setConnectFormData({
        subject: '',
        message: '',
        expected_duration: '',
        goals: ''
      });
      setSelectedUser(null);
      
      // Add to connected users set
      setConnectedUsers(prev => new Set([...prev, selectedUser.id]));
      
      alert('Connection request sent successfully!');
    } catch (error) {
      console.error('Error sending connection request:', error);
      let errorMessage = 'Failed to send connection request. Please try again.';
      
      if (error.response?.data) {
        // Handle field-specific errors
        if (error.response.data.subject) {
          errorMessage = `Subject: ${error.response.data.subject[0]}`;
        } else if (error.response.data.mentor) {
          errorMessage = `Mentor: ${error.response.data.mentor[0]}`;
        } else if (error.response.data.non_field_errors) {
          errorMessage = error.response.data.non_field_errors[0];
        } else if (error.response.data.error) {
          errorMessage = error.response.data.error;
        } else if (error.response.data.detail) {
          errorMessage = error.response.data.detail;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      alert(errorMessage);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleConnectFormChange = (e) => {
    const { name, value } = e.target;
    setConnectFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Filter articles by selected tag and limit display
  const filteredArticles = selectedTag 
    ? articles.filter(article => article.tags.includes(selectedTag))
    : articles;
  
  // Show only first 3 articles by default, or all if showAllArticles is true
  const displayedArticles = showAllArticles ? filteredArticles : filteredArticles.slice(0, 3);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDropdown && !event.target.closest('.position-relative')) {
        setShowDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  return (
    <div className="min-vh-100 bg-theme-secondary">
      {/* Hero Section */}
      <div className="bg-primary text-white py-5" style={{ background: 'linear-gradient(135deg, var(--bs-primary) 0%, var(--bs-primary-text-emphasis) 100%)' }}>
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-8">
              <h1 className="display-4 fw-bold mb-3">
                Welcome to Tukonnect
              </h1>
              <p className="lead mb-4">
                Connect with fellow students, alumni, and professionals. Discover events, 
                find mentors, explore job opportunities, and engage in meaningful conversations 
                that shape your career journey.
              </p>
              <div className="d-flex flex-column flex-sm-row gap-3">
                {!isAuthenticated ? (
                  <>
                    <Link to="/register" className="btn btn-light btn-lg px-4">
                      <i className="bi bi-person-plus me-2"></i>
                      Get Started Free
                    </Link>
                    <Link to="/login" className="btn btn-outline-light btn-lg px-4">
                      <i className="bi bi-box-arrow-in-right me-2"></i>
                      Sign In
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/events" className="btn btn-light btn-lg px-4">
                      <i className="bi bi-calendar-event me-2"></i>
                      Explore Events
                    </Link>
                    <Link to="/forum" className="btn btn-outline-light btn-lg px-4">
                      <i className="bi bi-chat-dots me-2"></i>
                      Join Discussions
                    </Link>
                  </>
                )}
              </div>
            </div>
            <div className="col-lg-4 text-center mt-4 mt-lg-0">
              <div className="bg-white bg-opacity-10 rounded p-4">
                {/* Single Tukonnect Logo */}
                <div className="text-center">
                  <img src="/tuk-header.png" alt="Tukonnect Logo" style={{ width: '80px', height: '80px', objectFit: 'contain' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-5 bg-theme-primary">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-5 fw-bold text-theme-primary mb-3">
              Everything You Need to Connect
            </h2>
            <p className="lead text-theme-muted">
              Discover opportunities, build relationships, and advance your career
            </p>
          </div>
          
          <div className="row g-4">
            {/* Events Feature */}
            <div className="col-lg-4 col-md-6">
              <div className="card border-0 shadow-sm h-100 text-center p-4">
                <div className="card-body d-flex flex-column">
                  <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mx-auto mb-4" 
                       style={{ width: '80px', height: '80px' }}>
                    <i className="bi bi-calendar-event text-primary" style={{ fontSize: '2rem' }}></i>
                  </div>
                  <h3 className="h4 fw-bold text-theme-primary mb-3">Events</h3>
                  <p className="text-theme-muted mb-4 flex-grow-1">
                    Join networking events, workshops, and conferences. Connect with industry professionals 
                    and expand your network through meaningful interactions.
                  </p>
                  <Link to="/events" className="btn btn-primary">
                    Explore Events
                  </Link>
                </div>
              </div>
            </div>

            {/* Forum Feature */}
            <div className="col-lg-4 col-md-6">
              <div className="card border-0 shadow-sm h-100 text-center p-4">
                <div className="card-body d-flex flex-column">
                  <div className="bg-success bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mx-auto mb-4" 
                       style={{ width: '80px', height: '80px' }}>
                    <i className="bi bi-chat-dots text-success" style={{ fontSize: '2rem' }}></i>
                  </div>
                  <h3 className="h4 fw-bold text-theme-primary mb-3">Forum</h3>
                  <p className="text-theme-muted mb-4 flex-grow-1">
                    Engage in discussions, ask questions, and share knowledge. Connect with peers, 
                    get advice, and participate in vibrant community conversations.
                  </p>
                  <Link to="/forum" className="btn btn-success">
                    Join Discussions
                  </Link>
                </div>
              </div>
            </div>

            {/* Jobs Feature */}
            <div className="col-lg-4 col-md-6">
              <div className="card border-0 shadow-sm h-100 text-center p-4">
                <div className="card-body d-flex flex-column">
                  <div className="bg-warning bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mx-auto mb-4" 
                       style={{ width: '80px', height: '80px' }}>
                    <i className="bi bi-briefcase text-warning" style={{ fontSize: '2rem' }}></i>
                  </div>
                  <h3 className="h4 fw-bold text-theme-primary mb-3">Jobs</h3>
                  <p className="text-theme-muted mb-4 flex-grow-1">
                    Discover career opportunities, internships, and freelance work. Find your next 
                    role with companies that value talent and growth.
                  </p>
                  <Link to="/jobs" className="btn btn-warning">
                    Browse Jobs
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-4">
        <div className="row g-4">
          
          {/* Main Feed - Left Column */}
          <div className="col-lg-8">
            
            {/* Welcome Section for Authenticated Users */}
            {isAuthenticated && (
              <div className="mb-4 p-4 bg-primary-subtle rounded border border-primary-subtle">
                <h2 className="h3 fw-bold text-theme-primary mb-2">
                  Welcome back, {user?.first_name || user?.username}! 👋
                </h2>
                <p className="text-theme-muted mb-3">
                  Discover new connections and insights from your network.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <Link to="/events" className="btn btn-primary btn-sm">
                    📅 Explore Events
                  </Link>
                  <Link to="/forum" className="btn btn-outline-primary btn-sm">
                    💬 Join Forum
                  </Link>
                  <Link to="/jobs" className="btn btn-outline-primary btn-sm">
                    💼 Browse Jobs
                  </Link>
                  <Link to="/mentorships" className="btn btn-outline-primary btn-sm">
                    🎓 Find Mentors
                  </Link>
                </div>
              </div>
            )}


            {/* Articles Feed */}
            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="h3 fw-bold text-theme-primary mb-0">
                  Latest Insights
                  {!showAllArticles && filteredArticles.length > 3 && (
                    <span className="badge bg-primary-subtle text-primary ms-2">
                      Preview
                    </span>
                  )}
                </h2>
                {selectedTag && (
                  <div className="d-flex align-items-center gap-2">
                    <span className="text-theme-muted small">Filtered by:</span>
                    <span className="badge bg-primary text-white">
                      {selectedTag}
                    </span>
                    <button 
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => setSelectedTag(null)}
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
              <div className="row g-4">
                {articlesLoading ? (
                  <div className="col-12 text-center py-5">
                    <div className="spinner-border text-primary mb-3" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="text-theme-muted">Loading latest insights...</p>
                    <div className="mt-3">
                      <p className="text-warning small mb-2">
                        {retryCount > 0 ? 'Having trouble loading? Try refreshing the connection.' : 'If articles don\'t load, try refreshing the connection.'}
                      </p>
                      <div className="d-flex gap-2 justify-content-center">
                        <button 
                          className="btn btn-outline-primary btn-sm"
                          onClick={handleRetryArticles}
                        >
                          <i className="bi bi-arrow-clockwise me-1"></i>
                          Retry Connection
                        </button>
                        <button 
                          className="btn btn-outline-secondary btn-sm"
                          onClick={() => window.location.reload()}
                        >
                          <i className="bi bi-arrow-repeat me-1"></i>
                          Refresh Page
                        </button>
                      </div>
                    </div>
                  </div>
                ) : displayedArticles.length === 0 ? (
                  <div className="col-12 text-center py-5">
                    <div className="text-theme-muted">
                      <i className="bi bi-search fs-1 mb-3 d-block"></i>
                      <h4 className="text-theme-primary mb-2">No articles found</h4>
                      <p className="mb-3">No articles match the selected tag "{selectedTag}"</p>
                      <button 
                        className="btn btn-outline-primary"
                        onClick={() => setSelectedTag(null)}
                      >
                        Show all articles
                      </button>
                    </div>
                  </div>
                ) : (
                  displayedArticles.map((article) => (
                    <div key={article.id} className="col-12">
                      <article className="card border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
                        <div className="card-body p-4">
                          
                          {/* Author Info */}
                          <div className="d-flex align-items-center mb-4">
                            <div className="me-3">
                              <ProfilePicture
                                user={article.author}
                                size="sm"
                                showBorder={true}
                              />
                            </div>
                            <div className="flex-grow-1">
                              <div className="d-flex align-items-center">
                                <span className="fw-medium text-theme-primary me-2">
                                  {article.author.first_name} {article.author.last_name}
                                </span>
                                <span className="text-theme-muted me-2">·</span>
                                <span className="small text-theme-muted">
                                  {new Date(article.published_at).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <div className="position-relative">
                              <button 
                                className="btn btn-link p-2 text-theme-muted rounded-circle"
                                onClick={() => handleDropdownToggle(article.id)}
                                style={{ width: '36px', height: '36px' }}
                              >
                                <i className="bi bi-three-dots"></i>
                              </button>
                              
                              {/* Dropdown Menu */}
                              {showDropdown === article.id && (
                                <div className="dropdown-menu show position-absolute end-0 shadow-lg border-0" style={{ top: '100%', zIndex: 1000, borderRadius: '8px' }}>
                                  <button 
                                    className="dropdown-item text-theme-primary py-2"
                                    onClick={() => handleShare(article.id)}
                                  >
                                    <i className="bi bi-share me-2"></i> Share
                                  </button>
                                  <button 
                                    className="dropdown-item text-theme-primary py-2"
                                    onClick={() => handleBookmark(article.id)}
                                  >
                                    <i className={`bi ${article.is_bookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'} me-2`}></i> 
                                    {article.is_bookmarked ? 'Remove Bookmark' : 'Bookmark'}
                                  </button>
                                  <button 
                                    className="dropdown-item text-theme-primary py-2"
                                    onClick={() => handleReport(article.id)}
                                  >
                                    <i className="bi bi-flag me-2"></i> Report
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Article Content */}
                          <div className="mb-4">
                            <h3 className="h4 fw-bold text-theme-primary mb-3 lh-sm">
                              <Link to={`/articles/${article.id}`} className="text-decoration-none text-theme-primary">
                                {article.title}
                              </Link>
                            </h3>
                            
                            <p className="text-theme-muted mb-4 lh-base" style={{ fontSize: '1rem' }}>
                              {article.excerpt || article.content.substring(0, 200) + '...'}
                            </p>

                            {/* Tags */}
                            <div className="d-flex flex-wrap gap-2 mb-4">
                              {article.tags && Array.isArray(article.tags) && article.tags.map((tag, index) => (
                                <button
                                  key={index}
                                  className={`badge border-0 px-3 py-2 ${selectedTag === tag ? 'bg-primary text-white' : 'bg-light text-theme-primary'}`}
                                  onClick={() => handleTagClick(tag)}
                                  style={{ cursor: 'pointer', borderRadius: '20px', fontSize: '0.8rem' }}
                                >
                                  {tag}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Article Meta */}
                          <div className="d-flex align-items-center justify-content-between pt-3 border-top border-theme-subtle">
                            <div className="d-flex align-items-center gap-4">
                              <span className="small text-theme-muted fw-medium">{article.read_time} min read</span>
                              <button 
                                className="btn btn-link p-0 d-flex align-items-center gap-2 text-theme-muted"
                                onClick={() => handleLike(article.id, article.is_liked)}
                                style={{ textDecoration: 'none' }}
                              >
                                <i className={`bi ${article.is_liked ? 'bi-heart-fill text-danger' : 'bi-heart'}`}></i>
                                <span className="small fw-medium">{article.like_count}</span>
                              </button>
                              <Link 
                                to={`/articles/${article.id}#comments`}
                                className="btn btn-link p-0 d-flex align-items-center gap-2 text-theme-muted"
                                style={{ textDecoration: 'none' }}
                              >
                                <i className="bi bi-chat"></i>
                                <span className="small fw-medium">{article.comment_count}</span>
                              </Link>
                            </div>
                            
                            <button 
                              className="btn btn-link p-2 text-theme-muted rounded-circle"
                              onClick={() => handleBookmark(article.id)}
                              title={article.is_bookmarked ? 'Remove bookmark' : 'Bookmark article'}
                              style={{ width: '36px', height: '36px' }}
                            >
                              <i className={`bi ${article.is_bookmarked ? 'bi-bookmark-fill text-primary' : 'bi-bookmark'}`}></i>
                            </button>
                          </div>
                        </div>
                      </article>
                    </div>
                  ))
                )}
              </div>
              
              {/* View All Articles Button */}
              {!showAllArticles && filteredArticles.length > 0 && (
                <div className="text-center mt-4">
                  <Link 
                    to="/articles" 
                    className="btn btn-outline-primary btn-lg px-4"
                  >
                    <i className="bi bi-arrow-right me-2"></i>
                    View All Articles ({filteredArticles.length})
                  </Link>
                </div>
              )}
              
            </div>

          </div>

          {/* Sidebar - Right Column */}
          <div className="col-lg-4">
            <div className="position-sticky" style={{ top: '100px' }}>
              
              {/* Trending Topics */}
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                  <h5 className="card-title fw-semibold mb-3 text-theme-primary">
                    Trending Topics
                  </h5>
                  {loadingTopics ? (
                    <div className="text-center py-3">
                      <div className="spinner-border spinner-border-sm text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      <div className="small text-theme-muted mt-2">Loading topics...</div>
                    </div>
                  ) : trendingTopics.length > 0 ? (
                    <div className="d-flex flex-column gap-2">
                      {trendingTopics.map((topic, index) => (
                        <div key={index} className="d-flex align-items-center justify-content-between">
                          <span className="text-theme-primary text-decoration-none">
                            {topic.name}
                          </span>
                          <span className="small text-theme-muted">
                            {topic.posts} posts
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-3">
                      <div className="small text-theme-muted">No trending topics available</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Who to Connect */}
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                  <h5 className="card-title fw-semibold mb-3 text-theme-primary">
                    Who to Connect
                  </h5>
                  
                  {isLoadingUsers ? (
                    <div className="text-center py-3">
                      <div className="spinner-border spinner-border-sm text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      <p className="small text-theme-muted mt-2 mb-0">Finding people to connect with...</p>
                    </div>
                  ) : suggestedUsers.length === 0 ? (
                    <div className="text-center py-3">
                      <i className="bi bi-people text-muted" style={{ fontSize: '2rem' }}></i>
                      <p className="small text-theme-muted mt-2 mb-0">No suggestions available</p>
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-3">
                      {suggestedUsers.map((person) => (
                        <div key={person.id} className="d-flex align-items-center gap-3">
                          <div className="flex-shrink-0">
                            <ProfilePicture
                              user={person}
                              size="sm"
                              showBorder={true}
                            />
                          </div>
                          <div className="flex-grow-1" style={{ minWidth: '0' }}>
                            <div className="d-flex align-items-center gap-2 mb-1">
                              <Link 
                                to={`/profile/${person.id}`}
                                className="small fw-medium text-theme-primary text-decoration-none text-truncate"
                              >
                                {person.first_name} {person.last_name}
                              </Link>
                              <span className={`badge badge-sm ${
                                person.role === 'admin' ? 'bg-warning' : 
                                person.role === 'alumni' ? 'bg-success' : 'bg-secondary'
                              }`} style={{ fontSize: '0.6rem' }}>
                                {person.role}
                              </span>
                            </div>
                            <p className="small text-theme-muted mb-1 text-truncate">
                              @{person.username}
                            </p>
                            <p className="small text-theme-muted mb-0 text-truncate" style={{ 
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden'
                            }}>
                              {person.bio || 'No bio available'}
                            </p>
                          </div>
                          <div className="flex-shrink-0">
                            <button 
                              onClick={() => handleConnectUser(person)}
                              className={`btn btn-sm rounded-pill px-3 py-1 ${
                                connectedUsers.has(person.id) 
                                  ? 'btn-outline-secondary' 
                                  : 'btn-primary'
                              }`}
                            >
                              {connectedUsers.has(person.id) ? 'Connected' : 'Connect'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {suggestedUsers.length > 0 && (
                    <div className="text-center mt-3 pt-3 border-top">
                      <Link 
                        to="/search?type=users" 
                        className="btn btn-outline-primary btn-sm"
                      >
                        <i className="bi bi-search me-1"></i>
                        Find More People
                      </Link>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Full Width Community Section - Final Section Before Footer */}
      <div className="bg-primary text-white py-5" style={{ background: 'linear-gradient(135deg, var(--bs-primary) 0%, var(--bs-primary-text-emphasis) 100%)' }}>
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h2 className="h1 fw-bold mb-3">Join Our Growing Community</h2>
              <p className="lead mb-4 opacity-90">
                Connect with thousands of professionals, discover opportunities, and advance your career together.
              </p>
              <div className="row g-4">
                <div className="col-6 col-md-3">
                  <div className="text-center">
                    <div className="display-6 fw-bold mb-2">500+</div>
                    <div className="small bg-white bg-opacity-20 rounded px-3 py-2">Active Members</div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-center">
                    <div className="display-6 fw-bold mb-2">50+</div>
                    <div className="small bg-white bg-opacity-20 rounded px-3 py-2">Events This Month</div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-center">
                    <div className="display-6 fw-bold mb-2">200+</div>
                    <div className="small bg-white bg-opacity-20 rounded px-3 py-2">Job Opportunities</div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-center">
                    <div className="display-6 fw-bold mb-2">100+</div>
                    <div className="small bg-white bg-opacity-20 rounded px-3 py-2">Active Mentorships</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="row g-3">
                <div className="col-md-6">
                  <Link
                    to="/events"
                    className="btn btn-light btn-lg text-primary fw-semibold w-100"
                  >
                    📅 Browse Events
                  </Link>
                </div>
                <div className="col-md-6">
                  <Link
                    to="/jobs"
                    className="btn btn-outline-light btn-lg fw-semibold w-100"
                  >
                    💼 Find Jobs
                  </Link>
                </div>
                <div className="col-md-6">
                  <Link
                    to="/mentorships"
                    className="btn btn-outline-light btn-lg fw-semibold w-100"
                  >
                    🎓 Get Mentored
                  </Link>
                </div>
                <div className="col-md-6">
                  <Link
                    to="/forum"
                    className="btn btn-outline-light btn-lg fw-semibold w-100"
                  >
                    💬 Join Forum
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Connect Modal */}
      {showConnectModal && selectedUser && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-person-plus me-2"></i>
                  Connect with {selectedUser.first_name || selectedUser.username}
                </h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => {
                    setShowConnectModal(false);
                    setSelectedUser(null);
                    setConnectFormData({
                      subject: '',
                      message: '',
                      expected_duration: '',
                      goals: ''
                    });
                  }}
                ></button>
              </div>
              <form onSubmit={handleConnectSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Subject *</label>
                    <input
                      type="text"
                      name="subject"
                      value={connectFormData.subject}
                      onChange={handleConnectFormChange}
                      className="form-control"
                      placeholder="What would you like to discuss?"
                      required
                    />
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">Message *</label>
                    <textarea
                      name="message"
                      value={connectFormData.message}
                      onChange={handleConnectFormChange}
                      className="form-control"
                      rows="4"
                      placeholder="Introduce yourself and explain why you'd like to connect..."
                      required
                    />
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">Expected Duration</label>
                    <select
                      name="expected_duration"
                      value={connectFormData.expected_duration}
                      onChange={handleConnectFormChange}
                      className="form-select"
                    >
                      <option value="">Select duration</option>
                      <option value="1-2 weeks">1-2 weeks</option>
                      <option value="1 month">1 month</option>
                      <option value="2-3 months">2-3 months</option>
                      <option value="6 months">6 months</option>
                      <option value="Ongoing">Ongoing</option>
                    </select>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">Goals</label>
                    <textarea
                      name="goals"
                      value={connectFormData.goals}
                      onChange={handleConnectFormChange}
                      className="form-control"
                      rows="3"
                      placeholder="What do you hope to achieve through this connection?"
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => {
                      setShowConnectModal(false);
                      setSelectedUser(null);
                      setConnectFormData({
                        subject: '',
                        message: '',
                        expected_duration: '',
                        goals: ''
                      });
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={isConnecting}
                  >
                    {isConnecting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Sending...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send me-2"></i>Send Request
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UnifiedHome;