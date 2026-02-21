// ================= REGISTER GSAP PLUGINS =================
gsap.registerPlugin(ScrollTrigger);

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
    
    // Initialize GSAP animations after DOM is ready
    initAnimations();
    
    // Initialize back to top button
    const backToTop = document.querySelector('.back-to-top');
    if (backToTop) {
        backToTop.style.opacity = '0';
        backToTop.style.visibility = 'hidden';
        backToTop.style.transition = 'opacity 0.3s, visibility 0.3s';
    }
});

// Initialize all GSAP animations
function initAnimations() {
    // Hero Parallax
    gsap.to(".about-hero", {
        backgroundPosition: "50% 100%",
        ease: "none",
        scrollTrigger: {
            trigger: ".about-hero",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });

    // Mission/Vision Cards Stagger
    gsap.from(".mv-card", {
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        scrollTrigger: {
            trigger: ".mv-card",
            start: "top 85%",
        }
    });

    // Timeline Animation
    const timelineContainers = document.querySelectorAll(".timeline-container");

    timelineContainers.forEach((container, index) => {
        // Set initial state
        gsap.set(container, {
            opacity: 0,
            x: index % 2 === 0 ? -50 : 50,
            y: 20
        });

        // Animate in
        gsap.to(container, {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.8,
            delay: index * 0.2,
            ease: "power3.out",
            scrollTrigger: {
                trigger: container,
                start: "top 85%",
                toggleActions: "play none none reverse"
            }
        });
    });

    // Bento Grid Items
    gsap.from(".bento-item", {
        scale: 0.9,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        scrollTrigger: {
            trigger: ".bento-grid",
            start: "top 80%",
        }
    });

    // Core Values Flip
    gsap.from(".value-card", {
        rotationX: 90,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        scrollTrigger: {
            trigger: ".value-card",
            start: "top 85%",
        }
    });
}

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
                <img src="${item.image || 'https://placehold.co/80x80/1a1a1a/f5d27b?text=Art'}" alt="${item.title}">
            </div>
            <div class="cart-item-details">
                <div>
                    <h6 class="cart-item-title">${item.title || 'Artwork'}</h6>
                    <p class="cart-item-artist">by ${item.artist || 'Artist'}</p>
                </div>
                <div class="cart-item-price">$${((item.price || 0) * item.quantity).toLocaleString()}</div>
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
    const subtotal = cart.reduce((sum, item) => sum + ((item.price || 0) * item.quantity), 0);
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

// Smooth scroll to top
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Show/hide back to top button based on scroll
window.addEventListener('scroll', function () {
    const backToTop = document.querySelector('.back-to-top');
    if (backToTop) {
        if (window.pageYOffset > 300) {
            backToTop.style.opacity = '1';
            backToTop.style.visibility = 'visible';
        } else {
            backToTop.style.opacity = '0';
            backToTop.style.visibility = 'hidden';
        }
    }
});
