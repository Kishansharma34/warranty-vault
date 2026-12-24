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
  const bill = product.hasBill
    ? `<span class="bill-tag">&#129534; Bill saved</span>`
    : "";

  return `
    <article class="card" data-id="${escapeHTML(product.id)}">
      <div class="thumb">${icon}</div>
      <div class="card-body">
        <h4>${escapeHTML(product.name)}</h4>
        <small>${escapeHTML(product.brand)} &middot; ${escapeHTML(product.category)}</small>
        <small>Expiry: ${formatDate(expiry)}</small>
        ${bill}
      </div>
      <div class="card-foot">
        <span class="price">${formatPrice(product.price)}</span>
        <span class="badge ${status}">${statusText(status, daysLeft)}</span>
      </div>
    </article>
  `;
}