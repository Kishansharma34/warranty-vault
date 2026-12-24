import { getWarrantyStatus } from "../utils/warrantyStatus.js";
import { StatCard } from "../components/StatCard.js";
import { ProductCard } from "../components/ProductCard.js";
import {
  escapeHTML,
  formatPrice,
  formatDate,
  statusText,
  categoryIcons,
} from "../utils/format.js";
import { getFirstName } from "../services/profile.js";
import { countUp } from "../ui/countUp.js";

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
    if (p.daysLeft < 0) return;
    const e = new Date(p.expiry);
    const b = buckets.find((x) => x.year === e.getFullYear() && x.month === e.getMonth());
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

// ---- Category-wise kharch ----
function categoryCard(products) {
  const map = new Map();
  products.forEach((p) => {
    const key = p.category || "Other";
    const cur = map.get(key) || { total: 0, count: 0 };
    cur.total += Number(p.price) || 0;
    cur.count += 1;
    map.set(key, cur);
  });

  const rows = [...map.entries()].sort((a, b) => b[1].total - a[1].total);
  const grand = rows.reduce((s, [, v]) => s + v.total, 0);

  const list = grand
    ? rows
        .map(([name, v], i) => {
          const pct = Math.round((v.total / grand) * 100);
          const icon = categoryIcons[name] || categoryIcons.Other;
          return `
          <div class="cat-row">
            <span class="cat-icon" aria-hidden="true">${icon}</span>
            <span class="cat-name">${escapeHTML(name)} <small>${v.count} item${v.count > 1 ? "s" : ""} &middot; ${pct}%</small></span>
            <span class="cat-amount">${formatPrice(v.total)}</span>
            <div class="cat-track"><div class="cat-fill" style="width: ${pct}%; animation-delay: ${i * 70}ms"></div></div>
          </div>`;
        })
        .join("")
    : `<p class="chart-sub">Products mein price bharoge to yahan category-wise kharcha dikhega.</p>`;

  return `
    <section class="chart-card">
      <h2 class="chart-title">Category-wise kharcha</h2>
      <div class="cat-list">${list}</div>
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

  const total = products.length;
  const count = (s) => withStatus.filter((p) => p.status === s).length;
  const counts = { active: count("active"), expiring: count("expiring"), expired: count("expired") };
  const share = (n) => (total ? Math.round((n / total) * 100) : 0);
  const totalValue = products.reduce((s, p) => s + (Number(p.price) || 0), 0);

  container.innerHTML = `
    <h1 class="page-title">Namaste, <span data-greeting-name>${escapeHTML(getFirstName())}</span> &#128075;</h1>
    <p class="page-sub">Aapki saari warranty ek nazar mein.</p>

    <section class="stats">
      ${StatCard("Total", total, "", { count: total, note: "Saare products" })}
      ${StatCard("Active", counts.active, "success", { count: counts.active, percent: share(counts.active) })}
      ${StatCard("Expiring Soon", counts.expiring, "warning", { count: counts.expiring, percent: share(counts.expiring) })}
      ${StatCard("Expired", counts.expired, "danger", { count: counts.expired, percent: share(counts.expired) })}
      ${StatCard("Total Value", formatPrice(totalValue), "value", {
        count: totalValue,
        money: true,
        note: `${total} product${total === 1 ? "" : "s"} par kul kharcha`,
      })}
    </section>

    ${
      total
        ? `<div class="dash-grid">
             ${donutCard(counts, total)}
             ${barsCard(withStatus)}
             ${categoryCard(products)}
             ${upcomingCard(withStatus)}
           </div>`
        : ""
    }

    <h2 class="section-title">Saare Products</h2>
    ${
      total
        ? `<div class="grid">${products.map(ProductCard).join("")}</div>`
        : `<div class="empty">
             <div class="empty-icon" aria-hidden="true">&#128737;&#65039;</div>
             <h3 class="empty-title">Abhi koi product nahi</h3>
             <p class="empty-text">Pehla product add karo. Bill ki photo aur warranty ek jagah safe rahegi.</p>
           </div>`
    }
  `;

  countUp(container);
}