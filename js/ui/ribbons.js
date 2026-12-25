// Glass ribbons that trail the cursor. Pure 2D canvas, transparent, no library.
const canvas = document.getElementById("ribbonFx");

(function boot() {
  if (!canvas) return;

  // kill switch: ?fx=0 (off) / ?fx=1 (on)
  const q = new URLSearchParams(location.search);
  if (q.get("fx") === "0") localStorage.setItem("fx", "off");
  if (q.get("fx") === "1") localStorage.removeItem("fx");
  if (localStorage.getItem("fx") === "off") { canvas.remove(); return; }

  start(canvas);
})();

function start(canvas) {
  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BASE_HUE = Number(canvas.dataset.hue) || 228; // 228 = blue, 175 = teal
  const N = 44;

  const CFG = [
    { w: 26, ease: 0.13, lag: 0.07, r: 110, sp: 0.9,  ph: 0.0, amp: 46, hue: 0 },
    { w: 15, ease: 0.17, lag: 0.09, r: 150, sp: 1.1,  ph: 2.1, amp: 70, hue: -12 },
    { w: 9,  ease: 0.20, lag: 0.11, r: 190, sp: 0.8,  ph: 4.2, amp: 90, hue: 12 },
    { w: 19, ease: 0.11, lag: 0.06, r: 80,  sp: 1.25, ph: 1.0, amp: 54, hue: -24 },
  ];

  let w = 0, h = 0, raf = 0, last = 0, time = 0, activeTimer = 0;
  const mouse = { x: 0, y: 0 };
  const base = { x: 0, y: 0 };
  let active = false;
  let ribbons = [];

  const k60 = (e, dt) => 1 - Math.pow(1 - e, dt * 60);

  function makeRibbons() {
    ribbons = CFG.map((c) => ({
      ...c,
      p: Array.from({ length: N }, () => ({ x: w / 2, y: h / 2 })),
      d: Array.from({ length: N }, () => ({ x: 0, y: 0, nx: 0, ny: 1 })),
    }));
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!base.x) { base.x = w / 2; base.y = h / 2; mouse.x = base.x; mouse.y = base.y; }
    if (!ribbons.length) makeRibbons();
    render();
  }

  function update(dt) {
    time += dt;
    const t = time;

    // where the ribbons are heading: cursor if active, else a slow idle drift
    const tx = active ? mouse.x : w * (0.5 + 0.32 * Math.sin(t * 0.23));
    const ty = active ? mouse.y : h * (0.5 + 0.25 * Math.sin(t * 0.31 + 1));
    const kb = k60(0.08, dt);
    base.x += (tx - base.x) * kb;
    base.y += (ty - base.y) * kb;

    for (const r of ribbons) {
      const hx = base.x + Math.cos(t * r.sp + r.ph) * r.r;
      const hy = base.y + Math.sin(t * r.sp * 1.3 + r.ph) * r.r * 0.7;
      const kh = k60(r.lag, dt);
      r.p[0].x += (hx - r.p[0].x) * kh;
      r.p[0].y += (hy - r.p[0].y) * kh;

      const ke = k60(r.ease, dt);
      for (let i = 1; i < N; i++) {
        r.p[i].x += (r.p[i - 1].x - r.p[i].x) * ke;
        r.p[i].y += (r.p[i - 1].y - r.p[i].y) * ke;
      }

      // displaced points + normals (gives the S-wave look)
      for (let i = 0; i < N; i++) {
        const a = r.p[Math.max(i - 1, 0)], b = r.p[Math.min(i + 1, N - 1)];
        let tx2 = b.x - a.x, ty2 = b.y - a.y;
        const len = Math.hypot(tx2, ty2) || 1;
        tx2 /= len; ty2 /= len;
        const nx = -ty2, ny = tx2;
        const env = Math.min(1, i / 8);
        const wob = Math.sin(i * 0.3 - t * 1.8 + r.ph) * r.amp * env;
        const d = r.d[i];
        d.nx = nx; d.ny = ny;
        d.x = r.p[i].x + nx * wob;
        d.y = r.p[i].y + ny * wob;
      }
    }
  }

  const hsla = (hh, s, l, a) => `hsla(${hh},${s}%,${l}%,${a})`;

  function fade(r, hh, s, l, a) {
    const g = ctx.createLinearGradient(r.d[0].x, r.d[0].y, r.d[N - 1].x, r.d[N - 1].y);
    g.addColorStop(0, hsla(hh, s, l, a * 0.7));
    g.addColorStop(0.2, hsla(hh, s, l, a));
    g.addColorStop(0.75, hsla(hh, s, l, a * 0.5));
    g.addColorStop(1, hsla(hh, s, l, 0));
    return g;
  }

  function trace(r, off) {
    const d = r.d;
    ctx.beginPath();
    ctx.moveTo(d[0].x + d[0].nx * off, d[0].y + d[0].ny * off);
    for (let i = 1; i < N - 1; i++) {
      const ax = d[i].x + d[i].nx * off, ay = d[i].y + d[i].ny * off;
      const bx = d[i + 1].x + d[i + 1].nx * off, by = d[i + 1].y + d[i + 1].ny * off;
      ctx.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
    }
    ctx.lineTo(d[N - 1].x + d[N - 1].nx * off, d[N - 1].y + d[N - 1].ny * off);
  }

  function pass(r, off, lw, style, comp) {
    ctx.globalCompositeOperation = comp || "source-over";
    ctx.lineWidth = lw;
    ctx.strokeStyle = style;
    trace(r, off);
    ctx.stroke();
  }

  function render() {
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const r of ribbons) {
      const hh = BASE_HUE + r.hue;
      const W = r.w;
      pass(r, 0, W * 3.2, fade(r, hh, 90, 55, 0.10), "lighter");        // glow
      pass(r, 0, W, fade(r, hh, 85, 42, 0.55));                          // glass body
      pass(r, 0, W * 0.5, fade(r, hh + 10, 90, 72, 0.45));               // inner light
      pass(r, W * 0.5, Math.max(1.2, W * 0.1), fade(r, 230, 60, 8, 0.8)); // dark edge
      pass(r, -W * 0.5, Math.max(1, W * 0.08), fade(r, hh, 100, 88, 0.75)); // light edge
      pass(r, -W * 0.18, Math.max(1, W * 0.16), fade(r, hh, 100, 94, 0.85)); // specular
      if (W > 10) {                                                        // chromatic fringe
        pass(r, W * 0.6, 1, fade(r, 20, 100, 60, 0.35));
        pass(r, -W * 0.6, 1, fade(r, 190, 100, 60, 0.35));
      }
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    update(dt);
    render();
  }
  const play = () => { if (!reduce && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const pause = () => { cancelAnimationFrame(raf); raf = 0; };

  function move(e) {
    mouse.x = e.clientX; mouse.y = e.clientY;
    active = true;
    clearTimeout(activeTimer);
    activeTimer = setTimeout(() => { active = false; }, 3000);
  }

  if (!reduce) {
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
  }
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));

  resize();
  if (reduce) { for (let i = 0; i < 240; i++) update(1 / 60); render(); }
  else play();
}