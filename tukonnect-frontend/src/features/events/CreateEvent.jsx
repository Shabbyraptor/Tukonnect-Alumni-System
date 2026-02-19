import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createEvent } from '../../store/slices/eventsSlice';

const CreateEvent = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    category: '',
    max_attendees: '',
    is_online: false,
    online_link: '',
    image: null
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { isLoading, error, success } = useSelector((state) => state.events);
  const { isAuthenticated } = useSelector((state) => state.auth);

  const categories = [
    { value: 'networking', label: 'Networking' },
    { value: 'workshop', label: 'Workshop' },
    { value: 'conference', label: 'Conference' },
    { value: 'seminar', label: 'Seminar' },
    { value: 'meetup', label: 'Meetup' },
    { value: 'social', label: 'Social' },
    { value: 'career', label: 'Career Development' },
    { value: 'tech', label: 'Technology' }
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

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        image: file
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Event title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Event description is required';
    }

    if (!formData.date) {
      newErrors.date = 'Event date is required';
    }

    if (!formData.time) {
      newErrors.time = 'Event time is required';
    }

    if (!formData.location.trim() && !formData.is_online) {
      newErrors.location = 'Event location is required for in-person events';
    }

    if (formData.is_online && !formData.online_link.trim()) {
      newErrors.online_link = 'Online link is required for online events';
    }

    if (!formData.category) {
      newErrors.category = 'Event category is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      alert('Please login to create events');
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare data for backend - map frontend fields to backend expected format
      const eventData = {
        title: formData.title,
        description: formData.description,
        date: `${formData.date}T${formData.time}:00`, // Backend expects 'date' field with datetime
        location: formData.location,
        category: formData.category,
        max_attendees: formData.max_attendees ? parseInt(formData.max_attendees) : null,
        is_active: true, // Default to active
        // Note: image, is_online, online_link fields not supported by backend yet
      };

      console.log('Event creation data:', eventData);
      const response = await dispatch(createEvent(eventData)).unwrap();
      console.log('Event creation response:', response);
      navigate(`/events/${response.id}`);
    } catch (error) {
      console.error('Create event failed:', error);
      setErrors({ submit: 'Failed to create event. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/events');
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
                    Please login to create events.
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
                onClick={() => navigate('/events')}
                className="btn btn-outline-secondary me-3"
              >
                <i className="bi bi-arrow-left"></i>
              </button>
              <div>
                <h1 className="h3 mb-0">Create New Event</h1>
                <p className="text-muted mb-0">Organize and share your event with the community</p>
              </div>
            </div>

            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <form onSubmit={handleSubmit}>
                  {/* Basic Information */}
                  <div className="row mb-4">
                    <div className="col-12">
                      <h5 className="fw-semibold mb-3">Event Information</h5>
                    </div>
                    <div className="col-12 mb-3">
                      <label htmlFor="title" className="form-label">Event Title *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder="Enter event title"
                      />
                      {errors.title && (
                        <div className="invalid-feedback">{errors.title}</div>
                      )}
                    </div>
                    <div className="col-12 mb-3">
                      <label htmlFor="description" className="form-label">Description *</label>
                      <textarea
                        className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                        id="description"
                        name="description"
                        rows="4"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="Describe your event..."
                        maxLength="1000"
                      />
                      <div className="form-text">
                        {formData.description.length}/1000 characters
                      </div>
                      {errors.description && (
                        <div className="invalid-feedback">{errors.description}</div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="category" className="form-label">Category *</label>
                      <select
                        className={`form-select ${errors.category ? 'is-invalid' : ''}`}
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                      >
                        <option value="">Select category</option>
                        {categories.map((category) => (
                          <option key={category.value} value={category.value}>
                            {category.label}
                          </option>
                        ))}
                      </select>
                      {errors.category && (
                        <div className="invalid-feedback">{errors.category}</div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="max_attendees" className="form-label">Max Attendees</label>
                      <input
                        type="number"
                        className="form-control"
                        id="max_attendees"
                        name="max_attendees"
                        value={formData.max_attendees}
                        onChange={handleInputChange}
                        placeholder="Leave empty for unlimited"
                        min="1"
                      />
                    </div>
                  </div>

                  {/* Date and Time */}
                  <div className="row mb-4">
                    <div className="col-12">
                      <h5 className="fw-semibold mb-3">Date & Time</h5>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="date" className="form-label">Event Date *</label>
                      <input
                        type="date"
                        className={`form-control ${errors.date ? 'is-invalid' : ''}`}
                        id="date"
                        name="date"
                        value={formData.date}
                        onChange={handleInputChange}
                        min={new Date().toISOString().split('T')[0]}
                      />
                      {errors.date && (
                        <div className="invalid-feedback">{errors.date}</div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="time" className="form-label">Event Time *</label>
                      <input
                        type="time"
                        className={`form-control ${errors.time ? 'is-invalid' : ''}`}
                        id="time"
                        name="time"
                        value={formData.time}
                        onChange={handleInputChange}
                      />
                      {errors.time && (
                        <div className="invalid-feedback">{errors.time}</div>
                      )}
                    </div>
                  </div>

                  {/* Location */}
                  <div className="row mb-4">
                    <div className="col-12">
                      <h5 className="fw-semibold mb-3">Location</h5>
                    </div>
                    <div className="col-12 mb-3">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="is_online"
                          name="is_online"
                          checked={formData.is_online}
                          onChange={handleInputChange}
                        />
                        <label className="form-check-label" htmlFor="is_online">
                          This is an online event
                        </label>
                      </div>
                    </div>
                    {!formData.is_online && (
                      <div className="col-12 mb-3">
                        <label htmlFor="location" className="form-label">Event Location *</label>
                        <input
                          type="text"
                          className={`form-control ${errors.location ? 'is-invalid' : ''}`}
                          id="location"
                          name="location"
                          value={formData.location}
                          onChange={handleInputChange}
                          placeholder="Enter event location"
                        />
                        {errors.location && (
                          <div className="invalid-feedback">{errors.location}</div>
                        )}
                      </div>
                    )}
                    {formData.is_online && (
                      <div className="col-12 mb-3">
                        <label htmlFor="online_link" className="form-label">Online Link *</label>
                        <input
                          type="url"
                          className={`form-control ${errors.online_link ? 'is-invalid' : ''}`}
                          id="online_link"
                          name="online_link"
                          value={formData.online_link}
                          onChange={handleInputChange}
                          placeholder="https://zoom.us/j/..."
                        />
                        {errors.online_link && (
                          <div className="invalid-feedback">{errors.online_link}</div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Event Image */}
                  <div className="row mb-4">
                    <div className="col-12">
                      <h5 className="fw-semibold mb-3">Event Image</h5>
                    </div>
                    <div className="col-12 mb-3">
                      <label htmlFor="image" className="form-label">Upload Event Image</label>
                      <input
                        type="file"
                        className="form-control"
                        id="image"
                        name="image"
                        accept="image/*"
                        onChange={handleImageChange}
                      />
                      <div className="form-text">
                        Recommended size: 1200x630 pixels. Supported formats: JPG, PNG, GIF. Max size: 5MB.
                      </div>
                    </div>
                  </div>

                  {/* Guidelines */}
                  <div className="alert alert-info mb-4">
                    <h6 className="alert-heading">
                      <i className="bi bi-info-circle me-2"></i>
                      Event Guidelines
                    </h6>
                    <ul className="mb-0 small">
                      <li>Provide clear and accurate event information</li>
                      <li>Choose appropriate categories and tags</li>
                      <li>Set realistic attendee limits</li>
                      <li>Include all necessary details for attendees</li>
                      <li>Follow community guidelines and policies</li>
                    </ul>
                  </div>

                  {/* Error Message */}
                  {errors.submit && (
                    <div className="alert alert-danger" role="alert">
                      <i className="bi bi-exclamation-triangle me-2"></i>
                      {errors.submit}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="d-flex justify-content-end gap-3">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={handleCancel}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={isSubmitting || isLoading}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Creating...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-calendar-plus me-2"></i>
                          Create Event
                        </>
                      )}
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

export default CreateEvent;
