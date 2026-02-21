// ================= FIXED NAVBAR SCROLL EFFECT =================
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('mainNavbar');
    const filterBar = document.getElementById('filterBar');

    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
        if (filterBar) filterBar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
        if (filterBar) filterBar.classList.remove('scrolled');
    }
});

// Add active class to nav links on click
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function () {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        this.classList.add('active');
    });
});

// ================= SHOPPING CART FUNCTIONALITY =================
let cart = JSON.parse(localStorage.getItem('galleriaCart')) || [];

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', function () {
    updateCartUI();
    updateCartCount();
});

// Add item to cart
function addToCart(painting) {
    const existingItem = cart.find(item => item.id === painting.id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...painting,
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();
    updateCartCount();

    // Open cart sidebar
    const cartSidebar = new bootstrap.Offcanvas(document.getElementById('cartSidebar'));
    cartSidebar.show();
}

// Remove item from cart
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartUI();
    updateCartCount();
}

// Update item quantity
function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            saveCart();
            updateCartUI();
            updateCartCount();
        }
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('galleriaCart', JSON.stringify(cart));
}

// Update cart UI
function updateCartUI() {
    const cartItemsContainer = document.getElementById('cartItems');
    const emptyCart = document.getElementById('emptyCart');
    const cartFooter = document.getElementById('cartFooter');

    if (cart.length === 0) {
        emptyCart.style.display = 'flex';
        cartItemsContainer.innerHTML = '';
        cartFooter.style.display = 'none';
        return;
    }

    emptyCart.style.display = 'none';
    cartFooter.style.display = 'block';

    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.title}">
            </div>
            <div class="cart-item-details">
                <div>
                    <h6 class="cart-item-title">${item.title}</h6>
                    <p class="cart-item-artist">by ${item.artist}</p>
                </div>
                <div class="cart-item-price">$${(item.price * item.quantity).toLocaleString()}</div>
            </div>
            <div class="cart-item-actions">
                <button class="btn-delete-item" onclick="removeFromCart(${item.id})" title="Remove item">
                    <i class="fas fa-trash-alt"></i>
                </button>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="qty-value">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    updateTotal();
}

// Update total price
function updateTotal() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('subtotal').textContent = `$${subtotal.toLocaleString()}`;
    document.getElementById('totalPrice').textContent = `$${subtotal.toLocaleString()}`;
}

// Update navbar cart count
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('.cart-count');

    cartCountElements.forEach(el => {
        el.textContent = count;
        if (count > 0) {
            el.classList.add('bounce');
            setTimeout(() => el.classList.remove('bounce'), 500);
        }
    });
}

// Place order
function placeOrder() {
    if (cart.length === 0) return;

    // Close cart sidebar
    const cartSidebar = bootstrap.Offcanvas.getInstance(document.getElementById('cartSidebar'));
    if (cartSidebar) cartSidebar.hide();

    // Show success modal
    setTimeout(() => {
        const orderModal = new bootstrap.Modal(document.getElementById('orderModal'));
        orderModal.show();
    }, 300);
}

// Clear cart after order
function clearCart() {
    cart = [];
    saveCart();
    updateCartUI();
    updateCartCount();
}

// ================= FILTER DROPDOWNS =================
document.querySelectorAll('.filter-dropdown').forEach(dropdown => {
    const btn = dropdown.querySelector('.filter-btn');
    const options = dropdown.querySelectorAll('.filter-option');

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        // Close other dropdowns
        document.querySelectorAll('.filter-dropdown').forEach(d => {
            if (d !== dropdown) d.classList.remove('active');
        });
        dropdown.classList.toggle('active');
    });

    options.forEach(option => {
        option.addEventListener('click', () => {
            const filterType = btn.dataset.filter;
            const value = option.dataset.value;
            const text = option.textContent;

            // Update active state
            options.forEach(o => o.classList.remove('active'));
            option.classList.add('active');

            // Update button text
            if (value !== 'all') {
                btn.querySelector('span').textContent = text;
                addActiveFilter(filterType, text, value);
            } else {
                btn.querySelector('span').textContent = getDefaultText(filterType);
                removeActiveFilter(filterType);
            }

            // Apply filters
            applyFilters();
            dropdown.classList.remove('active');
        });
    });
});

// Close dropdowns when clicking outside
document.addEventListener('click', () => {
    document.querySelectorAll('.filter-dropdown').forEach(d => d.classList.remove('active'));
});

function getDefaultText(type) {
    const defaults = {
        'category': 'Category',
        'surface': 'Surface',
        'price': 'Price'
    };
    return defaults[type] || 'Filter';
}

// ================= ACTIVE FILTERS =================
let activeFilters = {
    category: null,
    surface: null,
    price: null,
    search: ''
};

function addActiveFilter(type, text, value) {
    activeFilters[type] = value;
    renderActiveFilters();
}

function removeActiveFilter(type) {
    activeFilters[type] = null;
    renderActiveFilters();
}

function clearAllFilters() {
    activeFilters = {
        category: null,
        surface: null,
        price: null,
        search: ''
    };

    // Reset all dropdowns
    document.querySelectorAll('.filter-dropdown').forEach(dropdown => {
        const btn = dropdown.querySelector('.filter-btn');
        const filterType = btn.dataset.filter;
        const options = dropdown.querySelectorAll('.filter-option');

        options.forEach(o => o.classList.remove('active'));
        options[0].classList.add('active');
        btn.querySelector('span').textContent = getDefaultText(filterType);
    });

    // Clear search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = '';

    renderActiveFilters();
    applyFilters();
}

function renderActiveFilters() {
    const container = document.getElementById('activeFilters');
    if (!container) return;

    container.innerHTML = '';

    Object.entries(activeFilters).forEach(([type, value]) => {
        if (value && type !== 'search') {
            const tag = document.createElement('div');
            tag.className = 'filter-tag';
            tag.innerHTML = `
                ${type}: ${value}
                <button onclick="clearFilter('${type}')"><i class="fas fa-times"></i></button>
            `;
            container.appendChild(tag);
        }
    });

    // Add clear all button if there are active filters
    if (Object.values(activeFilters).some(v => v !== null && v !== '')) {
        const clearAll = document.createElement('div');
        clearAll.className = 'filter-tag clear-all';
        clearAll.innerHTML = `
            Clear All
            <button onclick="clearAllFilters()"><i class="fas fa-times"></i></button>
        `;
        container.appendChild(clearAll);
    }
}

function clearFilter(type) {
    activeFilters[type] = null;

    const dropdownBtn = document.querySelector(`[data-filter="${type}"]`);
    if (dropdownBtn) {
        const dropdown = dropdownBtn.closest('.filter-dropdown');
        if (dropdown) {
            const options = dropdown.querySelectorAll('.filter-option');
            options.forEach(o => o.classList.remove('active'));
            options[0].classList.add('active');
            dropdown.querySelector('.filter-btn span').textContent = getDefaultText(type);
        }
    }

    renderActiveFilters();
    applyFilters();
}

// ================= SEARCH =================
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        activeFilters.search = e.target.value.toLowerCase();
        applyFilters();
    });
}

// ================= APPLY FILTERS =================
function applyFilters() {
    const cards = document.querySelectorAll('.painting-card');
    let visibleCount = 0;

    cards.forEach(card => {
        const category = card.dataset.category;
        const surface = card.dataset.surface;
        const price = parseFloat(card.dataset.price);
        const title = card.querySelector('.card-title')?.textContent.toLowerCase() || '';
        const artist = card.querySelector('.card-artist')?.textContent.toLowerCase() || '';

        let matches = true;

        // Category filter
        if (activeFilters.category && activeFilters.category !== 'all' && category !== activeFilters.category) {
            matches = false;
        }

        // Surface filter
        if (activeFilters.surface && activeFilters.surface !== 'all' && surface !== activeFilters.surface) {
            matches = false;
        }

        // Price filter
        if (activeFilters.price && activeFilters.price !== 'all') {
            const priceRange = activeFilters.price;
            if (priceRange === '0-50' && price > 50) matches = false;
            else if (priceRange === '50-100' && (price < 50 || price > 100)) matches = false;
            else if (priceRange === '100-250' && (price < 100 || price > 250)) matches = false;
            else if (priceRange === '250-500' && (price < 250 || price > 500)) matches = false;
            else if (priceRange === '500+' && price < 500) matches = false;
        }

        // Search filter
        if (activeFilters.search && !title.includes(activeFilters.search) && !artist.includes(activeFilters.search)) {
            matches = false;
        }

        if (matches) {
            card.classList.remove('hidden');
            visibleCount++;
        } else {
            card.classList.add('hidden');
        }
    });

    updateResultsCount(visibleCount, cards.length);
}

function updateResultsCount(visible, total) {
    const resultsText = visible === total
        ? `Showing all ${total} paintings`
        : `Showing ${visible} of ${total} paintings`;
    const resultsElement = document.getElementById('resultsCount');
    if (resultsElement) {
        resultsElement.textContent = resultsText;
    }
}

// ================= VIEW TOGGLE =================
document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const grid = document.getElementById('paintingsGrid');
        if (grid) {
            if (btn.dataset.view === 'list') {
                grid.classList.add('list-view');
            } else {
                grid.classList.remove('list-view');
            }
        }
    });
});

// ================= SORTING =================
const sortSelect = document.getElementById('sortSelect');
if (sortSelect) {
    sortSelect.addEventListener('change', function () {
        const grid = document.getElementById('paintingsGrid');
        const cards = Array.from(grid.querySelectorAll('.painting-card:not(.hidden)'));

        cards.sort((a, b) => {
            switch (this.value) {
                case 'price-low':
                    return parseFloat(a.dataset.price) - parseFloat(b.dataset.price);
                case 'price-high':
                    return parseFloat(b.dataset.price) - parseFloat(a.dataset.price);
                case 'name':
                    const titleA = a.querySelector('.card-title').textContent;
                    const titleB = b.querySelector('.card-title').textContent;
                    return titleA.localeCompare(titleB);
                default:
                    return 0;
            }
        });

        // Reorder the cards in the DOM
        cards.forEach(card => grid.appendChild(card));
    });
}

// ================= QUICK VIEW MODAL =================
function openQuickView(title, image, price, medium, size, category, surface) {
    const modal = document.getElementById('quickViewModal');
    if (!modal) return;

    // Set modal content
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalImage').src = image;
    document.getElementById('modalPrice').textContent = price;
    document.getElementById('modalMedium').textContent = medium;
    document.getElementById('modalSize').textContent = size;
    document.getElementById('modalCategory').textContent = category.charAt(0).toUpperCase() + category.slice(1);
    document.getElementById('modalSurface').textContent = surface.charAt(0).toUpperCase() + surface.slice(1);

    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeQuickView() {
    const modal = document.getElementById('quickViewModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Close modal on outside click
const modal = document.getElementById('quickViewModal');
if (modal) {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeQuickView();
        }
    });
}

// Close on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeQuickView();
    }
});

// ================= FILTER FUNCTIONS =================
function filterByCategory(category) {
    const filterBar = document.getElementById('filterBar');
    if (filterBar) {
        filterBar.scrollIntoView({ behavior: 'smooth' });
    }

    setTimeout(() => {
        const categoryBtn = document.querySelector('[data-filter="category"]');
        if (!categoryBtn) return;

        const dropdown = categoryBtn.closest('.filter-dropdown');
        if (!dropdown) return;

        const options = dropdown.querySelectorAll('.filter-option');
        const btn = dropdown.querySelector('.filter-btn');

        options.forEach(o => {
            o.classList.remove('active');
            if (o.dataset.value === category) {
                o.classList.add('active');
                btn.querySelector('span').textContent = o.textContent;
                activeFilters.category = category;
                renderActiveFilters();
            }
        });

        applyFilters();
    }, 500);
}

function filterBySurface(surface) {
    const filterBar = document.getElementById('filterBar');
    if (filterBar) {
        filterBar.scrollIntoView({ behavior: 'smooth' });
    }

    setTimeout(() => {
        const surfaceBtn = document.querySelector('[data-filter="surface"]');
        if (!surfaceBtn) return;

        const dropdown = surfaceBtn.closest('.filter-dropdown');
        if (!dropdown) return;

        const options = dropdown.querySelectorAll('.filter-option');
        const btn = dropdown.querySelector('.filter-btn');

        options.forEach(o => {
            o.classList.remove('active');
            if (o.dataset.value === surface) {
                o.classList.add('active');
                btn.querySelector('span').textContent = o.textContent;
                activeFilters.surface = surface;
                renderActiveFilters();
            }
        });

        applyFilters();
    }, 500);
}

// ================= ADD TO CART BUTTONS =================
document.querySelectorAll('.add-cart-btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
        e.stopPropagation();

        // Get painting details from the card
        const card = this.closest('.painting-card');
        const title = card.querySelector('.card-title').textContent;
        const artist = card.querySelector('.card-artist').textContent.replace('by ', '');
        const priceText = card.querySelector('.card-price').textContent;
        const price = parseFloat(priceText.replace('$', '').replace(',', ''));
        const image = card.querySelector('.card-image').src;

        // Generate unique ID based on title
        const id = title.toLowerCase().replace(/\s+/g, '-');

        // Add to cart
        addToCart({
            id: id,
            title: title,
            artist: artist,
            price: price,
            image: image
        });

        // Visual feedback
        this.innerHTML = '<i class="fas fa-check"></i>';
        this.style.background = '#4CAF50';
        this.style.borderColor = '#4CAF50';

        // Reset after 2 seconds
        setTimeout(() => {
            this.innerHTML = '<i class="fas fa-shopping-bag"></i>';
            this.style.background = '';
            this.style.borderColor = '';
        }, 2000);
    });
});

// Add to cart from quick view modal
document.querySelector('.modal-actions .btn-primary')?.addEventListener('click', function () {
    const title = document.getElementById('modalTitle').textContent;
    const priceText = document.getElementById('modalPrice').textContent;
    const price = parseFloat(priceText.replace('$', '').replace(',', ''));
    const image = document.getElementById('modalImage').src;
    const artist = document.getElementById('modalArtist')?.textContent.replace('by ', '') || 'Unknown Artist';

    const id = title.toLowerCase().replace(/\s+/g, '-');

    addToCart({
        id: id,
        title: title,
        artist: artist,
        price: price,
        image: image
    });

    closeQuickView();
});



// ================= SCROLL TO TOP =================
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// ================= INITIALIZE =================
document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.painting-card');
    const resultsElement = document.getElementById('resultsCount');
    if (resultsElement) {
        resultsElement.textContent = `Showing all ${cards.length} paintings`;
    }

    // Fix for modal images - ensure all images load
    document.querySelectorAll('.quick-view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
        });
    });
});

// Make functions globally available
window.openQuickView = openQuickView;
window.closeQuickView = closeQuickView;
window.filterByCategory = filterByCategory;
window.filterBySurface = filterBySurface;
window.clearAllFilters = clearAllFilters;
window.clearFilter = clearFilter;
window.scrollToTop = scrollToTop;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.placeOrder = placeOrder;
window.clearCart = clearCart;

