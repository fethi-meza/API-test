const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Admin dashboard routes
router.get('/', authMiddleware, adminMiddleware, dashboardController.getDashboard);
router.get('/analytics', authMiddleware, adminMiddleware, dashboardController.getAnalytics);

module.exports = router;