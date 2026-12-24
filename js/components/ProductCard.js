import { getWarrantyStatus } from "../utils/warrantyStatus.js";
import {
  escapeHTML,
  formatPrice,
  formatDate,
  statusText,
  categoryIcons,
} from "../utils/format.js";
import { brandHue, brandInitials } from "../utils/brand.js";

export function ProductCard(product) {
  const { status, daysLeft, expiry } = getWarrantyStatus(
    product.purchaseDate,
    product.warrantyMonths
  );
  const icon = categoryIcons[product.category] || categoryIcons.Other;
  const brandName = String(product.brand || "").trim();

  const thumb = brandName
    ? `<div class="thumb brand" style="--bh:${brandHue(brandName)}">
         <b>${escapeHTML(brandInitials(brandName))}</b>
         <small>${escapeHTML(brandName)}</small>
       </div>`
    : `<div class="thumb">${icon}</div>`;

  const bill = product.hasBill
    ? `<span class="bill-tag">&#129534; Bill saved</span>`
    : "";

  return `
    <article class="card" data-id="${escapeHTML(product.id)}"${product.hasBill ? ' data-bill="1"' : ""}>
      ${thumb}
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