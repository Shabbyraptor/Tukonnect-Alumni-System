import React from 'react';

const LoadingSkeleton = ({ 
  type = 'text', 
  lines = 1, 
  className = '',
  width = 'w-full',
  height = 'h-4'
}) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'text':
        return (
          <div className={`animate-pulse ${className}`}>
            {Array.from({ length: lines }).map((_, index) => (
              <div
                key={index}
                className={`bg-gray-300 dark:bg-gray-700 rounded ${width} ${height} mb-2 ${
                  index === lines - 1 ? 'w-3/4' : ''
                }`}
              />
            ))}
          </div>
        );
      
      case 'card':
        return (
          <div className={`animate-pulse bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 ${className}`}>
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-gray-300 dark:bg-gray-700 rounded-full" />
              <div className="flex-1">
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/2" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full" />
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-5/6" />
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-4/6" />
            </div>
          </div>
        );
      
      case 'list':
        return (
          <div className={`animate-pulse space-y-4 ${className}`}>
            {Array.from({ length: lines }).map((_, index) => (
              <div key={index} className="flex items-center space-x-4 p-4">
                <div className="w-10 h-10 bg-gray-300 dark:bg-gray-700 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        );
      
      case 'table':
        return (
          <div className={`animate-pulse ${className}`}>
            <div className="space-y-3">
              {Array.from({ length: lines }).map((_, index) => (
                <div key={index} className="flex space-x-4">
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/4" />
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/3" />
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/6" />
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/4" />
                </div>
              ))}
            </div>
          </div>
        );
      
      case 'avatar':
        return (
          <div className={`animate-pulse ${className}`}>
            <div className={`w-12 h-12 bg-gray-300 dark:bg-gray-700 rounded-full`} />
          </div>
        );
      
      case 'button':
        return (
          <div className={`animate-pulse ${className}`}>
            <div className={`h-10 bg-gray-300 dark:bg-gray-700 rounded-lg w-24`} />
          </div>
        );
      
      default:
        return (
          <div className={`animate-pulse bg-gray-300 dark:bg-gray-700 rounded ${width} ${height} ${className}`} />
        );
    }
  };

  return renderSkeleton();
};

export default LoadingSkeleton;
