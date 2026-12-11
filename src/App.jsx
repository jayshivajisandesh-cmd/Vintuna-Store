import { useEffect, useMemo, useState } from "react";

const categories = [
  { name: "Watches", icon: "⌚", color: "#eee8dc" },
  { name: "Eyewear", icon: "🕶️", color: "#e3eaea" },
  { name: "Cosmetics", icon: "💄", color: "#f3dfdc" },
  { name: "Purses", icon: "👜", color: "#ede2d7" },
  { name: "Belts", icon: "◫", color: "#e7e2dc" },
  { name: "Jewelry", icon: "💍", color: "#eee3c9" },
  { name: "Combo Packs", icon: "🎁", color: "#eadfd9" }
];

const money = value => `रु ${Number(value || 0).toLocaleString("en-IN")}`;

function readSavedCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("vintuna-cart") || "[]");
    if (!Array.isArray(saved)) return [];
    return saved
      .filter(item => item && (typeof item.id === "string" || typeof item.id === "number") && Number.isInteger(item.quantity) && item.quantity > 0)
      .map(item => ({ id: String(item.id), quantity: item.quantity }));
  } catch {
    return [];
  }
}

function fallbackImage(product) {
  const color = /^#[\da-f]{6}$/i.test(product.color || "") ? product.color : "#d5bbb0";
  const icon = String(product.icon || "✦").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
  })[character]);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity=".72"/></linearGradient></defs><rect width="600" height="600" fill="url(#bg)"/><circle cx="300" cy="300" r="184" fill="#fff" fill-opacity=".42"/><circle cx="300" cy="300" r="164" fill="none" stroke="#fff" stroke-opacity=".72" stroke-width="3"/><circle cx="300" cy="300" r="118" fill="#fff" fill-opacity=".72"/><text x="300" y="360" text-anchor="middle" font-size="180" font-family="Segoe UI Emoji, Arial">${icon}</text><text x="300" y="535" text-anchor="middle" font-size="24" letter-spacing="8" font-family="Arial" font-weight="700" fill="#fff">VINTUNA</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function ProductImage({ product, className = "" }) {
  return (
    <img
      className={className}
      src={product.imageUrl || fallbackImage(product)}
      alt={product.name}
      loading="lazy"
    />
  );
}

function AdminPanel({ token, products, productsError, productsLoading, busy, toast, onLogin, onSaveProduct, onLogout }) {
  return (
    <div className="admin-page">
      <header className="admin-header">
        <a className="brand" href="/" aria-label="Back to Vintuna storefront">
          <span className="brand-mark">V</span>
          <span><strong>VINTUNA</strong><small>STORE ADMIN</small></span>
        </a>
        <a className="outline-button admin-back-link" href="/">← Back to storefront</a>
      </header>

      <main className="admin-main">
        <div className="admin-page-heading">
          <div>
            <span className="section-kicker">SHOP MANAGEMENT</span>
            <h1>Product admin</h1>
            <p>Add products to the live Vintuna store. Changes are shared with all visitors.</p>
          </div>
          {token && <button className="outline-button" type="button" onClick={onLogout}>Sign out</button>}
        </div>

        {!token ? (
          <section className="admin-login-card" aria-labelledby="adminLoginTitle">
            <div className="admin-card-icon" aria-hidden="true">⌑</div>
            <h2 id="adminLoginTitle">Admin sign in</h2>
            <p>Sign in with the store admin password to manage products.</p>
            <form className="product-form" onSubmit={onLogin}>
              <label>Admin password<input name="password" type="password" autoComplete="current-password" required /></label>
              <button className="checkout-button" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
            </form>
          </section>
        ) : (
          <div className="admin-dashboard">
            <section className="admin-form-card" aria-labelledby="uploadTitle">
              <div className="admin-card-heading">
                <span className="section-kicker">CATALOG</span>
                <h2 id="uploadTitle">Upload a product</h2>
                <p>Product images must be JPG, PNG, or another supported image under 3 MB.</p>
              </div>
              <form className="product-form" onSubmit={onSaveProduct}>
                <label>Product name<input name="name" required maxLength="80" placeholder="e.g. Classic Leather Watch" /></label>
                <div className="form-grid">
                  <label>Category
                    <select name="category" required defaultValue="Watches">
                      {categories.map(item => <option key={item.name} value={item.name}>{item.name === "Purses" ? "Bags / Purses" : item.name}</option>)}
                    </select>
                  </label>
                  <label>Price (रु)<input name="price" type="number" min="1" step="1" required placeholder="1500" /></label>
                </div>
                <div className="form-grid">
                  <label>Original price (रु)<input name="oldPrice" type="number" min="1" step="1" placeholder="Optional" /></label>
                  <label>Product photo<input name="image" type="file" accept="image/*" required /></label>
                </div>
                <button className="checkout-button" type="submit" disabled={busy}>{busy ? "Uploading…" : "Save product"}</button>
              </form>
            </section>

            <section className="admin-products-card" aria-labelledby="adminProductsTitle">
              <div className="admin-card-heading admin-products-heading">
                <div><span className="section-kicker">STORE CATALOG</span><h2 id="adminProductsTitle">Products</h2></div>
                <span className="admin-product-count">{products.length}</span>
              </div>
              {productsLoading && <p className="loading-message" role="status">Loading products…</p>}
              {productsError && <p className="admin-error" role="alert">{productsError}</p>}
              {!productsLoading && !productsError && (
                <div className="admin-product-list">
                  {products.map(product => (
                    <article className="admin-product-row" key={product.id}>
                      <ProductImage product={product} />
                      <div className="admin-product-details">
                        <strong>{product.name}</strong>
                        <span>{product.category}</span>
                      </div>
                      <div className="admin-product-price">
                        <strong>{money(product.price)}</strong>
                        {product.oldPrice && <del>{money(product.oldPrice)}</del>}
                      </div>
                    </article>
                  ))}
                  {!products.length && <p className="no-results">No products yet. Upload your first product.</p>}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
      <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}

function App() {
  const [products, setProducts] = useState([]);
  const [productsError, setProductsError] = useState("");
  const [productsLoading, setProductsLoading] = useState(true);
  const [category, setCategory] = useState(() => localStorage.getItem("vintuna-category") || "All");
  const [search, setSearch] = useState(() => localStorage.getItem("vintuna-search") || "");
  const [cart, setCart] = useState(readSavedCart);
  const [panel, setPanel] = useState(null);
  const [quickProduct, setQuickProduct] = useState(null);
  const [adminToken, setAdminToken] = useState(() => sessionStorage.getItem("vintuna-admin-token") || "");
  const [toast, setToast] = useState("");
  const [adminBusy, setAdminBusy] = useState(false);
  const [countdown, setCountdown] = useState(8 * 60 * 60 + 24 * 60 + 16);
  const isAdminRoute = window.location.pathname.replace(/\/+$/, "") === "/admin";

  const productById = useMemo(() => new Map(products.map(product => [String(product.id), product])), [products]);
  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter(product => {
      const matchesCategory = category === "All" || product.category === category;
      const matchesSearch = !query || `${product.name} ${product.category}`.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => {
    const product = productById.get(String(item.id));
    return total + (product ? product.price * item.quantity : 0);
  }, 0);

  useEffect(() => {
    let active = true;
    fetch("/api/products")
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load products.");
        if (active) {
          setProducts(data);
          setProductsError("");
        }
      })
      .catch(error => {
        if (active) setProductsError(error.message);
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    localStorage.setItem("vintuna-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("vintuna-category", category);
    localStorage.setItem("vintuna-search", search);
  }, [category, search]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(value => value > 0 ? value - 1 : 8 * 60 * 60);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") setPanel(null);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function chooseCategory(value) {
    setCategory(value);
    document.getElementById("productsTitle")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function addToCart(productId) {
    const id = String(productId);
    setCart(current => {
      const existing = current.find(item => String(item.id) === id);
      return existing
        ? current.map(item => String(item.id) === id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { id, quantity: 1 }];
    });
    setToast("Added to your cart");
  }

  function changeQuantity(productId, amount) {
    const id = String(productId);
    setCart(current => current
      .map(item => String(item.id) === id ? { ...item, quantity: item.quantity + amount } : item)
      .filter(item => item.quantity > 0));
  }

  async function submitAdminLogin(event) {
    event.preventDefault();
    setAdminBusy(true);
    try {
      const formData = new FormData(event.currentTarget);
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: formData.get("password") })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not sign in.");
      sessionStorage.setItem("vintuna-admin-token", data.token);
      setAdminToken(data.token);
      setToast("Admin signed in");
    } catch (error) {
      setToast(error.message);
    } finally {
      setAdminBusy(false);
    }
  }

  async function submitProduct(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const photo = formData.get("image");
    if (!(photo instanceof File) || !photo.size) {
      setToast("Choose a product photo.");
      return;
    }
    if (photo.size > 3 * 1024 * 1024) {
      setToast("Choose an image smaller than 3 MB.");
      return;
    }

    setAdminBusy(true);
    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          sessionStorage.removeItem("vintuna-admin-token");
          setAdminToken("");
        }
        throw new Error(data.error || "Could not save product.");
      }
      setProducts(current => [data, ...current]);
      form.reset();
      setToast("Product saved online");
      if (!isAdminRoute) {
        setCategory(data.category);
        setSearch("");
        setPanel(null);
        document.getElementById("productsTitle")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch (error) {
      setToast(error.message);
    } finally {
      setAdminBusy(false);
    }
  }

  function sendOrder(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const lines = cart.flatMap(item => {
      const product = productById.get(String(item.id));
      return product ? [`• ${product.name} x${item.quantity} — ${money(product.price * item.quantity)}`] : [];
    });
    const message = [
      "Hello Vintuna, I would like to place an order:",
      "",
      ...lines,
      "",
      `Total: ${money(cartTotal)}`,
      `Name: ${formData.get("name")}`,
      `Phone: ${formData.get("phone")}`,
      `Address: ${formData.get("address")}`,
      `Delivery: ${formData.get("delivery")}`
    ].join("\n");
    window.open(`https://wa.me/9779804348400?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  function showQuickView(product) {
    setQuickProduct(product);
    setPanel("quick");
  }

  function logoutAdmin() {
    sessionStorage.removeItem("vintuna-admin-token");
    setAdminToken("");
    setToast("Admin signed out");
  }

  const timeParts = [
    String(Math.floor(countdown / 3600)).padStart(2, "0"),
    String(Math.floor((countdown % 3600) / 60)).padStart(2, "0"),
    String(countdown % 60).padStart(2, "0")
  ];

  if (isAdminRoute) {
    return (
      <AdminPanel
        token={adminToken}
        products={products}
        productsError={productsError}
        productsLoading={productsLoading}
        busy={adminBusy}
        toast={toast}
        onLogin={submitAdminLogin}
        onSaveProduct={submitProduct}
        onLogout={logoutAdmin}
      />
    );
  }

  return (
    <>
      <div className="topbar">
        <div className="container topbar-inner">
          <span className="topbar-location"><span aria-hidden="true">⌖</span> Itahari Purbaline, below Machhapuchchhre Bank</span>
          <a href="tel:+9779804348400"><span aria-hidden="true">☎</span> +977 9804348400</a>
        </div>
      </div>

      <header className="header">
        <div className="container header-inner">
          <a className="brand" href="#" aria-label="Vintuna home">
            <span className="brand-mark">V</span>
            <span><strong>VINTUNA</strong><small>SMART PEOPLE SMART CHOICE</small></span>
          </a>
          <form className="search" role="search" onSubmit={event => {
            event.preventDefault();
            document.getElementById("productsTitle")?.scrollIntoView({ behavior: "smooth" });
          }}>
            <select aria-label="Search category" value={category} onChange={event => setCategory(event.target.value)}>
              <option value="All">All Categories</option>
              {categories.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}
            </select>
            <input
              type="search"
              placeholder="Search in Vintuna"
              autoComplete="off"
              aria-label="Search products"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
            <button type="submit" aria-label="Search">⌕</button>
          </form>
          <button className="cart-button" type="button" onClick={() => setPanel("cart")} aria-label="Open shopping cart">
            <span className="cart-icon" aria-hidden="true">🛒</span>
            <span className="cart-count">{cartCount}</span>
          </button>
        </div>
      </header>

      <nav className="category-nav" aria-label="Product categories">
        <div className="container category-nav-inner">
          <button className="category-menu" type="button" onClick={() => chooseCategory("All")}><span aria-hidden="true">☰</span> All Categories</button>
          <div className="nav-links">
            {categories.filter(item => item.name !== "Belts").map(item => (
              <button type="button" key={item.name} onClick={() => chooseCategory(item.name)}>
                {item.name === "Purses" ? "Bags" : item.name}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main>
        <section className="hero container" aria-label="Promotions">
          <div className="hero-copy">
            <span className="eyebrow">VINTUNA COLLECTION • 2026</span>
            <h1>Made for your<br /><em>everyday style.</em></h1>
            <p>Curated watches, sunglasses, beauty, bags and accessories at the right price.</p>
            <button className="primary-button" type="button" onClick={() => document.getElementById("productsTitle")?.scrollIntoView({ behavior: "smooth" })}>
              Explore collection <span>→</span>
            </button>
          </div>
          <div className="hero-reference" aria-hidden="true">
            <div className="reference-fallback">
              <div className="fallback-bag"><span>V</span></div>
              <div className="fallback-watch"><i /></div>
              <div className="fallback-glasses"><i /><i /></div>
            </div>
            <span className="hero-price-tag">From <strong>रु 1,100</strong></span>
          </div>
        </section>

        <section className="deal-strip container">
          <div className="deal-title">
            <span className="deal-icon">ϟ</span>
            <div><strong>Flash Sale</strong><small>Hot deals, limited time</small></div>
          </div>
          <div className="countdown" aria-label="Sale countdown">
            {timeParts.map((part, index) => (
              <span className="countdown-part" key={index}><b>{part}</b>{index < 2 && <i>:</i>}</span>
            ))}
          </div>
          <button type="button" onClick={() => document.getElementById("productsTitle")?.scrollIntoView({ behavior: "smooth" })}>View all deals →</button>
        </section>

        <section className="categories container" aria-labelledby="categoryTitle">
          <div className="section-heading">
            <div><span className="section-kicker">EXPLORE</span><h2 id="categoryTitle">Shop by Category</h2></div>
            <div className="section-actions">
              <button className="outline-button" type="button" onClick={() => window.open("https://wa.me/9779804348400?text=Hello%20Vintuna%2C%20I%20would%20like%20to%20share%20a%20product%20photo.", "_blank", "noopener,noreferrer")}>Send product photo</button>
              <a className="outline-button admin-panel-link" href="/admin">Admin panel</a>
            </div>
          </div>
          <div className="category-grid">
            {categories.map(item => (
              <button type="button" className="category-card" key={item.name} onClick={() => chooseCategory(item.name)}>
                <span className="category-icon" style={{ background: item.color }}>{item.icon}</span>
                <strong>{item.name}</strong>
              </button>
            ))}
          </div>
        </section>

        <section className="products-section container" aria-labelledby="productsTitle">
          <div className="section-heading">
            <div><span className="section-kicker">JUST FOR YOU</span><h2 id="productsTitle">{category === "All" ? "Popular Products" : category}</h2></div>
            <button className="outline-button" type="button" onClick={() => { setCategory("All"); setSearch(""); }}>View all products</button>
          </div>
          {productsLoading && <p className="loading-message" role="status">Loading products…</p>}
          {productsError && (
            <div className="products-error" role="alert">
              <p>{productsError}</p>
              <button className="outline-button" type="button" onClick={() => window.location.reload()}>Retry</button>
            </div>
          )}
          {!productsLoading && !productsError && (
            <>
              <div className="product-grid">
                {visibleProducts.map(product => (
                  <article className="product-card" key={product.id}>
                    <button type="button" className="product-image" onClick={() => showQuickView(product)} aria-label={`Quick view ${product.name}`}>
                      <ProductImage product={product} />
                    </button>
                    <div className="product-info">
                      <span className="product-category">{product.category}</span>
                      <h3 className="product-name">{product.name}</h3>
                      <div className="rating">{product.rating ? <>★★★★★ <span>{product.rating} ({product.reviews})</span></> : <span>New product</span>}</div>
                      <div className="price-row">
                        <div className="price"><strong>{money(product.price)}</strong>{product.oldPrice && <del>{money(product.oldPrice)}</del>}</div>
                        {product.badge && <span className="discount">{product.badge}</span>}
                      </div>
                      <div className="card-actions">
                        <button type="button" className="add-button" onClick={() => addToCart(product.id)}>Add to Cart</button>
                        <button type="button" className="quick-button" onClick={() => showQuickView(product)} aria-label={`Quick view ${product.name}`}>⊙</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              {!visibleProducts.length && <p className="no-results">No products found. Try another search.</p>}
            </>
          )}
        </section>
      </main>

      <footer>
        <div className="container footer-grid">
          <div className="footer-brand">
            <a className="brand light" href="#">
              <span className="brand-mark">V</span>
              <span><strong>VINTUNA</strong><small>SMART PEOPLE SMART CHOICE</small></span>
            </a>
            <p>Your neighborhood destination for everyday style and beauty.</p>
          </div>
          <div>
            <h3>Visit us</h3>
            <p>Itahari Purbaline,<br />right below Machhapuchchhre Bank,<br />Sunsari, Koshi Province, Nepal</p>
            <a className="directions" href="https://www.google.com/maps/search/?api=1&query=Machhapuchchhre+Bank+Itahari+Purbaline" target="_blank" rel="noreferrer">Get directions ↗</a>
          </div>
          <div>
            <h3>Contact</h3>
            <p><a href="tel:+9779804348400">+977 9804348400</a></p>
            <p><a href="https://wa.me/9779804348400" target="_blank" rel="noreferrer">Chat on WhatsApp</a></p>
          </div>
          <div>
            <h3>Shopping</h3>
            {categories.slice(0, 4).map(item => (
              <button type="button" key={item.name} onClick={() => chooseCategory(item.name)}>{item.name === "Purses" ? "Bags" : item.name}</button>
            ))}
          </div>
        </div>
        <div className="footer-bottom"><div className="container"><span>© 2026 Vintuna. All rights reserved.</span><span>Cash on Delivery • In-store Pickup</span></div></div>
      </footer>

      <div className={`overlay${panel ? " active" : ""}`} onClick={() => setPanel(null)} aria-hidden="true" />

      <aside className={`cart-drawer${panel === "cart" ? " open" : ""}`} aria-label="Shopping cart" aria-hidden={panel !== "cart"}>
        <div className="drawer-header">
          <h2>Your Cart <span>({cartCount})</span></h2>
          <button type="button" className="icon-button" onClick={() => setPanel(null)} aria-label="Close cart">×</button>
        </div>
        <div className="cart-items">
          {!cart.length ? (
            <div className="empty-cart"><div><span>🛍️</span><p>Your cart is empty</p></div></div>
          ) : cart.map(item => {
            const product = productById.get(String(item.id));
            if (!product) return null;
            return (
              <div className="cart-item" key={item.id}>
                <ProductImage product={product} />
                <div>
                  <p className="cart-item-name">{product.name}</p>
                  <span className="cart-item-price">{money(product.price)}</span>
                  <div className="quantity">
                    <button type="button" onClick={() => changeQuantity(product.id, -1)} aria-label="Decrease quantity">−</button>
                    <span>{item.quantity}</span>
                    <button type="button" onClick={() => changeQuantity(product.id, 1)} aria-label="Increase quantity">+</button>
                  </div>
                </div>
                <button type="button" className="remove-item" onClick={() => changeQuantity(product.id, -item.quantity)} aria-label={`Remove ${product.name}`}>×</button>
              </div>
            );
          })}
        </div>
        <div className="cart-footer">
          <div className="subtotal"><span>Subtotal</span><strong>{money(cartTotal)}</strong></div>
          <button className="checkout-button" type="button" disabled={!cart.length} onClick={() => setPanel("checkout")}>Proceed to Checkout</button>
        </div>
      </aside>

      <section className={`modal${panel === "quick" ? " open" : ""}`} role="dialog" aria-modal="true" aria-hidden={panel !== "quick"} aria-label="Product details">
        <button type="button" className="modal-close" onClick={() => setPanel(null)} aria-label="Close">×</button>
        {quickProduct && (
          <div className="quick-view-grid">
            <ProductImage product={quickProduct} />
            <div className="quick-details">
              <span className="product-category">{quickProduct.category}</span>
              <h2>{quickProduct.name}</h2>
              <div className="rating">{quickProduct.rating ? <>★★★★★ <span>{quickProduct.rating} ({quickProduct.reviews} reviews)</span></> : <span>New product</span>}</div>
              <p>A thoughtfully selected Vintuna favorite, made for everyday style and dependable use.</p>
              <div className="quick-price">{money(quickProduct.price)}</div>
              {quickProduct.oldPrice && <del className="quick-old-price">{money(quickProduct.oldPrice)}</del>}
              <button type="button" className="add-button" onClick={() => addToCart(quickProduct.id)}>Add to Cart</button>
            </div>
          </div>
        )}
      </section>

      <section className={`modal checkout-modal${panel === "checkout" ? " open" : ""}`} role="dialog" aria-modal="true" aria-hidden={panel !== "checkout"} aria-labelledby="checkoutTitle">
        <button type="button" className="modal-close" onClick={() => setPanel(null)} aria-label="Close">×</button>
        <div className="checkout-header"><span>Checkout Inquiry</span><h2 id="checkoutTitle">Complete your order</h2></div>
        <form onSubmit={sendOrder}>
          <div className="form-grid">
            <label>Full name<input name="name" required placeholder="Your name" /></label>
            <label>Phone number<input name="phone" required inputMode="tel" placeholder="9800000000" /></label>
          </div>
          <label>Delivery address<textarea name="address" required rows="3" placeholder="House / area / municipality" /></label>
          <fieldset>
            <legend>Delivery option</legend>
            <label className="radio-card"><input type="radio" name="delivery" value="Cash on Delivery" defaultChecked /><span><strong>Cash on Delivery</strong><small>Pay when your order arrives</small></span></label>
            <label className="radio-card"><input type="radio" name="delivery" value="In-Store Pickup" /><span><strong>In-Store Pickup</strong><small>At Itahari Purbaline, below Machhapuchchhre Bank</small></span></label>
          </fieldset>
          <div className="checkout-total"><span>Order total</span><strong>{money(cartTotal)}</strong></div>
          <button className="checkout-button" type="submit">Place inquiry via WhatsApp</button>
        </form>
      </section>

      <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite">{toast}</div>
    </>
  );
}

export default App;
