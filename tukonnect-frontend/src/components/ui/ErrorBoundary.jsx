import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error to console and potentially to error reporting service
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light px-4">
          <div className="card border-0 shadow" style={{ maxWidth: '400px', width: '100%' }}>
            <div className="card-body p-5 text-center">
              <div className="bg-danger bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center mx-auto mb-4" 
                   style={{ width: '64px', height: '64px' }}>
                <i className="bi bi-exclamation-triangle-fill text-danger fs-2"></i>
              </div>
              
              <h2 className="h4 fw-semibold text-dark mb-3">
                Oops! Something went wrong
              </h2>
              
              <p className="text-muted mb-4">
                We're sorry, but something unexpected happened. Please try refreshing the page or contact support if the problem persists.
              </p>
              
              <div className="d-grid gap-2">
                <button
                  onClick={this.handleRetry}
                  className="btn btn-primary"
                >
                  Try Again
                </button>
                
                <button
                  onClick={() => window.location.reload()}
                  className="btn btn-outline-secondary"
                >
                  Refresh Page
                </button>
              </div>
              
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mt-4 text-start">
                  <summary className="cursor-pointer small text-muted">
                    Error Details (Development)
                  </summary>
                  <div className="mt-2 p-3 bg-light rounded small font-monospace text-dark overflow-auto" 
                       style={{ maxHeight: '200px' }}>
                    <div className="mb-2">
                      <strong>Error:</strong> {this.state.error.toString()}
                    </div>
                    {this.state.errorInfo && (
                      <div>
                        <strong>Component Stack:</strong>
                        <pre className="whitespace-pre-wrap small">
                          {this.state.errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                  </div>
                </details>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;