// Service Worker register karta hai (sirf https ya localhost pe chalta hai)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch((err) => console.warn("Service worker register nahi hua:", err));
  });
}