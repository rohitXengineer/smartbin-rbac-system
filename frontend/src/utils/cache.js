// Simple in-memory cache for API results
const cache = new Map();

// Cache configuration
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Generate cache key from request
const generateCacheKey = (endpoint, params = {}) => {
  return `${endpoint}:${JSON.stringify(params)}`;
};

// Get cached data
export const getCachedData = (key) => {
  const cached = cache.get(key);
  if (!cached) return null;

  // Check if expired
  if (Date.now() - cached.timestamp > CACHE_DURATION) {
    cache.delete(key);
    return null;
  }

  return cached.data;
};

// Set cached data
export const setCachedData = (key, data) => {
  cache.set(key, {
    data,
    timestamp: Date.now()
  });
};

// Clear all cache
export const clearCache = () => {
  cache.clear();
};

// Clear specific endpoint cache
export const clearEndpointCache = (endpoint) => {
  for (const key of cache.keys()) {
    if (key.startsWith(endpoint)) {
      cache.delete(key);
    }
  }
};

// Cache wrapper function
export const withCache = async (key, fetcher) => {
  // Try to get from cache first
  const cached = getCachedData(key);
  if (cached) {
    return cached;
  }

  // Fetch fresh data
  const data = await fetcher();
  
  // Store in cache
  setCachedData(key, data);
  
  return data;
};
