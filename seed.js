const { writeDB } = require('./utils/db');

// Sample data to populate the database
const sampleUsers = [
  {
    id: 1,
    name: "Admin User",
    email: "admin@example.com",
    password: "admin123", // In production, this should be hashed
    role: "admin",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z"
  },
  {
    id: 2,
    name: "John Doe",
    email: "john@example.com",
    password: "user123",
    role: "user",
    createdAt: "2024-01-02T00:00:00.000Z",
    updatedAt: "2024-01-02T00:00:00.000Z"
  }
];

const sampleCategories = [
  {
    id: 1,
    name: "Electronics",
    description: "Electronic devices and accessories",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z"
  },
  {
    id: 2,
    name: "Clothing",
    description: "Apparel and fashion items",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z"
  },
  {
    id: 3,
    name: "Books",
    description: "Books and educational materials",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z"
  }
];

const sampleLocations = [
  {
    id: 1,
    name: "New York Store",
    address: "123 Broadway, New York, NY 10001",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z"
  },
  {
    id: 2,
    name: "Los Angeles Store",
    address: "456 Sunset Blvd, Los Angeles, CA 90028",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z"
  }
];

const sampleProducts = [
  {
    id: 1,
    name: "iPhone 15",
    price: 999,
    category: "Electronics",
    location: "New York Store",
    description: "Latest Apple iPhone with advanced features",
    stock: 50,
    createdBy: 1,
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z"
  },
  {
    id: 2,
    name: "Samsung Galaxy S24",
    price: 899,
    category: "Electronics",
    location: "Los Angeles Store",
    description: "Premium Samsung smartphone",
    stock: 30,
    createdBy: 1,
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z"
  },
  {
    id: 3,
    name: "JavaScript Book",
    price: 45,
    category: "Books",
    location: "New York Store",
    description: "Comprehensive guide to JavaScript programming",
    stock: 100,
    createdBy: 1,
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z"
  }
];

const sampleReviews = [
  {
    id: 1,
    productId: 1,
    userId: 2,
    userEmail: "john@example.com",
    rating: 5,
    comment: "Amazing phone! Great camera quality and battery life.",
    createdAt: "2024-01-03T00:00:00.000Z",
    updatedAt: "2024-01-03T00:00:00.000Z"
  },
  {
    id: 2,
    productId: 3,
    userId: 2,
    userEmail: "john@example.com",
    rating: 4,
    comment: "Very helpful book for learning JavaScript. Highly recommended!",
    createdAt: "2024-01-04T00:00:00.000Z",
    updatedAt: "2024-01-04T00:00:00.000Z"
  }
];

function seedDatabase() {
  try {
    console.log('Seeding database with sample data...');
    
    writeDB('users', sampleUsers);
    console.log('✓ Users seeded');
    
    writeDB('categories', sampleCategories);
    console.log('✓ Categories seeded');
    
    writeDB('locations', sampleLocations);
    console.log('✓ Locations seeded');
    
    writeDB('products', sampleProducts);
    console.log('✓ Products seeded');
    
    writeDB('reviews', sampleReviews);
    console.log('✓ Reviews seeded');
    
    console.log('\nDatabase seeded successfully!');
    console.log('\nSample credentials:');
    console.log('Admin: admin@example.com / admin123');
    console.log('User:  john@example.com / user123');
    
    console.log('\nNew User Features:');
    console.log('- Profile management at /api/me/profile');
    console.log('- Favorites/wishlist at /api/me/favorites');
    console.log('- Product reviews at /api/me/reviews');
    console.log('- Password change at /api/me/password');
    
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };