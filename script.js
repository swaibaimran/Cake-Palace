// script.js - Cake Palate E-commerce Logic

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Basic Interactivity ---

    // Smooth scrolling
    const navLinks = document.querySelectorAll('.nav-links a, .cta-button, footer ul li a');
    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // Nav padding on scroll
    const nav = document.querySelector('nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.style.padding = '1rem 5%';
            nav.style.boxShadow = '0 5px 20px rgba(75, 54, 33, 0.1)';
        } else {
            nav.style.padding = '1.5rem 5%';
            nav.style.boxShadow = 'none';
        }
    });

    // --- 2. Shopping Cart Logic ---

    let cart = JSON.parse(localStorage.getItem('cakePalateCart')) || [];

    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartToggle = document.getElementById('cart-toggle');
    const closeCart = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotal = document.getElementById('cart-total');
    const paymentTotal = document.getElementById('payment-total');

    function toggleCart() {
        cartDrawer.classList.toggle('active');
        cartOverlay.classList.toggle('active');
    }

    cartToggle.addEventListener('click', toggleCart);
    closeCart.addEventListener('click', toggleCart);
    cartOverlay.addEventListener('click', toggleCart);

    function updateCartUI() {
        cartItemsContainer.innerHTML = '';
        let total = 0;
        let count = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-msg" style="text-align:center; padding: 2rem; color: #6b5a4a;">Your cart is empty.</p>';
        } else {
            cart.forEach((item, index) => {
                total += item.price * item.quantity;
                count += item.quantity;

                const itemElement = document.createElement('div');
                itemElement.className = 'cart-item';
                itemElement.innerHTML = `
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <span>$${item.price.toFixed(2)} x ${item.quantity}</span>
                    </div>
                    <i class="fas fa-trash remove-item" data-index="${index}"></i>
                `;
                cartItemsContainer.appendChild(itemElement);
            });
        }

        cartCount.innerText = count;
        cartTotal.innerText = `$${total.toFixed(2)}`;
        paymentTotal.innerText = `$${total.toFixed(2)}`;

        localStorage.setItem('cakePalateCart', JSON.stringify(cart));

        // Add remove listeners
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.getAttribute('data-index');
                cart.splice(index, 1);
                updateCartUI();
            });
        });
    }

    function addToCart(name, price, image) {
        const existingItem = cart.find(item => item.name === name);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ name, price, image, quantity: 1 });
        }
        updateCartUI();
        if (!cartDrawer.classList.contains('active')) toggleCart();
    }

    // Attach to menu buttons
    document.querySelectorAll('.menu-card').forEach(card => {
        const btn = card.querySelector('.buy-btn');
        const name = card.querySelector('h3').innerText;
        const priceText = card.querySelector('.price').innerText;
        const price = parseFloat(priceText.replace('$', '').replace('+', ''));
        const image = card.querySelector('img').getAttribute('src');

        btn.addEventListener('click', () => {
            addToCart(name, price, image);

            // Visual feedback on button
            const originalText = btn.innerText;
            btn.innerText = 'Added! ✓';
            btn.style.background = '#4b3621';
            btn.style.color = '#ffffff';
            setTimeout(() => {
                btn.innerText = originalText;
                btn.style.background = '#f9edef';
                btn.style.color = '#4b3621';
            }, 1000);
        });
    });

    updateCartUI();

    // --- 3. Checkout Flow Logic ---

    const checkoutModal = document.getElementById('checkout-modal');
    const openCheckout = document.getElementById('open-checkout');
    const closeModal = document.getElementById('close-modal');
    const checkoutForm = document.getElementById('checkout-form');
    const nextStepBtn = document.querySelector('.next-step');
    const finishBtn = document.getElementById('finish-checkout');

    const steps = [
        document.getElementById('step-1'),
        document.getElementById('step-2'),
        document.getElementById('step-3')
    ];
    const stepIndicators = document.querySelectorAll('.step');

    openCheckout.addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        toggleCart();
        checkoutModal.style.display = 'flex';
    });

    closeModal.addEventListener('click', () => {
        checkoutModal.style.display = 'none';
        resetCheckout();
    });

    nextStepBtn.addEventListener('click', () => {
        // Simple validation check for first step
        const inputs = steps[0].querySelectorAll('input');
        let valid = true;
        inputs.forEach(i => { if (!i.value) valid = false; });

        if (valid) {
            goToStep(1);
        } else {
            alert('Please fill in all delivery details.');
        }
    });

    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        goToStep(2);
        // Clear cart after place order
        cart = [];
        updateCartUI();
    });

    finishBtn.addEventListener('click', () => {
        checkoutModal.style.display = 'none';
        resetCheckout();
    });

    function goToStep(index) {
        steps.forEach((s, i) => {
            s.style.display = i === index ? 'block' : 'none';
        });
        stepIndicators.forEach((ind, i) => {
            if (i <= index) ind.classList.add('active');
            else ind.classList.remove('active');
        });
    }

    function resetCheckout() {
        goToStep(0);
        checkoutForm.reset();
    }

    // --- 4. Reveal Animations (Intersection Observer) ---
    const observerOptions = { threshold: 0.1 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.menu-card, .about-content, .about-img, .section-title');
    revealElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.8s ease-out';
        observer.observe(el);
    });
});
