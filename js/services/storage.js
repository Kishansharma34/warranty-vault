import { dummyProducts } from "../data/dummyProducts.js";
import { currentUser, userKey } from "./auth.js";

const LEGACY_KEY = "warranty-vault-products";

// Login user ke products ki key. Login se pehle wali purani key bhi yahin se pata chalti hai.
function key() {
  const user = currentUser();
  return user ? userKey(user.id, "products") : LEGACY_KEY;
}

export function saveProducts(products) {
  localStorage.setItem(key(), JSON.stringify(products));
}

// Pehle account banne par purane products copy hote hain (purani key delete nahi hoti)
export function migrateLegacyProducts(userId) {
  const legacy = localStorage.getItem(LEGACY_KEY);
  const target = userKey(userId, "products");
  if (legacy !== null && localStorage.getItem(target) === null) {
    localStorage.setItem(target, legacy);
    return true;
  }
  return false;
}

export function loadProducts() {
  const raw = localStorage.getItem(key());
  // Naye account ki pehli baar: demo data
  if (raw === null) {
    const demo = currentUser() ? dummyProductsForUser() : dummyProducts;
    saveProducts(demo);
    return [...demo];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // Data kharab ho gaya to app crash na ho
    return [];
  }
}

// Demo products ki nayi ids, taaki do accounts ki photo kabhi share na ho
function dummyProductsForUser() {
  const user = currentUser();
  const stamp = Date.now().toString(36);
  return dummyProducts.map((p, i) => ({ ...p, id: `${user.id}-${stamp}-${i}`, hasBill: false }));
}