// "2024-01-12" ko local date banata hai (timezone bug se bachne ke liye)
export function parseDate(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// Jan 31 + 1 month = Feb 28/29 (overflow nahi hoga)
export function addMonths(date, months) {
  const result = new Date(date);
  const day = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + months);
  const lastDay = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0
  ).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

const startOfDay = (d) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

export function diffInDays(a, b) {
  return Math.round((startOfDay(a) - startOfDay(b)) / 86400000);
}