const { readDB, writeDB } = require('../utils/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

exports.signup = async (req, res) => {
  try {
    const users = readDB('users');
    const { name, email, password } = req.body;
    
    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields required' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }
    
    if (users.find(u => u.email === email)) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    // Hash password securely
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    const user = { 
      id: users.length + 1, 
      name, 
      email, 
      password: hashedPassword,
      role: 'user',
      createdAt: new Date().toISOString()
    };
    
    users.push(user);
    writeDB('users', users);
    
    // Don't return password
    const { password: _, ...userResponse } = user;
    res.status(201).json({ 
      message: 'User created successfully', 
      user: userResponse 
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.login = async (req, res) => {
  try {
    const users = readDB('users');
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Compare password with hashed version
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const jwtSecret = process.env.JWT_SECRET || 'ACCESS_SECRET';
    const token = jwt.sign(
      { sub: user.id, role: user.role, email: user.email }, 
      jwtSecret, 
      { expiresIn: '7d' }
    );
    
    const { password: _, ...userResponse } = user;
    res.json({ 
      token, 
      user: userResponse,
      expiresIn: '7d'
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.me = (req, res) => {
  try {
    const users = readDB('users');
    const user = users.find(u => u.id === req.user.sub);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const { password: _, ...userResponse } = user;
    res.json(userResponse);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};