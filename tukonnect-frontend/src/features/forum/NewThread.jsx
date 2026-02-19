import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  createThread,
  fetchCategories,
  fetchTags
} from '../../store/slices/forumSlice';

const NewThread = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: '',
    tags: [] // Note: Tags functionality disabled - backend endpoint not available
  });
  const [tagInput, setTagInput] = useState('');

  const { categories, tags, isLoading, error, success } = useSelector((state) => state.forum);
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Fetch categories and tags when component mounts
    dispatch(fetchCategories());
    // Note: Tags endpoint not available in backend yet
    // dispatch(fetchTags());
  }, [dispatch, isAuthenticated, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTagInput = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tag = tagInput.trim().toLowerCase();
      if (tag && !formData.tags.includes(tag)) {
        setFormData(prev => ({
          ...prev,
          tags: [...prev.tags, tag]
        }));
        setTagInput('');
      }
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      alert('Please enter a title');
      return;
    }

    if (!formData.content.trim()) {
      alert('Please enter content');
      return;
    }

    try {
      // Prepare data for backend - convert tags array to tags_list and remove tags field
      const threadData = {
        title: formData.title,
        description: formData.content, // Backend expects 'description', not 'content'
        category: formData.category,
        tags_list: formData.tags // Send as tags_list array
      };
      
      const response = await dispatch(createThread(threadData)).unwrap();
      console.log('Thread creation response:', response);
      console.log('Thread ID:', response.id);
      navigate(`/forum/${response.id}`);
    } catch (error) {
      console.error('Create thread failed:', error);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      'general': 'bg-gray-100 text-gray-800',
      'tech': 'bg-blue-100 text-blue-800',
      'business': 'bg-green-100 text-green-800',
      'career': 'bg-purple-100 text-purple-800',
      'networking': 'bg-yellow-100 text-yellow-800',
      'events': 'bg-pink-100 text-pink-800',
      'mentorship': 'bg-indigo-100 text-indigo-800',
      'jobs': 'bg-orange-100 text-orange-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  if (!isAuthenticated) {
    return (
      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5">
                  <i className="bi bi-shield-exclamation text-muted" style={{ fontSize: '3rem' }}></i>
                  <h3 className="h5 fw-medium text-dark mt-3 mb-2">Authentication Required</h3>
                  <p className="text-muted mb-4">
                    Please login to create a new thread.
                  </p>
                  <button
                    onClick={() => navigate('/login')}
                    className="btn btn-primary"
                  >
                    Login
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-light py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            {/* Header */}
            <div className="d-flex align-items-center mb-4">
              <button
                onClick={() => navigate('/forum')}
                className="btn btn-outline-secondary me-3"
              >
                <i className="bi bi-arrow-left"></i>
              </button>
              <div>
                <h1 className="h3 mb-0">Create New Thread</h1>
                <p className="text-muted mb-0">Start a new conversation in the community forum</p>
              </div>
            </div>

            {/* Success/Error Messages */}
            {success && (
              <div className="alert alert-success alert-dismissible fade show" role="alert">
                {success}
                <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
              </div>
            )}

            {error && (
              <div className="alert alert-danger alert-dismissible fade show" role="alert">
                {typeof error === 'string' ? error : 'Failed to create thread'}
                <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
              </div>
            )}

            {/* Form */}
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <form onSubmit={handleSubmit}>
                  {/* Title */}
                  <div className="mb-4">
                    <label className="form-label fw-medium">
                      Thread Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      className="form-control"
                      placeholder="Enter a descriptive title for your thread..."
                      required
                      maxLength={200}
                    />
                    <div className="form-text">
                      {formData.title.length}/200 characters
                    </div>
                  </div>

                  {/* Category */}
                  <div className="mb-4">
                    <label className="form-label fw-medium">
                      Category *
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="form-select"
                      required
                    >
                      <option value="">Select a category</option>
                      {categories.map((category) => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                    {formData.category && (
                      <div className="mt-2">
                        <span className={`badge ${getCategoryColor(formData.category)}`}>
                          {categories.find(c => c.value === formData.category)?.label}
                        </span>
                      </div>
                    )}
                  </div>

            {/* Tags - Disabled: Backend endpoint not available */}
            {/* 
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags
              </label>
              <div className="space-y-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagInput}
                  className="input-field"
                  placeholder="Type a tag and press Enter or comma to add..."
                />
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                      >
                        #{tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="ml-1 text-gray-500 hover:text-gray-700"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Add tags to help others find your thread. Press Enter or comma to add a tag.
              </p>
            </div>
            */}

                  {/* Content */}
                  <div className="mb-4">
                    <label className="form-label fw-medium">
                      Thread Content *
                    </label>
                    <textarea
                      name="content"
                      value={formData.content}
                      onChange={handleInputChange}
                      className="form-control"
                      rows={12}
                      placeholder="Write your thread content here. Be clear and helpful to encourage good discussions..."
                      required
                      maxLength={5000}
                    />
                    <div className="form-text">
                      {formData.content.length}/5000 characters
                    </div>
                  </div>

                  {/* Guidelines */}
                  <div className="alert alert-info">
                    <h6 className="alert-heading">Community Guidelines</h6>
                    <ul className="mb-0 small">
                      <li>Be respectful and constructive in your discussions</li>
                      <li>Use clear and descriptive titles</li>
                      <li>Search for existing threads before creating new ones</li>
                      <li>Stay on topic and provide value to the community</li>
                      <li>Follow the community rules and guidelines</li>
                    </ul>
                  </div>

                  {/* Submit Buttons */}
                  <div className="d-flex gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('/forum')}
                      className="btn btn-outline-secondary flex-fill"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary flex-fill"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Creating...' : 'Create Thread'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewThread;
