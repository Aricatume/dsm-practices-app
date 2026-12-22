/* DSM · Living flora layer: reeds & grass swaying in the wind, water lilies floating on the water,
 * petals carried by the air, fireflies at night. Canvas 2D on top of the WebGL world, under the UI. */
(function () {
  "use strict";
  const TAU = Math.PI * 2;
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }
  const mixC = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  class Flora {
    constructor(canvas, world) {
      this.c = canvas;
      this.ctx = canvas.getContext("2d");
      this.world = world;
      this.visible = 1;
      this.visibleT = 1;
      this.lilyK = 1;
      this.lilyKT = 1;
      this.reedK = 1;
      this.reedKT = 1;
      this.particles = [];
      this.fireflies = [];
      this.gust = 0;
      this.place = "shore";
      this.embers = [];
      this.resize();
      window.addEventListener("resize", () => this.resize());
      this.build();
      world.onFrame((dt, t) => this.frame(dt, t));
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      this.dpr = dpr;
      this.W = window.innerWidth;
      this.H = window.innerHeight;
      this.c.width = Math.round(this.W * dpr);
      this.c.height = Math.round(this.H * dpr);
      this.build();
    }
    // the place decides what grows at your feet: reeds on the shore, grass and ferns by the forest
    // fire, a few tufts in the yard, nothing on a roof
    setPlace(kind) {
      if (kind === this.place) return;
      this.place = kind;
      this.build();
    }
    build() {
      const r = rng(7);
      this.reeds = [];
      const pl = this.place || "shore";
      // an open shore, not a hide in the reeds: a few low blades at the very edges
      const clusters = pl === "roof" ? [] : pl === "yard" ? [
        { x: -0.02, side: 1, n: 4 },
        { x: 1.02, side: -1, n: 3 },
      ] : [
        { x: -0.02, side: 1, n: 6 },
        { x: 1.02, side: -1, n: 5 },
      ];
      for (const cl of clusters) {
        for (let i = 0; i < cl.n; i++) {
          const depth = r();
          this.reeds.push({
            x: cl.x * this.W + cl.side * (r() * 0.13 * this.W) * (0.4 + depth),
            h: this.H * (0.05 + r() * 0.08) * (0.6 + depth * 0.5),
            w: 2.5 + r() * 4.5 * (0.5 + depth),
            lean: cl.side * (0.05 + r() * 0.25),
            phase: r() * TAU,
            stiff: 0.6 + r() * 0.8,
            cattail: pl === "shore" && r() < 0.18,
            grass: pl !== "shore" || r() < 0.35,
            depth,
            hue: r(),
          });
        }
      }
      this.reeds.sort((a, b) => a.depth - b.depth);
      // lilies on the water (world coords)
      const lr = rng(42);
      this.lilies = [];
      const base = [[0.25, 11.5], [-1.1, 15], [1.5, 8.2], [-1.9, 6.2], [2.6, 17], [-0.6, 21]];
      // the pond surrounds you: when you turn with the phone, other lily groups drift into view
      const spots = base.slice();
      [[2.1, [[0.4, 9], [-1.2, 13.5], [1.7, 18]]], [3.4, [[-0.3, 10.5], [1.4, 7.4], [-2.2, 16]]], [4.6, [[0.9, 12], [-1.6, 8.6]]]]
        .forEach(([a, pts]) => pts.forEach(([x, z]) => spots.push([x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)])));
      const edge = this.world.waterEdge ? this.world.waterEdge() - 4 : 1e5;
      const keep = pl === "roof" ? 0 : pl === "yard" ? 3 : pl === "forest" ? 8 : 99;
      let kept = 0;
      for (const [x, z] of spots) {
        if (Math.hypot(x, z) > edge || kept >= keep) continue;
        kept += 1;
        this.lilies.push({
          x, z, r: 0.22 + lr() * 0.16, rot: lr() * TAU, notch: lr() * TAU,
          flower: lr() < 0.75, petals: 8 + Math.floor(lr() * 5), tone: lr(), phase: lr() * TAU,
          pads: 1 + Math.floor(lr() * 3),
        });
      }
    }

    setMode(m) {
      // "full" (home), "soft" (lists), "practice" (only water life), "none"
      this.mode = m;
      this.visibleT = m === "none" ? 0 : 1;
      this.reedKT = m === "full" ? 1 : m === "soft" ? 0.55 : m === "practice" ? 0.35 : 0;
      this.lilyKT = m === "none" ? 0 : 1;
    }

    frame(dt, t) {
      const ctx = this.ctx;
      const k = 1 - Math.exp(-dt * 1.5);
      this.visible += (this.visibleT - this.visible) * k;
      this.reedK += (this.reedKT - this.reedK) * k;
      const L = this.world.params.floraLilies; // a rite can clear the water of them
      this.lilyK += (this.lilyKT * (L == null ? 1 : L) - this.lilyK) * k;
      // nothing grows in open space: an empty full-screen layer still costs the phone, so it is taken away
      const off = this.visible < 0.01;
      if (off !== this.off) { this.off = off; this.c.style.display = off ? "none" : ""; }
      if (off) return;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.W, this.H);
      const P = this.world.params;
      const day = this.world.daylight();
      const wind = P.wind + (P.rain || 0) * 0.4;
      this.gust += dt * (0.5 + wind);
      const dim = 1 - (P.dim || 0);
      ctx.globalAlpha = this.visible * dim;
      if (this.lilyK > 0.01 && this.world.ok) this.drawLilies(ctx, t, day);
      this.drawParticles(ctx, dt, t, day, wind);
      if (this.reedK > 0.01) this.drawReeds(ctx, t, day, wind, P.snow || 0);
      this.drawFireflies(ctx, dt, t, day);
      if (this.place === "forest") this.drawFire(ctx, dt, t, day, wind);
      ctx.globalAlpha = 1;
    }

    drawReeds(ctx, t, day, wind, snow) {
      const dark = [18, 26, 22], lit = [86, 112, 70], dusk = [70, 60, 48];
      const base = mixC(dark, lit, day);
      const shown = this.reedK;
      for (const rd of this.reeds) {
        const sway = Math.sin(t * (0.7 + wind * 0.8) / rd.stiff + rd.phase) * (0.05 + wind * 0.14) +
          Math.sin(t * 2.3 + rd.phase * 2) * 0.012 * (1 + wind) +
          Math.sin(this.gust * 0.35 + rd.x * 0.01) * wind * 0.08;
        const h = rd.h * shown;
        const bx = rd.x, by = this.H + 6;
        const tipX = bx + (rd.lean + sway) * h;
        const tipY = by - h;
        const cx = bx + (rd.lean * 0.3 + sway * 0.35) * h;
        const cy = by - h * 0.55;
        const col = mixC(mixC(base, dusk, 0.25 * rd.hue), [10, 14, 12], (1 - rd.depth) * 0.35);
        const grad = ctx.createLinearGradient(bx, by, tipX, tipY);
        grad.addColorStop(0, rgba(mixC(col, [5, 8, 6], 0.4), 0.96));
        grad.addColorStop(0.7, rgba(col, 0.92));
        grad.addColorStop(1, rgba(mixC(col, snow > 0.3 ? [235, 240, 245] : [150, 160, 110], snow > 0.3 ? snow * 0.8 : 0.25 * day), 0.85));
        ctx.fillStyle = grad;
        ctx.beginPath();
        const w = rd.grass ? rd.w * 0.7 : rd.w;
        ctx.moveTo(bx - w, by);
        ctx.quadraticCurveTo(cx - w * 0.6, cy, tipX, tipY);
        ctx.quadraticCurveTo(cx + w * 0.6, cy, bx + w, by);
        ctx.closePath();
        ctx.fill();
        if (rd.cattail && !rd.grass) {
          // cattail head slightly below the tip
          const u = 0.86;
          const hx = (1 - u) * (1 - u) * bx + 2 * (1 - u) * u * cx + u * u * tipX;
          const hy = (1 - u) * (1 - u) * by + 2 * (1 - u) * u * cy + u * u * tipY;
          const ang = Math.atan2(tipY - cy, tipX - cx) + Math.PI / 2;
          ctx.save();
          ctx.translate(hx, hy);
          ctx.rotate(ang);
          const hc = mixC([30, 20, 14], [112, 74, 44], day);
          const g2 = ctx.createLinearGradient(-w * 1.5, 0, w * 1.5, 0);
          g2.addColorStop(0, rgba(mixC(hc, [0, 0, 0], 0.4), 0.95));
          g2.addColorStop(0.45, rgba(mixC(hc, [255, 220, 180], 0.15 * day), 0.95));
          g2.addColorStop(1, rgba(mixC(hc, [0, 0, 0], 0.5), 0.95));
          ctx.fillStyle = g2;
          ctx.beginPath();
          ctx.ellipse(0, 0, w * 1.45, h * 0.075, 0, 0, TAU);
          ctx.fill();
          if (snow > 0.3) {
            ctx.fillStyle = `rgba(245,248,252,${snow * 0.8})`;
            ctx.beginPath();
            ctx.ellipse(0, -h * 0.05, w * 1.3, h * 0.03, 0, 0, TAU);
            ctx.fill();
          }
          ctx.restore();
        }
      }
    }

    drawLilies(ctx, t, day) {
      const W = this.world;
      const list = this.lilies
        .map((l) => ({ l, s: W.worldToScreen(l.x + Math.sin(t * 0.21 + l.phase) * 0.05, 0, l.z + Math.cos(t * 0.17 + l.phase) * 0.05) }))
        .filter((o) => o.s)
        .sort((a, b) => (W.worldToCam(a.l.x, a.l.z)[1] < W.worldToCam(b.l.x, b.l.z)[1] ? 1 : -1));
      // in mist the pads sink into the haze with distance, like everything else on the water
      const mist = W.params.mist || 0;
      const fogD = mist > 0.3 ? Math.min(1, (mist - 0.3) / 0.65) : 0;
      const a0Alpha = ctx.globalAlpha;
      for (const { l, s } of list) {
        if (fogD > 0) ctx.globalAlpha = a0Alpha * (1 - fogD * Math.min(0.92, 0.3 + W.worldToCam(l.x, l.z)[1] / 14));
        const near = W.worldToScreen(l.x + l.r, 0, l.z);
        if (!near) continue;
        const rx = Math.abs(near[0] - s[0]) * this.lilyK;
        const camH = W.params.camH;
        const ry = rx * Math.min(0.55, (camH / Math.hypot(W.worldToCam(l.x, l.z)[1], camH)) * 1.25);
        if (rx < 1.2) continue;
        const bob = Math.sin(t * 0.9 + l.phase) * rx * 0.02;
        const [x, y] = [s[0], s[1] + bob];
        const padCol = mixC([10, 26, 18], [58, 104, 58], day);
        for (let p = 0; p < l.pads; p++) {
          const ox = p === 0 ? 0 : (p === 1 ? rx * 1.15 : -rx * 0.95);
          const oy = p === 0 ? 0 : ry * (p === 1 ? 0.4 : 0.55);
          const sc = p === 0 ? 1 : 0.62;
          // soft shadow / wet edge
          ctx.fillStyle = `rgba(0,10,12,${0.18 * day + 0.1})`;
          ctx.beginPath();
          ctx.ellipse(x + ox, y + oy + ry * 0.08, rx * sc * 1.04, ry * sc * 1.04, 0, 0, TAU);
          ctx.fill();
          const g = ctx.createRadialGradient(x + ox - rx * 0.2, y + oy - ry * 0.3, rx * 0.1, x + ox, y + oy, rx * sc);
          g.addColorStop(0, rgba(mixC(padCol, [160, 200, 120], 0.35 * day), 1));
          g.addColorStop(1, rgba(mixC(padCol, [0, 0, 0], 0.25), 1));
          ctx.fillStyle = g;
          ctx.beginPath();
          const a0 = l.notch + p, gap = 0.22;
          ctx.moveTo(x + ox, y + oy);
          ctx.ellipse(x + ox, y + oy, rx * sc, ry * sc, 0, a0 + gap, a0 + TAU - gap);
          ctx.closePath();
          ctx.fill();
          // veins
          ctx.strokeStyle = `rgba(200,230,170,${0.12 * day})`;
          ctx.lineWidth = Math.max(0.5, rx * 0.012);
          ctx.beginPath();
          for (let v = 0; v < 9; v++) {
            const a = a0 + gap + (v / 8) * (TAU - gap * 2);
            ctx.moveTo(x + ox, y + oy);
            ctx.lineTo(x + ox + Math.cos(a) * rx * sc * 0.92, y + oy + Math.sin(a) * ry * sc * 0.92);
          }
          ctx.stroke();
          // specular sheen on wet pad
          ctx.fillStyle = `rgba(255,255,255,${0.10 + 0.08 * day})`;
          ctx.beginPath();
          ctx.ellipse(x + ox - rx * sc * 0.3, y + oy - ry * sc * 0.35, rx * sc * 0.3, ry * sc * 0.12, -0.2, 0, TAU);
          ctx.fill();
        }
        if (l.flower) this.drawLotus(ctx, x, y - ry * 0.15, rx * 0.55, ry, l, t, day);
      }
      ctx.globalAlpha = a0Alpha;
    }

    drawLotus(ctx, x, y, size, ry, l, t, day) {
      const pink = l.tone < 0.5;
      const tip = pink ? [242, 160, 190] : [252, 250, 244];
      const base = pink ? [255, 226, 236] : [236, 240, 226];
      const nightK = 1 - day;
      const tipC = mixC(tip, [90, 90, 120], nightK * 0.6);
      const baseC = mixC(base, [110, 110, 140], nightK * 0.6);
      const open = 0.75 + Math.sin(t * 0.3 + l.phase) * 0.05;
      const layers = [[l.petals, 1.0, 0], [Math.max(5, l.petals - 3), 0.72, 0.4]];
      for (const [n, sc, off] of layers) {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + off + l.rot;
          const front = Math.sin(a);
          const len = size * sc * (0.9 + 0.1 * Math.cos(a * 3));
          const px = Math.cos(a) * len * open;
          const py = Math.sin(a) * len * open * (ry / (size / 0.55)) * 0.55 - len * (0.55 - 0.25 * open);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.atan2(py, px) + Math.PI / 2);
          const L = Math.hypot(px, py);
          const g = ctx.createLinearGradient(0, 0, 0, -L);
          g.addColorStop(0, rgba(baseC, 0.98));
          g.addColorStop(1, rgba(tipC, 0.98));
          ctx.fillStyle = g;
          ctx.globalAlpha *= front > 0 ? 1 : 0.92;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(L * 0.42, -L * 0.3, L * 0.22, -L * 0.9, 0, -L);
          ctx.bezierCurveTo(-L * 0.22, -L * 0.9, -L * 0.42, -L * 0.3, 0, 0);
          ctx.fill();
          ctx.restore();
        }
      }
      // glowing core
      const g = ctx.createRadialGradient(x, y - size * 0.15, 0, x, y - size * 0.15, size * 0.3);
      g.addColorStop(0, "rgba(255,226,120,0.95)");
      g.addColorStop(1, "rgba(255,200,90,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y - size * 0.15, size * 0.3, 0, TAU);
      ctx.fill();
    }

    drawParticles(ctx, dt, t, day, wind) {
      const P = this.world.params;
      const wantPetals = (this.mode === "full" || this.mode === "soft") && this.place !== "roof" && P.rain < 0.2 && P.snow < 0.2 ? Math.round((this.season === "winter" ? 1 : this.season === "summer" ? 3 : 5) + wind * 9) : 0;
      while (this.particles.length < wantPetals) {
        this.particles.push({
          x: -20 - Math.random() * this.W * 0.5, y: Math.random() * this.H * 0.8,
          vx: 20 + Math.random() * 30, vy: -4 + Math.random() * 10, r: 3 + Math.random() * 4,
          rot: Math.random() * TAU, spin: (Math.random() - 0.5) * 3, ph: Math.random() * TAU,
          kind: Math.random() < 0.6 ? "petal" : "leaf",
        });
      }
      if (this.particles.length > wantPetals) this.particles.length = wantPetals;
      for (const p of this.particles) {
        p.x += (p.vx * (0.4 + wind)) * dt;
        p.y += (p.vy + Math.sin(t * 1.4 + p.ph) * 14) * dt;
        p.rot += p.spin * dt;
        if (p.x > this.W + 30 || p.y > this.H + 30) {
          p.x = -20 - Math.random() * 80; p.y = Math.random() * this.H * 0.75;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.55 + 0.45 * Math.sin(t * 2 + p.ph));
        const a = 0.75 * (0.5 + day * 0.5);
        const se = this.season || "spring";
        const petal = se === "autumn" ? (p.kind === "petal" ? [214, 120, 52] : [180, 70, 40])
          : se === "summer" ? (p.kind === "petal" ? [255, 255, 245] : [170, 196, 110])
          : se === "winter" ? [236, 240, 246]
          : se === "tropic" ? (p.kind === "petal" ? [255, 246, 220] : [250, 214, 120])
          : (p.kind === "petal" ? [250, 205, 220] : [170, 190, 110]);
        ctx.fillStyle = `rgba(${petal[0]},${petal[1]},${petal[2]},${a})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.5, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }

    drawFireflies(ctx, dt, t, day) {
      const night = Math.max(0, 1 - day * 1.6);
      const per = this.place === "roof" ? 0 : this.place === "yard" ? 6 : this.place === "forest" ? 18 : 14;
      const want = this.mode === "none" || this.world.params.rain > 0.3 || this.world.params.snow > 0.3 ? 0 : Math.round(night * per);
      while (this.fireflies.length < want) {
        const left = Math.random() < 0.5;
        this.fireflies.push({
          x: left ? Math.random() * this.W * 0.35 : this.W * (0.65 + Math.random() * 0.35),
          y: this.H * (0.6 + Math.random() * 0.35), ph: Math.random() * TAU, sp: 0.3 + Math.random() * 0.6,
        });
      }
      if (this.fireflies.length > want) this.fireflies.length = want;
      for (const f of this.fireflies) {
        f.x += Math.sin(t * f.sp + f.ph) * 10 * dt;
        f.y += Math.cos(t * f.sp * 1.3 + f.ph) * 8 * dt;
        const a = Math.max(0, Math.sin(t * 1.3 * f.sp + f.ph)) * night * (this.world.params.floraFlies == null ? 1 : this.world.params.floraFlies); // a rite can quiet them
        if (a < 0.02) continue;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 14);
        g.addColorStop(0, `rgba(230,255,170,${a})`);
        g.addColorStop(0.2, `rgba(200,255,140,${a * 0.5})`);
        g.addColorStop(1, "rgba(180,255,120,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 14, 0, TAU);
        ctx.fill();
      }
    }
  }
  Flora.prototype.drawFire = function (ctx, dt, t, day, wind) {
    // the campfire is just out of view, down to the left: you feel it as warm breathing light and
    // as sparks drifting up past you, never as a drawn picture of a fire
    const k = this.world.params.fire || 0;
    if (k < 0.02) return;
    const W = this.W, H = this.H;
    const fl = 0.8 + 0.12 * Math.sin(t * 9.1) + 0.06 * Math.sin(t * 23.7 + 1.3) + 0.05 * Math.sin(t * 3.3);
    const night = 1 - day * 0.75;
    const cx = W * 0.02, cy = H * 1.02;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const R = Math.max(W, H) * 0.55 * (0.96 + 0.04 * fl);
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    g.addColorStop(0, `rgba(255,150,60,${0.30 * k * fl * night})`);
    g.addColorStop(0.25, `rgba(255,110,40,${0.12 * k * fl * night})`);
    g.addColorStop(1, "rgba(255,90,30,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // sparks: born in the fire, lifted by the heat, bent by the wind, cooling from yellow to red
    if (this.mode !== "none" && Math.random() < dt * 7 * k) {
      this.embers.push({ x: cx + Math.random() * W * 0.12, y: H + 4, vx: 6 + Math.random() * 22, vy: -(40 + Math.random() * 70), life: 0, max: 1.6 + Math.random() * 2.4, r: 0.7 + Math.random() * 1.3, ph: Math.random() * TAU });
    }
    for (let i = this.embers.length - 1; i >= 0; i--) {
      const e = this.embers[i];
      e.life += dt;
      if (e.life > e.max) { this.embers.splice(i, 1); continue; }
      e.vy *= Math.exp(-dt * 0.45);
      e.vx += (wind * 20 + Math.sin(t * 2.1 + e.ph) * 14) * dt;
      e.x += e.vx * dt; e.y += e.vy * dt;
      const u = e.life / e.max;
      const a = (1 - u) * (0.6 + 0.4 * Math.sin(t * 17 + e.ph)) * k;
      const c = u < 0.4 ? [255, 214, 120] : u < 0.75 ? [255, 150, 60] : [220, 80, 30];
      const gr = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 4);
      gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a})`);
      gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 4, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };
  window.DSMFlora = { Flora };
})();
