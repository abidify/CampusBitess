/**
 * API Service - Centralized HTTP client for backend communication
 */

const API_BASE_URL = (() => {
  const protocol = window.location.protocol && window.location.protocol.startsWith('http')
    ? window.location.protocol
    : 'http:';
  const hostname = window.location.hostname || 'localhost';
  return `${protocol}//${hostname}:5000/api`;
})();

// Helper function to get auth token
const getToken = () => localStorage.getItem('token');

// Helper function to get headers
const getHeaders = (includeAuth = true) => {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (includeAuth) {
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
};

// Generic fetch wrapper
const fetchAPI = async (endpoint, options = {}) => {
  try {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = getHeaders(options.includeAuth !== false);

    const config = {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    };

    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const validationMessage = Array.isArray(data.errors) && data.errors.length > 0
        ? data.errors.map(error => error.msg).join(', ')
        : null;
      throw new Error(validationMessage || data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

const getStreamUrl = (endpoint) => `${API_BASE_URL}${endpoint}`;

// Auth API
const authAPI = {
  register: (userData) => fetchAPI('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
    includeAuth: false,
  }),

  login: (credentials) => fetchAPI('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
    includeAuth: false,
  }),

  getProfile: () => fetchAPI('/auth/profile'),

  updateProfile: (profileData) => fetchAPI('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  }),

  updateAvailability: (isAvailable) => fetchAPI('/auth/availability', {
    method: 'PUT',
    body: JSON.stringify({ isAvailable }),
  }),
};

// Food API
const foodAPI = {
  getAllFoods: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return fetchAPI(`/food?${queryString}`);
  },

  getFoodById: (id) => fetchAPI(`/food/${id}`),

  createFood: (foodData) => fetchAPI('/food', {
    method: 'POST',
    body: JSON.stringify(foodData),
  }),

  updateFood: (id, foodData) => fetchAPI(`/food/${id}`, {
    method: 'PUT',
    body: JSON.stringify(foodData),
  }),

  deleteFood: (id) => fetchAPI(`/food/${id}`, {
    method: 'DELETE',
  }),
};

// Order API
const orderAPI = {
  getAllOrders: () => fetchAPI('/orders'),

  getMyOrders: () => fetchAPI('/orders/my-orders'),

  getAvailableOrders: () => fetchAPI('/orders/available'),

  getMyPickups: () => fetchAPI('/orders/my-pickups'),

  getOrderById: (id) => fetchAPI(`/orders/${id}`),

  createOrder: (orderData) => fetchAPI('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  }),

  pickOrder: (id) => fetchAPI(`/orders/${id}/pick`, {
    method: 'PUT',
  }),

  deliverOrder: (id) => fetchAPI(`/orders/${id}/deliver`, {
    method: 'PUT',
  }),

  cancelOrder: (id) => fetchAPI(`/orders/${id}/cancel`, {
    method: 'PUT',
  }),
};

// Admin API
const adminAPI = {
  getDashboardStats: () => fetchAPI('/admin/dashboard'),

  getAllUsers: (role) => fetchAPI(`/admin/users${role ? `?role=${role}` : ''}`),

  getUserDetails: (id) => fetchAPI(`/admin/users/${id}`),

  deleteUser: (id) => fetchAPI(`/admin/users/${id}`, {
    method: 'DELETE',
  }),

  getAllOrders: (filters = {}) => {
    const queryString = new URLSearchParams(filters).toString();
    return fetchAPI(`/admin/orders?${queryString}`);
  },

  getDeliveryReports: () => fetchAPI('/admin/delivery-reports'),

  createAdmin: (adminData) => fetchAPI('/admin/create-admin', {
    method: 'POST',
    body: JSON.stringify(adminData),
    includeAuth: false,
  }),
};

// Export all APIs
window.api = {
  getStreamUrl,
  auth: authAPI,
  food: foodAPI,
  orders: orderAPI,
  admin: adminAPI,
};
