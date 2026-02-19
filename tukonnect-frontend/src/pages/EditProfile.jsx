import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateUserProfile, uploadProfilePicture, deleteProfilePicture } from '../store/slices/authSlice';

const EditProfile = () => {
  const { user = null, isLoading = false } = useSelector((state) => state.auth || {});
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    bio: '',
    location: '',
    role: '',
    graduation_year: '',
    faculty: '',
    industry: ''
  });

  const [profilePicture, setProfilePicture] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        bio: user.bio || '',
        location: user.location || '',
        role: user.role || '',
        graduation_year: user.graduation_year || '',
        faculty: user.faculty || '',
        industry: user.industry || ''
      });
      setPreviewImage(user.profile_picture_url);
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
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
      setProfilePicture(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewImage(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setProfilePicture(null);
    setPreviewImage(null);
    dispatch(deleteProfilePicture());
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (formData.graduation_year && (formData.graduation_year < 1900 || formData.graduation_year > 2100)) {
      newErrors.graduation_year = 'Graduation year must be between 1900 and 2100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare form data with proper data types
      const profileData = {
        ...formData,
        // Convert graduation_year to integer if it's not empty
        graduation_year: formData.graduation_year ? parseInt(formData.graduation_year, 10) : null,
        // Ensure role is not empty string and is valid
        role: formData.role && ['student', 'alumni', 'admin'].includes(formData.role) ? formData.role : 'student'
      };
      
      // Remove any empty string fields that should be null
      Object.keys(profileData).forEach(key => {
        if (profileData[key] === '') {
          profileData[key] = null;
        }
      });
      
      // Check if email is the same as current user's email
      if (user && profileData.email === user.email) {
        console.log('Email unchanged, removing from update data');
        delete profileData.email;
      }
      
      // Log the form data being sent
      console.log('Sending form data:', profileData);
      
      // Update profile data
      await dispatch(updateUserProfile(profileData)).unwrap();

      // Upload profile picture if changed
      if (profilePicture) {
        const formDataForImage = new FormData();
        formDataForImage.append('profile_picture', profilePicture);
        await dispatch(uploadProfilePicture(formDataForImage)).unwrap();
      }

      // Navigate back to profile
      navigate('/profile');
    } catch (error) {
      console.error('Error updating profile:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      
      // Display specific error messages if available
      if (error && typeof error === 'object') {
        const errorMessages = [];
        for (const [field, message] of Object.entries(error)) {
          if (Array.isArray(message)) {
            if (field === 'email' && message.includes('A user with this email already exists')) {
              // Special handling for email uniqueness error
              setErrors({ email: 'This email address is already in use by another account.' });
            } else {
              errorMessages.push(`${field}: ${message.join(', ')}`);
            }
          } else {
            errorMessages.push(`${field}: ${message}`);
          }
        }
        if (errorMessages.length > 0) {
          setErrors({ submit: errorMessages.join('; ') });
        }
      } else {
        setErrors({ submit: 'Failed to update profile. Please try again.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/profile');
  };

  return (
    <div className="min-h-screen bg-light">
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            {/* Header */}
            <div className="d-flex align-items-center mb-4">
              <button
                onClick={() => navigate('/profile')}
                className="btn btn-outline-secondary me-3"
              >
                <i className="bi bi-arrow-left"></i>
              </button>
              <div>
                <h1 className="h3 mb-0">Edit Profile</h1>
                <p className="text-muted mb-0">Update your personal information and preferences</p>
              </div>
            </div>

            <div className="card shadow-sm">
              <div className="card-body p-4">
                <form onSubmit={handleSubmit}>
                  {/* Profile Picture Section */}
                  <div className="row mb-4">
                    <div className="col-md-3">
                      <label className="form-label fw-semibold">Profile Picture</label>
                      <div className="text-center">
                        <div className="position-relative d-inline-block">
                          <div 
                            className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                            style={{ width: '120px', height: '120px', fontSize: '48px' }}
                          >
                            {previewImage ? (
                              <img
                                src={previewImage}
                                alt="Profile"
                                className="rounded-circle"
                                style={{ width: '120px', height: '120px', objectFit: 'cover' }}
                              />
                            ) : (
                              user?.first_name?.[0] || user?.username?.[0] || 'U'
                            )}
                          </div>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary position-absolute bottom-0 end-0 rounded-circle"
                            style={{ width: '32px', height: '32px' }}
                            onClick={() => document.getElementById('profilePicture').click()}
                          >
                            <i className="bi bi-camera"></i>
                          </button>
                        </div>
                        <input
                          type="file"
                          id="profilePicture"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="d-none"
                        />
                        <div className="mt-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={handleImageChange}
                          >
                            <i className="bi bi-upload me-1"></i>
                            Upload
                          </button>
                          {previewImage && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger ms-2"
                              onClick={handleRemoveImage}
                            >
                              <i className="bi bi-trash me-1"></i>
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-md-9">
                      <div className="alert alert-info">
                        <i className="bi bi-info-circle me-2"></i>
                        <strong>Profile Picture Tips:</strong>
                        <ul className="mb-0 mt-2">
                          <li>Use a clear, professional photo</li>
                          <li>Recommended size: 400x400 pixels</li>
                          <li>Supported formats: JPG, PNG, GIF</li>
                          <li>Maximum file size: 5MB</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Basic Information */}
                  <div className="row mb-4">
                    <div className="col-12">
                      <h5 className="fw-semibold mb-3">Basic Information</h5>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="first_name" className="form-label">First Name *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.first_name ? 'is-invalid' : ''}`}
                        id="first_name"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleInputChange}
                        placeholder="Enter your first name"
                      />
                      {errors.first_name && (
                        <div className="invalid-feedback">{errors.first_name}</div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="last_name" className="form-label">Last Name</label>
                      <input
                        type="text"
                        className="form-control"
                        id="last_name"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleInputChange}
                        placeholder="Enter your last name"
                      />
                    </div>
                    <div className="col-12 mb-3">
                      <label htmlFor="email" className="form-label">Email Address *</label>
                      <input
                        type="email"
                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Enter your email address"
                      />
                      {errors.email && (
                        <div className="invalid-feedback">{errors.email}</div>
                      )}
                    </div>
                    <div className="col-12 mb-3">
                      <label htmlFor="bio" className="form-label">Bio</label>
                      <textarea
                        className="form-control"
                        id="bio"
                        name="bio"
                        rows="4"
                        value={formData.bio}
                        onChange={handleInputChange}
                        placeholder="Tell us about yourself..."
                        maxLength="500"
                      />
                      <div className="form-text">
                        {formData.bio.length}/500 characters
                      </div>
                    </div>
                  </div>

                  {/* Academic/Professional Information */}
                  <div className="row mb-4">
                    <div className="col-12">
                      <h5 className="fw-semibold mb-3">Academic & Professional Information</h5>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="location" className="form-label">Location</label>
                      <input
                        type="text"
                        className="form-control"
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="City, Country"
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="role" className="form-label">Role</label>
                      <select
                        className="form-select"
                        id="role"
                        name="role"
                        value={formData.role}
                        onChange={handleInputChange}
                      >
                        <option value="">Select your role</option>
                        <option value="student">Student</option>
                        <option value="alumni">Alumni</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="graduation_year" className="form-label">Graduation Year</label>
                      <input
                        type="number"
                        className={`form-control ${errors.graduation_year ? 'is-invalid' : ''}`}
                        id="graduation_year"
                        name="graduation_year"
                        value={formData.graduation_year}
                        onChange={handleInputChange}
                        placeholder="2024"
                        min="1900"
                        max="2100"
                      />
                      {errors.graduation_year && (
                        <div className="invalid-feedback">{errors.graduation_year}</div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="faculty" className="form-label">Faculty/Department</label>
                      <input
                        type="text"
                        className="form-control"
                        id="faculty"
                        name="faculty"
                        value={formData.faculty}
                        onChange={handleInputChange}
                        placeholder="Computer Science, Engineering, etc."
                      />
                    </div>
                    <div className="col-12 mb-3">
                      <label htmlFor="industry" className="form-label">Industry/Field of Work</label>
                      <input
                        type="text"
                        className="form-control"
                        id="industry"
                        name="industry"
                        value={formData.industry}
                        onChange={handleInputChange}
                        placeholder="Technology, Healthcare, Finance, etc."
                      />
                    </div>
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
                          Saving...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-lg me-2"></i>
                          Save Changes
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

export default EditProfile;
