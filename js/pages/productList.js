import { getWarrantyStatus } from "../utils/warrantyStatus.js";
import { ProductCard } from "../components/ProductCard.js";

export function renderProductList(
  container,
  products,
  { title, filter, emptyText = "Koi product nahi mila." } = {}
) {
  let items = products.map((p) => ({
    ...p,
    ...getWarrantyStatus(p.purchaseDate, p.warrantyMonths),
  }));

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