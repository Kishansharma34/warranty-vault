import { parseDate, addMonths, diffInDays } from "./dates.js";

export function getWarrantyStatus(purchaseDate, warrantyMonths, reminderDays = 30) {
  const expiry = addMonths(parseDate(purchaseDate), warrantyMonths);
  const daysLeft = diffInDays(expiry, new Date());

  if (daysLeft < 0) return { status: "expired", daysLeft, expiry };
  if (daysLeft <= reminderDays) return { status: "expiring", daysLeft, expiry };
  return { status: "active", daysLeft, expiry };
}