const express = require('express');
const Order = require('../models/Order');
const router = express.Router();

// Create new order
router.post('/', async (req, res) => {
  console.log('=== ORDER SERVICE RECEIVED REQUEST ===');
  console.log('Request body:', JSON.stringify(req.body, null, 2));
  
  try {
    const { userId, userName, userAddress, items, restaurantName, total } = req.body;
    
    // Validate required fields
    if (!userId || !userName || !items || !restaurantName || total === undefined) {
      console.log('Validation failed - missing fields');
      console.log('Received:', { userId, userName, userAddress, items, restaurantName, total });
      return res.status(400).json({ 
        message: 'Missing required fields',
        received: { userId, userName, userAddress, items, restaurantName, total }
      });
    }
    
    // Validate items array
    if (!Array.isArray(items) || items.length === 0) {
      console.log('Invalid items array');
      return res.status(400).json({ 
        message: 'Items must be a non-empty array',
        items: items
      });
    }
    
    console.log('Creating order in database...');
    const order = await Order.create({
      userId,
      userName,
      userAddress: userAddress || {},
      items,
      restaurantName,
      total
    });
    
    console.log('Order created successfully:', order._id);
    console.log('=== ORDER SERVICE SUCCESS ===');
    res.status(201).json(order);
  } catch (error) {
    console.error('=== ORDER SERVICE ERROR ===');
    console.error('Error details:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get orders by user ID
router.get('/:userId', async (req, res) => {
  try {
    console.log('Fetching orders for user:', req.params.userId);
    const orders = await Order.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    console.log('Found orders:', orders.length);
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all orders (admin endpoint)
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error('Error fetching all orders:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;