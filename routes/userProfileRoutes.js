const express = require('express');
const router = express.Router();
const userProfileController = require('../controllers/userProfileController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateProfileUpdate, validatePasswordChange, validateReview } = require('../middleware/validation');
const { rateLimiters } = require('../middleware/rateLimit');

// User profile management
router.put('/profile', authMiddleware, validateProfileUpdate, userProfileController.updateProfile);
router.patch('/password', authMiddleware, rateLimiters.auth, validatePasswordChange, userProfileController.changePassword);

// User favorites/wishlist
router.get('/favorites', authMiddleware, userProfileController.getFavorites);
router.post('/favorites/:productId', authMiddleware, userProfileController.addToFavorites);
router.delete('/favorites/:productId', authMiddleware, userProfileController.removeFromFavorites);

// User reviews
router.get('/reviews', authMiddleware, userProfileController.getUserReviews);
router.post('/reviews/:productId', authMiddleware, rateLimiters.create, validateReview, userProfileController.addReview);
router.get('/reviews/:productId', userProfileController.getProductReviews); // Public endpoint

module.exports = router;