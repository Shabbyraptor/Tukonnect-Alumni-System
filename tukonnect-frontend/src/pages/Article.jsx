import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import ProfilePicture from '../components/ui/ProfilePicture';
import { fetchArticle, fetchArticleComments, addArticleComment, toggleArticleLike, toggleArticleBookmark, toggleCommentLike } from '../store/slices/articlesSlice';
import { mentorshipsAPI } from '../api/mentorships';

const Article = () => {
  const dispatch = useDispatch();
  const { id } = useParams();
  const [clapCount, setClapCount] = useState(42);
  const [hasClapped, setHasClapped] = useState(false);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [commentContent, setCommentContent] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  
  // Connect modal state
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectFormData, setConnectFormData] = useState({
    subject: '',
    message: '',
    expected_duration: '',
    goals: ''
  });
  
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { currentArticle, comments, loading } = useSelector((state) => state.articles);

  // Mock comments data
  const mockComments = [
    {
      id: 1,
      author: {
        id: 2,
        username: "mike_chen",
        first_name: "Mike",
        last_name: "Chen",
        profile_picture: null
      },
      content: "Great insights on networking! I've found that attending local meetups has been incredibly valuable for building connections in the tech community.",
      created_at: "2024-12-16T10:30:00Z",
      likes: 5,
      is_liked: false
    },
    {
      id: 2,
      author: {
        id: 3,
        username: "emily_rodriguez",
        first_name: "Emily",
        last_name: "Rodriguez",
        profile_picture: null
      },
      content: "This resonates so much with my experience. The point about authenticity is crucial - people can definitely tell when you're being genuine vs. just trying to collect connections.",
      created_at: "2024-12-16T14:15:00Z",
      likes: 8,
      is_liked: true
    },
    {
      id: 3,
      author: {
        id: 4,
        username: "alex_thompson",
        first_name: "Alex",
        last_name: "Thompson",
        profile_picture: null
      },
      content: "As a recruiter, I can confirm that referrals from your network are often the best way to land interviews. Building these relationships early in your career pays dividends later.",
      created_at: "2024-12-16T16:45:00Z",
      likes: 12,
      is_liked: false
    }
  ];


  // Fetch article and comments when component mounts
  useEffect(() => {
    if (id) {
      dispatch(fetchArticle(id));
      dispatch(fetchArticleComments(id));
    }
  }, [dispatch, id]);

  const handleClap = () => {
    if (!hasClapped) {
      setClapCount(clapCount + 1);
      setHasClapped(true);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      alert('Please login to comment on articles');
      return;
    }

    if (!commentContent.trim()) {
      alert('Please enter a comment');
      return;
    }

    setIsSubmittingComment(true);
    
    try {
      await dispatch(addArticleComment({ id, commentData: { content: commentContent } }));
      
      // Clear form
      setCommentContent('');
      setShowCommentForm(false);
    } catch (error) {
      console.error('Comment submission failed:', error);
      alert('Failed to submit comment. Please try again.');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleLikeComment = (commentId, isLiked) => {
    if (!isAuthenticated) {
      alert('Please login to like comments');
      return;
    }
    
    dispatch(toggleCommentLike({ commentId, isLiked: !isLiked }));
  };

  const handleConnect = () => {
    if (!isAuthenticated) {
      alert('Please login to connect with users');
      return;
    }
    
    if (!currentArticle?.author) {
      alert('Author information not available');
      return;
    }
    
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
      await mentorshipsAPI.createMentorshipRequest(currentArticle.author.id, {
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

  const handleConnectFormChange = (e) => {
    const { name, value } = e.target;
    setConnectFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatDate = (dateString, includeTime = false) => {
    const date = new Date(dateString);
    const options = {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    
    if (includeTime) {
      options.hour = '2-digit';
      options.minute = '2-digit';
    }
    
    return date.toLocaleDateString('en-US', options);
  };

  if (loading) {
    return (
      <div className="min-vh-100 bg-theme-secondary d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-theme-muted">Loading article...</p>
        </div>
      </div>
    );
  }

  if (!currentArticle) {
    return (
      <div className="min-vh-100 bg-theme-secondary d-flex align-items-center justify-content-center">
        <div className="text-center">
          <i className="bi bi-exclamation-triangle display-4 text-muted mb-3"></i>
          <h3 className="h5 fw-medium text-theme-primary mb-2">Article not found</h3>
          <p className="text-theme-muted mb-4">The article you're looking for doesn't exist or has been removed.</p>
          <Link to="/" className="btn btn-primary">
            <i className="bi bi-arrow-left me-2"></i>
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const article = currentArticle;
  const articleComments = comments[id] || [];

  return (
    <div className="min-vh-100 bg-theme-secondary">
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-lg-8">
        
        {/* Article Header */}
        <header className="mb-5">
          {/* Tags */}
          <div className="d-flex flex-wrap gap-2 mb-4">
            {article.tags && Array.isArray(article.tags) && article.tags.map((tag, index) => (
              <span
                key={index}
                className="badge bg-light text-theme-primary border px-3 py-2"
                style={{ cursor: 'pointer', borderRadius: '20px', fontSize: '0.8rem' }}
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Title */}
          <h1 className="display-4 fw-bold text-theme-primary mb-4" style={{ fontFamily: 'serif', lineHeight: '1.2' }}>
            {article.title}
          </h1>

          {/* Author Section */}
          <div className="d-flex align-items-center gap-3 mb-4">
            <div className="flex-shrink-0">
              <ProfilePicture
                user={article.author || {}}
                size="md"
                showBorder={true}
              />
            </div>
            <div className="flex-grow-1">
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="h5 fw-semibold text-theme-primary mb-0">
                  {article.author ? `${article.author.first_name || ''} ${article.author.last_name || ''}`.trim() || article.author.username || 'Unknown Author' : 'Unknown Author'}
                </span>
                {isAuthenticated && (
                  <button 
                    className="btn btn-outline-secondary btn-sm rounded-pill px-3 py-1"
                    onClick={handleConnect}
                  >
                    Connect
                  </button>
                )}
              </div>
              <p className="small text-theme-muted mb-1">
                @{article.author?.username || 'unknown'}
              </p>
              <div className="d-flex align-items-center gap-2 small text-theme-muted">
                <span>{new Date(article.published_at).toLocaleDateString()}</span>
                <span>·</span>
                <span>{article.read_time} min read</span>
              </div>
            </div>
          </div>

          {/* Social Actions */}
          <div className="d-flex justify-content-between align-items-center pt-3 border-top">
            <div className="d-flex align-items-center gap-3">
              <button
                onClick={handleClap}
                className={`btn btn-sm d-flex align-items-center gap-2 ${
                  hasClapped 
                    ? 'btn-success' 
                    : 'btn-outline-secondary'
                }`}
              >
                <i className={`bi bi-heart${hasClapped ? '-fill' : ''}`}></i>
                <span>{clapCount}</span>
              </button>
              
              <button 
                onClick={() => setShowCommentForm(!showCommentForm)}
                className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
              >
                <i className="bi bi-chat-dots"></i>
                <span>{article.comment_count}</span>
              </button>
            </div>

            <div className="d-flex align-items-center gap-2">
              <button 
                className="btn btn-outline-secondary btn-sm p-2" 
                title={article.is_bookmarked ? 'Remove bookmark' : 'Bookmark article'}
                onClick={() => dispatch(toggleArticleBookmark(article.id))}
              >
                <i className={`bi ${article.is_bookmarked ? 'bi-bookmark-fill text-primary' : 'bi-bookmark'}`}></i>
              </button>
              
              <button className="btn btn-outline-secondary btn-sm p-2" title="Share">
                <i className="bi bi-share"></i>
              </button>
            </div>
          </div>
        </header>

        {/* Article Content */}
        <article className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <div 
              className="text-theme-primary lh-lg"
              dangerouslySetInnerHTML={{ __html: article.content }}
              style={{
                fontSize: '1.25rem',
                lineHeight: '1.6',
                fontFamily: 'serif'
              }}
            />
          </div>
        </article>

        {/* Comment Form */}
        {showCommentForm && (
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h5 className="card-title mb-3 text-theme-primary">
                <i className="bi bi-chat-dots me-2"></i>
                Add a Comment
              </h5>
              <form onSubmit={handleCommentSubmit}>
                <div className="mb-3">
                  <textarea
                    value={commentContent}
                    onChange={(e) => setCommentContent(e.target.value)}
                    className="form-control"
                    rows={4}
                    placeholder="Share your thoughts on this article..."
                    required
                    disabled={isSubmittingComment}
                  />
                </div>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCommentForm(false)}
                    className="btn btn-outline-secondary"
                    disabled={isSubmittingComment}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSubmittingComment}
                  >
                    {isSubmittingComment ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Posting...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send me-2"></i>
                        Post Comment
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Comments Section */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <h5 className="card-title mb-4 text-theme-primary">
              <i className="bi bi-chat-dots me-2"></i>
              Comments ({articleComments.length})
            </h5>
            
            {articleComments.length === 0 ? (
              <div className="text-center py-4">
                <i className="bi bi-chat-dots display-4 text-muted mb-3"></i>
                <h6 className="text-theme-primary mb-2">No comments yet</h6>
                <p className="text-muted mb-3">Be the first to share your thoughts!</p>
                {isAuthenticated && (
                  <button
                    onClick={() => setShowCommentForm(true)}
                    className="btn btn-primary"
                  >
                    <i className="bi bi-chat-dots me-2"></i>
                    Add Comment
                  </button>
                )}
              </div>
            ) : (
              <div className="d-flex flex-column gap-4">
                {articleComments.map((comment) => (
                  <div key={comment.id} className="d-flex gap-3">
                    {/* Comment Author Avatar */}
                    <div className="flex-shrink-0">
                      <ProfilePicture
                        user={comment.author || {}}
                        size="sm"
                        showBorder={true}
                      />
                    </div>

                    {/* Comment Content */}
                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <h6 className="fw-semibold text-theme-primary mb-1">
                            {comment.author ? `${comment.author.first_name || ''} ${comment.author.last_name || ''}`.trim() || comment.author.username || 'Unknown User' : 'Unknown User'}
                          </h6>
                          <small className="text-theme-muted">
                            <i className="bi bi-calendar me-1"></i>
                            {formatDate(comment.created_at, true)}
                          </small>
                        </div>
                        <button
                          onClick={() => handleLikeComment(comment.id, comment.is_liked)}
                          className={`btn btn-sm p-1 ${
                            comment.is_liked 
                              ? 'btn-danger' 
                              : 'btn-outline-secondary'
                          }`}
                          title={comment.is_liked ? 'Unlike' : 'Like'}
                        >
                          <i className={`bi bi-heart${comment.is_liked ? '-fill' : ''}`}></i>
                        </button>
                      </div>
                      
                      <p className="text-theme-primary mb-2 lh-base">
                        {comment.content}
                      </p>
                      
                      <div className="d-flex align-items-center gap-3">
                        <button
                          onClick={() => handleLikeComment(comment.id, comment.is_liked)}
                          className={`btn btn-sm p-0 d-flex align-items-center gap-1 ${
                            comment.is_liked 
                              ? 'text-danger' 
                              : 'text-theme-muted'
                          }`}
                          style={{ textDecoration: 'none' }}
                        >
                          <i className={`bi bi-heart${comment.is_liked ? '-fill' : ''}`}></i>
                          <span className="small">{comment.like_count}</span>
                        </button>
                        
                        <button className="btn btn-sm p-0 text-theme-muted" style={{ textDecoration: 'none' }}>
                          <i className="bi bi-reply me-1"></i>
                          <span className="small">Reply</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Article Footer */}
        <footer className="mt-5 pt-4 border-top">
          {/* Author Bio */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <div className="d-flex align-items-start gap-3">
                <div className="flex-shrink-0">
                  <ProfilePicture
                    user={article.author || {}}
                    size="lg"
                    showBorder={true}
                  />
                </div>
                <div className="flex-grow-1">
                  <h3 className="h5 fw-semibold text-theme-primary mb-2">
                    Written by {article.author ? `${article.author.first_name || ''} ${article.author.last_name || ''}`.trim() || article.author.username || 'Unknown Author' : 'Unknown Author'}
                  </h3>
                  <p className="text-theme-muted mb-3">
                    @{article.author?.username || 'unknown'}
                  </p>
                  {isAuthenticated && (
                    <button 
                      className="btn btn-primary btn-sm"
                      onClick={handleConnect}
                    >
                      Connect
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Related Articles */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h3 className="h5 fw-semibold text-theme-primary mb-3">
                More from {article.author ? `${article.author.first_name || ''} ${article.author.last_name || ''}`.trim() || article.author.username || 'Unknown Author' : 'Unknown Author'}
              </h3>
              <div className="d-flex flex-column gap-3">
                <div className="border-bottom pb-3">
                  <h4 className="h6 fw-medium text-theme-primary mb-2" style={{ cursor: 'pointer' }}>
                    The Future of Remote Work: Lessons from 2024
                  </h4>
                  <p className="text-theme-muted small mb-0">
                    Exploring the evolution of remote work practices and what we can expect in the coming years.
                  </p>
                </div>
                <div>
                  <h4 className="h6 fw-medium text-theme-primary mb-2" style={{ cursor: 'pointer' }}>
                    Mentorship: A Two-Way Street for Growth
                  </h4>
                  <p className="text-theme-muted small mb-0">
                    Why mentorship benefits both mentors and mentees, and how to make the most of these relationships.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Back to Home */}
          <div className="text-center">
            <Link
              to="/"
              className="btn btn-outline-secondary d-inline-flex align-items-center gap-2"
            >
              <i className="bi bi-arrow-left"></i>
              <span>Back to Home</span>
            </Link>
          </div>
        </footer>
          </div>
        </div>
      </div>

      {/* Connect Modal */}
      {showConnectModal && currentArticle?.author && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-person-plus me-2"></i>
                  Connect with {currentArticle.author.first_name || currentArticle.author.username}
                </h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => {
                    setShowConnectModal(false);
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

export default Article;
