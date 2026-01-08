const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

// Restaurant API
export const restaurantAPI = {
  getAll: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/restaurants`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    } catch (error) {
      console.error('Restaurant API error:', error);
      throw error;
    }
  },
  
  getById: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/restaurants/${id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    } catch (error) {
      console.error('Restaurant API error:', error);
      throw error;
    }
  },
  
  seed: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/restaurants/seed`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    } catch (error) {
      console.error('Restaurant API error:', error);
      throw error;
    }
  }
};

// User/Auth API
export const authAPI = {
  login: async (email, password) => {
    try {
      const response = await fetch(`http://localhost:3002/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Login failed');
      }
      
      return response.json();
    } catch (error) {
      console.error('Auth API error:', error);
      throw error;
    }
  },
  
  register: async (name, email, password, address) => {
    try {
      const response = await fetch(`http://localhost:3002/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, password, address })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Registration failed');
      }
      
      return response.json();
    } catch (error) {
      console.error('Auth API error:', error);
      throw error;
    }
  }
};

// Order API
export const orderAPI = {
  create: async (orderData) => {
    try {
      console.log("Creating order with data:", orderData);
      
      const response = await fetch(`http://localhost:3003/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      });
      
      console.log("Order API response status:", response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Order API error:", errorText);
        throw new Error(errorText || 'Failed to create order');
      }
      
      const result = await response.json();
      console.log("Order created successfully:", result);
      return result;
    } catch (error) {
      console.error('Order API error:', error);
      throw error;
    }
  },
  
  getByUserId: async (userId) => {
    try {
      const response = await fetch(`http://localhost:3003/api/orders/${userId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }
      
      return response.json();
    } catch (error) {
      console.error('Order API error:', error);
      throw error;
    }
  }
};