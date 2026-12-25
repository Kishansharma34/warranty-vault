import { isLoggedIn, currentUser, logout } from "./services/auth.js";
import { showLoginScreen, MIGRATED_FLAG } from "./pages/login.js";
import { loadProducts, saveProducts } from "./services/storage.js";
import { saveImage, deleteImage } from "./services/imageDB.js";
import { exportBackup, importBackup } from "./services/backup.js";
import { getExpiringSoon, notifyOnOpen } from "./services/reminders.js";
import { addRoute, startRouter } from "./router.js";
import { renderDashboard } from "./pages/dashboard.js";
import { renderProductList, renderProductsPage } from "./pages/productList.js";
import { renderProductDetail } from "./pages/productDetail.js";
import { renderSettings } from "./pages/settings.js";
import { openProductModal } from "./pages/productModal.js";
import { ExpiryBanner } from "./components/ExpiryBanner.js";
import { defaultFilters } from "./utils/filters.js";
import { debounce } from "./utils/debounce.js";
import { toast } from "./ui/toast.js";
import { confirmDialog } from "./ui/dialog.js";
import "./ui/mobileNav.js";
import "./ui/pwa.js";
import "./ui/theme.js";
import "./ui/profileCard.js";
import "./ui/thumbs.js";
import "./ui/motion.js";
import "./ui/splash.js";
import "./ui/ribbons.js";
import "./ui/smoothCursor.js";
import "./ui/topo.js";
import "./ui/iconSwap.js";
import "./utils/icons.js";

// Login nahi hai to app nahi chalti, sirf login screen dikhti hai
if (isLoggedIn()) startApp();
else showLoginScreen();

function startApp() {
  const app = document.getElementById("content");
  const searchInput = document.querySelector(".search");

  // Expiry banner ke liye content ke upar ek jagah
  const banner = document.createElement("div");
  banner.id = "banner";
  app.before(banner);

  const BANNER_KEY = "warranty-vault-banner-dismissed";

  let products = loadProducts();
  const filters = { ...defaultFilters };
  let refresh = () => {};

  // Browser se kaho ki data (photos) bina bataye delete na kare
  navigator.storage?.persist?.();

  function renderBanner() {
    const items = getExpiringSoon(products);
    const dismissed = sessionStorage.getItem(BANNER_KEY);
    banner.innerHTML = items.length && !dismissed ? ExpiryBanner(items) : "";
  }

  banner.addEventListener("click", (e) => {
    if (e.target.closest("[data-dismiss]")) {
      sessionStorage.setItem(BANNER_KEY, "1");
      banner.innerHTML = "";
    }
  });

  // Data badlo aur save karo (page redraw nahi)
  function commit(nextProducts) {
    products = nextProducts;
    saveProducts(products);
    renderBanner();
  }

  // Data badlo, save karo, current page dobara draw karo
  function update(nextProducts) {
    commit(nextProducts);
    refresh();
  }

  // Photo IndexedDB mein save/delete karo, aur product.hasBill sahi set karo
  async function persistWithImage(product, imageAction, previous) {
    let hasBill = previous?.hasBill ?? false;
    try {
      if (imageAction?.type === "set") {
        await saveImage(product.id, imageAction.blob);
        hasBill = true;
      } else if (imageAction?.type === "remove") {
        await deleteImage(product.id);
        hasBill = false;
      }
    } catch (err) {
      console.error(err);
      toast("Bill photo save nahi ho payi (storage full ho sakta hai). Baaki details save ho gayi hain.", "error", 5000);
    }
    return { ...product, hasBill };
  }

  function clearFilters() {
    Object.assign(filters, defaultFilters);
    searchInput.value = "";
    refresh();
  }

  // Logout: data browser me saved rehta hai, wapas login karne par mil jayega
  async function handleLogout() {
    const user = currentUser();
    const ok = await confirmDialog({
      title: "Logout karna hai?",
      message: `${user.name} ka data isi browser me saved rahega. Wapas login karne par sab mil jayega.`,
      icon: "\uD83D\uDD12",
      confirmText: "Haan, logout",
      cancelText: "Nahi",
    });
    if (!ok) return;
    logout();
    location.hash = "#/";
    location.reload();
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
      title: "\u23F0 Expiring / Expired",
      filter: (p) => p.status !== "active",
      emptyText: "Sab products warranty mein hain \uD83C\uDF89",
    })
  );

  addRoute("/settings", () =>
    renderSettings(app, {
      productCount: products.length,
      onExport: () => {
        exportBackup(products);
        toast("Backup file download ho rahi hai", "success");
      },
      onImport: async (file) => {
        const { products: merged, stats } = await importBackup(file, products);
        commit(merged);
        toast(`Backup restore ho gaya (${merged.length} products)`, "success");
        return { ...stats, total: merged.length };
      },
    })
  );

  addRoute("/product/:id", ({ id }) => {
    const product = products.find((p) => p.id === id);
    renderProductDetail(app, product, {
      onEdit: () =>
        openProductModal(async (updated, imageAction) => {
          const saved = await persistWithImage(updated, imageAction, product);
          update(products.map((p) => (p.id === saved.id ? saved : p)));
          toast("Product update ho gaya", "success");
        }, product),
      onDelete: async () => {
        const ok = await confirmDialog({
          title: "Product delete karna hai?",
          message: `"${product.name}" hamesha ke liye delete ho jayega. Ye wapas nahi aayega.`,
          icon: "\uD83D\uDDD1\uFE0F",
          danger: true,
          confirmText: "Haan, delete karo",
          cancelText: "Nahi",
        });
        if (!ok) return;
        commit(products.filter((p) => p.id !== product.id));
        deleteImage(product.id).catch(() => {}); // photo bhi hatao
        location.hash = "#/";
        toast("Product delete ho gaya", "success");
      },
    });
  });

  // ---- Events ----
  document.getElementById("addBtn").addEventListener("click", () => {
    openProductModal(async (newProduct, imageAction) => {
      const saved = await persistWithImage(newProduct, imageAction, null);
      update([saved, ...products]);
      toast("Product save ho gaya", "success");
    });
  });

  // Settings -> Account -> Logout, aur card click -> detail (content redraw hota hai, isliye delegation)
  app.addEventListener("click", (e) => {
    if (e.target.closest("#logoutBtn")) {
      handleLogout();
      return;
    }
    const card = e.target.closest(".card[data-id]");
    if (card) location.hash = `#/product/${encodeURIComponent(card.dataset.id)}`;
  });

  // Search: type rukne ke 250ms baad filter lagao
  searchInput.placeholder = "\uD83D\uDD0D Search products...  ( / dabao )";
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

  renderBanner();
  notifyOnOpen(products);

  if (sessionStorage.getItem(MIGRATED_FLAG)) {
    sessionStorage.removeItem(MIGRATED_FLAG);
    toast("Purana data (products aur bill photos) is account me aa gaya", "success", 5000);
  }
}
import "./ui/logoutBtn.js";
