import { describe, test, expect } from "./test-runner.js";
import { getWarrantyStatus } from "../js/utils/warrantyStatus.js";
import { parseDate, addMonths } from "../js/utils/dates.js";
import { escapeHTML } from "../js/utils/format.js";

// Helper: 12 mahine ki warranty jisme expiry aaj se `daysLeft` din door ho
function purchaseDateFor(daysLeft) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setFullYear(d.getFullYear() - 1);
  d.setDate(d.getDate() + daysLeft);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

describe("getWarrantyStatus", () => {
  test("lambi warranty bachi ho to 'active'", () => {
    expect(getWarrantyStatus(purchaseDateFor(200), 12).status).toBe("active");
  });

  test("10 din bache ho to 'expiring'", () => {
    expect(getWarrantyStatus(purchaseDateFor(10), 12).status).toBe("expiring");
  });

  test("expiry nikal gayi ho to 'expired'", () => {
    expect(getWarrantyStatus(purchaseDateFor(-5), 12).status).toBe("expired");
  });

  test("daysLeft sahi nikalta hai (1 din ki tolerance)", () => {
    const { daysLeft } = getWarrantyStatus(purchaseDateFor(10), 12);
    expect(Math.abs(daysLeft - 10) <= 1).toBeTruthy();
  });

  test("45 din bache: default 30 reminder mein 'active'", () => {
    expect(getWarrantyStatus(purchaseDateFor(45), 12).status).toBe("active");
  });

  test("45 din bache: reminderDays=60 ho to 'expiring'", () => {
    expect(getWarrantyStatus(purchaseDateFor(45), 12, 60).status).toBe("expiring");
  });
});

describe("addMonths (month-end edge case)", () => {
  test("31 Jan 2024 + 1 mahina = 29 Feb 2024 (leap year)", () => {
    const r = addMonths(parseDate("2024-01-31"), 1);
    expect(r.getMonth()).toBe(1);
    expect(r.getDate()).toBe(29);
  });

  test("31 Jan 2023 + 1 mahina = 28 Feb 2023", () => {
    const r = addMonths(parseDate("2023-01-31"), 1);
    expect(r.getMonth()).toBe(1);
    expect(r.getDate()).toBe(28);
  });

  test("15 Mar 2024 + 12 mahine = 15 Mar 2025", () => {
    const r = addMonths(parseDate("2024-03-15"), 12);
    expect(r.getFullYear()).toBe(2025);
    expect(r.getMonth()).toBe(2);
    expect(r.getDate()).toBe(15);
  });
});

describe("escapeHTML (XSS se bachav)", () => {
  test("< aur > escape hote hain", () => {
    const out = escapeHTML("<script>alert(1)</script>");
    expect(out.includes("<")).toBeFalsy();
    expect(out.includes(">")).toBeFalsy();
  });

  test("normal text waisa hi rehta hai", () => {
    expect(escapeHTML("Samsung TV")).toBe("Samsung TV");
  });
});

