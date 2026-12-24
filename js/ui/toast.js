let host = null;
const ICONS = { success: "\u2705", error: "\u274C", info: "\u2139\uFE0F" };

function getHost() {
  if (!host) {
    host = document.createElement("div");
    host.className = "toasts";
    host.setAttribute("role", "status");
    host.setAttribute("aria-live", "polite");
    document.body.appendChild(host);
  }
  return host;
}

export function toast(message, type = "success", ms = 3200) {
  const box = getHost();
  while (box.children.length >= 4) box.firstElementChild.remove();

  const el = document.createElement("div");
  el.className = `toast toast--${type}`;

  const icon = document.createElement("span");
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = ICONS[type] || ICONS.info;

  const text = document.createElement("span");
  text.className = "toast-text";
  text.textContent = message;

  const close = document.createElement("button");
  close.type = "button";
  close.className = "toast-close";
  close.setAttribute("aria-label", "Band karo");
  close.textContent = "\u2715";

  el.append(icon, text, close);
  box.appendChild(el);

  let gone = false;
  function remove() {
    if (gone) return;
    gone = true;
    el.classList.add("is-leaving");
    setTimeout(() => el.remove(), 220);
  }
  close.addEventListener("click", remove);
  setTimeout(remove, ms);
}