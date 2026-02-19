import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../features/auth/authSlice';

const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);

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
    try {
      await dispatch(loginUser(formData)).unwrap();
      navigate('/');
    } catch (error) {
      // Error is handled by Redux
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-4">
            <div className="card border-0 shadow">
              <div className="card-body p-5">
                <div className="text-center mb-4">
                  <div className="bg-primary rounded-3 d-flex align-items-center justify-content-center mx-auto mb-3" 
                       style={{ width: '48px', height: '48px' }}>
                    <span className="text-white fw-bold fs-4">T</span>
                  </div>
                  <h2 className="h3 fw-bold text-theme-primary mb-2">
                    Sign in to your account
                  </h2>
                  <p className="text-muted small">
                    Or{' '}
                    <Link
                      to="/register"
                      className="text-primary text-decoration-none fw-medium"
                    >
                      create a new account
                    </Link>
                  </p>
                </div>

                <form onSubmit={handleSubmit}>
                  {error && (
                    <div className="alert alert-danger" role="alert">
                      {typeof error === 'string' ? error : 'Login failed. Please try again.'}
                    </div>
                  )}

                  <div className="mb-3">
                    <label htmlFor="username" className="form-label fw-medium">
                      Username or Email
                    </label>
                    <input
                      id="username"
                      name="username"
                      type="text"
                      required
                      className="form-control"
                      placeholder="Enter your username or email"
                      value={formData.username}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="password" className="form-label fw-medium">
                      Password
                    </label>
                    <div className="position-relative">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        className="form-control pe-5"
                        placeholder="Enter your password"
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
                  </div>

                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <div className="form-check">
                      <input
                        id="remember-me"
                        name="remember-me"
                        type="checkbox"
                        className="form-check-input"
                      />
                      <label htmlFor="remember-me" className="form-check-label small">
                        Remember me
                      </label>
                    </div>

                    <div>
                      <Link to="/forgot-password" className="small text-primary text-decoration-none">
                        Forgot your password?
                      </Link>
                    </div>
                  </div>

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
                        Signing in...
                      </div>
                    ) : (
                      'Sign in'
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;