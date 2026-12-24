import { getWarrantyStatus } from "../utils/warrantyStatus.js";
import { parseDate, diffInDays } from "../utils/dates.js";
import {
  escapeHTML,
  formatPrice,
  formatDate,
  statusText,
  categoryIcons,
} from "../utils/format.js";

export function renderProductDetail(container, product, { onEdit, onDelete }) {
  if (!product) {
    container.innerHTML = `
      <a class="back-link" href="#/">← Back</a>
      <div class="empty">Product nahi mila. Shayad delete ho gaya.</div>
    `;
    return;
  }

  const { status, daysLeft, expiry } = getWarrantyStatus(
    product.purchaseDate,
    product.warrantyMonths
  );

  // Warranty ka kitna hissa use ho chuka (progress bar ke liye)
  const purchase = parseDate(product.purchaseDate);
  const totalDays = Math.max(diffInDays(expiry, purchase), 1);
  const usedDays = diffInDays(new Date(), purchase);
  const percent = Math.min(100, Math.max(0, Math.round((usedDays / totalDays) * 100)));

  const icon = categoryIcons[product.category] || categoryIcons.Other;
  const phone = product.serviceCenter?.phone || "";
  const phoneHtml = phone
    ? `<a href="tel:${escapeHTML(phone.replace(/[^\d+]/g, ""))}">📞 ${escapeHTML(phone)}</a>`
    : "—";

  container.innerHTML = `
    <a class="back-link" href="#/">← Back</a>

    <section class="detail">
      <div class="detail-head">
        <div>
          <h1>${icon} ${escapeHTML(product.name)}</h1>
          <p>${escapeHTML(product.brand || "Brand nahi diya")} · ${escapeHTML(product.category)}</p>
        </div>
        <div class="detail-actions">
          <button class="btn-secondary" data-action="edit">✏️ Edit</button>
          <button class="btn-danger" data-action="delete">🗑️ Delete</button>
        </div>
      </div>

      <h2 class="section-title">Warranty Status</h2>
      <span class="badge ${status}">${statusText(status, daysLeft)}</span>
      <div class="progress" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100">
        <div class="progress-bar ${status}" style="width: ${percent}%"></div>
      </div>
      <small class="muted">${percent}% warranty period guzar chuka</small>

      <div class="info-grid">
        <div class="info-item"><span>Purchase Date</span><strong>${formatDate(purchase)}</strong></div>
        <div class="info-item"><span>Expiry Date</span><strong>${formatDate(expiry)}</strong></div>
        <div class="info-item"><span>Warranty</span><strong>${escapeHTML(product.warrantyMonths)} mahine</strong></div>
        <div class="info-item"><span>Price</span><strong>${product.price ? formatPrice(product.price) : "—"}</strong></div>
        <div class="info-item"><span>Service Center</span><strong>${phoneHtml}</strong></div>
      </div>

      <h2 class="section-title">Notes</h2>
      <div class="notes-box">${product.notes ? escapeHTML(product.notes) : "Koi notes nahi."}</div>
    </section>
  `;

  container.querySelector('[data-action="edit"]').addEventListener("click", onEdit);
  container.querySelector('[data-action="delete"]').addEventListener("click", onDelete);
}