const { readDB, writeDB } = require('../utils/db');
const { addTimestamps, generateId } = require('../utils/helpers');

// User can update their own profile
exports.updateProfile = (req, res) => {
  try {
    const users = readDB('users');
    const userIndex = users.findIndex(u => u.id === req.user.sub);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Only allow updating certain fields
    const allowedFields = ['name', 'email'];
    const updates = {};
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field].toString().trim();
      }
    });
    
    // Check if email is being changed and if it's unique
    if (updates.email && users.find(u => u.email === updates.email && u.id !== req.user.sub)) {
      return res.status(400).json({ error: 'Email already in use' });
    }
    
    users[userIndex] = addTimestamps({ ...users[userIndex], ...updates }, true);
    writeDB('users', users);
    
    const { password, ...safeUser } = users[userIndex];
    res.json({ message: 'Profile updated successfully', user: safeUser });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// User can change their password
exports.changePassword = (req, res) => {
  try {
    const users = readDB('users');
    const userIndex = users.findIndex(u => u.id === req.user.sub);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }
    
    if (users[userIndex].password !== currentPassword) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long' });
    }
    
    users[userIndex].password = newPassword;
    users[userIndex] = addTimestamps(users[userIndex], true);
    writeDB('users', users);
    
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// User favorites/wishlist
exports.addToFavorites = (req, res) => {
  try {
    const users = readDB('users');
    const userIndex = users.findIndex(u => u.id === req.user.sub);
    const products = readDB('products');
    const productId = Number(req.params.productId);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    if (!products.find(p => p.id === productId)) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    if (!users[userIndex].favorites) {
      users[userIndex].favorites = [];
    }
    
    if (users[userIndex].favorites.includes(productId)) {
      return res.status(400).json({ error: 'Product already in favorites' });
    }
    
    users[userIndex].favorites.push(productId);
    users[userIndex] = addTimestamps(users[userIndex], true);
    writeDB('users', users);
    
    res.json({ message: 'Product added to favorites', favorites: users[userIndex].favorites });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.removeFromFavorites = (req, res) => {
  try {
    const users = readDB('users');
    const userIndex = users.findIndex(u => u.id === req.user.sub);
    const productId = Number(req.params.productId);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    if (!users[userIndex].favorites) {
      users[userIndex].favorites = [];
    }
    
    users[userIndex].favorites = users[userIndex].favorites.filter(id => id !== productId);
    users[userIndex] = addTimestamps(users[userIndex], true);
    writeDB('users', users);
    
    res.json({ message: 'Product removed from favorites', favorites: users[userIndex].favorites });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getFavorites = (req, res) => {
  try {
    const users = readDB('users');
    const products = readDB('products');
    const user = users.find(u => u.id === req.user.sub);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const favoriteIds = user.favorites || [];
    const favoriteProducts = products.filter(p => favoriteIds.includes(p.id));
    
    res.json({ 
      favorites: favoriteProducts,
      total: favoriteProducts.length 
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Product reviews
exports.addReview = (req, res) => {
  try {
    const reviews = readDB('reviews');
    const products = readDB('products');
    const productId = Number(req.params.productId);
    const { rating, comment } = req.body;
    
    if (!products.find(p => p.id === productId)) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }
    
    // Check if user already reviewed this product
    if (reviews.find(r => r.productId === productId && r.userId === req.user.sub)) {
      return res.status(400).json({ error: 'You have already reviewed this product' });
    }
    
    const review = addTimestamps({
      id: generateId(reviews),
      productId,
      userId: req.user.sub,
      userEmail: req.user.email,
      rating: Number(rating),
      comment: comment?.trim() || ''
    });
    
    reviews.push(review);
    writeDB('reviews', reviews);
    
    res.status(201).json({ message: 'Review added successfully', review });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getProductReviews = (req, res) => {
  try {
    const reviews = readDB('reviews');
    const productId = Number(req.params.productId);
    const productReviews = reviews.filter(r => r.productId === productId);
    
    // Calculate average rating
    const averageRating = productReviews.length > 0 
      ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length 
      : 0;
    
    res.json({
      reviews: productReviews,
      totalReviews: productReviews.length,
      averageRating: Math.round(averageRating * 10) / 10 // Round to 1 decimal
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getUserReviews = (req, res) => {
  try {
    const reviews = readDB('reviews');
    const products = readDB('products');
    const userReviews = reviews.filter(r => r.userId === req.user.sub);
    
    // Add product names to reviews
    const reviewsWithProducts = userReviews.map(review => {
      const product = products.find(p => p.id === review.productId);
      return {
        ...review,
        productName: product ? product.name : 'Unknown Product'
      };
    });
    
    res.json({
      reviews: reviewsWithProducts,
      total: reviewsWithProducts.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};