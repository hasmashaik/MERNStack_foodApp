const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
  // Add id as a regular string field, not as ObjectId
  id: { type: String, required: false },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String, required: true },
  isVeg: { type: Boolean, default: true },
  isBestseller: { type: Boolean, default: false },
  image: { type: String, required: true },
  restaurantName: { type: String, required: true }
}, { _id: false }); // This prevents Mongoose from creating _id for subdocuments

const OrderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  userAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  items: [OrderItemSchema],
  restaurantName: { type: String, required: true },
  total: { type: Number, required: true },
  status: { type: String, default: 'Preparing' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', OrderSchema);