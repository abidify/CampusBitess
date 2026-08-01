/**
 * Admin Panel JavaScript
 */

// State
let currentSection = 'dashboard';
let editingFoodId = null;
let adminOrderStream = null;

// Initialize admin panel
const initAdminPanel = async () => {
  if (!protectRoute(['admin'])) return;

  initSidebar();
  initTabs();
  initOrderStream();
  await loadDashboardStats();
  await loadFoodItems();
  await loadUsers();
  await loadOrders();
  initFoodForm();
  await loadAdminProfile();
};

const loadAdminProfile = async () => {
  try {
    const response = await api.auth.getProfile();
    const profile = response.data;
    const headerTitle = document.getElementById('adminUserName');

    saveAuthData({
      ...getCurrentUser(),
      ...profile,
      token: localStorage.getItem('token'),
    });

    if (headerTitle) {
      headerTitle.textContent = profile.fullName;
    }
  } catch (error) {
    console.error('Failed to load admin profile:', error);
  }
};

// Initialize sidebar navigation
const initSidebar = () => {
  const navLinks = document.querySelectorAll('.sidebar-nav a');
  const sidebar = document.querySelector('.sidebar');
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const section = link.dataset.section;
      if (section) {
        e.preventDefault();
        showSection(section);
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }

      // Automatically close sidebar on mobile
      if (sidebar) {
        sidebar.classList.remove('open');
      }
    });
  });
};

// Show section
const showSection = (section) => {
  document.querySelectorAll('.admin-section').forEach(s => {
    s.classList.add('hidden');
  });

  const targetSection = document.getElementById(`${section}Section`);
  if (targetSection) {
    targetSection.classList.remove('hidden');
    currentSection = section;
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) {
      pageTitle.textContent = section.charAt(0).toUpperCase() + section.slice(1);
    }

    // Refresh data based on section
    if (section === 'dashboard') loadDashboardStats();
    if (section === 'food') loadFoodItems();
    if (section === 'users') loadUsers();
    if (section === 'orders') loadOrders();
    if (section === 'reports') loadDeliveryReports();
  }
};

// Load dashboard stats
const loadDashboardStats = async () => {
  try {
    const response = await api.admin.getDashboardStats();
    const data = response.data;

    // Update counts
    document.getElementById('totalUsers').textContent = data.counts.totalUsers;
    document.getElementById('totalDeliveryBoys').textContent = data.counts.totalDeliveryBoys;
    document.getElementById('totalFoodItems').textContent = data.counts.totalFoodItems;
    document.getElementById('totalOrders').textContent = data.counts.totalOrders;

    // Update order stats
    document.getElementById('pendingOrders').textContent = data.orders.pending;
    document.getElementById('pickedOrders').textContent = data.orders.picked;
    document.getElementById('deliveredOrders').textContent = data.orders.delivered;
    document.getElementById('totalRevenue').textContent = `Rs. ${data.totalRevenue}`;

    // Render recent orders
    renderRecentOrders(data.recentOrders);

    // Render popular food
    renderPopularFood(data.popularFood);
  } catch (error) {
    console.error('Failed to load dashboard stats:', error);
  }
};

// Render recent orders
const renderRecentOrders = (orders) => {
  const container = document.getElementById('recentOrders');
  if (!container) return;

  if (orders.length === 0) {
    container.innerHTML = '<tr><td colspan="5" class="text-center">No orders yet</td></tr>';
    return;
  }

  container.innerHTML = orders.map(order => `
    <tr>
      <td>${order.orderNumber}</td>
      <td>${order.customerName}</td>
      <td>Rs. ${order.totalAmount}</td>
      <td><span class="badge badge-${order.status}">${order.status}</span></td>
      <td>${new Date(order.createdAt).toLocaleDateString()}</td>
    </tr>
  `).join('');
};

// Render popular food
const renderPopularFood = (foods) => {
  const container = document.getElementById('popularFood');
  if (!container) return;

  if (foods.length === 0) {
    container.innerHTML = '<p class="text-center">No data available</p>';
    return;
  }

  container.innerHTML = foods.map(food => `
    <div class="popular-food-item">
      <img src="${food.image}" alt="${food.name}">
      <div>
        <h5>${food.name}</h5>
        <p>${food.totalOrders} orders</p>
      </div>
    </div>
  `).join('');
};

// Load food items
const loadFoodItems = async () => {
  try {
    const response = await api.food.getAllFoods();
    renderFoodTable(response.data);
  } catch (error) {
    console.error('Failed to load food items:', error);
  }
};

// Render food table
const renderFoodTable = (foods) => {
  const container = document.getElementById('foodTableBody');
  if (!container) return;

  if (foods.length === 0) {
    container.innerHTML = '<tr><td colspan="6" class="text-center">No food items found</td></tr>';
    return;
  }

  container.innerHTML = foods.map(food => `
    <tr>
      <td>
        <img src="${food.image}" alt="${food.name}" class="table-img">
      </td>
      <td>${food.name}</td>
      <td>${food.category}</td>
      <td>Rs. ${food.price}</td>
      <td>
        <span class="badge ${food.isAvailable ? 'badge-delivered' : 'badge-cancelled'}">
          ${food.isAvailable ? 'Available' : 'Unavailable'}
        </span>
      </td>
      <td class="actions">
        <button class="btn-edit" onclick="editFood('${food._id}')">
          <i class="fas fa-edit"></i>
        </button>
        <button class="btn-delete" onclick="deleteFood('${food._id}')">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
};

// Initialize food form
const initFoodForm = () => {
  const form = document.getElementById('foodForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const foodData = {
      name: document.getElementById('foodName').value,
      description: document.getElementById('foodDescription').value,
      price: parseFloat(document.getElementById('foodPrice').value),
      image: document.getElementById('foodImage').value,
      category: document.getElementById('foodCategory').value,
      preparationTime: parseInt(document.getElementById('prepTime').value) || 20,
      isAvailable: document.getElementById('foodAvailable').checked,
    };

    try {
      if (editingFoodId) {
        await api.food.updateFood(editingFoodId, foodData);
        showNotification('Food item updated successfully!');
      } else {
        await api.food.createFood(foodData);
        showNotification('Food item created successfully!');
      }

      closeFoodModal();
      loadFoodItems();
    } catch (error) {
      showNotification(error.message || 'Failed to save food item', 'error');
    }
  });
};

// Open food modal for add/edit
const openFoodModal = (foodId = null) => {
  const modal = document.getElementById('foodModal');
  const title = document.getElementById('foodModalTitle');
  const form = document.getElementById('foodForm');

  editingFoodId = foodId;

  if (foodId) {
    title.textContent = 'Edit Food Item';
    // Load food data
    api.food.getFoodById(foodId).then(response => {
      const food = response.data;
      document.getElementById('foodName').value = food.name;
      document.getElementById('foodDescription').value = food.description;
      document.getElementById('foodPrice').value = food.price;
      document.getElementById('foodImage').value = food.image;
      document.getElementById('foodCategory').value = food.category;
      document.getElementById('prepTime').value = food.preparationTime;
      document.getElementById('foodAvailable').checked = food.isAvailable;
    });
  } else {
    title.textContent = 'Add New Food';
    form.reset();
  }

  modal.classList.add('active');
};

// Close food modal
const closeFoodModal = () => {
  const modal = document.getElementById('foodModal');
  modal.classList.remove('active');
  editingFoodId = null;
};

// Edit food
const editFood = (foodId) => {
  openFoodModal(foodId);
};

// Delete food
const deleteFood = async (foodId) => {
  if (!confirm('Are you sure you want to delete this food item?')) return;

  try {
    await api.food.deleteFood(foodId);
    showNotification('Food item deleted successfully!');
    loadFoodItems();
  } catch (error) {
    showNotification(error.message || 'Failed to delete food item', 'error');
  }
};

// Load users
const loadUsers = async (role = '') => {
  try {
    const response = await api.admin.getAllUsers(role);
    renderUsersTable(response.data);
  } catch (error) {
    console.error('Failed to load users:', error);
  }
};

// Render users table
const renderUsersTable = (users) => {
  const container = document.getElementById('usersTableBody');
  if (!container) return;

  if (users.length === 0) {
    container.innerHTML = '<tr><td colspan="6" class="text-center">No users found</td></tr>';
    return;
  }

  container.innerHTML = users.map(user => `
    <tr>
      <td>${user.fullName}</td>
      <td>${user.email}</td>
      <td>${user.phoneNumber}</td>
      <td>${user.department}</td>
      <td><span class="badge badge-${user.role}">${user.role}</span></td>
      <td class="actions">
        <button class="btn-delete" onclick="deleteUser('${user._id}')">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
};

// Delete user
const deleteUser = async (userId) => {
  if (!confirm('Are you sure you want to delete this user?')) return;

  try {
    await api.admin.deleteUser(userId);
    showNotification('User deleted successfully!');
    loadUsers();
  } catch (error) {
    showNotification(error.message || 'Failed to delete user', 'error');
  }
};

// Load orders
const loadOrders = async (filters = {}) => {
  try {
    const response = await api.admin.getAllOrders(filters);
    renderOrdersTable(response.data);
  } catch (error) {
    console.error('Failed to load orders:', error);
  }
};

// Render orders table
const renderOrdersTable = (orders) => {
  const container = document.getElementById('ordersTableBody');
  if (!container) return;

  if (orders.length === 0) {
    container.innerHTML = '<tr><td colspan="7" class="text-center">No orders found</td></tr>';
    return;
  }

  container.innerHTML = orders.map(order => `
    <tr>
      <td>${order.orderNumber}</td>
      <td>${order.customerName}</td>
      <td>${order.deliveryBoyName || 'Not assigned'}</td>
      <td>Rs. ${order.totalAmount}</td>
      <td><span class="badge badge-${order.status}">${order.status}</span></td>
      <td><span class="badge badge-${order.paymentStatus}">${order.paymentStatus}</span></td>
      <td>${new Date(order.createdAt).toLocaleDateString()}</td>
    </tr>
  `).join('');
};

// Load delivery reports
const loadDeliveryReports = async () => {
  try {
    const response = await api.admin.getDeliveryReports();
    renderDeliveryReports(response.data);
  } catch (error) {
    console.error('Failed to load delivery reports:', error);
  }
};

// Render delivery reports
const renderDeliveryReports = (reports) => {
  const container = document.getElementById('reportsTableBody');
  if (!container) return;

  if (reports.length === 0) {
    container.innerHTML = '<tr><td colspan="7" class="text-center">No delivery boys found</td></tr>';
    return;
  }

  container.innerHTML = reports.map(report => `
    <tr>
      <td>${report.fullName}</td>
      <td>${report.department}</td>
      <td><span class="badge ${report.isAvailable ? 'badge-delivered' : 'badge-cancelled'}">${report.isAvailable ? 'Available' : 'Offline'}</span></td>
      <td>${report.totalOrdersPicked}</td>
      <td>${report.deliveredOrders}</td>
      <td>${report.pickedOrders}</td>
      <td>Rs. ${report.totalEarnings}</td>
    </tr>
  `).join('');
};

// Initialize tabs
const initTabs = () => {
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabGroup = btn.closest('.tabs');
      tabGroup.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const role = btn.dataset.role;
      loadUsers(role);
    });
  });

  // Order filters
  const statusFilter = document.getElementById('orderStatusFilter');
  if (statusFilter) {
    statusFilter.addEventListener('change', () => {
      loadOrders({ status: statusFilter.value });
    });
  }
};

const refreshAdminView = async () => {
  await loadDashboardStats();
  if (currentSection === 'food') await loadFoodItems();
  if (currentSection === 'users') await loadUsers();
  if (currentSection === 'orders') await loadOrders({ status: document.getElementById('orderStatusFilter')?.value || 'all' });
  if (currentSection === 'reports') await loadDeliveryReports();
};

const initOrderStream = () => {
  adminOrderStream = realtime.createOrderStream(async (payload) => {
    if (payload.type === 'created') {
      showNotification(`New order ${payload.orderNumber} received.`);
    }

    await refreshAdminView();
  });
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('adminPanel')) {
    initAdminPanel();
  }
});

window.openFoodModal = openFoodModal;
window.closeFoodModal = closeFoodModal;
window.editFood = editFood;
window.deleteFood = deleteFood;
window.deleteUser = deleteUser;
window.showSection = showSection;

window.addEventListener('beforeunload', () => {
  if (adminOrderStream) {
    adminOrderStream.close();
  }
});
