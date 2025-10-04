// Utility functions for the API

/**
 * Generate unique ID based on existing array
 */
exports.generateId = (array) => {
  if (array.length === 0) return 1;
  return Math.max(...array.map(item => item.id)) + 1;
};

/**
 * Paginate results
 */
exports.paginate = (array, page = 1, limit = 10) => {
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  
  const result = {
    data: array.slice(startIndex, endIndex),
    pagination: {
      current: page,
      pages: Math.ceil(array.length / limit),
      total: array.length,
      limit: limit
    }
  };

  if (endIndex < array.length) {
    result.pagination.next = page + 1;
  }

  if (startIndex > 0) {
    result.pagination.prev = page - 1;
  }

  return result;
};

/**
 * Search function for products
 */
exports.searchProducts = (products, query) => {
  if (!query) return products;
  
  const searchTerm = query.toLowerCase();
  return products.filter(product => 
    product.name.toLowerCase().includes(searchTerm) ||
    product.category.toLowerCase().includes(searchTerm) ||
    product.location.toLowerCase().includes(searchTerm)
  );
};

/**
 * Filter products by price range
 */
exports.filterByPriceRange = (products, minPrice, maxPrice) => {
  return products.filter(product => {
    const price = Number(product.price);
    if (minPrice && price < Number(minPrice)) return false;
    if (maxPrice && price > Number(maxPrice)) return false;
    return true;
  });
};

/**
 * Sort products
 */
exports.sortProducts = (products, sortBy = 'name', order = 'asc') => {
  return products.sort((a, b) => {
    let aVal = a[sortBy];
    let bVal = b[sortBy];
    
    // Handle numeric sorting for price
    if (sortBy === 'price') {
      aVal = Number(aVal);
      bVal = Number(bVal);
    }
    
    if (order === 'desc') {
      return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
    }
    return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
  });
};

/**
 * Remove sensitive data from user object
 */
exports.sanitizeUser = (user) => {
  const { password, ...sanitized } = user;
  return sanitized;
};

/**
 * Add timestamps to object
 */
exports.addTimestamps = (obj, isUpdate = false) => {
  const timestamp = new Date().toISOString();
  
  if (isUpdate) {
    return { ...obj, updatedAt: timestamp };
  }
  
  return { ...obj, createdAt: timestamp, updatedAt: timestamp };
};