import { getWarrantyStatus } from "../utils/warrantyStatus.js";
import { StatCard } from "../components/StatCard.js";
import { ProductCard } from "../components/ProductCard.js";
import {
  escapeHTML,
  formatDate,
  statusText,
  categoryIcons,
} from "../utils/format.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// ---- Donut: Active / Expiring / Expired ----
function donutCard(counts, total) {
  const { active, expiring, expired } = counts;

  let ring = "var(--border)";
  if (total) {
    const a = (active / total) * 100;
    const b = a + (expiring / total) * 100;
    ring = `conic-gradient(var(--success) 0 ${a}%, var(--warning) ${a}% ${b}%, var(--danger) ${b}% 100%)`;
  }

  const row = (cls, label, n) => `
    <li><span class="dot ${cls}"></span><span class="legend-label">${label}</span><strong>${n}</strong></li>`;

  return `
    <section class="chart-card">
      <h2 class="chart-title">Warranty Status</h2>
      <div class="donut-wrap">
        <div class="donut" style="background: ${ring}" role="img"
             aria-label="Active ${active}, Expiring ${expiring}, Expired ${expired}">
          <div class="donut-hole">
            <strong>${total}</strong>
            <span>Total</span>
          </div>
        </div>
        <ul class="legend">
          ${row("active", "Active", active)}
          ${row("expiring", "Expiring", expiring)}
          ${row("expired", "Expired", expired)}
        </ul>
      </div>
    </section>
  `;
}

// ---- Bar chart: agle 6 mahine mein kitni warranty khatam hogi ----
function monthBuckets(items) {
  const now = new Date();
  const buckets = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    return { year: d.getFullYear(), month: d.getMonth(), count: 0, current: i === 0 };
  });

  items.forEach((p) => {
    if (p.daysLeft < 0) return; // expired wale is chart mein nahi
    const e = new Date(p.expiry);
    const b = buckets.find(
      (x) => x.year === e.getFullYear() && x.month === e.getMonth()
    );
    if (b) b.count++;
  });

  return buckets;
}

function barsCard(items) {
  const buckets = monthBuckets(items);
  const max = Math.max(...buckets.map((b) => b.count), 1);
  const sum = buckets.reduce((s, b) => s + b.count, 0);

  const cols = buckets
    .map((b, i) => {
      const height = b.count ? 16 + (b.count / max) * 84 : 4;
      return `
        <div class="bar-col ${b.current ? "is-current" : ""}">
          <span class="bar-value">${b.count || ""}</span>
          <div class="bar-track">
            <div class="bar ${b.count ? "" : "is-zero"}" style="height: ${height}%; animation-delay: ${i * 60}ms"></div>
          </div>
          <span class="bar-label">${MONTHS[b.month]}</span>
        </div>`;
    })
    .join("");

  return `
    <section class="chart-card">
      <h2 class="chart-title">Agle 6 mahine mein expire</h2>
      <p class="chart-sub">${
        sum
          ? `${sum} product${sum > 1 ? "s" : ""} ki warranty khatam hogi`
          : "Agle 6 mahine mein koi warranty khatam nahi ho rahi"
      }</p>
      <div class="bars">${cols}</div>
    </section>
  `;
}

// ---- Upcoming list ----
function upcomingCard(items) {
  const upcoming = items
    .filter((p) => p.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 5);

  const list = upcoming.length
    ? upcoming
        .map((p) => {
          const icon = categoryIcons[p.category] || categoryIcons.Other;
          return `
          <a class="upcoming-item" href="#/product/${escapeHTML(p.id)}">
            <span class="upcoming-icon" aria-hidden="true">${icon}</span>
            <span class="upcoming-info">
              <strong>${escapeHTML(p.name)}</strong>
              <small>Expiry: ${formatDate(p.expiry)}</small>
            </span>
            <span class="badge ${p.status}">${statusText(p.status, p.daysLeft)}</span>
          </a>`;
        })
        .join("")
    : `<p class="chart-sub">Koi product jaldi expire nahi ho raha &#127881;</p>`;

  return `
    <section class="chart-card upcoming">
      <h2 class="chart-title">Jaldi expire hone wale</h2>
      <div class="upcoming-list">${list}</div>
    </section>
  `;
}

export function renderDashboard(container, products) {
  const withStatus = products.map((p) => ({
    ...p,
    ...getWarrantyStatus(p.purchaseDate, p.warrantyMonths),
  }));

  const count = (s) => withStatus.filter((p) => p.status === s).length;
  const counts = { active: count("active"), expiring: count("expiring"), expired: count("expired") };

  container.innerHTML = `
    <h1 class="page-title">Namaste, Kishan &#128075;</h1>
    <p class="page-sub">Aapki saari warranty ek nazar mein.</p>

    <section class="stats">
      ${StatCard("Total", products.length)}
      ${StatCard("Active", counts.active, "success")}
      ${StatCard("Expiring Soon", counts.expiring, "warning")}
      ${StatCard("Expired", counts.expired, "danger")}
    </section>

    ${
      products.length
        ? `<div class="dash-grid">
             ${donutCard(counts, products.length)}
             ${barsCard(withStatus)}
             ${upcomingCard(withStatus)}
           </div>`
        : ""
    }

    <h2 class="section-title">Saare Products</h2>
    ${
      products.length
        ? `<div class="grid">${products.map(ProductCard).join("")}</div>`
        : `<div class="empty">
             <div class="empty-icon" aria-hidden="true">&#128737;&#65039;</div>
             <h3 class="empty-title">Abhi koi product nahi</h3>
             <p class="empty-text">Pehla product add karo. Bill ki photo aur warranty ek jagah safe rahegi.</p>
           </div>`
    }
  `;
}