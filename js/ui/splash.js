// Splash screen: pure SVG/CSS animation, load / reload / naya tab par
const splash = document.getElementById("splash");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const MIN_MS = reduce ? 200 : 2000; // animation poori dikhne do
const MAX_MS = 4000;                 // is se zyada kabhi nahi
const startedAt = performance.now();
let hidden = false;

function hide() {
  if (hidden || !splash) return;
  hidden = true;
  splash.classList.add("is-hiding");
  setTimeout(() => splash.remove(), 600);
}

function pageLoaded() {
  if (document.readyState === "complete") return Promise.resolve();
  return new Promise((r) => window.addEventListener("load", r, { once: true }));
}

if (splash) {
  setTimeout(hide, MAX_MS);
  pageLoaded().then(() => {
    const wait = Math.max(0, MIN_MS - (performance.now() - startedAt));
    setTimeout(hide, wait);
  });
}