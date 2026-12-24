// User ka data HTML mein daalne se pehle safe banata hai (XSS se bachav)
export function escapeHTML(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function formatPrice(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date) {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function statusText(status, daysLeft) {
  if (status === "expired") return `${Math.abs(daysLeft)} din pehle expire`;
  if (daysLeft > 60) return `${Math.round(daysLeft / 30)} mahine baaki`;
  return `${daysLeft} din baaki`;
}

export const categoryIcons = {
  Electronics: "📱",
  Appliances: "🧺",
  Kitchen: "🍹",
  Furniture: "🛋️",
  Other: "📦",
};