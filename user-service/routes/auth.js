const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    console.log("Registration request:", req.body.email); // Debug log
    const { name, email, password, address } = req.body;
    
    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      console.log("User already exists:", email); // Debug log
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    console.log("Password hashed successfully"); // Debug log
    
    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      address: address || {}
    });
    
    console.log("User created successfully:", user.email); // Debug log
    
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      address: user.address,
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    console.log("Login request:", req.body.email); // Debug log
    const { email, password } = req.body;
    
    // Check for user
    const user = await User.findOne({ email });
    if (!user) {
      console.log("User not found:", email); // Debug log
      return res.status(401).json({ 
        message: 'Invalid credentials',
        isNewUser: true 
      });
    }
    
    // Check if password matches
    const isMatch = await bcrypt.compare(password, user.password);
    console.log("Password match:", isMatch); // Debug log
    
    if (!isMatch) {
      console.log("Password does not match for user:", email); // Debug log
      return res.status(401).json({ 
        message: 'Invalid credentials',
        isNewUser: false 
      });
    }
    
    console.log("Login successful for user:", email); // Debug log
    
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      address: user.address,
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

module.exports = router;