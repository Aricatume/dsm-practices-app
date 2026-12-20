/* DSM · Procedural river stones. Every stone is rendered pixel-by-pixel: an irregular silhouette,
 * a height field with grain, per-pixel normals, wet specular sheen, ambient occlusion and mineral albedo
 * (granite, basalt, sandstone, quartz, jade, slate). The result is a canvas used as a living, draggable "button". */
(function () {
  "use strict";
  const cache = new Map();

  function hash(x, y, s) {
    let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, s, oct = 4) {
    let a = 0.5, f = 1, t = 0;
    for (let i = 0; i < oct; i++) { t += a * vnoise(x * f, y * f, s + i * 17); f *= 2.03; a *= 0.5; }
    return t;
  }

  const MINERALS = {
    granite:   { base: [150, 146, 140], alt: [96, 92, 90], speck: [40, 38, 38], speck2: [222, 214, 204], speckK: 0.12, veins: 0 },
    basalt:    { base: [62, 66, 70], alt: [44, 47, 52], speck: [26, 28, 30], speck2: [110, 114, 118], speckK: 0.05, veins: 0.0 },
    sandstone: { base: [196, 164, 122], alt: [168, 128, 90], speck: [130, 96, 66], speck2: [226, 204, 170], speckK: 0.08, veins: 0, bands: 1 },
    quartz:    { base: [226, 222, 214], alt: [200, 196, 190], speck: [180, 170, 160], speck2: [255, 252, 246], speckK: 0.04, veins: 0.7 },
    jade:      { base: [92, 132, 108], alt: [56, 92, 74], speck: [40, 66, 52], speck2: [160, 196, 168], speckK: 0.04, veins: 0.35 },
    slate:     { base: [84, 92, 104], alt: [66, 72, 84], speck: [50, 54, 62], speck2: [130, 138, 150], speckK: 0.03, veins: 0, bands: 0.6 },
    river:     { base: [128, 120, 110], alt: [92, 86, 80], speck: [60, 56, 52], speck2: [190, 182, 170], speckK: 0.07, veins: 0.25 },
    amber:     { base: [190, 136, 70], alt: [150, 96, 46], speck: [110, 70, 30], speck2: [236, 196, 130], speckK: 0.03, veins: 0.3 },
  };

  /**
   * @param {object} o  seed, w, h (css px), mineral, wet(0..1), flat(0..1), dpr, light ([x,y,z])
   */
  function renderStone(o) {
    const key = JSON.stringify(o);
    if (cache.has(key)) return cache.get(key);
    const dpr = Math.min(o.dpr || window.devicePixelRatio || 1, 2);
    const W = Math.round(o.w * dpr), H = Math.round(o.h * dpr);
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    const img = ctx.createImageData(W, H);
    const d = img.data;
    const M = MINERALS[o.mineral] || MINERALS.river;
    const s = o.seed | 0;
    const wet = o.wet == null ? 0.35 : o.wet;
    const flat = o.flat == null ? 0.35 : o.flat;
    let L = o.light || [-0.45, -0.6, 0.66];
    const ll = Math.hypot(L[0], L[1], L[2]); L = [L[0] / ll, L[1] / ll, L[2] / ll];
    const Hh = [L[0], L[1], L[2] + 1]; const hl = Math.hypot(...Hh); const Hv = [Hh[0] / hl, Hh[1] / hl, Hh[2] / hl];
    const pad = o.pad == null ? 0.06 : o.pad;
    const rx = 0.5 - pad, ry = 0.5 - pad;
    // silhouette perturbation
    const k1 = (o.sq ? 0.025 : 0.07) + hash(1, 2, s) * (o.sq ? 0.02 : 0.06), k2 = hash(3, 4, s) * 6.28, k3 = 0.04 * hash(5, 6, s);
    const sq = o.sq || 2.2 + hash(7, 8, s) * 1.2; // superellipse exponent
    const height = new Float32Array(W * H);
    const mask = new Float32Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const u = x / W - 0.5, v = y / H - 0.5;
        const a = Math.atan2(v / ry, u / rx);
        const R = 1 + k1 * Math.sin(a * 2 + k2) + k3 * Math.sin(a * 3 + k2 * 1.7) + 0.03 * (fbm(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + 5, s, 3) - 0.5);
        const r = Math.pow(Math.pow(Math.abs(u / rx), sq) + Math.pow(Math.abs(v / ry), sq), 1 / sq) / R;
        const i = y * W + x;
        const edge = 1 - r;
        mask[i] = Math.max(0, Math.min(1, edge * Math.min(W, H) * 0.5 / dpr * 0.9));
        if (r < 1) {
          const dome = Math.pow(Math.max(0, 1 - r * r), 0.5 + flat * 0.9);
          const grain = (fbm(u * 9, v * 9, s + 11, 4) - 0.5) * 0.06 + (vnoise(u * 60, v * 60, s + 3) - 0.5) * 0.012;
          height[i] = dome + grain;
        }
      }
    }
    const sc = Math.min(W, H) * 0.012;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const m = mask[i];
        if (m <= 0) { d[i * 4 + 3] = 0; continue; }
        const hx = (height[y * W + Math.min(W - 1, x + 1)] - height[y * W + Math.max(0, x - 1)]);
        const hy = (height[Math.min(H - 1, y + 1) * W + x] - height[Math.max(0, y - 1) * W + x]);
        let nx = -hx * sc * 6, ny = -hy * sc * 6, nz = 1;
        const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
        const u = x / W, v = y / H;
        // albedo
        let t = fbm(u * 3.2, v * 3.2, s + 21, 4);
        let col = [0, 1, 2].map((c) => M.alt[c] + (M.base[c] - M.alt[c]) * t);
        if (M.bands) {
          const b = 0.5 + 0.5 * Math.sin((v * 9 + fbm(u * 2, v * 2, s + 5, 3) * 3) * 3.14);
          col = col.map((c, ci) => c * (0.88 + 0.12 * b * M.bands) + (M.speck2[ci] - c) * 0.06 * b);
        }
        const sp = vnoise(u * 70, v * 70, s + 31);
        if (sp > 1 - M.speckK) col = col.map((c, ci) => c + (M.speck[ci] - c) * 0.7);
        const sp2 = vnoise(u * 55 + 7, v * 55 + 3, s + 41);
        if (sp2 > 1 - M.speckK * 0.7) col = col.map((c, ci) => c + (M.speck2[ci] - c) * 0.6);
        if (M.veins) {
          const vv = Math.abs(fbm(u * 2.2, v * 2.2, s + 51, 4) - 0.5);
          const vein = Math.max(0, 1 - vv * 40) * M.veins;
          col = col.map((c, ci) => c + (M.speck2[ci] + 20 - c) * vein * 0.8);
        }
        // lighting
        const ndl = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
        const ndh = Math.max(0, nx * Hv[0] + ny * Hv[1] + nz * Hv[2]);
        const h0 = height[i];
        const ao = 0.55 + 0.45 * Math.min(1, h0 * 1.6);
        const diff = 0.32 + 0.78 * ndl;
        const darkWet = 1 - wet * 0.28;
        const spec = Math.pow(ndh, 40 + wet * 120) * (0.08 + wet * 0.75) + Math.pow(ndh, 8) * 0.05 * wet;
        const rim = Math.pow(1 - nz, 3) * 0.1;
        for (let c = 0; c < 3; c++) {
          let val = col[c] * diff * ao * darkWet + 255 * spec + 120 * rim * (c === 2 ? 1.1 : 1);
          d[i * 4 + c] = Math.max(0, Math.min(255, val));
        }
        d[i * 4 + 3] = Math.round(255 * Math.min(1, m));
      }
    }
    ctx.putImageData(img, 0, 0);
    const url = cv.toDataURL("image/png");
    cache.set(key, url);
    return url;
  }

  /* ---------- Living stone element with physics: drag, springs, gentle bob, sinks on press ---------- */
  const living = new Set();
  let raf = 0;
  let lastT = 0;
  function tick(now) {
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000);
    lastT = now;
    for (const s of living) s.step(dt, now / 1000);
    raf = living.size ? requestAnimationFrame(tick) : 0;
  }
  function ensureLoop() { if (!raf) { lastT = 0; raf = requestAnimationFrame(tick); } }

  class LivingStone {
    constructor(el, opts = {}) {
      this.el = el;
      this.opts = opts;
      this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;
      this.rot = 0; this.vr = 0;
      this.press = 0; this.pressT = 0;
      this.phase = Math.random() * 6.28;
      this.drag = null;
      this.moved = 0;
      this.enter = opts.enterDelay != null ? -opts.enterDelay : 0;
      this.sink = 0; this.sinkT = 0;
      this.bob = opts.bob == null ? 1 : opts.bob;
      el.classList.add("stone-live");
      el.style.touchAction = "none";
      this._down = this.onDown.bind(this);
      this._move = this.onMove.bind(this);
      this._up = this.onUp.bind(this);
      el.addEventListener("pointerdown", this._down);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.activate(); }
      });
      living.add(this);
      ensureLoop();
    }
    onDown(e) {
      if (e.button != null && e.button !== 0) return;
      this.drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: this.x, oy: this.y, lx: e.clientX, ly: e.clientY, t: performance.now() };
      this.moved = 0;
      this.pressT = 1;
      try { this.el.setPointerCapture(e.pointerId); } catch (_) {}
      window.addEventListener("pointermove", this._move);
      window.addEventListener("pointerup", this._up);
      window.addEventListener("pointercancel", this._up);
      if (navigator.vibrate) try { navigator.vibrate(4); } catch (_) {}
    }
    onMove(e) {
      if (!this.drag || e.pointerId !== this.drag.id) return;
      const dx = e.clientX - this.drag.sx, dy = e.clientY - this.drag.sy;
      this.moved = Math.max(this.moved, Math.hypot(dx, dy));
      const now = performance.now();
      const dtm = Math.max(1, now - this.drag.t);
      this.vx = ((e.clientX - this.drag.lx) / dtm) * 1000;
      this.vy = ((e.clientY - this.drag.ly) / dtm) * 1000;
      this.drag.lx = e.clientX; this.drag.ly = e.clientY; this.drag.t = now;
      // heavy feel: resistance grows with distance
      const k = 1 / (1 + Math.hypot(dx, dy) / 260);
      this.x = this.drag.ox + dx * k;
      this.y = this.drag.oy + dy * k;
      this.vr += (this.vx * 0.0004);
      if (this.moved > 8) this.pressT = 0.4;
    }
    onUp(e) {
      if (!this.drag || (e.pointerId != null && e.pointerId !== this.drag.id)) return;
      window.removeEventListener("pointermove", this._move);
      window.removeEventListener("pointerup", this._up);
      window.removeEventListener("pointercancel", this._up);
      const tap = this.moved < 10 && e.type === "pointerup";
      this.drag = null;
      this.pressT = 0;
      if (tap) this.activate();
      else if (this.opts.onDrop) this.opts.onDrop(this);
    }
    activate() {
      this.press = 1.2;
      if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) {}
      if (this.opts.onTap) this.opts.onTap(this);
    }
    sinkAway(delay = 0) {
      setTimeout(() => { this.sinkT = 1; }, delay);
    }
    step(dt, t) {
      if (this.enter < 1) this.enter = Math.min(1, this.enter + dt * 1.1);
      const en = Math.max(0, this.enter);
      const enE = 1 - Math.pow(1 - en, 3);
      if (!this.drag) {
        // spring back home with heavy damping (stone in water)
        const k = 18, c = 7.5;
        this.vx += (-k * this.x - c * this.vx) * dt;
        this.vy += (-k * this.y - c * this.vy) * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
      }
      this.vr += (-8 * this.rot - 4 * this.vr) * dt;
      this.rot += this.vr * dt;
      this.press += (this.pressT - this.press) * (1 - Math.exp(-dt * 14));
      this.sink += (this.sinkT - this.sink) * (1 - Math.exp(-dt * 3.2));
      const bobY = Math.sin(t * 0.8 + this.phase) * 1.6 * this.bob;
      const bobR = Math.sin(t * 0.6 + this.phase * 2) * 0.6 * this.bob;
      const sc = (1 - this.press * 0.045) * (0.85 + 0.15 * enE) * (1 - this.sink * 0.25);
      const y = this.y + bobY + (1 - enE) * 40 + this.press * 3 + this.sink * 60;
      this.el.style.transform = `translate3d(${this.x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(this.rot * 57.3 + bobR).toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      this.el.style.opacity = String(Math.min(1, enE * 1.4) * (1 - this.sink));
      this.el.style.setProperty("--press", this.press.toFixed(3));
      this.el.style.setProperty("--lift", Math.min(1, Math.hypot(this.x, this.y) / 120).toFixed(3));
    }
    destroy() {
      living.delete(this);
      this.el.removeEventListener("pointerdown", this._down);
    }
  }

  function clearAll(root) {
    for (const s of Array.from(living)) if (!root || root.contains(s.el) || !document.body.contains(s.el)) s.destroy();
  }

  window.DSMStones = { renderStone, LivingStone, clearAll, MINERALS };
})();
