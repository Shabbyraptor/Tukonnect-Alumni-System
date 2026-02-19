import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../api/auth';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await authAPI.requestPasswordReset(email);
      
      if (response.data.token) {
        // In development, show the token
        setToken(response.data.token);
        setShowToken(true);
        setMessage('Password reset token generated successfully!');
      } else {
        setMessage('Password reset instructions sent to your email');
      }
    } catch (error) {
      setError(error.response?.data?.email?.[0] || error.response?.data?.error || 'Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setEmail(e.target.value);
    if (error) setError('');
    if (message) setMessage('');
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="card shadow-lg border-0">
              <div className="card-body p-5">
                <div className="text-center mb-4">
                  <h2 className="h3 mb-3 fw-bold text-theme-primary">Forgot Password?</h2>
                  <p className="text-muted">
                    Enter your email address and we'll send you a password reset token.
                  </p>
                </div>

                {error && (
                  <div className="alert alert-danger" role="alert">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {error}
                  </div>
                )}

                {message && (
                  <div className="alert alert-success" role="alert">
                    <i className="bi bi-check-circle me-2"></i>
                    {message}
                  </div>
                )}

                {showToken && token && (
                  <div className="alert alert-info" role="alert">
                    <h6 className="alert-heading">
                      <i className="bi bi-info-circle me-2"></i>
                      Development Mode
                    </h6>
                    <p className="mb-2">In development mode, the reset token is shown below:</p>
                    <div className="bg-light p-3 rounded border">
                      <code className="text-break">{token}</code>
                    </div>
                    <hr />
                    <p className="mb-0">
                      <Link to={`/reset-password?token=${token}`} className="btn btn-primary btn-sm">
                        <i className="bi bi-arrow-right me-1"></i>
                        Continue to Reset Password
                      </Link>
                    </p>
                  </div>
                )}

                {!showToken && (
                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                      <label htmlFor="email" className="form-label fw-semibold">
                        Email Address
                      </label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="bi bi-envelope"></i>
                        </span>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={email}
                          onChange={handleChange}
                          className="form-control"
                          placeholder="Enter your email address"
                          required
                          autoFocus
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading || !email.trim()}
                      className="btn btn-primary w-100 mb-3"
                    >
                      {isLoading ? (
                        <div className="d-flex align-items-center justify-content-center">
                          <div className="spinner-border spinner-border-sm me-2" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </div>
                          Sending Reset Token...
                        </div>
                      ) : (
                        <>
                          <i className="bi bi-send me-2"></i>
                          Send Reset Token
                        </>
                      )}
                    </button>
                  </form>
                )}

                <div className="text-center">
                  <p className="mb-0">
                    Remember your password?{' '}
                    <Link to="/login" className="text-primary text-decoration-none fw-semibold">
                      Sign in
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
