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

  // The same noise for a whole picture at once: fbm(xs[x], ys[y], s, oct) for every pixel. Neighbouring
  // pixels share their lattice corners, so the corners are hashed once per row of cells instead of four
  // times per pixel. The numbers are exactly those of fbm()/vnoise() above.
  function noiseField(xs, ys, s, oct, single) {
    const W = xs.length, H = ys.length;
    const out = new Float64Array(W * H);
    const cell = new Int32Array(W), fr = new Float64Array(W), su = new Float64Array(W);
    let amp = single ? 1 : 0.5, f = 1;
    for (let o = 0; o < oct; o++) {
      const so = s + o * 17;
      let lo = Infinity, hi = -Infinity;
      for (let x = 0; x < W; x++) {
        const v = xs[x] * f, c = Math.floor(v), q = v - c;
        cell[x] = c; fr[x] = q; su[x] = q * q * (3 - 2 * q);
        if (c < lo) lo = c;
        if (c > hi) hi = c;
      }
      for (let x = 0; x < W; x++) cell[x] -= lo;
      const n = hi - lo + 2;
      let top = new Float64Array(n), bot = new Float64Array(n), at = null;
      const fill = (row, yi) => { for (let i = 0; i < n; i++) row[i] = hash(lo + i, yi, so); };
      for (let y = 0, i = 0; y < H; y++) {
        const yv = ys[y] * f, yi = Math.floor(yv), yf = yv - yi, v = yf * yf * (3 - 2 * yf);
        if (yi !== at) {
          if (at != null && yi === at + 1) { const tmp = top; top = bot; bot = tmp; } else fill(top, yi);
          fill(bot, yi + 1);
          at = yi;
        }
        for (let x = 0; x < W; x++, i++) {
          const k = cell[x], u = su[x], a = top[k], b = top[k + 1], c = bot[k], d = bot[k + 1];
          out[i] += amp * (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v);
        }
      }
      f *= 2.03; amp *= 0.5;
    }
    return out;
  }
  const axis = (n, fn) => { const a = new Float64Array(n); for (let i = 0; i < n; i++) a[i] = fn(i / n); return a; };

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


  /* ---------- Raised lettering: the label is not printed over the stone, it is part of its relief.
   * Text is rasterised into a mask, the mask is rounded into a height profile and added to the stone's
   * height field before lighting, so the letters catch the same light (bright upper edges, shaded lower
   * edges, a small cast shadow), stay wet and grainy like the rest of the stone, and their worn tops are
   * slightly polished. */
  const CSSV = (name, fb) => {
    try { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fb; } catch (_) { return fb; }
  };
  function wrapLines(ctx, text, maxW) {
    const words = String(text).split(/[^\S\u00a0]+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const tryL = cur ? cur + " " + w : w;
      if (!cur || ctx.measureText(tryL).width <= maxW) cur = tryL;
      else { lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    // a single word wider than the stone (Thai, German compounds): break by characters
    const out = [];
    for (const l of lines) {
      if (ctx.measureText(l).width <= maxW * 1.04) { out.push(l); continue; }
      let c = "";
      for (const ch of (typeof Intl !== "undefined" && Intl.Segmenter ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(l), (x) => x.segment) : Array.from(l))) {
        if (c && ctx.measureText(c + ch).width > maxW) { out.push(c); c = ch; } else c += ch;
      }
      if (c) out.push(c);
    }
    return out;
  }
  function textMask(o, W, H, dpr) {
    const tx = o.text;
    if (!tx || (!tx.label && !tx.sub && !tx.icon)) return null;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const c = cv.getContext("2d");
    const serif = CSSV("--serif", "Georgia, serif"), sans = CSSV("--sans", "system-ui, sans-serif");
    const small = !!tx.small;
    const padX = W * (small && !tx.far ? 0.12 : 0.15);
    const maxW = W - padX * 2;
    let fs = (tx.fs || (small ? 11 : 17)) * (small && !tx.fs ? 1.08 : 1);
    const blocks = [];
    if (tx.far) {
      // read from an arm's length (a laptop): larger letters, as far as the longest word still fits whole
      const words = String(tx.label || "").split(/\s+/), most = fs * 1.36;
      const fits = (k) => { c.font = small ? `600 ${k * dpr}px ${sans}` : `500 ${k * dpr}px ${serif}`; return words.every((x) => c.measureText(x).width * 1.04 <= maxW); };
      let k = most;
      while (k > fs && !fits(k)) k -= 0.5;
      fs = Math.max(fs, k);
    }
    for (let attempt = 0; attempt < 6; attempt++) {
      blocks.length = 0;
      const titleFont = small ? `600 ${fs * dpr}px ${sans}` : `500 ${fs * dpr}px ${serif}`;
      const subFont = `500 ${Math.max(10, fs * 0.66) * dpr}px ${sans}`;
      if (tx.icon) blocks.push({ lines: [tx.icon], font: `${22 * dpr}px ${sans}`, lh: 24 * dpr, k: 1 });
      if (tx.label) { c.font = titleFont; blocks.push({ lines: wrapLines(c, tx.label, maxW), font: titleFont, lh: fs * 1.16 * dpr, k: 1, ls: small ? 0.04 : 0.005, size: fs }); }
      if (tx.sub) { c.font = subFont; blocks.push({ lines: wrapLines(c, tx.sub, maxW), font: subFont, lh: Math.max(10, fs * 0.66) * 1.25 * dpr, k: 0.7, gap: 3 * dpr, ls: 0.02 }); }
      const total = blocks.reduce((a, b) => a + b.lines.length * b.lh + (b.gap || 0), 0);
      if (total <= H * 0.74 || fs <= 9) { blocks.total = total; break; }
      fs *= 0.9;
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#fff";
    let y = (H - blocks.total) / 2;
    const layers = [];
    for (const b of blocks) {
      y += b.gap || 0;
      c.font = b.font;
      try { c.letterSpacing = `${(b.ls || 0) * parseFloat(b.font.split("px")[0].split(" ").pop())}px`; } catch (_) {}
      for (const l of b.lines) { c.globalAlpha = b.k; c.fillText(l, W / 2, y + b.lh / 2); y += b.lh; }
    }
    const a = c.getImageData(0, 0, W, H).data;
    const m = new Float32Array(W * H);
    for (let i = 0; i < m.length; i++) m[i] = a[i * 4 + 3] / 255;
    return { m, fs };
  }
  function boxBlur(src, W, H, r) {
    if (r < 1) return src;
    const tmp = new Float32Array(W * H), out = new Float32Array(W * H);
    const n = 2 * r + 1;
    for (let y = 0; y < H; y++) {
      let acc = 0;
      for (let x = -r; x <= r; x++) acc += src[y * W + Math.min(W - 1, Math.max(0, x))];
      for (let x = 0; x < W; x++) {
        tmp[y * W + x] = acc / n;
        acc += src[y * W + Math.min(W - 1, x + r + 1)] - src[y * W + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < W; x++) {
      let acc = 0;
      for (let y = -r; y <= r; y++) acc += tmp[Math.min(H - 1, Math.max(0, y)) * W + x];
      for (let y = 0; y < H; y++) {
        out[y * W + x] = acc / n;
        acc += tmp[Math.min(H - 1, y + r + 1) * W + x] - tmp[Math.max(0, y - r) * W + x];
      }
    }
    return out;
  }

  /**
   * @param {object} o  seed, w, h (css px), mineral, wet(0..1), flat(0..1), dpr, light ([x,y,z])
   */
  function renderStone(o) {
    const key = JSON.stringify(o);
    if (cache.has(key)) return cache.get(key);
    // stones with raised letters are carved at ≥1.5× so the letters stay crisp on desktop screens too
    const dpr = Math.max(o.text ? 1.5 : 0, Math.min(o.dpr || window.devicePixelRatio || 1, 2));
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
    const grainN = noiseField(axis(W, (u) => (u - 0.5) * 9), axis(H, (v) => (v - 0.5) * 9), s + 11, 4);
    const sandN = noiseField(axis(W, (u) => (u - 0.5) * 60), axis(H, (v) => (v - 0.5) * 60), s + 3, 1, true);
    // the outline by angle, taken from a table (a full turn in 2048 steps)
    const aN = 2048, aScale = aN / (2 * Math.PI), outline = new Float64Array(aN + 2);
    for (let i = 0; i < aN + 2; i++) {
      const a = i / aScale - Math.PI;
      outline[i] = 1 + k1 * Math.sin(a * 2 + k2) + k3 * Math.sin(a * 3 + k2 * 1.7) + 0.03 * (fbm(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + 5, s, 3) - 0.5);
    }
    const rMax = 1 + k1 + Math.abs(k3) + 0.016;   // no outline reaches further: the corners are empty
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const u = x / W - 0.5, v = y / H - 0.5;
        const eu = Math.abs(u / rx), ev = Math.abs(v / ry);
        if (eu > rMax || ev > rMax) continue;
        const r0 = Math.pow(Math.pow(eu, sq) + Math.pow(ev, sq), 1 / sq);
        if (r0 > rMax) continue;
        const a = Math.atan2(v / ry, u / rx);
        const at = (a + Math.PI) * aScale, ai = at | 0;
        const R = outline[ai] + (outline[ai + 1] - outline[ai]) * (at - ai);
        const r = r0 / R;
        const i = y * W + x;
        const edge = 1 - r;
        mask[i] = Math.max(0, Math.min(1, edge * Math.min(W, H) * 0.5 / dpr * 0.9));
        if (r < 1) {
          const dome = Math.pow(Math.max(0, 1 - r * r), 0.5 + flat * 0.9);
          const grain = (grainN[i] - 0.5) * 0.06 + (sandN[i] - 0.5) * 0.012;
          height[i] = dome + grain;
        }
      }
    }
    const sc = Math.min(W, H) * 0.012;
    // raised letters
    const tm = textMask(o, W, H, dpr);
    let relief = null, shadowAt = null, halo = null;
    if (tm) {
      // two box passes ≈ a rounded shoulder about 1.2 css px wide
      const rr = Math.max(1, Math.round(0.6 * dpr));
      relief = boxBlur(boxBlur(tm.m, W, H, rr), W, H, rr);
      // a thin dark crevice where the letters rise out of the stone (dirt and occlusion collect there)
      halo = boxBlur(relief, W, H, Math.max(1, Math.round(0.9 * dpr)));
      const edgePx = 2 * rr + 1;
      const amp = (0.62 * edgePx) / (2 * sc * 6);
      for (let i = 0; i < relief.length; i++) if (mask[i] > 0) height[i] += relief[i] * amp;
      // the letters' own shadow on the stone, cast away from the light
      const l2 = Math.hypot(L[0], L[1]) || 1;
      const off = 1.1 * dpr;
      shadowAt = (x, y) => {
        const sx = Math.round(x + (L[0] / l2) * off), sy = Math.round(y + (L[1] / l2) * off);
        if (sx < 0 || sy < 0 || sx >= W || sy >= H) return 0;
        return relief[sy * W + sx];
      };
    }
    const tone = noiseField(axis(W, (u) => u * 3.2), axis(H, (v) => v * 3.2), s + 21, 4);
    const warp = M.bands ? noiseField(axis(W, (u) => u * 2), axis(H, (v) => v * 2), s + 5, 3) : null;
    const dark = noiseField(axis(W, (u) => u * 70), axis(H, (v) => v * 70), s + 31, 1, true);
    const pale = noiseField(axis(W, (u) => u * 55 + 7), axis(H, (v) => v * 55 + 3), s + 41, 1, true);
    const veinN = M.veins ? noiseField(axis(W, (u) => u * 2.2), axis(H, (v) => v * 2.2), s + 51, 4) : null;
    const [b0, b1, b2] = M.base, [a0, a1, a2] = M.alt, [p0, p1, p2] = M.speck, [q0, q1, q2] = M.speck2;
    const lum = (b0 + b1 + b2) / 3, polish = lum < 140 ? 1.05 : lum < 170 ? 0.55 : -0.32;
    const darkWet = 1 - wet * 0.28;
    const far = o.text && o.text.far ? (polish > 0 ? Math.max(0.55, Math.min(1.8, 90 / lum)) : -0.3) : 0;   // from afar the letters part from the stone more
    for (let y = 0; y < H; y++) {
      const v = y / H;
      const up = Math.max(0, y - 1) * W, dn = Math.min(H - 1, y + 1) * W;
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const m = mask[i];
        if (m <= 0) { d[i * 4 + 3] = 0; continue; }
        const hx = (height[y * W + Math.min(W - 1, x + 1)] - height[y * W + Math.max(0, x - 1)]);
        const hy = (height[dn + x] - height[up + x]);
        let nx = -hx * sc * 6, ny = -hy * sc * 6, nz = 1;
        const nl = Math.sqrt(nx * nx + ny * ny + 1); nx /= nl; ny /= nl; nz /= nl;
        // albedo
        const t = tone[i];
        let c0 = a0 + (b0 - a0) * t, c1 = a1 + (b1 - a1) * t, c2 = a2 + (b2 - a2) * t;
        if (warp) {
          const b = 0.5 + 0.5 * Math.sin((v * 9 + warp[i] * 3) * 3.14);
          const k = 0.88 + 0.12 * b * M.bands, g = 0.06 * b;
          c0 = c0 * k + (q0 - c0) * g; c1 = c1 * k + (q1 - c1) * g; c2 = c2 * k + (q2 - c2) * g;
        }
        if (dark[i] > 1 - M.speckK) { c0 += (p0 - c0) * 0.7; c1 += (p1 - c1) * 0.7; c2 += (p2 - c2) * 0.7; }
        if (pale[i] > 1 - M.speckK * 0.7) { c0 += (q0 - c0) * 0.6; c1 += (q1 - c1) * 0.6; c2 += (q2 - c2) * 0.6; }
        if (veinN) {
          const vein = Math.max(0, 1 - Math.abs(veinN[i] - 0.5) * 40) * M.veins * 0.8;
          c0 += (q0 + 20 - c0) * vein; c1 += (q1 + 20 - c1) * vein; c2 += (q2 + 20 - c2) * vein;
        }
        // lighting
        let ltr = 0, shd = 0;
        if (relief) {
          const cast = shadowAt(x, y);
          if (relief[i] > 0.002 || cast > 0.002) {
            ltr = relief[i];
            shd = Math.max(0, cast - ltr) * 0.5 + Math.max(0, halo[i] - ltr) * 0.5 * (1 - tm.m[i]);
            // polished letter faces lose the speckle and veins of the raw stone;
            // worn letter tops: a touch lighter (dust and polish) on dark minerals, darker on pale ones
            const k = 1 - 0.6 * ltr, g = 0.6 * ltr, w = 1 + polish * ltr;
            c0 = (c0 * k + b0 * g) * w; c1 = (c1 * k + b1 * g) * w; c2 = (c2 * k + b2 * g) * w;
          }
        }
        const ndl = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]) * (1 - shd);
        const ndh = Math.max(0, nx * Hv[0] + ny * Hv[1] + nz * Hv[2]);
        const ao = (0.55 + 0.45 * Math.min(1, height[i] * 1.6)) * (1 - shd * 0.6);
        const wetL = Math.min(1, wet + ltr * 0.2);
        const h2 = ndh * ndh, h4 = h2 * h2;
        const glint = ndh > 0.7 ? Math.pow(ndh, 40 + wetL * 120) : 0;   // below that it is under a thousandth of a shade
        const spec = 255 * ((glint * (0.08 + wetL * 0.75) + h4 * h4 * 0.05 * wetL) * (1 - shd));
        const e = 1 - nz, rim = 120 * (e * e * e * 0.1);
        const lit = (0.32 + 0.78 * ndl) * ao * darkWet * (1 + far * ltr);
        // (a clamped byte array rounds and limits by itself)
        const j = i * 4;
        d[j] = c0 * lit + spec + rim;
        d[j + 1] = c1 * lit + spec + rim;
        d[j + 2] = c2 * lit + spec + rim * 1.1;
        d[j + 3] = Math.round(255 * Math.min(1, m));
      }
    }
    ctx.putImageData(img, 0, 0);
    const url = cv.toDataURL("image/png");
    cache.set(key, url);
    return url;
  }

  /* Rendering a stone takes tens of milliseconds on a phone. Screens ask for their stones at once, which
   * froze the wind transition mid-flight (letters of the old screen stuck crooked in the air). Stones
   * that are not cached yet are painted one per task, so the wind keeps moving between them. */
  const keyOf = (o) => JSON.stringify(o);
  const queue = [];
  let busy = false;
  function pump() {
    const job = queue.shift();
    if (!job) { busy = false; return; }
    busy = true;
    let url = null;
    try { url = renderStone(job.o); } catch (e) { console.warn(e); }
    for (const cb of job.cbs) try { cb(url); } catch (_) {}
    setTimeout(pump, 16);
  }
  function renderLater(o, cb) {
    const k = keyOf(o);
    if (cache.has(k)) { cb(cache.get(k)); return true; }
    const same = queue.find((j) => j.k === k);
    if (same) same.cbs.push(cb); else queue.push({ k, o, cbs: [cb] });
    if (!busy) { busy = true; setTimeout(pump, 0); }
    return false;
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
      // hx/hy: where the stone rests (moved stones stay where they were put)
      this.hx = opts.hx || 0; this.hy = opts.hy || 0;
      this.x = this.hx; this.y = this.hy; this.vx = 0; this.vy = 0;
      this.flying = false;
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
      // iPhone Safari: the finger's own tap gives a system tick (no vibration API there)
      if (window.DSMTouch && opts.tapHaptic !== false) window.DSMTouch.attachTapHaptic(el, { when: () => !this.flying });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.activate(); }
      });
      living.add(this);
      ensureLoop();
    }
    onDown(e) {
      if (e.button != null && e.button !== 0) return;
      if (this.flying) return;
      this.drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: this.x, oy: this.y, lx: e.clientX, ly: e.clientY, t: performance.now() };
      this.moved = 0;
      this.pressT = 1;
      try { this.el.setPointerCapture(e.pointerId); } catch (_) {}
      window.addEventListener("pointermove", this._move);
      window.addEventListener("pointerup", this._up);
      window.addEventListener("pointercancel", this._up);
      // the finger meets the stone: a soft contact; moving it starts a grain stroke (js/touch.js)
      const T = window.DSMTouch;
      if (T) { T.buzz("soft"); this.stroke = T.stroke(this.opts.surface || "stone", { level: 0.8 }); this.stroke.move(e.clientX, e.clientY); }
    }
    onMove(e) {
      if (!this.drag || e.pointerId !== this.drag.id) return;
      const dx = e.clientX - this.drag.sx, dy = e.clientY - this.drag.sy;
      this.moved = Math.max(this.moved, Math.hypot(dx, dy));
      const now = performance.now();
      const dtm = Math.max(1, now - this.drag.t);
      // release speed over the last ~80 ms of the gesture (a flick, not one jittery sample)
      const hist = this.drag.hist || (this.drag.hist = []);
      hist.push([now, e.clientX, e.clientY]);
      while (hist.length > 2 && now - hist[0][0] > 80) hist.shift();
      const h0 = hist[0], span = Math.max(8, now - h0[0]);
      this.vx = hist.length > 1 ? ((e.clientX - h0[1]) / span) * 1000 : ((e.clientX - this.drag.lx) / dtm) * 1000;
      this.vy = hist.length > 1 ? ((e.clientY - h0[2]) / span) * 1000 : ((e.clientY - this.drag.ly) / dtm) * 1000;
      if (this.stroke) this.stroke.move(e.clientX, e.clientY, now);
      this.drag.px = e.clientX; this.drag.py = e.clientY;
      this.drag.lx = e.clientX; this.drag.ly = e.clientY; this.drag.t = now;
      // heavy feel: resistance grows with distance (stones that can be put anywhere follow the finger)
      const k = this.opts.free ? 1 : 1 / (1 + Math.hypot(dx, dy) / 260);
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
      const stale = performance.now() - this.drag.t > 140;   // finger rested before lifting: not a flick
      // carried to the very edge of the screen and let go there also means "away"
      const px = this.drag.px, py = this.drag.py, m = 26;
      const atEdge = px != null && (px < m || py < m || px > window.innerWidth - m || py > window.innerHeight - m);
      this.drag = null;
      this.pressT = 0;
      if (this.stroke) { this.stroke.end(); this.stroke = null; }
      if (tap) { this.activate(); return; }
      let sp = stale ? 0 : Math.hypot(this.vx, this.vy);
      if (atEdge && sp < 1100) {
        const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
        const dx = px - cx, dy = py - cy, dl = Math.hypot(dx, dy) || 1;
        this.vx = (dx / dl) * 1400; this.vy = (dy / dl) * 1400; sp = 1400;
      }
      if (sp > 1100 && this.opts.onThrow && this.opts.onThrow(this, this.vx, this.vy)) {
        // thrown: no spring any more, it skims away and is gone
        this.flying = true;
        this.flyT = 0;
        this.vr += (this.vx > 0 ? 1 : -1) * Math.min(6, sp / 500);
        if (window.DSMTouch) window.DSMTouch.buzz("light");
        return;
      }
      if (this.opts.free) {
        this.hx = this.x; this.hy = this.y;
        if (this.opts.clamp) { const c = this.opts.clamp(this.hx, this.hy); this.hx = c[0]; this.hy = c[1]; }
        this.vx *= 0.15; this.vy *= 0.15;
        if (this.opts.onPlace) this.opts.onPlace(this);
        // set down where it was carried: a heavy, damp knock
        if (window.DSMTouch && this.moved > 24) window.DSMTouch.tap("stone", { mass: 0.85, level: 0.55, wet: 0.6, haptic: "medium" });
      }
      if (this.opts.onDrop) this.opts.onDrop(this);
    }
    activate() {
      this.press = 1.2;
      if (this.opts.onTap) this.opts.onTap(this);
    }
    sinkAway(delay = 0) {
      setTimeout(() => { this.sinkT = 1; }, delay);
    }
    step(dt, t) {
      if (this.enter < 1) this.enter = Math.min(1, this.enter + dt * 1.1);
      const en = Math.max(0, this.enter);
      const enE = 1 - Math.pow(1 - en, 3);
      if (this.flying) {
        // skimming away over the water: water drag slows it, it tilts and sinks a little
        this.flyT += dt;
        const drag = Math.exp(-dt * 0.9);
        this.vx *= drag; this.vy *= drag;
        this.x += this.vx * dt; this.y += this.vy * dt;
        const r = this.el.getBoundingClientRect();
        const out = r.right < -20 || r.left > window.innerWidth + 20 || r.bottom < -20 || r.top > window.innerHeight + 20;
        if ((out || this.flyT > 1.6) && !this.gone) {
          this.gone = true;
          this.sinkT = 1;
          if (this.opts.onGone) this.opts.onGone(this);
        }
      } else if (!this.drag) {
        // spring back home with heavy damping (stone in water)
        const k = 18, c = 7.5;
        this.vx += (-k * (this.x - this.hx) - c * this.vx) * dt;
        this.vy += (-k * (this.y - this.hy) - c * this.vy) * dt;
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
      this.el.style.setProperty("--lift", Math.min(1, Math.hypot(this.x - this.hx, this.y - this.hy) / 120).toFixed(3));
    }
    destroy() {
      living.delete(this);
      if (this.stroke) { this.stroke.end(); this.stroke = null; }
      this.el.removeEventListener("pointerdown", this._down);
    }
  }

  function clearAll(root) {
    for (const s of Array.from(living)) if (!root || root.contains(s.el) || !document.body.contains(s.el)) s.destroy();
  }

  window.DSMStones = { renderStone, renderLater, LivingStone, clearAll, MINERALS };
})();
