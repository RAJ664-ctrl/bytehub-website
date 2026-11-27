const searchInput = document.getElementById("productSearch");
const productCards = document.querySelectorAll(".product-card");

searchInput.addEventListener("input", function () {
    const searchValue = searchInput.value.toLowerCase();

    productCards.forEach(function (card) {
        const productName = card.querySelector("h3").textContent.toLowerCase();

        if (productName.includes(searchValue)) {
            card.style.display = "block";
        } else {
            card.style.display = "none";
        }
    });
});
let cart = [];
let orderHistory = JSON.parse(localStorage.getItem("bytehubOrders")) || [];

function displayOrderHistory() {
    const historyList = document.getElementById("order-history-list");

    if (orderHistory.length === 0) {
        historyList.innerHTML = "<p>No previous orders yet.</p>";
        return;
    }

    historyList.innerHTML = orderHistory.map(order => `
        <div class="history-order">
            <h3>${order.orderNumber}</h3>
            <p>Date: ${order.date}</p>
            <p>Total: RM ${order.total}</p>
            <p>Payment: ${order.payment}</p>
        </div>
    `).join("");
}

displayOrderHistory();

function addToCart(productName, price) {
    const existingProduct = cart.find(item => item.name === productName);

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push({
            name: productName,
            price: price,
            quantity: 1
        });
    }

    updateCart();
}

function updateCart() {
    const cartList = document.getElementById("cart-list");
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    document.getElementById("cart-count").textContent = totalItems;
    document.getElementById("cart-items").textContent = totalItems;
    document.getElementById("cart-total").textContent = totalPrice.toFixed(2);

    if (cart.length === 0) {
        cartList.innerHTML = "<p>Your cart is empty.</p>";
        return;
    }

   cartList.innerHTML = cart.map(item => `
    <div class="cart-item">
    <p>${item.name} — RM ${(item.price * item.quantity).toFixed(2)}</p>

    <div class="quantity-controls">
        <button onclick="changeQuantity('${item.name}', -1)">−</button>
        <span>${item.quantity}</span>
        <button onclick="changeQuantity('${item.name}', 1)">+</button>
    </div>

    <button onclick="removeFromCart('${item.name}')">Remove</button>
</div>
`).join(""); 
}
function removeFromCart(productName) {
    cart = cart.filter(item => item.name !== productName);
    updateCart();
}
function changeQuantity(productName, change) {
    const product = cart.find(item => item.name === productName);

    if (!product) return;

    product.quantity += change;

    if (product.quantity <= 0) {
        removeFromCart(productName);
        return;
    }

    updateCart();
}
function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const summary = document.getElementById("order-summary");

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    summary.innerHTML = `
        <h3>Order Summary</h3>
        ${cart.map(item => `
            <p>${item.name} × ${item.quantity} — RM ${(item.price * item.quantity).toFixed(2)}</p>
        `).join("")}
        <h3>Total: RM ${totalPrice.toFixed(2)}</h3>
    `;

    document.getElementById("checkout-form").style.display = "block";

    document.getElementById("checkout-form").scrollIntoView({
        behavior: "smooth"
    });
}

function placeOrder() {
    const name = document.getElementById("customer-name").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const address = document.getElementById("customer-address").value.trim();

    const payment = document.querySelector('input[name="payment"]:checked').value;

    if (!name || !phone || !address) {
        alert("Please fill in all your details.");
        return;
    }

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const orderDetails = cart.map(item =>
        `${item.name} x ${item.quantity} - RM ${(item.price * item.quantity).toFixed(2)}`
    ).join("\n");

    const orderNumber = "BH" + Date.now();

    const message =
        `NEW BYTEHUB ORDER\n` +
`Order Number: ${orderNumber}\n\n` +
        `Customer: ${name}\n` +
        `Phone: ${phone}\n` +
        `Address: ${address}\n\n` +
        `ORDER DETAILS:\n${orderDetails}\n\n` +
        `Total: RM ${totalPrice.toFixed(2)}\n` +
        `Payment: ${payment}`;

    const whatsappURL =
        "https://wa.me/60123039050?text=" + encodeURIComponent(message);

    window.open(whatsappURL, "_blank");
    orderHistory.push({
    orderNumber: orderNumber,
    date: new Date().toLocaleString(),
    total: totalPrice.toFixed(2),
    payment: payment
});

localStorage.setItem("bytehubOrders", JSON.stringify(orderHistory));

displayOrderHistory();

    cart = [];
    updateCart();

    document.getElementById("checkout-form").style.display = "none";
    document.getElementById("customer-name").value = "";
    document.getElementById("customer-phone").value = "";
    document.getElementById("customer-address").value = "";
}
function openProductDetails(product) {
    const modal = document.getElementById("product-modal");
    const title = document.getElementById("modal-title");
    const description = document.getElementById("modal-description");
    const image = document.getElementById("modal-image");

    if (product === "laptop") {
        title.textContent = "Gaming Laptop";
        description.textContent = "Price: RM 3,999 | Powerful performance for gaming, multitasking and everyday work.";
        image.src = "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=600";

    } else if (product === "keyboard") {
        title.textContent = "Mechanical Keyboard";
        description.textContent = "Price: RM 299 | Responsive mechanical keys, RGB lighting and a premium typing experience.";
        image.src = "https://images.unsplash.com/photo-1595225476474-87563907a212?w=600";

    } else if (product === "mouse") {
        title.textContent = "Wireless Gaming Mouse";
        description.textContent = "Price: RM 189 | Wireless connectivity, precise tracking and comfortable gaming design.";
        image.src = "https://images.unsplash.com/photo-1527814050087-3793815479db?w=600";
    }

    modal.style.display = "flex";
}

function closeProductDetails() {
    document.getElementById("product-modal").style.display = "none";
}