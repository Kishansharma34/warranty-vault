import { getImage, saveImage } from "./imageDB.js";
import { downloadBlob } from "../utils/download.js";
import { todayISO } from "../utils/validate.js";
import { parseDate } from "../utils/dates.js";

const APP = "warranty-vault";
const VERSION = 1;
const MAX_BACKUP_MB = 100;
const CATEGORIES = ["Electronics", "Appliances", "Kitchen", "Furniture", "Other"];

function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

// ---- Export ----
export async function exportBackup(products) {
  const images = {};
  const exported = [];

  for (const p of products) {
    let hasBill = false;
    if (p.hasBill) {
      try {
        const blob = await getImage(p.id);
        if (blob) {
          images[p.id] = await blobToDataURL(blob);
          hasBill = true;
        }
      } catch {
        // is product ki photo skip, baaki backup chalta rahe
      }
    }
    exported.push({ ...p, hasBill });
  }

  const payload = {
    app: APP,
    version: VERSION,
    exportedAt: new Date().toISOString(),
    products: exported,
    images,
  };

  const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
  downloadBlob(blob, `warranty-vault-backup-${todayISO()}.json`);

  return { products: exported.length, images: Object.keys(images).length };
}

// ---- Import ----
const str = (v) => (typeof v === "string" ? v.trim() : "");

// File se aaya data kabhi bharose ke layak nahi hota, isliye har field check karke naya object banate hain
function cleanProduct(raw) {
  if (!raw || typeof raw !== "object") return null;

  const id = str(raw.id);
  const name = str(raw.name);
  const purchaseDate = str(raw.purchaseDate);
  const months = Number(raw.warrantyMonths);

  if (!id || !name) return null;
  if (!Number.isInteger(months) || months < 1 || months > 120) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate)) return null;

  // 2024-02-31 jaisi nakli date pakadne ke liye
  const [y, m, d] = purchaseDate.split("-").map(Number);
  const parsed = parseDate(purchaseDate);
  if (parsed.getFullYear() !== y || parsed.getMonth() !== m - 1 || parsed.getDate() !== d) {
    return null;
  }

  return {
    id,
    name,
    brand: str(raw.brand),
    category: CATEGORIES.includes(raw.category) ? raw.category : "Other",
    price: Math.max(0, Number(raw.price) || 0),
    purchaseDate,
    warrantyMonths: months,
    serviceCenter: { phone: str(raw.serviceCenter?.phone) },
    notes: str(raw.notes),
    hasBill: false, // photo safaltapurvak save hone par true hoga
    createdAt: str(raw.createdAt) || new Date().toISOString(),
    updatedAt: str(raw.updatedAt) || undefined,
  };
}

// existing products ke saath merge karta hai. Same id ho to backup wala data jeet'ta hai
export async function importBackup(file, existing) {
  if (file.size > MAX_BACKUP_MB * 1024 * 1024) {
    throw new Error(`File bahut badi hai (max ${MAX_BACKUP_MB}MB)`);
  }

  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error("Ye valid backup file nahi hai (JSON padh nahi paaye)");
  }

  if (data?.app !== APP || !Array.isArray(data.products)) {
    throw new Error("Ye Warranty Vault ka backup nahi lagta");
  }

  const images = data.images && typeof data.images === "object" ? data.images : {};
  const existingMap = new Map(existing.map((p) => [p.id, p]));

  const merged = new Map(existingMap);
  const stats = { added: 0, updated: 0, skipped: 0, imagesSaved: 0, imageFailed: 0 };

  for (const raw of data.products) {
    const product = cleanProduct(raw);
    if (!product) {
      stats.skipped++;
      continue;
    }

    const dataUrl = images[product.id];
    if (typeof dataUrl === "string" && dataUrl.startsWith("data:image/")) {
      try {
        const blob = await (await fetch(dataUrl)).blob();
        await saveImage(product.id, blob);
        product.hasBill = true;
        stats.imagesSaved++;
      } catch {
        stats.imageFailed++;
      }
    }

    // Backup mein photo nahi, par browser mein pehle se hai to wo bachi rahe
    const previous = existingMap.get(product.id);
    if (!product.hasBill && previous?.hasBill) product.hasBill = true;

    if (previous) stats.updated++;
    else stats.added++;

    merged.set(product.id, product);
  }

  return { products: [...merged.values()], stats };
}