/* Rite: holding one sound (catalog: uderzhanie-zvuka) — «Узор звука» / "The sound's figure".
 * Focused attention on one steady sound: hold it, notice the slip, hear it again. The return is the training.
 *   The metaphor is a real thing: a steady sound makes what floats on water gather into a figure (cymatics, Chladni),
 *   and every pitch has its own. Here lights float on the lake: while the sound is held they drift into its figure.
 *   The lake cannot read a mind and does not pretend to: the figure grows with the time since your last touch.
 *   A touch anywhere (blind) = "I drifted, I'm back": the lights scatter a little and the sound comes back clear, right now.
 *   The sound (chosen by touching the word):
 *     drop / bowl / stream — made here; the longer it is held the quieter it gets, so hearing has to reach after it;
 *     mine — a real sound of the room (a clock, a fan, the rain): the microphone feels its pitch and pulse, the pitch
 *            chooses the figure, each tick runs through it as a ring. The app itself is silent then.
 *            No microphone: the same story without the pulse; touches still work.
 *   enter → three rounds of holding with silence between (the figure loosens) → the sound in the whole field
 *   (lights wake over the whole lake while the figure stays in the middle) → let go → the seconds before the first slip.
 * Nothing is recorded: only band levels are read, frame by frame. Journal: dsm_uz_v1. */
(function () {
  "use strict";
  const ID = "uderzhanie-zvuka";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const TX = window.DSMRiteText_uzor || {};
  const ROUNDS = 3;

  /* ---------------- the figure: a standing wave on a round piece of water.
   * ψ(r,θ) = J_n(k·r)·cos nθ + b·J_0(q·r); the lights slide down ψ² and come to rest where the water is still. */
  const RMAX = 24, RN = 480;
  const tables = {};
  function besselTable(n) {
    if (tables[n]) return tables[n];
    const T = new Float32Array(RN + 2), M = 64;
    for (let i = 0; i < RN + 2; i++) {
      const x = (i / RN) * RMAX;
      let s = 0;
      for (let j = 0; j < M; j++) { const a = ((j + 0.5) / M) * Math.PI; s += Math.cos(n * a - x * Math.sin(a)); }
      T[i] = s / M;
    }
    return (tables[n] = T);
  }
  const look = (T, x) => { const u = clamp((x / RMAX) * RN, 0, RN), i = u | 0; return T[i] + (T[i + 1] - T[i]) * (u - i); };
  function figure(n, k, b, q, turn) {
    const A = besselTable(n), B = besselTable(0);
    return (x, y) => {
      const r = Math.hypot(x, y);
      return look(A, k * r) * 2.4 * Math.cos(n * (Math.atan2(y, x) + turn)) + b * look(B, q * r);
    };
  }

  /* ---------------- sounds made here, written once into short buffers (nothing is downloaded) */
  const SR = 24000;
  function ring(d, at, f, dec, amp, rise) {
    const n = Math.min(Math.floor(dec * 7 * SR), d.length), i0 = Math.floor(at * SR), L = d.length;
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      ph += (2 * Math.PI * f * (1 + (rise || 0) * (1 - Math.exp(-t / 0.03)))) / SR;
      d[(i0 + i) % L] += Math.sin(ph) * amp * Math.exp(-t / dec) * Math.min(1, t / 0.0025);
    }
  }
  const MAKE = {
    // a drop into still water: the bubble's pitch rises as it closes; the banks answer, each time duller
    drop(c, v) {
      const b = c.createBuffer(1, SR * 3, SR), d = b.getChannelData(0), f = 620 * (1 + v * 0.035);
      ring(d, 0, f, 0.075, 0.5, 0.42);
      ring(d, 0.012, f * 2.1, 0.03, 0.12, 0.3);
      [[0.19, 0.2], [0.34, 0.13], [0.55, 0.085], [0.83, 0.05], [1.2, 0.03]].forEach(([t, a], i) => ring(d, t, f * (1.38 - i * 0.012), 0.09 + i * 0.03, a, 0.02));
      return b;
    },
    // a bowl: a few inharmonic partials, each a close pair, so the tone slowly beats as it fades
    bowl(c) {
      const b = c.createBuffer(1, SR * 12, SR), d = b.getChannelData(0);
      [[262, 2.6, 0.3], [709, 1.5, 0.12], [1318, 0.7, 0.04]].forEach(([f, dec, a], i) => {
        ring(d, 0, f, dec, a, 0);
        ring(d, 0, f + 0.55 + i * 0.4, dec, a * 0.7, 0);
      });
      for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, i / (SR * 0.02)) * Math.min(1, (d.length - i) / (SR * 0.5));
      return b;
    },
    // a stream is not noise but thousands of small bubbles, each ringing at its own size; the end runs into the start
    stream(c) {
      const len = 11, b = c.createBuffer(1, SR * len, SR), d = b.getChannelData(0);
      for (let i = 0; i < 900; i++) {
        const u = Math.random(), f = 330 * Math.pow(5, u * u * 0.6 + Math.random() * 0.4);
        ring(d, Math.random() * len, f, 0.012 + 12 / f * (0.6 + Math.random()), 0.05 * Math.pow(400 / f, 0.7) * (0.3 + Math.random()), 0.1 + Math.random() * 0.25);
      }
      return b;
    },
  };
  // pitch → the figure's symmetry; the pause between events; how loud at full
  const SRC = {
    drop: { n: 5, every: 3.4, gain: 0.34, tail: 0.9 },
    bowl: { n: 4, every: 11, gain: 0.4, tail: 3.6 },
    stream: { n: 7, every: 0, gain: 0.85, tail: 1 },
  };

  /* ---------------- the ear: band levels of the room (nothing is kept) */
  async function openEar() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
    let stream, ac;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (_) { return null; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      ac.resume().catch(() => {});
    } catch (_) { stream.getTracks().forEach((t) => t.stop()); return null; }
    const an = ac.createAnalyser();
    an.fftSize = 2048;
    an.smoothingTimeConstant = 0;
    ac.createMediaStreamSource(stream).connect(an);
    const fb = new Float32Array(an.frequencyBinCount), hz = ac.sampleRate / an.fftSize;
    const NB = 18, bands = [];
    for (let i = 0; i < NB; i++) {
      const lo = 110 * Math.pow(70, i / NB), hi = 110 * Math.pow(70, (i + 1) / NB);
      const a = Math.max(1, Math.floor(lo / hz));
      bands.push({ a, b: Math.max(a + 1, Math.ceil(hi / hz)), l: Math.log2(Math.sqrt(lo * hi)) });
    }
    const R = { level: -120, slow: null, tick: 0, ref: null, hold: -120, pitch: 0, pw: 0, silentFor: 0, foreign: false, learning: true };
    let since = 9, n = 0;
    R.read = (dt, muted) => {
      R.tick = 0; R.foreign = false;
      an.getFloatFrequencyData(fb);
      let P = 0, cw = 0;
      for (const B of bands) {
        let p = 0;
        for (let k = B.a; k < B.b; k++) p += Math.pow(10, (isFinite(fb[k]) ? Math.max(-140, fb[k]) : -140) / 10);
        P += p; cw += p * B.l;
      }
      const db = 10 * Math.log10(P + 1e-14);
      if (db < -132 || muted) return R; // the stream has not started yet, or our own tick is sounding
      if (++n < 4) { R.slow = db; R.hold = db; return R; }
      since += dt;
      R.level = db;
      // an event of the sound itself: a tick, a chime, a drop
      const over = db - R.slow;
      if (over > 6 && since > 0.18) { R.tick = clamp01((over - 3) / 16); since = 0; }
      R.slow += over * (1 - Math.exp(-dt / 0.5));
      R.hold = Math.max(R.hold - dt * 3, db);
      if (R.learning) {
        R.ref = R.ref == null ? R.hold : R.ref + (R.hold - R.ref) * (1 - Math.exp(-dt / 2.5));
        // the louder moments say more about the chosen sound than the quiet between them
        const w = Math.pow(10, db / 10) * dt;
        R.pw += w; R.pitch += (cw / P) * w;
      } else {
        R.silentFor = R.hold < R.ref - 9 ? R.silentFor + dt : 0;
        R.foreign = R.tick > 0 && db > R.ref + 13;
      }
      return R;
    };
    R.hzMean = () => (R.pw > 0 ? Math.pow(2, R.pitch / R.pw) : 0);
    R.stop = () => { stream.getTracks().forEach((t) => { try { t.stop(); } catch (_) {} }); ac.close().catch(() => {}); };
    return R;
  }

  const STYLE = `
.rite-uz .uz-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-uz .uz-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-uz .uz-foot { position: relative; z-index: 4; }
.uz-say { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 24px; }
.uz-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); font-size: clamp(17px, 4.9vw, 22px); white-space: normal; text-wrap: balance; max-width: 22em; margin: 0 auto; }
.uz-hint { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; text-wrap: balance;
  padding: 0 28px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.35), var(--shadow-text); transition: opacity 1s; }
.uz-water { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 2; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n && window.DSMi18n.riteText ? window.DSMi18n.riteText(ID, TX, lang) : Object.assign({}, TX.en, TX[lang]);
    const tx = (k, vars) => String(T[k] != null ? T[k] : (TX.en && TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

    if (!document.getElementById("uz-style")) {
      const st = document.createElement("style");
      st.id = "uz-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_uz_v1", []);
    const last = history[history.length - 1];
    const cfg = Object.assign({ src: "drop", eyes: false }, ls.get("dsm_uz_cfg", {}));
    const CYCLE = { src: ["drop", "bowl", "stream", "mine"], eyes: [false, true] };
    if (!CYCLE.src.includes(cfg.src)) cfg.src = "drop";
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_uz_demo", 0)) || 0; // recording aid: seconds for the whole session

    let alive = true, ended = false, starting = false, phase = "setup", round = 0, e = 0, clock = 0;
    let plan = null, base = null;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    // the hold
    let hold = 0, lastTap = -9, returns = 0, backSaid = false;
    const first = [null, null, null]; // seconds before the first slip, per round
    const held = [0, 0, 0];           // the length of each round
    // the sound: "app" = made here, "ear" = the microphone hears it, "self" = only the person hears it
    let src = "self", ear = null, micSaid = false, lostSaid = false, mutedUntil = 0, voice = null, nextEvent = 0, vol = 0;
    let env = 0, envSlow = 0;

    scr.classList.add("rite", "rite-uz");
    scr.insertAdjacentHTML("beforeend", `
      <div class="uz-top layer">
        <div class="uz-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer uz-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".uz-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const line = mk("uz-say", `<div class="s-a"></div>`);
    const hint = mk("uz-hint");
    const cv = document.createElement("canvas");
    cv.className = "uz-water";
    document.body.appendChild(cv);
    const g2 = cv.getContext("2d");
    let dpr = 1;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    };
    fit();

    // the words stand between the far shore and the figure
    function placeLine() {
      const ly = Math.max(72, innerHeight * 0.13);
      line.style.top = `${ly}px`;
      hint.style.top = `${ly + Math.max(28, line.offsetHeight) + 10}px`;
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

    /* ---------------- the opening: the technique rises out of the lake */
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    function optWord(key) {
      const v = cfg[key];
      const label = key === "src" ? tx(`src_${v}`) : tx(v ? "eyes_closed" : "eyes_open");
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
      const lastLine = last ? tx("lastPlain", { when: whenText(last.ts) }) : "";
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx("sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${long ? v("", `<p>${esc(typo(tx("v1")))}</p>`) : ""}
        ${v("", `<p>${esc(typo(tx("v2")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v3")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v4")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(tx("safe")))}</p>`)}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${esc(tx("srcLead"))} ${optWord("src")} · ${esc(tx("eyesLead"))} ${optWord("eyes")}</p>`)}
        ${lastLine ? v("", `<p class="wv-quiet">${esc(lastLine)}</p>`) : ""}
        ${v("wv-noise", `<p>${esc(typo(tx("noise")))}</p><div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        ls.set("dsm_uz_cfg", cfg);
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
      ui.verses.classList.add("uz-gone");
      verseEls.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight || !el.animate) return;
        el.animate([{ opacity: el.style.opacity || 1, transform: el.style.transform || "none", filter: el.style.filter || "none" },
          { opacity: 0, transform: "translate3d(0,-40px,0)", filter: "blur(8px)", letterSpacing: ".16em" }],
          { duration: 1100, delay: i * 40, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
      });
      later(1.4, () => { ui.verses.remove(); verseEls = []; });
    }
    function renderSetup() {
      mountVerses();
      ui.ctl.innerHTML = "";
      const go = ctx.stoneEl({ seed: 2151, w: 150, h: 84, mineral: "jade", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- timing (catalog: in 15 s · 3 × (hold 30 + silence 10) · field 30 · out 15), fitted to the step */
    function makePlan() {
      const total = demo || ctx.stepSec || 180, k = total / 180;
      return { total, enter: 15 * k, hold: 30 * k, rest: 10 * k, field: 30 * k, exit: 15 * k };
    }

    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      if (cfg.eyes) ctx.setEyes(true);
      document.documentElement.dataset.riteTap = "1";
      const P = W.params;
      const pick = (k, d) => (P[k + "T"] != null ? P[k + "T"] : P[k] != null ? P[k] : d);
      base = { chop: clamp(pick("chop", 0.5), 0.2, 1.3), wind: clamp(pick("wind", 0.3), 0.1, 1), mist: clamp(pick("mist", 0.1), 0, 0.6), camH: pick("camH", 1.5), pitch: pick("pitch", 0.12), focal: pick("focal", 1.45) };
      if (cfg.src === "mine") {
        // asked for right inside the touch: iOS and Telegram show their prompt only from a gesture
        openEar().then((r) => {
          if (!alive) { if (r) r.stop(); return; }
          if (!r) { setHint(tx("micNo"), 8); return; }
          ear = r; src = "ear";
          if (phase !== "enter" && phase !== "setup") learnFigure(); // allowed late: the figure is chosen from what is heard now
        });
      } else if (ctx.soundOn() && AC && AC.getContext) {
        src = "app";
        voice = makeVoice(cfg.src);
        if (!voice) src = "self";
      }
      setFigure(figureBase());
      ctx.track("uz_start", { src: cfg.src, eyes: cfg.eyes ? 1 : 0, program: inProgram ? 1 : 0 });
      wait(0.9, toEnter);
    }
    function setPhase(p) { phase = p; e = 0; queue.length = 0; }
    function roundText() {
      ui.round.textContent = phase === "enter" ? tx("r0") : phase === "hold" ? tx("rh", { n: round + 1 }) : phase === "rest" ? tx("rr") : phase === "field" ? tx("rf") : phase === "exit" ? tx("rx") : "";
    }

    /* ---------------- the sound made here */
    function makeVoice(kind) {
      try {
        const c = AC.getContext();
        if (!c) return null;
        if (c.state !== "running") c.resume().catch(() => {});
        const S = SRC[kind], out = c.createGain(), lp = c.createBiquadFilter();
        out.gain.value = 0;
        lp.type = "lowpass"; lp.frequency.value = 5200; lp.Q.value = 0.3;
        out.connect(lp); lp.connect(c.destination);
        const bufs = kind === "drop" ? [-1, 0, 1].map((v) => MAKE.drop(c, v)) : [MAKE[kind](c)];
        const live = new Set();
        const play = (loop) => {
          const s = c.createBufferSource();
          s.buffer = bufs[Math.floor(Math.random() * bufs.length)];
          s.loop = Boolean(loop);
          s.connect(out);
          s.onended = () => { live.delete(s); try { s.disconnect(); } catch (_) {} };
          live.add(s);
          s.start();
        };
        if (!S.every) play(true);
        return {
          S,
          event: () => { try { play(false); } catch (_) {} },
          level: (v, t) => { try { out.gain.setTargetAtTime(v * S.gain, c.currentTime, t); } catch (_) {} },
          // quieter also means farther: the air takes the high part away first
          dull: (u) => { try { lp.frequency.setTargetAtTime(lerp(5200, 1500, u), c.currentTime, 1.5); } catch (_) {} },
          stop: () => {
            try { out.gain.setTargetAtTime(0, c.currentTime, 0.25); } catch (_) {}
            setTimeout(() => { live.forEach((s) => { try { s.stop(); } catch (_) {} }); try { lp.disconnect(); } catch (_) {} }, 1400);
          },
        };
      } catch (_) { return null; }
    }
    /** one event of the sound — a drop, a strike, a tick: a ring on the water that runs out through the lights */
    function pulse(a) {
      env = Math.max(env, a);
      waves.push({ t: clock, a });
      if (waves.length > 8) waves.shift();
      if (geo) W.ripple(0, geo.z, 0.25 + a * 0.6);
    }
    function soundStep(dt) {
      const sounding = phase === "enter" || phase === "hold" || phase === "field";
      if (src === "app" && voice) {
        const quiet = phase === "hold" ? ease(hold / plan.hold) : 0;
        const want = !sounding ? 0 : phase === "field" ? 0.7 : lerp(1, 0.3, quiet);
        if (Math.abs(want - vol) > 0.01) { vol = want; voice.level(want, want === 0 ? 0.7 : 0.5); }
        voice.dull(quiet);
        if (voice.S.every && sounding && clock >= nextEvent) {
          voice.event();
          pulse(0.55 + 0.45 * want);
          nextEvent = clock + voice.S.every * (0.985 + Math.random() * 0.03);
        }
        if (!voice.S.every && sounding) env = Math.max(env, 0.5 + 0.22 * Math.sin(clock * 1.9) * Math.sin(clock * 0.7 + 1));
        env *= Math.exp(-dt / voice.S.tail);
      } else if (src === "ear" && ear) {
        const r = ear.read(dt, clock < mutedUntil);
        if (r.foreign && geo) { // some other sound of the room: a ring from far away, passing by
          const wp = W.screenToWater(innerWidth * (Math.random() < 0.5 ? 0.12 : 0.88), W.horizonY() + 30);
          if (wp) W.ripple(wp[0], wp[1], 1);
        } else if (r.tick && sounding) pulse(0.4 + 0.6 * r.tick);
        const steady = r.ref == null ? 0 : clamp01(1 - (r.ref - r.level) / 14) * 0.5;
        env = Math.max(env * Math.exp(-dt / 0.6), sounding ? steady : 0);
        if (phase === "hold" && r.silentFor > 6 && !lostSaid) { lostSaid = true; setHint(tx("lost"), 7); }
      } else {
        env = lerp(env, sounding ? 0.34 + 0.12 * Math.sin(clock * 0.9) : 0, dt);
      }
      envSlow = lerp(envSlow, env, 1 - Math.exp(-dt / 0.35));
    }

    /* ---------------- the story */
    const buzz = (k) => { mutedUntil = clock + 0.6; SN.haptic(k); };
    // the edge of a round for closed eyes, when the sound itself is not ours to start and stop
    function edge(open) {
      buzz(open ? "medium" : "soft");
      if (src !== "app" && ctx.soundOn() && AC && AC.playStone) { mutedUntil = clock + 1; AC.playStone({ size: open ? 0.3 : 0.7, ring: 0.5, soft: 0.8, gain: 0.02 }); }
    }
    function toEnter() {
      setPhase("enter");
      roundText();
      say(tx(src === "app" ? "en1" : "enMine"));
      if (cfg.src !== "mine" && src === "self") setHint(tx("muted"), 7);
      wait(plan.enter * 0.6, () => say(tx("en2")));
      nextEvent = clock + 0.8;
    }
    function toHold(i) {
      round = i;
      if (i === 0 && ear) learnFigure(); else setFigure(figureBase());
      setPhase("hold");
      roundText();
      hold = 0; lostSaid = false;
      nextEvent = clock + 0.3;
      edge(true);
      const K = ["a", "b", "c"][i];
      say(tx(`${K}1`), plan.hold * 0.32);
      wait(plan.hold * 0.45, () => say(tx(`${K}2`), plan.hold * 0.3));
      if (i === 0) wait(plan.hold * 0.2, () => { if (!returns) setHint(tx("tapHint"), 7); });
    }
    function toRest(i) {
      held[i] = e;
      setPhase("rest");
      roundText();
      setHint("");
      edge(false);
      say(tx(`p${i + 1}`));
    }
    function toField() {
      setPhase("field");
      setFigure(figureBase());
      roundText();
      hold = 0;
      nextEvent = clock + 0.3;
      edge(true);
      say(tx("f1"), plan.field * 0.42);
      wait(plan.field * 0.5, () => say(tx("f2"), plan.field * 0.4));
    }
    function toExit() {
      setPhase("exit");
      roundText();
      setHint("");
      edge(false);
      closeEar();
      say(tx("x1"));
      wait(plan.exit * 0.6, () => { say(tx("x2")); if (document.documentElement.dataset.blackout === "true") ctx.setEyes(false); });
    }
    function toAfter() {
      setPhase("after");
      roundText();
      if (voice) { voice.stop(); voice = null; }
      const secs = first.map((s, i) => Math.round(s == null ? held[i] : s));
      const slipped = first.some((s) => s != null);
      const seq = [tx("after1"), slipped ? tx("sumRows", { a: secs[0], b: secs[1], c: secs[2] }) : tx("sumNone")];
      if (returns) seq.push(tx("sumBack", { n: returns }));
      seq.push(tx("ask"));
      seq.forEach((s, i) => wait(i * 5.5, () => say(s)));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), src: cfg.src, mic: src === "ear" ? 1 : 0, first: secs, back: returns, n: figBase, program: inProgram ? 1 : 0 });
      ls.set("dsm_uz_v1", history.slice(-60));
      ctx.track("uz_done", { src: cfg.src, back: returns });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 2152, w: 150, h: 84, mineral: "jade", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }
    function closeEar() { if (ear) { ear.stop(); ear = null; } }

    /* ---------------- "I drifted — I'm back" */
    function tapBack(x, y) {
      const wp = W.screenToWater(x, Math.max(y, W.horizonY() + 12));
      if (wp) W.ripple(wp[0], wp[1], 0.4);
      if (phase !== "hold" && phase !== "field") return;
      if (clock - lastTap < 0.6) return;
      lastTap = clock;
      returns++;
      if (ctx.addReturn) ctx.addReturn();
      if (phase === "hold" && first[round] == null) first[round] = e;
      hold = 0;
      order *= 0.4;
      // the lights scatter from the finger's side a little, not all the way: what was gathered is not lost
      for (const p of flecks) { const a = Math.random() * 6.283, v = 0.1 + Math.random() * 0.34; p.vx += Math.cos(a) * v; p.vy += Math.sin(a) * v; }
      buzz("soft");
      // the sound itself answers at once, clear again: hear it right now
      if (src === "app" && voice) { voice.dull(0); voice.level(1, 0.08); vol = 1; if (voice.S.every) nextEvent = clock + 0.12; }
      if (!backSaid) { backSaid = true; setHint(tx("back"), 5); }
      else if (hint.dataset.t === tx("tapHint")) setHint("");
    }
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".uz-top, .uz-foot, .stone, button, a, input, .whm-verses:not(.uz-gone)");
    const onDown = (ev) => { if (alive && plan && phase !== "after" && !skip(ev)) tapBack(ev.clientX, ev.clientY); };
    const onKey = (ev) => {
      if (!plan || phase === "after" || ev.repeat || (ev.code !== "Space" && ev.key !== "Enter") || skip(ev)) return;
      ev.preventDefault();
      tapBack(innerWidth / 2, geo ? geo.cy : innerHeight * 0.6);
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("keydown", onKey);
    const onResize = () => { fit(); placeLine(); };
    window.addEventListener("resize", onResize);

    /* ---------------- the lights */
    let order = 0, fade = 0, wide = 0, geo = null, psi = null, figBase = 5, spin = 0;
    const waves = [];
    const flecks = [], far = [];
    {
      const N = coarse ? 520 : 700;
      for (let i = 0; i < N; i++) {
        const r = Math.sqrt((i + 0.5) / N), a = i * 2.39996 + Math.random() * 0.3; // evenly over the round
        const x = r * Math.cos(a), y = r * Math.sin(a);
        flecks.push({ x, y, hx: x, hy: y, vx: 0, vy: 0, s: 0.6 + Math.random() * 0.8, p: Math.random() * 6.28, o: (Math.random() + Math.random() - 1) * 0.075 });
      }
      for (let i = 0; i < 150; i++) far.push({ u: Math.random(), v: Math.pow(Math.random(), 1.5), s: 0.6 + Math.random() * 0.8, p: Math.random() * 6.28, d: Math.random() });
    }
    function figureBase() {
      if (cfg.src !== "mine") return SRC[cfg.src].n;
      return figBase;
    }
    /** a real sound chooses its own figure: the higher it is, the more petals */
    function learnFigure() {
      if (!ear) return;
      ear.learning = false;
      const f = ear.hzMean();
      if (f > 0) {
        figBase = clamp(Math.round(3 + Math.log2(f / 220) * 1.25), 3, 8);
        if (!micSaid) { micSaid = true; setHint(tx("micOk"), 5); }
      }
      setFigure(figBase);
    }
    // each round a finer figure of the same sound
    function setFigure(n) {
      figBase = n;
      const i = phase === "enter" || phase === "setup" ? 0 : round;
      psi = figure(n, n + [4.4, 5.4, 8.6][i], [0.5, -0.9, 1][i], [5.2, 8.6, 11.8][i], 0.2 + i * 0.35);
    }
    /** where the round of water lies on the screen now (the view rises and looks down, so the figure is seen from above) */
    function place() {
      const H = innerHeight, after = phase === "after";
      const c = W.screenToWater(innerWidth / 2, H * (after ? 0.52 : 0.64)), near = W.screenToWater(innerWidth / 2, after ? H - 160 : H - 40);
      if (!c || !near) return null;
      const s = W.waterToScreen(1, 0, c[1]), o = W.waterToScreen(0, 0, c[1]);
      if (!s || !o) return null;
      const px = s[0] - o[0];
      return { z: c[1], R: Math.min((innerWidth * 0.43) / px, c[1] - near[1]), px, cy: o[1] };
    }
    let sprite = null, spriteDay = null;
    function glowSprite(day) {
      if (sprite && spriteDay === day) return sprite;
      spriteDay = day;
      sprite = document.createElement("canvas");
      sprite.width = sprite.height = 64;
      const g = sprite.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      const c = day ? "255,244,214" : "255,218,164";
      gr.addColorStop(0, "rgba(255,255,250,1)");
      gr.addColorStop(0.12, `rgba(${c},.95)`);
      gr.addColorStop(0.35, `rgba(${c},.28)`);
      gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
      return sprite;
    }
    function moveLights(dt) {
      const want = phase === "hold" || phase === "field" ? 1 - Math.exp(-hold / (plan.hold * 0.3)) : phase === "after" ? 0.75 : 0;
      order = lerp(order, want, 1 - Math.exp(-dt / (want > order ? 1.6 : 2)));
      const h = 0.012, pull = order * 0.34, roam = (1 - order) * (reduce ? 0.12 : 0.3) + 0.012;
      const damp = Math.exp(-dt / 0.45), home = (1 - order) ** 2 * 1.5; // unheld, they spread evenly over the water again
      for (const p of flecks) {
        const c = psi(p.x, p.y), off = c - p.o; // each light keeps a hair to its side of the line: the line has breadth
        // the slope of ψ², written so that it is exactly zero on the still lines: lights lie along them, not in heaps
        const gx = 2 * off * (psi(p.x + h, p.y) - c) / h, gy = 2 * off * (psi(p.x, p.y + h) - c) / h;
        const gl = Math.hypot(gx, gy) || 1, m = Math.min(1, gl / 1.6) / gl;
        p.vx = p.vx * damp + (-gx * m * pull * 3.2 + (p.hx - p.x) * home + (Math.random() - 0.5) * roam * 3) * dt;
        p.vy = p.vy * damp + (-gy * m * pull * 3.2 + (p.hy - p.y) * home + (Math.random() - 0.5) * roam * 3) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const r = Math.hypot(p.x, p.y);
        if (r > 1) { p.x /= r; p.y /= r; p.vx *= 0.3; p.vy *= 0.3; p.x *= 0.995; p.y *= 0.995; }
      }
    }
    function draw() {
      g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      g2.clearRect(0, 0, innerWidth, innerHeight);
      if (fade < 0.01 || !geo) return;
      const day = W.daylight() > 0.5, sp = glowSprite(day);
      const co = Math.cos(spin), si = Math.sin(spin), scale = lerp(1, 0.74, wide);
      g2.globalCompositeOperation = day ? "source-over" : "lighter";
      const put = (x, y, z, size, al) => {
        const q = W.waterToScreen(x, y, z);
        if (!q || al < 0.02) return;
        const k = geo.px * (geo.z / z), r = Math.max(1.6, size * k);
        g2.globalAlpha = Math.min(1, al);
        g2.drawImage(sp, q[0] - r, q[1] - r * 0.75, r * 2, r * 1.5);
      };
      const size = geo.R * 0.034;
      for (const p of flecks) {
        const x = (p.x * co - p.y * si) * geo.R * scale, zz = (p.x * si + p.y * co) * geo.R * scale;
        const r = Math.hypot(x, zz);
        // the ring of each event runs through the lights: they rise and brighten as it passes
        let hit = 0;
        for (const w of waves) { const age = clock - w.t, d = r - age * 1.15; hit += w.a * Math.exp(-d * d * 26 - age * 0.55); }
        const tw = 0.78 + 0.22 * Math.sin(clock * (0.7 + p.s * 0.5) + p.p);
        put(x, 0.012 + hit * 0.05, geo.z + zz, size * p.s * (1 + hit * 0.5), fade * tw * (0.34 + 0.34 * order + 0.2 * envSlow + 0.6 * hit));
      }
      if (wide > 0.01) for (const f of far) {
        const sy = W.horizonY() + 6 + f.v * (innerHeight - W.horizonY()) * 0.9, wp = W.screenToWater(f.u * innerWidth, sy);
        if (!wp) continue;
        const lit = clamp01(wide * 1.8 - f.d * 0.8) * (0.4 + 0.6 * Math.max(0, Math.sin(clock * (0.5 + f.s * 0.5) + f.p)));
        put(wp[0], 0.01, wp[1], size * f.s * 1.1, fade * lit * 0.75);
      }
      g2.globalAlpha = 1;
      g2.globalCompositeOperation = "source-over";
    }

    /* ---------------- per frame */
    const queue = []; // the story's own clock: it stops together with the world
    function wait(sec, fn) { queue.push({ at: clock + sec, fn }); }
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.2, dt0);
      clock += dt;
      for (let i = 0; i < queue.length; i++) if (clock >= queue[i].at) { const q = queue.splice(i, 1)[0]; q.fn(); break; }
      if (phase === "setup") { styleVerses(dt); if (!plan) return; }
      e += dt;
      if (phase !== "after" && phase !== "setup") ctx.addTime(dt);
      if (phase === "hold" || phase === "field") hold += dt;

      soundStep(dt);
      while (waves.length && clock - waves[0].t > 7) waves.shift();
      fade = lerp(fade, phase === "after" ? (e < 14 ? 0.9 : 0.35) : phase === "exit" ? 0.7 : 1, 1 - Math.exp(-dt / 2));
      wide = lerp(wide, phase === "field" ? 1 : phase === "exit" ? 0.8 : 0, 1 - Math.exp(-dt / 3));
      if (!reduce) spin += dt * 0.012;

      // the water goes still while the sound is held: a figure can only stand on quiet water
      const calm = phase === "enter" ? ease(e / plan.enter) * 0.6 : phase === "after" ? 0.7 : 0.6 + 0.4 * order;
      W.set("chop", lerp(base.chop, 0.04, calm));
      W.set("wind", lerp(base.wind, 0.05, calm));
      W.set("mist", lerp(base.mist, Math.min(base.mist, 0.1), calm));
      W.set("rain", 0); W.set("snow", 0);
      const up = phase === "after" ? 0.6 : 1;
      W.set("camH", lerp(base.camH, 3, up));
      W.set("pitch", lerp(base.pitch, 0.36, up));
      W.set("focal", lerp(base.focal, 1, up));
      geo = place();
      // the sound's own standing waves in the water itself (a higher sound = shorter waves)
      if (geo) W.set("hum", [0, geo.z, clamp(envSlow * (0.25 + 0.75 * order) * 0.55, 0, 0.4) * (phase === "after" ? 0 : 1), 3 + figBase * 1.1]);
      // our own nature steps back; with the microphone it is silent, so only the real place sounds
      AMB.duck(phase === "after" ? 0.3 : cfg.src === "mine" ? (phase === "exit" ? 0.8 : 1) : phase === "hold" ? 0.86 : phase === "field" || phase === "exit" ? 0.2 : 0.7);

      if (geo && psi) { moveLights(dt); if (!W.veiled) draw(); }
      placeLine();

      if (phase === "enter" && e >= plan.enter) toHold(0);
      else if (phase === "hold" && e >= plan.hold) toRest(round);
      else if (phase === "rest" && e >= plan.rest) { if (round + 1 < ROUNDS) toHold(round + 1); else toField(); }
      else if (phase === "field" && e >= plan.field) toExit();
      else if (phase === "exit" && e >= plan.exit) toAfter();
    };
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.documentElement.dataset.riteTap = "";
      if (voice) { voice.stop(); voice = null; }
      closeEar();
      [line, hint, cv].forEach((el) => el.remove());
      if (base) { W.set("camH", base.camH); W.set("pitch", base.pitch); W.set("focal", base.focal); }
      W.set("hum", [0, 7, 0, 6]);
      AMB.duck(0.3);
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }
    renderSetup();
    return {
      destroy: cleanup,
      _debug: () => ({ phase, round, e, hold, order, src, returns, first, held, figBase, env, vol, ear: ear && { ref: ear.ref, level: ear.level, hz: ear.hzMean(), silentFor: ear.silentFor }, geo }),
    };
  });
})();
