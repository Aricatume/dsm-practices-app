/* DSM · Wind transitions: content does not "switch", it is carried away by the wind grain by grain,
 * and the next layer settles out of the air like sand. */
(function () {
  "use strict";
  // Thai, Vietnamese tone marks, CJK: a grain is a whole grapheme, and a "word" is what the language calls one
  const SEG = typeof Intl !== "undefined" && Intl.Segmenter;
  const gSeg = SEG ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
  const wSeg = SEG ? new Intl.Segmenter(document.documentElement.lang || undefined, { granularity: "word" }) : null;
  const graphemes = (t) => (gSeg ? Array.from(gSeg.segment(t), (x) => x.segment) : Array.from(t));
  // closing marks never start a line on their own: "?" after a Thai/Chinese word, or French "maintenant ?"
  const CLOSER = /^[?!.,:;…»)\]}\u3001\u3002\uFF01\uFF1F\uFF0C\uFF1A\uFF1B\u300D\u300F\u3009]+$/;
  function glueClosers(parts) {
    const out = [];
    for (const p of parts) {
      if (p && CLOSER.test(p)) {
        let i = out.length - 1;
        let sp = "";
        if (i >= 0 && /^\s+$/.test(out[i]) && out[i].length < 3) { sp = "\u00A0"; out.pop(); i -= 1; }
        if (i >= 0 && out[i] && !/^\s+$/.test(out[i])) { out[i] += sp + p; continue; }
        if (sp) out.push(" ");
      }
      out.push(p);
    }
    return out;
  }
  function wordsOf(t) {
    const parts = t.split(/(\s+)/);
    if (!wSeg || !/[\u0E00-\u0EFF\u1000-\u109F\u3040-\u30FF\u3400-\u9FFF]/.test(t)) return glueClosers(parts);
    const out = [];
    for (const p of parts) {
      if (!p || /^\s+$/.test(p)) { out.push(p); continue; }
      for (const x of wSeg.segment(p)) out.push(x.segment);
    }
    return glueClosers(out);
  }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function splitText(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = n.parentElement;
        if (!p || p.closest(".no-wind, script, style, input, textarea, select")) return NodeFilter.FILTER_REJECT;
        if (p.classList.contains("wg")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const grains = [];
    for (const n of nodes) {
      const frag = document.createDocumentFragment();
      // keep words together so line-wrapping is unchanged
      const parts = wordsOf(n.nodeValue);
      for (const part of parts) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); continue; }
        const w = document.createElement("span");
        w.className = "wword";
        for (const ch of graphemes(part)) {
          const s = document.createElement("span");
          s.className = "wg";
          s.textContent = ch;
          w.appendChild(s);
          grains.push(s);
        }
        frag.appendChild(w);
      }
      n.parentNode.replaceChild(frag, n);
    }
    return grains;
  }

  function dust(rects, opts = {}) {
    // canvas sand particles following the wind
    if (reduce || !rects.length) return;
    const cv = document.createElement("canvas");
    cv.className = "wind-dust";
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    document.body.appendChild(cv);
    const ctx = cv.getContext("2d");
    ctx.scale(dpr, dpr);
    const ps = [];
    const color = opts.color || "255,255,255";
    for (const r of rects) {
      const n = Math.min(26, Math.max(3, Math.round((r.width * r.height) / 900)));
      for (let i = 0; i < n; i++) {
        ps.push({
          x: r.left + Math.random() * r.width, y: r.top + Math.random() * r.height,
          vx: 40 + Math.random() * 160, vy: -30 + Math.random() * 40, life: 0, max: 0.8 + Math.random() * 1.0,
          r: 0.6 + Math.random() * 1.6, delay: ((r.left / innerWidth) * 0.35 + Math.random() * 0.25),
        });
      }
    }
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      let alive = 0;
      for (const p of ps) {
        if (p.delay > 0) { p.delay -= dt; alive++; continue; }
        p.life += dt;
        if (p.life > p.max) continue;
        alive++;
        p.vx += 120 * dt; p.vy += Math.sin(p.life * 6 + p.x * 0.05) * 50 * dt - 20 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const a = Math.sin((p.life / p.max) * Math.PI) * 0.7;
        ctx.fillStyle = `rgba(${color},${a})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      if (alive) requestAnimationFrame(frame); else cv.remove();
    }
    requestAnimationFrame(frame);
  }

  /** Blow an element away. Resolves when done (element stays in DOM, hidden). */
  function blowAway(el, opts = {}) {
    if (!el) return Promise.resolve();
    if (reduce) {
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" });
      return new Promise((r) => setTimeout(r, 260));
    }
    const dir = opts.dir || 1;
    const grains = splitText(el);
    const rects = [];
    const W = innerWidth;
    let maxEnd = 0;
    const blocks = el.querySelectorAll(".wind-block, .stone, .glass, img, canvas, svg");
    // phones choke on hundreds of blurred letters at once (the "freeze" after a practice):
    // only the first letters fly individually, without blur when there are many; the rest just fade
    const CAP = 220, heavy = grains.length > 140;
    let flown = 0;
    for (const g of grains) {
      if (flown >= CAP) { g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: 120, fill: "forwards" }); continue; }
      const r = g.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) { g.style.opacity = "0"; continue; }
      const xk = dir > 0 ? r.left / W : 1 - r.right / W;
      const delay = xk * 380 + Math.random() * 160;
      const dur = 700 + Math.random() * 600;
      maxEnd = Math.max(maxEnd, delay + dur);
      const dx = dir * (90 + Math.random() * 220);
      const dy = -30 - Math.random() * 70 + (Math.random() - 0.5) * 40;
      const rot = (Math.random() - 0.5) * 140;
      flown++;
      g.animate(
        heavy ? [
          { transform: "translate(0,0) rotate(0)", opacity: 1 },
          { transform: `translate(${dx * 0.25}px,${dy * 0.3}px) rotate(${rot * 0.3}deg)`, opacity: 0.85, offset: 0.25 },
          { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(0.4)`, opacity: 0 },
        ] : [
          { transform: "translate(0,0) rotate(0)", opacity: 1, filter: "blur(0px)" },
          { transform: `translate(${dx * 0.25}px,${dy * 0.3}px) rotate(${rot * 0.3}deg)`, opacity: 0.85, filter: "blur(0.4px)", offset: 0.25 },
          { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(0.4)`, opacity: 0, filter: "blur(3px)" },
        ],
        { duration: dur, delay, easing: "cubic-bezier(.4,.05,.6,1)", fill: "forwards" }
      );
    }
    blocks.forEach((b) => {
      const r = b.getBoundingClientRect();
      if (r.width < 4) return;
      rects.push(r);
      const xk = dir > 0 ? r.left / W : 1 - r.right / W;
      const delay = xk * 300 + 120;
      maxEnd = Math.max(maxEnd, delay + 900);
      b.animate(
        [
          { opacity: 1, filter: "blur(0)", transform: "translate(0,0)" },
          { opacity: 0, filter: "blur(10px)", transform: `translate(${dir * 120}px,-24px) scale(0.96)` },
        ],
        { duration: 900, delay, easing: "cubic-bezier(.5,0,.7,1)", fill: "forwards", composite: "add" }
      );
    });
    grains.slice(0, 400).forEach((g, i) => { if (i % 3 === 0) rects.push(g.getBoundingClientRect()); });
    dust(rects.slice(0, 160), opts);
    return new Promise((r) => setTimeout(r, Math.min(1500, maxEnd * 0.8)));
  }

  /** Settle an element in out of the wind (letters gather). */
  function settleIn(el, opts = {}) {
    if (!el) return Promise.resolve();
    if (reduce) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      return Promise.resolve();
    }
    const grains = splitText(el);
    const W = innerWidth;
    let maxEnd = 0;
    const cap = Math.min(grains.length, 260);
    const heavy = grains.length > 140;
    for (let i = 0; i < grains.length; i++) {
      const g = grains[i];
      if (i >= cap) { g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 400 }); continue; }
      const r = g.getBoundingClientRect();
      if (r.top > innerHeight * 1.2) continue;
      const delay = (r.left / W) * 300 + (Math.max(0, r.top) / innerHeight) * 320 + Math.random() * 180;
      const dur = 650 + Math.random() * 450;
      maxEnd = Math.max(maxEnd, delay + dur);
      g.animate(
        [
          heavy ? { transform: `translate(${-60 - Math.random() * 100}px,${-10 - Math.random() * 30}px) rotate(${(Math.random() - 0.5) * 60}deg)`, opacity: 0 }
            : { transform: `translate(${-60 - Math.random() * 100}px,${-10 - Math.random() * 30}px) rotate(${(Math.random() - 0.5) * 60}deg)`, opacity: 0, filter: "blur(4px)" },
          heavy ? { transform: "translate(0,0) rotate(0)", opacity: 1 } : { transform: "translate(0,0) rotate(0)", opacity: 1, filter: "blur(0)" },
        ],
        { duration: dur, delay: delay + (opts.delay || 0), easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }
      );
    }
    el.querySelectorAll(".wind-block, .glass").forEach((b, i) => {
      b.animate(
        [{ opacity: 0, filter: "blur(12px)", transform: "translateY(10px)" }, { opacity: 1, filter: "blur(0)", transform: "none" }],
        { duration: 900, delay: 80 * i + (opts.delay || 0), easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }
      );
    });
    return new Promise((r) => setTimeout(r, maxEnd));
  }

  window.DSMWind = { blowAway, settleIn, dust };
})();
