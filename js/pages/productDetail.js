import { getWarrantyStatus } from "../utils/warrantyStatus.js";
import { parseDate, diffInDays } from "../utils/dates.js";
import {
  escapeHTML,
  formatPrice,
  formatDate,
  statusText,
  categoryIcons,
} from "../utils/format.js";
import { getImage } from "../services/imageDB.js";
import { downloadWarrantyReminder } from "../utils/calendar.js";

let currentUrl = null; // bill photo ka object URL (naya aane par purana revoke)

function openLightbox(url, alt) {
  if (document.getElementById("lightbox")) return;

  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Bill photo">
       <button type="button" class="lightbox-close" aria-label="Close">&#10005;</button>
       <img src="${url}" alt="${alt}" />
     </div>`
  );

  const box = document.getElementById("lightbox");

  function close() {
    box.remove();
    document.removeEventListener("keydown", onKey);
  }
  function onKey(e) {
    if (e.key === "Escape") close();
  }

  document.addEventListener("keydown", onKey);
  box.addEventListener("click", close);
}

async function loadBill(container, product) {
  const box = container.querySelector("#billBox");
  try {
    const blob = await getImage(product.id);

    // User tab tak dusre page par chala gaya ho to kuch mat karo
    if (!box || !box.isConnected) return;

    if (!blob) {
      box.textContent = "Bill photo nahi mili (shayad browser data clear hua hai). Edit karke dobara add karo.";
      return;
    }

    if (currentUrl) URL.revokeObjectURL(currentUrl);
    currentUrl = URL.createObjectURL(blob);
    const alt = `${product.name} ka bill`;

    box.innerHTML = `
      <img class="bill-img" src="${currentUrl}" alt="${escapeHTML(alt)}" title="Zoom karne ke liye click karo" />
      <div class="bill-actions">
        <small class="muted">Zoom karne ke liye photo par click karo</small>
        <a class="btn-secondary link-btn" href="${currentUrl}" download="${escapeHTML(product.name)}-bill.jpg">&#11015;&#65039; Download</a>
      </div>
    `;

    box
      .querySelector(".bill-img")
      .addEventListener("click", () => openLightbox(currentUrl, escapeHTML(alt)));
  } catch {
    if (box?.isConnected) box.textContent = "Bill photo load nahi ho payi.";
  }
}

export function renderProductDetail(container, product, { onEdit, onDelete }) {
  if (!product) {
    container.innerHTML = `
      <a class="back-link" href="#/">&larr; Back</a>
      <div class="empty">
        <div class="empty-icon" aria-hidden="true">&#128269;</div>
        <h3 class="empty-title">Product nahi mila</h3>
        <p class="empty-text">Shayad ye delete ho gaya hai.</p>
      </div>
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
    ? `<a href="tel:${escapeHTML(phone.replace(/[^\d+]/g, ""))}">&#128222; ${escapeHTML(phone)}</a>`
    : "&mdash;";

  container.innerHTML = `
    <a class="back-link" href="#/">&larr; Back</a>

    <section class="detail">
      <p class="print-only">Warranty Claim Sheet &middot; WarrantyVault &middot; ${formatDate(new Date())}</p>

      <div class="detail-head">
        <div class="detail-title">
          <span class="detail-icon" aria-hidden="true">${icon}</span>
          <div>
            <h1>${escapeHTML(product.name)}</h1>
            <p>${escapeHTML(product.brand || "Brand nahi diya")} &middot; ${escapeHTML(product.category)}</p>
          </div>
        </div>
        <div class="detail-actions">
          ${
            status !== "expired"
              ? `<button class="btn-secondary" data-action="calendar" title="Phone calendar mein reminder lagao">&#128197; Calendar</button>`
              : ""
          }
          <button class="btn-secondary" data-action="print" title="Claim ke liye print karo">&#128424;&#65039; Print</button>
          <button class="btn-secondary" data-action="edit">&#9999;&#65039; Edit</button>
          <button class="btn-danger" data-action="delete">&#128465;&#65039; Delete</button>
        </div>
      </div>

      <h2 class="section-title">Warranty Status</h2>
      <div class="status-card">
        <div class="status-top">
          <span class="badge ${status}">${statusText(status, daysLeft)}</span>
          <small class="muted">${percent}% warranty period guzar chuka</small>
        </div>
        <div class="progress" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-bar ${status}" style="width: ${percent}%"></div>
        </div>
      </div>

      <div class="info-grid">
        <div class="info-item"><span>Purchase Date</span><strong>${formatDate(purchase)}</strong></div>
        <div class="info-item"><span>Expiry Date</span><strong>${formatDate(expiry)}</strong></div>
        <div class="info-item"><span>Warranty</span><strong>${escapeHTML(product.warrantyMonths)} mahine</strong></div>
        <div class="info-item"><span>Price</span><strong>${product.price ? formatPrice(product.price) : "&mdash;"}</strong></div>
        <div class="info-item"><span>Service Center</span><strong>${phoneHtml}</strong></div>
      </div>

      <h2 class="section-title">&#129534; Bill</h2>
      <div class="bill-box" id="billBox">${
        product.hasBill
          ? `<div class="skeleton skeleton-img" role="status" aria-label="Photo load ho rahi hai"></div>`
          : "Bill ki photo nahi lagayi. Edit karke add kar sakte ho."
      }</div>

      <h2 class="section-title">Notes</h2>
      <div class="notes-box">${product.notes ? escapeHTML(product.notes) : "Koi notes nahi."}</div>
    </section>
  `;

  container.querySelector('[data-action="edit"]').addEventListener("click", onEdit);
  container.querySelector('[data-action="delete"]').addEventListener("click", onDelete);
  container.querySelector('[data-action="print"]').addEventListener("click", () => window.print());
  container
    .querySelector('[data-action="calendar"]')
    ?.addEventListener("click", () => downloadWarrantyReminder(product, expiry));

  if (product.hasBill) loadBill(container, product);
}