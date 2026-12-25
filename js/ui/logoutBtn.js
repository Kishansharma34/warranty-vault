// Topbar ka Logout button. Login na ho to kuch nahi banta.
import { isLoggedIn, currentUser, logout } from "../services/auth.js";
import { confirmDialog } from "./dialog.js";

const ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>`;

function init() {
  const addBtn = document.getElementById("addBtn");
  if (!addBtn || document.getElementById("wvLogout")) return;
  const user = currentUser();

  const btn = document.createElement("button");
  btn.type = "button";
  btn.id = "wvLogout";
  btn.className = "wv-logout";
  btn.title = `Logout (${user.name})`;
  btn.setAttribute("aria-label", `Logout ${user.name}`);
  btn.innerHTML = `<span class="wv-logout__icon">${ICON}</span><span class="wv-logout__label">Logout</span>`;
  addBtn.before(btn);

  btn.addEventListener("click", async () => {
    const ok = await confirmDialog({
      title: "Logout karna hai?",
      message: `${user.name} ka data isi browser me saved rahega. Wapas login karne par sab mil jayega.`,
      icon: "\uD83D\uDD12",
      confirmText: "Haan, logout",
      cancelText: "Nahi",
    });
    if (!ok) return;
    logout();
    location.hash = "#/";
    location.reload();
  });
}

if (isLoggedIn()) init();