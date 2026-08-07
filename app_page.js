// Código JavaScript para interactividad de la carta
const PRICE_TEXT = '$12.000';
const WHATSAPP_NUMBER = '573203532507';
const cart = {};

function parsePrice(priceText) {
    return Number(priceText.replace(/[^0-9]/g, ''));
}

function formatPrice(amount) {
    return '$' + amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

document.addEventListener('DOMContentLoaded', function () {
    const searchInput = document.getElementById('searchInput');
    const priceFilter = document.getElementById('priceFilter');
    const applyFilter = document.getElementById('applyFilter');
    const showAllBtn = document.getElementById('showAll');
    const cartButton = document.querySelector('.cart-button');
    const cartDrawer = document.querySelector('.cart-drawer');
    const drawerBackdrop = document.getElementById('drawerBackdrop');
    const drawerClose = document.querySelector('.drawer-close');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotalElement = document.getElementById('cartTotal');
    const cartCountElement = document.getElementById('cartCount');
    const whatsappButton = document.getElementById('whatsappButton');
    const toastContainer = document.getElementById('toast');

    const menuItems = document.querySelectorAll('.menu-item');

    menuItems.forEach(item => {
        ensurePriceTag(item);

        item.addEventListener('click', function () {
            const dishName = this.querySelector('h3').textContent;
            const priceElement = this.querySelector('.price');
            const dishPrice = priceElement ? parsePrice(priceElement.textContent) : parsePrice(PRICE_TEXT);

            addToCart(dishName, dishPrice);
            animateProduct(this);
            showToast(`Agregaste ${dishName}`);
        });

        item.addEventListener('mouseenter', function () {
            this.style.cursor = 'pointer';
        });
    });

    searchInput.addEventListener('input', function () {
        searchDishes(this.value);
    });

    applyFilter.addEventListener('click', function () {
        const maxPrice = Number(priceFilter.value) || Infinity;
        filterByPrice(maxPrice);
    });

    showAllBtn.addEventListener('click', showAllDishes);
    cartButton.addEventListener('click', openCartDrawer);
    drawerClose.addEventListener('click', closeCartDrawer);
    drawerBackdrop.addEventListener('click', closeCartDrawer);
    whatsappButton.addEventListener('click', sendWhatsAppOrder);

    updateCartDisplay();
    console.log('Página de carta cargada correctamente');

    function ensurePriceTag(item) {
        if (item.querySelector('.price')) {
            return;
        }

        const priceSpan = document.createElement('span');
        priceSpan.className = 'price';
        priceSpan.textContent = PRICE_TEXT;

        const descriptionElement = item.querySelector('.description');
        if (descriptionElement) {
            descriptionElement.insertAdjacentElement('afterend', priceSpan);
        } else {
            item.querySelector('h3').insertAdjacentElement('afterend', priceSpan);
        }
    }

    function addToCart(name, price) {
        if (!cart[name]) {
            cart[name] = { name, price, quantity: 0 };
        }
        cart[name].quantity += 1;
        updateCartDisplay();
    }

    function removeFromCart(name) {
        delete cart[name];
        updateCartDisplay();
    }

    function changeCartQuantity(name, delta) {
        if (!cart[name]) {
            return;
        }

        cart[name].quantity += delta;

        if (cart[name].quantity <= 0) {
            removeFromCart(name);
            return;
        }

        updateCartDisplay();
    }

    function cartTotalCount() {
        return Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);
    }

    function cartTotalAmount() {
        return Object.values(cart).reduce((sum, item) => sum + item.price * item.quantity, 0);
    }

    function updateCartDisplay() {
        renderCartItems();
        const totalCount = cartTotalCount();
        cartCountElement.textContent = totalCount;
        cartTotalElement.textContent = formatPrice(cartTotalAmount());
        document.querySelector('.cart-count').textContent = totalCount;
    }

    function renderCartItems() {
        const items = Object.values(cart);

        if (!items.length) {
            cartItemsContainer.innerHTML = '<p class="empty-cart">Aún no agregas productos. Toca un plato para comenzar.</p>';
            return;
        }

        cartItemsContainer.innerHTML = items.map(product => `
            <div class="cart-item">
                <div class="cart-item__info">
                    <strong>${product.name}</strong>
                    <span>${formatPrice(product.price)}</span>
                </div>
                <div class="cart-item__controls">
                    <button class="cart-step" data-action="decrease" data-product="${product.name}" aria-label="Disminuir cantidad">-</button>
                    <span class="cart-item__quantity">${product.quantity}</span>
                    <button class="cart-step" data-action="increase" data-product="${product.name}" aria-label="Aumentar cantidad">+</button>
                    <button class="cart-remove" data-product="${product.name}" aria-label="Eliminar producto">Eliminar</button>
                </div>
                <div class="cart-item__subtotal">${formatPrice(product.price * product.quantity)}</div>
            </div>
        `).join('');

        cartItemsContainer.querySelectorAll('.cart-step').forEach(button => {
            button.addEventListener('click', function () {
                const productName = this.dataset.product;
                const delta = this.dataset.action === 'increase' ? 1 : -1;
                changeCartQuantity(productName, delta);
            });
        });

        cartItemsContainer.querySelectorAll('.cart-remove').forEach(button => {
            button.addEventListener('click', function () {
                removeFromCart(this.dataset.product);
            });
        });
    }

    function animateProduct(item) {
        item.classList.add('item-added');
        setTimeout(() => item.classList.remove('item-added'), 360);
    }

    function openCartDrawer() {
        cartDrawer.classList.add('open');
        drawerBackdrop.classList.add('open');
        cartDrawer.setAttribute('aria-hidden', 'false');
    }

    function closeCartDrawer() {
        cartDrawer.classList.remove('open');
        drawerBackdrop.classList.remove('open');
        cartDrawer.setAttribute('aria-hidden', 'true');
    }

    function showToast(message) {
        toastContainer.textContent = message;
        toastContainer.classList.add('show');
        clearTimeout(window.__toastTimeout);
        window.__toastTimeout = setTimeout(() => {
            toastContainer.classList.remove('show');
        }, 2200);
    }

    function sendWhatsAppOrder() {
        const items = Object.values(cart);

        if (!items.length) {
            showToast('El carrito está vacío');
            return;
        }

        const lines = ['Hola, quiero realizar este pedido:'];
        items.forEach(product => {
            lines.push(`• ${product.name} x${product.quantity} - ${formatPrice(product.price * product.quantity)}`);
        });
        lines.push('');
        lines.push(`Total: ${formatPrice(cartTotalAmount())}`);

        const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
        window.open(whatsappUrl, '_blank');
    }
});

// Función para buscar platos
function searchDishes(searchTerm) {
    const menuItems = document.querySelectorAll('.menu-item');
    let found = 0;

    menuItems.forEach(item => {
        const dishName = item.querySelector('h3').textContent.toLowerCase();
        const descriptionElement = item.querySelector('.description');
        const description = descriptionElement ? descriptionElement.textContent.toLowerCase() : '';

        if (dishName.includes(searchTerm.toLowerCase()) || description.includes(searchTerm.toLowerCase())) {
            item.style.display = 'block';
            found++;
        } else {
            item.style.display = 'none';
        }
    });

    console.log(`Se encontraron ${found} platos con "${searchTerm}"`);
    return found;
}

// Función para filtrar por precio
function filterByPrice(maxPrice) {
    const menuItems = document.querySelectorAll('.menu-item');

    menuItems.forEach(item => {
        const priceElement = item.querySelector('.price');

        if (!priceElement) {
            item.style.display = 'block';
            return;
        }

        const price = parseFloat(priceElement.textContent.replace('$', '').replace(/\./g, ''));

        if (price <= maxPrice) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// Función para mostrar todos los platos
function showAllDishes() {
    const menuItems = document.querySelectorAll('.menu-item');

    menuItems.forEach(item => {
        item.style.display = 'block';
    });
}
