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

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Show/hide back to top button based on scroll
window.addEventListener('scroll', function () {
    const backToTop = document.querySelector('.back-to-top');
    if (window.pageYOffset > 300) {
        backToTop.style.opacity = '1';
        backToTop.style.visibility = 'visible';
    } else {
        backToTop.style.opacity = '0';
        backToTop.style.visibility = 'hidden';
    }
});
