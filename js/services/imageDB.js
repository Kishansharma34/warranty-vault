// IndexedDB wrapper: bill photos (Blob) yahan save hoti hain
// Key = product id, Value = image Blob
// Har user ka apna database: warranty-vault-<userId>. Login se pehle ka: warranty-vault-db
import { currentUser, userDbName } from "./auth.js";

const LEGACY_DB = "warranty-vault-db";
const STORE = "bills";
let dbPromise = null;

function dbName() {
  const user = currentUser();
  return user ? userDbName(user.id) : LEGACY_DB;
}

function openNamed(name) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function openDB() {
  if (!dbPromise) {
    dbPromise = openNamed(dbName());
    // Open fail ho to agli baar dobara try kar sake
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

// Ek transaction chalao aur complete hone par result do
function runOn(db, mode, action) {
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = action(t.objectStore(STORE));
    t.oncomplete = () => resolve(req.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error); // jagah bhar jaye to yahan aata hai
  });
}

function run(mode, action) {
  return openDB().then((db) => runOn(db, mode, action));
}

export const saveImage = (id, blob) => run("readwrite", (s) => s.put(blob, id));
export const getImage = (id) => run("readonly", (s) => s.get(id));
export const deleteImage = (id) => run("readwrite", (s) => s.delete(id));

// Login se pehle ki photos pehle account ke database me COPY hoti hain. Purana DB delete nahi hota.
export async function migrateLegacyImages(userId) {
  const legacy = await openNamed(LEGACY_DB);
  try {
    const keys = await runOn(legacy, "readonly", (s) => s.getAllKeys());
    if (!keys.length) return 0;
    const target = await openNamed(userDbName(userId));
    try {
      for (const k of keys) {
        const blob = await runOn(legacy, "readonly", (s) => s.get(k));
        if (blob) await runOn(target, "readwrite", (s) => s.put(blob, k));
      }
    } finally {
      target.close();
    }
    return keys.length;
  } finally {
    legacy.close();
  }
}