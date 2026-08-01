let customerOrderStream = null;

const renderCustomerOrders = (orders) => {
  const tbody = document.getElementById('ordersTableBody');
  if (!tbody) return;

  document.getElementById('totalOrders').textContent = orders.length;
  document.getElementById('pendingOrders').textContent = orders.filter(order => order.status === 'pending').length;
  document.getElementById('pickedOrders').textContent = orders.filter(order => order.status === 'picked').length;
  document.getElementById('deliveredOrders').textContent = orders.filter(order => order.status === 'delivered').length;

  if (orders.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center">
          <div class="empty-state" style="padding: 40px;">
            <i class="fas fa-shopping-bag" style="font-size: 3rem;"></i>
            <h3>No orders yet</h3>
            <p>Start ordering delicious food!</p>
            <a href="menu.html" class="btn btn-primary" style="margin-top: 15px;">Browse Menu</a>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = orders.map(order => `
    <tr>
      <td>${order.orderNumber}</td>
      <td>${new Date(order.createdAt).toLocaleString()}</td>
      <td>${order.items.map(item => `${item.name} x ${item.quantity}`).join(', ')}</td>
      <td>Rs. ${order.totalAmount}</td>
      <td><span class="badge badge-${order.status}">${order.status}</span></td>
      <td>${order.deliveryBoyName || 'Waiting for pickup'}</td>
      <td>${order.paymentMethod.replace('_', ' ')}</td>
    </tr>
  `).join('');
};

const loadCustomerProfile = async () => {
  const response = await api.auth.getProfile();
  const user = response.data;

  saveAuthData({
    ...getCurrentUser(),
    ...user,
    token: localStorage.getItem('token'),
  });

  document.getElementById('userName').textContent = user.fullName;
  document.getElementById('profileName').value = user.fullName;
  document.getElementById('profileEmail').value = user.email;
  document.getElementById('profilePhone').value = user.phoneNumber;
  document.getElementById('profileDepartment').value = user.department;
};

const loadCustomerOrders = async () => {
  const response = await api.orders.getMyOrders();
  renderCustomerOrders(response.data || []);
};

const switchCustomerSection = (section) => {
  document.querySelectorAll('.sidebar-nav a[data-section]').forEach(link => {
    link.classList.toggle('active', link.dataset.section === section);
  });

  document.querySelectorAll('.admin-section').forEach(element => {
    element.classList.add('hidden');
  });

  const target = document.getElementById(`${section}Section`);
  if (target) {
    target.classList.remove('hidden');
  }
};

const initCustomerSidebar = () => {
  const sidebar = document.querySelector('.sidebar');
  const navLinks = document.querySelectorAll('.sidebar-nav a, .sidebar-footer a');

  navLinks.forEach(link => {
    link.addEventListener('click', (event) => {
      const section = link.dataset.section;

      if (section) {
        event.preventDefault();
        switchCustomerSection(section);
      }

      // Automatically close sidebar on mobile
      if (sidebar) {
        sidebar.classList.remove('open');
      }
    });
  });
};

const initCustomerForms = () => {
  const profileForm = document.getElementById('profileForm');
  const passwordForm = document.getElementById('passwordForm');

  profileForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    try {
      await api.auth.updateProfile({
        fullName: document.getElementById('profileName').value.trim(),
        phoneNumber: document.getElementById('profilePhone').value.trim(),
        department: document.getElementById('profileDepartment').value.trim(),
      });
      await loadCustomerProfile();
      showNotification('Profile updated successfully!');
    } catch (error) {
      showNotification(error.message || 'Failed to update profile', 'error');
    }
  });

  passwordForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmNewPassword').value;

    if (newPassword !== confirmPassword) {
      showNotification('Passwords do not match', 'error');
      return;
    }

    try {
      await api.auth.updateProfile({
        currentPassword,
        password: newPassword,
      });
      passwordForm.reset();
      showNotification('Password changed successfully!');
    } catch (error) {
      showNotification(error.message || 'Failed to change password', 'error');
    }
  });
};

const initCustomerRealtime = () => {
  customerOrderStream = realtime.createOrderStream(async () => {
    await loadCustomerOrders();
  });
};

const initCustomerDashboard = async () => {
  if (!protectRoute(['customer'])) return;

  try {
    await loadCustomerProfile();
    await loadCustomerOrders();
    initCustomerSidebar();
    initCustomerForms();
    initCustomerRealtime();
    updateCartCount();
  } catch (error) {
    console.error('Failed to initialize customer dashboard:', error);
    showNotification('Could not load your dashboard. Please login again.', 'error');
  }
};

document.addEventListener('DOMContentLoaded', initCustomerDashboard);

window.addEventListener('beforeunload', () => {
  if (customerOrderStream) {
    customerOrderStream.close();
  }
});
