// Service Worker: network-first. Online ho to hamesha fresh files,
// offline ho to cache se app chalti hai.
const CACHE = "warranty-vault-v27";

const ASSETS = [
  "./js/ui/logoutBtn.js", "./css/logout.css",
  "./js/services/auth.js", "./js/pages/login.js", "./css/login.css",
  "./", "./index.html", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png",
  "./css/variables.css", "./css/global.css", "./css/layout.css", "./css/components.css",
  "./css/modal.css", "./css/detail.css", "./css/toolbar.css", "./css/bill.css",
  "./css/settings.css", "./css/print.css", "./css/mobile.css", "./css/polish.css", "./css/theme.css", "./css/design.css", "./css/gradient.css", "./css/dashboard.css",
  "./css/settings.css", "./css/print.css", "./css/mobile.css", "./css/splash.css", "./css/theme.css", "./css/design.css", "./css/gradient.css", "./css/dashboard.css",
  "./css/settings.css", "./css/print.css", "./css/mobile.css", "./css/lumina.css","./css/statIcons.css","./js/utils/icons.js","./css/ico.css","./js/ui/iconSwap.js","./js/ui/icons.js","./css/icons.css","./js/ui/topo.js","./css/topo.css","./js/ui/smoothCursor.js","./css/smoothCursor.css","./css/mint.css","./css/ribbons.css","./js/ui/ribbons.js", "./css/theme.css", "./css/design.css", "./css/gradient.css", "./css/dashboard.css",
  "./css/settings.css", "./css/print.css", "./css/mobile.css", "./css/glass.css", "./css/theme.css", "./css/design.css", "./css/gradient.css", "./css/dashboard.css",
  "./js/main.js", "./js/router.js", "./js/data/dummyProducts.js",
  "./js/services/storage.js", "./js/services/imageDB.js", "./js/services/backup.js", "./js/services/reminders.js",
  "./js/utils/dates.js", "./js/utils/warrantyStatus.js", "./js/utils/format.js", "./js/utils/validate.js",
  "./js/utils/dates.js", "./js/utils/warrantyStatus.js", "./js/utils/brand.js", "./js/utils/validate.js",
  "./js/utils/filters.js", "./js/utils/debounce.js", "./js/utils/compressImage.js",
  "./js/utils/download.js", "./js/utils/calendar.js",
  "./js/components/StatCard.js", "./js/components/ProductCard.js",
  "./js/components/ProductForm.js", "./js/components/ExpiryBanner.js",
  "./js/pages/dashboard.js", "./js/pages/productList.js", "./js/pages/productDetail.js",
  "./js/pages/productModal.js", "./js/pages/settings.js",
  "./js/ui/mobileNav.js", "./js/ui/pwa.js", "./js/ui/profileCard.js", "./js/ui/toast.js", "./js/ui/dialog.js", "./js/ui/countUp.js", "./js/ui/thumbs.js", "./js/ui/motion.js", "./js/services/profile.js", "./js/ui/theme.js",
  "./js/ui/mobileNav.js", "./js/ui/pwa.js", "./js/ui/profileCard.js", "./js/ui/toast.js", "./js/ui/dialog.js", "./js/ui/countUp.js", "./js/ui/splash.js", "./js/ui/motion.js", "./js/services/profile.js", "./js/ui/theme.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      // allSettled: ek file miss ho to baaki cache ho jayein
      Promise.allSettled(ASSETS.map((url) => cache.add(url)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  if (new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(req, { cache: "no-cache" })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("./index.html") : undefined))
      )
  );
});