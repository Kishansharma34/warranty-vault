import { icon } from "../utils/icons.js";
const KEY = "warranty-vault-theme";
const root = document.documentElement;
const metaTheme = document.querySelector('meta[name="theme-color"]');
const BAR_COLOR = { light: "#2563eb", dark: "#0f172a" };

function systemPrefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getTheme() {
  return root.getAttribute("data-theme") || (systemPrefersDark() ? "dark" : "light");
}

function paint(button, theme) {
  const dark = theme === "dark";
  button.innerHTML = icon(dark ? "sun" : "moon");
  button.setAttribute("aria-pressed", String(dark));
  const label = dark ? "Light mode chalu karo" : "Dark mode chalu karo";
  button.setAttribute("aria-label", label);
  button.title = label;
  if (metaTheme) metaTheme.setAttribute("content", BAR_COLOR[theme]);
}

function createButton() {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "theme-toggle";

  const addBtn = document.getElementById("addBtn");
  if (addBtn) {
    addBtn.insertAdjacentElement("beforebegin", btn);
  } else {
    btn.classList.add("theme-toggle--floating");
    document.body.appendChild(btn);
  }
  return btn;
}

function init() {
  const button = createButton();
  paint(button, getTheme());

  button.addEventListener("click", () => {
    const next = getTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem(KEY, next); } catch {}
    paint(button, next);
  });

  // Agar user ne khud choose nahi kiya, to system ki setting follow karo
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    if (saved) return;
    const theme = e.matches ? "dark" : "light";
    root.setAttribute("data-theme", theme);
    paint(button, theme);
  });
}

init();