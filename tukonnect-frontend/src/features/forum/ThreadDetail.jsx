import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchThread, 
  fetchThreadPosts,
  createPost,
  updatePost,
  toggleThreadLike,
  togglePostLike,
  clearCurrentThread,
  clearThreadPosts
} from '../../store/slices/forumSlice';

const ThreadDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  console.log('ThreadDetail - URL params:', useParams());
  console.log('ThreadDetail - Thread ID:', id);
  
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [editingPost, setEditingPost] = useState(null);
  const [editContent, setEditContent] = useState('');

  const { currentThread, threadPosts, isLoading, error, success } = useSelector((state) => state.forum);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const posts = threadPosts[id] || [];

  useEffect(() => {
    if (id && id !== 'undefined') {
      console.log('Fetching thread with ID:', id);
      dispatch(fetchThread(id));
      dispatch(fetchThreadPosts({ threadId: id }));
    } else {
      console.log('No valid thread ID found, skipping API calls');
    }
    
    return () => {
      dispatch(clearCurrentThread());
      if (id && id !== 'undefined') {
        dispatch(clearThreadPosts(id));
      }
    };
  }, [dispatch, id]);

  const handleReply = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      alert('Please login to reply to threads');
      return;
    }

    if (!replyContent.trim()) {
      alert('Please enter a reply');
      return;
    }

    try {
      await dispatch(createPost({ 
        thread: currentThread.id, 
        content: replyContent 
      })).unwrap();
      
      setReplyContent('');
      setShowReplyForm(false);
    } catch (error) {
      console.error('Reply failed:', error);
    }
  };

  const handleEditPost = async (e) => {
    e.preventDefault();
    
    if (!editContent.trim()) {
      alert('Please enter content');
      return;
    }

    try {
      await dispatch(updatePost({ 
        postId: editingPost.id, 
        postData: { thread: currentThread.id, content: editContent } 
      })).unwrap();
      
      setEditContent('');
      setEditingPost(null);
    } catch (error) {
      console.error('Edit post failed:', error);
    }
  };

  const handleLikeThread = async () => {
    if (!isAuthenticated) {
      alert('Please login to like threads');
      return;
    }

    try {
      await dispatch(toggleThreadLike(currentThread.id)).unwrap();
    } catch (error) {
      console.error('Like thread failed:', error);
    }
  };

  const handleLikePost = async (postId) => {
    if (!isAuthenticated) {
      alert('Please login to like posts');
      return;
    }

    try {
      await dispatch(togglePostLike({ threadId: currentThread.id, postId })).unwrap();
    } catch (error) {
      console.error('Like post failed:', error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCategoryColor = (category) => {
    const colors = {
      'general': 'bg-secondary',
      'tech': 'bg-primary',
      'business': 'bg-success',
      'career': 'bg-info',
      'networking': 'bg-warning text-theme-primary',
      'events': 'bg-danger',
      'mentorship': 'bg-dark',
      'jobs': 'bg-warning text-theme-primary'
    };
    return colors[category] || 'bg-secondary';
  };

  if (isLoading) {
    return (
      <>
        <style>{`
          .skeleton-avatar {
            width: 48px;
            height: 48px;
            border-radius: 50%;
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200% 100%;
            animation: loading 1.5s infinite;
          }
          .skeleton-title {
            height: 24px;
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200% 100%;
            animation: loading 1.5s infinite;
            border-radius: 4px;
            width: 70%;
          }
          .skeleton-subtitle {
            height: 16px;
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200% 100%;
            animation: loading 1.5s infinite;
            border-radius: 4px;
            width: 50%;
          }
          .skeleton-content {
            height: 20px;
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200% 100%;
            animation: loading 1.5s infinite;
            border-radius: 4px;
          }
          .skeleton-actions {
            height: 40px;
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200% 100%;
            animation: loading 1.5s infinite;
            border-radius: 4px;
            width: 30%;
          }
          @keyframes loading {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
        `}</style>
        <div className="min-vh-100 bg-light py-5">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-lg-8">
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-5">
                    <div className="d-flex align-items-center mb-4">
                      <div className="skeleton-avatar me-3"></div>
                      <div className="flex-grow-1">
                        <div className="skeleton-title mb-2"></div>
                        <div className="skeleton-subtitle"></div>
                      </div>
                    </div>
                    <div className="skeleton-content mb-4"></div>
                    <div className="skeleton-content mb-4"></div>
                    <div className="skeleton-actions"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error || !currentThread) {
    return (
      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm">
                <div className="card-body p-5 text-center">
                  <i className="bi bi-exclamation-triangle display-1 text-warning mb-4"></i>
                  <h3 className="card-title mb-3">Thread Not Found</h3>
                  <p className="text-muted mb-4">
                    The thread you're looking for doesn't exist or has been removed.
                  </p>
                  <Link to="/forum" className="btn btn-primary">
                    <i className="bi bi-arrow-left me-2"></i>
                    Back to Forum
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
        <div className="row justify-content-center">
          <div className="col-lg-8">
            {/* Back Button */}
            <div className="mb-4">
              <button
                onClick={() => navigate(-1)}
                className="btn btn-outline-secondary btn-sm"
              >
                <i className="bi bi-arrow-left me-2"></i>
                Back to Forum
              </button>
            </div>

            {/* Thread Header */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body p-4">
                {/* Author Info */}
                <div className="d-flex align-items-start mb-4">
                  <div className="me-3">
                    {currentThread.created_by?.profile_picture ? (
                      <img
                        src={currentThread.created_by.profile_picture}
                        alt={currentThread.created_by_username || 'User'}
                        className="rounded-circle"
                        style={{ width: '48px', height: '48px', objectFit: 'cover' }}
                      />
                    ) : (
                      <div 
                        className="rounded-circle bg-secondary d-flex align-items-center justify-content-center text-white fw-bold"
                        style={{ width: '48px', height: '48px' }}
                      >
                        {(currentThread.created_by_username || currentThread.created_by_name || 'A').charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="flex-grow-1">
                    <h1 className="h3 fw-bold text-theme-primary mb-2">
                      {currentThread.title}
                    </h1>
                    <div className="d-flex align-items-center text-muted small mb-3">
                      <span className="me-3">
                        <i className="bi bi-person me-1"></i>
                        {currentThread.created_by_username || currentThread.created_by_name || 'Anonymous'}
                      </span>
                      <span className="me-3">
                        <i className="bi bi-calendar me-1"></i>
                        {formatDate(currentThread.created_at)}
                      </span>
                      {currentThread.updated_at !== currentThread.created_at && (
                        <span className="me-3">
                          <i className="bi bi-pencil me-1"></i>
                          Edited {formatDate(currentThread.updated_at)}
                        </span>
                      )}
                      <span>
                        <i className="bi bi-eye me-1"></i>
                        {currentThread.view_count || 0} views
                      </span>
                    </div>
                  </div>
                </div>

                {/* Thread Tags */}
                <div className="mb-4">
                  <div className="d-flex flex-wrap gap-2">
                    {currentThread.category && (
                      <span className={`badge ${getCategoryColor(currentThread.category)}`}>
                        {currentThread.category_display || currentThread.category}
                      </span>
                    )}
                    {currentThread.tags && currentThread.tags.split(',').map((tag, index) => (
                      <span key={tag.trim()} className="badge bg-light text-theme-primary border">
                        #{tag.trim()}
                      </span>
                    ))}
                    {currentThread.is_pinned && (
                      <span className="badge bg-warning text-theme-primary">
                        <i className="bi bi-pin-angle me-1"></i>
                        Pinned
                      </span>
                    )}
                    {currentThread.is_locked && (
                      <span className="badge bg-danger">
                        <i className="bi bi-lock me-1"></i>
                        Locked
                      </span>
                    )}
                  </div>
                </div>

                {/* Thread Content */}
                <div className="mb-4">
                  <div className="border-start border-primary border-3 ps-3">
                    <p className="text-theme-primary lh-lg mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                      {currentThread.content}
                    </p>
                  </div>
                </div>

                {/* Thread Actions */}
                <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                  <div className="d-flex align-items-center gap-3">
                    <button
                      onClick={handleLikeThread}
                      className={`btn btn-sm ${
                        currentThread.is_liked 
                          ? 'btn-danger' 
                          : 'btn-outline-secondary'
                      }`}
                    >
                      <i className={`bi bi-heart${currentThread.is_liked ? '-fill' : ''} me-1`}></i>
                      {currentThread.like_count || 0}
                    </button>
                    <span className="text-muted small">
                      <i className="bi bi-chat-dots me-1"></i>
                      {posts.length} replies
                    </span>
                  </div>
                  <div>
                    {!currentThread.is_locked && (
                      <button
                        onClick={() => setShowReplyForm(!showReplyForm)}
                        className="btn btn-primary"
                      >
                        <i className="bi bi-reply me-2"></i>
                        Reply
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Reply Form */}
            {showReplyForm && (
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-4">
                  <h5 className="card-title mb-3">
                    <i className="bi bi-reply me-2"></i>
                    Post a Reply
                  </h5>
                  <form onSubmit={handleReply}>
                    <div className="mb-3">
                      <textarea
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        className="form-control"
                        rows={4}
                        placeholder="Write your reply here..."
                        required
                      />
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowReplyForm(false)}
                        className="btn btn-outline-secondary"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                      >
                        <i className="bi bi-send me-2"></i>
                        Post Reply
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Posts */}
            <div className="mb-4">
              <h4 className="h5 fw-bold text-theme-primary mb-3">
                <i className="bi bi-chat-dots me-2"></i>
                Replies ({posts.length})
              </h4>
              
              {posts.length === 0 ? (
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-5 text-center">
                    <i className="bi bi-chat-dots display-1 text-muted mb-3"></i>
                    <h5 className="card-title mb-3">No replies yet</h5>
                    <p className="text-muted mb-4">
                      Be the first to reply to this thread!
                    </p>
                    {!currentThread.is_locked && (
                      <button
                        onClick={() => setShowReplyForm(true)}
                        className="btn btn-primary"
                      >
                        <i className="bi bi-reply me-2"></i>
                        Post First Reply
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="row g-3">
                  {posts.map((post) => (
                    <div key={post.id} className="col-12">
                      <div className="card border-0 shadow-sm">
                        <div className="card-body p-4">
                          <div className="d-flex align-items-start">
                            {/* Author Avatar */}
                            <div className="me-3">
                              {post.author?.profile_picture ? (
                                <img
                                  src={post.author.profile_picture}
                                  alt={post.author_username || 'User'}
                                  className="rounded-circle"
                                  style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                />
                              ) : (
                                <div 
                                  className="rounded-circle bg-secondary d-flex align-items-center justify-content-center text-white fw-bold small"
                                  style={{ width: '40px', height: '40px' }}
                                >
                                  {(post.author_username || post.author_name || 'A').charAt(0).toUpperCase()}
                                </div>
                              )}
                            </div>

                            {/* Post Content */}
                            <div className="flex-grow-1">
                              <div className="d-flex justify-content-between align-items-start mb-2">
                                <div>
                                  <h6 className="fw-bold text-theme-primary mb-1">
                                    {post.author_username || post.author_name || 'Anonymous'}
                                  </h6>
                                  <small className="text-muted">
                                    <i className="bi bi-calendar me-1"></i>
                                    {formatDate(post.created_at)}
                                    {post.updated_at !== post.created_at && (
                                      <span className="ms-2">
                                        <i className="bi bi-pencil me-1"></i>
                                        Edited {formatDate(post.updated_at)}
                                      </span>
                                    )}
                                  </small>
                                </div>
                                <div>
                                  {post.author === user?.id && (
                                    <button
                                      onClick={() => {
                                        setEditingPost(post);
                                        setEditContent(post.content);
                                      }}
                                      className="btn btn-sm btn-outline-secondary"
                                    >
                                      <i className="bi bi-pencil me-1"></i>
                                      Edit
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Post Content */}
                              {editingPost?.id === post.id ? (
                                <form onSubmit={handleEditPost} className="mb-3">
                                  <div className="mb-3">
                                    <textarea
                                      value={editContent}
                                      onChange={(e) => setEditContent(e.target.value)}
                                      className="form-control"
                                      rows={3}
                                      required
                                    />
                                  </div>
                                  <div className="d-flex gap-2">
                                    <button
                                      type="submit"
                                      className="btn btn-sm btn-primary"
                                    >
                                      <i className="bi bi-check me-1"></i>
                                      Save
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingPost(null);
                                        setEditContent('');
                                      }}
                                      className="btn btn-sm btn-outline-secondary"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </form>
                              ) : (
                                <div className="mb-3">
                                  <p className="text-theme-primary lh-lg mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                                    {post.content}
                                  </p>
                                </div>
                              )}

                              {/* Post Actions */}
                              <div className="d-flex align-items-center gap-3 pt-2 border-top">
                                <button
                                  onClick={() => handleLikePost(post.id)}
                                  className={`btn btn-sm ${
                                    post.is_liked 
                                      ? 'btn-danger' 
                                      : 'btn-outline-secondary'
                                  }`}
                                >
                                  <i className={`bi bi-heart${post.is_liked ? '-fill' : ''} me-1`}></i>
                                  {post.like_count || 0}
                                </button>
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
        </div>
      </div>
    </div>
  );
};

export default ThreadDetail;
