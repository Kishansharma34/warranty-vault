// Smooth spring cursor + click ripple. Vanilla JS, no library.
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(pointer: fine)").matches) return; // touch par nahi

  const q = new URLSearchParams(location.search);
  if (q.get("cursor") === "0") localStorage.setItem("cursor", "off");
  if (q.get("cursor") === "1") localStorage.removeItem("cursor");
  if (localStorage.getItem("cursor") === "off") return;

  const dot = document.createElement("div");
  dot.className = "sc-dot";
  const ring = document.createElement("div");
  ring.className = "sc-ring";
  document.body.append(ring, dot);
  document.body.classList.add("sc-on");

  const target = { x: innerWidth / 2, y: innerHeight / 2 };
  const d = { x: target.x, y: target.y, vx: 0, vy: 0, s: 1, ts: 1 };
  const r = { x: target.x, y: target.y, vx: 0, vy: 0, s: 1, ts: 1 };

  // spring: acceleration = (distance * stiffness) - (velocity * damping)
  function spring(s, k, c, dt) {
    s.vx += ((target.x - s.x) * k - s.vx * c) * dt;
    s.vy += ((target.y - s.y) * k - s.vy * c) * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.s += (s.ts - s.s) * Math.min(1, dt * 12);
  }

  let raf = 0, last = 0;
  function step(now) {
    raf = requestAnimationFrame(step);
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    spring(d, 900, 45, dt);
    spring(r, 150, 18, dt);
    dot.style.transform = `translate3d(${d.x}px,${d.y}px,0) scale(${d.s})`;
    ring.style.transform = `translate3d(${r.x}px,${r.y}px,0) scale(${r.s})`;
  }

  addEventListener("pointermove", (e) => {
    target.x = e.clientX;
    target.y = e.clientY;
    document.body.classList.add("sc-live");
  }, { passive: true });

  document.documentElement.addEventListener("mouseleave", () => document.body.classList.remove("sc-live"));
  document.documentElement.addEventListener("mouseenter", () => document.body.classList.add("sc-live"));
  addEventListener("blur", () => document.body.classList.remove("sc-live"));

  // click ripple
  addEventListener("pointerdown", (e) => {
    const rp = document.createElement("div");
    rp.className = "sc-ripple";
    rp.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
    const inner = document.createElement("div");
    inner.className = "sc-ripple";
    inner.style.cssText = "left:0;top:0;margin:-10px 0 0 -10px";
    // ripple ko wrapper se position karte hain, taaki animation ka transform alag rahe
    rp.style.animation = "none";
    rp.style.border = "0";
    rp.style.boxShadow = "none";
    rp.append(inner);
    document.body.append(rp);
    inner.addEventListener("animationend", () => rp.remove());
  }, { passive: true });

  // hover states (event delegation)
  const HOVER = "a, button, input, select, textarea, label, summary, [role='button'], .btn, .stat, .card, .nav a, .bottom-nav__link";
  document.addEventListener("pointerover", (e) => {
    const hit = e.target.closest && e.target.closest(HOVER);
    r.ts = hit ? 2.1 : 1;
    d.ts = hit ? 0.5 : 1;
    ring.classList.toggle("sc-big", !!hit);
  });

  const play = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const pause = () => { cancelAnimationFrame(raf); raf = 0; };
  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));

  play();
})();