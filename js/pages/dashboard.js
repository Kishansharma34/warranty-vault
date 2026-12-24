import { getWarrantyStatus } from "../utils/warrantyStatus.js";
import { StatCard } from "../components/StatCard.js";
import { ProductCard } from "../components/ProductCard.js";

export function renderDashboard(container, products) {
  const withStatus = products.map((p) => ({
    ...p,
    ...getWarrantyStatus(p.purchaseDate, p.warrantyMonths),
  }));

  const count = (s) => withStatus.filter((p) => p.status === s).length;

  const expiringSoon = withStatus
    .filter((p) => p.status === "expiring")
    .sort((a, b) => a.daysLeft - b.daysLeft);

  container.innerHTML = `
    <h1 class="page-title">Namaste, Kishan 👋</h1>

    <section class="stats">
      ${StatCard("Total", products.length)}
      ${StatCard("Active", count("active"), "success")}
      ${StatCard("Expiring Soon", count("expiring"), "warning")}
      ${StatCard("Expired", count("expired"), "danger")}
    </section>

    <h2 class="section-title">⚠️ Jald expire hone wale</h2>
    ${
      expiringSoon.length
        ? `<div class="grid">${expiringSoon.map(ProductCard).join("")}</div>`
        : `<div class="empty">Koi product jaldi expire nahi ho raha 🎉</div>`
    }

    <h2 class="section-title">Saare Products</h2>
    ${
      products.length
        ? `<div class="grid">${products.map(ProductCard).join("")}</div>`
        : `<div class="empty">Abhi koi product nahi. "+ Add Product" dabao.</div>`
    }
  `;
}