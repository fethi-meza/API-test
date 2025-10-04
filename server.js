// Load environment variables
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const app = express();
const { rateLimiters } = require('./utils/rateLimit');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const userProfileRoutes = require('./routes/userProfileRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const locationRoutes = require('./routes/locationRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

// Trust proxy for accurate IP addresses (if behind proxy/load balancer)
app.set('trust proxy', 1);

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Basic middleware
app.use(express.json({ limit: '10mb' }));

// Apply general rate limiting to all routes
app.use(rateLimiters.general);

// API routes with specific rate limiting
app.use('/api/auth', rateLimiters.auth, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/me', userProfileRoutes); // User profile endpoints
app.use('/api/products', rateLimiters.search, productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API info endpoint
app.get('/api', (req, res) => {
  res.json({
    name: process.env.APP_NAME || 'API Test Server',
    version: process.env.APP_VERSION || '1.0.0',
    description: 'REST API with authentication and product management',
    environment: process.env.NODE_ENV || 'development',
    endpoints: {
      auth: '/api/auth (signup, login, me)',
      userProfile: '/api/me (profile, favorites, reviews)',
      products: '/api/products (CRUD with search/filter)',
      categories: '/api/categories',
      locations: '/api/locations',
      dashboard: '/api/dashboard (admin only)',
      users: '/api/users (admin only)'
    },
    documentation: 'See README.md for detailed API documentation'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ error: err.message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
