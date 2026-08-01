let catalogFoods = [];
let activeCategory = 'all';
let activeSearch = '';

const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const resolveImage = (imagePath = '') => {
  if (!imagePath) {
    return 'assets/images/default-avatar.png';
  }

  if (/^https?:\/\//i.test(imagePath) || imagePath.startsWith('assets/')) {
    return imagePath;
  }

  return imagePath;
};

const createFoodCard = (food, { showDirectOrder = true } = {}) => `
  <div class="food-card">
    <div class="food-card-image">
      <img src="${resolveImage(food.image)}" alt="${escapeHtml(food.name)}">
      <span class="food-card-badge">${escapeHtml(food.category)}</span>
    </div>
    <div class="food-card-content">
      <h3>${escapeHtml(food.name)}</h3>
      <p>${escapeHtml(food.description)}</p>
      <div class="food-card-footer">
        <span class="food-price">Rs. ${food.price}</span>
        <div class="food-actions">
          ${showDirectOrder ? `<button class="btn-direct direct-order-btn" data-id="${food._id}">Order Now</button>` : ''}
          <button class="btn btn-primary btn-sm add-to-cart-btn" data-id="${food._id}">
            <i class="fas fa-cart-plus"></i>${showDirectOrder ? '' : ' Add'}
          </button>
        </div>
      </div>
    </div>
  </div>
`;

const attachCatalogActions = () => {
  initAddToCartButtons();
  initDirectOrderButtons();
};

const renderMenuFoods = () => {
  const container = document.getElementById('menuFoods');
  if (!container) return;

  const filteredFoods = catalogFoods.filter(food => {
    const matchesCategory = activeCategory === 'all' || food.category === activeCategory;
    const matchesSearch = !activeSearch
      || food.name.toLowerCase().includes(activeSearch)
      || food.description.toLowerCase().includes(activeSearch);
    return matchesCategory && matchesSearch;
  });

  if (filteredFoods.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <i class="fas fa-utensils"></i>
        <h3>No food matched your search</h3>
        <p>Try another keyword or category.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filteredFoods.map(food => createFoodCard(food)).join('');
  attachCatalogActions();
};

const initMenuPage = async () => {
  const container = document.getElementById('menuFoods');
  if (!container) return;

  container.innerHTML = `
    <div class="empty-state" style="grid-column: 1 / -1;">
      <i class="fas fa-spinner fa-spin"></i>
      <h3>Loading menu</h3>
      <p>Please wait while we fetch the latest food items.</p>
    </div>
  `;

  try {
    const response = await api.food.getAllFoods({ available: true });
    catalogFoods = response.data || [];
    renderMenuFoods();
  } catch (error) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <i class="fas fa-exclamation-circle"></i>
        <h3>Could not load menu</h3>
        <p>${escapeHtml(error.message || 'Please make sure the backend server is running.')}</p>
      </div>
    `;
  }

  document.querySelectorAll('.category-btn').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      activeCategory = button.dataset.category || 'all';
      renderMenuFoods();
    });
  });

  const searchInput = document.getElementById('searchFood');
  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      activeSearch = event.target.value.trim().toLowerCase();
      renderMenuFoods();
    });
  }
};

const initHomePage = async () => {
  const container = document.getElementById('popularFoods');
  if (!container) return;

  try {
    const response = await api.food.getAllFoods({ available: true });
    const foods = (response.data || [])
      .sort((left, right) => (right.totalOrders || 0) - (left.totalOrders || 0))
      .slice(0, 4);

    if (foods.length === 0) {
      return;
    }

    container.innerHTML = foods.map(food => createFoodCard(food, { showDirectOrder: false })).join('');
    attachCatalogActions();
  } catch (error) {
    console.error('Failed to load home page foods:', error);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initHomePage();
  initMenuPage();
});
