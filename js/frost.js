/* DSM Frost — ice that grows over the glass while you hold your breath, cracks when you inhale,
 * and melts in the sun. Dendrites branch at ~60° like real ice crystals (hexagonal lattice);
 * drawn incrementally on a 2D canvas (no per-frame redraw), so it is cheap on phones. */
(function () {
  "use strict";
  class Frost {
    constructor(canvas) {
      this.cv = canvas;
      this.ctx = canvas.getContext("2d");
      this.tips = [];
      this.level = 0;
      this.time = 0;
      this.active = false;
      this.resize();
      this._onResize = () => this.resize();
      window.addEventListener("resize", this._onResize);
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.dpr = dpr;
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.cv.width = Math.round(this.w * dpr);
      this.cv.height = Math.round(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.ctx.lineCap = "round";
    }
    seed() {
      // crystals start at the edges and corners, as on a cold window
      const n = 16;
      for (let i = 0; i < n; i++) {
        const side = i % 4;
        const u = Math.random();
        let x, y, a;
        if (side === 0) { x = u * this.w; y = -2; a = Math.PI / 2; }
        else if (side === 1) { x = this.w + 2; y = u * this.h; a = Math.PI; }
        else if (side === 2) { x = u * this.w; y = this.h + 2; a = -Math.PI / 2; }
        else { x = -2; y = u * this.h; a = 0; }
        a += (Math.random() - 0.5) * 0.9;
        this.tips.push({ x, y, a, w: 1.1 + Math.random() * 0.9, life: 110 + Math.random() * 120, gen: 0, delay: Math.random() * 5 });
      }
    }
    start() {
      this.ctx.clearRect(0, 0, this.w, this.h);
      this.cv.style.transition = "opacity .6s ease, filter .6s ease";
      this.cv.style.opacity = "1";
      this.cv.style.filter = "none";
      this.tips = [];
      this.time = 0;
      this.active = true;
      this.seed();
    }
    // dt seconds; grows slower over time so a long hold still looks natural
    step(dt) {
      if (!this.active) return;
      this.time += dt;
      const c = this.ctx;
      const speed = 24 / (1 + this.time / 22); // px per second
      const next = [];
      for (const tp of this.tips) {
        if (tp.delay > 0) { tp.delay -= dt; next.push(tp); continue; }
        const len = speed * dt * (1 - tp.gen * 0.12);
        if (len <= 0 || tp.life <= 0) continue;
        tp.a += (Math.random() - 0.5) * 0.08;
        const nx = tp.x + Math.cos(tp.a) * len, ny = tp.y + Math.sin(tp.a) * len;
        c.strokeStyle = `rgba(235,246,255,${0.12 + 0.16 * (1 - tp.gen / 5)})`;
        c.lineWidth = tp.w;
        c.beginPath(); c.moveTo(tp.x, tp.y); c.lineTo(nx, ny); c.stroke();
        c.strokeStyle = "rgba(255,255,255,0.38)";
        c.lineWidth = Math.max(0.4, tp.w * 0.35);
        c.beginPath(); c.moveTo(tp.x, tp.y); c.lineTo(nx, ny); c.stroke();
        tp.x = nx; tp.y = ny; tp.life -= len;
        // side needles at 60°, like ice
        if (tp.gen < 4 && Math.random() < dt * (2.4 - tp.gen * 0.45)) {
          const s = Math.random() < 0.5 ? 1 : -1;
          next.push({ x: tp.x, y: tp.y, a: tp.a + s * (Math.PI / 3) + (Math.random() - 0.5) * 0.15, w: tp.w * 0.62, life: tp.life * (0.25 + Math.random() * 0.35), gen: tp.gen + 1, delay: 0 });
        }
        if (tp.life > 0 && tp.x > -20 && tp.y > -20 && tp.x < this.w + 20 && tp.y < this.h + 20) next.push(tp);
      }
      this.tips = next.length > 900 ? next.slice(-900) : next;
    }
    crack(x, y) {
      const c = this.ctx;
      x = x ?? this.w / 2; y = y ?? this.h / 2;
      for (let i = 0; i < 7; i++) {
        let a = (i / 7) * Math.PI * 2 + Math.random() * 0.5, px = x, py = y;
        c.strokeStyle = "rgba(255,255,255,0.8)";
        c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(px, py);
        for (let k = 0; k < 9; k++) { a += (Math.random() - 0.5) * 0.7; px += Math.cos(a) * (18 + Math.random() * 30); py += Math.sin(a) * (18 + Math.random() * 30); c.lineTo(px, py); }
        c.stroke();
      }
      this.active = false;
    }
    melt(sec = 3.5) {
      this.active = false;
      this.cv.style.transition = `opacity ${sec}s ease, filter ${sec}s ease`;
      this.cv.style.opacity = "0";
      this.cv.style.filter = "blur(6px)";
    }
    destroy() { window.removeEventListener("resize", this._onResize); this.active = false; }
  }
  window.DSMFrost = { Frost };
})();
