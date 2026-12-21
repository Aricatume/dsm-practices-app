/* Rite: connected breathing (catalog: svyaznoe-dyhanie) — «Колесо дыхания» / "The wheel of breath".
 * Breath without pauses: the in-breath turns straight into the out-breath and the out-breath straight into the in-breath,
 * like a turning wheel. The practice is the joint — where one becomes the other without a gap.
 *   A ring of light lies on the water in front of you. A warm light travels round it and never stops:
 *   the in-breath carries it up the right side to the far edge, the out-breath brings it back down the left side to you.
 *   Your own breath is a second, cooler light on the same ring. Where you freeze at a joint, the ring tears there
 *   (a dark gap, a small ring on the water). Where you pass a joint straight through, the seam glows and heals,
 *   and round after round without a gap the whole ring fills with warmth.
 *   arrive  — lie down, a hand on the belly; two or three slow out-breaths, longer than the in-breath (the light is slow)
 *   circle  — the light speeds up a little: active in-breath, released out-breath, no pause; attention on the joint
 *   body    — keep the circle; warmth, tingling, trembling come — physiology, not a breakthrough; cramping → "slower"
 *   descent — the wheel slows round by round, the out-breath grows longer than the in-breath
 *   rest    — the light goes out, the ring melts; lie still, note the state, get up slowly through the side
 * How your breath is read (always with a fallback):
 *   on the belly — the phone lies on the belly, screen up; the accelerometer (same reading as coherent/soft breathing)
 *                  is turned into a place on the ring: acos of the breath's height, the side from its direction —
 *                  a smooth breath goes round evenly, a held breath stands still at a joint;
 *   in the hand  — the finger goes round the ring on the glass in time with the breath, without stopping;
 *                  a tick under the finger at each joint, so it works with the eyes closed; a lifted finger tears the ring;
 *   neither      — only the guiding light goes round; breathe with it.
 * Safety first: two stones stay by the water during the circle — "slower" (a third slower each time) and "leave the circle"
 * (straight to the descent). First time: five minutes. Honest numbers only: rounds, % without a gap, where it tore most,
 * your pace; tingling and warmth are named as physiology of faster breathing, not as a "release". */
(function () {
  "use strict";
  const ID = "svyaznoe-dyhanie";
  const TAU2 = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const wrap = (a) => ((a % TAU2) + TAU2) % TAU2;
  const angDiff = (a, b) => { let d = wrap(a - b); if (d > Math.PI) d -= TAU2; return d; };
  const median = (a) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const GAP = { chest: 0.75, hand: 0.75 }; // a stand-still at a joint longer than this tears the ring
  const PACE = { arrive: [4, 6], circle: [3.5, 3.5], descent: [4.5, 7] }; // seconds: in-breath, out-breath
  const SLOW = 4 / 3;

  const TX = window.DSMRiteText_svyaznoe || {};

  /* ---------------- the belly: same reading as coherent and soft breathing (low-pass, drift removed, the axis that moves most) */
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
  // turning points of the belly signal (hysteresis, a shortest half-breath): they say which side of the ring we are on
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
.rite-sv .sv-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-sv .sv-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-sv .sv-foot { position: relative; z-index: 4; }
.rite-sv .sv-foot .ctl { gap: 18px; }
.sv-say { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 24px; }
.sv-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); font-size: clamp(17px, 4.9vw, 22px); white-space: normal; text-wrap: balance; max-width: 22em; margin: 0 auto; }
.sv-hint { position: fixed; left: 0; right: 0; top: 160px; z-index: 3; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.35), var(--shadow-text); transition: opacity 1s; }
.sv-water { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 2; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n && window.DSMi18n.riteText ? window.DSMi18n.riteText(ID, TX, lang) : Object.assign({}, TX.en, TX[lang]);
    const tx = (k, vars) => String(T[k] != null ? T[k] : (TX.en && TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

    if (!document.getElementById("sv-style")) {
      const st = document.createElement("style");
      st.id = "sv-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_sv_v1", []);
    const last = history[history.length - 1];
    const firstTime = !history.length;
    const cfg = Object.assign({ phone: coarse ? "chest" : "hand", eyes: false }, ls.get("dsm_sv_cfg", {}));
    if (!["hand", "chest"].includes(cfg.phone)) cfg.phone = "hand";
    const CYCLE = { phone: ["chest", "hand"], eyes: [false, true] };
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_sv_demo", 0)) || 0; // recording aid: seconds for the whole session

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, base = null;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    // the guiding light: θ = 0 at the near joint (out → in), π at the far joint (in → out); it never stops
    let gTh = 0, gIn = PACE.arrive[0], gEx = PACE.arrive[1], gA = 0, slowK = 1, slows = 0, gHalf = "in";
    // you
    let mode = "none", chest = null, chestSaid = false, pid = null, fingerTh = null, lastFinger = -9, liftSaid = false;
    let yTh = null, yThS = 0, yOmega = 0, yA = 0, lastRead = -1, noneSaid = false;
    let sigMid = null, chestSign = 1, signFixed = false, hPrev = null, hVel = 0, hSide = 1;
    const tr = turner(0.6), swings = [], rises = [], falls = [];
    let stall = 0, maxStall = 0, stallTh = 0, tornSaid = false, closedSaid = false;
    const seams = [{ torn: 0, glow: 0, ok: 0, gap: 0, at: -9 }, { torn: 0, glow: 0, ok: 0, gap: 0, at: -9 }]; // 0 near, 1 far
    const tears = []; // { th, t } — gaps away from the joints too
    let streak = 0, warmth = 0, rounds = 0, roundsOk = 0, roundGap = false, lastCross = null, prevTh = null;
    const crossT = []; // times you passed the near joint (for your pace)
    const trail = []; // { t, th }
    let fade = 0, calm = 0, slowEl = null, downEl = null;

    scr.classList.add("rite", "rite-sv");
    scr.insertAdjacentHTML("beforeend", `
      <div class="sv-top layer">
        <div class="sv-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer sv-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".sv-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const line = mk("sv-say", `<div class="s-a"></div>`);
    const hint = mk("sv-hint");
    const cv = document.createElement("canvas");
    cv.className = "sv-water";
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

    /* ---------------- sound: only the approved soft breath, following the guiding light; a tick at each joint */
    function breath(inhale, dur) {
      if (!(ctx.soundOn() && AC && AC.playBreath)) return;
      AC.playBreath(inhale ? { inhale: true, dur, level: 0.2, warmth: 0.6, fill: 0.92 } : { inhale: false, dur, level: 0.22, warmth: 0.62, even: true, fill: 0.94 });
    }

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
      const lastLine = last ? (last.p != null ? tx("last", { when: whenText(last.ts), p: num(last.p) }) : tx("lastPlain", { when: whenText(last.ts) })) : "";
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx("sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${long ? v("", `<p>${esc(typo(tx("v1")))}</p>`) : ""}
        ${v("", `<p>${esc(typo(tx("v2")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v3")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v4")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(tx("safe")))}</p>${firstTime && !inProgram ? `<p>${esc(typo(tx("first")))}</p>` : ""}`)}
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
        ls.set("dsm_sv_cfg", cfg);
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
      ui.verses.classList.add("sv-gone");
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

    /* ---------------- timing (catalog: in 1 min · circle 4 · body in the circle 3 · descent 1 · rest 1), fitted to the step.
     * The first time ever, outside a program: five minutes, as the catalog asks. */
    function makePlan() {
      const total = demo || ctx.stepSec || (firstTime ? 300 : 600);
      const k = total / 600;
      return { total, arrive: Math.max(14, 60 * k), circle: Math.max(36, 240 * k), body: Math.max(30, 180 * k), descent: Math.max(20, 60 * k), rest: Math.max(14, 60 * k) };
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
      ctx.track("sv_start", { phone: cfg.phone, eyes: cfg.eyes ? 1 : 0, program: inProgram ? 1 : 0, first: firstTime ? 1 : 0 });
      setTimeout(() => { if (alive) toArrive(); }, 900);
    }
    function setPhase(p) { phase = p; e = 0; }
    const ROUND = { arrive: "r0", circle: "r1", body: "r2", descent: "r3", rest: "r4" };
    function roundText() { ui.round.textContent = ROUND[phase] ? tx(ROUND[phase]) : ""; }
    function series(keys, dur) {
      const n = keys.length, ph = phase;
      keys.forEach((k, i) => later(dur * (i / n), () => phase === ph && say(tx(k), i < n - 1 ? dur / n * 0.86 : 0)));
    }
    function stones(on) {
      ui.ctl.innerHTML = "";
      slowEl = downEl = null;
      if (!on) return;
      slowEl = ctx.stoneEl({ seed: 2133, w: 112, h: 62, mineral: "slate", label: tx("slow"), cls: "small", fs: 14 });
      downEl = ctx.stoneEl({ seed: 2134, w: 112, h: 62, mineral: "basalt", label: tx("down"), cls: "small", fs: 14 });
      ui.ctl.appendChild(slowEl);
      ui.ctl.appendChild(downEl);
      ctx.liveStone(slowEl, slower, { delay: 0.6 });
      ctx.liveStone(downEl, () => { if (phase === "circle" || phase === "body") { ctx.track("sv_down", { at: phase }); toDescent(); } }, { delay: 0.9 });
    }
    function slower() {
      if (phase !== "circle" && phase !== "body") return;
      slows++;
      slowK = Math.min(SLOW * SLOW, slowK * SLOW);
      SN.haptic("soft");
      setHint(tx("slowed"), 6);
    }
    function toArrive() {
      setPhase("arrive");
      lastRead = clock;
      roundText();
      placeLine();
      say(tx(mode === "chest" ? "chest1" : "hand1"));
      later(plan.arrive * 0.5, () => phase === "arrive" && say(tx("e1")));
    }
    function toCircle() {
      setPhase("circle");
      roundText();
      stones(true);
      series(["c1", "c2", "c3", "c4", "c5"], plan.circle);
    }
    function toBody() {
      setPhase("body");
      roundText();
      series(["b1", "b2", "b3", "b4"], plan.body);
    }
    function toDescent() {
      if (phase === "descent") return;
      setPhase("descent");
      roundText();
      stones(false);
      setHint("");
      series(["d1", "d2"], plan.descent);
    }
    function toRest() {
      setPhase("rest");
      roundText();
      say(tx("x1"));
      later(plan.rest * 0.5, () => { if (phase !== "rest") return; say(tx("x2")); if (document.documentElement.dataset.blackout === "true") ctx.setEyes(false); });
    }
    const num = (v, d) => { try { return v.toLocaleString(lang, { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }); } catch (_) { return v.toFixed(d || 0); } };
    function result() {
      const iv = crossT.slice(1).map((x, i) => x - crossT[i]).filter((d) => d > 2.5 && d < 30);
      const rate = iv.length >= 2 ? 60 / median(iv) : null;
      const p = rounds >= 3 ? Math.round((roundsOk / rounds) * 100) : null;
      const where = seams[1].gap > seams[0].gap * 1.5 && seams[1].gap >= 2 ? "far" : seams[0].gap > seams[1].gap * 1.5 && seams[0].gap >= 2 ? "near" : null;
      return { rate, p, where, gaps: seams[0].gap + seams[1].gap + tears.length };
    }
    function toAfter() {
      setPhase("after");
      roundText();
      stones(false);
      const R = result();
      const seq = [tx("after1")];
      if (R.p != null) seq.push(tx("sumRounds", { n: rounds, p: num(R.p) }));
      else seq.push(tx("sumQuiet"));
      if (R.where) seq.push(tx(R.where === "far" ? "sumFar" : "sumNear"));
      if (R.rate) seq.push(tx("sumRate", { a: num(R.rate) }));
      if (slows) seq.push(tx("sumSlow"));
      seq.push(tx("fact"));
      seq.push(tx("ask"));
      seq.forEach((s, i) => later(i * 5.5, () => phase === "after" && say(s)));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), mode, rounds, p: R.p, where: R.where, rate: R.rate ? +R.rate.toFixed(1) : null, slows, program: inProgram ? 1 : 0 });
      ls.set("dsm_sv_v1", history.slice(-60));
      ctx.track("sv_done", { mode, rounds, p: R.p == null ? -1 : R.p, slows });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 2132, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- the ring on the water: centre, radius, a point at θ */
    let ring = null;
    function measureRing() {
      const w = innerWidth, H = innerHeight, hy = W.horizonY();
      const cy = clamp(hy + (H - hy) * 0.56, hy + 60, H - 210);
      const c = W.screenToWater(w * 0.5, cy);
      if (!c) return null;
      const a = W.waterToScreen(c[0] + 1, 0, c[1]);
      if (!a) return null;
      const ppu = Math.max(1, a[0] - w * 0.5);
      let R = Math.min(w * 0.4, 270) / ppu;
      for (let i = 0; i < 8; i++) {
        const n = W.waterToScreen(c[0], 0, c[1] - R), f = W.waterToScreen(c[0], 0, c[1] + R);
        if (n && f && n[1] < H - 150 && f[1] > hy + 14) break;
        R *= 0.88;
      }
      return { cx: c[0], cz: c[1], R };
    }
    function at(th, y, out) {
      const p = W.waterToScreen(ring.cx + ring.R * Math.sin(th), y, ring.cz - ring.R * Math.cos(th));
      if (!p) return null;
      out = out || [0, 0];
      out[0] = p[0]; out[1] = p[1];
      return out;
    }
    function screenTh(x, y) {
      if (!ring) return null;
      const wp = W.screenToWater(x, y);
      if (!wp) return null;
      const dx = wp[0] - ring.cx, dz = wp[1] - ring.cz;
      if (Math.hypot(dx, dz) < ring.R * 0.18) return null; // too close to the centre: the angle means nothing there
      return wrap(Math.atan2(dx, -dz));
    }

    /* ---------------- the finger goes round the ring */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".sv-top, .sv-foot, .stone, button, a, input, .whm-verses:not(.sv-gone)");
    const ACTIVE = ["arrive", "circle", "body", "descent"];
    const onDown = (ev) => {
      if (!alive || pid != null || skip(ev)) return;
      if (!ACTIVE.includes(phase)) return;
      if (mode === "chest" && chest && chest.ok && chest.still) return; // the belly leads; the glass is free
      const th = screenTh(ev.clientX, ev.clientY);
      if (th == null) return;
      pid = ev.pointerId;
      if (mode !== "hand") { if (chest) { chest.stop(); chest = null; } mode = "hand"; if (hint.dataset.t === tx("chestNo") || hint.dataset.t === tx("none")) setHint(""); }
      fingerTh = th; lastFinger = clock;
      if (yTh == null || clock - lastRead > 2) { yTh = th; yThS = th; }
    };
    const onMove = (ev) => {
      if (ev.pointerId !== pid) return;
      const th = screenTh(ev.clientX, ev.clientY);
      if (th != null) { fingerTh = th; lastFinger = clock; }
    };
    const onUp = (ev) => {
      if (ev.pointerId !== pid) return;
      pid = null;
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    const onResize = () => { fit(); placeLine(); ring = null; };
    window.addEventListener("resize", onResize);

    /* ---------------- the belly: turning points fix which way is "in" and give the size of a breath */
    function onTurn(kind, swing, dur) {
      if (!ACTIVE.includes(phase)) return;
      (kind === "top" ? rises : falls).push(dur);
      if (rises.length > 8) rises.shift();
      if (falls.length > 8) falls.shift();
      // in connected breathing in and out are about equal, so the sign is settled by which half starts the guide's in-breath
      if (!signFixed && rises.length >= 3 && falls.length >= 3) {
        signFixed = true;
        if (median(rises) > median(falls) * 1.25) { chestSign = -chestSign; tr.ext = null; tr.dir = 0; return; }
      }
      swings.push(Math.abs(swing)); if (swings.length > 6) swings.shift();
    }

    /* ---------------- passing a joint: seamless or torn */
    function crossJoint(j) {
      const S = seams[j];
      if (clock - S.at < 1.2) return; // jitter right on a joint is one crossing
      S.at = clock;
      const counted = phase === "circle" || phase === "body";
      if (stallTh != null && stall > GAP[mode === "chest" ? "chest" : "hand"] && Math.abs(angDiff(stallTh, j ? Math.PI : 0)) < 0.7) {
        S.torn = 1; S.ok = 0;
        if (counted) { S.gap++; roundGap = true; }
        const p = at(j ? Math.PI : 0, 0);
        const wp = p && W.screenToWater(p[0], p[1]);
        if (wp) W.ripple(wp[0], wp[1], 0.3);
        if (counted && !tornSaid) { tornSaid = true; setHint(tx(j ? "tornFar" : "tornNear"), 7); }
      } else {
        S.ok++;
        S.glow = 1;
      }
      stall = 0; stallTh = null;
      if (mode === "hand") { try { if (window.DSMTouch) window.DSMTouch.tap("water", { size: 0.2 }); } catch (_) {} SN.haptic(j ? "light" : "soft"); }
      if (j === 0) {
        crossT.push(clock); if (crossT.length > 40) crossT.shift();
        if (counted && lastCross != null) {
          rounds++;
          if (!roundGap) { roundsOk++; streak++; } else streak = 0;
          if (streak >= 3 && !closedSaid) { closedSaid = true; setHint(tx("closed"), 6); if (ctx.soundOn() && AC && AC.playStone) AC.playStone({ size: 0.16, ring: 0.8, soft: 0.8, gain: 0.012 }); }
        }
        lastCross = clock; roundGap = false;
      }
    }

    /* ---------------- drawing */
    function glow(x, y, r, a, c) {
      if (a < 0.004 || r < 0.5) return;
      const gr = g2.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${c},${a.toFixed(3)})`);
      gr.addColorStop(0.16, `rgba(${c},${(a * 0.85).toFixed(3)})`);
      gr.addColorStop(0.42, `rgba(${c},${(a * 0.3).toFixed(3)})`);
      gr.addColorStop(1, `rgba(${c},0)`);
      g2.fillStyle = gr;
      g2.beginPath(); g2.arc(x, y, r, 0, TAU2); g2.fill();
    }
    function gapAt(th) {
      // how torn the ring is at θ: around the joints and at stand-stills elsewhere
      let g = 0;
      for (let j = 0; j < 2; j++) { const d = Math.abs(angDiff(th, j ? Math.PI : 0)); if (seams[j].torn > 0.02) g = Math.max(g, seams[j].torn * clamp01(1 - d / 0.22)); }
      for (const t of tears) { const d = Math.abs(angDiff(th, t.th)); g = Math.max(g, t.a * clamp01(1 - d / 0.12)); }
      return g;
    }
    function draw() {
      const w = innerWidth, h = innerHeight;
      g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      g2.clearRect(0, 0, w, h);
      if (fade < 0.005 || !ring) return;
      const day = W.daylight();
      const col = day > 0.5 ? "255,250,238" : "255,226,186";
      const gold = day > 0.5 ? "255,196,112" : "255,206,140";
      const cool = day > 0.5 ? "214,236,255" : "190,218,255";
      const N = 120, pts = [];
      for (let i = 0; i <= N; i++) { const th = (i / N) * TAU2; const p = at(th, 0.004); pts.push(p ? [p[0], p[1], th] : null); }
      // the ring: a thin line of light lying on the water, a wider soft band under it; it fills with warmth round by round
      const wm = clamp01(warmth);
      const lineA = fade * (0.32 + 0.4 * wm);
      g2.lineCap = "round"; g2.lineJoin = "round";
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < N; i++) {
          const a = pts[i], b = pts[i + 1];
          if (!a || !b) continue;
          const th = (i + 0.5) / N * TAU2;
          const torn = gapAt(th);
          if (torn > 0.6) continue;
          const near = 0.55 + 0.45 * (0.5 + 0.5 * Math.cos(th)); // the near half is closer, a touch brighter
          const al = lineA * near * (1 - torn);
          g2.beginPath(); g2.moveTo(a[0], a[1]); g2.lineTo(b[0], b[1]);
          if (pass === 0) { g2.strokeStyle = day > 0.5 ? `rgba(30,52,64,${(al * 0.12).toFixed(3)})` : `rgba(${gold},${(al * 0.16 * (0.4 + wm)).toFixed(3)})`; g2.lineWidth = 9 * near; }
          else { g2.strokeStyle = `rgba(${wm > 0.05 ? gold : col},${(al * 0.9).toFixed(3)})`; g2.lineWidth = (1.3 + 0.9 * wm) * near; }
          g2.stroke();
        }
      }
      // the joints: a seam of light where it was passed straight through, a dark gap where it froze
      for (let j = 0; j < 2; j++) {
        const p = at(j ? Math.PI : 0, 0.006);
        if (!p) continue;
        const S = seams[j], sc = j ? 0.62 : 1;
        glow(p[0], p[1], 20 * sc, fade * (0.16 + 0.5 * S.glow) * (1 - S.torn), gold);
        if (S.torn > 0.05) {
          g2.strokeStyle = `rgba(${cool},${(0.35 * S.torn * fade).toFixed(3)})`;
          g2.lineWidth = 0.8;
          g2.beginPath(); g2.ellipse(p[0], p[1], 11 * sc * (1.4 - S.torn * 0.4), 3.2 * sc * (1.4 - S.torn * 0.4), 0, 0, TAU2); g2.stroke();
        }
      }
      // your trail: the last few seconds of your breath on the ring
      if (yA > 0.01 && trail.length > 1) {
        for (let i = 1; i < trail.length; i++) {
          const s0 = trail[i - 1], s1 = trail[i];
          const age = clock - s1.t;
          if (age > 2.6) continue;
          if (Math.abs(angDiff(s1.th, s0.th)) > 0.6) continue;
          const a = at(s0.th, 0.01), b = at(s1.th, 0.01);
          if (!a || !b) continue;
          g2.strokeStyle = `rgba(${cool},${(fade * yA * 0.7 * (1 - age / 2.6)).toFixed(3)})`;
          g2.lineWidth = 2.4;
          g2.beginPath(); g2.moveTo(a[0], a[1]); g2.lineTo(b[0], b[1]); g2.stroke();
        }
      }
      // the guiding light, a little above the water, and its reflection
      const lift = 0.07;
      const gp = at(gTh, lift), gr = at(gTh, -lift);
      const depth = 0.62 + 0.38 * (0.5 + 0.5 * Math.cos(gTh));
      const together = yTh != null && yA > 0.2 ? clamp01(1 - Math.abs(angDiff(yThS, gTh)) / 0.5) : 0;
      if (gp) {
        glow(gp[0], gp[1], 48 * depth, (day > 0.5 ? 0.42 : 0.3) * gA * fade, gold);
        glow(gp[0], gp[1], 15 * depth, 0.95 * gA * fade, together > 0.5 ? "255,250,236" : gold);
        glow(gp[0], gp[1], 4.5 * depth, gA * fade, "255,252,244");
      }
      if (gr) glow(gr[0], gr[1] + 2, 16 * depth, 0.16 * gA * fade, gold);
      // you: a cooler light on the ring; in step, the two lights become one
      if (yTh != null && yA > 0.01) {
        const yp = at(yThS, 0.03), yr = at(yThS, -0.03);
        const d2 = 0.62 + 0.38 * (0.5 + 0.5 * Math.cos(yThS));
        if (yp) { glow(yp[0], yp[1], 22 * d2, 0.28 * yA * fade, cool); glow(yp[0], yp[1], 6 * d2, 0.95 * yA * fade * (1 - together * 0.5), "246,252,255"); }
        if (yr) glow(yr[0], yr[1] + 1.5, 9 * d2, 0.12 * yA * fade, cool);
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
      if (!ring) { ring = measureRing(); if (!ring) return; }
      const active = ACTIVE.includes(phase);
      fade = lerp(fade, phase === "after" ? (e > 14 ? 0 : 0.6) : phase === "rest" ? 0.35 : 1, dt * 0.5);

      // the guiding light: its pace eases between the phases, it never stops
      let want;
      if (phase === "arrive") want = PACE.arrive;
      else if (phase === "circle") { const u = ease(e / 20); want = [lerp(PACE.arrive[0], PACE.circle[0] * slowK, u), lerp(PACE.arrive[1], PACE.circle[1] * slowK, u)]; }
      else if (phase === "body") want = [PACE.circle[0] * slowK, PACE.circle[1] * slowK];
      else if (phase === "descent") { const u = ease(e / plan.descent); want = [lerp(PACE.circle[0] * slowK, PACE.descent[0], u), lerp(PACE.circle[1] * slowK, PACE.descent[1], u)]; }
      else want = PACE.descent;
      gIn = lerp(gIn, want[0], 1 - Math.exp(-dt / 2)); gEx = lerp(gEx, want[1], 1 - Math.exp(-dt / 2));
      const gWant = phase === "rest" || phase === "after" ? 0 : 1;
      gA = lerp(gA, gWant, dt * (gWant ? 0.8 : 0.25));
      if (phase !== "after" && (phase !== "rest" || gA > 0.05)) {
        gTh = wrap(gTh + dt * Math.PI / (gTh < Math.PI ? gIn : gEx));
        const half = gTh < Math.PI ? "in" : "ex";
        if (half !== gHalf) {
          gHalf = half;
          if (phase !== "rest") {
            breath(half === "in", half === "in" ? gIn : gEx);
            if (mode !== "hand" || pid == null) SN.haptic(half === "in" ? "soft" : "light");
          }
        }
      }

      // read you
      let th = null;
      if (mode === "chest" && chest) {
        if (!chestSaid && e > 6 && phase === "arrive") {
          if (chest.ok && chest.still) { chestSaid = true; setHint(tx("chestOk"), 5); }
          else if (chest.ok && !chest.still && e > 9) { chestSaid = true; setHint(tx("shaky"), 7); }
          else if (e > 11 && !chest.ok) { chestSaid = true; setHint(tx("chestNo"), 8); chest.stop(); chest = null; mode = "hand"; lastRead = clock; }
        }
        if (chest && chest.ok && chest.still) {
          const v = chestSign * chest.sig, thr = Math.max(0.006, chest.std * 0.45);
          sigMid = sigMid == null ? v : lerp(sigMid, v, 1 - Math.exp(-dt / 8));
          tr.feed(v, clock, thr, onTurn);
          const unit = swings.length >= 2 ? median(swings) / 2 : thr * 2.5;
          const hc = clamp((v - sigMid) / Math.max(unit, 1e-4), -1, 1);
          // the side of the ring comes from where the breath is going right now (no lag of the turning points):
          // a held breath keeps its side and stands still at the joint, never slides back
          if (hPrev != null) hVel = lerp(hVel, (hc - hPrev) / Math.max(dt, 1e-3), 1 - Math.exp(-dt / 0.3));
          hPrev = hc;
          if (hVel > 0.06) hSide = 1; else if (hVel < -0.06) hSide = -1;
          const a = Math.acos(-hc); // a smooth breath goes round evenly; a held one stands still at a joint
          th = hSide >= 0 ? a : TAU2 - a;
          lastRead = clock;
        }
      } else if (mode === "hand") {
        if (pid != null && fingerTh != null) { th = fingerTh; lastRead = clock; }
        else if (clock - lastFinger < 0.25 && fingerTh != null) th = fingerTh;
        // a lifted finger tears the ring where it left it
        if (pid == null && yTh != null && clock - lastFinger > 1.2 && clock - lastFinger < 1.2 + dt * 1.5 && (phase === "circle" || phase === "body")) {
          tears.push({ th: yThS, t: clock, a: 1 }); roundGap = true;
          if (!liftSaid) { liftSaid = true; setHint(tx("lift"), 6); }
        }
      }
      if (mode !== "none" && active && clock - lastRead > (mode === "chest" ? 20 : 16)) {
        mode = "none";
        if (chest) { chest.stop(); chest = null; }
        if (!noneSaid) { noneSaid = true; setHint(tx("none"), 8); }
      }
      // your light: continuous, unwrapped; its speed tells a stand-still from a turn
      if (th != null) {
        if (yTh == null) { yTh = th; yThS = th; prevTh = th; }
        const d = angDiff(th, yTh);
        yTh = wrap(yTh + d);
        const prevS = yThS;
        yThS = wrap(yThS + angDiff(yTh, yThS) * (1 - Math.exp(-dt / 0.12)));
        const step = angDiff(yThS, prevS);
        yOmega = lerp(yOmega, Math.abs(step) / Math.max(dt, 1e-3), 1 - Math.exp(-dt / 0.25));
        const expected = Math.PI / ((gIn + gEx) / 2);
        if (yOmega < expected * 0.3) { if (stall === 0) stallTh = yThS; stall += dt; maxStall = Math.max(maxStall, stall); }
        else if (stall > 0) {
          // a stand-still away from the joints tears the ring where it happened
          if (stall > GAP[mode === "chest" ? "chest" : "hand"] && stallTh != null && Math.abs(angDiff(stallTh, 0)) > 0.7 && Math.abs(angDiff(stallTh, Math.PI)) > 0.7 && (phase === "circle" || phase === "body")) {
            tears.push({ th: stallTh, t: clock, a: 1 }); roundGap = true;
          }
          if (Math.abs(angDiff(yThS, stallTh || 0)) > 0.8) { stall = 0; stallTh = null; }
        }
        // joints: forward through 0 (out → in) or π (in → out), either way round
        if (prevTh != null) {
          const a0 = prevTh, a1 = yThS, dd = angDiff(a1, a0);
          if (Math.abs(dd) < 1.2 && dd !== 0) {
            const crossed = (target) => { const s0 = angDiff(a0, target), s1 = angDiff(a1, target); return Math.sign(s0) !== Math.sign(s1) && Math.abs(s0) < 1 && Math.abs(s1) < 1; };
            if (crossed(0)) crossJoint(0);
            if (crossed(Math.PI)) crossJoint(1);
          }
        }
        prevTh = yThS;
        trail.push({ t: clock, th: yThS });
      }
      while (trail.length && clock - trail[0].t > 3) trail.shift();
      yA = lerp(yA, th != null && active ? 1 : 0, dt * (th != null ? 2 : 0.6));
      for (const S of seams) { S.glow = Math.max(0, S.glow - dt * 0.5); if (S.ok > 0) S.torn = Math.max(0, S.torn - dt * 0.5); }
      for (let i = tears.length - 1; i >= 0; i--) { tears[i].a -= dt / 9; if (tears[i].a <= 0) tears.splice(i, 1); }
      const wantWarm = phase === "circle" || phase === "body" ? clamp01(streak / 6) : phase === "descent" ? warmth : warmth * 0.98;
      warmth = lerp(warmth, wantWarm, dt * 0.4);

      // the water: a little alive while the wheel turns, a mirror after
      const live = phase === "circle" || phase === "body" ? 1 : 0;
      calm = lerp(calm, phase === "descent" ? 0.6 : phase === "rest" || phase === "after" ? 1 : 0, dt * 0.2);
      W.set("chop", lerp(lerp(base.chop, Math.max(base.chop, 0.38), live * 0.5), 0.05, calm));
      W.set("wind", lerp(base.wind, 0.04, calm));
      W.set("mist", lerp(base.mist, Math.min(base.mist, 0.1), calm));
      W.set("rain", 0); W.set("snow", 0);
      AMB.duck(0.4 + calm * 0.25);
      if (!reduce || clock % 0.1 < dt) draw();

      if (phase === "arrive") { if (e >= plan.arrive) toCircle(); }
      else if (phase === "circle") { if (e >= plan.circle) toBody(); }
      else if (phase === "body") { if (e >= plan.body) toDescent(); }
      else if (phase === "descent") { if (e >= plan.descent) toRest(); }
      else if (phase === "rest") { if (e >= plan.rest) { say(""); toAfter(); } }
    };
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("resize", onResize);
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
    // test hooks: step through the story, feed a belly signal, read where a point of the ring is on screen
    return {
      destroy: cleanup,
      _debug: () => ({ phase, e, mode, gTh, gIn, gEx, slowK, yTh: yThS, rounds, roundsOk, streak, warmth, seams: seams.map((s) => ({ ...s })), tears: tears.length, maxStall, plan, result: plan ? result() : null }),
      _chest: (x, y, z) => { if (!chest) { chest = chestSensor(); mode = "chest"; } chest.feed(x, y, z); },
      _at: (th) => (ring ? at(th, 0) : null),
      _guide: () => gTh,
    };
  });
})();
