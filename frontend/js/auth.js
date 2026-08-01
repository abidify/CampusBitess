/**
 * Authentication JavaScript - Handles login, register, and auth state
 */

// Check if user is logged in
const isLoggedIn = () => {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  return Boolean(token && user);
};

// Get current user
const getCurrentUser = () => {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch (error) {
    clearAuthData();
    return null;
  }
};

// Save auth data
const saveAuthData = (data) => {
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data));
};

const getDashboardPath = (role) => {
  switch (role) {
    case 'customer':
      return 'customer-dashboard.html';
    case 'delivery':
      return 'delivery-dashboard.html';
    case 'admin':
      return 'admin-panel.html';
    default:
      return 'index.html';
  }
};

// Clear auth data (logout)
const clearAuthData = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('cart');
};

// Redirect based on role
const redirectByRole = (role) => {
  window.location.href = getDashboardPath(role);
};

// Update navbar based on auth state
const updateNavbar = () => {
  const navbarActions = document.querySelectorAll('.navbar-actions');
  const navbarLinks = document.querySelector('.navbar-links');
  if (!navbarActions.length || !navbarLinks) return;

  const user = getCurrentUser();
  const loggedIn = isLoggedIn() && user;

  navbarActions.forEach(container => {
    if (loggedIn) {
      container.innerHTML = `
        <div class="user-profile">
          <img src="assets/images/default-avatar.png" alt="${user.fullName}">
          <span>${user.fullName.split(' ')[0]}</span>
          <div class="dropdown-menu">
            <a href="${getDashboardPath(user.role)}"><i class="fas fa-tachometer-alt"></i> Dashboard</a>
            <a href="#" onclick="handleLogout(event)"><i class="fas fa-sign-out-alt"></i> Logout</a>
          </div>
        </div>
      `;
    } else {
      container.innerHTML = `
        <a href="login.html" class="btn btn-outline">Login</a>
        <a href="register.html" class="btn btn-primary">Register</a>
      `;
    }
  });

  // Update mobile menu items
  const mobileOnlyItems = navbarLinks.querySelectorAll('.mobile-only');
  if (loggedIn) {
    // Replace Login/Register with Dashboard/Logout in mobile menu
    mobileOnlyItems.forEach((item, index) => {
      if (index === 0) {
        item.innerHTML = `<a href="${getDashboardPath(user.role)}"><i class="fas fa-tachometer-alt"></i> Dashboard</a>`;
      } else if (index === 1) {
        item.innerHTML = `<a href="#" onclick="handleLogout(event)" class="btn btn-secondary"><i class="fas fa-sign-out-alt"></i> Logout</a>`;
      }
    });
  } else {
    // Reset to Login/Register
    mobileOnlyItems.forEach((item, index) => {
      if (index === 0) {
        item.innerHTML = `<a href="login.html">Login</a>`;
      } else if (index === 1) {
        item.innerHTML = `<a href="register.html" class="btn btn-primary">Register</a>`;
      }
    });
  }
};

// Handle logout
const handleLogout = (event) => {
  if (event) event.preventDefault();
  clearAuthData();
  window.location.href = 'index.html';
};

// Protect routes - redirect if not logged in or wrong role
const protectRoute = (allowedRoles = []) => {
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return false;
  }

  const user = getCurrentUser();
  if (!user) {
    clearAuthData();
    window.location.href = 'login.html';
    return false;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    window.location.href = 'index.html';
    return false;
  }

  return true;
};

// Show error message
const showError = (elementId, message) => {
  const errorElement = document.getElementById(elementId);
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.style.display = 'flex';
  }
};

// Hide error message
const hideError = (elementId) => {
  const errorElement = document.getElementById(elementId);
  if (errorElement) {
    errorElement.style.display = 'none';
  }
};

// Show loading state on button
const setButtonLoading = (button, isLoading) => {
  if (isLoading) {
    button.disabled = true;
    button.dataset.originalText = button.textContent;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
  } else {
    button.disabled = false;
    button.textContent = button.dataset.originalText || button.textContent;
  }
};

// Handle Login Form
const initLoginForm = () => {
  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;

  document.querySelectorAll('.demo-login-btn').forEach(button => {
    button.addEventListener('click', () => {
      document.getElementById('email').value = button.dataset.email || '';
      document.getElementById('password').value = button.dataset.password || '';
    });
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const submitBtn = loginForm.querySelector('button[type="submit"]');

    // Validation
    hideError('loginError');

    if (!email || !password) {
      showError('loginError', 'Please enter both email and password');
      return;
    }

    setButtonLoading(submitBtn, true);

    try {
      const response = await api.auth.login({ email, password });

      if (response.success) {
        saveAuthData(response.data);
        updateNavbar();
        redirectByRole(response.data.role);
      }
    } catch (error) {
      showError('loginError', error.message || 'Invalid email or password');
    } finally {
      setButtonLoading(submitBtn, false);
    }
  });
};

// Handle Register Form
const initRegisterForm = () => {
  const registerForm = document.getElementById('registerForm');
  if (!registerForm) return;

  // Show/hide availability checkbox based on role selection
  const roleInputs = document.querySelectorAll('input[name="role"]');
  const availabilitySection = document.getElementById('availabilitySection');

  roleInputs.forEach(input => {
    input.addEventListener('change', () => {
      if (input.value === 'delivery' && input.checked) {
        availabilitySection.style.display = 'block';
      } else if (input.value === 'customer' && input.checked) {
        availabilitySection.style.display = 'none';
      }
    });
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phoneNumber = document.getElementById('phoneNumber').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const department = document.getElementById('department').value.trim();
    const role = document.querySelector('input[name="role"]:checked')?.value;
    const isAvailable = document.getElementById('isAvailable')?.checked || false;
    const submitBtn = registerForm.querySelector('button[type="submit"]');

    // Validation
    hideError('registerError');

    if (!fullName || !email || !phoneNumber || !password || !department || !role) {
      showError('registerError', 'Please fill in all required fields');
      return;
    }

    if (password !== confirmPassword) {
      showError('registerError', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      showError('registerError', 'Password must be at least 6 characters');
      return;
    }

    if (!/^[0-9]{11}$/.test(phoneNumber)) {
      showError('registerError', 'Please enter a valid 11-digit phone number');
      return;
    }

    setButtonLoading(submitBtn, true);

    try {
      const response = await api.auth.register({
        fullName,
        email,
        phoneNumber,
        password,
        department,
        role,
        isAvailable,
      });

      if (response.success) {
        saveAuthData(response.data);
        showSuccessMessage('Registration successful! Redirecting...');
        setTimeout(() => redirectByRole(response.data.role), 1500);
      }
    } catch (error) {
      showError('registerError', error.message || 'Registration failed');
    } finally {
      setButtonLoading(submitBtn, false);
    }
  });
};

// Show success message
const showSuccessMessage = (message) => {
  const errorElement = document.getElementById('registerError') || document.getElementById('loginError');
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.style.display = 'flex';
    errorElement.style.backgroundColor = '#d4edda';
    errorElement.style.color = '#155724';
    errorElement.style.borderColor = '#c3e6cb';
  }
};

// Toggle password visibility
const initPasswordToggle = () => {
  const toggleBtns = document.querySelectorAll('.toggle-password');
  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (input.type === 'password') {
        input.type = 'text';
        btn.classList.remove('fa-eye');
        btn.classList.add('fa-eye-slash');
      } else {
        input.type = 'password';
        btn.classList.remove('fa-eye-slash');
        btn.classList.add('fa-eye');
      }
    });
  });
};

// Pre-select role from URL parameter
const preselectRole = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const role = urlParams.get('role');
  if (role) {
    const roleInput = document.querySelector(`input[name="role"][value="${role}"]`);
    if (roleInput) {
      roleInput.checked = true;
      roleInput.dispatchEvent(new Event('change'));
    }
  }
};

// Mobile Menu Toggle Logic
const initMobileMenu = () => {
  const toggle = document.querySelector('.mobile-toggle');
  const links = document.querySelector('.navbar-links');
  const actions = document.querySelector('.navbar-actions');
  const navbar = document.querySelector('.navbar');

  if (!toggle || !links || !actions) return;

  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    links.classList.toggle('active');
    actions.classList.toggle('active');
    
    // Disable scrolling when menu is open
    if (links.classList.contains('active')) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  });

  // Close menu when clicking a link
  const navLinks = document.querySelectorAll('.navbar-links a');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('active');
      links.classList.remove('active');
      actions.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // Close menu when resizing beyond mobile
  window.addEventListener('resize', () => {
    if (window.innerWidth > 992) {
      toggle.classList.remove('active');
      links.classList.remove('active');
      actions.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
};

// Initialize auth functionality
document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();
  initLoginForm();
  initRegisterForm();
  initPasswordToggle();
  preselectRole();
  initMobileMenu();
});

window.isLoggedIn = isLoggedIn;
window.getCurrentUser = getCurrentUser;
window.saveAuthData = saveAuthData;
window.clearAuthData = clearAuthData;
window.redirectByRole = redirectByRole;
window.updateNavbar = updateNavbar;
window.handleLogout = handleLogout;
window.protectRoute = protectRoute;
window.showError = showError;
window.hideError = hideError;
window.setButtonLoading = setButtonLoading;
window.showSuccessMessage = showSuccessMessage;
window.getDashboardPath = getDashboardPath;
