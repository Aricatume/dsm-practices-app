/* DSM · words for a laptop.
 *
 * A laptop is read from an arm's length away, a phone from a hand's. Every size in the app is written for the
 * phone; on a wide screen this file lets the words grow, all of them by one rule, wherever they were written:
 * app.css, or the style a rite brings with it. So a new rite needs nothing special for a laptop.
 *
 *   font-size: X   →   calc(X * var(--lk) + var(--la))      --lk and --la live in app.css, "a laptop"
 *
 * Small words gain more than big ones. Sizes in em follow their parent and are left alone.
 * It also tells the water where the words are (W.params.words): there the moon's path burns lower,
 * as if a thin cloud crossed it, and the words stay readable on it.
 * The water does this on every screen, a phone too; the sizes of the words change on a laptop only. */
(function () {
  "use strict";
  const mq = window.matchMedia("(min-width: 1000px) and (min-height: 560px)");
  const L = window.DSMLaptop = { get on() { return mq.matches; } };

  /* ---------- the size of the words */
  const seen = new WeakSet();
  function grow(rules) {
    for (const r of rules) {
      if (r.style && r.style.fontSize) {
        const v = r.style.fontSize;
        if (/px/.test(v) && !/--lk/.test(v)) r.style.setProperty("font-size", `calc(${v} * var(--lk, 1) + var(--la, 0px))`, r.style.getPropertyPriority("font-size"));
      }
      if (r.cssRules && r.cssRules.length) grow(r.cssRules);
    }
  }
  function sweep() {
    for (const s of document.styleSheets) {
      if (seen.has(s)) continue;
      let rules = null;
      try { rules = s.cssRules; } catch (_) { seen.add(s); continue; }   // someone else's sheet
      if (!rules || !rules.length) continue;
      seen.add(s);
      grow(rules);
    }
  }

  /* ---------- where the words lie on the moon's path: up to three bands, each fading in and out */
  const bands = [0, 1, 2].map(() => ({ y0: 0, y1: 0, a: 0, to: null }));
  const NOT = ".leaving,script,style,.stone,.pebble-card,.hidden,.wv-u,#eyes-veil,#intro-ui";
  function pathX(W) {
    const m = W._frameU && W._frameU.moon, sun = W._frameU && W._frameU.sun;
    if (!m || !sun || m[1] < 0.02 || sun[1] > -0.02) return null;
    const yaw = W._yaw || 0, c = Math.cos(yaw), s = Math.sin(yaw);
    const x = m[0] * c - m[2] * s, z = m[0] * s + m[2] * c;
    return z > 0.1 ? innerWidth / 2 + (x / z) * W.params.focal * innerHeight : null;
  }
  function look(W) {
    const px = pathX(W), found = [];
    if (px != null) {
      const half = innerHeight * 0.15, top = W.horizonY();
      const range = document.createRange();
      const lies = (b) => b.right > px - half && b.left < px + half && b.bottom > top && b.top < innerHeight;
      const visit = (e) => {
        if (e.matches(NOT)) return;
        const b = e.getBoundingClientRect();
        if (b.width > 2 && b.height > 2) { if (!lies(b)) return; }   // a whole paragraph away from the path
        else if (!e.getClientRects().length) return;                 // folded away
        // the wind carries words by the letter (.wword): a word is enough
        if (e.classList.contains("wword")) { mark(e, b); return; }
        for (let n = e.firstChild; n; n = n.nextSibling) {
          if (n.nodeType === 1) visit(n);
          else if (n.nodeType === 3 && n.data.trim()) { range.selectNodeContents(n); mark(e, range.getBoundingClientRect()); }
        }
      };
      const mark = (e, b) => {
        if (b.width < 3 || !lies(b)) return;
        const l = found[found.length - 1];
        if (l && b.top - 8 >= l[0] && b.bottom + 8 <= l[1]) return;   // the same line is known already
        if (!e.checkVisibility || e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) found.push([b.top - 8, b.bottom + 8]);
      };
      visit(document.body);
      found.sort((a, b) => a[0] - b[0]);
    }
    const out = [];
    for (const f of found) {
      const l = out[out.length - 1];
      if (l && f[0] - l[1] < innerHeight * 0.09) l[1] = Math.max(l[1], f[1]); else out.push(f);
    }
    while (out.length > 3) {   // the two closest become one
      let k = 0;
      for (let i = 1; i < out.length - 1; i++) if (out[i + 1][0] - out[i][1] < out[k + 1][0] - out[k][1]) k = i;
      out[k][1] = out[k + 1][1]; out.splice(k + 1, 1);
    }
    // a band goes on with the words it already lies under; the rest fade out and are free again
    for (const b of bands) b.to = null;
    const rest = out.filter((o) => {
      const b = bands.find((q) => !q.to && q.a > 0.02 && q.y0 < o[1] && q.y1 > o[0]);
      if (b) b.to = o;
      return !b;
    });
    for (const o of rest) {
      const b = bands.find((q) => !q.to && q.a <= 0.02);
      if (b) { b.to = o; b.y0 = o[0]; b.y1 = o[1]; b.a = 0; }
    }
  }
  let since = 1, W = null;
  function frame(dt) {
    since += dt;
    if (since > 0.4) { since = 0; look(W); }
    const k = 1 - Math.exp(-dt * 2.5), w = W.params.words, H = innerHeight;
    bands.forEach((b, i) => {
      if (b.to) { b.y0 += (b.to[0] - b.y0) * k; b.y1 += (b.to[1] - b.y1) * k; }
      b.a += ((b.to ? 1 : 0) - b.a) * k;
      if (!b.to && b.a < 0.01) b.a = 0;
      w[i * 3] = 1 - b.y1 / H; w[i * 3 + 1] = 1 - b.y0 / H; w[i * 3 + 2] = b.a;
    });
  }

  let started = false;
  function start() {
    if (started || !mq.matches) return;
    started = true;
    sweep();
    new MutationObserver(sweep).observe(document.head, { childList: true });
  }
  L.world = (world) => { W = world; W.onFrame(frame); };
  start();
  if (mq.addEventListener) mq.addEventListener("change", start);
})();
