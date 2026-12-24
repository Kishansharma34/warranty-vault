import { dummyProducts } from "../data/dummyProducts.js";

const KEY = "warranty-vault-products";

export function saveProducts(products) {
  localStorage.setItem(KEY, JSON.stringify(products));
}

export function loadProducts() {
  const raw = localStorage.getItem(KEY);

  // Pehli baar app khuli: demo data save kar do
  if (raw === null) {
    saveProducts(dummyProducts);
    return [...dummyProducts];
  }

  try {
    return JSON.parse(raw);
  } catch {
    // Data kharab ho gaya to app crash na ho
    return [];
  }
}