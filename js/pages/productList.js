import { getWarrantyStatus } from "../utils/warrantyStatus.js";
import { ProductCard } from "../components/ProductCard.js";
import {
  applyFilters,
  hasActiveFilters,
  categoryOptions,
  statusOptions,
  sortOptions,
} from "../utils/filters.js";

function withStatus(products) {
  return products.map((p) => ({
    ...p,
    ...getWarrantyStatus(p.purchaseDate, p.warrantyMonths),
  }));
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
        : `<div class="empty">${emptyText}</div>`
    }
  `;
}

// Products page: search + filters + sort
export function renderProductsPage(
  container,
  products,
  filters,
  { onChange, onClear }
) {
  const all = withStatus(products);

  const opt = (value, label, current) =>
    `<option value="${value}" ${value === current ? "selected" : ""}>${label}</option>`;

  container.innerHTML = `
    <h1 class="page-title">📦 Saare Products</h1>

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

      <button type="button" class="btn-secondary" id="fClear">✕ Clear</button>
    </div>

    <p class="result-count" id="resultCount" aria-live="polite"></p>
    <div id="results"></div>
  `;

  const countEl = container.querySelector("#resultCount");
  const resultsEl = container.querySelector("#results");

  // Sirf results wala hissa dobara draw hota hai, dropdowns nahi (focus bana rehta hai)
  function draw() {
    const items = applyFilters(all, filters);

    countEl.textContent = hasActiveFilters(filters)
      ? `${all.length} mein se ${items.length} products mile`
      : `${all.length} products`;

    if (items.length) {
      resultsEl.innerHTML = `<div class="grid">${items
        .map((p) => ProductCard(p))
        .join("")}</div>`;
    } else if (all.length) {
      resultsEl.innerHTML = `
        <div class="empty">
          Is search/filter se koi product match nahi hua.<br />
          <button type="button" class="btn-secondary" data-action="clear">Filters hatao</button>
        </div>`;
    } else {
      resultsEl.innerHTML = `<div class="empty">Abhi koi product nahi. "+ Add Product" dabao.</div>`;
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

  // resultsEl har render par naya banta hai, isliye yahan listener lagana safe hai
  resultsEl.addEventListener("click", (e) => {
    if (e.target.closest('[data-action="clear"]')) onClear();
  });

  draw();
}