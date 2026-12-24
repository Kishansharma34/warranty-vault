import { getWarrantyStatus } from "../utils/warrantyStatus.js";
import {
  escapeHTML,
  formatPrice,
  formatDate,
  statusText,
  categoryIcons,
} from "../utils/format.js";

export function ProductCard(product) {
  const { status, daysLeft, expiry } = getWarrantyStatus(
    product.purchaseDate,
    product.warrantyMonths
  );
  const icon = categoryIcons[product.category] || categoryIcons.Other;

  return `
    <article class="card" data-id="${escapeHTML(product.id)}">
      <div class="thumb">${icon}</div>
      <h4>${escapeHTML(product.name)}</h4>
      <small>${escapeHTML(product.brand)} · ${escapeHTML(product.category)}</small>
      <small>Expiry: ${formatDate(expiry)}</small>
      <p class="price">${formatPrice(product.price)}</p>
      <span class="badge ${status}">${statusText(status, daysLeft)}</span>
      ${product.hasBill ? `<small class="bill-tag">🧾 Bill saved</small>` : ""}
    </article>
  `;
}