// Sample Product Catalog
const products = [
  {
    id: 1,
    name: "Wireless Noise-Canceling Headphones",
    price: 199.99,
    category: "electronics",
    image: "https://unsplash.com"
  },
  {
    id: 2,
    name: "Minimalist Smart Watch",
    price: 149.50,
    category: "electronics",
    image: "https://unsplash.com"
  },
  {
    id: 3,
    name: "Mechanical Keychron Keyboard",
    price: 119.00,
    category: "accessories",
    image: "https://unsplash.com"
  },
  {
    id: 4,
    name: "Everyday Commuter Backpack",
    price: 89.00,
    category: "lifestyle",
    image: "https://unsplash.com"
  },
  {
    id: 5,
    name: "USB-C Multiport Hub",
    price: 49.99,
    category: "accessories",
    image: "https://unsplash.com"
  },
  {
    id: 6,
    name: "Insulated Stainless Tumbler",
    price: 34.00,
    category: "lifestyle",
    image: "https://unsplash.com"
  }
];

// State
let cart = JSON.parse(localStorage.getItem("nova_cart")) || [];
let currentCategory = "all";
let searchQuery = "";

// DOM Elements
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filter-btn");
const cartCount = document.getElementById("cartCount");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const checkoutModal = document.getElementById("checkoutModal");
const modalTotal = document.getElementById("modalTotal");
const toast = document.getElementById("toast");

// Initialize
renderProducts();
updateCartUI();

// Render Product Cards
function renderProducts() {
  const filtered = products.filter((product) => {
    const matchesCategory = currentCategory === "all" || product.category === currentCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    productGrid.innerHTML = `<p style="color: var(--muted);">No products match your search.</p>`;
    return;
  }

  productGrid.innerHTML = filtered
    .map(
      (product) => `
      <article class="product-card">
        <img src="${product.image}" alt="${product.name}" class="product-img" />
        <div class="product-info">
          <span class="product-category">${product.category}</span>
          <h3 class="product-title">${product.name}</h3>
          <div class="product-price">$${product.price.toFixed(2)}</div>
          <button class="btn-primary full-width" onclick="addToCart(${product.id})">
            Add to Cart
          </button>
        </div>
      </article>
    `
    )
    .join("");
}

// Cart Operations
function addToCart(productId) {
  const existingItem = cart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.qty += 1;
  } else {
    const product = products.find((p) => p.id === productId);
    cart.push({ ...product, qty: 1 });
  }
  saveAndRenderCart();
  showToast("Added to cart!");
}

function updateQty(productId, delta) {
  const item = cart.find((i) => i.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== productId);
  }
  saveAndRenderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveAndRenderCart();
}

function saveAndRenderCart() {
  localStorage.setItem("nova_cart", JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCount.textContent = totalItems;
  cartTotalEl.textContent = `$${totalPrice.toFixed(2)}`;
  modalTotal.textContent = `$${totalPrice.toFixed(2)}`;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p style="color: var(--muted); text-align:center; margin-top:40px;">Your cart is empty.</p>`;
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" />
        <div class="cart-item-details">
          <strong>${item.name}</strong>
          <div>$${(item.price * item.qty).toFixed(2)}</div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
            <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

// Event Listeners: Search & Category Filters
searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderProducts();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.category;
    renderProducts();
  });
});

// Event Listeners: Drawer & Modal
function closeAllModals() {
  cartDrawer.classList.remove("open");
  checkoutModal.classList.remove("active");
  overlay.classList.remove("active");
}

document.getElementById("openCartBtn").addEventListener("click", () => {
  cartDrawer.classList.add("open");
  overlay.classList.add("active");
});

document.getElementById("closeCartBtn").addEventListener("click", closeAllModals);
document.getElementById("closeModalBtn").addEventListener("click", closeAllModals);
overlay.addEventListener("click", closeAllModals);

document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Your cart is empty!");
    return;
  }
  cartDrawer.classList.remove("open");
  checkoutModal.classList.add("active");
});

document.getElementById("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  cart = [];
  saveAndRenderCart();
  e.target.reset();
  closeAllModals();
  showToast("Order placed successfully! Thank you.");
});

// Toast Helper
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}
