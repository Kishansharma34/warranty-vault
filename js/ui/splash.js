// Splash screen: Lottie animation (load / reload / naya tab)
const splash = document.getElementById("splash");
const box = document.getElementById("splashAnim");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const MIN_MS = reduce ? 200 : 1400; // kam se kam itni der dikhao
const MAX_MS = 4000;                 // is se zyada kabhi nahi
const startedAt = performance.now();
let hidden = false;

function hide() {
  if (hidden || !splash) return;
  hidden = true;
  splash.classList.add("is-hiding");
  setTimeout(() => splash.remove(), 600);
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

async function playLottie() {
  if (reduce) return;
  try {
    await loadScript("js/vendor/lottie.min.js");
    const res = await fetch("assets/loader.json");
    if (!res.ok) throw new Error("loader.json nahi mili");
    const data = await res.json();
    window.lottie.loadAnimation({
      container: box,
      renderer: "svg",
      loop: true,
      autoplay: true,
      animationData: data,
    });
  } catch (err) {
    console.warn("Lottie nahi chali, spinner dikha rahe hain:", err.message);
    box.innerHTML = '<div class="splash-spinner"></div>';
  }
}

function pageLoaded() {
  if (document.readyState === "complete") return Promise.resolve();
  return new Promise((r) => window.addEventListener("load", r, { once: true }));
}

if (splash && box) {
  setTimeout(hide, MAX_MS);
  Promise.all([playLottie(), pageLoaded()]).then(() => {
    const wait = Math.max(0, MIN_MS - (performance.now() - startedAt));
    setTimeout(hide, wait);
  });
}