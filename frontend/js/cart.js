/**
 * Cart Management JavaScript - Handles shopping cart functionality
 */

// Cart key for localStorage
const CART_KEY = 'cart';

// Get cart from localStorage
const getCart = () => {
  const cart = localStorage.getItem(CART_KEY);
  return cart ? JSON.parse(cart) : [];
};

// Save cart to localStorage
const saveCart = (cart) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
};

// Clear cart
const clearCart = () => {
  localStorage.removeItem(CART_KEY);
};

// Add item to cart
const addToCart = (foodItem) => {
  const cart = getCart();
  const existingItem = cart.find(item => item._id === foodItem._id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      _id: foodItem._id,
      name: foodItem.name,
      price: foodItem.price,
      image: foodItem.image,
      quantity: 1,
    });
  }

  saveCart(cart);
  updateCartCount();
  showNotification(`${foodItem.name} added to cart!`);
};

// Remove item from cart
const removeFromCart = (foodId) => {
  let cart = getCart();
  cart = cart.filter(item => item._id !== foodId);
  saveCart(cart);
  updateCartCount();
  renderCart();
};

// Update item quantity
const updateQuantity = (foodId, quantity) => {
  const cart = getCart();
  const item = cart.find(item => item._id === foodId);

  if (item) {
    if (quantity <= 0) {
      removeFromCart(foodId);
      return;
    }
    item.quantity = quantity;
    saveCart(cart);
    updateCartCount();
    renderCart();
  }
};

// Get cart total
const getCartTotal = () => {
  const cart = getCart();
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
};

// Get cart item count
const getCartItemCount = () => {
  const cart = getCart();
  return cart.reduce((count, item) => count + item.quantity, 0);
};

// Update cart count badge in navbar
const updateCartCount = () => {
  const cartCountElements = document.querySelectorAll('.cart-count');
  const count = getCartItemCount();

  cartCountElements.forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'flex' : 'none';
  });
};

// Show notification
const showNotification = (message, type = 'success') => {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
    <span>${message}</span>
  `;

  // Add styles
  notification.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background-color: ${type === 'success' ? '#28a745' : '#dc3545'};
    color: white;
    padding: 15px 25px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 10px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 9999;
    animation: slideIn 0.3s ease;
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
};

// Render cart items
const renderCart = () => {
  const cartContainer = document.getElementById('cartItems');
  const cartSummary = document.getElementById('cartSummary');

  if (!cartContainer) return;

  const cart = getCart();

  if (cart.length === 0) {
    cartContainer.innerHTML = `
      <div class="empty-cart">
        <i class="fas fa-shopping-cart"></i>
        <h3>Your cart is empty</h3>
        <p>Browse our menu and add some delicious food!</p>
        <a href="menu.html" class="btn btn-primary">Browse Menu</a>
      </div>
    `;
    if (cartSummary) cartSummary.style.display = 'none';
    return;
  }

  cartContainer.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item._id}">
      <div class="cart-item-image">
        <img src="${item.image}" alt="${item.name}">
      </div>
      <div class="cart-item-details">
        <h4>${item.name}</h4>
        <p class="cart-item-price">Rs. ${item.price}</p>
      </div>
      <div class="cart-item-quantity">
        <button class="qty-btn minus" onclick="updateQuantity('${item._id}', ${item.quantity - 1})">
          <i class="fas fa-minus"></i>
        </button>
        <span>${item.quantity}</span>
        <button class="qty-btn plus" onclick="updateQuantity('${item._id}', ${item.quantity + 1})">
          <i class="fas fa-plus"></i>
        </button>
      </div>
      <div class="cart-item-total">
        <p>Rs. ${item.price * item.quantity}</p>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart('${item._id}')">
        <i class="fas fa-trash"></i>
      </button>
    </div>
  `).join('');

  // Update summary
  if (cartSummary) {
    cartSummary.style.display = 'block';
    const subtotal = getCartTotal();
    const deliveryFee = 50;
    const total = subtotal + deliveryFee;

    document.getElementById('subtotal').textContent = `Rs. ${subtotal}`;
    document.getElementById('deliveryFee').textContent = `Rs. ${deliveryFee}`;
    document.getElementById('totalAmount').textContent = `Rs. ${total}`;
  }
};

// Initialize add to cart buttons
const initAddToCartButtons = () => {
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const foodId = btn.dataset.id;
      const foodCard = btn.closest('.food-card');
      
      // Extract food data from DOM
      const name = foodCard.querySelector('h3').textContent;
      const priceText = foodCard.querySelector('.food-price').textContent;
      const price = parseInt(priceText.replace('Rs. ', ''));
      const image = foodCard.querySelector('img').src;

      const foodItem = {
        _id: foodId,
        name: name,
        price: price,
        image: image
      };

      addToCart(foodItem);
    });
  });
};

// Initialize direct order buttons
const initDirectOrderButtons = () => {
  document.querySelectorAll('.direct-order-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const foodId = btn.dataset.id;

      try {
        const response = await api.food.getFoodById(foodId);
        if (response.success) {
          clearCart();
          addToCart(response.data);
          window.location.href = 'checkout.html';
        }
      } catch (error) {
        showNotification('Failed to process order', 'error');
      }
    });
  });
};

// Initialize cart page
const initCartPage = () => {
  renderCart();

  // Proceed to checkout button
  const checkoutBtn = document.getElementById('proceedToCheckout');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (!isLoggedIn()) {
        showNotification('Please login to proceed', 'error');
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 1500);
        return;
      }
      window.location.href = 'checkout.html';
    });
  }
};

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  initAddToCartButtons();
  initDirectOrderButtons();
  initCartPage();
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

window.getCart = getCart;
window.saveCart = saveCart;
window.clearCart = clearCart;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.getCartTotal = getCartTotal;
window.getCartItemCount = getCartItemCount;
window.updateCartCount = updateCartCount;
window.showNotification = showNotification;
window.renderCart = renderCart;
window.initAddToCartButtons = initAddToCartButtons;
window.initDirectOrderButtons = initDirectOrderButtons;
