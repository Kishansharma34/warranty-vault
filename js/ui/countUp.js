export function countUp(root = document) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    if (reduce || !Number.isFinite(target) || target <= 0) return;

    const finalText = el.textContent;
    const money = el.hasAttribute("data-money");
    const duration = 900;
    const start = performance.now();

    const show = (v) => {
      el.textContent = money ? "\u20B9" + v.toLocaleString("en-IN") : String(v);
    };

    show(0);

    function frame(now) {
      if (!el.isConnected) return;
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      if (t < 1) {
        show(Math.round(target * eased));
        requestAnimationFrame(frame);
      } else {
        el.textContent = finalText; // aakhir mein asli formatted text
      }
    }
    requestAnimationFrame(frame);
  });
}