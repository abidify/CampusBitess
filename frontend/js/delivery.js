let currentTab = 'available';
let deliveryStream = null;

const updateAvailabilityStatus = (isAvailable) => {
  const statusText = document.getElementById('availabilityStatus');
  if (statusText) {
    statusText.textContent = isAvailable ? 'Available' : 'Offline';
    statusText.className = isAvailable ? 'text-success' : 'text-gray';
  }
};

const switchDeliverySection = (section) => {
  document.querySelectorAll('.sidebar-nav a[data-section]').forEach(link => {
    link.classList.toggle('active', link.dataset.section === section);
  });

  document.querySelectorAll('.delivery-section').forEach(sectionElement => {
    sectionElement.classList.add('hidden');
  });

  const target = document.getElementById(`${section}Section`);
  if (target) {
    target.classList.remove('hidden');
  }
};

const loadDeliveryProfile = async () => {
  const response = await api.auth.getProfile();
  const profile = response.data;

  saveAuthData({
    ...getCurrentUser(),
    ...profile,
    token: localStorage.getItem('token'),
  });

  document.getElementById('userName').textContent = profile.fullName;
  document.getElementById('profileName').value = profile.fullName;
  document.getElementById('profileEmail').value = profile.email;
  document.getElementById('profilePhone').value = profile.phoneNumber;
  document.getElementById('profileDepartment').value = profile.department;
  document.getElementById('totalOrdersPicked').textContent = profile.totalOrdersPicked || 0;
  document.getElementById('totalEarnings').textContent = `Rs. ${profile.totalEarnings || 0}`;

  const toggle = document.getElementById('availabilityToggle');
  if (toggle) {
    toggle.checked = Boolean(profile.isAvailable);
    updateAvailabilityStatus(Boolean(profile.isAvailable));
  }
};

const renderAvailableOrders = (orders) => {
  const container = document.getElementById('availableOrders');
  if (!container) return;

  document.getElementById('availableOrdersCount').textContent = orders.length;

  if (orders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-inbox"></i>
        <h3>No Available Orders</h3>
        <p>New customer orders will appear here automatically.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = orders.map(order => `
    <div class="order-card" data-order-id="${order._id}">
      <div class="order-header">
        <h4>Order #${order.orderNumber}</h4>
        <span class="badge badge-pending">Pending</span>
      </div>
      <div class="order-details">
        <p><i class="fas fa-user"></i> ${order.customerName}</p>
        <p><i class="fas fa-phone"></i> ${order.customerPhone}</p>
        <p><i class="fas fa-building"></i> ${order.customerDepartment}</p>
        <p><i class="fas fa-map-marker-alt"></i> ${order.deliveryAddress}</p>
        <p><i class="fas fa-clock"></i> ${new Date(order.createdAt).toLocaleString()}</p>
      </div>
      <div class="order-items">
        <h5>Items</h5>
        <ul>
          ${order.items.map(item => `<li>${item.name} x ${item.quantity} - Rs. ${item.price * item.quantity}</li>`).join('')}
        </ul>
      </div>
      <div class="order-footer">
        <span class="order-total">Total: Rs. ${order.totalAmount}</span>
        <button class="btn btn-primary pick-order-btn" data-order-id="${order._id}">
          <i class="fas fa-hand-paper"></i> Pick Order
        </button>
      </div>
    </div>
  `).join('');

  document.querySelectorAll('.pick-order-btn').forEach(button => {
    button.addEventListener('click', handlePickOrder);
  });
};

const renderMyPickups = (orders) => {
  const container = document.getElementById('myPickups');
  if (!container) return;

  if (orders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-box-open"></i>
        <h3>No picked orders yet</h3>
        <p>Once you accept an order, it will appear here.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = orders.map(order => `
    <div class="order-card ${order.status}" data-order-id="${order._id}">
      <div class="order-header">
        <h4>Order #${order.orderNumber}</h4>
        <span class="badge badge-${order.status}">${order.status}</span>
      </div>
      <div class="order-details">
        <p><i class="fas fa-user"></i> ${order.customerName}</p>
        <p><i class="fas fa-phone"></i> ${order.customerPhone}</p>
        <p><i class="fas fa-map-marker-alt"></i> ${order.deliveryAddress}</p>
        <p><i class="fas fa-clock"></i> Picked: ${order.pickedAt ? new Date(order.pickedAt).toLocaleString() : 'N/A'}</p>
      </div>
      <div class="order-items">
        <h5>Items</h5>
        <ul>
          ${order.items.map(item => `<li>${item.name} x ${item.quantity} - Rs. ${item.price * item.quantity}</li>`).join('')}
        </ul>
      </div>
      <div class="order-footer">
        <span class="order-total">Total: Rs. ${order.totalAmount}</span>
        ${order.status === 'picked'
          ? `<button class="btn btn-success deliver-order-btn" data-order-id="${order._id}">
              <i class="fas fa-check"></i> Mark Delivered
            </button>`
          : `<span class="text-success"><i class="fas fa-check-circle"></i> Delivered</span>`}
      </div>
    </div>
  `).join('');

  document.querySelectorAll('.deliver-order-btn').forEach(button => {
    button.addEventListener('click', handleDeliverOrder);
  });
};

const loadOrders = async () => {
  if (currentTab === 'available') {
    const response = await api.orders.getAvailableOrders();
    renderAvailableOrders(response.data || []);
    return;
  }

  const response = await api.orders.getMyPickups();
  renderMyPickups(response.data || []);
};

const handlePickOrder = async (event) => {
  const button = event.currentTarget;
  const orderId = button.dataset.orderId;

  button.disabled = true;
  button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Picking...';

  try {
    await api.orders.pickOrder(orderId);
    showNotification('Order picked successfully!');
    await Promise.all([loadOrders(), loadDeliveryProfile()]);
  } catch (error) {
    button.disabled = false;
    button.innerHTML = '<i class="fas fa-hand-paper"></i> Pick Order';
    showNotification(error.message || 'Failed to pick order', 'error');
  }
};

const handleDeliverOrder = async (event) => {
  const button = event.currentTarget;
  const orderId = button.dataset.orderId;

  button.disabled = true;
  button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

  try {
    await api.orders.deliverOrder(orderId);
    showNotification('Order marked as delivered!');
    await Promise.all([loadOrders(), loadDeliveryProfile()]);
  } catch (error) {
    button.disabled = false;
    button.innerHTML = '<i class="fas fa-check"></i> Mark Delivered';
    showNotification(error.message || 'Failed to update order', 'error');
  }
};

const initAvailabilityToggle = () => {
  const toggle = document.getElementById('availabilityToggle');
  if (!toggle) return;

  toggle.addEventListener('change', async () => {
    try {
      await api.auth.updateAvailability(toggle.checked);
      updateAvailabilityStatus(toggle.checked);
      showNotification(toggle.checked ? 'You are now online for deliveries.' : 'You are now offline.');
    } catch (error) {
      toggle.checked = !toggle.checked;
      updateAvailabilityStatus(toggle.checked);
      showNotification(error.message || 'Failed to update availability', 'error');
    }
  });
};

const initDeliveryTabs = () => {
  document.querySelectorAll('.tab-btn').forEach(button => {
    button.addEventListener('click', async () => {
      document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
      currentTab = button.dataset.tab;
      document.getElementById(currentTab).classList.add('active');
      await loadOrders();
    });
  });
};

const initDeliverySidebar = () => {
  const sidebar = document.querySelector('.sidebar');
  const navLinks = document.querySelectorAll('.sidebar-nav a, .sidebar-footer a');

  navLinks.forEach(link => {
    link.addEventListener('click', async (event) => {
      const section = link.dataset.section;

      if (section) {
        event.preventDefault();
        switchDeliverySection(section);

        if (section === 'orders') {
          await loadOrders();
        }
      }

      // Automatically close sidebar on mobile
      if (sidebar) {
        sidebar.classList.remove('open');
      }
    });
  });
};

const initDeliveryProfileForm = () => {
  const profileForm = document.getElementById('deliveryProfileForm');
  if (!profileForm) return;

  profileForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    try {
      await api.auth.updateProfile({
        fullName: document.getElementById('profileName').value.trim(),
        phoneNumber: document.getElementById('profilePhone').value.trim(),
        department: document.getElementById('profileDepartment').value.trim(),
      });
      await loadDeliveryProfile();
      showNotification('Profile updated successfully!');
    } catch (error) {
      showNotification(error.message || 'Failed to update profile', 'error');
    }
  });
};

const initDeliveryRealtime = () => {
  deliveryStream = realtime.createOrderStream(async (payload) => {
    if (payload.type === 'created') {
      showNotification(`New order ${payload.orderNumber} is ready for pickup.`);
    }

    await Promise.all([loadOrders(), loadDeliveryProfile()]);
  });
};

const initDeliveryDashboard = async () => {
  if (!protectRoute(['delivery'])) return;

  try {
    await loadDeliveryProfile();
    await loadOrders();
    initAvailabilityToggle();
    initDeliveryTabs();
    initDeliverySidebar();
    initDeliveryProfileForm();
    initDeliveryRealtime();
  } catch (error) {
    console.error('Failed to initialize delivery dashboard:', error);
    showNotification('Could not load the delivery dashboard.', 'error');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('deliveryDashboard')) {
    initDeliveryDashboard();
  }
});

window.addEventListener('beforeunload', () => {
  if (deliveryStream) {
    deliveryStream.close();
  }
});
