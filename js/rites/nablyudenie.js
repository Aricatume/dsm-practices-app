/* Rite: breath awareness (catalog: nablyudenie-dyhaniya) — «След дыхания» / "The breath writes on the water".
 * Ānāpānasati in its plainest form: notice the in-breath and the out-breath, change nothing.
 * So nothing here sets a pace. There is no swell to follow, no sound to breathe with, no target.
 *   Your own breath writes a thin thread of light across the water: it starts at your feet and drifts away
 *   toward the horizon, older breaths growing small and melting into the haze, with a faint reflection under it.
 *   Each finished out-breath leaves a small light on the thread — the count to ten, which only lights the way.
 *   Carried off by a thought? Touch the water: a ring goes out and a tiny star stays on the thread — "back".
 *   arrive  — how am I breathing right now? (no words)
 *   notice  — where the in-breath starts, where the out-breath ends, cool in, warm out, the count, the returns
 *   soften  — where is the effort? shoulders settle on the out-breath; quiet; the out-breath lengthens by itself
 *   leave   — let go of the breath; one deep breath, open the eyes
 * How the breath is read (always with a fallback, never with a pace):
 *   on the belly — the phone lies on the belly or chest, screen up; the accelerometer feels the rise
 *                  (same reading as coherent and soft breathing); a tap on the screen = "I'm back";
 *   in the hand  — hold a finger on the water while the in-breath lasts, let go for the out-breath: only marking,
 *                  not leading; a short tap = "I'm back"; a long silence and then a breath = a return, too;
 *   neither      — the thread lies on the water and moves only with the water; touches are returns.
 * Honest numbers only: breaths a minute in "notice" vs "soften", how long the out-breath is against the in-breath,
 * and how many times you came back. No verdict: the last question is "did you change it — or did it change itself?". */
(function () {
  "use strict";
  const ID = "nablyudenie-dyhaniya";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const median = (a) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const WIN = 84;   // seconds of breath the thread keeps on the water
  const TAU = 15;   // how fast it drifts off toward the horizon (screen-space, exponential)
  const RATE = 15;  // samples a second

  const TX = window.DSMRiteText_nablyudenie || {};

  /* ---------------- the belly or chest: same reading as coherent and soft breathing (low-pass, drift removed, the axis that moves most) */
  function chestSensor() {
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

  /* ---------------- turning points of a breathing signal: hysteresis, a shortest half-breath.
   * Emits the swing of each half (rise or fall) — the size of a breath is the same whichever way it is counted. */
  function turner(minHalf) {
    const T = { dir: 0, ext: null, extT: 0, lastVal: null, lastT: -9 };
    T.feed = (v, t, thr, on) => {
      if (T.ext == null) { T.ext = v; T.extT = t; T.lastVal = v; return; }
      if (T.dir >= 0) {
        if (v > T.ext) { T.ext = v; T.extT = t; }
        else if (T.ext - v > thr && T.extT - T.lastT > minHalf) { on("top", T.ext - T.lastVal, T.extT - T.lastT, T.extT); T.lastVal = T.ext; T.lastT = T.extT; T.dir = -1; T.ext = v; T.extT = t; }
      }
      if (T.dir < 0) {
        if (v < T.ext) { T.ext = v; T.extT = t; }
        else if (v - T.ext > thr && T.extT - T.lastT > minHalf) { on("bottom", T.lastVal - T.ext, T.extT - T.lastT, T.extT); T.lastVal = T.ext; T.lastT = T.extT; T.dir = 1; T.ext = v; T.extT = t; }
      }
    };
    return T;
  }

  const STYLE = `
.rite-nb .nb-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-nb .nb-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-nb .nb-foot { position: relative; z-index: 4; }
.nb-say { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 24px; }
.nb-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); font-size: clamp(17px, 4.9vw, 22px); white-space: normal; text-wrap: balance; max-width: 22em; margin: 0 auto; }
.nb-hint { position: fixed; left: 0; right: 0; top: 160px; z-index: 3; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.35), var(--shadow-text); transition: opacity 1s; }
.nb-water { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 2; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n && window.DSMi18n.riteText ? window.DSMi18n.riteText(ID, TX, lang) : Object.assign({}, TX.en, TX[lang]);
    const tx = (k, vars) => String(T[k] != null ? T[k] : (TX.en && TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

    if (!document.getElementById("nb-style")) {
      const st = document.createElement("style");
      st.id = "nb-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_nb_v1", []);
    const last = history[history.length - 1];
    const cfg = Object.assign({ phone: coarse ? "chest" : "hand", eyes: false }, ls.get("dsm_nb_cfg", {}));
    if (!["hand", "chest"].includes(cfg.phone)) cfg.phone = "hand";
    const CYCLE = { phone: ["chest", "hand"], eyes: [false, true] };
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_nb_demo", 0)) || 0; // recording aid: seconds for the whole session

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0, hiddenAt = 0;
    let plan = null, base = null;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    // reading the breath
    let mode = "none", chest = null, chestSaid = false, pid = null, pressAt = 0, held = false, handV = 0, sigMid = null;
    const tr = turner(0.7);
    const swings = [];
    const stats = { notice: { tops: [], ins: [], outs: [] }, soften: { tops: [], ins: [], outs: [] } };
    const rises = [], falls = [];
    let chestSign = 1, signFixed = false, lastRead = -1, lastBreath = 0, noneSaid = false;
    // the thread of breath and the lights on it
    const samples = []; // { t, h } — h: the breath, in units of its own recent size
    let sampAcc = 0, curH = 0, count = 0, returns = 0, backSaid = false, tenSaid = false;
    const marks = []; // { t, kind: "count" | "back", n }
    const rings = [];
    let fade = 0, calm = 0, near = null;

    scr.classList.add("rite", "rite-nb");
    scr.insertAdjacentHTML("beforeend", `
      <div class="nb-top layer">
        <div class="nb-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer nb-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".nb-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const line = mk("nb-say", `<div class="s-a"></div>`);
    const hint = mk("nb-hint");
    const cv = document.createElement("canvas");
    cv.className = "nb-water";
    document.body.appendChild(cv);
    const g2 = cv.getContext("2d");
    let dpr = 1;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    };
    fit();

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

    /* ---------------- the opening: the technique rises out of the lake */
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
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
      const lastLine = last ? (last.b ? tx("last", { when: whenText(last.ts), r: num(last.b) }) : tx("lastPlain", { when: whenText(last.ts) })) : "";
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
        if (k === "phone" && cfg.phone === "chest") askMotion(); // iOS asks inside a real tap
        ls.set("dsm_nb_cfg", cfg);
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
      ui.verses.classList.add("nb-gone");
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
      const go = ctx.stoneEl({ seed: 2121, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- timing (catalog: in 30 s · notice 2 min · soften 2 min · out 30 s), fitted to the step */
    function makePlan() {
      const total = demo || ctx.stepSec || 300;
      const k = total / 300;
      return { total, arrive: Math.max(14, 30 * k), notice: Math.max(36, 120 * k), soften: Math.max(36, 120 * k), exit: Math.max(12, 30 * k) };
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
      AMB.duck(0.4);
      const P = W.params;
      const pick = (k, d) => (P[k + "T"] != null ? P[k + "T"] : P[k] != null ? P[k] : d);
      base = { chop: clamp(pick("chop", 0.5), 0.2, 1.3), wind: clamp(pick("wind", 0.3), 0.1, 1), mist: clamp(pick("mist", 0.1), 0, 0.6) };
      if (cfg.phone === "chest") { askMotion(); chest = chestSensor(); chest.start(); mode = "chest"; }
      else mode = "hand";
      lastRead = clock;
      ctx.track("nb_start", { phone: cfg.phone, eyes: cfg.eyes ? 1 : 0, program: inProgram ? 1 : 0 });
      setTimeout(() => { if (alive) toArrive(); }, 900);
    }
    function setPhase(p) { phase = p; e = 0; }
    const ROUND = { arrive: "r0", notice: "r1", soften: "r2", exit: "r3" };
    function roundText() { ui.round.textContent = ROUND[phase] ? tx(ROUND[phase]) : ""; }
    function series(keys, dur) {
      const n = keys.length, ph = phase;
      keys.forEach((k, i) => later(dur * (i / n), () => phase === ph && say(tx(k), i < n - 1 ? dur / n * 0.86 : 0)));
    }
    function toArrive() {
      setPhase("arrive");
      lastRead = clock;
      roundText();
      placeLine();
      say(tx(mode === "chest" ? "chest1" : "hand1"));
      later(plan.arrive * 0.45, () => phase === "arrive" && say(tx("e1")));
    }
    function toNotice() {
      setPhase("notice");
      roundText();
      series(["o1", "o2", "o3", "o4", mode === "hand" ? "o5h" : "o5"], plan.notice);
    }
    function toSoften() {
      setPhase("soften");
      roundText();
      series(["s1", "s2", "s3", "s4", "s5"], plan.soften);
    }
    function toExit() {
      setPhase("exit");
      roundText();
      setHint("");
      say(tx("x1"));
      later(plan.exit * 0.45, () => { if (phase !== "exit") return; say(tx("x2")); if (document.documentElement.dataset.blackout === "true") ctx.setEyes(false); });
    }
    const num = (v, d) => { try { return v.toLocaleString(lang, { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }); } catch (_) { return v.toFixed(d || 0); } };
    function result() {
      const rate = (ts) => { const iv = ts.slice(1).map((x, i) => x - ts[i]).filter((d) => d > 1.4 && d < 30); return iv.length >= 2 ? 60 / median(iv) : null; };
      const ie = (S) => (S.ins.length >= 3 && S.outs.length >= 3 ? median(S.outs) / median(S.ins) : null);
      return { a: rate(stats.notice.tops), b: rate(stats.soften.tops), ia: ie(stats.notice), ib: ie(stats.soften) };
    }
    function toAfter() {
      setPhase("after");
      roundText();
      const R = result();
      const seq = [tx("after1")];
      if (R.a && R.b) seq.push(Math.round(R.a) !== Math.round(R.b) ? tx("sumRate", { a: num(R.a), b: num(R.b) }) : tx("sumRateSame", { a: num(R.b) }));
      else seq.push(tx("sumQuiet"));
      if (R.ia && R.ib && Math.abs(R.ib - R.ia) >= 0.1) seq.push(tx("sumExh", { a: num(R.ia, 1), b: num(R.ib, 1) }));
      if (returns > 0) seq.push(tx("sumBack", { n: returns }));
      seq.push(tx("ask"));
      seq.forEach((s, i) => later(i * 5.5, () => phase === "after" && say(s)));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), mode, a: R.a ? +R.a.toFixed(1) : null, b: R.b ? +R.b.toFixed(1) : null, ia: R.ia ? +R.ia.toFixed(2) : null, ib: R.ib ? +R.ib.toFixed(2) : null, back: returns, program: inProgram ? 1 : 0 });
      ls.set("dsm_nb_v1", history.slice(-60));
      ctx.track("nb_done", { mode, back: returns, a: R.a ? Math.round(R.a) : -1, b: R.b ? Math.round(R.b) : -1 });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 2122, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- a breath, as read from the belly or the finger: nothing is asked of it, it is only written down */
    const ACTIVE = ["arrive", "notice", "soften", "exit"];
    function onTurn(kind, swing, dur, at) {
      if (!ACTIVE.includes(phase)) return;
      // the belly does not say which way is "in": at rest the in-breath is the shorter half, so after a few breaths the sign settles
      if (mode === "chest") {
        (kind === "top" ? rises : falls).push(dur);
        if (rises.length > 8) rises.shift();
        if (falls.length > 8) falls.shift();
        if (!signFixed && rises.length >= 3 && falls.length >= 3) {
          signFixed = true;
          if (median(rises) > median(falls) * 1.12) { chestSign = -chestSign; tr.ext = null; return; }
        }
      }
      swings.push(Math.abs(swing)); if (swings.length > 6) swings.shift();
      lastBreath = clock;
      const S = stats[phase];
      if (kind === "top") {
        if (S && dur > 0.6) { S.ins.push(dur); S.tops.push(at); }
        if (near) W.ripple(near[0], near[1], 0.14);
      } else {
        if (S && dur > 0.6) S.outs.push(dur);
        count = count % 10 + 1;
        marks.push({ t: at, kind: "count", n: count });
        if (count === 10) {
          if (ctx.soundOn() && AC && AC.playStone) AC.playStone({ size: 0.15, ring: 0.7, soft: 0.8, gain: 0.012 });
          if (!tenSaid) { tenSaid = true; setHint(tx("ten"), 6); }
        }
      }
    }
    function tapBack(x, y) {
      if (!ACTIVE.includes(phase)) return;
      returns++;
      marks.push({ t: clock, kind: "back" });
      const wp = W.screenToWater(x, y);
      if (wp) W.ripple(wp[0], wp[1], 0.45);
      if (window.DSMTouch) { try { window.DSMTouch.tap("water", { size: 0.35 }); } catch (_) {} }
      SN.haptic("soft");
      if (!backSaid) { backSaid = true; setHint(tx("back"), 6); }
    }

    // the finger: held while the in-breath lasts, let go for the out-breath; a short touch means "I'm back"
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".nb-top, .nb-foot, .stone, button, a, input, .whm-verses:not(.nb-gone)");
    let downXY = [0, 0], counted = false;
    const onDown = (ev) => {
      if (!alive || pid != null || skip(ev)) return;
      if (!ACTIVE.includes(phase)) return;
      if (mode === "chest" && chest && chest.ok && chest.still) { tapBack(ev.clientX, ev.clientY); return; }
      pid = ev.pointerId; pressAt = clock; held = true; counted = false;
      downXY = [ev.clientX, ev.clientY];
    };
    const onUp = (ev) => {
      if (ev.pointerId !== pid) return;
      pid = null; held = false;
      if (clock - pressAt < 0.3) tapBack(downXY[0], downXY[1]);
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    const onResize = () => { fit(); placeLine(); };
    window.addEventListener("resize", onResize);
    const onVis = () => { hiddenAt = document.hidden ? Date.now() : 0; };
    document.addEventListener("visibilitychange", onVis);

    /* ---------------- drawing: the thread drifts from your feet toward the horizon, a faint reflection under it */
    // the breath swings the thread sideways (a trace drawn on the water as it drifts off) and lifts it a little
    const SWAY = 0.36, LIFT = 0.035; // world units per "breath unit"
    function project(age, h, out) {
      const w = innerWidth, hy = W.horizonY(), H = innerHeight;
      const yN = clamp(hy + (H - hy) * 0.8, hy + 60, H - 118), yF = hy + 4;
      const sy = yN - (yN - yF) * (1 - Math.exp(-age / TAU));
      const wp = W.screenToWater(w * 0.5, sy);
      if (!wp) return null;
      const wx = wp[0] + h * SWAY, wz = wp[1], y = LIFT * (0.4 + 0.6 * clamp01(h + 0.5));
      const P0 = W.waterToScreen(wx, y, wz), P1 = W.waterToScreen(wx, -y, wz), Q = W.waterToScreen(wp[0] + SWAY, 0, wz), O = W.waterToScreen(wp[0], 0, wz);
      if (!P0 || !P1 || !Q || !O) return null;
      out[0] = P0[0]; out[1] = P0[1];
      out[2] = P1[0]; out[3] = P1[1] + 1.5;
      out[4] = Math.hypot(Q[0] - O[0], Q[1] - O[1]) / 3.5; // local scale, px
      out[5] = age;
      return out;
    }
    function sampleAt(t) {
      // samples are evenly spaced in time: index straight in
      if (!samples.length) return null;
      const i = Math.round((t - samples[0].t) * RATE);
      return samples[clamp(i, 0, samples.length - 1)];
    }
    function draw() {
      const w = innerWidth, h = innerHeight;
      g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      g2.clearRect(0, 0, w, h);
      if (fade < 0.005 || samples.length < 2) return;
      const day = W.daylight();
      const col = day > 0.5 ? "255,250,238" : "255,224,182";
      const rcol = day > 0.5 ? "214,232,246" : "170,196,226";
      const pts = [];
      for (let i = samples.length - 1; i >= 0; i--) {
        const s = samples[i], age = clock - s.t;
        if (age > WIN) break;
        // far away the thread is tiny: fewer points are enough
        if (age > 30 && i % 2) continue;
        const p = project(age, s.h, new Array(6));
        if (p) pts.push(p);
      }
      if (pts.length < 2) return;
      g2.lineCap = "round"; g2.lineJoin = "round";
      const CH = 6;
      for (let pass = 0; pass < 3; pass++) {
        for (let k = 0; k < pts.length - 1; k += CH) {
          const seg = pts.slice(k, Math.min(pts.length, k + CH + 1));
          const p = seg[0];
          const al = fade * Math.pow(1 - p[5] / WIN, 1.4) * (0.35 + 0.65 * clamp01(p[4] / 14));
          if (al < 0.01) continue;
          const sc = clamp(p[4] / 22, 0.25, 1.5);
          g2.beginPath();
          const xi = pass === 0 ? 2 : 0, yi = pass === 0 ? 3 : 1;
          seg.forEach((q, j) => (j ? g2.lineTo(q[xi], q[yi]) : g2.moveTo(q[xi], q[yi])));
          if (pass === 0) { g2.strokeStyle = `rgba(${rcol},${(al * 0.22).toFixed(3)})`; g2.lineWidth = 3.2 * sc; }
          else if (pass === 1) { g2.strokeStyle = day > 0.5 ? `rgba(30,52,64,${(al * 0.1).toFixed(3)})` : `rgba(${col},${(al * 0.12).toFixed(3)})`; g2.lineWidth = 8 * sc; }
          else { g2.strokeStyle = `rgba(${col},${(al * 0.92).toFixed(3)})`; g2.lineWidth = 1.9 * sc; }
          g2.stroke();
        }
      }
      // the pen: where the breath is being written right now
      const p0 = pts[0];
      const glow = (x, y, r, a, c) => {
        const gr = g2.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, `rgba(${c},${a.toFixed(3)})`);
        gr.addColorStop(0.16, `rgba(${c},${(a * 0.85).toFixed(3)})`);
        gr.addColorStop(0.4, `rgba(${c},${(a * 0.3).toFixed(3)})`);
        gr.addColorStop(1, `rgba(${c},0)`);
        g2.fillStyle = gr;
        g2.beginPath(); g2.arc(x, y, r, 0, Math.PI * 2); g2.fill();
      };
      const live = mode !== "none" ? 1 : 0.45;
      glow(p0[0], p0[1], 16 * clamp(p0[4] / 22, 0.6, 1.4), 0.75 * fade * live, day > 0.5 ? "255,236,200" : col);
      glow(p0[2], p0[3], 12 * clamp(p0[4] / 22, 0.6, 1.4), 0.12 * fade * live, rcol);
      // the lights of the count and the stars of the returns, riding the thread away
      const lastTen = marks.filter((m) => m.kind === "count").slice(-count);
      const q = new Array(6);
      for (const m of marks) {
        const age = clock - m.t;
        if (age > WIN) continue;
        const s = sampleAt(m.t);
        if (!s || !project(age, s.h, q)) continue;
        const al = fade * Math.pow(1 - age / WIN, 1.2);
        const sc = clamp(q[4] / 22, 0.3, 1.4);
        if (m.kind === "count") {
          const cur = lastTen.includes(m);
          const r = (m.n === 10 ? 16 : 12) * sc;
          const warm = day > 0.5 ? (m.n === 10 ? "255,170,80" : "255,196,120") : (m.n === 10 ? "255,206,140" : col);
          glow(q[0], q[1], r, (cur ? 0.95 : 0.4) * al, warm);
          glow(q[2], q[3], r * 0.8, (cur ? 0.18 : 0.07) * al, rcol);
        } else {
          const r = 9 * sc, a = 0.9 * al;
          g2.strokeStyle = `rgba(206,232,255,${a.toFixed(3)})`;
          g2.lineWidth = Math.max(0.6, 0.9 * sc);
          g2.beginPath();
          g2.moveTo(q[0] - r, q[1]); g2.lineTo(q[0] + r, q[1]);
          g2.moveTo(q[0], q[1] - r); g2.lineTo(q[0], q[1] + r);
          g2.stroke();
          glow(q[0], q[1], r * 0.9, a * 0.6, "206,232,255");
        }
      }
      while (marks.length && clock - marks[0].t > WIN) marks.shift();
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
      if (!near) near = W.screenToWater(innerWidth * 0.5, clamp(W.horizonY() + (innerHeight - W.horizonY()) * 0.8, W.horizonY() + 60, innerHeight - 118)) || [0, 4];
      fade = lerp(fade, phase === "after" && e > 20 ? 0.5 : 1, dt * 0.5);
      const active = ACTIVE.includes(phase);

      // a finger held past a short touch is an in-breath being marked
      if (held && clock - pressAt > 0.3 && !counted) {
        counted = true;
        if (mode === "chest" && chest) { chest.stop(); chest = null; }
        if (mode !== "hand") { mode = "hand"; tr.ext = null; }
        if (lastBreath > 0 && clock - lastBreath > 14 && (phase === "notice" || phase === "soften")) { returns++; marks.push({ t: clock, kind: "back" }); }
        if (hint.dataset.t === tx("chestNo") || hint.dataset.t === tx("none")) setHint("");
      }

      // read the breath
      let v = null, thr = 0, hTarget = 0;
      if (mode === "chest" && chest) {
        if (!chestSaid && e > 6 && phase === "arrive") {
          if (chest.ok && chest.still) { chestSaid = true; setHint(tx("chestOk"), 5); }
          else if (chest.ok && !chest.still && e > 9) { chestSaid = true; setHint(tx("shaky"), 7); }
          else if (e > 11 && !chest.ok) { chestSaid = true; setHint(tx("chestNo"), 8); chest.stop(); chest = null; mode = "hand"; lastRead = clock; }
        }
        if (chest && chest.ok && chest.still) {
          v = chestSign * chest.sig; thr = Math.max(0.006, chest.std * 0.45);
          sigMid = sigMid == null ? v : lerp(sigMid, v, 1 - Math.exp(-dt / 8));
          const unit = swings.length >= 2 ? median(swings) / 2 : thr * 2.5;
          hTarget = clamp((v - sigMid) / Math.max(unit, 1e-4), -1.25, 1.25);
        }
      } else if (mode === "hand") {
        const want = held && clock - pressAt > 0.25 ? 1 : 0;
        handV += (want - handV) * (1 - Math.exp(-dt / (want ? 1.1 : 1.5)));
        if (held || clock - lastRead < 6) { v = handV; thr = 0.08; }
        hTarget = (handV - 0.4) * 1.8;
      }
      if (v != null && (mode !== "hand" || held)) lastRead = clock;
      if (v != null) tr.feed(v, clock, thr, onTurn);
      // nothing reads the breath for a while: the thread only lies on the water and moves with it — still no pace
      if (mode !== "none" && active && clock - lastRead > (mode === "chest" ? 20 : 16)) {
        mode = "none";
        if (chest) { chest.stop(); chest = null; }
        if (!noneSaid) { noneSaid = true; setHint(tx("none"), 8); }
      }
      if (mode === "none") hTarget = 0.16 * Math.sin(clock * 0.41) * Math.sin(clock * 0.13 + 1.1) + 0.05 * Math.sin(clock * 1.7);
      curH = lerp(curH, active ? hTarget * (reduce ? 0.6 : 1) : 0, 1 - Math.exp(-dt / 0.18));
      sampAcc += dt;
      while (sampAcc >= 1 / RATE) {
        sampAcc -= 1 / RATE;
        samples.push({ t: clock - sampAcc, h: curH });
      }
      while (samples.length > (WIN + 4) * RATE) samples.shift();

      // the lake settles by itself as the minutes pass — never because of how you breathe
      const prog = phase === "arrive" ? 0 : phase === "notice" ? 0.4 * e / plan.notice : phase === "soften" ? 0.4 + 0.45 * e / plan.soften : 0.85;
      calm = lerp(calm, ease(prog), dt * 0.3);
      W.set("chop", lerp(base.chop, 0.06, calm));
      W.set("wind", lerp(base.wind, 0.05, calm));
      W.set("mist", lerp(base.mist, Math.max(0.06, Math.min(base.mist, 0.12)), calm));
      W.set("rain", 0); W.set("snow", 0);
      AMB.duck(0.4 + calm * 0.25);
      draw();

      if (phase === "arrive") { if (e >= plan.arrive) toNotice(); }
      else if (phase === "notice") { if (e >= plan.notice) toSoften(); }
      else if (phase === "soften") { if (e >= plan.soften) toExit(); }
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
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.dataset.riteTap = "";
      if (chest) chest.stop();
      [line, hint, cv].forEach((el) => el.remove());
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }
    renderSetup();
    // test hook: lets a recording step through the story and feed a belly signal without a phone
    return {
      destroy: cleanup,
      _debug: () => ({ phase, e, mode, count, returns, swings, stats, samples: samples.length, plan, result: plan ? result() : null }),
      _chest: (x, y, z) => { if (!chest) { chest = chestSensor(); mode = "chest"; } chest.feed(x, y, z); },
    };
  });
})();
