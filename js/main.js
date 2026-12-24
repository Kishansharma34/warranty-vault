import { loadProducts, saveProducts } from "./services/storage.js";
import { addRoute, startRouter } from "./router.js";
import { renderDashboard } from "./pages/dashboard.js";
import { renderProductList } from "./pages/productList.js";
import { renderProductDetail } from "./pages/productDetail.js";
import { openProductModal } from "./pages/productModal.js";

const app = document.getElementById("content");
let products = loadProducts();
let refresh = () => {};

// Data badlo, save karo, current page dobara draw karo
function update(nextProducts) {
  products = nextProducts;
  saveProducts(products);
  refresh();
}

// ---- Routes ----
addRoute("/", () => renderDashboard(app, products));

addRoute("/products", () =>
  renderProductList(app, products, { title: "📦 Saare Products" })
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

// ---- Start ----
refresh = startRouter((path) => {
  app.innerHTML = `
    <h1 class="page-title">404</h1>
    <div class="empty">"${path.replace(/</g, "&lt;")}" page nahi mila. <a href="#/">Home par jao</a></div>
  `;
});