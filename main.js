// Main JavaScript for Sattva Skincare

document.addEventListener('DOMContentLoaded', () => {
    console.log('YK Skincare initialized.');

    // Smooth Parallax Effect
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const heroVisual = document.querySelector('.hero-visual');
    const product = document.querySelector('.main-product-img');
    const floatingCards = document.querySelectorAll('.feature-card');

    if (heroVisual && product) {
        document.addEventListener('mousemove', (e) => {
            mouseX = (window.innerWidth / 2 - e.clientX) / 25;
            mouseY = (window.innerHeight / 2 - e.clientY) / 25;
        });

        function animate() {
            targetX += (mouseX - targetX) * 0.1;
            targetY += (mouseY - targetY) * 0.1;

            product.style.transform = `translate(${targetX}px, ${targetY}px) rotate(${targetX * 0.05}deg)`;

            // Parallax for floating cards (inverse movement)
            floatingCards.forEach((card, index) => {
                const speed = (index + 1) * 0.5;
                card.style.transform = `translate(${-targetX * speed}px, ${-targetY * speed}px)`;
            });

            requestAnimationFrame(animate);
        }

        animate();
    }

    // Smooth Scroll Navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
    // --- Cart Functionality ---
    const cartCountEl = document.getElementById('cart-count');
    const cartTableBody = document.getElementById('cart-table-body');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const cartTotalEl = document.getElementById('cart-total');
    const cartEmptyMsg = document.getElementById('cart-empty-message');
    const cartSummaryBox = document.getElementById('cart-summary-box');

    // Initialize Cart
    let cart = JSON.parse(localStorage.getItem('yk_cart')) || [];
    updateCartCount();

    // Event Listeners for "Add to Cart" on Shop Page
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            const product = {
                id: card.dataset.id,
                name: card.dataset.name,
                price: parseFloat(card.dataset.price),
                img: card.dataset.img,
                qty: 1
            };
            addToCart(product);
        });
    });

    // Render Cart if on Cart Page
    if (window.location.pathname.includes('cart.html') || document.getElementById('cart-items-container')) {
        renderCartPage();
    }

    // --- Functions ---

    function addToCart(product) {
        const existingItem = cart.find(item => item.id === product.id);

        if (existingItem) {
            existingItem.qty += 1;
        } else {
            cart.push(product);
        }

        saveCart();
        updateCartCount();

        // Optional: Simple feedback
        const btn = document.querySelector(`.product-card[data-id="${product.id}"] .add-to-cart-btn`);
        if (btn) {
            const originalText = btn.innerText;
            btn.innerText = "Added!";
            setTimeout(() => btn.innerText = originalText, 1500);
        }
    }

    function saveCart() {
        localStorage.setItem('yk_cart', JSON.stringify(cart));
    }

    function updateCartCount() {
        if (cartCountEl) {
            const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
            cartCountEl.innerText = totalQty;
        }
    }

    function renderCartPage() {
        if (!cartTableBody) return;

        cartTableBody.innerHTML = '';

        if (cart.length === 0) {
            cartEmptyMsg.style.display = 'block';
            if (cartSummaryBox) cartSummaryBox.style.display = 'none';
            document.querySelector('.cart-table').style.display = 'none';
            return;
        } else {
            cartEmptyMsg.style.display = 'none';
            if (cartSummaryBox) cartSummaryBox.style.display = 'block';
            document.querySelector('.cart-table').style.display = 'table';
        }

        let subtotal = 0;

        cart.forEach(item => {
            const total = item.price * item.qty;
            subtotal += total;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <div class="cart-item-info">
                        <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                        <span>${item.name}</span>
                    </div>
                </td>
                <td>$${item.price.toFixed(2)}</td>
                <td>
                    <input type="number" class="qty-input" value="${item.qty}" min="1" onchange="updateItemQty('${item.id}', this.value)">
                </td>
                <td>$${total.toFixed(2)}</td>
                <td><button class="btn-remove" onclick="removeFromCart('${item.id}')">Remove</button></td>
            `;
            cartTableBody.appendChild(row);
        });

        if (cartSubtotalEl) cartSubtotalEl.innerText = `$${subtotal.toFixed(2)}`;
        if (cartTotalEl) cartTotalEl.innerText = `$${subtotal.toFixed(2)}`;
    }

    // Expose functions to global scope for HTML event attributes (onclick)
    window.removeFromCart = function (id) {
        cart = cart.filter(item => item.id !== id);
        saveCart();
        updateCartCount();
        renderCartPage();
    };

    window.updateItemQty = function (id, qty) {
        const item = cart.find(x => x.id === id);
        if (item) {
            item.qty = parseInt(qty);
            if (item.qty < 1) item.qty = 1;
            saveCart();
            updateCartCount();
            renderCartPage(); // Re-render to update totals
        }
    };

});
