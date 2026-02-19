import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createArticle, updateArticle } from '../../store/slices/articlesSlice';
import { useNavigate } from 'react-router-dom';

const CreateArticle = ({ onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { loading } = useSelector((state) => state.articles);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    category: 'general',
    tags: [],
    featured_image: null,
    is_published: true
  });

  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState({});

  const categories = [
    { value: 'general', label: 'General' },
    { value: 'career', label: 'Career' },
    { value: 'networking', label: 'Networking' },
    { value: 'mentorship', label: 'Mentorship' },
    { value: 'jobs', label: 'Jobs' },
    { value: 'events', label: 'Events' }
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        featured_image: file
      }));
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.content.trim()) {
      newErrors.content = 'Content is required';
    }

    if (!formData.excerpt.trim()) {
      newErrors.excerpt = 'Excerpt is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      // Always send as JSON first, handle image upload separately if needed
      const articleData = {
        title: formData.title,
        content: formData.content,
        excerpt: formData.excerpt,
        category: formData.category,
        is_published: formData.is_published,
        tags: formData.tags
      };

      console.log('Sending article data:', articleData);

      const createdArticle = await dispatch(createArticle(articleData)).unwrap();
      
      // If there's a featured image, upload it separately
      if (formData.featured_image && createdArticle.id) {
        const imageFormData = new FormData();
        imageFormData.append('featured_image', formData.featured_image);
        
        console.log('Uploading featured image for article:', createdArticle.id);
        
        // Update the article with the image
        await dispatch(updateArticle(createdArticle.id, imageFormData)).unwrap();
      }
      
      // Close modal and navigate to articles list
      onClose();
      navigate('/articles');
      
    } catch (error) {
      console.error('Error creating article:', error);
      setErrors({ submit: 'Failed to create article. Please try again.' });
    }
  };

  return (
    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Create New Article</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              disabled={loading}
            ></button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {errors.submit && (
                <div className="alert alert-danger" role="alert">
                  {errors.submit}
                </div>
              )}

              <div className="mb-3">
                <label htmlFor="title" className="form-label">Title *</label>
                <input
                  type="text"
                  className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter article title"
                  disabled={loading}
                />
                {errors.title && (
                  <div className="invalid-feedback">{errors.title}</div>
                )}
              </div>

              <div className="mb-3">
                <label htmlFor="excerpt" className="form-label">Excerpt *</label>
                <textarea
                  className={`form-control ${errors.excerpt ? 'is-invalid' : ''}`}
                  id="excerpt"
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleInputChange}
                  placeholder="Brief description of the article"
                  rows="3"
                  disabled={loading}
                />
                {errors.excerpt && (
                  <div className="invalid-feedback">{errors.excerpt}</div>
                )}
              </div>

              <div className="mb-3">
                <label htmlFor="content" className="form-label">Content *</label>
                <textarea
                  className={`form-control ${errors.content ? 'is-invalid' : ''}`}
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleInputChange}
                  placeholder="Write your article content here..."
                  rows="10"
                  disabled={loading}
                />
                {errors.content && (
                  <div className="invalid-feedback">{errors.content}</div>
                )}
              </div>

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label htmlFor="category" className="form-label">Category</label>
                    <select
                      className="form-select"
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      disabled={loading}
                    >
                      {categories.map(category => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="col-md-6">
                  <div className="mb-3">
                    <label htmlFor="featured_image" className="form-label">Featured Image</label>
                    <input
                      type="file"
                      className="form-control"
                      id="featured_image"
                      name="featured_image"
                      accept="image/*"
                      onChange={handleFileChange}
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="tags" className="form-label">Tags</label>
                <div className="input-group mb-2">
                  <input
                    type="text"
                    className="form-control"
                    id="tags"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Add a tag and press Enter"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={handleAddTag}
                    disabled={loading || !tagInput.trim()}
                  >
                    Add
                  </button>
                </div>
                
                {formData.tags.length > 0 && (
                  <div className="d-flex flex-wrap gap-2">
                    {formData.tags.map((tag, index) => (
                      <span key={index} className="badge bg-primary d-flex align-items-center gap-1">
                        {tag}
                        <button
                          type="button"
                          className="btn-close btn-close-white"
                          style={{ fontSize: '0.7em' }}
                          onClick={() => handleRemoveTag(tag)}
                          disabled={loading}
                        ></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mb-3">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="is_published"
                    name="is_published"
                    checked={formData.is_published}
                    onChange={handleInputChange}
                    disabled={loading}
                  />
                  <label className="form-check-label" htmlFor="is_published">
                    Publish immediately
                  </label>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Creating...
                  </>
                ) : (
                  'Create Article'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateArticle;
