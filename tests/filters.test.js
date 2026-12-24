import { describe, test, expect } from "./test-runner.js";
import { applyFilters, defaultFilters, hasActiveFilters } from "../js/utils/filters.js";

// applyFilters ko status/daysLeft wale items chahiye, isliye seedha bana diye
const items = [
  { id: "a", name: "Samsung TV", brand: "Samsung", category: "Electronics", notes: "Living room", status: "active", daysLeft: 200, purchaseDate: "2025-01-10", price: 45000 },
  { id: "b", name: "LG Fridge", brand: "LG", category: "Appliances", notes: "", status: "expiring", daysLeft: 12, purchaseDate: "2024-06-01", price: 30000 },
  { id: "c", name: "Prestige Mixer", brand: "Prestige", category: "Kitchen", notes: "jar tuta hua", status: "expired", daysLeft: -20, purchaseDate: "2023-02-15", price: 3500 },
  { id: "d", name: "Boat Earbuds", brand: "boAt", category: "Electronics", notes: "", status: "expiring", daysLeft: 5, purchaseDate: "2025-03-01", price: 1500 },
  { id: "e", name: "Office Chair", brand: "Godrej", category: "Furniture", notes: "warranty card drawer mein", status: "expired", daysLeft: -100, purchaseDate: "2022-01-01", price: 8000 },
];

const ids = (list) => list.map((p) => p.id).join(",");
const run = (changes) => ids(applyFilters(items, { ...defaultFilters, ...changes }));

describe("applyFilters: search", () => {
  test("khaali filter sab items deta hai", () => {
    expect(applyFilters(items, defaultFilters).length).toBe(5);
  });
  test("naam se dhundho", () => {
    expect(run({ query: "samsung" })).toBe("a");
  });
  test("case aur extra spaces ignore hote hain", () => {
    expect(run({ query: "  SAMSUNG  " })).toBe("a");
  });
  test("brand se dhundho", () => {
    expect(run({ query: "godrej" })).toBe("e");
  });
  test("notes mein bhi dhundhta hai", () => {
    expect(run({ query: "drawer" })).toBe("e");
  });
  test("category ke text se bhi match hota hai", () => {
    expect(run({ query: "electronics" })).toBe("d,a");
  });
  test("kai words: sab words match hone chahiye (AND)", () => {
    expect(run({ query: "samsung tv" })).toBe("a");
    expect(run({ query: "samsung fridge" })).toBe("");
  });
  test("notes undefined ho tab bhi crash nahi", () => {
    const odd = [{ ...items[0], notes: undefined }];
    expect(applyFilters(odd, { ...defaultFilters, query: "samsung" }).length).toBe(1);
  });
});

describe("applyFilters: category aur status", () => {
  test("category filter", () => {
    expect(run({ category: "Electronics" })).toBe("d,a");
  });
  test("status filter", () => {
    expect(run({ status: "expiring" })).toBe("d,b");
  });
  test("category + status saath mein", () => {
    expect(run({ category: "Electronics", status: "expiring" })).toBe("d");
  });
  test("query + category + status saath mein", () => {
    expect(run({ query: "boat", category: "Electronics", status: "expiring" })).toBe("d");
  });
  test("kuch match na ho to khaali list", () => {
    expect(run({ category: "Kitchen", status: "active" })).toBe("");
  });
});

describe("applyFilters: sort", () => {
  test("expiry: jaldi khatam pehle, expired sabse neeche", () => {
    expect(run({ sort: "expiry" })).toBe("d,b,a,c,e");
  });
  test("recent: naya kharida pehle", () => {
    expect(run({ sort: "recent" })).toBe("d,a,b,c,e");
  });
  test("name: A-Z", () => {
    expect(run({ sort: "name" })).toBe("d,b,e,c,a");
  });
  test("priceHigh: mehnga pehle", () => {
    expect(run({ sort: "priceHigh" })).toBe("a,b,e,c,d");
  });
  test("priceLow: sasta pehle", () => {
    expect(run({ sort: "priceLow" })).toBe("d,c,e,b,a");
  });
  test("galat sort naam ho to expiry sort chalta hai", () => {
    expect(run({ sort: "kuchBhi" })).toBe("d,b,a,c,e");
  });
  test("original array ka order nahi badalta", () => {
    applyFilters(items, { ...defaultFilters, sort: "priceLow" });
    expect(ids(items)).toBe("a,b,c,d,e");
  });
});

describe("hasActiveFilters", () => {
  test("default filters mein false", () => {
    expect(hasActiveFilters(defaultFilters)).toBeFalsy();
  });
  test("sirf spaces wali query ko filter nahi maanta", () => {
    expect(hasActiveFilters({ ...defaultFilters, query: "   " })).toBeFalsy();
  });
  test("query, category ya status lagne pe true", () => {
    expect(hasActiveFilters({ ...defaultFilters, query: "tv" })).toBeTruthy();
    expect(hasActiveFilters({ ...defaultFilters, category: "Kitchen" })).toBeTruthy();
    expect(hasActiveFilters({ ...defaultFilters, status: "expired" })).toBeTruthy();
  });
  test("sirf sort badalna filter nahi gina jata", () => {
    expect(hasActiveFilters({ ...defaultFilters, sort: "name" })).toBeFalsy();
  });
});