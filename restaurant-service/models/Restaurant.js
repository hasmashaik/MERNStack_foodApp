const mongoose = require('mongoose');

const MenuItemSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  isVeg: { type: Boolean, default: true },
  isBestseller: { type: Boolean, default: false },
  image: String
});

const RestaurantSchema = new mongoose.Schema({
  name: String,
  image: String,
  cuisine: String,
  rating: Number,
  deliveryTime: String,
  costForTwo: String,
  menu: [MenuItemSchema]
});

module.exports = mongoose.model('Restaurant', RestaurantSchema);
