const express = require('express');
const Restaurant = require('../models/Restaurant');
const router = express.Router();

// Seed Data (For demo purposes)
router.get('/seed', async (req, res) => {
  try {
    await Restaurant.deleteMany({});
    const data = [
      {
        name: "Burger Kingpin",
        image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=1200&q=80",
        cuisine: "American, Burgers",
        rating: 4.5,
        deliveryTime: "25-35 min",
        costForTwo: "$15",
        menu: [
          { 
            name: "Double Cheeseburger", 
            price: 9.50, 
            description: "Two juicy beef patties with cheddar cheese and secret sauce.", 
            isVeg: false, 
            isBestseller: true, 
            image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=200&q=80" 
          },
          { 
            name: "Loaded Fries", 
            price: 4.50, 
            description: "Crispy fries topped with cheese sauce and bacon bits.", 
            isVeg: true, 
            isBestseller: false, 
            image: "https://www.livingchirpy.com/wp-content/uploads/2025/01/loadedcheesefries.01.jpg" 
          },
          { 
            name: "Vanilla Shake", 
            price: 4.00, 
            description: "Thick creamy vanilla milkshake.", 
            isVeg: true, 
            isBestseller: false, 
            image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=200&q=80" 
          }
        ]
      },
      {
        name: "Pizza Planet",
        image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=80",
        cuisine: "Italian, Pizza",
        rating: 4.8,
        deliveryTime: "30-45 min",
        costForTwo: "$20",
        menu: [
          { 
            name: "Margherita", 
            price: 12.00, 
            description: "Classic tomato sauce, fresh mozzarella di bufala, and basil.", 
            isVeg: true, 
            isBestseller: true, 
            image: "https://au.ooni.com/cdn/shop/articles/20220211142645-margherita-9920.jpg?v=1737368217&width=2048" 
          },
          { 
            name: "Pepperoni Feast", 
            price: 14.00, 
            description: "Loaded with spicy pepperoni slices and extra cheese.", 
            isVeg: false, 
            isBestseller: true, 
            image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=200&q=80" 
          },
          { 
            name: "Garlic Bread", 
            price: 5.00, 
            description: "Toasted bread with garlic butter and herbs.", 
            isVeg: true, 
            isBestseller: false, 
            image: "https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?auto=format&fit=crop&w=200&q=80" 
          }
        ]
      },
      //....
     {
  name: "Sushi Master",
  image: "http://localhost:3001/images/susi.jpg",
  cuisine: "Japanese, Sushi",
  rating: 4.9,
  deliveryTime: "30-45 min",
  costForTwo: "$40",
  menu: [
    { 
      name: "Salmon Roll", 
      price: 8.00, 
      description: "Fresh Atlantic salmon with avocado and cucumber.", 
      isVeg: false, 
      isBestseller: true, 
      image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=200&q=80" 
    },
    { 
      name: "Miso Soup", 
      price: 3.00, 
      description: "Traditional fermented soybean paste soup with tofu.", 
      isVeg: true, 
      isBestseller: false, 
      image: "https://images.unsplash.com/photo-1607301405390-d831c242f59b?auto=format&fit=crop&w=200&q=80" 
    },
    { 
      name: "Tuna Sashimi", 
      price: 10.00, 
      description: "5 pieces of premium bluefin tuna.", 
      isVeg: false, 
      isBestseller: false, 
      image: "https://images.unsplash.com/photo-1534482421-64566f976cfa?auto=format&fit=crop&w=200&q=80" 
    }
  ]
},
      {
        name: "Taco Fiesta",
        image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1200&q=80",
        cuisine: "Mexican, Tacos",
        rating: 4.6,
        deliveryTime: "20-30 min",
        costForTwo: "$12",
        menu: [
          { 
            name: "Beef Tacos (3pcs)", 
            price: 3.50, 
            description: "Soft shell tacos with seasoned beef, salsa, and lettuce.", 
            isVeg: false, 
            isBestseller: true, 
            image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=200&q=80" 
          },
          { 
            name: "Nachos Grande", 
            price: 8.00, 
            description: "Mountain of tortilla chips with cheese, jalapenos, and guac.", 
            isVeg: true, 
            isBestseller: false, 
            image: "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?auto=format&fit=crop&w=200&q=80" 
          }
        ]
      },
      {
        name: "Curry House",
        image: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/10/71/ce/e4/ambience.jpg?w=1800&h=1000&s=1",
        cuisine: "Indian, Curry",
        rating: 4.7,
        deliveryTime: "35-45 min",
        costForTwo: "$25",
        menu: [
          { 
            name: "Butter Chicken", 
            price: 13.50, 
            description: "Tender chicken cooked in a rich, creamy tomato sauce.", 
            isVeg: false, 
            isBestseller: true, 
            image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=200&q=80" 
          },
          { 
            name: "Garlic Naan", 
            price: 2.50, 
            description: "Traditional clay-oven bread with garlic butter.", 
            isVeg: true, 
            isBestseller: false, 
            image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=200&q=80" 
          }
        ]
      },
      {
        name: "Dragon Wok",
        image: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=1200&q=80",
        cuisine: "Chinese, Asian",
        rating: 4.4,
        deliveryTime: "30-40 min",
        costForTwo: "$18",
        menu: [
          { 
            name: "Kung Pao Chicken", 
            price: 11.00, 
            description: "Diced chicken with peanuts, vegetables, and chili peppers.", 
            isVeg: false, 
            isBestseller: true, 
            image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=200&q=80" 
          },
          { 
            name: "Vegetable Fried Rice", 
            price: 6.00, 
            description: "Wok-fried rice with mixed vegetables and egg.", 
            isVeg: true, 
            isBestseller: false, 
            image: "https://clubrangoon.com.hk/wp-content/uploads/2025/04/mixed-vegetable-fried-rice-recipe-1745542158.jpg" 
          }
        ]
      }
    ];
    await Restaurant.insertMany(data);
    res.status(200).json({ message: "Seeded successfully!", count: data.length });
  } catch (error) {
    console.error("Error seeding restaurants:", error);
    res.status(500).json({ message: "Error seeding restaurants" });
  }
});

router.get('/', async (req, res) => {
  try {
    const restaurants = await Restaurant.find();
    res.json(restaurants);
  } catch (error) {
    console.error("Error fetching restaurants:", error);
    res.status(500).json({ message: "Error fetching restaurants" });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }
    res.json(restaurant);
  } catch (error) {
    console.error("Error fetching restaurant:", error);
    res.status(500).json({ message: "Error fetching restaurant" });
  }
});

module.exports = router;