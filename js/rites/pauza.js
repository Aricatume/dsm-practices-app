/* Rite: the pause after the out-breath (catalog: pauza-posle-vydoha) — «Вода стекленеет» / "The water turns to glass".
 * At the end of every calm out-breath there is a short silence: the air has gone out, the in-breath has not begun.
 * Nobody makes it; it is found. The rite is built around noticing it, never holding it.
 *   in    — three slow out-breaths, longer than the in-breath (the approved soft breath sound leads them); then let go
 *   find  — the out-breath has ended → touch the water and keep the finger there: under it the water turns to glass,
 *           the wind drops and the world goes quiet (the ambience fades to near silence). The in-breath came by
 *           itself → let go: a ring rises from the bottom, and the pause sinks as a pebble — its size is its length.
 *   flow  — don't start the in-breath yourself: let it come up out of the pause ("the bottom of the cycle")
 *   out   — one deep breath in, a slow breath out, open the eyes
 * How the pause is read (always with a fallback):
 *   in the hand  — a finger (or the Space key) held for exactly the silence; works with closed eyes: the silence of
 *                  the world and a soft tick are the feedback;
 *   on the belly — the phone lies on the belly, screen up: the accelerometer's breathing swing flattens at the end of
 *                  the out-breath (the plateau where nothing moves); the side where plateaus are longer is the
 *                  out-breath's end, so it does not matter which way the phone lies;
 *   neither      — the lake goes stiller by itself; nothing paces the breath (the catalog: let it breathe on its own).
 * Safety (catalog, error of the first kind): a pause that has to be held is not this pause. Held past 12 s →
 * "don't hold — let the in-breath come"; past 25 s it is let go for you and counted as a hold, not a pause.
 * The ending is honest: the median pause in "find" against "flow"; longer by itself, or the same — both are answers. */
(function () {
  "use strict";
  const ID = "pauza-posle-vydoha";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const median = (a) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const LONG = 12, HELD = 25, MIN_PAUSE = 0.3;

  const TX = window.DSMRiteText_pauza || {};

  /* ---------------- the belly: low-passed gravity on the axis that moves most (as in soft / coherent breathing) */
  function bellySensor() {
    const C = { ok: false, n: 0, sig: 0, std: 0, still: false, offs: [] };
    let lp = null, base = null, last = null, jerk = 0, ax = 0;
    const vr = [0, 0, 0];
    C.feed = (x, y, z) => {
      if (x == null || !isFinite(x)) return;
      const a = [x, y, z];
      if (!lp) { lp = a.slice(); base = a.slice(); }
      if (last) jerk = jerk * 0.95 + Math.hypot(x - last[0], y - last[1], z - last[2]) * 0.05;
      last = a;
      for (let i = 0; i < 3; i++) {
        lp[i] += (a[i] - lp[i]) * 0.08;
        base[i] += (lp[i] - base[i]) * 0.0016;
        const d = lp[i] - base[i];
        vr[i] = vr[i] * 0.997 + d * d * 0.003;
      }
      for (let i = 0; i < 3; i++) if (vr[i] > vr[ax] * 1.6) ax = i;
      C.sig = lp[ax] - base[ax];
      C.std = Math.sqrt(vr[ax]);
      C.still = jerk < 0.22;
      C.n++;
      C.ok = C.n > 30;
    };
    C.start = () => {
      const h = (ev) => { const g = ev.accelerationIncludingGravity; if (g && g.x != null) C.feed(g.x, g.y, g.z); };
      window.addEventListener("devicemotion", h);
      C.offs.push(() => window.removeEventListener("devicemotion", h));
      const tg = window.Telegram && window.Telegram.WebApp;
      try {
        if (tg && tg.initData && tg.Accelerometer && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0")) {
          tg.Accelerometer.start({ refresh_rate: 60 }, () => {});
          const th = () => C.feed(tg.Accelerometer.x * 9.81, tg.Accelerometer.y * 9.81, tg.Accelerometer.z * 9.81);
          tg.onEvent("accelerometerChanged", th);
          C.offs.push(() => { try { tg.offEvent("accelerometerChanged", th); tg.Accelerometer.stop(); } catch (_) {} });
        }
      } catch (_) {}
    };
    C.stop = () => { C.offs.splice(0).forEach((f) => { try { f(); } catch (_) {} }); };
    return C;
  }
  function askMotion() {
    try {
      const DME = window.DeviceMotionEvent;
      if (DME && typeof DME.requestPermission === "function") DME.requestPermission().catch(() => {});
    } catch (_) {}
  }

  /* ---------------- plateaus of a breathing signal.
   * Turning points with hysteresis; while the signal lies within a narrow band of the current extreme, it is "flat".
   * Each extreme reports how long it stayed flat; the side whose flats are longer is the end of the out-breath. */
  function plateaus() {
    const T = { dir: 0, ext: null, extT: 0, lastVal: null, lastT: -9, swing: 0, flatFrom: null, flatTo: 0, dwell: { top: [], bottom: [] }, side: null };
    T.feed = (v, t, thr, on) => {
      if (T.ext == null) { T.ext = v; T.extT = t; T.lastVal = v; return; }
      const band = Math.max(thr * 0.55, T.swing * 0.14);
      const toward = T.dir >= 0 ? v >= T.ext - band : v <= T.ext + band;
      if (toward) { if (T.flatFrom == null) T.flatFrom = t; T.flatTo = t; }
      else if (T.flatFrom != null && t - T.flatTo > 0.25) T.flatFrom = null;
      const turn = (kind) => {
        const dwell = T.flatFrom != null ? Math.max(0, T.flatTo - T.flatFrom) : 0;
        T.swing = T.swing ? lerp(T.swing, Math.abs(T.ext - T.lastVal), 0.35) : Math.abs(T.ext - T.lastVal);
        const L = T.dwell[kind]; L.push(dwell); if (L.length > 8) L.shift();
        if (T.dwell.top.length >= 3 && T.dwell.bottom.length >= 3) T.side = median(T.dwell.top) > median(T.dwell.bottom) ? "top" : "bottom";
        on(kind, dwell);
        T.lastVal = T.ext; T.lastT = T.extT; T.flatFrom = null;
      };
      if (T.dir >= 0) {
        if (v > T.ext) { T.ext = v; T.extT = t; }
        else if (T.ext - v > thr && T.extT - T.lastT > 0.6) { turn("top"); T.dir = -1; T.ext = v; T.extT = t; }
      }
      if (T.dir < 0) {
        if (v < T.ext) { T.ext = v; T.extT = t; }
        else if (v - T.ext > thr && T.extT - T.lastT > 0.6) { turn("bottom"); T.dir = 1; T.ext = v; T.extT = t; }
      }
    };
    /** is the signal lying flat right now at the out-breath's end? (seconds flat, or 0) */
    T.liveFlat = (t) => {
      if (!T.side || T.flatFrom == null || t - T.flatTo > 0.2) return 0;
      const atSide = T.dir >= 0 ? "top" : "bottom";
      return atSide === T.side ? t - T.flatFrom : 0;
    };
    return T;
  }

  const STYLE = `
.rite-pz .pz-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-pz .pz-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-pz .pz-foot { position: relative; z-index: 4; }
.pz-say { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 24px; transition: opacity 1.6s; }
.pz-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); font-size: clamp(17px, 4.9vw, 22px); white-space: normal; text-wrap: balance; max-width: 22em; margin: 0 auto; }
.pz-hint { position: fixed; left: 0; right: 0; top: 160px; z-index: 3; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.35), var(--shadow-text); transition: opacity 1s; }
.pz-water { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 2; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n && window.DSMi18n.riteText ? window.DSMi18n.riteText(ID, TX, lang) : Object.assign({}, TX.en, TX[lang]);
    const tx = (k, vars) => String(T[k] != null ? T[k] : (TX.en && TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!document.getElementById("pz-style")) {
      const st = document.createElement("style");
      st.id = "pz-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_pz_v1", []);
    const last = history[history.length - 1];
    const cfg = Object.assign({ phone: "hand", eyes: false }, ls.get("dsm_pz_cfg", {}));
    if (!["hand", "belly"].includes(cfg.phone)) cfg.phone = "hand";
    const CYCLE = { phone: ["hand", "belly"], eyes: [false, true] };
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_pz_demo", 0)) || 0; // recording aid: seconds for the whole session

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, base = null, said = {};
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    // reading the pause
    let mode = "hand", belly = null, bellySaid = false, pid = null, keyDown = false, lastInput = 0;
    const pl = plateaus();
    let sign = 1;
    // the pause in progress: { t0, x, z, src }
    let pause = null, longSaid = false;
    const pauses = { find: [], flow: [] };
    let held = 0;
    // the guide breaths of the opening
    let guide = null;
    // the scene
    let fpos = null, glass = 0, calm = 0, fade = 0, hush = 0;
    const rings = [], pebbles = [];
    let shapes = [];

    scr.classList.add("rite", "rite-pz");
    scr.insertAdjacentHTML("beforeend", `
      <div class="pz-top layer">
        <div class="pz-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer pz-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".pz-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const line = mk("pz-say", `<div class="s-a"></div>`);
    const hint = mk("pz-hint");
    const cv = document.createElement("canvas");
    cv.className = "pz-water";
    document.body.appendChild(cv);
    const g2 = cv.getContext("2d");
    let dpr = 1;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    };
    fit();

    // the pebbles a pause leaves on the bottom: real stones from the same renderer as everywhere in the app
    function prepareStones() {
      if (!window.DSMStones || shapes.length) return;
      const mins = ["river", "quartz", "slate", "river", "granite", "basalt", "river", "quartz"];
      shapes = mins.map((m, i) => {
        const img = new Image();
        img.src = window.DSMStones.renderStone({ seed: 5300 + i * 7, w: 64, h: Math.round(40 + (i % 3) * 6), mineral: m, wet: 0.7, flat: 0.75, dpr: 1.5, light: [-0.4, -0.65, 0.66] });
        return img;
      });
    }

    function placeLine() {
      const hy = W.horizonY();
      const ly = clamp(hy - 120, 70, window.innerHeight * 0.38);
      line.style.top = `${ly}px`;
      hint.style.top = `${Math.min(ly + 66, hy - 34)}px`;
    }
    function surface(el, text) {
      const a = el.querySelector(".s-a");
      text = text || "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      const show = () => {
        a.textContent = text;
        if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 1200, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
      if (!a.textContent || !el.animate) { show(); return; }
      const out = el.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-14px) scale(1.03)", filter: "blur(6px)" }], { duration: 700, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => { if (!alive) return; out.cancel(); show(); };
    }
    function say(text, sec) {
      surface(line, text);
      if (sec) later(sec, () => { if (line.dataset.t === text) surface(line, ""); });
    }
    function setHint(text, sec) {
      if (hint.dataset.t === (text || "")) return;
      hint.dataset.t = text || "";
      hint.style.opacity = "0";
      setTimeout(() => { if (!alive) return; hint.textContent = text || ""; hint.style.opacity = text ? "1" : "0"; }, hint.textContent ? 700 : 0);
      if (text && sec) later(sec, () => hint.dataset.t === text && setHint(""));
    }
    const timers = [];
    function later(sec, fn) { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); timers.push(id); return id; }

    /* ---------------- the opening: the practice rises out of the lake */
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    const num1 = (v) => { try { return v.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }); } catch (_) { return v.toFixed(1); } };
    function optWord(key) {
      const v = cfg[key];
      const label = key === "phone" ? tx(`phone_${v}`) : tx(v ? "eyes_closed" : "eyes_open");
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
    let verseEls = [], rose = new WeakSet(), autoRise = null, userTouched = false;
    function renderVerses() {
      const v = (cls, html) => `<div class="wv ${cls}">${html}</div>`;
      const long = !inProgram;
      const lastLine = last ? (last.n && last.m ? tx("last", { when: whenText(last.ts), n: last.n, m: num1(last.m) }) : tx("lastPlain", { when: whenText(last.ts) })) : "";
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx("sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${long ? v("", `<p>${esc(typo(tx("v1")))}</p>`) : ""}
        ${v("", `<p>${esc(typo(tx("v2")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v3")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v4")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(tx("safe")))}</p>`)}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${esc(tx("phoneLead"))} ${optWord("phone")} · ${esc(tx("eyesLead"))} ${optWord("eyes")}</p>`)}
        ${lastLine ? v("", `<p class="wv-quiet">${esc(lastLine)}</p>`) : ""}
        ${v("wv-noise", `<p>${esc(typo(tx("noise")))}</p><div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        if (k === "phone" && cfg.phone === "belly") askMotion(); // iOS asks inside a real tap
        ls.set("dsm_pz_cfg", cfg);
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
      ui.verses.style.pointerEvents = "none";
      ui.verses.classList.add("pz-gone");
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
      const go = ctx.stoneEl({ seed: 2131, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- timing (catalog: in 30 s · find 2 min · let it come 2 min · out 30 s), fitted to the step */
    function makePlan() {
      const total = demo || ctx.stepSec || 300;
      const k = total / 300;
      return { total, enter: Math.max(18, 30 * k), find: Math.max(30, 120 * k), flow: Math.max(30, 120 * k), exit: Math.max(14, 30 * k) };
    }

    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      prepareStones();
      if (cfg.eyes) ctx.setEyes(true);
      document.documentElement.dataset.riteTap = "1";
      AMB.duck(0.35);
      const P = W.params;
      const pick = (k, d) => (P[k + "T"] != null ? P[k + "T"] : P[k] != null ? P[k] : d);
      base = { chop: clamp(pick("chop", 0.5), 0.2, 1.3), wind: clamp(pick("wind", 0.3), 0.1, 1), mist: clamp(pick("mist", 0.1), 0, 0.6) };
      if (cfg.phone === "belly") { askMotion(); belly = bellySensor(); belly.start(); mode = "belly"; }
      else mode = "hand";
      ctx.track("pz_start", { phone: cfg.phone, eyes: cfg.eyes ? 1 : 0, program: inProgram ? 1 : 0 });
      setTimeout(() => { if (alive) toEnter(); }, 900);
    }
    function setPhase(p) { phase = p; e = 0; }
    const ROUND = { enter: "r0", find: "r1", flow: "r2", exit: "r3" };
    function roundText() {
      const n = pauses.find.length + pauses.flow.length;
      ui.round.textContent = ROUND[phase] ? tx(ROUND[phase]) + ((phase === "find" || phase === "flow") && n ? ` · ${n}` : "") : "";
    }

    /* the opening: three slow out-breaths, longer than the in-breath, led by the soft breath sound; then let go */
    function toEnter() {
      setPhase("enter");
      roundText();
      placeLine();
      const cyc = Math.min(10, (plan.enter - 4) / 3);
      guide = { n: 0, cyc, inn: cyc * 0.4, t: 0, half: "" };
      say(tx("in1"));
    }
    function guideStep(dt) {
      if (!guide) return;
      guide.t += dt;
      const { cyc, inn } = guide;
      if (guide.n >= 3) return;
      const u = guide.t - guide.n * cyc;
      if (guide.half !== "in" && u >= 0 && u < inn) {
        guide.half = "in";
        if (guide.n === 0) later(2.2, () => phase === "enter" && say(tx("inIn")));
        else say(tx("inIn"));
        if (ctx.soundOn() && AC && AC.playBreath) AC.playBreath({ inhale: true, dur: inn * 0.95, level: 0.2, warmth: 0.6, fill: 0.88 });
        SN.haptic("light");
      } else if (guide.half !== "ex" && u >= inn && u < cyc) {
        guide.half = "ex";
        say(tx("inEx"));
        if (ctx.soundOn() && AC && AC.playBreath) AC.playBreath({ inhale: false, dur: (cyc - inn) * 0.92, level: 0.22, warmth: 0.62, even: true, fill: 0.92 });
        const p = fpos || [0, 3];
        W.ripple(p[0], p[1], 0.35);
      } else if (u >= cyc) {
        guide.n++; guide.half = "";
        if (guide.n >= 3) { say(tx("in3")); }
      }
    }
    function toFind() {
      setPhase("find");
      roundText();
      guide = null;
      say(tx(mode === "belly" ? "belly1" : "hand1"));
      later(plan.find * 0.2, () => phase === "find" && say(tx("f1"), plan.find * 0.18));
      later(plan.find * 0.42, () => phase === "find" && say(tx("f2"), plan.find * 0.18));
      later(plan.find * 0.64, () => phase === "find" && say(tx("f3"), plan.find * 0.16));
      later(plan.find * 0.84, () => phase === "find" && say(tx("f4")));
    }
    function toFlow() {
      setPhase("flow");
      roundText();
      say(tx("p1"), plan.flow * 0.22);
      later(plan.flow * 0.26, () => phase === "flow" && say(tx("p2"), plan.flow * 0.2));
      later(plan.flow * 0.5, () => phase === "flow" && say(tx("p3"), plan.flow * 0.2));
      later(plan.flow * 0.74, () => phase === "flow" && say(tx("p4")));
    }
    function toExit() {
      if (pause) endPause(false);
      setPhase("exit");
      roundText();
      setHint("");
      say(tx("x1"));
      if (ctx.soundOn() && AC && AC.playBreath) AC.playBreath({ inhale: true, dur: Math.min(5, plan.exit * 0.25), level: 0.22, warmth: 0.6, fill: 0.9 });
      later(plan.exit * 0.3, () => {
        if (phase !== "exit") return;
        say(tx("x2"));
        if (ctx.soundOn() && AC && AC.playBreath) AC.playBreath({ inhale: false, dur: Math.min(8, plan.exit * 0.4), level: 0.22, warmth: 0.62, even: true, fill: 0.92 });
      });
      later(plan.exit * 0.72, () => { if (phase !== "exit") return; say(tx("x3")); if (document.documentElement.dataset.blackout === "true") ctx.setEyes(false); });
    }
    function result() {
      const a = pauses.find.map((p) => p.d), b = pauses.flow.map((p) => p.d);
      const all = a.concat(b);
      if (all.length < 2) return null;
      const R = { n: all.length, m: median(all), a: a.length >= 3 ? median(a) : null, b: b.length >= 3 ? median(b) : null };
      return R;
    }
    function toAfter() {
      setPhase("after");
      roundText();
      const R = result();
      say(tx("after1"));
      let own;
      if (R && R.a && R.b) own = R.b >= R.a * 1.25 ? tx("sumLonger", { a: num1(R.a), b: num1(R.b) }) : tx("sumSame", { a: num1(R.a), b: num1(R.b) });
      else if (R) own = tx("sumN", { n: R.n, m: num1(R.m) });
      else own = tx("sumQuiet");
      later(5, () => phase === "after" && say(own));
      if (R && R.a && R.b) later(11, () => phase === "after" && say(tx("sumN", { n: R.n, m: num1(R.m) })));
      if (held) later(R && R.a && R.b ? 17 : 11, () => phase === "after" && say(tx("sumHeld", { n: held })));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), mode, n: R ? R.n : 0, m: R ? +R.m.toFixed(2) : null, a: R && R.a ? +R.a.toFixed(2) : null, b: R && R.b ? +R.b.toFixed(2) : null, held, program: inProgram ? 1 : 0 });
      ls.set("dsm_pz_v1", history.slice(-60));
      ctx.track("pz_done", { mode, n: R ? R.n : 0, held });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 2132, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- the pause itself */
    const counting = () => phase === "find" || phase === "flow";
    function startPause(x, y, src) {
      if (pause || !["enter", "find", "flow", "exit"].includes(phase)) return;
      let wp = x != null ? W.screenToWater(x, Math.max(y, W.horizonY() + 24)) : null;
      if (!wp) wp = fpos || [0, 3];
      pause = { t0: clock, x: wp[0], z: wp[1], src };
      longSaid = false;
      lastInput = clock;
      SN.haptic("soft");
      if (window.DSMTouch && src === "hand") { try { window.DSMTouch.tap("water", { size: 0.25 }); } catch (_) {} }
      if (hint.dataset.t === tx("noTouch")) setHint("");
    }
    function endPause(auto) {
      if (!pause) return;
      const d = clock - pause.t0;
      const p = pause;
      pause = null;
      lastInput = clock;
      if (d < MIN_PAUSE) return; // a tap, not a pause
      // the in-breath rises from the bottom: a ring goes out from where the water was glass
      rings.push({ x: p.x, z: p.z, born: clock, r0: glassR(d) });
      W.ripple(p.x, p.z, 0.45 + 0.1 * Math.min(4, d));
      SN.haptic("light");
      if (auto || d >= HELD) { held++; setHint(tx("held"), 6); return; }
      if (!counting()) return;
      const rec = { d, at: clock };
      pauses[phase].push(rec);
      roundText();
      // the pause lies down on the bottom as a pebble: its size is its length
      if (shapes.length && pebbles.length < 48) {
        const i = pauses.find.length + pauses.flow.length;
        const a = i * 2.39996, rr = 0.08 + 0.05 * Math.sqrt(i);
        const c = fpos || [p.x, p.z];
        pebbles.push({ x: c[0] + Math.cos(a) * rr * 1.6, z: c[1] + Math.sin(a) * rr, sx: p.x, sz: p.z, born: clock, size: 0.05 + 0.032 * Math.min(6, d), img: shapes[i % shapes.length], rot: (i * 1.3) % (Math.PI * 2), seed: i });
      }
      if (pauses.find.length + pauses.flow.length === 1) later(1.2, () => setHint(tx("first"), 6));
    }
    const glassR = (d) => 0.16 + 0.5 * (1 - Math.exp(-d / 2.2));

    // the finger: held for exactly the silence
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".pz-top, .pz-foot, .stone, button, a, input, .whm-verses:not(.pz-gone)");
    const onDown = (ev) => {
      if (!alive || pid != null || skip(ev)) return;
      if (!["enter", "find", "flow", "exit"].includes(phase)) return;
      pid = ev.pointerId;
      if (mode === "belly") { mode = "hand"; if (belly) { belly.stop(); belly = null; } setHint(""); }
      startPause(ev.clientX, ev.clientY, "hand");
    };
    const onUp = (ev) => { if (ev.pointerId !== pid) return; pid = null; if (pause && pause.src === "hand") endPause(false); };
    const onKey = (ev) => {
      if (ev.code !== "Space" || ev.repeat || !["enter", "find", "flow", "exit"].includes(phase)) return;
      ev.preventDefault();
      if (ev.type === "keydown" && !keyDown) { keyDown = true; if (mode === "belly") { mode = "hand"; if (belly) { belly.stop(); belly = null; } } startPause(null, null, "hand"); }
      else if (ev.type === "keyup" && keyDown) { keyDown = false; if (pause && pause.src === "hand") endPause(false); }
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    const onResize = () => { fit(); placeLine(); fpos = null; };
    window.addEventListener("resize", onResize);
    const onVis = () => {
      if (document.hidden) { if (pause) { pause = null; } pid = null; keyDown = false; if (AC && AC.stopBreathGlide) AC.stopBreathGlide(); }
    };
    document.addEventListener("visibilitychange", onVis);

    /* ---------------- drawing: the glass, the rings, the pebbles on the bottom */
    function proj(x, y, z) { return W.waterToScreen(x, y, z); }
    function ringPath(cx, cy, cz, r, wob) {
      g2.beginPath();
      let first = true;
      for (let s = 0; s <= 96; s++) {
        const a = (s / 96) * Math.PI * 2;
        const w = 1 + (wob || 0) * Math.sin(a * 6 + clock * 0.9);
        const p = proj(cx + Math.cos(a) * r * w, cy, cz + Math.sin(a) * r * w);
        if (!p) { first = true; continue; }
        if (first) { g2.moveTo(p[0], p[1]); first = false; } else g2.lineTo(p[0], p[1]);
      }
    }
    function thickAt(cx, cz, r) {
      const near = proj(cx, 0, cz - r), far = proj(cx, 0, cz + r);
      return near && far ? clamp((near[1] - far[1]) / 70, 0.6, 2.2) : 1;
    }
    function draw() {
      const w = innerWidth, h = innerHeight;
      g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      g2.clearRect(0, 0, w, h);
      if (fade < 0.005) return;
      const day = W.daylight();
      const col = day > 0.5 ? "255,252,244" : "226,236,255";
      const DEEP = 0.32;

      // pebbles: first sinking through the water from where the pause was, then lying on the bottom
      for (const pb of pebbles) {
        const age = clock - pb.born;
        const u = ease(age / 3.2);
        const x = lerp(pb.sx, pb.x, u), z = lerp(pb.sz, pb.z, u);
        const y = -DEEP * Math.min(1, age / 2.6) * (0.4 + 0.6 * u);
        const P0 = proj(x, y, z), P1 = proj(x + pb.size, y, z);
        if (!P0 || !P1 || !pb.img.complete || !pb.img.naturalWidth) continue;
        const sw = Math.abs(P1[0] - P0[0]) * 2;
        const sh = sw * (pb.img.naturalHeight / pb.img.naturalWidth) * 0.62;
        // the water above bends the light: the stone sways a little, and the deeper it lies the more of the sky it loses
        const sway = (reduce ? 0 : Math.sin(clock * 0.9 + pb.seed * 1.7) * sw * 0.03) * (1 - glass * 0.85);
        g2.save();
        g2.globalAlpha = fade * (0.32 + 0.28 * day) * clamp01(age * 1.4) * (1 - 0.3 * Math.min(1, age / 2.6));
        g2.translate(P0[0] + sway, P0[1]);
        g2.rotate(Math.sin(pb.rot) * 0.25);
        g2.drawImage(pb.img, -sw / 2, -sh / 2, sw, sh);
        g2.restore();
      }

      // the glass: where the finger rests, the water is a mirror and its edge is a hair-thin line of light
      if (pause) {
        const d = clock - pause.t0;
        const r = glassR(d);
        const a = fade * clamp01(d / 0.6) * (d > LONG ? Math.max(0.35, 1 - (d - LONG) / 10) : 1);
        const P = proj(pause.x, 0, pause.z);
        if (P) {
          const Pr = proj(pause.x + r, 0, pause.z);
          const rad = Pr ? Math.abs(Pr[0] - P[0]) : 40;
          g2.save();
          g2.translate(P[0], P[1]);
          g2.scale(1, clamp(thickAt(pause.x, pause.z, r) / 2.6, 0.18, 0.6));
          const sheen = g2.createRadialGradient(0, 0, rad * 0.1, 0, 0, rad);
          sheen.addColorStop(0, `rgba(${col},${(0.13 * a).toFixed(3)})`);
          sheen.addColorStop(0.85, `rgba(${col},${(0.07 * a).toFixed(3)})`);
          sheen.addColorStop(1, `rgba(${col},0)`);
          g2.fillStyle = sheen;
          g2.beginPath(); g2.arc(0, 0, rad, 0, Math.PI * 2); g2.fill();
          g2.restore();
        }
        const th = thickAt(pause.x, pause.z, r);
        ringPath(pause.x, 0, pause.z, r, 0.004);
        g2.strokeStyle = `rgba(${col},${(0.12 * a).toFixed(3)})`;
        g2.lineWidth = th * 5;
        g2.stroke();
        g2.strokeStyle = `rgba(${col},${(0.5 * a).toFixed(3)})`;
        g2.lineWidth = th * 0.7;
        g2.stroke();
      }
      // rings: the in-breath rising out of the pause
      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i];
        const age = clock - rg.born;
        if (age > 4.5) { rings.splice(i, 1); continue; }
        const r = rg.r0 + age * 0.42;
        const a = fade * Math.max(0, 1 - age / 4.5) * 0.85;
        const th = thickAt(rg.x, rg.z, r);
        ringPath(rg.x, 0, rg.z, r, 0.012);
        g2.strokeStyle = `rgba(${col},${(0.1 * a).toFixed(3)})`;
        g2.lineWidth = th * 4.5;
        g2.stroke();
        g2.strokeStyle = `rgba(${col},${(0.5 * a).toFixed(3)})`;
        g2.lineWidth = th * 0.8;
        g2.stroke();
      }
    }

    /* ---------------- per frame */
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.1, dt0);
      clock += dt;
      if (phase === "setup") { styleVerses(dt); return; }
      if (!plan) return;
      e += dt;
      if (phase !== "after") ctx.addTime(dt);
      if (!fpos) {
        const hy = W.horizonY();
        fpos = W.screenToWater(innerWidth * 0.5, clamp(hy + (innerHeight - hy) * 0.45, hy + 40, innerHeight - 170)) || [0, 3];
      }
      fade = lerp(fade, phase === "after" && e > 16 ? 0.7 : 1, dt * 0.6);
      if (phase === "enter") guideStep(dt);

      // the belly: the phone feels where the breath lies still
      const active = ["enter", "find", "flow", "exit"].includes(phase);
      if (mode === "belly" && belly) {
        if (!bellySaid && e > 6 && phase === "find") {
          if (belly.ok && belly.still) { bellySaid = true; setHint(tx("bellyOk"), 5); }
          else if (belly.ok && !belly.still && e > 9) { bellySaid = true; setHint(tx("shaky"), 7); }
          else if (e > 11 && !belly.ok) { bellySaid = true; setHint(tx("bellyNo"), 8); belly.stop(); belly = null; mode = "hand"; }
        }
        if (belly && belly.ok && belly.still && active) {
          const thr = Math.max(0.006, belly.std * 0.45);
          pl.feed(sign * belly.sig, clock, thr, () => {});
          lastInput = clock;
          const flat = pl.liveFlat(clock);
          if (flat > 0.35 && !pause) { startPause(null, null, "belly"); if (pause) pause.t0 = clock - flat; }
          else if (!flat && pause && pause.src === "belly") endPause(false);
        }
      }
      if (counting() && !pause && clock - lastInput > 22 && !said.noTouch && mode === "hand") { said.noTouch = 1; setHint(tx("noTouch"), 9); }

      // a pause that is being held, not found
      if (pause) {
        const d = clock - pause.t0;
        if (d > LONG && !longSaid) { longSaid = true; setHint(tx("long"), 7); SN.haptic("light"); }
        if (d > HELD) { pid = null; keyDown = false; endPause(true); }
      }

      // the world: glass and silence while the pause lasts; over the session the lake grows stiller anyway
      glass = lerp(glass, pause ? 1 : 0, dt * (pause ? 3.2 : 1.6));
      const prog = phase === "enter" ? 0.08 * e / plan.enter : phase === "find" ? 0.08 + 0.3 * e / plan.find : phase === "flow" ? 0.38 + 0.3 * e / plan.flow : 0.68;
      calm = lerp(calm, ease(prog), dt * 0.4);
      const chop = lerp(base.chop, base.chop * 0.35, calm);
      W.set("chop", lerp(chop, 0.015, glass));
      W.set("wind", lerp(lerp(base.wind, 0.08, calm), 0.01, glass));
      W.set("mist", lerp(base.mist, Math.min(base.mist, 0.08), calm));
      W.set("rain", 0); W.set("snow", 0);
      const want = 0.35 + calm * 0.25 + glass * (0.93 - 0.35 - calm * 0.25);
      if (Math.abs(want - hush) > 0.02) { hush = want; AMB.duck(hush); }
      line.style.opacity = (1 - glass * 0.55).toFixed(3);
      draw();

      if (phase === "enter") { if (e >= plan.enter) toFind(); }
      else if (phase === "find") { if (e >= plan.find && !pause) toFlow(); else if (e >= plan.find + 15) toFlow(); }
      else if (phase === "flow") { if (e >= plan.flow && !pause) toExit(); else if (e >= plan.flow + 15) toExit(); }
      else if (phase === "exit") { if (e >= plan.exit) { say(""); toAfter(); } }
    };
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.dataset.riteTap = "";
      if (belly) belly.stop();
      [line, hint, cv].forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }
    renderSetup();
    // test hooks: a recording can hold and release the pause, and feed a belly signal without a phone
    return {
      destroy: cleanup,
      _debug: () => ({ phase, e, mode, pauses, held, glass, calm, fpos, plan, pause, result: result(), pebbles: pebbles.length }),
      _hold: (on, x, y) => { if (on) startPause(x != null ? x : null, y != null ? y : null, "hand"); else endPause(false); },
      _belly: (x, y, z) => { if (!belly) { belly = bellySensor(); mode = "belly"; } belly.feed(x, y, z); },
    };
  });
})();
