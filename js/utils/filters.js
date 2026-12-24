export const defaultFilters = {
  query: "",
  category: "all",
  status: "all",
  sort: "expiry",
};

export const categoryOptions = [
  "Electronics",
  "Appliances",
  "Kitchen",
  "Furniture",
  "Other",
];

export const statusOptions = [
  ["all", "Sab status"],
  ["active", "🟢 Active"],
  ["expiring", "🟡 Expiring"],
  ["expired", "🔴 Expired"],
];

export const sortOptions = [
  ["expiry", "Jaldi expire pehle"],
  ["recent", "Haal mein kharide"],
  ["name", "Naam A-Z"],
  ["priceHigh", "Price: high to low"],
  ["priceLow", "Price: low to high"],
];

const sorters = {
  // Active/expiring pehle (jo jaldi khatam ho), expired sabse neeche
  expiry: (a, b) => {
    const aExpired = a.daysLeft < 0;
    const bExpired = b.daysLeft < 0;
    if (aExpired !== bExpired) return aExpired ? 1 : -1;
    return aExpired ? b.daysLeft - a.daysLeft : a.daysLeft - b.daysLeft;
  },
  // "YYYY-MM-DD" strings alphabetically bhi date order mein hoti hain
  recent: (a, b) => b.purchaseDate.localeCompare(a.purchaseDate),
  name: (a, b) =>
    a.name.localeCompare(b.name, "en", { sensitivity: "base" }),
  priceHigh: (a, b) => b.price - a.price,
  priceLow: (a, b) => a.price - b.price,
};

export function hasActiveFilters(filters) {
  return (
    filters.query.trim() !== "" ||
    filters.category !== "all" ||
    filters.status !== "all"
  );
}

// Pure function: items (status/daysLeft ke saath) + filters -> filtered aur sorted list
export function applyFilters(items, filters) {
  const words = filters.query.toLowerCase().split(/\s+/).filter(Boolean);

  const result = items.filter((p) => {
    const text = [p.name, p.brand, p.category, p.notes]
      .join(" ")
      .toLowerCase();

    const matchQuery = words.every((w) => text.includes(w));
    const matchCategory =
      filters.category === "all" || p.category === filters.category;
    const matchStatus =
      filters.status === "all" || p.status === filters.status;

    return matchQuery && matchCategory && matchStatus;
  });

  return result.sort(sorters[filters.sort] || sorters.expiry);
}