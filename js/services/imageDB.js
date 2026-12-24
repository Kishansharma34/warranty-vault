// IndexedDB wrapper: bill photos (Blob) yahan save hoti hain
// Key = product id, Value = image Blob

const DB_NAME = "warranty-vault-db";
const STORE = "bills";

let dbPromise = null;

function openDB() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    // Open fail ho to agli baar dobara try kar sake
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

// Ek transaction chalao aur complete hone par result do
function run(mode, action) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const req = action(t.objectStore(STORE));
        t.oncomplete = () => resolve(req.result);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error); // jagah bhar jaye to yahan aata hai
      })
  );
}

export const saveImage = (id, blob) => run("readwrite", (s) => s.put(blob, id));
export const getImage = (id) => run("readonly", (s) => s.get(id));
export const deleteImage = (id) => run("readwrite", (s) => s.delete(id));