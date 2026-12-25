// Topographic contour lines: noise field + marching squares on a transparent canvas.
// Cursor raises a "hill" so the lines open into rings around it. No library.
(function boot() {
  const canvas = document.getElementById("topoFx");
  if (!canvas) return;

  // kill switch: ?topo=0 (off) / ?topo=1 (on)
  const q = new URLSearchParams(location.search);
  if (q.get("topo") === "0") localStorage.setItem("topo", "off");
  if (q.get("topo") === "1") localStorage.removeItem("topo");
  if (localStorage.getItem("topo") === "off") { canvas.remove(); return; }

  start(canvas);
})();

function start(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;

  const RGB = canvas.dataset.color || "94,234,212";
  const CELL = Number(canvas.dataset.cell) || (coarse ? 24 : 16); // px per grid cell
  const FPS = coarse ? 24 : 30;
  const L0 = 0.08;          // first contour level
  const STEP = 0.045;       // gap between levels
  const MAJOR_EVERY = 4;    // every 4th line is thicker
  const SCALE = 0.0026;     // noise zoom (smaller = bigger hills)
  const HILL = 0.5;         // cursor hill height
  const RADIUS = 190;       // cursor hill radius (px)

  // ---- value noise (seeded, so the map is the same every load) ----
  const perm = new Uint8Array(256);
  for (let i = 0; i < 256; i++) perm[i] = i;
  let seed = 1337;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 255; i > 0; i--) {
    const j = (rnd() * (i + 1)) | 0;
    const tmp = perm[i]; perm[i] = perm[j]; perm[j] = tmp;
  }
  const P = new Uint8Array(512);
  for (let i = 0; i < 512; i++) P[i] = perm[i & 255];

  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const X = xi & 255, Y = yi & 255;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = P[P[X] + Y], b = P[P[X + 1] + Y];
    const c = P[P[X] + Y + 1], d = P[P[X + 1] + Y + 1];
    const top = a + (b - a) * u;
    const bot = c + (d - c) * u;
    return (top + (bot - top) * v) / 255;
  }
  const fbm = (x, y) =>
    noise(x, y) * 0.55 + noise(x * 2.1 + 5.2, y * 2.1 + 1.3) * 0.3 + noise(x * 4.3 + 9.0, y * 4.3 + 3.0) * 0.15;

  // ---- state ----
  let w = 0, h = 0, cols = 0, rows = 0, f = new Float32Array(0);
  let raf = 0, last = 0, idleTimer = 0;
  const t0 = performance.now();
  const m = { x: -9999, y: -9999, tx: -9999, ty: -9999, s: 0, ts: 0 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / CELL) + 2;
    rows = Math.ceil(h / CELL) + 2;
    f = new Float32Array(cols * rows);
    frame((performance.now() - t0) / 1000);
  }

  function frame(t) {
    // glide towards the real pointer
    m.x += (m.tx - m.x) * 0.14;
    m.y += (m.ty - m.y) * 0.14;
    m.s += (m.ts - m.s) * 0.06;

    const ox = 40 + t * 0.04, oy = 20 - t * 0.03;
    const R2 = RADIUS * RADIUS, far = R2 * 9;
    const hill = m.s > 0.003;

    // 1) height field
    for (let j = 0; j < rows; j++) {
      const y = j * CELL;
      for (let i = 0; i < cols; i++) {
        const x = i * CELL;
        let v = fbm(x * SCALE + ox, y * SCALE + oy);
        if (hill) {
          const dx = x - m.x, dy = y - m.y, d2 = dx * dx + dy * dy;
          if (d2 < far) v += HILL * m.s * Math.exp(-d2 / R2);
        }
        f[j * cols + i] = v;
      }
    }

    // 2) marching squares: only levels that actually cross this cell
    const minor = new Path2D(), major = new Path2D();
    for (let j = 0; j < rows - 1; j++) {
      const y0 = j * CELL;
      for (let i = 0; i < cols - 1; i++) {
        const x0 = i * CELL;
        const k = j * cols + i;
        const a = f[k], b = f[k + 1], c = f[k + cols + 1], d = f[k + cols];
        const mn = Math.min(a, b, c, d), mx = Math.max(a, b, c, d);
        const k0 = Math.max(0, Math.ceil((mn - L0) / STEP));
        const k1 = Math.floor((mx - L0) / STEP);
        for (let n = k0; n <= k1; n++) {
          const l = L0 + n * STEP;
          const code = (a > l ? 8 : 0) | (b > l ? 4 : 0) | (c > l ? 2 : 0) | (d > l ? 1 : 0);
          if (code === 0 || code === 15) continue;

          const tx = x0 + (CELL * (l - a)) / (b - a), ty = y0;
          const rx = x0 + CELL, ry = y0 + (CELL * (l - b)) / (c - b);
          const bx = x0 + (CELL * (l - d)) / (c - d), by = y0 + CELL;
          const lx = x0, ly = y0 + (CELL * (l - a)) / (d - a);
          const p = n % MAJOR_EVERY === 0 ? major : minor;

          switch (code) {
            case 1: case 14: p.moveTo(lx, ly); p.lineTo(bx, by); break;
            case 2: case 13: p.moveTo(bx, by); p.lineTo(rx, ry); break;
            case 3: case 12: p.moveTo(lx, ly); p.lineTo(rx, ry); break;
            case 4: case 11: p.moveTo(tx, ty); p.lineTo(rx, ry); break;
            case 6: case 9:  p.moveTo(tx, ty); p.lineTo(bx, by); break;
            case 7: case 8:  p.moveTo(tx, ty); p.lineTo(lx, ly); break;
            case 5:  p.moveTo(tx, ty); p.lineTo(lx, ly); p.moveTo(bx, by); p.lineTo(rx, ry); break;
            case 10: p.moveTo(tx, ty); p.lineTo(rx, ry); p.moveTo(lx, ly); p.lineTo(bx, by); break;
          }
        }
      }
    }

    // 3) draw (2 strokes total)
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = 1;
    ctx.strokeStyle = `rgba(${RGB},0.15)`;
    ctx.stroke(minor);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = `rgba(${RGB},0.34)`;
    ctx.stroke(major);
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - last < 1000 / FPS) return;
    last = now;
    frame((now - t0) / 1000);
  }
  const play = () => { if (!reduce && !raf) raf = requestAnimationFrame(loop); };
  const pause = () => { cancelAnimationFrame(raf); raf = 0; };

  function move(e) {
    if (m.s < 0.02) { m.x = e.clientX; m.y = e.clientY; }
    m.tx = e.clientX; m.ty = e.clientY; m.ts = 1;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { m.ts = 0; }, 3000);
  }
  const leave = () => { m.ts = 0; };

  if (!reduce) {
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    document.addEventListener("mouseleave", leave);
    window.addEventListener("blur", leave);
  }
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));

  resize();
  play();
}