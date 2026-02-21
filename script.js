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


// Hero Slider JS (unchanged)
const slides = document.querySelectorAll('.hero .slide');
const subtitle = document.getElementById('heroSubtitle');
const title = document.getElementById('heroTitle');
const tagline = document.getElementById('heroTagline');
const desc = document.getElementById('heroDesc');
const link = document.getElementById('heroLink');
const timerBar = document.getElementById('timerBar');
const slideIndicators = document.getElementById('slideIndicators');

// Text content for each slide
const texts = [
    {
        subtitle: "GLOBAL ART FAIR",
        title: "GALLERIA",
        tagline: "ADMIRING ARTS",
        desc: "Where creativity meets canvas, and every stroke tells a story. Immerse yourself in a world of artistic expression that transcends boundaries and inspires the soul.",
        linkText: "View Collection"
    },
    {
        subtitle: "PREMIUM COLLECTION",
        title: "MASTERPIECES",
        tagline: "TIMELESS BEAUTY",
        desc: "Experience the elegance of classical art reimagined for the modern connoisseur. Each piece tells a story of artistic excellence and cultural heritage.",
        linkText: "Explore Gallery"
    },
    {
        subtitle: "CONTEMPORARY ART",
        title: "MODERN VISION",
        tagline: "CREATIVE EXPRESSION",
        desc: "Discover groundbreaking works from visionary artists pushing the boundaries of creativity. A celebration of innovation in the art world.",
        linkText: "View Exhibition"
    }
];


let index = 0;
let intervalTime = 30000; // 30 seconds
let autoSlideInterval;
let timerInterval;

// Create slide indicators
slides.forEach((_, i) => {
    const indicator = document.createElement('div');
    indicator.className = `slide-indicator ${i === 0 ? 'active' : ''}`;
    indicator.addEventListener('click', () => {
        changeSlide(i);
        resetAutoSlide();
    });
    slideIndicators.appendChild(indicator);
});

const indicators = document.querySelectorAll('.slide-indicator');

// Function to change slides
function changeSlide(i) {
    // Update index
    index = i;

    // Update slide visibility
    slides.forEach(s => s.classList.remove('active'));
    slides[index].classList.add('active');

    // Update indicators
    indicators.forEach((ind, idx) => {
        ind.classList.toggle('active', idx === index);
    });

    // Reset timer
    resetTimer();

    // Animate text change with GSAP
    gsap.to([subtitle, title, tagline, desc, link], {
        opacity: 0,
        y: 20,
        duration: 0.7,
        onComplete: () => {
            // Update text content
            subtitle.innerText = texts[index].subtitle;
            title.innerText = texts[index].title;
            tagline.innerText = texts[index].tagline;
            desc.innerText = texts[index].desc;
            link.innerHTML = `${texts[index].linkText} <i class="fas fa-arrow-right ml-2"></i>`;

            // Animate text back in
            gsap.fromTo([subtitle, title, tagline, desc, link],
                { opacity: 0, y: -20 },
                { opacity: 1, y: 0, duration: 1.2, stagger: 0.15, ease: "power3.out" }
            );
        }
    });
}

// Timer functions
function startTimer() {
    timerBar.style.transition = `width ${intervalTime / 1000}s linear`;
    timerBar.classList.add('active');
    setTimeout(() => {
        timerBar.classList.remove('active');
    }, 50); // Small delay to trigger transition
}

function resetTimer() {
    timerBar.classList.remove('active');
    setTimeout(() => {
        timerBar.style.width = '0%';
        startTimer();
    }, 10);
}

// Next slide function
function nextSlide() {
    let newIndex = (index + 1) % slides.length;
    changeSlide(newIndex);
}

// Previous slide function
function prevSlide() {
    let newIndex = (index - 1 + slides.length) % slides.length;
    changeSlide(newIndex);
}

// Event listeners for arrow buttons
document.getElementById('next').addEventListener('click', () => {
    nextSlide();
    resetAutoSlide();
});

document.getElementById('prev').addEventListener('click', () => {
    prevSlide();
    resetAutoSlide();
});

// Auto slide function
function startAutoSlide() {
    autoSlideInterval = setInterval(nextSlide, intervalTime);
}

// Reset auto slide timer
function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    startAutoSlide();
}

// Initialize
changeSlide(0);
startAutoSlide();

// Scroll circle functionality
const scrollCircle = document.querySelector('.scroll-circle');
scrollCircle.addEventListener('click', () => {
    window.scrollTo({
        top: document.documentElement.scrollHeight - window.innerHeight,
        behavior: 'smooth'
    });
});

// Interactive Gallery Functionality
document.addEventListener('DOMContentLoaded', function () {
    // Elements
    const mainImages = document.querySelectorAll('.main-image');
    const thumbnailItems = document.querySelectorAll('.thumbnail-item');
    const currentTitle = document.getElementById('currentTitle');
    const currentDescription = document.getElementById('currentDescription');

    // Initialize first image as active
    let activeMainImage = 'main1';
    let activeThumbnail = document.querySelector('.thumbnail-item[data-main="main1"]');

    // Function to switch main image
    function switchMainImage(targetImageId, title, description) {
        // Remove active class from all main images
        mainImages.forEach(img => {
            img.classList.remove('active');
        });

        // Remove active class from all thumbnails
        thumbnailItems.forEach(thumb => {
            thumb.classList.remove('active');
        });

        // Add active class to target main image
        const targetImage = document.getElementById(targetImageId);
        if (targetImage) {
            // Add slight delay for smooth transition
            setTimeout(() => {
                targetImage.classList.add('active');
            }, 50);
        }

        // Update info overlay
        currentTitle.textContent = title;
        currentDescription.textContent = description;

        // Update active image reference
        activeMainImage = targetImageId;

        // Find and activate corresponding thumbnail
        const targetThumbnail = document.querySelector(`.thumbnail-item[data-main="${targetImageId}"]`);
        if (targetThumbnail) {
            targetThumbnail.classList.add('active');
            activeThumbnail = targetThumbnail;
        }
    }

    // Add hover event listeners to thumbnails
    thumbnailItems.forEach(thumb => {
        // Mouse hover for desktop
        thumb.addEventListener('mouseenter', function () {
            const mainImageId = this.getAttribute('data-main');
            const title = this.getAttribute('data-title');
            const description = this.getAttribute('data-description');

            switchMainImage(mainImageId, title, description);
        });

        // Click/tap for mobile
        thumb.addEventListener('click', function () {
            const mainImageId = this.getAttribute('data-main');
            const title = this.getAttribute('data-title');
            const description = this.getAttribute('data-description');

            switchMainImage(mainImageId, title, description);
        });
    });

    // Add keyboard navigation
    document.addEventListener('keydown', function (event) {
        const currentIndex = Array.from(thumbnailItems).indexOf(activeThumbnail);

        switch (event.key) {
            case 'ArrowUp':
                event.preventDefault();
                const prevIndex = currentIndex > 0 ? currentIndex - 1 : thumbnailItems.length - 1;
                const prevThumb = thumbnailItems[prevIndex];
                prevThumb.click();
                break;

            case 'ArrowDown':
                event.preventDefault();
                const nextIndex = currentIndex < thumbnailItems.length - 1 ? currentIndex + 1 : 0;
                const nextThumb = thumbnailItems[nextIndex];
                nextThumb.click();
                break;

            case '1':
                event.preventDefault();
                const thumb1 = document.querySelector('.thumbnail-item[data-main="main1"]');
                if (thumb1) thumb1.click();
                break;

            case '2':
                event.preventDefault();
                const thumb2 = document.querySelector('.thumbnail-item[data-main="main2"]');
                if (thumb2) thumb2.click();
                break;

            case '3':
                event.preventDefault();
                const thumb3 = document.querySelector('.thumbnail-item[data-main="main3"]');
                if (thumb3) thumb3.click();
                break;

            case '4':
                event.preventDefault();
                const thumb4 = document.querySelector('.thumbnail-item[data-main="main4"]');
                if (thumb4) thumb4.click();
                break;
        }
    });

    // Preload images for smooth transitions
    function preloadImages() {
        const imageUrls = [
            'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2071&q=80',
            'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
            'https://images.unsplash.com/photo-1561489396-888724a1543d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80'
        ];

        imageUrls.forEach(url => {
            const img = new Image();
            img.src = url;
        });
    }

    preloadImages();
});


// Testimonial Slider - Auto Slide Functionality
document.addEventListener('DOMContentLoaded', () => {
    const track = document.getElementById('track');
    const slides = document.querySelectorAll('.slide-item');
    const nextBtns = document.querySelectorAll('.next-btn');
    const prevBtns = document.querySelectorAll('.prev-btn');

    // Clone first & last
    const firstClone = slides[0].cloneNode(true);
    const lastClone = slides[slides.length - 1].cloneNode(true);

    track.appendChild(firstClone);
    track.insertBefore(lastClone, slides[0]);

    let counter = 1;
    const size = 100;
    let isAnimating = false;

    const allSlides = document.querySelectorAll('.slide-item');
    const total = allSlides.length;

    track.style.transform = `translateX(-${size * counter}%)`;

    const move = () => {
        isAnimating = true;
        track.style.transition = "transform 0.6s ease";
        track.style.transform = `translateX(-${size * counter}%)`;
    };

    nextBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (isAnimating || counter >= total - 1) return;
            counter++;
            move();
        });
    });

    prevBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (isAnimating || counter <= 0) return;
            counter--;
            move();
        });
    });

    track.addEventListener('transitionend', (e) => {
        if (e.propertyName !== 'transform') return;

        track.style.transition = 'none';

        if (counter === total - 1) {
            counter = 1;
            track.style.transform = `translateX(-${size * counter}%)`;
        }

        if (counter === 0) {
            counter = total - 2;
            track.style.transform = `translateX(-${size * counter}%)`;
        }

        // small delay ensures browser registers the reset
        requestAnimationFrame(() => {
            isAnimating = false;
        });
    });
});


// Century Section
const items = document.querySelectorAll('.century-item');
const bgOverlay = document.getElementById('mainBg');

items.forEach(item => {
    item.addEventListener('mouseenter', function () {
        const newImg = this.getAttribute('data-bg');

        // Change background
        bgOverlay.style.backgroundImage = `url('${newImg}')`;

        // Update active text color
        items.forEach(i => i.classList.remove('active'));
        this.classList.add('active');
    });
});

// Blog Section - Hover Effect
// Script to ensure all cards have the same title height dynamically if text varies
window.addEventListener('load', () => {
    const titles = document.querySelectorAll('.post-title');
    let maxHeight = 0;
    titles.forEach(t => {
        if (t.offsetHeight > maxHeight) maxHeight = t.offsetHeight;
    });
    titles.forEach(t => t.style.height = maxHeight + 'px');
});

// Footer Section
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
    if (window.pageYOffset > 300) {
        backToTop.style.opacity = '1';
        backToTop.style.visibility = 'visible';
    } else {
        backToTop.style.opacity = '0';
        backToTop.style.visibility = 'hidden';
    }
});

// Initialize button as hidden
document.addEventListener('DOMContentLoaded', function () {
    const backToTop = document.querySelector('.back-to-top');
    backToTop.style.opacity = '0';
    backToTop.style.visibility = 'hidden';
    backToTop.style.transition = 'opacity 0.3s, visibility 0.3s';
});