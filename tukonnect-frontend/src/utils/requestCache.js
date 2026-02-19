// Simple request cache to prevent duplicate API calls
class RequestCache {
  constructor() {
    this.cache = new Map();
    this.pendingRequests = new Map();
  }

  async get(key, requestFn) {
    // If we already have the data, return it
    if (this.cache.has(key)) {
      return this.cache.get(key);
    }

    // If there's already a pending request for this key, wait for it
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key);
    }

    // Create a new request
    const request = requestFn()
      .then(data => {
        // Cache the result
        this.cache.set(key, data);
        // Remove from pending requests
        this.pendingRequests.delete(key);
        return data;
      })
      .catch(error => {
        // Remove from pending requests on error
        this.pendingRequests.delete(key);
        // Don't cache network errors - allow retry
        if (error.code === 'ERR_NETWORK' || error.code === 'ERR_CONNECTION_REFUSED') {
          console.warn(`Network error for ${key}, will retry on next request`);
        }
        throw error;
      });

    // Store the pending request
    this.pendingRequests.set(key, request);

    return request;
  }

  clear() {
    this.cache.clear();
    this.pendingRequests.clear();
  }

  delete(key) {
    this.cache.delete(key);
    this.pendingRequests.delete(key);
  }

  // Clear cache entries that match a pattern
  clearPattern(pattern) {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
    for (const key of this.pendingRequests.keys()) {
      if (key.includes(pattern)) {
        this.pendingRequests.delete(key);
      }
    }
  }
}

// Create a global instance
const requestCache = new RequestCache();

export default requestCache;
