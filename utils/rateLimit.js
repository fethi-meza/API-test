// Simple in-memory rate limiting middleware
// For production, use Redis or similar persistent store

const rateLimitStore = new Map();

// Clean up expired entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, data] of rateLimitStore.entries()) {
    if (now > data.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

/**
 * Create rate limit middleware
 * @param {Object} options - Configuration options
 * @param {number} options.windowMs - Time window in milliseconds
 * @param {number} options.max - Maximum number of requests
 * @param {string} options.message - Error message when limit exceeded
 * @param {number} options.statusCode - HTTP status code for rate limit response
 */
function createRateLimit(options = {}) {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    max = 100, // 100 requests per window
    message = 'Too many requests, please try again later',
    statusCode = 429,
    skipSuccessfulRequests = false,
    skipFailedRequests = false
  } = options;

  return (req, res, next) => {
    // Get client identifier (IP address)
    const identifier = req.ip || req.connection.remoteAddress || req.socket.remoteAddress;
    const key = `rateLimit:${identifier}`;
    const now = Date.now();
    
    // Get or create rate limit data for this client
    let rateLimitData = rateLimitStore.get(key);
    
    if (!rateLimitData || now > rateLimitData.resetTime) {
      // Create new or reset expired data
      rateLimitData = {
        count: 0,
        resetTime: now + windowMs,
        firstRequest: now
      };
    }
    
    // Increment counter
    rateLimitData.count++;
    
    // Check if limit exceeded
    if (rateLimitData.count > max) {
      // Store the data even when limit exceeded
      rateLimitStore.set(key, rateLimitData);
      
      // Set rate limit headers
      res.set({
        'X-RateLimit-Limit': max,
        'X-RateLimit-Remaining': 0,
        'X-RateLimit-Reset': Math.ceil(rateLimitData.resetTime / 1000),
        'Retry-After': Math.ceil((rateLimitData.resetTime - now) / 1000)
      });
      
      return res.status(statusCode).json({
        error: message,
        retryAfter: Math.ceil((rateLimitData.resetTime - now) / 1000)
      });
    }
    
    // Store updated data
    rateLimitStore.set(key, rateLimitData);
    
    // Set rate limit headers
    res.set({
      'X-RateLimit-Limit': max,
      'X-RateLimit-Remaining': Math.max(0, max - rateLimitData.count),
      'X-RateLimit-Reset': Math.ceil(rateLimitData.resetTime / 1000)
    });
    
    // Store original end function to track response status
    const originalEnd = res.end;
    res.end = function(...args) {
      const statusCode = res.statusCode;
      
      // Optionally skip counting successful or failed requests
      if ((skipSuccessfulRequests && statusCode < 400) || 
          (skipFailedRequests && statusCode >= 400)) {
        rateLimitData.count--;
        rateLimitStore.set(key, rateLimitData);
      }
      
      originalEnd.apply(this, args);
    };
    
    next();
  };
}

// Predefined rate limiters
const rateLimiters = {
  // General API rate limit
  general: createRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per 15 minutes
    message: 'Too many requests from this IP, please try again later'
  }),
  
  // Strict rate limit for authentication endpoints
  auth: createRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 login attempts per 15 minutes
    message: 'Too many authentication attempts, please try again later'
  }),
  
  // Rate limit for creating resources
  create: createRateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 5, // 5 creates per minute
    message: 'Too many create requests, please slow down'
  }),
  
  // Rate limit for search/read operations
  search: createRateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 30, // 30 searches per minute
    message: 'Too many search requests, please slow down'
  })
};

module.exports = {
  createRateLimit,
  rateLimiters
};