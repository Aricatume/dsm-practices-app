/* Rite: soft breathing (catalog: myagkoe-dyhanie) — «Пёрышко на воде» / "A feather on the water".
 * The sleeper's breath: quiet, light, less air than you are used to, and no effort. Not a pace to follow —
 * your own breath, made visible, and then made smaller.
 *   Close to you a white feather lies on still water. Each breath of yours reaches it as a soft swell:
 *   the feather lifts and settles, and a ring goes out from it — the more air, the wider the ring.
 *   measure  — a few ordinary breaths: the lake remembers their size as a faint ring, "your usual measure"
 *   effort   — who breathes? chest, shoulders, neck; let what helps for no reason fall on the out-breath
 *   less     — a third less air, quieter, so the feather barely stirs; a second, inner ring marks the third
 *   after    — back to ordinary breathing; how does it breathe now?
 * How your breath is read (always with a fallback):
 *   on the chest — the phone lies on the chest (or belly), screen up: the accelerometer feels the rise
 *                  (gravity shifts between the axes by a few hundredths of g); the size of each breath is the
 *                  swing of that signal, so it does not matter which way the phone lies;
 *   in the hand  — a finger on the water: slide it up as you breathe in, as far as the breath goes, let it sink back;
 *   neither      — the feather rocks on a slow swell (4.5 s in, 5.5 s out) that grows smaller and quieter by itself;
 *                  the approved soft breath sound (AC.playBreath) follows it, quieter with every breath.
 * Honest numbers only: "the breath is ≈ 31% smaller" comes from the measured swing, phase "less" against
 * "measure". If it did not get smaller, it says so (catalog: the check is sound and volume, not intention).
 * Air hunger must not grow: breaths far below the measure for a while → "don't push — breathe a little deeper".
 * Distinct from the other breath stories: coherent = a light pacing you, sigh = mist, 4-7-8 = night glass;
 * here nothing leads — you are measured against yourself, and stillness is the reward. */
(function () {
  "use strict";
  const ID = "myagkoe-dyhanie";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const median = (a) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const THIRD = 0.67; // "a third less air"

  const TX = window.DSMRiteText_myagkoe || {};

  /* ---------------- the chest: same reading as coherent breathing (low-pass, drift removed, the axis that moves most) */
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
        else if (T.ext - v > thr && T.extT - T.lastT > minHalf) { on("top", T.ext - T.lastVal, T.extT - T.lastT); T.lastVal = T.ext; T.lastT = T.extT; T.dir = -1; T.ext = v; T.extT = t; }
      }
      if (T.dir < 0) {
        if (v < T.ext) { T.ext = v; T.extT = t; }
        else if (v - T.ext > thr && T.extT - T.lastT > minHalf) { on("bottom", T.lastVal - T.ext, T.extT - T.lastT); T.lastVal = T.ext; T.lastT = T.extT; T.dir = 1; T.ext = v; T.extT = t; }
      }
    };
    return T;
  }

  /* ---------------- the feather: drawn once, barb by barb, then laid on the water in perspective */
  function drawFeather() {
    const FW = 640, FH = 200;
    const c = document.createElement("canvas");
    c.width = FW; c.height = FH;
    const g = c.getContext("2d");
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    // the shaft: a gentle bend from the quill (left) to the tip (right)
    const sx = (u) => 28 + u * 586;
    const sy = (u) => 100 + Math.sin(u * Math.PI * 0.9) * -9 + u * 6;
    const slope = (u) => Math.atan2(sy(u + 0.002) - sy(u), sx(u + 0.002) - sx(u));
    const vane = (u, side) => {
      const v = Math.pow(Math.sin(Math.PI * clamp01((u - 0.1) / 0.92)), 0.55) * (u < 0.94 ? 1 : 1 - (u - 0.94) / 0.08);
      return Math.max(0, v) * (side > 0 ? 84 : 70);
    };
    // gaps where the barbs have parted, as on any real feather
    const gaps = [[0.38, 0.4, 1], [0.61, 0.625, -1], [0.74, 0.755, 1], [0.5, 0.51, -1]];
    // the down near the quill
    for (let i = 0; i < 160; i++) {
      const u = 0.07 + rnd() * 0.2, side = rnd() < 0.5 ? -1 : 1;
      const x0 = sx(u), y0 = sy(u);
      const a = slope(u) + side * (0.7 + rnd() * 0.9);
      const len = 40 + rnd() * 55;
      g.strokeStyle = `rgba(240,236,230,${(0.07 + rnd() * 0.1).toFixed(3)})`;
      g.lineWidth = 0.6 + rnd() * 0.5;
      g.beginPath(); g.moveTo(x0, y0);
      let x = x0, y = y0, aa = a;
      for (let s = 0; s < 8; s++) { aa += (rnd() - 0.5) * 0.45 + side * 0.06; x += Math.cos(aa) * len / 8; y += Math.sin(aa) * len / 8; g.lineTo(x, y); }
      g.stroke();
    }
    // the vanes: hundreds of barbs leaning toward the tip, curving softly
    for (const side of [1, -1]) {
      const N = side > 0 ? 330 : 300;
      for (let i = 0; i < N; i++) {
        const u = 0.16 + (i / N) * 0.82 + (rnd() - 0.5) * 0.002;
        const w = vane(u, side);
        if (w < 1.5) continue;
        let part = 0;
        for (const gp of gaps) if (gp[2] === side && u > gp[0] && u < gp[1]) part = (u - gp[0]) / (gp[1] - gp[0]);
        const x0 = sx(u), y0 = sy(u);
        const lean = 0.5 + (1 - u) * 0.22 + (part ? 0.16 * Math.sin(part * Math.PI) : 0) + (rnd() - 0.5) * 0.04;
        const a = slope(u) + side * (Math.PI / 2 - lean * 1.05);
        const len = w / Math.cos(lean * 0.55) * (0.94 + rnd() * 0.08) * (part ? 1 - 0.08 * Math.sin(part * Math.PI) : 1);
        const bend = side * (0.22 + rnd() * 0.06);
        const mx = x0 + Math.cos(a) * len * 0.55, my = y0 + Math.sin(a) * len * 0.55;
        const ex = x0 + Math.cos(a - bend) * len, ey = y0 + Math.sin(a - bend) * len;
        const edge = 0.55 + 0.45 * u;
        const grd = g.createLinearGradient(x0, y0, ex, ey);
        grd.addColorStop(0, `rgba(252,250,246,${(0.7 * edge).toFixed(3)})`);
        grd.addColorStop(0.7, `rgba(244,240,234,${(0.5 * edge).toFixed(3)})`);
        grd.addColorStop(1, "rgba(232,228,224,0.12)");
        g.strokeStyle = grd;
        g.lineWidth = 1.1 + rnd() * 0.4;
        g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
      }
    }
    // the shaft: a quill, translucent at the base, thinning to the tip
    for (let k = 0; k < 2; k++) {
      g.beginPath();
      for (let s = 0; s <= 60; s++) {
        const u = s / 60, x = sx(u * 0.99), y = sy(u * 0.99) - (k ? 0.6 : 0);
        if (!s) g.moveTo(x, y); else g.lineTo(x, y);
      }
      const grd = g.createLinearGradient(sx(0), 0, sx(1), 0);
      grd.addColorStop(0, k ? "rgba(255,252,246,.85)" : "rgba(214,206,194,.9)");
      grd.addColorStop(0.25, k ? "rgba(255,253,250,.8)" : "rgba(232,226,218,.9)");
      grd.addColorStop(1, "rgba(240,236,230,.25)");
      g.strokeStyle = grd;
      g.lineCap = "round";
      g.lineWidth = k ? 1.1 : 4.2;
      g.stroke();
    }
    return { c, FW, FH, cx: 320, cy: 100 };
  }

  const STYLE = `
.rite-md .md-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-md .md-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-md .md-foot { position: relative; z-index: 4; }
.md-say { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 24px; }
.md-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); font-size: clamp(17px, 4.9vw, 22px); white-space: normal; text-wrap: balance; max-width: 22em; margin: 0 auto; }
.md-hint { position: fixed; left: 0; right: 0; top: 160px; z-index: 3; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.35), var(--shadow-text); transition: opacity 1s; }
.md-water { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 2; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n && window.DSMi18n.riteText ? window.DSMi18n.riteText(ID, TX, lang) : Object.assign({}, TX.en, TX[lang]);
    const tx = (k, vars) => String(T[k] != null ? T[k] : (TX.en && TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

    if (!document.getElementById("md-style")) {
      const st = document.createElement("style");
      st.id = "md-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_md_v1", []);
    const last = history[history.length - 1];
    const cfg = Object.assign({ phone: coarse ? "chest" : "hand", eyes: false }, ls.get("dsm_md_cfg", {}));
    if (!["hand", "chest"].includes(cfg.phone)) cfg.phone = "hand";
    const CYCLE = { phone: ["chest", "hand"], eyes: [false, true] };
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_md_demo", 0)) || 0; // recording aid: seconds for the whole session

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0, hiddenAt = 0;
    let plan = null, base = null, lineAt = {};
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    // reading the breath
    let mode = "none", chest = null, chestSaid = false, pid = null, fingerV = null, sigMid = null;
    const tr = turner(0.7);
    const amps = { measure: [], effort: [], less: [] };
    const tops = { measure: [], less: [] };
    const rises = [], falls = [];
    let measure = 0, liveSwing = 0, chestSign = 1, signFixed = false, lastRead = 0, smallRow = 0, thirdSaid = false, stillSaid = false, recent = [];
    // the guide swell when nothing reads the breath
    let gPh = 0, gHalf = "in", gSize = 1, gCycles = 0;
    // the feather and its rings
    let fpos = null, lift = 0, liftV = 0, rock = 0, calm = 0, measureVis = 0, thirdVis = 0, fade = 0;
    const rings = [];

    scr.classList.add("rite", "rite-md");
    scr.insertAdjacentHTML("beforeend", `
      <div class="md-top layer">
        <div class="md-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer md-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".md-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const line = mk("md-say", `<div class="s-a"></div>`);
    const hint = mk("md-hint");
    const cv = document.createElement("canvas");
    cv.className = "md-water";
    document.body.appendChild(cv);
    const g2 = cv.getContext("2d");
    let dpr = 1;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    };
    fit();
    const F = drawFeather();
    const tint = document.createElement("canvas");
    tint.width = F.FW; tint.height = F.FH;
    const gt = tint.getContext("2d");
    let tintKey = "";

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
      const lastLine = last ? (last.less != null && last.less > 0 ? tx("last", { when: whenText(last.ts), p: last.less }) : tx("lastPlain", { when: whenText(last.ts) })) : "";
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
        ls.set("dsm_md_cfg", cfg);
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
      ui.verses.classList.add("md-gone");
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
      const go = ctx.stoneEl({ seed: 2111, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- timing (catalog: in 30 s · find the effort 1 min · less 1 min · out 30 s), fitted to the step */
    function makePlan() {
      const total = demo || ctx.stepSec || 180;
      const k = total / 180;
      const measureT = Math.max(16, 30 * k), effort = Math.max(20, 60 * k), less = Math.max(24, 60 * k), exit = Math.max(12, 30 * k);
      return { total, measure: measureT, effort, less, exit };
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
      ctx.track("md_start", { phone: cfg.phone, eyes: cfg.eyes ? 1 : 0, program: inProgram ? 1 : 0 });
      setTimeout(() => { if (alive) toMeasure(); }, 900);
    }
    function setPhase(p) { phase = p; e = 0; }
    const ROUND = { measure: "r0", effort: "r1", less: "r2", exit: "r3" };
    function roundText() { ui.round.textContent = ROUND[phase] ? tx(ROUND[phase]) : ""; }
    function toMeasure() {
      setPhase("measure");
      lastRead = clock;
      roundText();
      placeLine();
      say(tx(mode === "chest" ? "chest1" : "hand1"));
      later(Math.min(7, plan.measure * 0.3), () => phase === "measure" && say(tx("e1")));
    }
    function toEffort() {
      setPhase("effort");
      roundText();
      if (!measure) setMeasureFrom(amps.measure.concat(amps.effort));
      say(tx("f1"), plan.effort * 0.3);
      later(plan.effort * 0.34, () => phase === "effort" && say(tx("f2"), plan.effort * 0.3));
      later(plan.effort * 0.67, () => phase === "effort" && say(tx("f3")));
    }
    function toLess() {
      setPhase("less");
      roundText();
      if (!measure) setMeasureFrom(amps.measure.concat(amps.effort));
      say(tx("l1"), plan.less * 0.26);
      later(plan.less * 0.28, () => phase === "less" && say(tx("l2"), plan.less * 0.22));
      later(plan.less * 0.52, () => phase === "less" && say(tx("l3"), plan.less * 0.22));
      later(plan.less * 0.76, () => phase === "less" && say(tx("l4")));
    }
    function toExit() {
      setPhase("exit");
      roundText();
      setHint("");
      say(tx("x1"));
      later(plan.exit * 0.36, () => phase === "exit" && say(tx("x2")));
      later(plan.exit * 0.7, () => { if (phase !== "exit") return; say(tx("x3")); if (document.documentElement.dataset.blackout === "true") ctx.setEyes(false); });
    }
    function setMeasureFrom(list) {
      const m = median(list.slice(0, 6));
      if (m > 0 && list.length >= 2) {
        measure = m;
        if (phase === "measure" || phase === "effort") say(tx("e2"), 5);
        SN.haptic("soft");
      }
    }
    function result() {
      const lessList = amps.less.slice(Math.floor(amps.less.length * 0.35));
      if (!measure || lessList.length < 2) return null;
      const p = Math.round((1 - median(lessList) / measure) * 100);
      const rate = (ts) => { const iv = ts.slice(1).map((x, i) => x - ts[i]).filter((d) => d > 1.5 && d < 30); return iv.length >= 2 ? 60 / median(iv) : null; };
      return { p, a: rate(tops.measure), b: rate(tops.less) };
    }
    const num = (v) => { try { return v.toLocaleString(lang, { maximumFractionDigits: 0 }); } catch (_) { return String(Math.round(v)); } };
    function toAfter() {
      setPhase("after");
      roundText();
      const R = result();
      say(tx("after1"));
      let own = "";
      if (R) own = R.p >= 8 ? tx("sumLess", { p: R.p }) : tx("sumSame");
      else own = tx("sumQuiet");
      later(5, () => phase === "after" && say(own));
      if (R && R.a && R.b && Math.abs(R.a - R.b) >= 1) later(11, () => phase === "after" && say(tx("sumRate", { a: num(R.a), b: num(R.b) })));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), mode, less: R ? R.p : null, a: R && R.a ? +R.a.toFixed(1) : null, b: R && R.b ? +R.b.toFixed(1) : null, program: inProgram ? 1 : 0 });
      ls.set("dsm_md_v1", history.slice(-60));
      ctx.track("md_done", { mode, less: R ? R.p : -1 });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 2112, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- a breath, as read from the chest or the finger */
    function onTurn(kind, swing, dur, guided) {
      if (!["measure", "effort", "less", "exit"].includes(phase)) return;
      const s = Math.abs(swing);
      // the chest does not say which way is "in": the in-breath is the shorter half, so after a few breaths the sign settles
      if (!guided && mode === "chest") {
        (kind === "top" ? rises : falls).push(dur);
        if (rises.length > 8) rises.shift();
        if (falls.length > 8) falls.shift();
        if (!signFixed && rises.length >= 3 && falls.length >= 3) {
          signFixed = true;
          if (median(rises) > median(falls) * 1.12) { chestSign = -chestSign; tr.ext = null; return; }
        }
      }
      if (kind === "bottom" || !(s > 0)) { spawnRing(true); return; }
      // the top of a breath: its size counts (only a breath that was really read, never the guide's)
      if (dur < 0.6) return;
      if (!guided) {
        const list = amps[phase];
        if (list) list.push(s);
        if (tops[phase]) tops[phase].push(clock);
      }
      if (!guided && phase === "measure" && !measure && amps.measure.length >= 3) setMeasureFrom(amps.measure);
      const ratio = measure ? s / measure : guided ? s / 0.1 : 1;
      recent.push(ratio); if (recent.length > 4) recent.shift();
      settleRing(ratio);
      W.ripple(fpos ? fpos[0] : 0, fpos ? fpos[1] : 3, 0.18 + 0.5 * clamp(ratio, 0.1, 1.4));
      if (phase === "less" && measure && !guided) {
        if (ratio <= THIRD + 0.06 && !thirdSaid && amps.less.length >= 2) { thirdSaid = true; setHint(tx("third"), 6); SN.haptic("soft"); }
        smallRow = ratio < 0.33 ? smallRow + 1 : 0;
        if (smallRow >= 3) { smallRow = -6; setHint(tx("tooSmall"), 7); }
        if (!stillSaid && recent.length >= 3 && Math.max(...recent) < 0.6 && e > plan.less * 0.5) { stillSaid = true; later(2, () => setHint(tx("still"), 6)); }
      }
    }
    function spawnRing(live) {
      const r = { born: clock, r: 0.05, target: 0.05, live, done: 0 };
      rings.push(r);
      if (rings.length > 7) rings.shift();
    }
    function settleRing(ratio) {
      const r = rings[rings.length - 1];
      if (!r || !r.live) { spawnRing(true); return settleRing(ratio); }
      r.live = false; r.done = clock; r.target = RM * clamp(ratio, 0.08, 1.6);
    }
    const RM = 0.88; // world radius of the ring of "your usual measure"

    // the finger: slide up on the in-breath, as far as it goes; let it sink on the out-breath
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".md-top, .md-foot, .stone, button, a, input, .whm-verses:not(.md-gone)");
    const onDown = (ev) => {
      if (!alive || pid != null || skip(ev)) return;
      if (!["measure", "effort", "less", "exit"].includes(phase)) return;
      pid = ev.pointerId;
      if (mode === "chest" && chest && chest.ok && chest.still) { pid = null; return; }
      if (mode !== "hand") { mode = "hand"; if (chest) { chest.stop(); chest = null; } }
      fingerV = (window.innerHeight - ev.clientY) / window.innerHeight;
      tr.ext = null;
      if (window.DSMTouch) { try { window.DSMTouch.tap("water", { size: 0.4 }); } catch (_) {} }
      if (hint.dataset.t === tx("chestNo")) setHint("");
    };
    const onMove = (ev) => { if (ev.pointerId === pid) fingerV = (window.innerHeight - ev.clientY) / window.innerHeight; };
    const onUp = (ev) => { if (ev.pointerId === pid) { pid = null; fingerV = null; } };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    const onResize = () => { fit(); placeLine(); };
    window.addEventListener("resize", onResize);
    const onVis = () => {
      if (document.hidden) { hiddenAt = Date.now(); if (AC && AC.stopBreathGlide) AC.stopBreathGlide(); return; }
      hiddenAt = 0;
    };
    document.addEventListener("visibilitychange", onVis);

    /* ---------------- the guide swell (nothing reads the breath): 4.5 s in, 5.5 s out, smaller and quieter */
    function guideStep(dt) {
      const C = 10, gS = measure || 0.1;
      const prev = gPh;
      gPh += dt / C;
      const inT = 0.45;
      if (prev < inT && gPh >= inT) { gHalf = "ex"; onTurn("top", gSize * gS, 4.5, true); if (ctx.soundOn() && AC && AC.playBreath) AC.playBreath({ inhale: false, dur: 5.3, level: 0.06 + 0.16 * gSize, warmth: 0.62, even: true, fill: 0.9 }); }
      if (gPh >= 1) {
        gPh -= 1; gHalf = "in"; gCycles++;
        const want = phase === "less" ? lerp(1, THIRD, clamp01(e / (plan.less * 0.4))) : phase === "exit" || phase === "after" ? 1 : 1;
        gSize = want;
        onTurn("bottom", 0, 5.5, true);
        if (ctx.soundOn() && AC && AC.playBreath && phase !== "after") AC.playBreath({ inhale: true, dur: 4.3, level: 0.05 + 0.15 * gSize, warmth: 0.6, fill: 0.88 });
      }
      const u = gPh < inT ? ease(gPh / inT) : 1 - ease((gPh - inT) / (1 - inT));
      liveSwing = u * gSize * gS;
      return (u - 0.5) * gSize * gS;
    }

    /* ---------------- drawing: the feather on the water, its rings, your measure */
    function proj(x, y, z) { return W.waterToScreen(x, y, z); }
    function ringPath(cx, cz, r, wob) {
      g2.beginPath();
      let first = true;
      for (let s = 0; s <= 96; s++) {
        const a = (s / 96) * Math.PI * 2;
        const w = 1 + (wob || 0) * Math.sin(a * 5 + clock * 0.8);
        const p = proj(cx + Math.cos(a) * r * w, 0, cz + Math.sin(a) * r * w);
        if (!p) { first = true; continue; }
        if (first) { g2.moveTo(p[0], p[1]); first = false; } else g2.lineTo(p[0], p[1]);
      }
    }
    function strokeRing(cx, cz, r, alpha, col, dash, wob) {
      if (alpha < 0.004 || r <= 0.01) return;
      const near = proj(cx, 0, cz - r), far = proj(cx, 0, cz + r);
      const thick = near && far ? clamp((near[1] - far[1]) / 70, 0.6, 2.2) : 1;
      ringPath(cx, cz, r, wob);
      g2.setLineDash(dash ? [thick * 2, thick * 6] : []);
      g2.strokeStyle = `rgba(${col},${(alpha * 0.12).toFixed(3)})`;
      g2.lineWidth = thick * 4.5;
      g2.stroke();
      g2.strokeStyle = `rgba(${col},${(alpha * 0.55).toFixed(3)})`;
      g2.lineWidth = thick * 0.8;
      g2.stroke();
      g2.setLineDash([]);
    }
    function featherTint(day) {
      const key = (day * 20 | 0) + ":" + (fade * 10 | 0);
      if (key === tintKey) return;
      tintKey = key;
      gt.clearRect(0, 0, F.FW, F.FH);
      gt.globalCompositeOperation = "source-over";
      gt.drawImage(F.c, 0, 0);
      // by night the feather takes the colour of the dark: dim and cool; at dusk a little warm
      const dark = 1 - (0.32 + 0.68 * day);
      gt.globalCompositeOperation = "source-atop";
      gt.fillStyle = `rgba(${day > 0.3 ? "70,64,58" : "18,26,40"},${dark.toFixed(3)})`;
      gt.fillRect(0, 0, F.FW, F.FH);
      gt.globalCompositeOperation = "source-over";
    }
    function draw() {
      const w = innerWidth, h = innerHeight;
      g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      g2.clearRect(0, 0, w, h);
      if (!fpos || fade < 0.005) return;
      const day = W.daylight();
      const [fx, fz] = fpos;
      const col = day > 0.5 ? "255,251,240" : "255,226,184";
      // rings of breaths
      for (const r of rings) {
        const age = clock - r.born;
        if (r.live) {
          const unit = measure || (mode === "none" ? 0.1 : 0);
          const grow = unit ? RM * clamp(liveSwing / unit, 0.05, 1.6) : 0.08 + Math.min(age, 6) * 0.12;
          r.r += (grow - r.r) * 0.12;
        } else r.r += (r.target - r.r) * 0.06;
        const since = r.live ? 0 : clock - r.done;
        const a = fade * Math.min(1, age * 1.5) * (r.live ? 0.75 : Math.max(0, 1 - since / 7)) * 0.9;
        strokeRing(fx, fz, r.r, a, col, false, 0.01);
      }
      // your usual measure, and the inner third
      strokeRing(fx, fz, RM, fade * measureVis * (phase === "less" ? 0.35 : 0.55), "255,236,200", true, 0);
      strokeRing(fx, fz, RM * THIRD, fade * thirdVis * 0.6, "220,240,255", true, 0);

      // the feather: an affine frame from three projected points, so it lies in the water's perspective and rocks in 3D
      const ang = -0.22 + Math.sin(clock * 0.05) * 0.06; // slowly turning, as feathers do
      const L = 1.25; // world length of the feather (a large swan-like feather, close by)
      const ax = [Math.cos(ang), Math.sin(ang)], px = [-Math.sin(ang), Math.cos(ang)];
      const s = L / F.FW;
      const y0 = Math.max(0, lift) + 0.004;
      const P0 = proj(fx, y0, fz);
      const Pu = proj(fx + ax[0] * s * 100, y0 + Math.sin(rock * 0.6) * s * 100 * 0.25, fz + ax[1] * s * 100);
      const Pv = proj(fx + px[0] * s * 100, y0 + Math.sin(rock) * s * 100, fz + px[1] * s * 100);
      if (!P0 || !Pu || !Pv) return;
      const a = [(Pu[0] - P0[0]) / 100, (Pu[1] - P0[1]) / 100], b = [(Pv[0] - P0[0]) / 100, (Pv[1] - P0[1]) / 100];
      // a feather is never quite flat: its vanes curl up a little, so from a low eye it never reads as a mere line
      const la = Math.hypot(a[0], a[1]), lb = Math.hypot(b[0], b[1]);
      if (lb < la * 0.62 && lb > 1e-6) { const k = (la * 0.62) / lb; b[0] *= k; b[1] *= k; }
      // where it touches: a dark meniscus and a soft shadow under it on the water
      const W0 = proj(fx, 0, fz);
      if (W0) {
        g2.save();
        g2.setTransform(dpr * a[0], dpr * a[1], dpr * b[0], dpr * b[1], dpr * W0[0], dpr * W0[1]);
        const sh = g2.createRadialGradient(0, 0, 0, 0, 0, F.FW * 0.5);
        sh.addColorStop(0, `rgba(8,14,20,${(0.34 * fade * (0.4 + 0.6 * day) * (1 - clamp01(lift * 12))).toFixed(3)})`);
        sh.addColorStop(1, "rgba(8,14,20,0)");
        g2.fillStyle = sh;
        g2.beginPath(); g2.ellipse(0, 4, F.FW * 0.48, F.FH * 0.32, 0, 0, Math.PI * 2); g2.fill();
        g2.restore();
      }
      featherTint(day);
      g2.save();
      g2.globalAlpha = fade;
      g2.setTransform(dpr * a[0], dpr * a[1], dpr * b[0], dpr * b[1], dpr * (P0[0] - a[0] * F.cx - b[0] * F.cy), dpr * (P0[1] - a[1] * F.cx - b[1] * F.cy));
      g2.drawImage(tint, 0, 0);
      g2.restore();
    }

    /* ---------------- per frame */
    const P = W.params;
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
        fpos = W.screenToWater(innerWidth * 0.5, clamp(hy + (innerHeight - hy) * 0.64, hy + 40, innerHeight - 160)) || [0, 3];
      }
      fade = lerp(fade, phase === "after" && e > 14 ? 0.6 : 1, dt * 0.6);

      // read the breath
      const active = ["measure", "effort", "less", "exit"].includes(phase);
      let v = null, thr = 0;
      if (mode === "chest" && chest) {
        if (!chestSaid && e > 6 && phase === "measure") {
          if (chest.ok && chest.still) { chestSaid = true; setHint(tx("chestOk"), 5); }
          else if (chest.ok && !chest.still && e > 9) { chestSaid = true; setHint(tx("shaky"), 7); }
          else if (e > 11 && !chest.ok) { chestSaid = true; setHint(tx("chestNo"), 8); chest.stop(); chest = null; mode = "hand"; }
        }
        if (chest && chest.ok && chest.still) { v = chestSign * chest.sig; thr = Math.max(0.006, chest.std * 0.45); }
      } else if (mode === "hand" && fingerV != null) {
        v = fingerV; thr = 0.012;
      }
      if (v != null) lastRead = clock;
      if (mode === "hand" && v == null && phase === "measure" && e > 10 && !lineAt.touch) { lineAt.touch = 1; setHint(tx("hand1"), 8); }
      // nothing reads the breath for a while: the lake breathes by itself, slow and getting smaller
      if (mode !== "none" && v == null && active && clock - lastRead > (mode === "chest" ? 18 : 13)) { mode = "none"; if (chest) { chest.stop(); chest = null; } }
      if (mode === "none" && active) { v = guideStep(dt); }
      else if (v != null) { tr.feed(v, clock, thr, onTurn); liveSwing = tr.lastVal != null ? Math.abs(v - tr.lastVal) : 0; }
      if (v != null) {
        sigMid = sigMid == null ? v : lerp(sigMid, v, 1 - Math.exp(-dt / 6));
        // the feather rides the swell: as large as your breath against your own measure
        const scale = measure ? measure : Math.max(thr * 4, 1e-3);
        const bob = clamp((v - sigMid) / scale, -1.2, 1.2);
        const tgt = bob * 0.035 * (reduce ? 0.4 : 1);
        liftV += ((tgt - lift) * 6 - liftV * 3.2) * dt;
        lift += liftV * dt;
        rock = lerp(rock, bob * 0.22, dt * 2);
      } else { lift = lerp(lift, 0, dt); rock = lerp(rock, 0, dt); }

      // the measure and the third appear as rings
      measureVis = lerp(measureVis, (measure || (mode === "none" && phase !== "measure")) && phase !== "after" ? 1 : 0, dt * 0.8);
      thirdVis = lerp(thirdVis, phase === "less" ? 1 : 0, dt * 0.6);

      // the lake goes still as the breath gets small and the session goes on
      const prog = phase === "measure" ? 0 : phase === "effort" ? 0.25 * e / plan.effort : phase === "less" ? 0.25 + 0.5 * e / plan.less : 0.85;
      const small = recent.length ? clamp01((1.05 - median(recent)) / 0.45) : 0;
      calm = lerp(calm, ease(Math.max(prog, small * 0.9)), dt * 0.4);
      W.set("chop", lerp(base.chop, 0.03, calm));
      W.set("wind", lerp(base.wind, 0.03, calm));
      W.set("mist", lerp(base.mist, Math.min(base.mist, 0.05), calm));
      W.set("rain", 0); W.set("snow", 0);
      AMB.duck(0.4 + calm * 0.3);
      draw();

      if (phase === "measure") { if (e >= plan.measure) toEffort(); }
      else if (phase === "effort") { if (e >= plan.effort) toLess(); }
      else if (phase === "less") { if (e >= plan.less) toExit(); }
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
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.dataset.riteTap = "";
      if (chest) chest.stop();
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
    // test hook: lets a recording step through the story and feed a chest signal without a phone
    return {
      destroy: cleanup,
      _debug: () => ({ phase, e, mode, measure, amps, recent, calm, lift, fpos, plan, result: result() }),
      _chest: (x, y, z) => { if (!chest) { chest = chestSensor(); mode = "chest"; } chest.feed(x, y, z); },
    };
  });
})();
