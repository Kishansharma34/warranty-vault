import { downloadBlob } from "./download.js";

const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;

// iCalendar text mein \ ; , aur new line ko escape karna padta hai
const esc = (s) =>
  String(s)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");

export function buildWarrantyICS(product, expiry) {
  // All-day event ka end date agla din hota hai
  const next = new Date(expiry.getFullYear(), expiry.getMonth(), expiry.getDate() + 1);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const phone = product.serviceCenter?.phone;

  const description = [
    product.brand ? `Brand: ${product.brand}` : "",
    phone ? `Service center: ${phone}` : "",
    "Warranty khatam hone se pehle koi kharabi ho to claim kar lo. Bill WarrantyVault app mein saved hai.",
  ]
    .filter(Boolean)
    .join("\n");

  const alarm = (days) => [
    "BEGIN:VALARM",
    `TRIGGER:-P${days}D`,
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(`${product.name} ki warranty ${days} din mein khatam`)}`,
    "END:VALARM",
  ];

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//WarrantyVault//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${product.id}@warrantyvault`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${ymd(expiry)}`,
    `DTEND;VALUE=DATE:${ymd(next)}`,
    `SUMMARY:${esc(`🛡️ ${product.name} ki warranty khatam`)}`,
    `DESCRIPTION:${esc(description)}`,
    ...alarm(30),
    ...alarm(7),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export function downloadWarrantyReminder(product, expiry) {
  const ics = buildWarrantyICS(product, expiry);
  const safeName = product.name.replace(/[^\w-]+/g, "_").replace(/^_+|_+$/g, "") || "warranty";
  downloadBlob(new Blob([ics], { type: "text/calendar;charset=utf-8" }), `${safeName}-warranty.ics`);
}