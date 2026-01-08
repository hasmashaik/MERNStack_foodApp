require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path'); // Add this line
const restaurantRoutes = require('./routes/restaurant');

const app = express();

// Enable CORS
app.use(cors({
  origin: ['http://localhost:3000', 'http://192.168.1.5:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Serve static files from the public directory
app.use('/images', express.static(path.join(__dirname, 'public')));

app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Restaurant Service DB Connected'))
  .catch(err => console.error(err));

app.use('/api/restaurants', restaurantRoutes);

// Add a health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'restaurant-service' });
});

app.listen(process.env.PORT, () => {
  console.log(`Restaurant Service running on port ${process.env.PORT}`);
}); 