import { formatSize } from "../utils/compressImage.js";
import {
  notificationPermission,
  requestNotificationPermission,
  showNotification,
} from "../services/reminders.js";

function notifHTML() {
  const perm = notificationPermission();

  if (perm === "unsupported") {
    return `<p class="muted">Is browser mein notifications support nahi hain.</p>`;
  }
  if (perm === "denied") {
    return `<p class="status-msg err">Notifications block hain. Address bar ke 🔒 icon se allow karo.</p>`;
  }
  if (perm === "granted") {
    return `
      <p class="status-msg ok">✅ Notifications on hain.</p>
      <div class="panel-actions">
        <button type="button" class="btn-secondary" id="testNotif">Test notification bhejo</button>
      </div>`;
  }
  return `
    <div class="panel-actions">
      <button type="button" class="btn" id="enableNotif">🔔 Notifications on karo</button>
    </div>`;
}

export function renderSettings(container, { productCount, onExport, onImport }) {
  container.innerHTML = `
    <h1 class="page-title">⚙️ Settings</h1>

    <section class="panel">
      <h2>💾 Backup & Restore</h2>
      <p class="muted">
        Tumhara data sirf is browser mein hai. Backup file mein saare products aur bill photos aate hain.
        Restore karne par data <strong>merge</strong> hota hai, purana data delete nahi hota.
      </p>
      <p>Abhi saved products: <strong id="productCount">${productCount}</strong></p>
      <div class="panel-actions">
        <button type="button" class="btn" id="exportBtn">⬇ Backup download karo</button>
        <button type="button" class="btn-secondary" id="importBtn">⬆ Backup restore karo</button>
        <input id="importFile" type="file" accept="application/json,.json" hidden />
      </div>
      <p class="status-msg" id="backupMsg" aria-live="polite"></p>
    </section>

    <section class="panel">
      <h2>🔔 Reminders</h2>
      <p class="muted">
        Notification tab aati hai jab tum app kholte ho (din mein ek baar), kyunki is app ka backend nahi hai.
        Phone par pakka reminder chahiye to product page par <strong>📅 Calendar</strong> button use karo.
      </p>
      <div id="notifBox">${notifHTML()}</div>
    </section>

    <section class="panel">
      <h2>📊 Storage</h2>
      <p id="storageInfo" class="muted">Calculate ho raha hai...</p>
    </section>
  `;

  const q = (sel) => container.querySelector(sel);
  const exportBtn = q("#exportBtn");
  const importBtn = q("#importBtn");
  const fileInput = q("#importFile");
  const msg = q("#backupMsg");
  const countEl = q("#productCount");

  function say(text, type = "") {
    msg.textContent = text;
    msg.className = `status-msg ${type}`;
  }

  // ---- Backup ----
  exportBtn.addEventListener("click", async () => {
    exportBtn.disabled = true;
    say("Backup ban raha hai...");
    try {
      const r = await onExport();
      say(`✅ ${r.products} products aur ${r.images} photos ka backup download ho gaya.`, "ok");
    } catch (err) {
      console.error(err);
      say(`❌ Backup nahi ban paya: ${err.message}`, "err");
    } finally {
      exportBtn.disabled = false;
    }
  });

  // ---- Restore ----
  importBtn.addEventListener("click", () => fileInput.click());

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    if (!file) return;

    importBtn.disabled = true;
    say("Restore ho raha hai...");
    try {
      const r = await onImport(file);
      countEl.textContent = r.total;
      say(
        `✅ ${r.added} naye, ${r.updated} update, ${r.skipped} skip. ${r.imagesSaved} photos restore hui.` +
          (r.imageFailed ? ` (${r.imageFailed} photos fail)` : ""),
        "ok"
      );
    } catch (err) {
      say(`❌ ${err.message}`, "err");
    } finally {
      importBtn.disabled = false;
      fileInput.value = ""; // wahi file dobara chunne par bhi change event aaye
    }
  });

  // ---- Notifications ----
  const notifBox = q("#notifBox");

  function bindNotif() {
    notifBox.querySelector("#enableNotif")?.addEventListener("click", async () => {
      await requestNotificationPermission();
      notifBox.innerHTML = notifHTML();
      bindNotif();
    });
    notifBox.querySelector("#testNotif")?.addEventListener("click", () => {
      const ok = showNotification("🛡️ WarrantyVault", "Notification sahi chal rahi hai!");
      if (!ok) alert("Notification nahi bhej paaye. Browser/OS settings check karo.");
    });
  }
  bindNotif();

  // ---- Storage ----
  const storageEl = q("#storageInfo");
  if (navigator.storage?.estimate) {
    navigator.storage
      .estimate()
      .then(({ usage = 0, quota = 0 }) => {
        if (storageEl.isConnected) {
          storageEl.textContent = `${formatSize(usage)} use ho rahi hai (browser limit lagbhag ${formatSize(quota)})`;
        }
      })
      .catch(() => {
        storageEl.textContent = "Storage info nahi mili.";
      });
  } else {
    storageEl.textContent = "Is browser mein storage info available nahi hai.";
  }
}