document.addEventListener('DOMContentLoaded', () => {

    // 1. Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. Scroll Reveal Animations with Intersection Observer
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const hiddenElements = document.querySelectorAll('.hidden');
    hiddenElements.forEach(el => observer.observe(el));

    // 3. Parallax effect for shapes in Hero
    const heroSection = document.getElementById('hero');
    const shapes = document.querySelectorAll('.shape');

    if (heroSection) {
        heroSection.addEventListener('mousemove', (e) => {
            const x = e.clientX / window.innerWidth;
            const y = e.clientY / window.innerHeight;

            shapes.forEach((shape, index) => {
                const speed = (index + 1) * 20;
                const xOffset = (window.innerWidth / 2 - e.pageX) / speed;
                const yOffset = (window.innerHeight / 2 - e.pageY) / speed;
                shape.style.transform = `translate(${xOffset}px, ${yOffset}px)`;
            });
        });
    }

    // 4. Shopping Cart Logic
    let cart = JSON.parse(localStorage.getItem('natures-gold-cart')) || [];
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartBtn = document.querySelector('.cart-btn');
    const closeCart = document.querySelector('.close-cart');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartCountBadge = document.querySelector('.cart-count');
    const cartTotalPrice = document.querySelector('.cart-total-price');
    const toast = document.getElementById('toast');

    // Toggle Cart
    const toggleCart = () => {
        if (!cartSidebar || !cartOverlay) return;
        cartSidebar.classList.toggle('open');
        cartOverlay.classList.toggle('show');
        document.body.style.overflow = cartSidebar.classList.contains('open') ? 'hidden' : 'auto';
    };

    if (cartBtn) cartBtn.addEventListener('click', toggleCart);
    if (closeCart) closeCart.addEventListener('click', toggleCart);
    if (cartOverlay) cartOverlay.addEventListener('click', toggleCart);

    // Add to Cart Logic
    const addToCartBtns = document.querySelectorAll('.add-to-cart');
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card') || e.target.closest('.super-card');
            if (!card) return;

            const name = card.querySelector('h3').innerText;
            const priceText = card.querySelector('.price')?.innerText || card.querySelector('.super-info h3')?.nextElementSibling?.innerText || card.querySelector('.super-info p')?.innerText;

            // Extract price
            const priceMatch = priceText.match(/Rs\.?\s*(\d+)/);
            const price = priceMatch ? parseInt(priceMatch[1]) : 0;

            const image = card.querySelector('img').src;

            const product = {
                id: name.toLowerCase().replace(/\s+/g, '-'),
                name,
                price,
                image,
                quantity: 1
            };

            const existingItem = cart.find(item => item.id === product.id);
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push(product);
            }

            updateCart();
            showToast();
        });
    });

    function updateCart() {
        localStorage.setItem('natures-gold-cart', JSON.stringify(cart));
        renderCart();
        updateCount();
    }

    function updateCount() {
        if (!cartCountBadge) return;
        const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountBadge.innerText = totalCount;

        cartCountBadge.style.transform = 'scale(1.3)';
        setTimeout(() => cartCountBadge.style.transform = 'scale(1)', 200);
    }

    function renderCart() {
        if (!cartItemsContainer || !cartTotalPrice) return;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Your cart is empty</div>';
            cartTotalPrice.innerText = 'Rs. 0';
            return;
        }

        cartItemsContainer.innerHTML = '';
        let total = 0;

        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;

            const itemEl = document.createElement('div');
            itemEl.classList.add('cart-item');
            itemEl.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">Rs. ${item.price}</p>
                    <div class="cart-item-qty">
                        <span class="qty-btn minus" data-index="${index}"><i class="fas fa-minus"></i></span>
                        <span class="qty-num">${item.quantity}</span>
                        <span class="qty-btn plus" data-index="${index}"><i class="fas fa-plus"></i></span>
                    </div>
                </div>
                <i class="fas fa-trash-alt remove-item" data-index="${index}"></i>
            `;
            cartItemsContainer.appendChild(itemEl);
        });

        cartTotalPrice.innerText = `Rs. ${total}`;

        // Re-attach listeners after render
        attachCartListeners();
    }

    function attachCartListeners() {
        document.querySelectorAll('.qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.closest('.qty-btn').dataset.index;
                cart[index].quantity++;
                updateCart();
            });
        });

        document.querySelectorAll('.qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.closest('.qty-btn').dataset.index;
                if (cart[index].quantity > 1) {
                    cart[index].quantity--;
                } else {
                    cart.splice(index, 1);
                }
                updateCart();
            });
        });

        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.dataset.index;
                cart.splice(index, 1);
                updateCart();
            });
        });
    }

    function showToast() {
        if (!toast) return;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2000);
    }

    // 6. Search Functionality
    const searchBtn = document.querySelector('.search-btn');
    const searchOverlay = document.getElementById('searchOverlay');
    const closeSearch = document.querySelector('.close-search');
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');

    // Gather all products for search
    const allProducts = [];
    document.querySelectorAll('.product-card, .super-card').forEach(card => {
        const name = card.querySelector('h3').innerText;
        const priceText = card.querySelector('.price')?.innerText || card.querySelector('.super-info p')?.innerText || '';
        const image = card.querySelector('img').src;
        const sectionId = card.closest('section').id;

        allProducts.push({ name, price: priceText, image, sectionId });
    });

    const toggleSearch = () => {
        searchOverlay.classList.toggle('show');
        if (searchOverlay.classList.contains('show')) {
            searchInput.focus();
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
            searchInput.value = '';
            searchResults.innerHTML = '';
        }
    };

    if (searchBtn) searchBtn.addEventListener('click', toggleSearch);
    if (closeSearch) closeSearch.addEventListener('click', toggleSearch);

    // Search logic
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        searchResults.innerHTML = '';

        if (query.length < 2) return;

        const filtered = allProducts.filter(p => p.name.toLowerCase().includes(query));

        filtered.forEach(p => {
            const item = document.createElement('div');
            item.classList.add('search-result-item');
            item.innerHTML = `
                <img src="${p.image}" alt="${p.name}">
                <div>
                    <h4>${p.name}</h4>
                    <p>${p.price}</p>
                </div>
            `;
            item.addEventListener('click', () => {
                toggleSearch();
                const target = document.getElementById(p.sectionId);
                target.scrollIntoView({ behavior: 'smooth' });
            });
            searchResults.appendChild(item);
        });

        if (filtered.length === 0) {
            searchResults.innerHTML = '<div style="color:white; grid-column: 1/-1;">No products found...</div>';
        }
    });

    // Close on Escape
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && searchOverlay.classList.contains('show')) {
            toggleSearch();
        }
    });

    // 7. Mobile Menu Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            mobileMenuBtn.classList.toggle('fa-bars');
            mobileMenuBtn.classList.toggle('fa-times');
            document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : 'auto';
        });

        // Close menu when a link is clicked
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                mobileMenuBtn.classList.add('fa-bars');
                mobileMenuBtn.classList.remove('fa-times');
                document.body.style.overflow = 'auto';
            });
        });
    }

    // Initialize cart
    renderCart();
    updateCount();
});
