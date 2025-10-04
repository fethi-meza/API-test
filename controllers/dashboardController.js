const { readDB } = require('../utils/db');

exports.getDashboard = (req, res) => {
  try {
    const users = readDB('users');
    const products = readDB('products');
    const categories = readDB('categories');
    const locations = readDB('locations');

    // Calculate statistics
    const stats = {
      totalUsers: users.length,
      totalProducts: products.length,
      totalCategories: categories.length,
      totalLocations: locations.length,
      adminUsers: users.filter(u => u.role === 'admin').length,
      regularUsers: users.filter(u => u.role === 'user').length,
      totalProductValue: products.reduce((sum, p) => sum + (p.price * (p.stock || 1)), 0),
      lowStockProducts: products.filter(p => (p.stock || 0) < 10).length
    };

    // Recent activity (last 10 users and products)
    const recentUsers = users
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5)
      .map(({ password, ...user }) => user);

    const recentProducts = products
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5);

    // Products by category
    const productsByCategory = categories.map(cat => ({
      category: cat.name,
      count: products.filter(p => p.category === cat.name).length
    }));

    res.json({
      stats,
      recentUsers,
      recentProducts,
      productsByCategory,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getAnalytics = (req, res) => {
  try {
    const products = readDB('products');
    const users = readDB('users');

    // Price analytics
    const prices = products.map(p => p.price);
    const priceAnalytics = {
      min: Math.min(...prices),
      max: Math.max(...prices),
      average: prices.reduce((sum, price) => sum + price, 0) / prices.length,
      median: getMedian(prices.sort((a, b) => a - b))
    };

    // User registration trends (by month if we had dates)
    const usersByRole = users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {});

    // Category distribution
    const categoryStats = products.reduce((acc, product) => {
      acc[product.category] = (acc[product.category] || 0) + 1;
      return acc;
    }, {});

    res.json({
      priceAnalytics,
      usersByRole,
      categoryStats,
      totalRevenue: products.reduce((sum, p) => sum + (p.price * (p.stock || 1)), 0)
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

function getMedian(sortedArray) {
  const mid = Math.floor(sortedArray.length / 2);
  return sortedArray.length % 2 !== 0 
    ? sortedArray[mid] 
    : (sortedArray[mid - 1] + sortedArray[mid]) / 2;
}