const { readDB, writeDB } = require('../utils/db');
const { generateId, paginate, searchProducts, filterByPriceRange, sortProducts, addTimestamps } = require('../utils/helpers');

exports.getAllProducts = (req, res) => {
  try {
    let products = readDB('products');
    
    // Search functionality
    const { search, category, price_min, price_max, sort_by, order, page, limit } = req.query;
    
    if (search) {
      products = searchProducts(products, search);
    }
    
    if (category) {
      products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    
    if (price_min || price_max) {
      products = filterByPriceRange(products, price_min, price_max);
    }
    
    if (sort_by) {
      products = sortProducts(products, sort_by, order);
    }
    
    // Pagination
    if (page) {
      const paginatedResult = paginate(products, parseInt(page), parseInt(limit) || 10);
      return res.json(paginatedResult);
    }
    
    res.json({ data: products, total: products.length });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getProduct = (req, res) => {
  try {
    const products = readDB('products');
    const product = products.find(p => p.id === Number(req.params.id));
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.createProduct = (req, res) => {
  try {
    const products = readDB('products');
    const { name, price, category, location, description, stock } = req.body;
    
    const product = addTimestamps({
      id: generateId(products),
      name: name.trim(),
      price: Number(price),
      category: category.trim(),
      location: location.trim(),
      description: description?.trim() || '',
      stock: Number(stock) || 0,
      createdBy: req.user.sub
    });
    
    products.push(product);
    writeDB('products', products);
    
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.updateProduct = (req, res) => {
  try {
    const products = readDB('products');
    const productIndex = products.findIndex(p => p.id === Number(req.params.id));
    
    if (productIndex === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const allowedFields = ['name', 'price', 'category', 'location', 'description', 'stock'];
    const updates = {};
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'price' || field === 'stock') {
          updates[field] = Number(req.body[field]);
        } else {
          updates[field] = req.body[field].toString().trim();
        }
      }
    });
    
    products[productIndex] = addTimestamps({ ...products[productIndex], ...updates }, true);
    writeDB('products', products);
    
    res.json(products[productIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.deleteProduct = (req, res) => {
  try {
    let products = readDB('products');
    const initialLength = products.length;
    products = products.filter(p => p.id !== Number(req.params.id));
    
    if (products.length === initialLength) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    writeDB('products', products);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getProductsByCategory = (req, res) => {
  try {
    const products = readDB('products');
    const categoryProducts = products.filter(p => 
      p.category.toLowerCase() === req.params.category.toLowerCase()
    );
    
    res.json({ 
      category: req.params.category,
      data: categoryProducts,
      total: categoryProducts.length 
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.updateStock = (req, res) => {
  try {
    const products = readDB('products');
    const productIndex = products.findIndex(p => p.id === Number(req.params.id));
    
    if (productIndex === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const { stock } = req.body;
    if (typeof stock !== 'number' || stock < 0) {
      return res.status(400).json({ error: 'Stock must be a non-negative number' });
    }
    
    products[productIndex].stock = stock;
    products[productIndex] = addTimestamps(products[productIndex], true);
    writeDB('products', products);
    
    res.json(products[productIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
