import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearError } from '../features/auth/authSlice';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    role: 'student',
    graduation_year: '',
    faculty: '',
    industry: '',
    location: '',
    bio: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error when user starts typing
    if (error) {
      dispatch(clearError());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (formData.password !== formData.password_confirm) {
      dispatch(clearError());
      return;
    }

    // Prepare data for submission
    const submitData = {
      ...formData,
      // Convert graduation_year to integer if provided
      graduation_year: formData.graduation_year ? parseInt(formData.graduation_year) : null,
    };

    console.log('Registration data being sent:', submitData);

    try {
      await dispatch(registerUser(submitData)).unwrap();
      navigate('/');
    } catch (error) {
      console.error('Registration failed:', error);
      console.error('Error details:', error);
      
      // Display specific validation errors
      if (error.password) {
        console.error('Password validation errors:', error.password);
      }
      if (error.email) {
        console.error('Email validation errors:', error.email);
      }
      if (error.username) {
        console.error('Username validation errors:', error.username);
      }
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div className="card border-0 shadow">
              <div className="card-body p-5">
                <div className="text-center mb-4">
                  <div className="bg-primary rounded-3 d-flex align-items-center justify-content-center mx-auto mb-3" 
                       style={{ width: '48px', height: '48px' }}>
                    <span className="text-white fw-bold fs-4">T</span>
                  </div>
                  <h2 className="h3 fw-bold text-theme-primary mb-2">
                    Create your account
                  </h2>
                  <p className="text-muted small">
                    Or{' '}
                    <Link
                      to="/login"
                      className="text-primary text-decoration-none fw-medium"
                    >
                      sign in to your existing account
                    </Link>
                  </p>
                </div>

                <form onSubmit={handleSubmit}>
                  {error && (
                    <div className="alert alert-danger" role="alert">
                      {typeof error === 'string' ? error : 
                       typeof error === 'object' && error.detail ? error.detail :
                       typeof error === 'object' && error.password ? (
                         <div>
                           <strong>Password Issues:</strong>
                           <ul className="mb-0 mt-2">
                             {error.password.map((msg, index) => (
                               <li key={index}>{msg}</li>
                             ))}
                           </ul>
                         </div>
                       ) :
                       typeof error === 'object' && error.email ? (
                         <div>
                           <strong>Email Issues:</strong>
                           <ul className="mb-0 mt-2">
                             {error.email.map((msg, index) => (
                               <li key={index}>{msg}</li>
                             ))}
                           </ul>
                         </div>
                       ) :
                       typeof error === 'object' && error.username ? (
                         <div>
                           <strong>Username Issues:</strong>
                           <ul className="mb-0 mt-2">
                             {error.username.map((msg, index) => (
                               <li key={index}>{msg}</li>
                             ))}
                           </ul>
                         </div>
                       ) :
                       'Registration failed. Please check your information and try again.'}
                    </div>
                  )}

                  <div className="row g-3">
                    {/* Username */}
                    <div className="col-12">
                      <label htmlFor="username" className="form-label fw-medium">
                        Username *
                      </label>
                      <input
                        id="username"
                        name="username"
                        type="text"
                        required
                        className="form-control"
                        placeholder="Choose a username"
                        value={formData.username}
                        onChange={handleChange}
                      />
                    </div>

                    {/* Email */}
                    <div className="col-12">
                      <label htmlFor="email" className="form-label fw-medium">
                        Email Address *
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        className="form-control"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </div>

                    {/* Name Fields */}
                    <div className="col-md-6">
                      <label htmlFor="first_name" className="form-label fw-medium">
                        First Name *
                      </label>
                      <input
                        id="first_name"
                        name="first_name"
                        type="text"
                        required
                        className="form-control"
                        placeholder="First name"
                        value={formData.first_name}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="last_name" className="form-label fw-medium">
                        Last Name *
                      </label>
                      <input
                        id="last_name"
                        name="last_name"
                        type="text"
                        required
                        className="form-control"
                        placeholder="Last name"
                        value={formData.last_name}
                        onChange={handleChange}
                      />
                    </div>

                    {/* Password Fields */}
                    <div className="col-12">
                      <label htmlFor="password" className="form-label fw-medium">
                        Password *
                      </label>
                      <div className="position-relative">
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          className="form-control pe-5"
                          placeholder="Create a password"
                          value={formData.password}
                          onChange={handleChange}
                        />
                        <button
                          type="button"
                          className="btn btn-link position-absolute top-50 end-0 translate-middle-y pe-3 text-muted"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <i className="bi bi-eye-slash"></i>
                          ) : (
                            <i className="bi bi-eye"></i>
                          )}
                        </button>
                      </div>
                      <div className="form-text">
                        Password must be at least 8 characters long and not too common.
                      </div>
                    </div>

                    <div className="col-12">
                      <label htmlFor="password_confirm" className="form-label fw-medium">
                        Confirm Password *
                      </label>
                      <div className="position-relative">
                        <input
                          id="password_confirm"
                          name="password_confirm"
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          className="form-control pe-5"
                          placeholder="Confirm your password"
                          value={formData.password_confirm}
                          onChange={handleChange}
                        />
                        <button
                          type="button"
                          className="btn btn-link position-absolute top-50 end-0 translate-middle-y pe-3 text-muted"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? (
                            <i className="bi bi-eye-slash"></i>
                          ) : (
                            <i className="bi bi-eye"></i>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Role */}
                    <div className="col-12">
                      <label htmlFor="role" className="form-label fw-medium">
                        Role *
                      </label>
                      <select
                        id="role"
                        name="role"
                        required
                        className="form-select"
                        value={formData.role}
                        onChange={handleChange}
                      >
                        <option value="student">Student</option>
                        <option value="alumni">Alumni</option>
                      </select>
                    </div>

                    {/* Graduation Year */}
                    <div className="col-md-6">
                      <label htmlFor="graduation_year" className="form-label fw-medium">
                        Graduation Year
                      </label>
                      <input
                        id="graduation_year"
                        name="graduation_year"
                        type="number"
                        min="2000"
                        max="2030"
                        className="form-control"
                        placeholder="e.g., 2025"
                        value={formData.graduation_year}
                        onChange={handleChange}
                      />
                    </div>

                    {/* Faculty */}
                    <div className="col-md-6">
                      <label htmlFor="faculty" className="form-label fw-medium">
                        Faculty/Department
                      </label>
                      <input
                        id="faculty"
                        name="faculty"
                        type="text"
                        className="form-control"
                        placeholder="e.g., Computer Science"
                        value={formData.faculty}
                        onChange={handleChange}
                      />
                    </div>

                    {/* Industry */}
                    <div className="col-md-6">
                      <label htmlFor="industry" className="form-label fw-medium">
                        Industry/Field
                      </label>
                      <input
                        id="industry"
                        name="industry"
                        type="text"
                        className="form-control"
                        placeholder="e.g., Technology"
                        value={formData.industry}
                        onChange={handleChange}
                      />
                    </div>

                    {/* Location */}
                    <div className="col-md-6">
                      <label htmlFor="location" className="form-label fw-medium">
                        Location
                      </label>
                      <input
                        id="location"
                        name="location"
                        type="text"
                        className="form-control"
                        placeholder="e.g., Nairobi, Kenya"
                        value={formData.location}
                        onChange={handleChange}
                      />
                    </div>

                    {/* Bio */}
                    <div className="col-12">
                      <label htmlFor="bio" className="form-label fw-medium">
                        Bio
                      </label>
                      <textarea
                        id="bio"
                        name="bio"
                        rows={3}
                        className="form-control"
                        placeholder="Tell us about yourself..."
                        value={formData.bio}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="btn btn-primary w-100"
                    >
                      {isLoading ? (
                        <div className="d-flex align-items-center justify-content-center">
                          <div className="spinner-border spinner-border-sm me-2" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </div>
                          Creating account...
                        </div>
                      ) : (
                        'Create account'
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

export default Register;