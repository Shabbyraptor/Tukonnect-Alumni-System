import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link, useParams, useNavigate } from 'react-router-dom';
import usersAPI from '../api/users';
import { chatAPI } from '../api/chat';
import { mentorshipsAPI } from '../api/mentorships';
import { forumAPI } from '../api/forum';
import ProfilePicture from '../components/ui/ProfilePicture';

const Profile = () => {
  const { user: currentUser } = useSelector((state) => state.auth || {});
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [profileUser, setProfileUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMessaging, setIsMessaging] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [userThreads, setUserThreads] = useState([]);
  const [userPosts, setUserPosts] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [connectFormData, setConnectFormData] = useState({
    subject: '',
    message: '',
    expected_duration: '',
    goals: ''
  });

  useEffect(() => {
    if (id) {
      // Fetch user profile by ID
      fetchUserProfile(id);
      setIsOwnProfile(false);
    } else {
      // Use current user's profile
      setProfileUser(currentUser);
      setIsOwnProfile(true);
      setIsLoading(false);
    }
  }, [id, currentUser]);

  // Fetch user posts when viewing own profile
  useEffect(() => {
    fetchUserPosts();
  }, [isOwnProfile, currentUser]);

  const fetchUserProfile = async (userId) => {
    try {
      setIsLoading(true);
      const userData = await usersAPI.getUserProfile(userId);
      setProfileUser(userData);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setProfileUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserPosts = async () => {
    // Only fetch posts if viewing own profile and user is authenticated
    if (!isOwnProfile || !currentUser) {
      setUserThreads([]);
      setUserPosts([]);
      return;
    }

    try {
      setIsLoadingPosts(true);
      const [threadsData, postsData] = await Promise.all([
        forumAPI.getUserThreads(),
        forumAPI.getUserPosts()
      ]);
      
      setUserThreads(threadsData.threads || []);
      setUserPosts(postsData.posts || []);
    } catch (error) {
      console.error('Error fetching user posts:', error);
      setUserThreads([]);
      setUserPosts([]);
    } finally {
      setIsLoadingPosts(false);
    }
  };

  const handleConnect = () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setShowConnectModal(true);
  };

  const handleMessage = async () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    try {
      setIsMessaging(true);
      const response = await chatAPI.createDirectMessage(profileUser.id);
      
      // Navigate to chat room
      navigate(`/chat/${response.room.id}`);
    } catch (error) {
      console.error('Error creating direct message:', error);
      alert('Failed to start conversation. Please try again.');
    } finally {
      setIsMessaging(false);
    }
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
      await mentorshipsAPI.createMentorshipRequest(profileUser.id, {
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

  const handleShareProfile = async () => {
    const profileUrl = `${window.location.origin}/profile${isOwnProfile ? '' : `/${profileUser?.id}`}`;
    
    if (navigator.share) {
      // Use native share API if available
      try {
        await navigator.share({
          title: `${profileData.name} - Tukonnect Profile`,
          text: `Check out ${profileData.name}'s profile on Tukonnect`,
          url: profileUrl
        });
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Error sharing:', error);
          fallbackShare(profileUrl);
        }
      }
    } else {
      // Fallback to copying to clipboard
      fallbackShare(profileUrl);
    }
  };

  const fallbackShare = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      alert('Profile link copied to clipboard!');
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      // Final fallback - show the URL in a prompt
      prompt('Copy this link to share the profile:', url);
    }
  };

  const handleConnectFormChange = (e) => {
    const { name, value } = e.target;
    setConnectFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (isLoading) {
    return (
      <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="text-center">
          <i className="bi bi-person-x display-1 text-muted mb-3"></i>
          <h3 className="text-muted">User not found</h3>
          <p className="text-muted">The user you're looking for doesn't exist.</p>
          <Link to="/" className="btn btn-primary">Go Home</Link>
        </div>
      </div>
    );
  }

  // Mock user data - in a real app, this would come from an API
  const profileData = {
    name: profileUser?.first_name && profileUser?.last_name 
      ? `${profileUser.first_name} ${profileUser.last_name}` 
      : profileUser?.username || "John Doe",
    username: profileUser?.username || "johndoe",
    email: profileUser?.email || "john@example.com",
    bio: profileUser?.bio || "Senior Software Engineer passionate about building inclusive tech communities. Love mentoring students and sharing knowledge through writing.",
    location: profileUser?.location || "San Francisco, CA",
    website: "https://johndoe.dev",
    joinDate: profileUser?.date_joined ? new Date(profileUser.date_joined).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : "January 2023",
    followers: 1247,
    following: 342,
    posts: isOwnProfile ? userThreads.length : 0,
    responses: isOwnProfile ? userPosts.length : 0,
    avatar: profileUser?.first_name?.[0] || profileUser?.username?.[0] || "JD",
    bannerColor: "bg-gradient-to-r from-primary to-success"
  };

  // Transform real data for display
  const displayThreads = userThreads.map(thread => ({
    id: thread.id,
    title: thread.title,
    date: new Date(thread.created_at).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    }),
    readTime: "5 min read", // Could be calculated from content length
    description: thread.description || "No description available",
    tags: thread.tags ? thread.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
    likes: 0, // Not available in current backend
    comments: thread.post_count || 0,
    views: thread.view_count || 0
  }));

  const displayPosts = userPosts.map(post => ({
    id: post.id,
    originalPost: post.thread?.title || "Unknown Thread",
    originalAuthor: post.thread?.created_by?.username || "Unknown",
    response: post.content,
    date: new Date(post.created_at).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    }),
    likes: post.like_count || 0,
    comments: 0 // Not available in current backend
  }));


  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'bi-house' },
    { id: 'posts', label: 'Posts', count: profileData.posts, icon: 'bi-file-text' },
    { id: 'responses', label: 'Responses', count: profileData.responses, icon: 'bi-chat-dots' },
    { id: 'about', label: 'About', icon: 'bi-person' }
  ];

  return (
    <div className="min-vh-100 bg-light">
      {/* Header Section */}
      <div className={`${profileData.bannerColor} position-relative`} style={{ height: '200px' }}>
        <div className="position-absolute top-0 start-0 w-100 h-100 bg-dark bg-opacity-20"></div>
        <div className="container position-relative h-100">
          <div className="row h-100 align-items-end pb-4">
            <div className="col-12">
              <div className="d-flex flex-column flex-md-row align-items-start align-items-md-end gap-4">
                {/* Avatar */}
                <div className="position-relative">
                  <div className="bg-white rounded-circle d-flex align-items-center justify-content-center shadow-lg" 
                       style={{ width: '120px', height: '120px' }}>
                    <ProfilePicture 
                      user={profileUser} 
                      size="xxl" 
                      showBorder={true}
                    />
                  </div>
                </div>
                
                {/* User Info */}
                <div className="flex-grow-1 text-white">
                  <h1 className="display-6 fw-bold mb-2">{profileData.name}</h1>
                  <p className="h5 opacity-90 mb-2">@{profileData.username}</p>
                  <p className="mb-3 opacity-80">{profileData.bio}</p>
                  
                  {/* Contact Info */}
                  <div className="d-flex flex-wrap gap-4 small">
                    <div className="d-flex align-items-center gap-1">
                      <i className="bi bi-geo-alt"></i>
                      <span>{profileData.location}</span>
                    </div>
                    <div className="d-flex align-items-center gap-1">
                      <i className="bi bi-globe"></i>
                      <a href={profileData.website} className="text-white text-decoration-none">{profileData.website}</a>
                    </div>
                    <div className="d-flex align-items-center gap-1">
                      <i className="bi bi-calendar"></i>
                      <span>Joined {profileData.joinDate}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="d-flex gap-2">
                  {isOwnProfile ? (
                    <>
                      <Link to="/profile/edit" className="btn btn-light btn-lg px-4">
                        <i className="bi bi-pencil me-2"></i>Edit Profile
                      </Link>
                      <button 
                        className="btn btn-outline-light btn-lg px-4"
                        onClick={handleShareProfile}
                      >
                        <i className="bi bi-share me-2"></i>Share
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        className="btn btn-light btn-lg px-4"
                        onClick={handleConnect}
                        disabled={isConnecting}
                      >
                        {isConnecting ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Connecting...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-person-plus me-2"></i>Connect
                          </>
                        )}
                      </button>
                      <button 
                        className="btn btn-outline-light btn-lg px-4"
                        onClick={handleMessage}
                        disabled={isMessaging}
                      >
                        {isMessaging ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Starting...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-envelope me-2"></i>Message
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-5">
        <div className="row">
          {/* Sidebar */}
          <div className="col-lg-3 mb-4">
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h5 className="card-title mb-4">Profile Stats</h5>
                <div className="row g-3 text-center">
                  <div className="col-4">
                    <div className="h4 fw-bold text-primary">{profileData.followers}</div>
                    <div className="small text-muted">Followers</div>
                  </div>
                  <div className="col-4">
                    <div className="h4 fw-bold text-primary">{profileData.following}</div>
                    <div className="small text-muted">Following</div>
                  </div>
                  <div className="col-4">
                    <div className="h4 fw-bold text-primary">{profileData.posts}</div>
                    <div className="small text-muted">Posts</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions - Only show for own profile */}
            {isOwnProfile && (
              <div className="card border-0 shadow-sm mt-3">
                <div className="card-body">
                  <h6 className="card-title mb-3">Quick Actions</h6>
                  <div className="d-grid gap-2">
                    <Link to="/profile/edit" className="btn btn-outline-primary btn-sm">
                      <i className="bi bi-pencil me-2"></i>Edit Profile
                    </Link>
                    <button 
                      className="btn btn-outline-secondary btn-sm"
                      onClick={handleShareProfile}
                    >
                      <i className="bi bi-share me-2"></i>Share Profile
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="col-lg-9">
            {/* Navigation Tabs */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white border-0">
                <ul className="nav nav-tabs nav-fill border-0" role="tablist">
                  {tabs.map((tab) => (
                    <li className="nav-item" key={tab.id}>
                      <button
                        className={`nav-link border-0 fw-medium ${
                          activeTab === tab.id ? 'active text-primary' : 'text-muted'
                        }`}
                        onClick={() => setActiveTab(tab.id)}
                        type="button"
                      >
                        <i className={`${tab.icon} me-2`}></i>
                        {tab.label}
                        {tab.count && (
                          <span className="badge bg-secondary ms-2">{tab.count}</span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Tab Content */}
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                {activeTab === 'overview' && (
                  <div>
                    <h4 className="card-title mb-4">Overview</h4>
                    <div className="row g-4">
                      <div className="col-md-6">
                        <div className="card bg-light border-0">
                          <div className="card-body text-center">
                            <i className="bi bi-file-text display-4 text-primary mb-3"></i>
                            <h5 className="card-title">Recent Posts</h5>
                            <p className="card-text text-muted">
                              {isOwnProfile ? (
                                displayThreads.length > 0 ? (
                                  <>
                                    {displayThreads.length} {displayThreads.length === 1 ? 'post' : 'posts'} created
                                    <br />
                                    <small className="text-muted">
                                      Latest: {displayThreads[0]?.title || 'No posts yet'}
                                    </small>
                                  </>
                                ) : (
                                  'No posts created yet'
                                )
                              ) : (
                                'Posts are private'
                              )}
                            </p>
                            {isOwnProfile ? (
                              <button 
                                className="btn btn-primary btn-sm"
                                onClick={() => setActiveTab('posts')}
                              >
                                View All
                              </button>
                            ) : (
                              <span className="text-muted small">Private</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="card bg-light border-0">
                          <div className="card-body text-center">
                            <i className="bi bi-chat-dots display-4 text-success mb-3"></i>
                            <h5 className="card-title">Recent Responses</h5>
                            <p className="card-text text-muted">
                              {isOwnProfile ? (
                                displayPosts.length > 0 ? (
                                  <>
                                    {displayPosts.length} {displayPosts.length === 1 ? 'response' : 'responses'} made
                                    <br />
                                    <small className="text-muted">
                                      Latest: {displayPosts[0]?.originalPost || 'No responses yet'}
                                    </small>
                                  </>
                                ) : (
                                  'No responses made yet'
                                )
                              ) : (
                                'Responses are private'
                              )}
                            </p>
                            {isOwnProfile ? (
                              <button 
                                className="btn btn-success btn-sm"
                                onClick={() => setActiveTab('responses')}
                              >
                                View All
                              </button>
                            ) : (
                              <span className="text-muted small">Private</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'posts' && (
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <h4 className="card-title mb-0">Posts</h4>
                      <span className="badge bg-primary">{profileData.posts} total</span>
                    </div>
                    {isLoadingPosts ? (
                      <div className="text-center py-4">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading posts...</span>
                        </div>
                        <p className="text-muted mt-2">Loading posts...</p>
                      </div>
                    ) : displayThreads.length === 0 ? (
                      <div className="text-center py-4">
                        {isOwnProfile ? (
                          <>
                            <i className="bi bi-file-text display-4 text-muted mb-3"></i>
                            <h5 className="text-muted">No posts yet</h5>
                            <p className="text-muted">Start a discussion in the forum to see your posts here.</p>
                            <Link to="/forum/new" className="btn btn-primary">Create Your First Post</Link>
                          </>
                        ) : (
                          <>
                            <i className="bi bi-file-text display-4 text-muted mb-3"></i>
                            <h5 className="text-muted">Posts are private</h5>
                            <p className="text-muted">You can only view your own posts and responses.</p>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="row g-4">
                        {displayThreads.map((post) => (
                        <div key={post.id} className="col-12">
                          <div className="card border-0 bg-light">
                            <div className="card-body">
                              <h5 className="card-title">
                                <Link to={`/forum/${post.id}`} className="text-decoration-none">
                                  {post.title}
                                </Link>
                              </h5>
                              <p className="card-text text-muted">{post.description}</p>
                              
                              {/* Tags */}
                              <div className="mb-3">
                                {post.tags && Array.isArray(post.tags) && post.tags.map((tag, index) => (
                                  <span key={index} className="badge bg-secondary me-2 mb-1">
                                    {tag}
                                  </span>
                                ))}
                              </div>

                              {/* Meta Info */}
                              <div className="d-flex justify-content-between align-items-center">
                                <div className="d-flex gap-3 small text-muted">
                                  <span><i className="bi bi-calendar me-1"></i>{post.date}</span>
                                  <span><i className="bi bi-clock me-1"></i>{post.readTime}</span>
                                  <span><i className="bi bi-eye me-1"></i>{post.views} views</span>
                                </div>
                                <div className="d-flex gap-3 small text-muted">
                                  <span><i className="bi bi-heart me-1"></i>{post.likes}</span>
                                  <span><i className="bi bi-chat me-1"></i>{post.comments}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'responses' && (
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <h4 className="card-title mb-0">Responses</h4>
                      <span className="badge bg-success">{profileData.responses} total</span>
                    </div>
                    {isLoadingPosts ? (
                      <div className="text-center py-4">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading responses...</span>
                        </div>
                        <p className="text-muted mt-2">Loading responses...</p>
                      </div>
                    ) : displayPosts.length === 0 ? (
                      <div className="text-center py-4">
                        {isOwnProfile ? (
                          <>
                            <i className="bi bi-chat-dots display-4 text-muted mb-3"></i>
                            <h5 className="text-muted">No responses yet</h5>
                            <p className="text-muted">Engage with the community by responding to forum posts.</p>
                            <Link to="/forum" className="btn btn-primary">Browse Forum</Link>
                          </>
                        ) : (
                          <>
                            <i className="bi bi-chat-dots display-4 text-muted mb-3"></i>
                            <h5 className="text-muted">Responses are private</h5>
                            <p className="text-muted">You can only view your own posts and responses.</p>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="row g-4">
                        {displayPosts.map((response) => (
                        <div key={response.id} className="col-12">
                          <div className="card border-0 bg-light">
                            <div className="card-body">
                              <div className="mb-3">
                                <small className="text-muted">
                                  Responded to <strong>{response.originalAuthor}</strong>
                                </small>
                                <h6 className="mt-2 fw-bold">"{response.originalPost}"</h6>
                              </div>
                              <p className="card-text">{response.response}</p>
                              <div className="d-flex justify-content-between align-items-center">
                                <small className="text-muted">
                                  <i className="bi bi-calendar me-1"></i>{response.date}
                                </small>
                                <div className="d-flex gap-3 small text-muted">
                                  <span><i className="bi bi-heart me-1"></i>{response.likes}</span>
                                  <span><i className="bi bi-chat me-1"></i>{response.comments}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'about' && (
                  <div>
                    <h4 className="card-title mb-4">About</h4>
                    <div className="row g-4">
                      <div className="col-12">
                        <div className="card border-0 bg-light">
                          <div className="card-body">
                            <h6 className="card-title">Bio</h6>
                            <p className="card-text">{profileData.bio}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="col-12">
                        <div className="card border-0 bg-light">
                          <div className="card-body">
                            <h6 className="card-title">Contact Information</h6>
                            <div className="list-group list-group-flush">
                              <div className="list-group-item border-0 bg-transparent px-0">
                                <div className="d-flex align-items-center">
                                  <i className="bi bi-envelope text-primary me-3"></i>
                                  <span>{profileData.email}</span>
                                </div>
                              </div>
                              <div className="list-group-item border-0 bg-transparent px-0">
                                <div className="d-flex align-items-center">
                                  <i className="bi bi-geo-alt text-primary me-3"></i>
                                  <span>{profileData.location}</span>
                                </div>
                              </div>
                              <div className="list-group-item border-0 bg-transparent px-0">
                                <div className="d-flex align-items-center">
                                  <i className="bi bi-globe text-primary me-3"></i>
                                  <a href={profileData.website} className="text-decoration-none">{profileData.website}</a>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-12">
                        <div className="card border-0 bg-light">
                          <div className="card-body">
                            <h6 className="card-title">Member Since</h6>
                            <p className="card-text mb-0">
                              <i className="bi bi-calendar text-primary me-2"></i>
                              {profileData.joinDate}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Connect Modal */}
      {showConnectModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-person-plus me-2"></i>
                  Connect with {profileUser?.first_name || profileUser?.username}
                </h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowConnectModal(false)}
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
                    onClick={() => setShowConnectModal(false)}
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

export default Profile;