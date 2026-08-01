const getCheckoutDeliveryAddress = () => {
  const room = document.getElementById('room').value.trim();
  const address = document.getElementById('address').value.trim();
  return room ? `${address} (${room})` : address;
};

const loadCheckoutSummary = () => {
  const cart = getCart();
  const summaryItems = document.getElementById('summaryItems');
  const subtotalEl = document.getElementById('subtotal');
  const totalEl = document.getElementById('totalAmount');

  if (!summaryItems) return;

  if (cart.length === 0) {
    window.location.href = 'cart.html';
    return;
  }

  summaryItems.innerHTML = cart.map(item => `
    <div class="summary-item">
      <span>${item.name} x ${item.quantity}</span>
      <span>Rs. ${item.price * item.quantity}</span>
    </div>
  `).join('');

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = subtotal + 50;

  subtotalEl.textContent = `Rs. ${subtotal}`;
  totalEl.textContent = `Rs. ${total}`;
};

const updatePaymentSelection = (option) => {
  document.querySelectorAll('.payment-option').forEach(item => item.classList.remove('selected'));
  option.classList.add('selected');
  option.querySelector('input').checked = true;

  const bankSelection = document.getElementById('bankSelection');
  bankSelection.style.display = option.dataset.payment === 'bank_transfer' ? 'block' : 'none';
};

const placeOrder = async () => {
  const user = getCurrentUser();
  if (!user || user.role !== 'customer') {
    showNotification('Only customers can place orders.', 'error');
    setTimeout(() => {
      window.location.href = user ? getDashboardPath(user.role) : 'login.html';
    }, 1200);
    return;
  }

  const cart = getCart();
  const submitBtn = document.getElementById('placeOrderBtn');
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

  try {
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    const bankName = document.getElementById('bankName').value;

    if (paymentMethod === 'bank_transfer' && !bankName) {
      throw new Error('Please select a bank for bank transfer');
    }

    const response = await api.orders.createOrder({
      items: cart.map(item => ({
        food: item._id,
        quantity: item.quantity,
      })),
      deliveryAddress: getCheckoutDeliveryAddress(),
      paymentMethod,
      bankName,
      notes: document.getElementById('notes').value.trim(),
    });

    if (response.success) {
      clearCart();
      updateCartCount();
      showNotification(`Order ${response.data.orderNumber} placed successfully!`);
      setTimeout(() => {
        window.location.href = 'customer-dashboard.html';
      }, 1200);
    }
  } catch (error) {
    showNotification(error.message || 'Failed to place order', 'error');
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-check-circle"></i> Place Order';
  }
};

const initCheckoutPage = async () => {
  const checkoutForm = document.getElementById('checkoutForm');
  if (!checkoutForm) return;

  loadCheckoutSummary();
  updateCartCount();

  document.querySelectorAll('.payment-option').forEach(option => {
    option.addEventListener('click', () => updatePaymentSelection(option));
  });

  if (isLoggedIn()) {
    try {
      const response = await api.auth.getProfile();
      const user = response.data;
      saveAuthData({
        ...getCurrentUser(),
        ...user,
        token: localStorage.getItem('token'),
      });

      document.getElementById('fullName').value = user.fullName || '';
      document.getElementById('phone').value = user.phoneNumber || '';
      document.getElementById('department').value = user.department || '';
    } catch (error) {
      console.error('Failed to load checkout profile:', error);
    }
  }

  checkoutForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!isLoggedIn()) {
      showNotification('Please login to place an order', 'error');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1200);
      return;
    }

    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

    if (paymentMethod !== 'cash') {
      document.getElementById('mockPaymentAmount').value = document.getElementById('totalAmount').textContent;
      document.getElementById('paymentModal').classList.add('active');
      return;
    }

    await placeOrder();
  });

  document.getElementById('confirmPayment').addEventListener('click', async () => {
    document.getElementById('paymentModal').classList.remove('active');
    await placeOrder();
  });

  document.getElementById('cancelPayment').addEventListener('click', () => {
    document.getElementById('paymentModal').classList.remove('active');
  });
};

document.addEventListener('DOMContentLoaded', initCheckoutPage);
