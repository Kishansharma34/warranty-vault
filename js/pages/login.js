// Login / Signup screen. Login na ho to yahi dikhta hai, app nahi chalti.
import { login, signup } from "../services/auth.js";
import { migrateLegacyProducts } from "../services/storage.js";
import { migrateLegacyImages } from "../services/imageDB.js";
import { escapeHTML } from "../utils/format.js";

export const MIGRATED_FLAG = "wv:migrated-toast";

export function showLoginScreen() {
  document.body.classList.add("logged-out"); // CSS baaki app chhupa deti hai
  document.title = "Login - Warranty Vault";
  const root = document.createElement("div");
  root.id = "auth";
  root.innerHTML = `
    <div class="auth-card" role="dialog" aria-labelledby="authTitle">
      <div class="auth-logo" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
      </div>
      <h1 id="authTitle">Warranty Vault</h1>
      <p class="auth-sub">Bill aur warranty, ek jagah.</p>
      <div class="auth-tabs" role="tablist">
        <button type="button" role="tab" data-mode="login">Login</button>
        <button type="button" role="tab" data-mode="signup">Naya account</button>
      </div>
      <form class="auth-form" novalidate></form>
      <p class="auth-msg" role="status" aria-live="polite"></p>
      <p class="auth-note">
        Account aur data sirf <strong>isi browser</strong> me rehte hain. Har account ke products aur photos alag hote hain.
        <br />Password bhool gaye to wapas nahi milega, Settings se backup zaroor lete raho.
      </p>
    </div>`;
  document.body.appendChild(root);
  startScreen(root);
}

// Pehla account: login se pehle ka data (products + photos) copy. Kuch delete nahi hota.
async function afterSignup({ isFirst, user }) {
  if (isFirst) {
    let moved = false;
    try { moved = migrateLegacyProducts(user.id); } catch {}
    try { moved = (await migrateLegacyImages(user.id)) > 0 || moved; } catch {}
    if (moved) {
      try { sessionStorage.setItem(MIGRATED_FLAG, "1"); } catch {}
    }
  }
  location.hash = "#/";
  try { sessionStorage.setItem("wv:skip-splash", "1"); } catch {}
  location.reload();
}

function formHTML(mode) {
  const isSignup = mode === "signup";
  return `
    <label class="auth-field">
      <span>Username</span>
      <input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20"
        placeholder="${isSignup ? "jaise: kishan99" : "apna username"}" />
    </label>
    ${
      isSignup
        ? `<label class="auth-field">
      <span>Naam</span>
      <input name="name" autocomplete="name" maxlength="40" placeholder="jaise: Kishan Sharma" />
    </label>`
        : ""
    }
    <label class="auth-field">
      <span>Password</span>
      <input name="password" type="password" autocomplete="${isSignup ? "new-password" : "current-password"}" maxlength="64"
        placeholder="${isSignup ? "kam se kam 6 characters" : "apna password"}" />
    </label>
    ${
      isSignup
        ? `<label class="auth-field">
      <span>Password dobara</span>
      <input name="confirm" type="password" autocomplete="new-password" maxlength="64" placeholder="wahi password" />
    </label>`
        : ""
    }
    <label class="auth-check">
      <input type="checkbox" name="remember" checked />
      <span>Login yaad rakho</span>
    </label>
    <button type="submit" class="btn auth-submit">${isSignup ? "Account banao" : "Login karo"}</button>
    <button type="button" class="auth-link" data-switch="${isSignup ? "login" : "signup"}">
      ${isSignup ? "Account hai? Login karo" : "Naya account banao"}
    </button>`;
}

function startScreen(root) {
  const form = root.querySelector(".auth-form");
  const msg = root.querySelector(".auth-msg");
  const title = root.querySelector("#authTitle");
  let mode = "login";
  let busy = false;

  function say(text, type = "") {
    msg.textContent = text;
    msg.className = `auth-msg ${type}`;
  }

  function setMode(next) {
    mode = next;
    say("");
    title.textContent = next === "signup" ? "Naya account" : "Warranty Vault";
    form.innerHTML = formHTML(next);
    root.querySelectorAll("[data-mode]").forEach((b) => {
      const on = b.dataset.mode === next;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
    });
    form.elements.username.focus();
  }

  function setBusy(on, text) {
    busy = on;
    const btn = form.querySelector(".auth-submit");
    btn.disabled = on;
    btn.textContent = text;
  }

  root.addEventListener("click", (e) => {
    if (busy) return;
    const tab = e.target.closest("[data-mode]");
    if (tab) setMode(tab.dataset.mode);
    const sw = e.target.closest("[data-switch]");
    if (sw) setMode(sw.dataset.switch);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(form));
    const remember = data.remember === "on";
    say("");

    if (mode === "signup") {
      if (data.password !== data.confirm) {
        say("Dono password same nahi hain", "err");
        form.elements.confirm.focus();
        return;
      }
      setBusy(true, "Account ban raha hai...");
      try {
        const res = await signup({ ...data, remember });
        say("Account ban gaya, data la rahe hain...", "ok");
        await afterSignup(res);
      } catch (err) {
        say(err.message || "Account nahi ban paya", "err");
        setBusy(false, "Account banao");
      }
      return;
    }

    setBusy(true, "Check ho raha hai...");
    try {
      await login({ username: data.username, password: data.password, remember });
      location.hash = "#/";
      try { sessionStorage.setItem("wv:skip-splash", "1"); } catch {}
  location.reload();
    } catch (err) {
      say(err.message || "Login nahi ho paya", "err");
      form.elements.password.value = "";
      setBusy(false, "Login karo");
      form.elements.password.focus();
    }
  });

  setMode("login");
}

// Settings ka "Account" panel
export function accountPanelHTML(user) {
  if (!user) return "";
  return `
    <section class="panel">
      <h2><span class="panel-icon" aria-hidden="true" data-icon="user"></span>Account</h2>
      <p class="muted">
        <strong>${escapeHTML(user.name)}</strong> (@${escapeHTML(user.username)}) is browser me login hai.
        Is account ke products aur photos kisi doosre account ko nahi dikhte.
      </p>
      <div class="panel-actions">
        <button type="button" class="btn" id="logoutBtn">Logout</button>
      </div>
      <p class="muted">Logout ke baad is account ka data isi browser me saved rehta hai. Wapas login karo to sab milega.</p>
    </section>`;
}