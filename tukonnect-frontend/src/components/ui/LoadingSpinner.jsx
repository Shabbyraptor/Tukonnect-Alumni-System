import React from 'react';

const LoadingSpinner = ({ 
  size = 'md', 
  color = 'primary', 
  className = '',
  text = null 
}) => {
  const sizeClasses = {
    xs: 'spinner-border-sm',
    sm: 'spinner-border-sm',
    md: '',
    lg: 'spinner-border-lg',
    xl: 'spinner-border-lg',
  };

  const colorClasses = {
    primary: 'text-primary',
    white: 'text-white',
    gray: 'text-secondary',
    green: 'text-success',
    red: 'text-danger',
    blue: 'text-info',
  };

  return (
    <div className={`d-flex align-items-center justify-content-center ${className}`}>
      <div className="d-flex flex-column align-items-center gap-2">
        <div
          className={`spinner-border ${sizeClasses[size]} ${colorClasses[color]}`}
          role="status"
        >
          <span className="visually-hidden">Loading...</span>
        </div>
        {text && (
          <p className="small text-muted mb-0">
            {text}
          </p>
        )}
      </div>
    </div>
  );
};

export default LoadingSpinner;