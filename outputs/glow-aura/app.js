const products = [
  {
    id: "face-wash",
    name: "Glow Aura Glowing Face Wash",
    category: "Face Care",
    tags: ["Best Sellers", "Organic Collection"],
    description: "A gentle organic face wash enriched with botanical extracts that removes dirt, excess oil, and impurities while keeping skin hydrated and naturally glowing.",
    benefits: ["Deep Cleansing", "Brightens Skin", "Hydrates", "Suitable for All Skin Types", "Organic Ingredients"],
    ingredients: ["Aloe vera", "Green tea extract", "Cucumber water", "Vitamin B5", "Botanical cleansing agents"],
    directions: ["Apply to damp skin", "Massage for 30 seconds", "Rinse thoroughly", "Use morning and night"],
    specs: ["Size: 150ml", "Category: Face Care", "Skin type: All", "Availability: In stock"],
    price: 24,
    oldPrice: 32,
    rating: 4.9,
    image: "assets/glowing-face-wash.png",
    badge: "25% OFF"
  },
  {
    id: "whitening-cream",
    name: "Glow Aura Whitening Cream",
    category: "Skin Care",
    tags: ["New Arrivals", "Creams"],
    description: "Advanced whitening cream made with natural herbal ingredients that improves skin tone, reduces dark spots, and provides long-lasting hydration.",
    benefits: ["Skin Brightening", "Dark Spot Reduction", "Moisturizing", "Daily Use", "Natural Formula"],
    ingredients: ["Licorice extract", "Niacinamide", "Shea butter", "Rice water", "Herbal brightening complex"],
    directions: ["Apply after cleansing", "Use a small amount", "Massage until absorbed", "Wear SPF during daytime"],
    specs: ["Size: 100g", "Category: Skin Care", "Texture: Rich cream", "Availability: In stock"],
    price: 29,
    oldPrice: 39,
    rating: 4.8,
    image: "assets/whitening-cream.png",
    badge: "NEW"
  },
  {
    id: "glowing-cream",
    name: "Glow Aura Glowing Cream",
    category: "Skin Care",
    tags: ["Best Sellers", "Creams"],
    description: "Nourishing glowing cream that restores skin radiance, improves elasticity, and gives a healthy natural glow.",
    benefits: ["Radiant Skin", "Smooth Texture", "Hydrating", "Anti-Dullness", "Natural Herbs"],
    ingredients: ["Chamomile", "Rose water", "Vitamin E", "Jojoba oil", "Plant peptides"],
    directions: ["Apply to clean skin", "Use day or night", "Layer over serum", "Massage upward gently"],
    specs: ["Size: 100g", "Category: Skin Care", "Finish: Soft glow", "Availability: In stock"],
    price: 34,
    oldPrice: 45,
    rating: 5.0,
    image: "assets/glowing-cream.png",
    badge: "BEST"
  }
];

let activeFilter = "all";
let selectedProduct = products[0];
let activeTab = "benefits";
let quantity = 1;
const cart = [];
const wishlist = new Set();

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const money = (value) => `$${value.toFixed(2)}`;

function productCard(product) {
  return `
    <article class="product-card reveal">
      <span class="badge">${product.badge}</span>
      <button class="image-action" data-view="${product.id}" aria-label="Quick view ${product.name}">
        <img class="product-photo" src="${product.image}" alt="${product.name}" loading="lazy">
      </button>
      <div class="product-meta">
        <p class="eyebrow">${product.category}</p>
        <h3>${product.name}</h3>
        <p class="rating">&#9733;&#9733;&#9733;&#9733;&#9733; <span>${product.rating}</span></p>
        <p>${product.description}</p>
        <div class="price-row"><strong>${money(product.price)}</strong><del>${money(product.oldPrice)}</del></div>
        <div class="card-actions">
          <button class="add" data-add="${product.id}">Add to Cart</button>
          <button data-wish="${product.id}" aria-label="Add ${product.name} to wishlist">${wishlist.has(product.id) ? "&hearts;" : "&#9825;"}</button>
          <button data-view="${product.id}" aria-label="Quick view ${product.name}">View</button>
        </div>
      </div>
    </article>
  `;
}

function filteredProducts() {
  const query = $("#gridSearch")?.value.trim().toLowerCase() || "";
  return products
    .filter((product) => activeFilter === "all" || product.category === activeFilter || product.tags.includes(activeFilter))
    .filter((product) => !query || product.name.toLowerCase().includes(query) || product.description.toLowerCase().includes(query))
    .sort((a, b) => {
      const mode = $("#sortSelect")?.value || "popular";
      if (mode === "price-low") return a.price - b.price;
      if (mode === "rating") return b.rating - a.rating;
      if (mode === "newest") return b.id.localeCompare(a.id);
      return b.oldPrice - b.price - (a.oldPrice - a.price);
    });
}

function renderProducts() {
  $("#productGrid").innerHTML = filteredProducts().map(productCard).join("");
  observeReveals();
}

function renderMiniProducts() {
  $("#miniProducts").innerHTML = products.map((product) => `
    <article class="reveal">
      <img src="${product.image}" alt="${product.name}" loading="lazy">
      <p class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</p>
      <h3>${product.name.replace("Glow Aura ", "")}</h3>
      <p>${money(product.price)} / ${product.rating}/5</p>
      <button class="btn primary" data-add="${product.id}">Add to Cart</button>
    </article>
  `).join("");
  observeReveals();
}

function selectProduct(id) {
  selectedProduct = products.find((product) => product.id === id) || products[0];
  $("#detailImage").src = selectedProduct.image;
  $("#detailImage").alt = selectedProduct.name;
  $("#detailTitle").textContent = selectedProduct.name;
  $("#detailRating").textContent = `${selectedProduct.rating} / 5`;
  $("#detailDescription").textContent = selectedProduct.description;
  $$(".thumbs button").forEach((button) => button.classList.toggle("active", button.dataset.view === selectedProduct.id));
  renderTab();
  $("#detail").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderTab() {
  const values = selectedProduct[activeTab] || selectedProduct.benefits;
  $("#tabContent").innerHTML = values.map((value) => `<li>${value}</li>`).join("");
}

function addToCart(id, amount = 1) {
  const product = products.find((item) => item.id === id);
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.qty += amount;
  else cart.push({ ...product, qty: amount });
  renderCart();
  $("#cartDrawer").classList.add("open");
}

function renderCart() {
  $("#cartCount").textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  $("#cartItems").innerHTML = cart.length
    ? cart.map((item) => `
      <div class="cart-item">
        <div>
          <strong>${item.name.replace("Glow Aura ", "")}</strong>
          <p>${item.qty} x ${money(item.price)}</p>
        </div>
        <button data-remove="${item.id}">Remove</button>
      </div>
    `).join("")
    : "<p>Your cart is ready for a little glow.</p>";
  const subtotal = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  const tax = subtotal * 0.07;
  const shipping = subtotal ? 5 : 0;
  $("#subtotal").textContent = money(subtotal);
  $("#tax").textContent = money(tax);
  $("#grandTotal").textContent = money(subtotal + tax + shipping);
}

function renderSearch() {
  const query = $("#searchInput").value.trim().toLowerCase();
  $("#searchResults").innerHTML = query
    ? products
      .filter((product) => product.name.toLowerCase().includes(query))
      .map((product) => `<button data-view="${product.id}">${product.name}</button>`)
      .join("") || "<p>No matching products found.</p>"
    : "";
}

function observeReveals() {
  if (!("IntersectionObserver" in window)) {
    $$(".reveal").forEach((element) => element.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  $$(".reveal:not(.visible)").forEach((element) => observer.observe(element));
}

renderProducts();
renderMiniProducts();
renderTab();
renderCart();
observeReveals();

document.addEventListener("click", (event) => {
  const actionTarget = event.target.closest("[data-add], [data-view], [data-wish], [data-remove], [data-grid-filter], [data-filter], [data-tab]");
  if (!actionTarget) return;

  const addId = actionTarget.dataset.add;
  const viewId = actionTarget.dataset.view;
  const wishId = actionTarget.dataset.wish;
  const removeId = actionTarget.dataset.remove;
  const categoryFilter = actionTarget.dataset.gridFilter;
  const categoryStrip = actionTarget.dataset.filter;
  const tab = actionTarget.dataset.tab;

  if (addId) addToCart(addId);
  if (viewId) selectProduct(viewId);
  if (wishId) {
    wishlist.has(wishId) ? wishlist.delete(wishId) : wishlist.add(wishId);
    renderProducts();
  }
  if (removeId) {
    const index = cart.findIndex((item) => item.id === removeId);
    if (index >= 0) cart.splice(index, 1);
    renderCart();
  }
  if (categoryFilter) {
    activeFilter = categoryFilter;
    $$(".filter-row button").forEach((button) => button.classList.toggle("active", button.dataset.gridFilter === categoryFilter));
    renderProducts();
  }
  if (categoryStrip) {
    activeFilter = categoryStrip;
    renderProducts();
    $("#shop").scrollIntoView({ behavior: "smooth" });
  }
  if (tab) {
    activeTab = tab;
    $$(".tabs button").forEach((button) => button.classList.toggle("active", button.dataset.tab === tab));
    renderTab();
  }
});

$("#menuToggle").addEventListener("click", () => $("#mobilePanel").classList.toggle("open"));
$("#searchToggle").addEventListener("click", () => $("#searchBar").classList.toggle("open"));
$("#themeToggle").addEventListener("click", () => document.body.classList.toggle("dark"));
$("#cartToggle").addEventListener("click", () => $("#cartDrawer").classList.add("open"));
$("#cartClose").addEventListener("click", () => $("#cartDrawer").classList.remove("open"));
$("#gridSearch").addEventListener("input", renderProducts);
$("#sortSelect").addEventListener("change", renderProducts);
$("#searchInput").addEventListener("input", renderSearch);
$("#detailAdd").addEventListener("click", () => addToCart(selectedProduct.id, quantity));
$("#qtyMinus").addEventListener("click", () => {
  quantity = Math.max(1, quantity - 1);
  $("#qtyValue").textContent = quantity;
});
$("#qtyPlus").addEventListener("click", () => {
  quantity += 1;
  $("#qtyValue").textContent = quantity;
});
$("#backTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
$("#cookieAccept").addEventListener("click", () => $("#cookieBox").classList.add("hide"));
$("#popupClose").addEventListener("click", () => $("#newsletterPopup").classList.add("hide"));
$("#newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  event.currentTarget.reset();
  $("#newsletterPopup").classList.remove("hide");
});
$("#liveChat").addEventListener("click", () => alert("Glow Aura support: Hi! How can we help with your skincare order today?"));

window.addEventListener("scroll", () => {
  $("#backTop").classList.toggle("show", window.scrollY > 600);
});

setTimeout(() => $("#newsletterPopup").classList.remove("hide"), 1300);
