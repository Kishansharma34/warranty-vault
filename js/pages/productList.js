import { getWarrantyStatus } from "../utils/warrantyStatus.js";
import { ProductCard } from "../components/ProductCard.js";
import {
  applyFilters,
  hasActiveFilters,
  categoryOptions,
  statusOptions,
  sortOptions,
} from "../utils/filters.js";

const VIEW_KEY = "warranty-vault-view";

function getView() {
  try { return localStorage.getItem(VIEW_KEY) === "list" ? "list" : "grid"; } catch { return "grid"; }
}
function saveView(view) {
  try { localStorage.setItem(VIEW_KEY, view); } catch {}
}

function withStatus(products) {
  return products.map((p) => ({
    ...p,
    ...getWarrantyStatus(p.purchaseDate, p.warrantyMonths),
  }));
}

function emptyState({ icon, title = "", text, action = "" }) {
  return `
    <div class="empty">
      <div class="empty-icon" aria-hidden="true">${icon}</div>
      ${title ? `<h3 class="empty-title">${title}</h3>` : ""}
      <p class="empty-text">${text}</p>
      ${action}
    </div>
  `;
}

// Simple list (Expiring page ke liye), toolbar nahi
export function renderProductList(
  container,
  products,
  { title, filter, emptyText = "Koi product nahi mila." } = {}
) {
  let items = withStatus(products);
  if (filter) {
    items = items.filter(filter).sort((a, b) => a.daysLeft - b.daysLeft);
  }

  container.innerHTML = `
    <h1 class="page-title">${title}</h1>
    ${
      items.length
        ? `<div class="grid">${items.map((p) => ProductCard(p)).join("")}</div>`
        : emptyState({ icon: "&#128230;", text: emptyText })
    }
  `;
}

// Products page: search + filters + sort + view toggle
export function renderProductsPage(
  container,
  products,
  filters,
  { onChange, onClear }
) {
  const all = withStatus(products);
  let view = getView();

  const opt = (value, label, current) =>
    `<option value="${value}" ${value === current ? "selected" : ""}>${label}</option>`;

  container.innerHTML = `
    <h1 class="page-title">&#128230; Saare Products</h1>

    <div class="toolbar">
      <select id="fCategory" aria-label="Category filter">
        ${opt("all", "Sab categories", filters.category)}
        ${categoryOptions.map((c) => opt(c, c, filters.category)).join("")}
      </select>
      <select id="fStatus" aria-label="Status filter">
        ${statusOptions.map(([v, l]) => opt(v, l, filters.status)).join("")}
      </select>
      <select id="fSort" aria-label="Sort by">
        ${sortOptions.map(([v, l]) => opt(v, l, filters.sort)).join("")}
      </select>
      <button type="button" class="btn-secondary" id="fClear">&#10005; Clear</button>
      <div class="view-toggle" role="group" aria-label="View badlo">
        <button type="button" data-view="grid" title="Grid view" aria-label="Grid view" aria-pressed="${view === "grid"}">&#9638;</button>
        <button type="button" data-view="list" title="List view" aria-label="List view" aria-pressed="${view === "list"}">&#9776;</button>
      </div>
    </div>

    <p class="result-count" id="resultCount" aria-live="polite"></p>
    <div id="results"></div>
  `;

  const countEl = container.querySelector("#resultCount");
  const resultsEl = container.querySelector("#results");
  const toggle = container.querySelector(".view-toggle");

  // Sirf results wala hissa dobara draw hota hai, dropdowns nahi (focus bana rehta hai)
  function draw() {
    const items = applyFilters(all, filters);

    countEl.textContent = hasActiveFilters(filters)
      ? `${all.length} mein se ${items.length} products mile`
      : `${all.length} products`;

    if (items.length) {
      resultsEl.innerHTML = `<div class="grid ${view === "list" ? "is-list" : ""}">${items
        .map((p) => ProductCard(p))
        .join("")}</div>`;
    } else if (all.length) {
      resultsEl.innerHTML = emptyState({
        icon: "&#128269;",
        title: "Kuch nahi mila",
        text: "Is search ya filter se koi product match nahi hua.",
        action: `<button type="button" class="btn-secondary" data-action="clear">Filters hatao</button>`,
      });
    } else {
      resultsEl.innerHTML = emptyState({
        icon: "&#128737;&#65039;",
        title: "Abhi koi product nahi",
        text: "Pehla product add karo. Bill ki photo aur warranty ek jagah safe rahegi.",
        action: `<button type="button" class="btn" data-action="add">+ Add Product</button>`,
      });
    }
  }

  container.querySelector("#fCategory").addEventListener("change", (e) => {
    onChange({ category: e.target.value });
    draw();
  });
  container.querySelector("#fStatus").addEventListener("change", (e) => {
    onChange({ status: e.target.value });
    draw();
  });
  container.querySelector("#fSort").addEventListener("change", (e) => {
    onChange({ sort: e.target.value });
    draw();
  });
  container.querySelector("#fClear").addEventListener("click", onClear);

  toggle.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-view]");
    if (!btn) return;
    view = btn.dataset.view;
    saveView(view);
    toggle.querySelectorAll("button").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.view === view))
    );
    draw();
  });

  // resultsEl har render par naya banta hai, isliye yahan listener lagana safe hai
  resultsEl.addEventListener("click", (e) => {
    if (e.target.closest('[data-action="clear"]')) onClear();
    if (e.target.closest('[data-action="add"]')) document.getElementById("addBtn")?.click();
  });

  draw();
}