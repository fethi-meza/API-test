const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const { validateProduct } = require('../utils/validation');

// Public routes
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProduct);
router.get('/category/:category', productController.getProductsByCategory);

// Admin only routes
router.post('/', authMiddleware, adminMiddleware, validateProduct, productController.createProduct);
router.put('/:id', authMiddleware, adminMiddleware, validateProduct, productController.updateProduct);
router.delete('/:id', authMiddleware, adminMiddleware, productController.deleteProduct);
router.patch('/:id/stock', authMiddleware, adminMiddleware, productController.updateStock);

module.exports = router;
