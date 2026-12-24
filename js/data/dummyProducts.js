function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export const dummyProducts = [
  {
    id: "1",
    name: "Samsung Washing Machine",
    brand: "Samsung",
    category: "Appliances",
    price: 24500,
    purchaseDate: daysAgo(100),
    warrantyMonths: 24,
  },
  {
    id: "2",
    name: "iPhone 13",
    brand: "Apple",
    category: "Electronics",
    price: 59900,
    purchaseDate: daysAgo(350),
    warrantyMonths: 12,
  },
  {
    id: "3",
    name: "Philips Mixer Grinder",
    brand: "Philips",
    category: "Kitchen",
    price: 3200,
    purchaseDate: daysAgo(200),
    warrantyMonths: 24,
  },
  {
    id: "4",
    name: "Sony TV 43 inch",
    brand: "Sony",
    category: "Electronics",
    price: 38000,
    purchaseDate: daysAgo(800),
    warrantyMonths: 24,
  },
  {
    id: "5",
    name: "Voltas AC 1.5 Ton",
    brand: "Voltas",
    category: "Appliances",
    price: 36000,
    purchaseDate: daysAgo(340),
    warrantyMonths: 12,
  },
];