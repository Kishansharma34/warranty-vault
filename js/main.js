import { loadProducts, saveProducts } from "./services/storage.js";
import { addRoute, startRouter } from "./router.js";
import { renderDashboard } from "./pages/dashboard.js";
import { renderProductList, renderProductsPage } from "./pages/productList.js";
import { renderProductDetail } from "./pages/productDetail.js";
import { openProductModal } from "./pages/productModal.js";
import { defaultFilters } from "./utils/filters.js";
import { debounce } from "./utils/debounce.js";

const app = document.getElementById("content");
const searchInput = document.querySelector(".search");

let products = loadProducts();
const filters = { ...defaultFilters };
let refresh = () => {};

// Data badlo, save karo, current page dobara draw karo
function update(nextProducts) {
  products = nextProducts;
  saveProducts(products);
  refresh();
}

function clearFilters() {
  Object.assign(filters, defaultFilters);
  searchInput.value = "";
  refresh();
}

// ---- Routes ----
addRoute("/", () => renderDashboard(app, products));

addRoute("/products", () =>
  renderProductsPage(app, products, filters, {
    onChange: (patch) => Object.assign(filters, patch),
    onClear: clearFilters,
  })
);

addRoute("/expiring", () =>
  renderProductList(app, products, {
    title: "⏰ Expiring / Expired",
    filter: (p) => p.status !== "active",
    emptyText: "Sab products warranty mein hain 🎉",
  })
);

addRoute("/settings", () => {
  app.innerHTML = `
    <h1 class="page-title">⚙️ Settings</h1>
    <div class="empty">Backup / Restore aage ke step mein aayega.</div>
  `;
});

addRoute("/product/:id", ({ id }) => {
  const product = products.find((p) => p.id === id);

  renderProductDetail(app, product, {
    onEdit: () =>
      openProductModal(
        (updated) => update(products.map((p) => (p.id === updated.id ? updated : p))),
        product
      ),
    onDelete: () => {
      if (!confirm(`"${product.name}" delete karna hai? Ye wapas nahi aayega.`)) return;
      products = products.filter((p) => p.id !== product.id);
      saveProducts(products);
      location.hash = "#/";
    },
  });
});

// ---- Events ----
document.getElementById("addBtn").addEventListener("click", () => {
  openProductModal((newProduct) => update([newProduct, ...products]));
});

// Card par click -> detail page (event delegation)
app.addEventListener("click", (e) => {
  const card = e.target.closest(".card[data-id]");
  if (card) location.hash = `#/product/${encodeURIComponent(card.dataset.id)}`;
});

// Search: type rukne ke 250ms baad filter lagao
searchInput.placeholder = "🔍 Search products...  ( / dabao )";

searchInput.addEventListener(
  "input",
  debounce(() => {
    filters.query = searchInput.value;

    if (location.hash === "#/products") {
      refresh();
    } else if (filters.query.trim()) {
      location.hash = "#/products"; // hashchange khud render kar dega
    }
  }, 250)
);

// Esc = search clear
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    searchInput.value = "";
    searchInput.dispatchEvent(new Event("input"));
    searchInput.blur();
  }
});

// "/" dabane par search focus (jab kisi input mein type na kar rahe ho)
document.addEventListener("keydown", (e) => {
  const tag = document.activeElement.tagName;
  if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(tag)) {
    e.preventDefault();
    searchInput.focus();
  }
});

// ---- Start ----
refresh = startRouter((path) => {
  app.innerHTML = `
    <h1 class="page-title">404</h1>
    <div class="empty">"${path.replace(/</g, "&lt;")}" page nahi mila. <a href="#/">Home par jao</a></div>
  `;
});