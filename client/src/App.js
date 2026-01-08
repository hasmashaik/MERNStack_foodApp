import React, { useState, useEffect } from 'react';
import { restaurantAPI, authAPI, orderAPI } from './services/api';

export default function App() {
  const [view, setView] = useState('home');
  const [user, setUser] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewUserPopup, setShowNewUserPopup] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [registrationError, setRegistrationError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  // --- INIT ---
  useEffect(() => {
    // Check for saved user
    const savedUser = localStorage.getItem('foodie_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      // Fetch user orders
      fetchUserOrders(userData._id);
    }
    
    // Fetch restaurants
    fetchRestaurants();
  }, []);

  // Debug useEffect to check what's being loaded
  useEffect(() => {
    console.log("Current restaurants:", restaurants);
    const sushiMaster = restaurants.find(r => r.name === "Sushi Master");
    if (sushiMaster) {
      console.log("Sushi Master image URL:", sushiMaster.image);
    }
  }, [restaurants]);

  const fetchRestaurants = async () => {
    try {
      console.log("Fetching restaurants...");
      // Add a cache-busting parameter to force refresh
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/api/restaurants?_=${Date.now()}`);
      const data = await response.json();
      console.log("Restaurants fetched:", data.length);
      console.log("Sushi Master image URL:", data.find(r => r.name === "Sushi Master")?.image);
      setRestaurants(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
      setLoading(false);
    }
  };

  const fetchUserOrders = async (userId) => {
    try {
      console.log("Fetching orders for user:", userId);
      const data = await orderAPI.getByUserId(userId);
      console.log("Orders fetched:", data.length);
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  // --- ACTIONS ---
  const addToCart = (item, rName) => {
    if (!user) {
      setView('login');
      return;
    }
    setCart([...cart, { ...item, restaurantName: rName, id: Math.random().toString(36).substr(2, 9) }]);
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const placeOrder = async () => {
    console.log("=== PLACE ORDER STARTED ===");
    console.log("User:", user);
    console.log("Cart:", cart);
    
    if (!user) {
      console.log("No user found, redirecting to login");
      setView('login');
      return;
    }
    
    if (cart.length === 0) {
      console.log("Cart is empty");
      return alert("Cart is empty!");
    }

    const total = cart.reduce((sum, item) => sum + item.price, 0);
    console.log("Order total:", total);
    
    // Determine unique restaurants in cart for title
    const uniqueRestaurants = [...new Set(cart.map(i => i.restaurantName))];
    const orderTitle = uniqueRestaurants.length > 1 ? "Multiple Restaurants" : uniqueRestaurants[0];

    // Clean cart items - remove the id field that's causing the ObjectId error
    const cleanedItems = cart.map(({ id, ...item }) => item);

    const orderData = {
      userId: user._id,
      userName: user.name,
      userAddress: user.address || {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
      },
      items: cleanedItems, // Use cleaned items without the id field
      restaurantName: orderTitle,
      total: parseFloat(total.toFixed(2))
    };

    console.log("Order data to send:", JSON.stringify(orderData, null, 2));

    try {
      console.log("Sending order to backend...");
      // Send order to backend
      const newOrder = await orderAPI.create(orderData);
      console.log("Order response received:", newOrder);
      
      // Update local state
      setCart([]);
      alert("Order Placed Successfully!");
      setView('orders');
      setOrders(prev => [newOrder, ...prev]);
      console.log("=== PLACE ORDER SUCCESS ===");
    } catch (error) {
      console.error("=== PLACE ORDER ERROR ===");
      console.error("Full error:", error);
      console.error("Error message:", error.message);
      alert(`Failed to place order: ${error.message || 'Please try again.'}`);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;
    
    try {
      console.log("Attempting login with:", email);
      const response = await authAPI.login(email, password);
      console.log("Login response:", response);
      
      if (response.isNewUser) {
        setShowNewUserPopup(true);
        setLoginError(response.message);
        return;
      }
      
      if (response.message) {
        setLoginError(response.message);
        return;
      }
      
      setUser(response);
      localStorage.setItem('foodie_user', JSON.stringify(response));
      setView('home');
      setLoginError('');
      
      // Fetch user orders
      fetchUserOrders(response._id);
    } catch (error) {
      console.error('Login error:', error);
      setLoginError("Login failed. Please check your credentials.");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const name = e.target.name.value;
    const email = e.target.email.value;
    const password = e.target.password.value;
    const address = {
      street: e.target.street?.value || '',
      city: e.target.city?.value || '',
      state: e.target.state?.value || '',
      zipCode: e.target.zipCode?.value || '',
      country: e.target.country?.value || ''
    };
    
    try {
      console.log("Attempting registration with:", email);
      const response = await authAPI.register(name, email, password, address);
      console.log("Registration response:", response);
      
      if (response.message) {
        setRegistrationError(response.message);
        return;
      }
      
      setUser(response);
      localStorage.setItem('foodie_user', JSON.stringify(response));
      setView('home');
      setRegistrationError('');
    } catch (error) {
      console.error('Registration error:', error);
      setRegistrationError("Registration failed. Please try again.");
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('foodie_user');
    setView('home');
  };

  // --- COMPONENTS ---
  const Navbar = () => (
    <nav style={styles.navbar}>
      <div style={styles.navContent}>
        <div style={styles.logo} onClick={() => setView('home')}>
          🍔 FoodieFlow
        </div>
        <div style={styles.navLinks}>
          {['Home', 'Orders'].map((item) => (
            <span 
              key={item} 
              onClick={() => { setView(item.toLowerCase()); }} 
              style={styles.navItem(view === item.toLowerCase())}
            >
              {item}
            </span>
          ))}
          <div style={styles.cartWrapper} onClick={() => setView('cart')}>
            <span style={styles.cartIcon}>🛒</span>
            {cart.length > 0 && <span style={styles.cartBadge}>{cart.length}</span>}
          </div>
          {user ? (
            <div style={styles.userInfo}>
              <span style={styles.userName}>Welcome, {user.name}</span>
              <button style={styles.btnSmall} onClick={handleLogout}>Logout</button>
            </div>
          ) : (
            <button style={styles.btnPrimarySmall} onClick={() => setView('login')}>Login</button>
          )}
        </div>
      </div>
    </nav>
  );

  // --- VIEWS ---

  const HomeView = () => (
    <div style={styles.container}>
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Hungry? We got you.</h1>
        <p style={styles.heroSub}>Order from best local microservices kitchens.</p>
      </div>

      <h2 style={styles.sectionTitle}>Popular Restaurants</h2>
      
      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>Loading restaurants...</div>
      ) : (
        <div style={styles.grid}>
          {restaurants.map(r => (
            <div key={r._id} style={styles.card} onClick={() => { setSelectedRestaurant(r); setView('restaurant'); }}>
              <img 
                src={r.image} 
                alt={r.name} 
                style={styles.cardImg} 
                onError={(e) => {
                  console.error(`Failed to load image for ${r.name}:`, r.image);
                  e.target.src = 'https://via.placeholder.com/300x180/cccccc/666666?text=' + encodeURIComponent(r.name);
                }}
              />
              <div style={styles.cardBody}>
                <div style={styles.cardHeader}>
                  <h3 style={styles.cardTitle}>{r.name}</h3>
                  <span style={styles.rating}>★ {r.rating}</span>
                </div>
                <p style={styles.cardMeta}>{r.cuisine} • {r.deliveryTime}</p>
                <button style={styles.cardBtn}>View Menu</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const RestaurantView = () => (
    <div style={{ backgroundColor: '#fff', minHeight: '100vh', paddingBottom: '50px' }}>
      <div style={{ position: 'absolute', top: '80px', left: '20px', zIndex: 10 }}>
        <button style={styles.backBtnDark} onClick={() => setView('home')}>
          ← Back to Home
        </button>
      </div>

      {selectedRestaurant && (
        <>
          <div style={styles.restaurantHeroImage(selectedRestaurant.image)}>
            <div style={styles.heroOverlay}></div>
          </div>

          <div style={styles.infoContainer}>
            <div style={styles.infoCard}>
              <div style={styles.infoHeader}>
                <h1 style={styles.restaurantName}>{selectedRestaurant.name}</h1>
                <div style={styles.ratingBadge}>
                  ★ {selectedRestaurant.rating}
                </div>
              </div>
              <div style={styles.infoMeta}>
                <span>{selectedRestaurant.cuisine}</span>
                <span style={{color: '#ccc'}}>•</span>
                <span>{selectedRestaurant.deliveryTime}</span>
                <span style={{color: '#ccc'}}>•</span>
                <span>{selectedRestaurant.costForTwo} for two</span>
              </div>
            </div>
          </div>

          <div style={styles.menuContainer}>
            <h2 style={styles.menuHeading}>Recommended</h2>
            
            <div style={styles.menuList}>
              {selectedRestaurant.menu.map((item, idx) => (
                <div key={idx} style={styles.menuItem}>
                  <div style={styles.menuTextCol}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                       <span style={{
                         width: '14px', height: '14px', 
                         border: item.isVeg ? '2px solid #60b246' : '2px solid #d32f2f',
                         display: 'flex', alignItems: 'center', justifyContent: 'center'
                       }}>
                         <div style={{
                           width: '6px', height: '6px', 
                           background: item.isVeg ? '#60b246' : '#d32f2f', borderRadius: '50%'
                         }}></div>
                       </span>
                       {item.isBestseller && <span style={styles.bestsellerTag}>★ Bestseller</span>}
                    </div>
                    <h4 style={styles.menuItemTitle}>{item.name}</h4>
                    <p style={styles.menuItemDesc}>{item.description}</p>
                    <div style={styles.menuItemPrice}>${item.price.toFixed(2)}</div>
                  </div>

                  <div style={styles.menuImageCol}>
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      style={styles.menuItemImg}
                      onError={(e) => {
                        console.error(`Failed to load menu item image for ${item.name}:`, item.image);
                        e.target.src = 'https://via.placeholder.com/100x100/cccccc/666666?text=' + encodeURIComponent(item.name);
                      }}
                    />
                    <button 
                      style={styles.addBtn} 
                      onClick={() => addToCart(item, selectedRestaurant.name)}
                      disabled={!user}
                    >
                      {user ? 'ADD' : 'LOGIN TO ADD'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );

  const CartView = () => (
    <div style={{...styles.container, maxWidth: '900px', marginTop: '80px'}}>
      <h2 style={styles.pageTitle}>Your Cart</h2>
      {!user ? (
        <div style={styles.emptyState}>
          <div style={styles.emoji}>🔒</div>
          <h3>Please login to view your cart</h3>
          <button style={styles.btnPrimary} onClick={() => setView('login')}>Login</button>
        </div>
      ) : cart.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emoji}>🛒</div>
          <h3>Your cart is empty</h3>
          <button style={styles.btnPrimary} onClick={() => setView('home')}>Browse Food</button>
        </div>
      ) : (
        <div style={styles.cartLayout}>
          <div>
            {Object.entries(
              cart.reduce((acc, item) => {
                if (!acc[item.restaurantName]) acc[item.restaurantName] = [];
                acc[item.restaurantName].push(item);
                return acc;
              }, {})
            ).map(([restaurantName, items]) => (
              <div key={restaurantName} style={styles.cartGroup}>
                <div style={styles.cartGroupHeader}>{restaurantName}</div>
                {items.map(item => (
                  <div key={item.id} style={styles.cartItem}>
                    <img 
                      src={item.image} 
                      style={styles.cartItemThumb}
                      onError={(e) => {
                        console.error(`Failed to load cart item image for ${item.name}:`, item.image);
                        e.target.src = 'https://via.placeholder.com/60x60/cccccc/666666?text=' + encodeURIComponent(item.name);
                      }}
                    />
                    <div style={{flex: 1}}>
                      <div style={styles.cartItemName}>{item.name}</div>
                      <div style={styles.cartItemSub}>{item.description}</div>
                      <div style={styles.cartItemPrice}>${item.price.toFixed(2)}</div>
                    </div>
                    <button style={styles.removeBtn} onClick={() => removeFromCart(item.id)}>✕</button>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div style={styles.summaryCard}>
            <h3 style={{marginBottom: '15px'}}>Summary</h3>
            <div style={styles.summaryRow}>
              <span>Subtotal</span>
              <span>${cart.reduce((a,b)=>a+b.price,0).toFixed(2)}</span>
            </div>
            <div style={styles.summaryRow}>
              <span>Delivery</span>
              <span>$2.00</span>
            </div>
            <hr style={styles.hr} />
            <div style={styles.summaryTotal}>
              <span>Total</span>
              <span>${(cart.reduce((a,b)=>a+b.price,0)+2).toFixed(2)}</span>
            </div>
            <button style={styles.btnPrimaryBlock} onClick={placeOrder}>Place Order</button>
          </div>
        </div>
      )}
    </div>
  );

  const LoginView = () => (
    <div style={styles.centerScreen}>
      <div style={styles.loginCard}>
        <h2 style={styles.pageTitle}>{isRegistering ? 'Create Account' : 'Welcome Back'}</h2>
        <form onSubmit={isRegistering ? handleRegister : handleLogin}>
          {isRegistering && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Name</label>
              <input style={styles.input} type="text" name="name" placeholder="Your Name" required />
            </div>
          )}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email</label>
            <input style={styles.input} type="email" name="email" placeholder="demo@test.com" required />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input style={styles.input} type="password" name="password" placeholder="******" required />
          </div>
          
          {isRegistering && (
            <>
              <h4 style={styles.addressTitle}>Delivery Address</h4>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Street</label>
                <input style={styles.input} type="text" name="street" placeholder="123 Main St" />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>City</label>
                <input style={styles.input} type="text" name="city" placeholder="New York" />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>State</label>
                <input style={styles.input} type="text" name="state" placeholder="NY" />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Zip Code</label>
                <input style={styles.input} type="text" name="zipCode" placeholder="10001" />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Country</label>
                <input style={styles.input} type="text" name="country" placeholder="USA" />
              </div>
            </>
          )}
          
          {loginError && !isRegistering && (
            <div style={styles.errorMessage}>{loginError}</div>
          )}
          
          {registrationError && isRegistering && (
            <div style={styles.errorMessage}>{registrationError}</div>
          )}
          
          <button type="submit" style={styles.btnPrimaryBlock}>
            {isRegistering ? 'Sign Up' : 'Sign In'}
          </button>
        </form>
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <span style={{ color: '#747d8c' }}>
            {isRegistering ? 'Already have an account?' : "Don't have an account?"}
          </span>
          <button 
            style={{ background: 'none', border: 'none', color: '#ff4757', cursor: 'pointer', marginLeft: '5px' }}
            onClick={() => {
              setIsRegistering(!isRegistering);
              setLoginError('');
              setRegistrationError('');
            }}
          >
            {isRegistering ? 'Sign In' : 'Sign Up'}
          </button>
        </div>
      </div>
    </div>
  );

  const OrdersView = () => (
    <div style={{...styles.container, marginTop: '80px'}}>
      <h2 style={styles.pageTitle}>Order History</h2>
      {!user ? (
        <div style={styles.emptyState}>
          <div style={styles.emoji}>🔒</div>
          <h3>Please login to view your orders</h3>
          <button style={styles.btnPrimary} onClick={() => setView('login')}>Login</button>
        </div>
      ) : orders.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        <div style={styles.orderList}>
          {orders.map(order => (
            <div key={order._id} style={styles.orderCard}>
              <div style={styles.orderHeader}>
                <h4>{order.restaurantName}</h4>
                <span style={styles.statusBadge}>{order.status}</span>
              </div>
              {order.userAddress && (
                <div style={styles.orderAddress}>
                  <strong>Delivery Address:</strong> {order.userAddress.street}, {order.userAddress.city}, {order.userAddress.state} {order.userAddress.zipCode}
                </div>
              )}
              {Object.entries(
                 order.items.reduce((acc, item) => {
                   if(!acc[item.restaurantName]) acc[item.restaurantName] = [];
                   acc[item.restaurantName].push(item);
                   return acc;
                 }, {})
              ).map(([restName, items]) => (
                 <div key={restName} style={{marginTop: '15px', marginBottom: '10px'}}>
                    <div style={{fontSize:'0.8rem', color:'#888', fontWeight:'600', textTransform:'uppercase', marginBottom:'5px'}}>From {restName}</div>
                    {items.map((item, i) => (
                      <div key={i} style={styles.orderItemWithImg}>
                        <img 
                          src={item.image} 
                          style={styles.orderThumb}
                          onError={(e) => {
                            console.error(`Failed to load order item image for ${item.name}:`, item.image);
                            e.target.src = 'https://via.placeholder.com/50x50/cccccc/666666?text=' + encodeURIComponent(item.name);
                          }}
                        />
                        <div style={{flex:1}}>
                          <div style={{fontWeight:'600'}}>{item.name}</div>
                        </div>
                        <div style={{fontWeight:'700'}}>${item.price}</div>
                      </div>
                    ))}
                 </div>
              ))}
              <div style={styles.orderTotal}>Total: ${order.total.toFixed(2)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const NewUserPopup = () => {
    if (!showNewUserPopup) return null;
    
    return (
      <div style={styles.popupOverlay}>
        <div style={styles.popup}>
          <h3>New User Detected</h3>
          <p>{loginError}</p>
          <p>Please sign up first to create an account.</p>
          <div style={styles.popupButtons}>
            <button 
              style={styles.btnPrimary} 
              onClick={() => {
                setShowNewUserPopup(false);
                setIsRegistering(true);
              }}
            >
              Sign Up
            </button>
            <button 
              style={styles.btnSecondary} 
              onClick={() => setShowNewUserPopup(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  };

  // --- RENDER ---
  return (
    <div style={styles.app}>
      <Navbar />
      <main>
        {view === 'login' && <LoginView />}
        {view === 'home' && <HomeView />}
        {view === 'restaurant' && <RestaurantView />}
        {view === 'cart' && <CartView />}
        {view === 'orders' && <OrdersView />}
      </main>
      <NewUserPopup />
    </div>
  );
}

// --- STYLES OBJECT ---
const styles = {
  app: { fontFamily: "'Segoe UI', Roboto, sans-serif", backgroundColor: '#fff', minHeight: '100vh' },
  
  // Navbar
  navbar: { background: '#fff', padding: '15px 0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', position: 'sticky', top: 0, zIndex: 100 },
  navContent: { maxWidth: '1200px', margin: '0 auto', padding: '0 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  logo: { fontSize: '1.6rem', fontWeight: '800', color: '#ff4757', cursor: 'pointer', letterSpacing: '-0.5px' },
  navLinks: { display: 'flex', gap: '25px', alignItems: 'center' },
  navItem: (active) => ({ cursor: 'pointer', fontWeight: '600', color: active ? '#ff4757' : '#3d4452', fontSize: '0.95rem' }),
  cartWrapper: { position: 'relative', cursor: 'pointer', fontSize: '1.2rem' },
  cartIcon: {},
  cartBadge: { position: 'absolute', top: '-8px', right: '-10px', background: '#ff4757', color: '#fff', fontSize: '0.7rem', width: '20px', height: '20px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' },
  userInfo: { display: 'flex', alignItems: 'center', gap: '10px' },
  userName: { fontSize: '0.9rem', fontWeight: '600', color: '#3d4452' },
  
  // Buttons
  btnPrimary: { background: '#ff4757', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', transition: '0.2s' },
  btnPrimarySmall: { background: '#ff4757', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem', transition: '0.2s' },
  btnPrimaryBlock: { background: '#ff4757', color: '#fff', border: 'none', padding: '14px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', width: '100%', marginTop: '10px', transition: '0.2s', fontSize: '1rem' },
  btnSmall: { background: '#f1f2f6', color: '#2f3542', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' },
  btnSecondary: { background: '#f1f2f6', color: '#2f3542', border: 'none', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', transition: '0.2s', marginRight: '10px' },
  backBtnDark: { 
    background: 'rgba(0,0,0,0.6)', 
    color: '#fff', 
    padding: '10px 20px', 
    borderRadius: '30px', 
    border: 'none', 
    cursor: 'pointer', 
    fontWeight: '600', 
    display: 'flex', alignItems: 'center', gap: '5px',
    backdropFilter: 'blur(5px)',
    boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
  },

  // Home Layout
  container: { maxWidth: '1200px', margin: '0 auto', padding: '20px' },
  centerScreen: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '30px' },

  // Hero
  hero: { background: 'linear-gradient(135deg, #ff6b81 0%, #ff4757 100%)', color: '#fff', padding: '60px 20px', borderRadius: '0 0 30px 30px', textAlign: 'center', marginBottom: '40px', boxShadow: '0 10px 20px rgba(255, 71, 87, 0.2)' },
  heroTitle: { fontSize: '2.5rem', marginBottom: '10px', margin: 0 },
  heroSub: { fontSize: '1.1rem', opacity: 0.9, margin: 0 },
  sectionTitle: { fontSize: '1.8rem', marginBottom: '25px', color: '#2f3542', fontWeight: '700' },
  pageTitle: { fontSize: '2rem', marginBottom: '30px', color: '#2f3542' },

  // Cards (Home)
  card: { background: '#fff', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', overflow: 'hidden', cursor: 'pointer', transition: 'transform 0.2s' },
  cardImg: { 
    width: '100%', 
    height: '180px', 
    objectFit: 'cover',
    backgroundColor: '#f5f5f5' // Add a background color as fallback
  },
  cardBody: { padding: '20px' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  cardTitle: { fontSize: '1.2rem', margin: 0, color: '#2f3542' },
  rating: { background: '#24963f', color: '#fff', padding: '4px 8px', borderRadius: '6px', fontWeight: '700', fontSize: '0.85rem' },
  cardMeta: { color: '#747d8c', fontSize: '0.9rem', marginBottom: '15px' },
  cardBtn: { width: '100%', padding: '12px', background: '#ff4757', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', transition: '0.2s', fontSize: '0.95rem' },
  
  // --- RESTAURANT VIEW STYLES ---
  restaurantHeroImage: (url) => ({
    height: '250px',
    width: '100%',
    backgroundImage: `url(${url})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative'
  }),
  heroOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(0,0,0,0.6))'
  },
  infoContainer: { maxWidth: '1000px', margin: '-40px auto 0', padding: '0 20px', position: 'relative', zIndex: 5 },
  infoCard: { background: '#fff', borderRadius: '12px', padding: '25px', boxShadow: '0 8px 30px rgba(0,0,0,0.12)', marginBottom: '30px' },
  infoHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
  restaurantName: { fontSize: '2.2rem', margin: 0, color: '#1c1c1c', lineHeight: '1.2' },
  ratingBadge: { background: '#24963f', color: '#fff', padding: '6px 12px', borderRadius: '6px', fontWeight: '700', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '4px' },
  infoMeta: { color: '#696969', fontSize: '1rem', fontWeight: '500' },

  menuContainer: { maxWidth: '1000px', margin: '0 auto', padding: '20px', paddingBottom: '80px' },
  menuHeading: { fontSize: '1.4rem', marginBottom: '25px', color: '#1c1c1c', fontWeight: '700', borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' },
  menuList: { display: 'flex', flexDirection: 'column', gap: '0' },
  
  menuItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '25px 0', borderBottom: '1px dashed #e0e0e0', gap: '20px' },
  menuTextCol: { flex: 1, paddingRight: '20px' },
  bestsellerTag: { color: '#f39c12', fontSize: '0.8rem', fontWeight: '800', letterSpacing: '0.5px', textTransform: 'uppercase' },
  menuItemTitle: { fontSize: '1.15rem', margin: '5px 0', color: '#282c3f', fontWeight: '600', lineHeight: '1.3' },
  menuItemDesc: { fontSize: '0.95rem', color: '#777d88', lineHeight: '1.4', margin: '0 0 8px 0', width: '95%' },
  menuItemPrice: { fontSize: '1.1rem', color: '#282c3f', fontWeight: '700' },
  
  menuImageCol: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', minWidth: '110px' },
  menuItemImg: { width: '100px', height: '100px', borderRadius: '8px', objectFit: 'cover', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' },
  addBtn: { background: '#fff', color: '#60b246', border: '1px solid #d4d4d4', padding: '10px 30px', borderRadius: '6px', fontWeight: '700', cursor: 'pointer', textTransform: 'uppercase', fontSize: '0.8rem', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', transition: '0.2s', width: '100%' },

  // Cart with Multiple Restaurants
  cartLayout: { display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '40px' },
  
  // New: Group Styles
  cartGroup: { marginBottom: '30px' },
  cartGroupHeader: { 
    fontSize: '1.1rem', 
    fontWeight: '700', 
    color: '#2f3542', 
    marginBottom: '15px', 
    paddingBottom: '10px', 
    borderBottom: '2px solid #f0f0f0',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },

  cartItem: { background: '#fff', padding: '15px', borderRadius: '10px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' },
  cartItemThumb: { width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' },
  cartItemName: { fontWeight: '600', color: '#2f3542' },
  cartItemSub: { fontSize: '0.85rem', color: '#a4b0be', marginTop: '2px' },
  cartItemPrice: { color: '#ff4757', fontWeight: '700', marginTop: '5px' },
  removeBtn: { background: '#ffeaa7', border: 'none', width: '30px', height: '30px', borderRadius: '50%', cursor: 'pointer', color: '#d35400', flexShrink: 0 },
  summaryCard: { background: '#fff', padding: '25px', borderRadius: '16px', boxShadow: '0 5px 15px rgba(0,0,0,0.05)', height: 'fit-content' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#57606f' },
  hr: { border: 0, borderTop: '1px solid #f1f2f6', margin: '15px 0' },
  summaryTotal: { display: 'flex', justifyContent: 'space-between', fontWeight: '800', fontSize: '1.3rem', color: '#2f3542', marginBottom: '20px' },
  
  // Forms
  inputGroup: { textAlign: 'left', marginBottom: '20px' },
  label: { display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem', color: '#57606f' },
  input: { width: '100%', padding: '12px', border: '2px solid #dfe4ea', borderRadius: '8px', fontSize: '1rem', outline: 'none' },
  addressTitle: { fontSize: '1.1rem', marginBottom: '15px', color: '#2f3542', fontWeight: '700', marginTop: '20px' },
  loginCard: { background: '#fff', padding: '40px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' },
  errorMessage: { color: '#ff4757', marginBottom: '15px', padding: '10px', backgroundColor: '#ffe0e0', borderRadius: '5px' },
  
  // Empty/Orders
  emptyState: { textAlign: 'center', padding: '60px', background: '#fff', borderRadius: '20px' },
  emoji: { fontSize: '4rem', marginBottom: '20px' },
  orderList: { display: 'flex', flexDirection: 'column', gap: '20px' },
  orderCard: { background: '#fff', padding: '25px', borderRadius: '12px', borderLeft: '5px solid #2ed573', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' },
  orderHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '15px' },
  orderAddress: { marginBottom: '15px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' },
  statusBadge: { background: '#e1ffc7', color: '#2ed573', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700' },
  orderItemWithImg: { display: 'flex', alignItems: 'center', gap: '15px', fontSize: '0.9rem', color: '#57606f', paddingBottom: '5px', borderBottom: '1px dashed #eee' },
  orderThumb: { width: '50px', height: '50px', borderRadius: '6px', objectFit: 'cover' },
  orderTotal: { textAlign: 'right', fontWeight: '700', marginTop: '15px', fontSize: '1.1rem', borderTop: '1px solid #f1f2f6', paddingTop: '15px' },
  
  // Popup
  popupOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000
  },
  popup: {
    background: '#fff',
    padding: '30px',
    borderRadius: '10px',
    maxWidth: '400px',
    width: '90%',
    textAlign: 'center'
  },
  popupButtons: {
    display: 'flex',
    justifyContent: 'center',
    marginTop: '20px'
  }
};