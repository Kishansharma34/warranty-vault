import { getWarrantyStatus } from "../utils/warrantyStatus.js";
import { todayISO } from "../utils/validate.js";

const LAST_NOTIFIED_KEY = "warranty-vault-last-notified";

// Jin products ki warranty jaldi (30 din ke andar) khatam ho rahi hai
export function getExpiringSoon(products) {
  return products
    .map((p) => ({ ...p, ...getWarrantyStatus(p.purchaseDate, p.warrantyMonths) }))
    .filter((p) => p.status === "expiring")
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

export function notificationPermission() {
  return "Notification" in window ? Notification.permission : "unsupported";
}

export async function requestNotificationPermission() {
  if (!("Notification" in window)) return "unsupported";
  return Notification.requestPermission();
}

export function showNotification(title, body) {
  if (notificationPermission() !== "granted") return false;
  try {
    new Notification(title, { body });
    return true;
  } catch {
    // Kuch mobile browsers mein ye constructor allowed nahi hota
    return false;
  }
}

// App khulne par din mein sirf ek baar notification
export function notifyOnOpen(products) {
  if (notificationPermission() !== "granted") return false;

  const today = todayISO();
  if (localStorage.getItem(LAST_NOTIFIED_KEY) === today) return false;

  const items = getExpiringSoon(products);
  if (!items.length) return false;

  const names = items
    .slice(0, 3)
    .map((p) => p.name)
    .join(", ");
  const more = items.length > 3 ? ` +${items.length - 3} aur` : "";

  const sent = showNotification(
    "🛡️ Warranty jaldi khatam ho rahi hai",
    `${items.length} product(s): ${names}${more}`
  );
  if (sent) localStorage.setItem(LAST_NOTIFIED_KEY, today);
  return sent;
}