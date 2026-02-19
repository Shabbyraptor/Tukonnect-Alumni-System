import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';

const ThemeToggle = ({ size = 'md', showLabel = false, className = '' }) => {
  const { theme, toggleTheme, isDark } = useTheme();

  const sizeClasses = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg'
  };

  return (
    <div className={`d-flex align-items-center ${className}`}>
      <button
        onClick={toggleTheme}
        className={`theme-toggle ${sizeClasses[size]}`}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      >
        {isDark ? (
          <i className="bi bi-sun-fill"></i>
        ) : (
          <i className="bi bi-moon-fill"></i>
        )}
      </button>
      
      {showLabel && (
        <span className="ms-2 small text-theme-secondary">
          {isDark ? 'Light' : 'Dark'} Mode
        </span>
      )}
    </div>
  );
};

export default ThemeToggle;