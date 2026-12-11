const products = [
  { id: 1, name: "Classic Leather Strap Watch", category: "Watches", price: 2850, oldPrice: 3600, rating: 4.8, reviews: 124, badge: "-21%", color: "#b9a18a", icon: "⌚" },
  { id: 2, name: "Urban Polarized Sunglasses", category: "Eyewear", price: 1450, oldPrice: 1800, rating: 4.7, reviews: 89, badge: "-19%", color: "#9da9a6", icon: "👓" },
  { id: 3, name: "Rose Glow Makeup Set", category: "Cosmetics", price: 2200, oldPrice: 2750, rating: 4.9, reviews: 156, badge: "-20%", color: "#cda69f", icon: "💄" },
  { id: 4, name: "Soft Leather Crossbody Bag", category: "Purses", price: 3250, oldPrice: 4300, rating: 4.6, reviews: 72, badge: "-24%", color: "#a47b63", icon: "👜" },
  { id: 5, name: "Minimal Gold Strap Watch", category: "Watches", price: 3150, oldPrice: 3900, rating: 4.8, reviews: 98, badge: "-19%", color: "#c8b37d", icon: "⌚" },
  { id: 6, name: "Vintage Cat-eye Frames", category: "Eyewear", price: 1650, oldPrice: 2100, rating: 4.5, reviews: 64, badge: "-21%", color: "#ac8a67", icon: "🕶️" },
  { id: 7, name: "Daily Glow Skincare Duo", category: "Cosmetics", price: 1950, oldPrice: 2400, rating: 4.7, reviews: 103, badge: "-19%", color: "#d5bbb0", icon: "✨" },
  { id: 8, name: "Classic Reversible Belt", category: "Belts", price: 1250, oldPrice: 1550, rating: 4.6, reviews: 57, badge: "-19%", color: "#6e5a4c", icon: "•" },
  { id: 9, name: "Gold Layered Necklace", category: "Jewelry", price: 2450, oldPrice: 3200, rating: 4.9, reviews: 138, badge: "-23%", color: "#c9ad67", icon: "📿" },
  { id: 10, name: "Pearl Drop Earrings", category: "Jewelry", price: 1100, oldPrice: 1400, rating: 4.7, reviews: 91, badge: "-21%", color: "#ded8ca", icon: "◉" },
  { id: 11, name: "Executive Gift Combo", category: "Combo Packs", price: 4200, oldPrice: 5300, rating: 4.8, reviews: 47, badge: "-21%", color: "#8b7b70", icon: "🎁" },
  { id: 12, name: "Everyday Beauty Combo", category: "Combo Packs", price: 2800, oldPrice: 3500, rating: 4.6, reviews: 76, badge: "-20%", color: "#c9aaa1", icon: "🎀" }
];

const categoryMeta = [
  { name: "Watches", icon: "⌚", color: "#eee8dc" },
  { name: "Eyewear", icon: "🕶️", color: "#e3eaea" },
  { name: "Cosmetics", icon: "💄", color: "#f3dfdc" },
  { name: "Purses", icon: "👜", color: "#ede2d7" },
  { name: "Belts", icon: "◫", color: "#e7e2dc" },
  { name: "Jewelry", icon: "💍", color: "#eee3c9" },
  { name: "Combo Packs", icon: "🎁", color: "#eadfd9" }
];

const state = {
  cart: JSON.parse(localStorage.getItem("vintuna-cart") || "[]"),
  category: localStorage.getItem("vintuna-category") || "All",
  search: localStorage.getItem("vintuna-search") || ""
};

const formatPrice = value => `रु ${value.toLocaleString("en-IN")}`;
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[character]);

function productImage(product) {
  if (product.imageData) return product.imageData;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff"/>
          <stop offset=".55" stop-color="${product.color}"/>
          <stop offset="1" stop-color="${product.color}" stop-opacity=".72"/>
        </linearGradient>
        <radialGradient id="glow">
          <stop offset="0" stop-color="#fff" stop-opacity=".9"/>
          <stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </radialGradient>
        <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="22" stdDeviation="18" flood-color="#4a382b" flood-opacity=".24"/>
        </filter>
      </defs>
      <rect width="600" height="600" fill="url(#bg)"/>
      <circle cx="300" cy="300" r="245" fill="url(#glow)" opacity=".55"/>
      <circle cx="300" cy="300" r="184" fill="#fff" fill-opacity=".42"/>
      <circle cx="300" cy="300" r="164" fill="none" stroke="#fff" stroke-opacity=".72" stroke-width="3"/>
      <path d="M70 110c95-70 365-70 460 0" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="2"/>
      <path d="M70 490c95 70 365 70 460 0" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="2"/>
      <g filter="url(#shadow)">
        <circle cx="300" cy="300" r="118" fill="#fff" fill-opacity=".72"/>
        <text x="300" y="360" text-anchor="middle" font-size="180" font-family="Segoe UI Emoji, Arial">${product.icon}</text>
      </g>
      <text x="300" y="535" text-anchor="middle" font-size="24" letter-spacing="8" font-family="Arial" font-weight="700" fill="#fff" opacity=".9">VINTUNA</text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function renderCategories() {
  document.getElementById("categoryGrid").innerHTML = categoryMeta.map(category => `
    <button type="button" class="category-card" data-category="${category.name}">
      <span class="category-icon" style="background:${category.color}">${category.icon}</span>
      <strong>${category.name}</strong>
    </button>
  `).join("");
}

function getVisibleProducts() {
  const query = state.search.trim().toLowerCase();
  return products.filter(product => {
    const matchesCategory = state.category === "All" || product.category === state.category;
    const matchesSearch = !query || `${product.name} ${product.category}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });
}

function renderProducts() {
  const visible = getVisibleProducts();
  document.getElementById("productGrid").innerHTML = visible.map(product => {
    const name = escapeHtml(product.name);
    const category = escapeHtml(product.category);
    return `
    <article class="product-card">
      <button type="button" class="product-image" data-quick="${product.id}" aria-label="Quick view ${name}">
        <img class="product-image" src="${productImage(product)}" alt="${name}">
      </button>
      <div class="product-info">
        <span class="product-category">${category}</span>
        <h3 class="product-name">${name}</h3>
        <div class="rating">${product.rating ? `★★★★★ <span>${product.rating} (${product.reviews})</span>` : '<span>New product</span>'}</div>
        <div class="price-row">
          <div class="price"><strong>${formatPrice(product.price)}</strong>${product.oldPrice ? `<del>${formatPrice(product.oldPrice)}</del>` : ""}</div>
          ${product.badge ? `<span class="discount">${product.badge}</span>` : ""}
        </div>
        <div class="card-actions">
          <button type="button" class="add-button" data-add="${product.id}">Add to Cart</button>
          <button type="button" class="quick-button" data-quick="${product.id}" aria-label="Quick view ${name}">⊙</button>
        </div>
      </div>
    </article>`;
  }).join("");
  document.getElementById("noResults").hidden = visible.length !== 0;
  document.getElementById("productsTitle").textContent =
    state.category === "All" ? "Popular Products" : state.category;
}

function saveState() {
  localStorage.setItem("vintuna-cart", JSON.stringify(state.cart));
  localStorage.setItem("vintuna-category", state.category);
  localStorage.setItem("vintuna-search", state.search);
}

function cartTotals() {
  return state.cart.reduce((total, item) => {
    const product = products.find(entry => entry.id === item.id);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
}

function renderCart() {
  const count = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("drawerCount").textContent = `(${count})`;
  const container = document.getElementById("cartItems");
  if (!state.cart.length) {
    container.innerHTML = '<div class="empty-cart"><div><span>🛍️</span><p>Your cart is empty</p></div></div>';
  } else {
    container.innerHTML = state.cart.map(item => {
      const product = products.find(entry => entry.id === item.id);
      const name = escapeHtml(product.name);
      return `
        <div class="cart-item">
          <img src="${productImage(product)}" alt="${name}">
          <div>
            <p class="cart-item-name">${name}</p>
            <span class="cart-item-price">${formatPrice(product.price)}</span>
            <div class="quantity">
              <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Decrease quantity">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button type="button" class="remove-item" data-remove="${product.id}" aria-label="Remove ${name}">×</button>
        </div>`;
    }).join("");
  }
  document.getElementById("cartSubtotal").textContent = formatPrice(cartTotals());
  document.getElementById("checkoutTotal").textContent = formatPrice(cartTotals());
  document.getElementById("checkoutButton").disabled = state.cart.length === 0;
  saveState();
}

function addToCart(id) {
  const item = state.cart.find(entry => entry.id === id);
  if (item) item.quantity += 1;
  else state.cart.push({ id, quantity: 1 });
  renderCart();
  showToast("Added to your cart");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function openCart() {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "false");
  document.getElementById("overlay").classList.add("active");
}

function closePanels() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "true");
  document.querySelectorAll(".modal").forEach(modal => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  });
  document.getElementById("overlay").classList.remove("active");
}

function openQuickView(id) {
  const product = products.find(entry => entry.id === id);
  const name = escapeHtml(product.name);
  const category = escapeHtml(product.category);
  document.getElementById("quickViewContent").innerHTML = `
    <img src="${productImage(product)}" alt="${name}">
    <div class="quick-details">
      <span class="product-category">${category}</span>
      <h2>${name}</h2>
      <div class="rating">${product.rating ? `★★★★★ <span>${product.rating} (${product.reviews} reviews)</span>` : '<span>New product</span>'}</div>
      <p>A thoughtfully selected Vintuna favorite, made for everyday style and dependable use.</p>
      <div class="quick-price">${formatPrice(product.price)}</div>
      ${product.oldPrice ? `<del style="color:#aaa;font-size:12px">${formatPrice(product.oldPrice)}</del>` : ""}
      <button type="button" class="add-button" data-add="${product.id}">Add to Cart</button>
    </div>`;
  document.getElementById("quickViewModal").classList.add("open");
  document.getElementById("quickViewModal").setAttribute("aria-hidden", "false");
  document.getElementById("overlay").classList.add("active");
}

function applyCategory(category) {
  state.category = category;
  document.getElementById("categorySelect").value = category;
  saveState();
  renderProducts();
  document.getElementById("productsTitle").scrollIntoView({ behavior: "smooth", block: "start" });
}

function startCountdown() {
  let remaining = (8 * 60 * 60) + (24 * 60) + 16;
  setInterval(() => {
    remaining = remaining > 0 ? remaining - 1 : 8 * 60 * 60;
    const hours = Math.floor(remaining / 3600);
    const minutes = Math.floor((remaining % 3600) / 60);
    const seconds = remaining % 60;
    document.getElementById("hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
    document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
  }, 1000);
}

function openProductsDatabase() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("This browser does not support product storage."));
      return;
    }

    const request = window.indexedDB.open("vintuna-products", 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("products", { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open product storage."));
  });
}

async function loadUploadedProducts() {
  const database = await openProductsDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction("products", "readonly");
    const request = transaction.objectStore("products").getAll();
    request.onsuccess = () => {
      const savedProducts = request.result;
      products.push(...savedProducts.filter(saved => !products.some(product => product.id === saved.id)));
      database.close();
      resolve();
    };
    request.onerror = () => {
      database.close();
      reject(request.error || new Error("Could not load saved products."));
    };
  });
}

async function saveUploadedProduct(product) {
  const database = await openProductsDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction("products", "readwrite");
    transaction.objectStore("products").add(product);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error || new Error("Could not save product."));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error || new Error("Product save was cancelled."));
    };
  });
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Choose an image file."));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error("Choose an image smaller than 5 MB."));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  let productStorageError = null;
  try {
    await loadUploadedProducts();
  } catch (error) {
    productStorageError = error;
  }

  renderCategories();
  renderCart();
  document.getElementById("searchInput").value = state.search;
  document.getElementById("categorySelect").value = state.category;
  renderProducts();
  startCountdown();
  if (productStorageError) showToast(productStorageError.message);

  document.getElementById("addProductButton").addEventListener("click", () => {
    document.getElementById("addProductModal").classList.add("open");
    document.getElementById("addProductModal").setAttribute("aria-hidden", "false");
    document.getElementById("overlay").classList.add("active");
  });

  document.getElementById("sendPhotoButton").addEventListener("click", () => {
    const message = "Hello Vintuna, I would like to share a product photo for listing. Please guide me.";
    window.open(`https://wa.me/9779804348400?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  });

  document.getElementById("productForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const price = Number(formData.get("price"));
    const oldPriceValue = formData.get("oldPrice");
    const oldPrice = oldPriceValue ? Number(oldPriceValue) : null;
    if (oldPrice && oldPrice <= price) {
      showToast("Original price must be greater than the sale price.");
      return;
    }

    try {
      const imageData = await readImageAsDataUrl(formData.get("image"));
      const discount = oldPrice ? Math.round((oldPrice - price) / oldPrice * 100) : 0;
      const product = {
        id: Math.max(0, ...products.map(entry => entry.id)) + 1,
        name: String(formData.get("name")).trim(),
        category: String(formData.get("category")),
        price,
        oldPrice,
        rating: 0,
        reviews: 0,
        badge: discount > 0 ? `-${discount}%` : "",
        imageData
      };
      await saveUploadedProduct(product);
      products.push(product);
      state.category = product.category;
      state.search = "";
      document.getElementById("categorySelect").value = state.category;
      document.getElementById("searchInput").value = "";
      saveState();
      renderProducts();
      closePanels();
      form.reset();
      showToast("Product saved to this browser");
    } catch (error) {
      showToast(error.message);
    }
  });

  document.getElementById("searchForm").addEventListener("submit", event => {
    event.preventDefault();
    state.search = document.getElementById("searchInput").value;
    state.category = document.getElementById("categorySelect").value;
    saveState();
    renderProducts();
  });

  document.getElementById("searchInput").addEventListener("input", event => {
    state.search = event.target.value;
    saveState();
    renderProducts();
  });

  document.getElementById("categorySelect").addEventListener("change", event => {
    state.category = event.target.value;
    saveState();
    renderProducts();
  });

  document.getElementById("cartButton").addEventListener("click", openCart);
  document.getElementById("closeCart").addEventListener("click", closePanels);
  document.getElementById("overlay").addEventListener("click", closePanels);
  document.getElementById("shopNow").addEventListener("click", () => document.getElementById("productsTitle").scrollIntoView({ behavior: "smooth" }));
  document.getElementById("viewDeals").addEventListener("click", () => document.getElementById("productsTitle").scrollIntoView({ behavior: "smooth" }));
  document.getElementById("showAll").addEventListener("click", () => {
    state.category = "All";
    state.search = "";
    document.getElementById("categorySelect").value = "All";
    document.getElementById("searchInput").value = "";
    saveState();
    renderProducts();
  });

  document.addEventListener("click", event => {
    const categoryButton = event.target.closest("[data-category]");
    if (categoryButton) applyCategory(categoryButton.dataset.category);

    const addButton = event.target.closest("[data-add]");
    if (addButton) addToCart(Number(addButton.dataset.add));

    const quickButton = event.target.closest("[data-quick]");
    if (quickButton) openQuickView(Number(quickButton.dataset.quick));

    const removeButton = event.target.closest("[data-remove]");
    if (removeButton) {
      state.cart = state.cart.filter(item => item.id !== Number(removeButton.dataset.remove));
      renderCart();
    }

    const quantityButton = event.target.closest("[data-quantity]");
    if (quantityButton) {
      const item = state.cart.find(entry => entry.id === Number(quantityButton.dataset.quantity));
      if (item) {
        item.quantity += Number(quantityButton.dataset.change);
        if (item.quantity <= 0) state.cart = state.cart.filter(entry => entry.id !== item.id);
        renderCart();
      }
    }

    if (event.target.closest("[data-close-modal]")) closePanels();
  });

  document.getElementById("checkoutButton").addEventListener("click", () => {
    if (!state.cart.length) return;
    closePanels();
    document.getElementById("checkoutModal").classList.add("open");
    document.getElementById("checkoutModal").setAttribute("aria-hidden", "false");
    document.getElementById("overlay").classList.add("active");
  });

  document.getElementById("checkoutForm").addEventListener("submit", event => {
    event.preventDefault();
    const form = new FormData(event.target);
    const lines = state.cart.map(item => {
      const product = products.find(entry => entry.id === item.id);
      return `• ${product.name} x${item.quantity} — ${formatPrice(product.price * item.quantity)}`;
    });
    const message = [
      "Hello Vintuna, I would like to place an order:",
      "",
      ...lines,
      "",
      `Total: ${formatPrice(cartTotals())}`,
      `Name: ${form.get("name")}`,
      `Phone: ${form.get("phone")}`,
      `Address: ${form.get("address")}`,
      `Delivery: ${form.get("delivery")}`
    ].join("\n");
    window.open(`https://wa.me/9779804348400?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closePanels();
  });
});
