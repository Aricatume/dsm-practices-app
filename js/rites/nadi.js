/* Rite: alternate nostril breathing (catalog: nadi-shodhana) — «Два огня на воде» / "Two lights on the water".
 * A quiet lake in the real light of the day. Two small lights float on the water: on the left a cool, moon-coloured one,
 * on the right a warm, sun-coloured one — the two nostrils. Between them, one breath of light travels an arch:
 *   inhale left   — it rises from the left light to the top of the arch (the right nostril is closed by the thumb)
 *   at the top    — a soft tick: switch the fingers
 *   exhale right  — it comes down the other side and touches the water by the right light: a ring
 *   inhale right  — back up from the right · exhale left — down to the left light. One circle.
 * The light leaves a long-exposure trail, so the arch draws itself over the water with its broken reflection; it changes
 * colour as it crosses — cool on the left, warm on the right. The side that is open glows; the closed one dims.
 * Count 4·4 (catalog), 5·5 or 6·6 — inhale = exhale, eased so the light slows at the water and at the top.
 * The device:
 *   stereo  — the soft formant breath (AC.playBreath, pan) comes from the open side: in headphones, left ear = left nostril;
 *   haptics — one tick when the inhale starts on the left, two on the right, a light one at the switch (eyes closed works);
 *   touch   — the right hand is at the nose, the left one is free: touching the water on the open side keeps the count
 *             from getting lost (the light there flares and rings); the wrong side gets a quiet word, no blame.
 * Before and after — a real check, not an expectation: «which nostril breathes freer?» (left / right / both — touch the
 * light on that side or the middle). The nasal cycle is real; the story only shows what the person noticed, it does
 * not claim «channels cleared» (catalog: the type-1 error).
 * Phases (catalog): in 30 s (check) · build 2 min (fingers, the circle) · flow 2 min (listen, palms) · out 30 s (check).
 * Journal on the device: dsm_ns_v1; options dsm_ns_cfg; recording aid dsm_ns_demo (seconds for the whole session).
 * Words: js/rites/nadi-text.js (15 languages). */
(function () {
  "use strict";
  const ID = "nadi-shodhana";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const TX = window.DSMRiteText_nadi || {};
  const COUNTS = [4, 5, 6];
  const Z = 7.6, Y0 = 0.1, Y1 = 1.2; // the arch: distance, at the water, at the top (camera frame; under the horizon)
  const COOL = [0.74, 0.88, 1.0], WARM = [1.0, 0.8, 0.56];
  // one circle = four halves: [side, inhale?, s from, s to]; s = −1 left light … 0 top … +1 right light
  const HALVES = [["L", true, -1, 0], ["R", false, 0, 1], ["R", true, 1, 0], ["L", false, 0, -1]];

  /* ---------------- what is drawn over the world: the two floating lights, the trail of the breath and its reflection */
  function Painter(cv) {
    const g = cv.getContext("2d");
    let w = 0, h = 0;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = innerWidth; h = innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    addEventListener("resize", fit);
    const rgb = (c, a) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a.toFixed(3)})`;
    const NB = 6;
    function trail(T, o) {
      // T: [{p, r, a, c}] — screen point, reflection point, alpha 0..1, colour 0 cool / 1 warm
      for (const refl of [true, false]) {
        for (let side = 0; side < 2; side++) {
          const paths = Array.from({ length: NB }, () => new Path2D());
          const used = new Array(NB).fill(false);
          let prev = null;
          for (const q of T) {
            const p = refl ? q.r : q.p;
            if (!p || (refl && p[1] < o.hy + 1) || (q.c > 0.5 ? 1 : 0) !== side) { prev = null; continue; }
            const wob = refl ? 2.2 * Math.sin(p[1] * 0.12 + o.time * 2.2) : 0;
            const x = p[0] + wob, y = p[1];
            if (prev && q.a > 0.01) {
              const b = Math.min(NB - 1, Math.floor(q.a * NB));
              paths[b].moveTo(prev[0], prev[1]);
              paths[b].lineTo(x, y);
              used[b] = true;
            }
            prev = [x, y];
          }
          const col = side ? WARM : COOL;
          for (let b = 0; b < NB; b++) {
            if (!used[b]) continue;
            const a = ((b + 0.5) / NB) * o.k * (refl ? 0.34 : 1) * (o.day ? 0.75 : 1);
            g.globalCompositeOperation = "lighter";
            g.strokeStyle = rgb(col, 0.1 * a);
            g.lineWidth = refl ? 5 : 8;
            g.stroke(paths[b]);
            g.strokeStyle = rgb(col, 0.3 * a);
            g.lineWidth = refl ? 1.8 : 2.6;
            g.stroke(paths[b]);
            if (o.day) g.globalCompositeOperation = "source-over";
            g.strokeStyle = `rgba(255,252,236,${(0.7 * a).toFixed(3)})`;
            g.lineWidth = refl ? 0.6 : 1;
            g.stroke(paths[b]);
          }
        }
      }
      g.globalCompositeOperation = "source-over";
    }
    function guide(D, o) {
      if (o.k <= 0.01) return;
      g.globalCompositeOperation = "lighter";
      for (const d of D) {
        if (!d.p) continue;
        const a = o.k * (0.5 + 0.5 * Math.sin(o.time * 0.8 + d.i * 0.9));
        g.fillStyle = rgb(mix3(COOL, WARM, d.c), 0.32 * a);
        g.beginPath(); g.arc(d.p[0], d.p[1], 1.3, 0, Math.PI * 2); g.fill();
      }
      g.globalCompositeOperation = "source-over";
    }
    /** a floating light on the water: p screen, r reflection point, s scale, k brightness, c colour, flare 0..1 */
    function lamp(p, r, s, k, c, flare, day, hy, time) {
      if (!p || k <= 0.01) return;
      g.globalCompositeOperation = "lighter";
      const x = p[0], y = p[1] + Math.sin(time * 1.1 + c[0] * 5) * 0.8;
      const R = clamp(38 * s * (1 + flare * 0.6), 14, 96);
      let gr = g.createRadialGradient(x, y, 0, x, y, R);
      const kk = k * (day ? 0.95 : 1);
      gr.addColorStop(0, rgb(c, 0.5 * kk));
      gr.addColorStop(0.12, rgb(c, 0.24 * kk));
      gr.addColorStop(0.4, rgb(c, 0.06 * kk));
      gr.addColorStop(1, rgb(c, 0));
      g.fillStyle = gr;
      g.fillRect(x - R, y - R, R * 2, R * 2);
      const rc = clamp(3.2 * s, 1.6, 6) * (1 + flare * 0.5);
      gr = g.createRadialGradient(x, y, 0, x, y, rc * 2.4);
      gr.addColorStop(0, `rgba(255,255,240,${(0.95 * k).toFixed(3)})`);
      gr.addColorStop(1, rgb(c, 0));
      g.fillStyle = gr;
      g.fillRect(x - rc * 2.4, y - rc * 2.4, rc * 4.8, rc * 4.8);
      // the broken column of its reflection
      if (r && r[1] > hy) {
        const L = clamp(14 * s, 5, 34);
        for (let j = 0; j < 6; j++) {
          const yy = r[1] + j * L * 0.42;
          const a = 0.28 * kk * (1 - j / 6);
          const ww = clamp(5 * s, 2.5, 12) * (1 - j * 0.1);
          const xx = r[0] + Math.sin(time * 2.3 + j * 1.9) * 1.6;
          const g2 = g.createRadialGradient(xx, yy, 0, xx, yy, ww * 2);
          g2.addColorStop(0, rgb(c, a));
          g2.addColorStop(1, rgb(c, 0));
          g.fillStyle = g2;
          g.fillRect(xx - ww * 2, yy - ww * 2, ww * 4, ww * 4);
        }
      }
      g.globalCompositeOperation = "source-over";
    }
    return {
      clear() { g.clearRect(0, 0, w, h); },
      trail, guide, lamp,
      destroy() { removeEventListener("resize", fit); },
    };
  }

  const STYLE = `
.rite-ns .ns-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-ns .ns-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-ns .ns-foot { position: relative; z-index: 4; }
.ns-cv { position: fixed; inset: 0; width: 100vw; height: 100vh; z-index: 1; pointer-events: none; }
.ns-say { position: fixed; left: 0; right: 0; z-index: 2; pointer-events: none; text-align: center; padding: 0 24px; }
.ns-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); }
.ns-word .s-a { font-size: clamp(28px, 8.4vw, 38px); letter-spacing: .05em; font-weight: 400; white-space: nowrap; }
.ns-word .s-a i { font-style: normal; opacity: .62; font-size: .62em; letter-spacing: .1em; display: block; margin-top: 2px; }
.ns-line .s-a { font-size: clamp(17px, 4.9vw, 22px); white-space: normal; text-wrap: balance; }
.ns-hint { position: fixed; left: 0; right: 0; bottom: calc(112px + env(safe-area-inset-bottom)); z-index: 2; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.35), var(--shadow-text); transition: opacity 1s; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n && window.DSMi18n.riteText ? window.DSMi18n.riteText(ID, TX, lang) : Object.assign({}, TX.en, TX[lang]);
    const tx = (k, vars) => String(T[k] != null ? T[k] : (TX.en && TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));

    if (!document.getElementById("ns-style")) {
      const st = document.createElement("style");
      st.id = "ns-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_ns_v1", []);
    const last = history[history.length - 1];
    const cfg = Object.assign({ count: 4, eyes: false }, ls.get("dsm_ns_cfg", {}));
    if (!COUNTS.includes(cfg.count)) cfg.count = 4;
    const CYCLE = { count: COUNTS, eyes: [false, true] };
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_ns_demo", 0)) || 0;

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, flowT = 0, lineAt = {}, hiddenAt = 0, base = null;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    // the breath: which half of the circle, how far into it
    let hi = 0, hT = 0, gOn = false, cycles = 0, S = -1, Yb = Y0, amp = 0, lightK = 0;
    let open = { L: 0, R: 0 }, flare = { L: 0, R: 0 };
    // the check «which side breathes freer?»: null = not asked, "" = asking
    let ask = null, freeBefore = null, freeAfter = null;
    let taps = 0, right = 0, tappedHalf = -1, wrongSaid = 0, touchSaid = false;
    const trailPts = [];

    scr.classList.add("rite", "rite-ns");
    scr.insertAdjacentHTML("beforeend", `
      <div class="ns-top layer">
        <div class="ns-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer ns-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".ns-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const word = mk("ns-say ns-word", `<div class="s-a"></div>`);
    const line = mk("ns-say ns-line", `<div class="s-a"></div>`);
    const hint = mk("ns-hint");
    const cv = document.createElement("canvas");
    cv.className = "ns-cv";
    document.body.appendChild(cv);
    const paint = Painter(cv);

    // words stand in the sky; the arch lives under the horizon, so the sky is free for them
    function place() {
      const hy = W.horizonY();
      const wy = clamp(hy - 170, 72, window.innerHeight * 0.36);
      word.style.top = `${wy}px`;
      line.style.top = `${Math.max(wy + 96, hy - 64)}px`;
    }
    function surface(el, html) {
      const a = el.querySelector(".s-a");
      html = html || "";
      if (el.dataset.t === html) return;
      el.dataset.t = html;
      const show = () => {
        a.innerHTML = html;
        if (html && el.animate) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 1000, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
      if (!a.innerHTML || !el.animate) { show(); return; }
      const out = el.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-14px) scale(1.03)", filter: "blur(6px)" }], { duration: 560, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => { if (!alive) return; out.cancel(); show(); };
    }
    function setHint(text, sec) {
      if (hint.dataset.t === (text || "")) return;
      hint.dataset.t = text || "";
      hint.style.opacity = "0";
      setTimeout(() => { if (!alive) return; hint.textContent = text || ""; hint.style.opacity = text ? "1" : "0"; }, hint.textContent ? 700 : 0);
      if (text && sec) later(sec, () => hint.dataset.t === text && setHint(""));
    }
    function say(text, sec) {
      surface(line, esc(text || ""));
      if (sec) later(sec, () => { if (line.dataset.t === esc(text)) surface(line, ""); });
    }

    /* ---------------- sound: the soft breath from the open side */
    function breath(inhale, dur, side) {
      if (!(ctx.soundOn() && AC && AC.playBreath)) return;
      const pan = side === "L" ? -0.8 : 0.8;
      AC.playBreath(inhale ? { inhale: true, dur, level: 0.22, warmth: 0.6, fill: 0.9, pan } : { inhale: false, dur, level: 0.24, warmth: 0.62, even: true, fill: 0.92, pan });
    }

    /* ---------------- the opening: the technique rises out of the lake (as in the other breath stories) */
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    function optWord(key) {
      const v = cfg[key];
      const label = key === "count" ? `${v} · ${v}` : tx(v ? "eyes_closed" : "eyes_open");
      return `<button type="button" class="wv-opt" data-k="${key}"><span>${esc(label)}</span></button>`;
    }
    function whenText(ts) {
      const d = new Date(ts), now = new Date();
      const hm = d.toLocaleTimeString(ctx.lang || undefined, { hour: "2-digit", minute: "2-digit" });
      const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
      const diff = Math.round((day(now) - day(d)) / 86400000);
      if (diff === 0) return tx("today", { t: hm });
      if (diff === 1) return tx("yesterday", { t: hm });
      return `${d.toLocaleDateString(ctx.lang || undefined, { day: "numeric", month: "long" })}, ${hm}`;
    }
    const freeWord = (f) => tx(f === "L" ? "fL" : f === "R" ? "fR" : "fB");
    function lastText() {
      if (!last) return "";
      const head = tx("last", { when: whenText(last.ts), n: last.cycles || 0 });
      return last.before && last.after ? `${head} · ${tx("sumFree", { a: freeWord(last.before), b: freeWord(last.after) })}` : head;
    }
    let verseEls = [], rose = new WeakSet(), autoRise = null, userTouched = false;
    function renderVerses() {
      const v = (cls, html) => `<div class="wv ${cls}">${html}</div>`;
      const long = !inProgram;
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx("sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${long ? v("", `<p>${esc(typo(tx("v1")))}</p>`) : ""}
        ${v("", `<p>${esc(typo(tx("v2")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v3")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v4")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(tx("safe")))}</p>`)}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${esc(tx("countLead"))} ${optWord("count")} · ${esc(tx("eyesLead"))} ${optWord("eyes")}</p>`)}
        ${last ? v("", `<p class="wv-quiet">${esc(lastText())}</p>`) : ""}
        ${v("wv-noise", `<p>${esc(typo(tx("noise")))}</p><div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        ls.set("dsm_ns_cfg", cfg);
        SN.haptic("select");
        const tmp = document.createElement("div");
        tmp.innerHTML = optWord(k);
        b.innerHTML = tmp.firstChild.innerHTML;
        syncUnder(b.closest(".wv"));
        if (b.animate) b.animate([{ opacity: 0.2, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 420 });
      }));
      ui.verses.querySelectorAll(".wv").forEach((box) => {
        const a = document.createElement("div");
        a.className = "wv-a";
        while (box.firstChild) a.appendChild(box.firstChild);
        box.appendChild(a);
        syncUnder(box);
      });
      const sc = ui.verses.querySelector(".wv-scale");
      if (ctx.waterScale && sc) ctx.waterScale(sc, noiseVal, (val) => { noiseVal = val; });
    }
    function syncUnder(box) {
      let u = box.querySelector(".wv-u");
      if (!u) { u = document.createElement("div"); u.className = "wv-u"; u.setAttribute("aria-hidden", "true"); box.appendChild(u); }
      const a = box.querySelector(".wv-a");
      u.innerHTML = "";
      a.childNodes.forEach((nd) => { if (nd.nodeType === 1 && !nd.classList.contains("wv-scale")) u.appendChild(nd.cloneNode(true)); });
      u.querySelectorAll("button").forEach((b) => b.setAttribute("tabindex", "-1"));
    }
    function mountVerses() {
      renderVerses();
      verseEls = Array.from(ui.verses.querySelectorAll(".wv"));
      ui.verses.scrollTop = 0;
      const stop = () => { userTouched = true; autoRise = null; };
      ["pointerdown", "wheel", "touchstart"].forEach((ev) => ui.verses.addEventListener(ev, stop, { passive: true }));
      const first = verseEls[0];
      autoRise = { from: 0, to: first ? Math.max(0, first.offsetTop - window.innerHeight * 0.34) : 0, t: 0, dur: 3.2 };
    }
    function styleVerses(dt) {
      if (!verseEls.length) return;
      if (autoRise && !userTouched) {
        autoRise.t += dt;
        ui.verses.scrollTop = autoRise.from + (autoRise.to - autoRise.from) * ease(autoRise.t / autoRise.dur);
        if (autoRise.t >= autoRise.dur) autoRise = null;
      }
      const vh = window.innerHeight, water = vh * 0.68, air = vh * 0.2;
      for (let i = 0; i < verseEls.length; i++) {
        const el = verseEls[i];
        const r = el.getBoundingClientRect();
        if (r.bottom < -40 || r.top > vh + 40) { el.style.opacity = "0"; continue; }
        const wl = water - r.top;
        el.style.setProperty("--wl", `${wl.toFixed(1)}px`);
        el.classList.toggle("wet", wl < r.height + 4);
        el.classList.toggle("dry", wl > 0);
        const u = el.querySelector(".wv-u");
        if (u && wl < r.height + 4) u.style.transform = `translate3d(${(Math.sin(clock * 1.3 + i * 1.7) * 2.5).toFixed(2)}px, 0, 0)`;
        const deep = clamp01((r.top - water) / (vh * 0.22));
        const up = clamp01((air + r.height * 0.3 - (r.top + r.height * 0.5)) / (vh * 0.22));
        el.style.opacity = ((1 - deep * 0.9) * (1 - up)).toFixed(3);
        el.style.filter = up > 0.02 ? `blur(${(up * 6).toFixed(2)}px)` : "none";
        el.style.transform = up > 0.001 ? `translate3d(0, ${(-up * 18).toFixed(2)}px, 0) scale(${(1 + up * 0.04).toFixed(4)})` : "none";
        if (wl > r.height * 0.5 && !rose.has(el)) {
          rose.add(el);
          const wp = W.screenToWater(window.innerWidth * (0.35 + 0.3 * ((i * 0.37) % 1)), Math.max(water + 30, vh * 0.74));
          if (wp) W.ripple(wp[0], wp[1], 0.5);
        }
      }
    }
    function dissolveVerses() {
      verseEls.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight || !el.animate) return;
        el.animate([{ opacity: el.style.opacity || 1, transform: el.style.transform || "none", filter: el.style.filter || "none" },
          { opacity: 0, transform: "translate3d(0,-40px,0)", filter: "blur(8px)", letterSpacing: ".16em" }],
          { duration: 1100, delay: i * 40, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
      });
      setTimeout(() => { ui.verses.remove(); verseEls = []; }, 1400);
    }
    function renderSetup() {
      mountVerses();
      ui.ctl.innerHTML = "";
      const go = ctx.stoneEl({ seed: 1911, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- timing (catalog: in 30 s · build 2 min · flow 2 min · out 30 s), fitted to the step */
    function makePlan() {
      const total = demo || ctx.stepSec || 300;
      const k = total / 300;
      const enter = total <= 200 ? Math.max(14, 22 * k) : 30 * Math.min(1, k);
      const exit = total <= 200 ? Math.max(14, 22 * k) : 30 * Math.min(1, k);
      const flow = Math.max(demo ? 24 : 60, total - enter - exit);
      return { total, enter, exit, flow };
    }
    const halfDur = () => cfg.count; // seconds of one half: inhale = exhale

    /* ---------------- flow */
    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      if (cfg.eyes) ctx.setEyes(true);
      document.documentElement.dataset.riteTap = "1";
      AMB.duck(0.45);
      const P = W.params;
      const pick = (k, d) => (P[k + "T"] != null ? P[k + "T"] : P[k] != null ? P[k] : d);
      base = { chop: clamp(pick("chop", 0.5), 0.2, 1.3), wind: clamp(pick("wind", 0.3), 0.1, 1), mist: clamp(pick("mist", 0.1), 0, 0.6) };
      ctx.track("ns_start", { count: cfg.count, eyes: cfg.eyes ? 1 : 0, program: inProgram ? 1 : 0 });
      setTimeout(() => { if (alive) toEnter(); }, 900);
    }
    function setPhase(p) { phase = p; e = 0; }
    function toEnter() {
      setPhase("enter");
      place();
      say(tx("enter1"));
      later(plan.enter * 0.28, () => phase === "enter" && say(tx("enter2")));
      later(plan.enter * 0.52, () => { if (phase !== "enter") return; ask = ""; say(tx("ask")); setHint(tx("ask2")); });
    }
    function toFlow() {
      setPhase("flow");
      if (ask === "") { ask = null; setHint(""); }
      gOn = true; hi = 0; hT = 0;
      say("");
      onHalf(0);
    }
    // a new half of the circle begins
    function onHalf(i) {
      hi = i;
      const [side, inhale] = HALVES[i];
      const d = halfDur();
      if (i === 0) { cycles++; ui.round.textContent = `${tx(flowT < plan.flow * 0.5 ? "r_build" : "r_flow")} · ${tx("round", { n: cycles })}`; }
      const key = (inhale ? "in" : "ex") + side;
      surface(word, `${esc(tx(inhale ? "inhale" : "exhale"))}<i>${esc(tx(side === "L" ? "left" : "right"))}</i>`);
      breath(inhale, d * 0.96, side);
      if (inhale) {
        SN.haptic("soft");
        if (side === "R") later(0.22, () => SN.haptic("soft"));
      } else SN.haptic("light"); // the switch at the top
      if (phase === "flow") guidance(key);
    }
    function guidance(key) {
      // the first circles: the fingers, one line per half
      if ((cycles <= 2 && !inProgram) || cycles === 1) {
        const g = { inL: "g_inL", exR: "g_exR", inR: "g_inR", exL: "g_exL" }[key];
        lineAt.cur = g;
        say(tx(g));
        return;
      }
      if (/^g_/.test(lineAt.cur || "")) { lineAt.cur = ""; say(""); }
      if (cycles === 3 && key === "inL" && !touchSaid && !inProgram) { touchSaid = true; setHint(tx("touch"), 12); return; }
      if (key !== "inL" && key !== "inR") return;
      const u = flowT / plan.flow;
      const once = (k, at) => { if (!lineAt[k] && u >= at) { lineAt[k] = 1; lineAt.cur = k; say(tx(k), halfDur() * 3.6); return true; } return false; };
      if (once("soft", 0.12)) return;
      if (once("even", 0.26)) return;
      if (once("listen", 0.5)) return;
      if (once("air", 0.62)) return;
      if (once("back", 0.74)) return;
      once("palms", 0.86);
    }
    function toRelease() {
      setPhase("release");
      gOn = false;
      surface(word, "");
      ui.round.textContent = "";
      setHint("");
      say(tx("free1"));
      later(plan.exit * 0.3, () => { if (phase !== "release") return; ask = ""; say(tx("ask")); setHint(tx("ask2")); });
      later(plan.exit * 0.8, () => { if (phase !== "release") return; say(tx("free3")); if (document.documentElement.dataset.blackout === "true") ctx.setEyes(false); });
    }
    function toAfter() {
      setPhase("after");
      if (ask === "") { ask = null; setHint(""); }
      const pct = taps >= 4 ? Math.round((right / taps) * 100) : null;
      say(tx("after1"));
      later(4.5, () => phase === "after" && say(tx("sum", { n: cycles, c: `${cfg.count}·${cfg.count}` })));
      const lines = [];
      if (freeBefore && freeAfter) lines.push(tx("sumFree", { a: freeWord(freeBefore), b: freeWord(freeAfter) }));
      if (pct != null) lines.push(tx("sumTouch", { p: pct }));
      lines.forEach((s, i) => later(10 + i * 5.5, () => phase === "after" && say(s)));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), cycles, count: cfg.count, before: freeBefore, after: freeAfter, touch: pct, program: inProgram ? 1 : 0 });
      ls.set("dsm_ns_v1", history.slice(-60));
      ctx.track("ns_done", { cycles, count: cfg.count, before: freeBefore || "-", after: freeAfter || "-", touch: pct == null ? -1 : pct });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 1912, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- geometry: where the arch and the lights are on this screen */
    let A = 1;
    function fitArch() {
      const asp = innerWidth / Math.max(1, innerHeight);
      const frac = asp > 1 ? 0.15 : 0.29; // the lights at ~21% / 79% of a phone's width, closer in on a wide screen
      A = (frac * asp * Z) / (W.params.focal || 1.2);
    }
    fitArch();
    const archY = (s) => Y0 + (Yb - Y0) * Math.pow(Math.max(0, Math.cos((Math.PI * s) / 2)), 0.8);
    const toScr = (x, y) => W.waterToScreen(x, y, Z);

    /* ---------------- touch: the free hand marks the open side; in the check — which side breathes freer */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".ns-top, .ns-foot, .stone, button, a, input, .whm-verses");
    const onDown = (ev) => {
      if (!alive || skip(ev)) return;
      if (!["enter", "flow", "release"].includes(phase)) return;
      const x = ev.clientX / innerWidth;
      const side = x < 0.4 ? "L" : x > 0.6 ? "R" : "B";
      const wp = W.screenToWater(ev.clientX, Math.max(ev.clientY, W.horizonY() + 14));
      if (window.DSMTouch) { try { window.DSMTouch.tap("water"); } catch (_) {} }
      if (ask === "") {
        ask = side;
        if (phase === "release") freeAfter = side; else freeBefore = side;
        if (side === "B") { flare.L = 1; flare.R = 1; } else flare[side] = 1;
        if (side !== "B") W.ripple(side === "L" ? -A : A, Z, 0.6);
        else if (wp) W.ripple(wp[0], wp[1], 0.4);
        SN.haptic("select");
        setHint(freeWord(side), 3);
        say("");
        return;
      }
      if (wp) W.ripple(wp[0], wp[1], 0.25);
      if (phase !== "flow" || !gOn || side === "B") return;
      const openSide = HALVES[hi][0];
      const key = cycles * 4 + hi;
      if (tappedHalf === key) return; // one mark per half
      tappedHalf = key;
      taps++;
      if (side === openSide) {
        right++;
        flare[side] = 1;
        W.ripple(side === "L" ? -A : A, Z, 0.45);
        if (hint.dataset.t === tx("touch")) setHint("");
      } else {
        SN.haptic("rigid");
        if (wrongSaid < 2) { wrongSaid++; setHint(tx(openSide === "L" ? "wrongL" : "wrongR"), 4); }
      }
    };
    window.addEventListener("pointerdown", onDown, true);
    const onResize = () => { place(); fitArch(); };
    window.addEventListener("resize", onResize);

    // folded away or the screen locked: the breath sound stops; back again, the circle starts over from the left
    const onVis = () => {
      if (document.hidden) { hiddenAt = Date.now(); if (AC && AC.stopBreathGlide) AC.stopBreathGlide(); return; }
      if (!hiddenAt) return;
      const away = (Date.now() - hiddenAt) / 1000;
      hiddenAt = 0;
      if (away > 1.5 && phase === "flow" && gOn) {
        setHint(tx("resume"), 5);
        // let the light finish its way down to a lamp, then start a fresh circle on the left
        if (HALVES[hi][1]) { hT = 0; onHalf(hi === 0 ? 3 : 1); } // mid-inhale → straight to an exhale
      }
    };
    document.addEventListener("visibilitychange", onVis);

    const timers = [];
    function later(sec, fn) { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); timers.push(id); return id; }

    /* ---------------- per-frame nature */
    const P = W.params;
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.1, dt0);
      clock += dt;
      paint.clear();
      if (phase === "setup") { styleVerses(dt); return; }
      if (!plan) return;
      e += dt;
      if (phase !== "after") ctx.addTime(dt);
      place();
      const day = (W.daylight ? W.daylight() : 0.5) > 0.35;
      const hy = W.horizonY();

      // the breath along the arch
      if (gOn) {
        hT += dt;
        const d = halfDur();
        if (hT >= d) {
          hT -= d;
          const nx = (hi + 1) % 4;
          // the light touched the water by a lamp: a ring
          const [sd, inh] = HALVES[hi];
          if (!inh) W.ripple(sd === "L" ? -A : A, Z, 0.55);
          // the flow ends after a whole circle, back at the left light
          if (nx === 0 && flowT >= plan.flow) { toRelease(); }
          else onHalf(nx);
        }
        if (gOn) {
          const [, , s0, s1] = HALVES[hi];
          S = lerp(s0, s1, ease(hT / d));
        }
        amp = lerp(amp, 1, dt * 0.9);
      } else amp = lerp(amp, 0, dt * (phase === "enter" ? 2 : 0.4));
      Yb = lerp(Y0 + 0.2, Y1, phase === "enter" ? 0 : 1);
      // the light itself: it wakes on the left lamp during the entry, rests there after the flow
      const wake = phase === "enter" ? clamp01((e - plan.enter * 0.55) / (plan.enter * 0.4)) : 1;
      if (phase === "enter") S = -1;
      const lx = A * S, ly = archY(S) * (gOn ? 1 : amp) + Y0 * (gOn ? 0 : 1 - amp);
      const cu = (S + 1) / 2;
      const col = mix3(COOL, WARM, cu);
      lightK = lerp(lightK, phase === "after" ? 0.15 : phase === "release" ? 0.3 : wake * (0.7 + 0.3 * amp), dt * 1.2);
      W.snap("orb", [lx, ly, Z, 0.09]);
      W.snap("orbCol", [col[0], col[1], col[2], lightK * 0.8]);
      P.orbGlint = lightK * 0.9;

      // the trail: a long exposure of one circle
      if (gOn || phase === "release") trailPts.push({ x: lx, y: ly, t: clock, c: cu });
      const fade = halfDur() * 4.4;
      while (trailPts.length && clock - trailPts[0].t > fade) trailPts.shift();
      const TP = trailPts.map((q) => ({ p: toScr(q.x, q.y), r: toScr(q.x, -q.y), a: Math.pow(1 - (clock - q.t) / fade, 1.6), c: q.c }));
      paint.trail(TP, { hy, time: clock, k: phase === "after" ? Math.max(0, 1 - e / 3) : 1, day });
      // a dotted arch shows the way for the first circles, then lets go
      const gk = phase === "enter" ? wake * 0.8 : phase === "flow" ? clamp01(1 - (cycles - 2) / 2) * 0.8 : 0;
      if (gk > 0.01) {
        const D = [];
        for (let i = 0; i <= 28; i++) { const s = -1 + i / 14; D.push({ p: toScr(A * s, archY(s)), c: (s + 1) / 2, i }); }
        paint.guide(D, { k: gk, time: clock });
      }

      // the two lamps: the open side glows, the closed one dims
      const ph = gOn ? HALVES[hi][0] : null;
      for (const sd of ["L", "R"]) {
        const want = phase === "enter" ? 0.55 : !gOn ? (phase === "after" ? 0.6 : 0.7) : ph === sd ? 1 : 0.3;
        open[sd] = lerp(open[sd], want, dt * 1.6);
        flare[sd] = Math.max(0, flare[sd] - dt * 1.1);
        const x = sd === "L" ? -A : A;
        const p = toScr(x, 0.04), r = toScr(x, -0.06);
        const sc = p ? clamp((W.params.focal || 1.2) * innerHeight / Z / 90, 0.6, 2) : 1;
        const askPulse = ask === "" ? 0.25 + 0.25 * Math.sin(clock * 3) : 0;
        paint.lamp(p, r, sc, clamp01(open[sd] + flare[sd] * 0.5 + askPulse) * (phase === "enter" ? clamp01(e / 3) : 1), sd === "L" ? COOL : WARM, flare[sd], day, hy, clock);
      }

      // the place calms over the session; the real day stays
      const prog = phase === "flow" ? clamp01(flowT / plan.flow) : phase === "enter" ? 0 : 1;
      const calm = ease(Math.min(1, prog * 1.15));
      W.set("chop", lerp(base.chop, 0.07, calm));
      W.set("wind", lerp(base.wind, 0.05, calm));
      W.set("mist", lerp(base.mist, Math.min(base.mist, 0.05), calm));
      W.set("rain", 0); W.set("snow", 0);
      AMB.duck(0.45 + prog * 0.25);

      if (phase === "enter") {
        if (e >= plan.enter) toFlow();
      } else if (phase === "flow") {
        flowT += dt;
        if (flowT >= plan.flow + halfDur() * 4 + 1) toRelease();
      } else if (phase === "release") {
        if (e >= plan.exit) { say(""); toAfter(); }
      }
    };
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.dataset.riteTap = "";
      paint.destroy();
      [word, line, hint, cv].forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.snap("orbCol", [1, 0.86, 0.66, 0]);
      P.orbGlint = 0;
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }
    renderSetup();
    // test hook: lets a recording see where the story is
    return {
      destroy: cleanup,
      _debug: () => ({ phase, e, hi, hT, S, cycles, flowT, plan, taps, right, freeBefore, freeAfter, A }),
    };
  });
})();
