const bcrypt = require('bcryptjs');
const { readDB, writeDB } = require('./utils/db');

async function migratePasswords() {
  try {
    console.log('🔄 Starting password migration...');
    
    const users = readDB('users');
    let migratedCount = 0;
    
    for (let user of users) {
      // Check if password is already hashed (bcrypt hashes start with $2a$, $2b$, or $2y$)
      if (!user.password.startsWith('$2')) {
        console.log(`🔒 Hashing password for user: ${user.email}`);
        
        // Hash the plain text password
        const saltRounds = 12;
        user.password = await bcrypt.hash(user.password, saltRounds);
        migratedCount++;
      }
    }
    
    if (migratedCount > 0) {
      // Write the updated users back to the database
      writeDB('users', users);
      console.log(`✅ Successfully migrated ${migratedCount} user password(s)`);
    } else {
      console.log('✅ No passwords needed migration - all are already hashed');
    }
    
    console.log('🎉 Password migration completed successfully!');
  } catch (error) {
    console.error('❌ Error during password migration:', error.message);
    process.exit(1);
  }
}

// Run the migration
migratePasswords();