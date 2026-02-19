import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFeaturedArticles, fetchTrendingArticles, toggleArticleLike, toggleArticleBookmark } from '../store/slices/articlesSlice';
import ProfilePicture from '../components/ui/ProfilePicture';
import CreateArticle from '../components/articles/CreateArticle';

const ArticlesList = () => {
  const dispatch = useDispatch();
  const { featuredArticles, trendingArticles, loading } = useSelector((state) => state.articles);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Fetch articles when component mounts
  useEffect(() => {
    dispatch(fetchFeaturedArticles());
    dispatch(fetchTrendingArticles());
  }, [dispatch]);

  // Combine and filter articles
  const allArticles = [...featuredArticles, ...trendingArticles];
  const uniqueArticles = allArticles.filter((article, index, self) => 
    index === self.findIndex(a => a.id === article.id)
  );

  const filteredArticles = uniqueArticles.filter(article => {
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    const matchesSearch = (article.title && article.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         (article.content && article.content.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         (article.tags && Array.isArray(article.tags) && article.tags.some(tag => tag && tag.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesCategory && matchesSearch;
  });

  const sortedArticles = [...filteredArticles].sort((a, b) => {
    switch (sortBy) {
      case 'latest':
        return new Date(b.published_at || b.created_at || 0) - new Date(a.published_at || a.created_at || 0);
      case 'popular':
        return (b.like_count || 0) - (a.like_count || 0);
      case 'trending':
        return ((b.like_count || 0) + (b.comment_count || 0)) - ((a.like_count || 0) + (a.comment_count || 0));
      default:
        return 0;
    }
  });

  const handleLike = (articleId, isLiked) => {
    if (!isAuthenticated) {
      alert('Please login to like articles');
      return;
    }
    dispatch(toggleArticleLike({ id: articleId, isLiked }));
  };

  const handleBookmark = (articleId) => {
    if (!isAuthenticated) {
      alert('Please login to bookmark articles');
      return;
    }
    dispatch(toggleArticleBookmark(articleId));
  };

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'technology', label: 'Technology' },
    { value: 'career', label: 'Career Development' },
    { value: 'networking', label: 'Networking' },
    { value: 'mentorship', label: 'Mentorship' },
    { value: 'community', label: 'Community News' },
    { value: 'student_life', label: 'Student Life' },
    { value: 'alumni_spotlight', label: 'Alumni Spotlight' },
    { value: 'research', label: 'Research & Innovation' },
    { value: 'events', label: 'Events & Workshops' },
    { value: 'other', label: 'Other' }
  ];

  const sortOptions = [
    { value: 'latest', label: 'Latest' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'trending', label: 'Trending' }
  ];

  return (
    <div className="min-vh-100 bg-theme-secondary">
      <div className="container py-4">
        <div className="row">
          <div className="col-12">
            {/* Header */}
            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h1 className="h2 fw-bold text-theme-primary mb-2">All Articles</h1>
                  <p className="text-theme-muted mb-0">Discover insights, stories, and knowledge from our community</p>
                </div>
                {isAuthenticated && (
                  <button
                    className="btn btn-primary"
                    onClick={() => setShowCreateModal(true)}
                  >
                    <i className="bi bi-plus-circle me-2"></i>
                    Create Article
                  </button>
                )}
              </div>
            </div>

            {/* Filters and Search */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label htmlFor="search" className="form-label small fw-medium text-theme-primary">
                      Search Articles
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-search text-theme-muted"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control border-start-0"
                        id="search"
                        placeholder="Search by title, content, or tags..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-md-3">
                    <label htmlFor="category" className="form-label small fw-medium text-theme-primary">
                      Category
                    </label>
                    <select
                      className="form-select"
                      id="category"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                      {categories.map(category => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label htmlFor="sort" className="form-label small fw-medium text-theme-primary">
                      Sort By
                    </label>
                    <select
                      className="form-select"
                      id="sort"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      {sortOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Results Count */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <p className="text-theme-muted mb-0">
                Showing {sortedArticles.length} article{sortedArticles.length !== 1 ? 's' : ''}
                {selectedCategory !== 'all' && (
                  <span className="ms-2">
                    in <span className="fw-medium text-theme-primary">
                      {categories.find(c => c.value === selectedCategory)?.label}
                    </span>
                  </span>
                )}
              </p>
            </div>

            {/* Articles Grid */}
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary mb-3" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="text-theme-muted">Loading articles...</p>
              </div>
            ) : sortedArticles.length === 0 ? (
              <div className="text-center py-5">
                <div className="text-theme-muted">
                  <i className="bi bi-search fs-1 mb-3 d-block"></i>
                  <h4 className="text-theme-primary mb-2">No articles found</h4>
                  <p className="mb-3">
                    {searchQuery 
                      ? `No articles match your search for "${searchQuery}"`
                      : `No articles found in ${categories.find(c => c.value === selectedCategory)?.label}`
                    }
                  </p>
                  <button 
                    className="btn btn-outline-primary"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              </div>
            ) : (
              <div className="row g-4">
                {sortedArticles.map((article) => (
                  <div key={article.id} className="col-lg-6">
                    <article className="card border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
                      <div className="card-body p-4 d-flex flex-column">
                        
                        {/* Author Info */}
                        <div className="d-flex align-items-center mb-3">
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
                                {article.author ? `${article.author.first_name || ''} ${article.author.last_name || ''}`.trim() || article.author.username || 'Unknown Author' : 'Unknown Author'}
                              </span>
                              <span className="text-theme-muted me-2">·</span>
                              <span className="small text-theme-muted">
                                {new Date(article.published_at || article.created_at || Date.now()).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Article Content */}
                        <div className="mb-3 flex-grow-1">
                          <h3 className="h5 fw-bold text-theme-primary mb-2 lh-sm">
                            <Link to={`/articles/${article.id}`} className="text-decoration-none text-theme-primary">
                              {article.title}
                            </Link>
                          </h3>

                          <p className="text-theme-muted mb-3 lh-base" style={{ fontSize: '0.9rem' }}>
                            {article.excerpt || (article.content ? article.content.substring(0, 150) + '...' : 'No content available')}
                          </p>

                          {/* Tags */}
                          {article.tags && Array.isArray(article.tags) && article.tags.length > 0 && (
                            <div className="d-flex flex-wrap gap-1 mb-3">
                              {article.tags.slice(0, 3).map((tag, index) => (
                                <span key={index} className="badge bg-light text-theme-primary border" style={{ fontSize: '0.75rem' }}>
                                  {tag}
                                </span>
                              ))}
                              {article.tags.length > 3 && (
                                <span className="badge bg-light text-theme-muted border" style={{ fontSize: '0.75rem' }}>
                                  +{article.tags.length - 3} more
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Article Meta */}
                        <div className="d-flex align-items-center justify-content-between pt-3 border-top border-theme-subtle">
                          <div className="d-flex align-items-center gap-3">
                            <span className="small text-theme-muted fw-medium">{article.read_time || 5} min read</span>
                            <button
                              className="btn btn-link p-0 d-flex align-items-center gap-1 text-theme-muted"
                              onClick={() => handleLike(article.id, article.is_liked)}
                              style={{ textDecoration: 'none' }}
                            >
                              <i className={`bi ${article.is_liked ? 'bi-heart-fill text-danger' : 'bi-heart'}`}></i>
                              <span className="small fw-medium">{article.like_count || 0}</span>
                            </button>
                            <Link
                              to={`/articles/${article.id}#comments`}
                              className="btn btn-link p-0 d-flex align-items-center gap-1 text-theme-muted"
                              style={{ textDecoration: 'none' }}
                            >
                              <i className="bi bi-chat"></i>
                              <span className="small fw-medium">{article.comment_count || 0}</span>
                            </Link>
                          </div>

                          <button
                            className="btn btn-link p-1 text-theme-muted rounded-circle"
                            onClick={() => handleBookmark(article.id)}
                            title={article.is_bookmarked ? 'Remove bookmark' : 'Bookmark article'}
                            style={{ width: '32px', height: '32px' }}
                          >
                            <i className={`bi ${article.is_bookmarked ? 'bi-bookmark-fill text-primary' : 'bi-bookmark'}`}></i>
                          </button>
                        </div>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Create Article Modal */}
      {showCreateModal && (
        <CreateArticle onClose={() => setShowCreateModal(false)} />
      )}
    </div>
  );
};

export default ArticlesList;
