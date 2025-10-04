const { readDB, writeDB } = require('../utils/db');

exports.getAllUsers = (req, res) => {
  try {
    const users = readDB('users');
    // Remove passwords from response
    const safeUsers = users.map(({ password, ...user }) => user);
    res.json(safeUsers);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getUser = (req, res) => {
  try {
    const users = readDB('users');
    const user = users.find(u => u.id === Number(req.params.id));
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Remove password from response
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.updateUser = (req, res) => {
  try {
    const users = readDB('users');
    const userIndex = users.findIndex(u => u.id === Number(req.params.id));
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Only allow updating certain fields
    const allowedFields = ['name', 'email'];
    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });
    
    // Check if email is being changed and if it's unique
    if (updates.email && users.find(u => u.email === updates.email && u.id !== Number(req.params.id))) {
      return res.status(400).json({ error: 'Email already in use' });
    }
    
    users[userIndex] = { ...users[userIndex], ...updates, updatedAt: new Date().toISOString() };
    writeDB('users', users);
    
    const { password, ...safeUser } = users[userIndex];
    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.deleteUser = (req, res) => {
  try {
    let users = readDB('users');
    const initialLength = users.length;
    users = users.filter(u => u.id !== Number(req.params.id));
    
    if (users.length === initialLength) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    writeDB('users', users);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.updateRole = (req, res) => {
  try {
    const users = readDB('users');
    const userIndex = users.findIndex(u => u.id === Number(req.params.id));
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role. Must be "user" or "admin"' });
    }
    
    users[userIndex].role = role;
    users[userIndex].updatedAt = new Date().toISOString();
    writeDB('users', users);
    
    const { password, ...safeUser } = users[userIndex];
    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
