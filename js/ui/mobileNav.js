// Mobile bottom navigation: sidebar 800px se neeche hidden hota hai,
// isliye phone pe navigation yahi deta hai.
const items = [
  { href: "#/", icon: "🏠", label: "Home" },
  { href: "#/products", icon: "📦", label: "Products" },
  { action: "add", icon: "+", label: "Add" },
  { href: "#/expiring", icon: "⏰", label: "Expiring" },
  { href: "#/settings", icon: "⚙️", label: "Settings" },
];

function buildNav() {
  const nav = document.createElement("nav");
  nav.className = "bottom-nav";
  nav.setAttribute("aria-label", "Main navigation");

  nav.innerHTML = items
    .map((item) =>
      item.action
        ? `<button type="button" class="bottom-nav__add" data-action="add" aria-label="Add product">${item.icon}</button>`
        : `<a href="${item.href}" class="bottom-nav__link">
             <span class="bottom-nav__icon" aria-hidden="true">${item.icon}</span>
             <span class="bottom-nav__label">${item.label}</span>
           </a>`
    )
    .join("");

  document.body.appendChild(nav);
  return nav;
}

function isActive(href, hash) {
  if (href === "#/") return hash === "" || hash === "#" || hash === "#/";
  if (href === "#/products") return hash.startsWith("#/products") || hash.startsWith("#/product/");
  return hash.startsWith(href);
}

function init() {
  const nav = buildNav();
  const links = nav.querySelectorAll(".bottom-nav__link");

  function setActive() {
    const hash = location.hash;
    links.forEach((a) => {
      const active = isActive(a.getAttribute("href"), hash);
      a.classList.toggle("is-active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  nav.addEventListener("click", (e) => {
    if (e.target.closest("[data-action='add']")) {
      document.getElementById("addBtn")?.click();
    }
  });

  window.addEventListener("hashchange", setActive);
  setActive();
}

init();