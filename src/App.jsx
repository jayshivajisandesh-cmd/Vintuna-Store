import { useEffect, useMemo, useState } from "react";
import { defaultHomepage } from "../shared/default-homepage.js";

// Checkout settings: change these values when your shop's payment details change.
const SHOP_CONFIG = {
  whatsappNumber: "9779804348400", // WhatsApp number with country code; digits only.
  esewaNumber: "9804348400", // Vintuna eSewa number.
  esewaAccountName: "Shyam Mobile Center",
  esewaQrImage: "esewa-qr.png", // Keep this image beside index.html.
  deliveryCharges: { sunsari: 100, outsideSunsari: 150 }, // Amounts in Nepali rupees.
  deliveryAreas: [
    { id: "sunsari", label: "Sunsari bhitra" },
    { id: "outsideSunsari", label: "Sunsari bahira" }
  ],
  paymentMethods: [
    { id: "cod", label: "Cash on Delivery" },
    { id: "esewa", label: "eSewa (QR)" }
  ]
};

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
const rupees = value => `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;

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

function LiveWatch({ artworkUrl }) {
  const [clock, setClock] = useState(() => {
    const now = new Date();
    return {
      now,
      secondAngle: (now.getSeconds() + now.getMilliseconds() / 1000) * 6
    };
  });

  useEffect(() => {
    let lastTimestamp = clock.now.getTime();
    let secondAngle = clock.secondAngle;
    const timer = window.setInterval(() => {
      const timestamp = Date.now();
      secondAngle += (timestamp - lastTimestamp) * 0.006;
      lastTimestamp = timestamp;
      setClock({ now: new Date(timestamp), secondAngle });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const seconds = clock.now.getSeconds() + clock.now.getMilliseconds() / 1000;
  const hourAngle = ((clock.now.getHours() % 12) + clock.now.getMinutes() / 60) * 30;
  const minuteAngle = (clock.now.getMinutes() + seconds / 60) * 6;

  return (
    <div
      className="hero-watch-area"
      role="img"
      aria-label={`Live watch showing ${clock.now.toLocaleTimeString()}`}
    >
      {artworkUrl && <img className="hero-watch-art" src={artworkUrl} alt="" />}
      <svg className="hero-watch-ring" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
        <defs>
          <path id="vintuna-watch-ring" d="M 200,17 a 183,183 0 1,1 0,366 a 183,183 0 1,1 0,-366" />
        </defs>
        <text>
          <textPath href="#vintuna-watch-ring" textLength="1120" lengthAdjust="spacing">
            VINTUNA • SMART PEOPLE SMART CHOICE • WATCHES • EYEWEAR • JEWELRY • VINTUNA • SMART PEOPLE SMART CHOICE • WATCHES • EYEWEAR • JEWELRY •
          </textPath>
        </text>
      </svg>
      <div className="hero-watch-face">
        <span className="hero-watch-brand">Vintuna</span>
        {Array.from({ length: 12 }, (_, index) => (
          <span
            className={`hero-watch-tick${index % 3 === 0 ? " major" : ""}`}
            key={index}
            style={{ "--tick-angle": `${index * 30}deg` }}
          />
        ))}
        <span className="hero-watch-hand hour" style={{ transform: `translateX(-50%) rotate(${hourAngle}deg)` }} />
        <span className="hero-watch-hand minute" style={{ transform: `translateX(-50%) rotate(${minuteAngle}deg)` }} />
        <span className="hero-watch-hand second" style={{ transform: `translateX(-50%) rotate(${clock.secondAngle}deg)` }} />
        <span className="hero-watch-center" />
      </div>
      <span className="hero-watch-caption" aria-hidden="true">Itahari · Nepal</span>
    </div>
  );
}

function ProductGallery({ product, selectedIndex, onSelectImage }) {
  const imageUrls = Array.isArray(product.imageUrls)
    ? product.imageUrls.filter(Boolean)
    : (product.imageUrl ? [product.imageUrl] : []);
  const activeIndex = imageUrls.length ? Math.min(selectedIndex, imageUrls.length - 1) : -1;
  const mainImage = imageUrls[activeIndex] || fallbackImage(product);
  const colorsMatchPhotos = Array.isArray(product.colors) && product.colors.length === imageUrls.length;
  return (
    <div className="quick-gallery">
      <img
        src={mainImage}
        alt={colorsMatchPhotos && product.colors[activeIndex] ? `${product.name} in ${product.colors[activeIndex]}` : product.name}
      />
      {imageUrls.length > 1 && (
        <div className="quick-gallery-thumbnails" aria-label="Product photos">
          {imageUrls.map((imageUrl, index) => (
            <button
              type="button"
              key={`${imageUrl}-${index}`}
              className={activeIndex === index ? "active" : ""}
              onClick={() => onSelectImage(index)}
              aria-label={`View photo ${index + 1}`}
            >
              <img src={imageUrl} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminPanel({ token, products, productsError, productsLoading, busy, toast, editing, homepage, onHomepageChange, onSaveHomepage, onLogin, onSaveProduct, onEditProduct, onDeleteProduct, onCancelEdit, onLogout }) {
  const [adminSection, setAdminSection] = useState("products");
  const textField = (label, name, multiline = false) => (
    <label key={name}>{label}
      {multiline
        ? <textarea name={name} rows="3" value={homepage[name]} onChange={onHomepageChange} />
        : <input name={name} value={homepage[name]} onChange={onHomepageChange} />}
    </label>
  );
  const colorField = (label, name) => (
    <label key={name}>{label}<input name={name} type="color" value={homepage[name]} onChange={onHomepageChange} /></label>
  );
  return (
    <div className="admin-page">
      <header className="admin-header">
        <a className="brand" href="/" aria-label="Back to Vintuna storefront">
          <img className="brand-logo" src={homepage.logoUrl || "/vintuna-logo.jpg"} alt="" />
          <span><strong>{homepage.shopName}</strong><small>STORE ADMIN</small></span>
        </a>
        <a className="outline-button admin-back-link" href="/">← Back to storefront</a>
      </header>
      <main className="admin-main">
        <div className="admin-page-heading">
          <div>
            <span className="section-kicker">SHOP MANAGEMENT</span>
            <h1>Product admin</h1>
            <p>Add, edit, or remove products and Cloudinary photos.</p>
          </div>
          {token && <button className="outline-button" type="button" onClick={onLogout}>Sign out</button>}
        </div>
        {!token ? (
          <section className="admin-login-card" aria-labelledby="adminLoginTitle">
            <div className="admin-card-icon" aria-hidden="true">⌑</div>
            <h2 id="adminLoginTitle">Admin sign in</h2>
            <p>Sign in with the store admin password.</p>
            <form className="product-form" onSubmit={onLogin}>
              <label>Admin password<input name="password" type="password" autoComplete="current-password" required /></label>
              <button className="checkout-button" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
            </form>
          </section>
        ) : (
          <>
          <div className="admin-section-tabs" role="tablist" aria-label="Admin sections">
            <button type="button" className={adminSection === "products" ? "active" : ""} onClick={() => setAdminSection("products")}>Products</button>
            <button type="button" className={adminSection === "homepage" ? "active" : ""} onClick={() => setAdminSection("homepage")}>Homepage editor</button>
          </div>
          {adminSection === "products" ? <div className="admin-dashboard">
            <section className="admin-form-card" aria-labelledby="uploadTitle">
              <div className="admin-card-heading">
                <span className="section-kicker">CATALOG</span>
                <h2 id="uploadTitle">{editing ? "Edit product" : "Upload a product"}</h2>
              </div>
              <form className="product-form" onSubmit={onSaveProduct}>
                <label>Product name<input name="name" required maxLength="80" defaultValue={editing?.name || ""} /></label>
                <label>Description<textarea name="description" maxLength="500" rows="4" defaultValue={editing?.description || ""} placeholder="Describe the product..." /></label>
                <div className="form-grid">
                  <label>Category
                    <select name="category" required defaultValue={editing?.category || "Watches"}>
                      {categories.map(item => <option key={item.name} value={item.name}>{item.name === "Purses" ? "Bags / Purses" : item.name}</option>)}
                    </select>
                  </label>
                  <label>Price (रु)<input name="price" type="number" min="1" step="1" required defaultValue={editing?.price || ""} /></label>
                </div>
                <div className="form-grid">
                  <label>Original price (रु)<input name="oldPrice" type="number" min="1" step="1" defaultValue={editing?.oldPrice || ""} /></label>
                  <label>Fallback product color<input name="color" type="color" defaultValue={/^#[0-9a-f]{6}$/i.test(editing?.color || "") ? editing.color : "#d5bbb0"} /></label>
                </div>
                <label>
                  Available colors
                  <input name="colors" placeholder="Red, Blue, Black" defaultValue={Array.isArray(editing?.colors) ? editing.colors.join(", ") : ""} />
                  <small className="admin-help-text">Color ko naam ra product photos eutai order ma rakhnu hos, euta color ko euta photo.</small>
                </label>
                <label>
                  Product photos (choose up to 5)
                  <input name="images" type="file" accept="image/*" multiple required={!editing} />
                  <small className="admin-help-text">Pahilo photo pahilo color sanga, dosro photo dosro color sanga match huncha.</small>
                </label>
                {editing?.imageUrls?.length > 0 && (
                  <div className="admin-existing-photos">
                    {editing.imageUrls.map((imageUrl, index) => (
                      <img key={imageUrl} src={imageUrl} alt={`Existing product photo ${index + 1}`} />
                    ))}
                  </div>
                )}
                <button className="checkout-button" type="submit" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Add product"}</button>
                {editing && <button className="outline-button" type="button" onClick={onCancelEdit}>Cancel edit</button>}
              </form>
            </section>
            <section className="admin-products-card" aria-labelledby="adminProductsTitle">
              <div className="admin-card-heading admin-products-heading">
                <div><span className="section-kicker">STORE CATALOG</span><h2 id="adminProductsTitle">Products</h2></div>
                <span className="admin-product-count">{products.length}</span>
              </div>
              {productsLoading && <p className="loading-message">Loading products…</p>}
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
                        <span>
                          <button type="button" onClick={() => onEditProduct(product)}>Edit</button>
                          <button type="button" onClick={() => onDeleteProduct(product)}>Delete</button>
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div> : (
            <form className="homepage-editor" onSubmit={onSaveHomepage}>
              <p className="homepage-upload-note">The live watch and rotating Vintuna text appear by default. Uploaded hero artwork is shown as a subtle backdrop; logo and custom hero uploads need Cloudinary credentials in your local .env file.</p>
              <section className="admin-form-card">
                <div className="admin-card-heading"><span className="section-kicker">BRAND</span><h2>Shop identity & contact</h2></div>
                <div className="product-form homepage-field-grid">
                  {textField("Shop name", "shopName")}
                  {textField("Tagline", "tagline")}
                  {textField("Location in top bar", "location")}
                  {textField("Phone / WhatsApp number", "phoneNumber")}
                </div>
                <div className="form-grid homepage-assets">
                  <label>Shop logo (image)<input name="logoImage" type="file" accept="image/*" /></label>
                  {homepage.logoUrl && <label className="homepage-clear-image"><input name="clearLogoImage" type="checkbox" value="true" /> Remove custom logo</label>}
                  {homepage.logoUrl && <img className="homepage-image-preview" src={homepage.logoUrl} alt="Current shop logo" />}
                </div>
              </section>
              <section className="admin-form-card">
                <div className="admin-card-heading"><span className="section-kicker">HERO / HOLOGRAM</span><h2>Homepage banner</h2></div>
                <div className="product-form homepage-field-grid">
                  {textField("Small top line", "heroEyebrow")}
                  {textField("Main heading", "heroTitle")}
                  {textField("Highlighted heading", "heroAccent")}
                  {textField("Description", "heroDescription", true)}
                  {textField("Button text", "heroCta")}
                  {textField("Price badge label", "heroPriceLabel")}
                  {textField("Price badge text", "heroPrice")}
                </div>
                <div className="form-grid homepage-assets">
                  <label>Hero artwork / hologram (image)<input name="heroImage" type="file" accept="image/*" /></label>
                  {homepage.heroArtUrl && <label className="homepage-clear-image"><input name="clearHeroImage" type="checkbox" value="true" /> Remove custom hero artwork</label>}
                  {homepage.heroArtUrl && <img className="homepage-image-preview" src={homepage.heroArtUrl} alt="Current hero artwork" />}
                </div>
                <div className="form-grid homepage-color-grid">
                  {colorField("Hero background start", "heroBackgroundStart")}
                  {colorField("Hero background middle", "heroBackgroundMiddle")}
                  {colorField("Hero background end", "heroBackgroundEnd")}
                </div>
              </section>
              <section className="admin-form-card">
                <div className="admin-card-heading"><span className="section-kicker">PAGE SECTIONS</span><h2>Sale, categories & products</h2></div>
                <div className="product-form homepage-field-grid">
                  {textField("Sale title", "dealTitle")}
                  {textField("Sale subtitle", "dealSubtitle")}
                  {textField("Sale button text", "dealCta")}
                  {textField("Categories small heading", "categoriesKicker")}
                  {textField("Categories title", "categoriesTitle")}
                  {textField("Products small heading", "productsKicker")}
                  {textField("Products title", "productsTitle")}
                  {textField("View all products button", "productsViewAll")}
                </div>
                <div className="form-grid homepage-color-grid">
                  {colorField("Page background", "siteBackground")}
                  {colorField("Header background", "headerBackground")}
                  {colorField("Brand / button accent", "accentColor")}
                  {colorField("Sale banner background", "dealBackground")}
                  {colorField("Category tile background", "categoryTileBackground")}
                </div>
              </section>
              <section className="admin-form-card">
                <div className="admin-card-heading"><span className="section-kicker">FOOTER</span><h2>Footer content & colors</h2></div>
                <div className="product-form homepage-field-grid">
                  {textField("Shop description", "footerDescription", true)}
                  {textField("Visit section title", "visitTitle")}
                  {textField("Address", "address", true)}
                  {textField("Contact section title", "contactTitle")}
                  {textField("Shopping section title", "shoppingTitle")}
                  {textField("Copyright line", "copyright")}
                  {textField("Delivery / pickup note", "deliveryNote")}
                </div>
                <div className="form-grid homepage-color-grid">{colorField("Footer background", "footerBackground")}</div>
              </section>
              <button className="checkout-button homepage-save-button" type="submit" disabled={busy}>{busy ? "Saving homepage…" : "Save homepage changes"}</button>
            </form>
          )}
          </>
        )}
      </main>
      <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}

function App() {
  const [homepage, setHomepage] = useState(defaultHomepage);
  const [products, setProducts] = useState([]);
  const [productsError, setProductsError] = useState("");
  const [productsLoading, setProductsLoading] = useState(true);
  const [category, setCategory] = useState(() => localStorage.getItem("vintuna-category") || "All");
  const [search, setSearch] = useState(() => localStorage.getItem("vintuna-search") || "");
  const [cart, setCart] = useState(readSavedCart);
  const [panel, setPanel] = useState(null);
  const [deliveryArea, setDeliveryArea] = useState("sunsari");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [esewaPaid, setEsewaPaid] = useState(false);
  const [esewaQrError, setEsewaQrError] = useState(false);
  const [checkoutErrors, setCheckoutErrors] = useState({});
  const [orderConfirmation, setOrderConfirmation] = useState("");
  const [copyError, setCopyError] = useState("");
  const [pendingDeleteProduct, setPendingDeleteProduct] = useState(null);
  const [quickProduct, setQuickProduct] = useState(null);
  const [quickImageIndex, setQuickImageIndex] = useState(0);
  const [toast, setToast] = useState("");
  const [adminToken, setAdminToken] = useState(() => sessionStorage.getItem("vintuna-admin-token") || "");
  const [adminBusy, setAdminBusy] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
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
  const cartSubtotal = cart.reduce((total, item) => {
    const product = productById.get(String(item.id));
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
  const deliveryCharge = SHOP_CONFIG.deliveryCharges[deliveryArea];
  const cartTotal = cartSubtotal + deliveryCharge;
  const quickPhotoCount = quickProduct
    ? (Array.isArray(quickProduct.imageUrls) ? quickProduct.imageUrls.filter(Boolean).length : (quickProduct.imageUrl ? 1 : 0))
    : 0;
  const quickColorsMatchPhotos = Boolean(quickProduct?.colors?.length && quickProduct.colors.length === quickPhotoCount);

  useEffect(() => {
    let active = true;
    fetch("/api/homepage")
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load homepage settings.");
        if (active) setHomepage({ ...defaultHomepage, ...data });
      })
      .catch(error => {
        if (active) setToast(error.message);
      });
    return () => { active = false; };
  }, []);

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
    try {
      localStorage.setItem("vintuna-cart", JSON.stringify(cart));
    } catch {
      setToast("Could not save your cart on this device.");
    }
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
      if (event.key === "Escape") {
        setPanel(null);
        setPendingDeleteProduct(null);
      }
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
    setOrderConfirmation("");
    setToast("Added to your cart");
  }

  function changeQuantity(productId, amount) {
    const id = String(productId);
    setCart(current => current
      .map(item => String(item.id) === id ? { ...item, quantity: item.quantity + amount } : item)
      .filter(item => item.quantity > 0));
  }

  function openCheckout() {
    setCheckoutErrors({});
    setCopyError("");
    setEsewaPaid(false);
    if (deliveryArea === "outsideSunsari") setPaymentMethod("esewa");
    setPanel("checkout");
  }

  function changeDeliveryArea(area) {
    setDeliveryArea(area);
    setCheckoutErrors(current => ({ ...current, deliveryArea: "" }));
    if (area === "outsideSunsari") {
      setPaymentMethod("esewa");
      setEsewaPaid(false);
      setCheckoutErrors(current => ({ ...current, deliveryArea: "", payment: "" }));
    }
  }

  function clearCheckoutError(field) {
    setCheckoutErrors(current => current[field] ? { ...current, [field]: "" } : current);
  }

  async function copyEsewaNumber() {
    try {
      await navigator.clipboard.writeText(SHOP_CONFIG.esewaNumber);
      setCopyError("");
      setToast("Number copy bhayo.");
    } catch {
      setCopyError("Copy did not work. Please copy the number manually.");
    }
  }

  function sendOrder(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("fullName") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const address = String(formData.get("address") || "").trim();
    const note = String(formData.get("note") || "").trim();
    const phoneDigits = phone.replace(/\D/g, "");
    const deliveryAreaLabel = SHOP_CONFIG.deliveryAreas.find(area => area.id === deliveryArea)?.label || deliveryArea;
    const errors = {};
    if (name.length < 2) errors.fullName = "Kripaya pura naam lekhnu hos.";
    if (phoneDigits.length !== 9 && phoneDigits.length !== 10) errors.phone = "Phone number 9 wa 10 digits ko hunuparchha.";
    if (address.length < 5) errors.address = "Kripaya pura delivery address lekhnu hos.";
    if (!deliveryArea) errors.deliveryArea = "Delivery area chhannuhos.";
    if (!cart.length) errors.form = "Cart khali chha. Pahila product thapnuhos.";
    if (paymentMethod === "esewa" && !esewaPaid) errors.payment = "Order pathauna agadi eSewa payment gareko confirm garnuhos.";
    setCheckoutErrors(errors);
    if (Object.keys(errors).length) return;

    const lines = cart.flatMap(item => {
      const product = productById.get(String(item.id));
      return product
        ? [`• ${product.name} × ${item.quantity} — ${rupees(product.price * item.quantity)} (${rupees(product.price)} each)`]
        : [];
    });
    const selectedMethod = SHOP_CONFIG.paymentMethods.find(method => method.id === paymentMethod);
    const message = [
      `Namaste ${homepage.shopName}, I would like to place an order:`,
      "",
      ...lines,
      "",
      `Subtotal: ${rupees(cartSubtotal)}`,
      `Delivery charge: ${deliveryAreaLabel} — ${rupees(deliveryCharge)}`,
      `Total: ${rupees(cartTotal)}`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Address: ${address}`,
      `Payment method: ${selectedMethod?.label || paymentMethod}`,
      ...(note ? [`Note: ${note}`] : []),
      ...(paymentMethod === "esewa" ? ["eSewa (screenshot pathaunchhu)"] : [])
    ].join("\n");
    const whatsappWindow = window.open(
      `https://wa.me/${SHOP_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
    if (!whatsappWindow) {
      setCheckoutErrors({ form: "WhatsApp could not open. Allow pop-ups and try again." });
      return;
    }
    whatsappWindow.opener = null;
    setCart([]);
    setEsewaPaid(false);
    setCheckoutErrors({});
    setOrderConfirmation("Dhanyabad! Tapai ko order WhatsApp ma pugyo.");
    setPanel("cart");
  }

  function showQuickView(product) {
    setQuickProduct(product);
    setQuickImageIndex(0);
    setPanel("quick");
  }

  function productWhatsAppUrl(product) {
    const message = `Namaste ${homepage.shopName}, I am interested in ${product.name} (${rupees(product.price)}).`;
    return `https://wa.me/${SHOP_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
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
    const imageFiles = formData.getAll("images").filter(file => file instanceof File && file.size > 0);
    if (imageFiles.length > 5) {
      setToast("Choose at most 5 product photos.");
      return;
    }
    if (imageFiles.some(file => file.size > 3 * 1024 * 1024)) {
      setToast("Choose images smaller than 3 MB each.");
      return;
    }
    setAdminBusy(true);
    try {
      const response = await fetch(editingProduct ? `/api/products/${editingProduct.id}` : "/api/products", {
        method: editingProduct ? "PUT" : "POST",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: new FormData(form)
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          sessionStorage.removeItem("vintuna-admin-token");
          setAdminToken("");
          setEditingProduct(null);
        }
        throw new Error(data.error || "Could not save product.");
      }
      setProducts(current => editingProduct
        ? current.map(product => product.id === data.id ? data : product)
        : [data, ...current]);
      setEditingProduct(null);
      form.reset();
      setToast(editingProduct ? "Product updated" : "Product added");
    } catch (error) {
      setToast(error.message);
    } finally {
      setAdminBusy(false);
    }
  }

  function deleteProduct(product) {
    setPendingDeleteProduct(product);
  }

  async function confirmDeleteProduct() {
    if (!pendingDeleteProduct) return;
    setAdminBusy(true);
    try {
      const response = await fetch(`/api/products/${pendingDeleteProduct.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Could not delete product.");
      }
      setProducts(current => current.filter(item => item.id !== pendingDeleteProduct.id));
      if (editingProduct?.id === pendingDeleteProduct.id) setEditingProduct(null);
      setPendingDeleteProduct(null);
      setToast("Product deleted");
    } catch (error) {
      setToast(error.message);
    } finally {
      setAdminBusy(false);
    }
  }

  function logoutAdmin() {
    sessionStorage.removeItem("vintuna-admin-token");
    setAdminToken("");
    setEditingProduct(null);
  }

  function changeHomepage(event) {
    const { name, value } = event.target;
    setHomepage(current => ({ ...current, [name]: value }));
  }

  async function submitHomepage(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    for (const name of ["logoImage", "heroImage"]) {
      const file = formData.get(name);
      if (file instanceof File && file.size > 3 * 1024 * 1024) {
        setToast("Choose images smaller than 3 MB.");
        return;
      }
    }
    setAdminBusy(true);
    try {
      const response = await fetch("/api/homepage", {
        method: "PUT",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          sessionStorage.removeItem("vintuna-admin-token");
          setAdminToken("");
        }
        throw new Error(data.error || "Could not save homepage settings.");
      }
      setHomepage({ ...defaultHomepage, ...data });
      setToast("Homepage changes saved");
    } catch (error) {
      setToast(error.message);
    } finally {
      setAdminBusy(false);
    }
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
        editing={editingProduct}
        homepage={homepage}
        onHomepageChange={changeHomepage}
        onSaveHomepage={submitHomepage}
        onLogin={submitAdminLogin}
        onSaveProduct={submitProduct}
        onEditProduct={setEditingProduct}
        onDeleteProduct={deleteProduct}
        onCancelEdit={() => setEditingProduct(null)}
        onLogout={logoutAdmin}
      />
    );
  }

  return (
    <div className="storefront" style={{
      "--site-background": homepage.siteBackground,
      "--header-background": homepage.headerBackground,
      "--accent-color": homepage.accentColor,
      "--hero-start": homepage.heroBackgroundStart,
      "--hero-middle": homepage.heroBackgroundMiddle,
      "--hero-end": homepage.heroBackgroundEnd,
      "--deal-background": homepage.dealBackground,
      "--category-tile-background": homepage.categoryTileBackground,
      "--footer-background": homepage.footerBackground
    }}>
      <div className="topbar">
        <div className="container topbar-inner">
          <span className="topbar-location"><span aria-hidden="true">⌖</span> {homepage.location}</span>
          <a href={`tel:${homepage.phoneNumber.replace(/[^\d+]/g, "")}`}><span aria-hidden="true">☎</span> {homepage.phoneNumber}</a>
        </div>
      </div>

      <header className="header">
        <div className="container header-inner">
          <a className="brand" href="#" aria-label="Vintuna home">
            <img className="brand-logo" src={homepage.logoUrl || "/vintuna-logo.jpg"} alt="" />
            <span><strong>{homepage.shopName}</strong><small>{homepage.tagline}</small></span>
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
              placeholder={`Search in ${homepage.shopName}`}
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
            <span className="eyebrow">{homepage.heroEyebrow}</span>
            <h1>{homepage.heroTitle}<br /><em>{homepage.heroAccent}</em></h1>
            <p>{homepage.heroDescription}</p>
            <button className="primary-button" type="button" onClick={() => document.getElementById("productsTitle")?.scrollIntoView({ behavior: "smooth" })}>
              {homepage.heroCta} <span>→</span>
            </button>
            <p className="hero-price-note">{homepage.heroPriceLabel} <strong>{homepage.heroPrice}</strong></p>
          </div>
          <LiveWatch artworkUrl={homepage.heroArtUrl} />
        </section>

        <section className="deal-strip container">
          <div className="deal-title">
            <span className="deal-icon">ϟ</span>
            <div><strong>{homepage.dealTitle}</strong><small>{homepage.dealSubtitle}</small></div>
          </div>
          <div className="countdown" aria-label="Sale countdown">
            {timeParts.map((part, index) => (
              <span className="countdown-part" key={index}><b>{part}</b>{index < 2 && <i>:</i>}</span>
            ))}
          </div>
          <button type="button" onClick={() => document.getElementById("productsTitle")?.scrollIntoView({ behavior: "smooth" })}>{homepage.dealCta} →</button>
        </section>

        <section className="categories container" aria-labelledby="categoryTitle">
          <div className="section-heading">
            <div><span className="section-kicker">{homepage.categoriesKicker}</span><h2 id="categoryTitle">{homepage.categoriesTitle}</h2></div>
            <div className="section-actions">
              <button className="outline-button" type="button" onClick={() => window.open(`https://wa.me/${homepage.phoneNumber.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${homepage.shopName}, I would like to share a product photo.`)}`, "_blank", "noopener,noreferrer")}>Send product photo</button>
              <a className="outline-button admin-panel-link" href="/admin">Admin panel</a>
            </div>
          </div>
          <div className="category-grid">
            {categories.map(item => (
              <button type="button" className="category-card" key={item.name} onClick={() => chooseCategory(item.name)}>
                <span className="category-icon" style={{ background: homepage.categoryTileBackground }}>{item.icon}</span>
                <strong>{item.name}</strong>
              </button>
            ))}
          </div>
        </section>

        <section className="products-section container" aria-labelledby="productsTitle">
          <div className="section-heading">
            <div><span className="section-kicker">{homepage.productsKicker}</span><h2 id="productsTitle">{category === "All" ? homepage.productsTitle : category}</h2></div>
            <button className="outline-button" type="button" onClick={() => { setCategory("All"); setSearch(""); }}>{homepage.productsViewAll}</button>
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
                        <button type="button" className="add-button" onClick={() => addToCart(product.id)}>Cart ma thapne</button>
                        <a className="whatsapp-button" href={productWhatsAppUrl(product)} target="_blank" rel="noopener noreferrer" aria-label={`Ask about ${product.name} on WhatsApp`}>WhatsApp</a>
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
              <img className="brand-logo" src={homepage.logoUrl || "/vintuna-logo.jpg"} alt="" />
              <span><strong>{homepage.shopName}</strong><small>{homepage.tagline}</small></span>
            </a>
            <p>{homepage.footerDescription}</p>
          </div>
          <div>
            <h3>{homepage.visitTitle}</h3>
            <p className="homepage-address">{homepage.address}</p>
            <a className="directions" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(homepage.address)}`} target="_blank" rel="noreferrer">Get directions ↗</a>
          </div>
          <div>
            <h3>{homepage.contactTitle}</h3>
            <p><a href={`tel:${homepage.phoneNumber.replace(/[^\d+]/g, "")}`}>{homepage.phoneNumber}</a></p>
            <p><a href={`https://wa.me/${homepage.phoneNumber.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">Chat on WhatsApp</a></p>
          </div>
          <div>
            <h3>{homepage.shoppingTitle}</h3>
            {categories.slice(0, 4).map(item => (
              <button type="button" key={item.name} onClick={() => chooseCategory(item.name)}>{item.name === "Purses" ? "Bags" : item.name}</button>
            ))}
          </div>
        </div>
        <div className="footer-bottom"><div className="container"><span>{homepage.copyright}</span><span>{homepage.deliveryNote}</span></div></div>
      </footer>

      <button
        type="button"
        className="floating-cart"
        onClick={() => { setOrderConfirmation(""); setPanel("cart"); }}
        aria-label={`Open cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
      >
        <span aria-hidden="true">🛒</span><span>Cart</span><b>{cartCount}</b>
      </button>

      <div
        className={`overlay${panel || pendingDeleteProduct ? " active" : ""}`}
        onClick={() => {
          if (pendingDeleteProduct) setPendingDeleteProduct(null);
          else setPanel(null);
        }}
        aria-hidden="true"
      />

      <aside
        className={`cart-drawer${panel === "cart" || panel === "checkout" ? " open" : ""}${panel === "checkout" ? " checkout-open" : ""}`}
        role="dialog"
        aria-modal={panel === "cart" || panel === "checkout"}
        aria-label={panel === "checkout" ? "Checkout" : "Shopping cart"}
        aria-hidden={panel !== "cart" && panel !== "checkout"}
      >
        <div className="drawer-header">
          {panel === "checkout" && <button type="button" className="icon-button drawer-back" onClick={() => setPanel("cart")} aria-label="Back to cart">←</button>}
          <h2 id="checkoutTitle">{panel === "checkout" ? "Checkout" : "Your Cart"} <span>({cartCount})</span></h2>
          <button type="button" className="icon-button" onClick={() => setPanel(null)} aria-label="Close cart">×</button>
        </div>
        {panel === "checkout" ? (
          <form className="drawer-checkout" onSubmit={sendOrder} noValidate>
            <div className="checkout-form-scroll">
              <p className="checkout-intro">Order details · Delivery ra payment ko jankari bharna hos.</p>
              {checkoutErrors.form && <p className="field-error" role="alert">{checkoutErrors.form}</p>}
              <label htmlFor="checkout-full-name">Full name
                <input id="checkout-full-name" name="fullName" autoComplete="name" aria-invalid={Boolean(checkoutErrors.fullName)} aria-describedby={checkoutErrors.fullName ? "checkout-name-error" : undefined} onChange={() => clearCheckoutError("fullName")} />
              </label>
              {checkoutErrors.fullName && <p id="checkout-name-error" className="field-error" role="alert">{checkoutErrors.fullName}</p>}
              <label htmlFor="checkout-phone">Phone number
                <input id="checkout-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" aria-invalid={Boolean(checkoutErrors.phone)} aria-describedby={checkoutErrors.phone ? "checkout-phone-error" : undefined} onChange={() => clearCheckoutError("phone")} />
              </label>
              {checkoutErrors.phone && <p id="checkout-phone-error" className="field-error" role="alert">{checkoutErrors.phone}</p>}
              <label htmlFor="checkout-address">Delivery address
                <textarea id="checkout-address" name="address" rows="3" autoComplete="street-address" placeholder="House / area / municipality" aria-invalid={Boolean(checkoutErrors.address)} aria-describedby={checkoutErrors.address ? "checkout-address-error" : undefined} onChange={() => clearCheckoutError("address")} />
              </label>
              {checkoutErrors.address && <p id="checkout-address-error" className="field-error" role="alert">{checkoutErrors.address}</p>}
              <label htmlFor="checkout-delivery-area">Delivery kaha?
                <select
                  id="checkout-delivery-area"
                  name="deliveryArea"
                  value={deliveryArea}
                  aria-invalid={Boolean(checkoutErrors.deliveryArea)}
                  aria-describedby={checkoutErrors.deliveryArea ? "checkout-delivery-error" : undefined}
                  onChange={event => changeDeliveryArea(event.target.value)}
                >
                  {SHOP_CONFIG.deliveryAreas.map(area => (
                    <option key={area.id} value={area.id}>
                      {area.label} — {rupees(SHOP_CONFIG.deliveryCharges[area.id])}
                    </option>
                  ))}
                </select>
              </label>
              {checkoutErrors.deliveryArea && <p id="checkout-delivery-error" className="field-error" role="alert">{checkoutErrors.deliveryArea}</p>}
              {deliveryArea === "outsideSunsari" && (
                <p className="delivery-notice" role="status">Sunsari bahira ma Cash on Delivery chhaina. eSewa le payment garnuhos.</p>
              )}
              <label htmlFor="checkout-note">Note (optional)
                <textarea id="checkout-note" name="note" rows="2" placeholder="Any delivery instructions?" />
              </label>

              <fieldset className="payment-methods">
                <legend>Payment method</legend>
                {SHOP_CONFIG.paymentMethods.map(method => (
                  <label className={`radio-card payment-option${paymentMethod === method.id ? " selected" : ""}${method.id === "cod" && deliveryArea !== "sunsari" ? " disabled" : ""}`} key={method.id}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={paymentMethod === method.id}
                      disabled={method.id === "cod" && deliveryArea !== "sunsari"}
                      onChange={() => {
                        setPaymentMethod(method.id);
                        setEsewaPaid(false);
                        clearCheckoutError("payment");
                        setCopyError("");
                      }}
                    />
                    <span>
                      <strong>{method.label}</strong>
                      <small>{method.id === "esewa" ? "Scan the QR or pay to the eSewa number" : method.id === "cod" ? "Pay when your order arrives" : "Contact us for transfer details"}</small>
                    </span>
                  </label>
                ))}
              </fieldset>

              {paymentMethod === "esewa" && (
                <div className="payment-details">
                  <div className="esewa-payment-row">
                    <div className="esewa-qr-box">
                      {esewaQrError
                        ? <p className="qr-load-error">QR load bhayena. esewa-qr.png lai index.html ko same folder ma rakhnuhos.</p>
                        : <img src={SHOP_CONFIG.esewaQrImage} alt="Vintuna eSewa QR code" onError={() => setEsewaQrError(true)} />}
                    </div>
                    <div className="payment-account">
                      <span>eSewa number</span>
                      <strong>{SHOP_CONFIG.esewaNumber}</strong>
                      <span>Account name</span>
                      <strong>{SHOP_CONFIG.esewaAccountName}</strong>
                      <div className="payment-amount">{rupees(cartTotal)}</div>
                      <button className="copy-number" type="button" onClick={copyEsewaNumber}>Number copy</button>
                      {copyError && <p className="field-error" role="status">{copyError}</p>}
                    </div>
                  </div>
                  <p className="payment-instructions">1. eSewa app kholnuhos. 2. QR scan garnuhos. 3. Rakam {rupees(cartTotal)} pathaunuhos. 4. Payment ko screenshot WhatsApp ma pathaunuhos.</p>
                  <label className="paid-confirm">
                    <input type="checkbox" checked={esewaPaid} onChange={event => {
                      setEsewaPaid(event.target.checked);
                      if (event.target.checked) clearCheckoutError("payment");
                    }} />
                    <span>Maile payment gari sakeko chhu</span>
                  </label>
                  {checkoutErrors.payment && <p className="field-error" role="alert">{checkoutErrors.payment}</p>}
                </div>
              )}

              {paymentMethod === "cod" && (
                <div className="payment-details cash-details">
                  <p>Saman hatma payepachi paisa tirnuhos.</p>
                  <strong>{rupees(cartTotal)}</strong>
                </div>
              )}

              <div className="checkout-breakdown">
                <div><span>Subtotal</span><strong>{rupees(cartSubtotal)}</strong></div>
                <div><span>Delivery ({SHOP_CONFIG.deliveryAreas.find(area => area.id === deliveryArea)?.label})</span><strong>{rupees(deliveryCharge)}</strong></div>
                <div className="checkout-grand-total"><span>Total to pay</span><strong>{rupees(cartTotal)}</strong></div>
              </div>
            </div>
            <div className="checkout-form-footer">
              <button className="checkout-button order-button" type="submit" disabled={!cartCount || (paymentMethod === "esewa" && !esewaPaid)}>WhatsApp ma order pathaune</button>
              {paymentMethod === "esewa" && !esewaPaid && <small className="order-disabled-note">Order pathauna agadi “Maile payment gari sakeko chhu” tick garnuhos.</small>}
            </div>
          </form>
        ) : (
          <>
            <div className="cart-items">
              {orderConfirmation && <p className="order-confirmation" role="status">{orderConfirmation}</p>}
              {!cart.length ? (
                <div className="empty-cart">
                  <div>
                    <span aria-hidden="true">🛍️</span>
                    <p>Cart khali chha. Product thapnuhos.</p>
                    <button className="outline-button" type="button" onClick={() => {
                      setPanel(null);
                      document.getElementById("productsTitle")?.scrollIntoView({ behavior: "smooth" });
                    }}>Back to products</button>
                  </div>
                </div>
              ) : cart.map(item => {
                const product = productById.get(String(item.id));
                if (!product) return null;
                return (
                  <div className="cart-item" key={item.id}>
                    <ProductImage product={product} />
                    <div>
                      <p className="cart-item-name">{product.name}</p>
                      <span className="cart-item-price">{rupees(product.price)}</span>
                      <div className="quantity">
                        <button type="button" onClick={() => changeQuantity(product.id, -1)} aria-label={`Decrease ${product.name} quantity`}>−</button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => changeQuantity(product.id, 1)} aria-label={`Increase ${product.name} quantity`}>+</button>
                      </div>
                    </div>
                    <button type="button" className="remove-item" onClick={() => changeQuantity(product.id, -item.quantity)} aria-label={`Remove ${product.name}`}>×</button>
                  </div>
                );
              })}
            </div>
            {cart.length > 0 && (
              <div className="cart-footer">
                <div className="subtotal"><span>Subtotal</span><strong>{rupees(cartSubtotal)}</strong></div>
                <div className="subtotal"><span>Delivery ({SHOP_CONFIG.deliveryAreas.find(area => area.id === deliveryArea)?.label})</span><strong>{rupees(deliveryCharge)}</strong></div>
                <div className="subtotal cart-grand-total"><span>Total</span><strong>{rupees(cartTotal)}</strong></div>
                <button className="checkout-button" type="button" onClick={openCheckout}>Proceed to Checkout</button>
              </div>
            )}
          </>
        )}
      </aside>

      <section className={`modal${panel === "quick" ? " open" : ""}`} role="dialog" aria-modal="true" aria-hidden={panel !== "quick"} aria-label="Product details">
        <button type="button" className="modal-close" onClick={() => setPanel(null)} aria-label="Close">×</button>
        {quickProduct && (
          <div className="quick-view-grid">
            <ProductGallery
              key={quickProduct.id}
              product={quickProduct}
              selectedIndex={quickImageIndex}
              onSelectImage={setQuickImageIndex}
            />
            <div className="quick-details">
              <span className="product-category">{quickProduct.category}</span>
              <h2>{quickProduct.name}</h2>
              <div className="rating">{quickProduct.rating ? <>★★★★★ <span>{quickProduct.rating} ({quickProduct.reviews} reviews)</span></> : <span>New product</span>}</div>
              <p>{quickProduct.description || "A thoughtfully selected Vintuna favorite, made for everyday style and dependable use."}</p>
              {quickProduct.colors?.length > 0 && (
                <div className="quick-colors" aria-label="Available colors">
                  <span>Available colors</span>
                  <div>
                    {quickProduct.colors.map((color, index) => {
                      return quickColorsMatchPhotos ? (
                        <button
                          type="button"
                          key={`${color}-${index}`}
                          className={quickImageIndex === index ? "active" : ""}
                          aria-pressed={quickImageIndex === index}
                          onClick={() => setQuickImageIndex(index)}
                        >
                          {color}
                        </button>
                      ) : <span key={`${color}-${index}`}>{color}</span>;
                    })}
                  </div>
                </div>
              )}
              <div className="quick-price">{money(quickProduct.price)}</div>
              {quickProduct.oldPrice && <del className="quick-old-price">{money(quickProduct.oldPrice)}</del>}
              <button type="button" className="add-button" onClick={() => addToCart(quickProduct.id)}>Cart ma thapne</button>
            </div>
          </div>
        )}
      </section>

      {pendingDeleteProduct && (
        <section className="modal delete-confirm-modal open" role="dialog" aria-modal="true" aria-labelledby="deleteProductTitle">
          <h2 id="deleteProductTitle">Delete product?</h2>
          <p>Remove {pendingDeleteProduct.name} from the catalog?</p>
          <div className="delete-confirm-actions">
            <button type="button" className="outline-button" onClick={() => setPendingDeleteProduct(null)} disabled={adminBusy}>Cancel</button>
            <button type="button" className="checkout-button" onClick={confirmDeleteProduct} disabled={adminBusy}>{adminBusy ? "Deleting…" : "Delete product"}</button>
          </div>
        </section>
      )}

      <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}

export default App;
