/* Rite: visual fixation (catalog: vizualnaya-fiksaciya) — «Неподвижная звезда» / "The star that stays".
 * Night comes down and time runs faster: the whole sky wheels around one star, and that star does not move.
 * The sky is taken as a long exposure: while the attention holds, the stars draw even arcs; when it drifted, the
 * person touches the screen, the arc breaks off and goes on. The picture at the end is the attention itself:
 * three rings, one for each series, with a gap at every return.
 *   in      — sit, three calm exhales, where is the attention now
 *   series  — 3 × 38 s on the star, which gets smaller each time; between them the sky stops, look far away, blink
 *             (after a held gaze a still sky may seem to drift back: the motion aftereffect, made by one's own eyes)
 *   beam    — narrow 12, the whole sky 12, narrow 12
 *   out     — let the star go, look far away
 * The device: a phone in the hands is a camera with an open shutter, a tremor of the hand leaves a notch in the
 * arcs. The star itself never shakes: it is what the eyes rest on. A phone that stands is a tripod: a knock on the
 * table marks a return as well as a touch. No sensor can see where the gaze is, and the rite does not pretend to:
 * returns are marked by the person (touch, knock, Space). */
(function () {
  "use strict";
  const ID = "vizualnaya-fiksaciya";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp01(a).toFixed(3)})`;
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const HORIZON = 0.64, POLE = 0.28;   // the shore line on the screen; how far above it the star stands (share of the height)
  const FOCAL = 1.45, STEP = 0.35 * DEG;
  const NIGHT = -0.34;                 // the sun's height in the story's night
  const GAP = 7 * DEG;                 // a return on the final picture
  const CORE = [2.7, 2.1, 1.6];        // the star gets smaller with each series
  // star colours by temperature, as a camera sees them
  const HUES = [[168, 196, 255], [202, 218, 255], [238, 242, 255], [255, 244, 226], [255, 220, 176], [255, 190, 140]];

  const TX = window.DSMRiteText_fix || {};

  const STYLE = `
.rite-vf .vf-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-vf .vf-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-vf .vf-foot { position: relative; z-index: 4; }
.vf-say { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 24px; }
.vf-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: 0 1px 12px rgba(0,0,0,.4), var(--shadow-text); font-size: clamp(18px, 5vw, 25px); line-height: 1.34; text-wrap: balance; max-width: 22em; margin: 0 auto; }
.vf-hint { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; text-wrap: balance;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.4), var(--shadow-text); transition: opacity 1s; }
.vf-cv { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 1; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n && window.DSMi18n.riteText ? window.DSMi18n.riteText(ID, TX, lang) : Object.assign({}, TX.en, TX[lang]);
    const tx = (k, vars) => String(T[k] != null ? T[k] : (TX.en && TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));

    if (!document.getElementById("vf-style")) {
      const st = document.createElement("style");
      st.id = "vf-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_vf_v1", []);
    const last = history[history.length - 1];
    const calmer = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cfg = Object.assign({ sky: calmer ? "slow" : "turn" }, ls.get("dsm_vf_cfg", {}));
    const CYCLE = { sky: ["turn", "slow"] };
    if (!CYCLE.sky.includes(cfg.sky)) cfg.sky = "turn";
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_vf_demo", 0)) || 0; // recording aid: seconds for the whole session
    const total = demo || ctx.stepSec || 203;
    const SERIES = total < 110 && !demo ? 2 : 3;
    const hasTouch = (navigator.maxTouchPoints || 0) > 0;
    // in the north the sky turns against the clock around the pole, in the south with it
    const SPIN = W.geo && W.geo.lat < 0 ? 1 : -1;

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, segI = -1, seg = null, base = null;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    const elev0 = W.sunDirection().raw.elev; // the real hour, even if another story still holds the sun
    let night = 0, viewK = 0, omega = 0, theta = 0, drawn = 0; // turned / already on the film, radians
    let focus = 0, star = 0, core = CORE[0], twin = 0, wide = 0, flare = 0, film = 1, shut = 0;
    const recs = [];                    // {dur, sweep, breaks: [s], wob: [[x, y]…], shake, n}
    let handX = 0, handY = 0;           // where the hand has moved the picture, css px
    let returns = 0, lastBack = -9, rec = null, shot = null;

    scr.classList.add("rite", "rite-vf");
    scr.insertAdjacentHTML("beforeend", `
      <div class="vf-top layer">
        <div class="vf-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer vf-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".vf-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const line = mk("vf-say", `<div class="s-a"></div>`);
    const hint = mk("vf-hint");
    const cv = document.createElement("canvas");
    cv.className = "vf-cv";
    document.body.appendChild(cv);
    const g = cv.getContext("2d");
    // the film: arcs are drawn once, a short piece at a time, and stay
    const film$ = document.createElement("canvas"), fg = film$.getContext("2d");
    let dpr = 1, vw = 0, vh = 0, sky = [], skyR = 0;
    const px = () => vw / 2, py = () => vh * (HORIZON - POLE);
    const rnd = (i, k) => Math.abs(Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w; cv.height = h;
        vw = innerWidth; vh = innerHeight;
        film$.width = w; film$.height = Math.round(h * HORIZON);
        skyR = Math.hypot(vw / 2, vh * Math.max(POLE, HORIZON - POLE)) + 8;
        const n = Math.round(clamp((Math.PI * skyR * skyR) / 3600, 110, 340));
        sky = Array.from({ length: n }, (_, i) => {
          const m = Math.pow(rnd(i, 3), 3.2);     // few bright stars, many faint ones
          return { r: Math.sqrt(lerp(Math.pow(18 / skyR, 2), 1, (i + rnd(i, 1)) / n)) * skyR, a: rnd(i, 2) * TAU, m, hue: HUES[Math.floor(rnd(i, 4) * HUES.length)], tw: rnd(i, 5) * 9, p: null };
        });
        if (shot) shot.u = 0; // turned the phone on the last screen: the picture is printed again
      }
      line.style.top = `${vh * 0.7}px`;
      hint.style.top = `${vh * 0.7 + 66}px`;
    };
    fit();
    function surface(el, text) {
      const a = el.querySelector(".s-a");
      text = text || "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      const showIt = () => {
        a.textContent = text;
        if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 1200, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
      if (!a.textContent || !el.animate) { showIt(); return; }
      const out = el.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-14px) scale(1.03)", filter: "blur(6px)" }], { duration: 700, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => { if (!alive) return; out.cancel(); showIt(); };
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
    function optWord(key) {
      const v = cfg[key];
      const label = tx(`${key}_${v}`);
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
      const p = (k) => `<p>${esc(typo(tx(k)))}</p>`;
      const lastLine = last ? tx("last", { when: whenText(last.ts), n: last.n || 0, s: last.longest || 0 }) : "";
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx("sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${v("", p("v1"))}
        ${v("", p("v2"))}
        ${v("", p(hasTouch ? "v3" : "v3d"))}
        ${v("", p(hasTouch ? "v4" : "v4d"))}
        ${SERIES === 3 ? v("", p("v5")) : ""}
        ${v("wv-safe", p("safe"))}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${esc(tx("skyLead"))} ${optWord("sky")}</p>`)}
        ${lastLine ? v("", `<p class="wv-quiet">${esc(lastLine)}</p>`) : ""}
        ${v("wv-noise", `${p("noise")}<div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        ls.set("dsm_vf_cfg", cfg);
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
      ui.verses.classList.add("vf-gone");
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
      const go = ctx.stoneEl({ seed: 3121, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- the way in seconds (catalog: in 15 · three series of 40 with rests of 10 · beam 45 · out 15), fitted
     * to the step. say: [share of the segment, line] — few words while the eyes rest on the star */
    function makePlan() {
      const S = [{ k: "enter", s: 15, say: [[0, hasTouch ? "in1" : "in1d"], [0.36, "in2"], [0.7, "in3"]] }];
      const talk = [[[0.02, "a1"], [0.3, "a2"], [0.62, "a3"]], [[0.02, "b1"], [0.45, "b2"]], [[0.02, "c1"]]];
      const rest = [[[0, "r1"], [0.5, "r2"]], [[0, "r3"]], [[0, "r3"]]];
      for (let i = 0; i < SERIES; i++) {
        S.push({ k: "hold", i, s: 38, say: talk[i] });
        S.push({ k: "rest", i, s: i === 0 ? 10 : 8, say: rest[i] });
      }
      S.push({ k: "beam", w: 0, s: 12, say: [[0, "n1"]] }, { k: "beam", w: 1, s: 12, say: [[0, "n2"]] }, { k: "beam", w: 0, s: 12, say: [[0, "n3"]] });
      S.push({ k: "exit", s: 12, say: [[0, "x1"], [0.5, "x2"]] });
      const sum = S.reduce((a, x) => a + x.s, 0), k = total / sum;
      S.forEach((x) => { x.s *= k; });
      return S;
    }

    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      askMotion(); // inside the tap: iPhone asks for the motion sensor only from a gesture
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      document.documentElement.dataset.riteTap = "1";
      AMB.duck(0.4);
      const P = W.params;
      base = { chop: clamp(P.chopT, 0.25, 1.3), wind: clamp(P.windT, 0.1, 1), cloud: P.cloud, flies: P.floraFlies };
      P.floraFlies = 0; // nothing else twinkles
      if (AC && AC.unlock) try { AC.unlock(); } catch (_) {}
      ctx.track("vf_start", { sky: cfg.sky, program: inProgram ? 1 : 0 });
      later(1.2, () => { phase = "work"; nextSeg(); });
    }
    function newFilm() {
      fg.setTransform(1, 0, 0, 1, 0, 0);
      fg.clearRect(0, 0, film$.width, film$.height);
      sky.forEach((q) => { q.p = null; });
      drawn = theta;
      film = 1;
    }
    function nextSeg() {
      segI++;
      seg = plan[segI];
      e = 0;
      if (!seg) { toAfter(); return; }
      seg.said = 0;
      rec = null;
      if (seg.k === "enter") {
        ui.round.textContent = tx("s0");
        // how the return is marked, said before the eyes settle on the star
        later(seg.s * 0.72, () => { if (phase === "work") setHint(tx(standing() ? "stands" : inHand() ? "shutter" : hasTouch ? "mark" : "markd"), seg.s * 0.42); });
        if (ctx.soundOn() && AC && AC.playBreath) {
          const s = seg.s;
          [0.36, 0.55, 0.74].forEach((u) => later(s * u, () => AC.playBreath({ inhale: false, dur: Math.min(2.6, s * 0.17), level: 0.32, warmth: 0.6 })));
        }
      } else if (seg.k === "hold") {
        ui.round.textContent = `${seg.i + 1} · ${SERIES}`;
        newFilm();
        rec = { dur: seg.s, sweep: 0, breaks: [], wob: [], shake: 0, n: 0 };
        recs.push(rec);
        padStart([220, 330]);
        bell(440); buzz("light");
      } else if (seg.k === "rest") { padStop(); bell(330); buzz("medium"); }
      else if (seg.k === "beam") {
        ui.round.textContent = tx(seg.w ? "s2" : "s1");
        if (!seg.w && plan[segI - 1].k === "rest") newFilm();
        padStart(seg.w ? [220, 277.2, 330, 440] : [220, 330]);
        bell(seg.w ? 330 : 440); buzz("light");
      } else { ui.round.textContent = tx("s4"); padStop(); bell(294); buzz("medium"); }
    }

    /* ---------------- the hand holding the camera */
    const M = { at: -9, g: null, slow: null, mag: 0, quiet: 0, unit: 0, blankTill: 0, x: 0, y: 0 };
    function blank(s) { M.blankTill = Math.max(M.blankTill, performance.now() / 1000 + s); }
    function buzz(kind) { SN.haptic(kind); blank(0.45); } // the motor shakes the sensor too
    function feed(x, y, z, t) {
      if (!alive || x == null || !isFinite(x)) return;
      const now = t != null ? t : performance.now() / 1000;
      const dt = clamp(now - M.at, 0.002, 0.1), fresh = now - M.at > 1;
      M.at = now;
      // Telegram clients differ: some report in g, some in m/s²
      const r = Math.hypot(x, y, z);
      if (!M.unit && r > 0.3) M.unit = r < 3 ? 9.81 : 1;
      const a = [x, y, z].map((v) => v * (M.unit || 1));
      if (!M.g || fresh) { M.g = a.slice(); M.slow = null; M.mag = 0; M.quiet = 0; return; }
      const k = 1 - Math.exp(-dt / 0.09);
      let d2 = 0;
      for (let i = 0; i < 3; i++) { const h = a[i] - M.g[i]; d2 += h * h; M.g[i] += h * k; }
      M.mag += (Math.sqrt(d2) - M.mag) * (1 - Math.exp(-dt / 0.03));
      // two angles of the phone against gravity; the slow part is how the person sits, the rest is the tremor
      const side = Math.atan2(M.g[0], Math.hypot(M.g[1], M.g[2])), nod = Math.atan2(M.g[2], Math.hypot(M.g[0], M.g[1]));
      if (!M.slow) M.slow = [side, nod];
      const ks = 1 - Math.exp(-dt / 1.6);
      M.slow[0] += (side - M.slow[0]) * ks; M.slow[1] += (nod - M.slow[1]) * ks;
      const deaf = now < M.blankTill;
      // a knock on the table, heard by a phone that stands: "it drifted, I'm back"
      if (!deaf && M.quiet > 2.5 && M.mag > 0.15) { back("knock"); blank(0.5); }
      M.quiet = M.mag < 0.035 ? M.quiet + dt : Math.max(0, M.quiet - dt * 3); // a table is stiller than any living hand
      if (deaf) return; // what the finger or the motor did is not the hand's
      const s = 0.42 * FOCAL * Math.min(vh, 844); // the angle as a lens would show it, softened by half
      // every living hand trembles a little: that barely shows, a real start of the hand does
      const soft = (v) => clamp((v * v * v) / (v * v + 90), -24, 24);
      M.x = soft((side - M.slow[0]) * s);
      M.y = soft((nod - M.slow[1]) * s);
    }
    const sensing = () => performance.now() / 1000 - M.at < 1.2;
    const standing = () => sensing() && M.quiet > 2.5;
    const inHand = () => sensing() && !standing();
    const offs = [];
    const onMotion = (ev) => { const a = ev.accelerationIncludingGravity; if (a && a.x != null) feed(a.x, a.y, a.z); };
    let tgOn = false;
    function startMotion() {
      const tg = window.Telegram && window.Telegram.WebApp;
      try {
        if (tg && tg.initData && tg.Accelerometer && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0")) {
          const th = () => { tgOn = true; feed(tg.Accelerometer.x, tg.Accelerometer.y, tg.Accelerometer.z); };
          tg.Accelerometer.start({ refresh_rate: 20 }, () => {});
          tg.onEvent("accelerometerChanged", th);
          offs.push(() => { try { tg.offEvent("accelerometerChanged", th); tg.Accelerometer.stop(); } catch (_) {} });
        }
      } catch (_) {}
      const web = (ev) => { if (!tgOn) onMotion(ev); };
      window.addEventListener("devicemotion", web);
      offs.push(() => window.removeEventListener("devicemotion", web));
    }
    function askMotion() {
      startMotion();
      try {
        const DME = window.DeviceMotionEvent;
        if (DME && typeof DME.requestPermission === "function") DME.requestPermission().catch(() => {});
      } catch (_) {}
    }


    /* ---------------- the attention drifted and came back: only the person can know it */
    function back(by) {
      if (phase !== "work" || !seg || (seg.k !== "hold" && seg.k !== "beam") || clock - lastBack < 1.2) return;
      lastBack = clock;
      returns++;
      if (rec) rec.breaks.push(e);
      if (ctx.addReturn) ctx.addReturn();
      flare = 1;       // the star answers
      shut = 0.7;      // the shutter blinks: the arcs break off for a moment
      padDip();
      if (window.DSMTouch) { try { window.DSMTouch.tap("water", { size: 0.35 }); } catch (_) {} } else SN.haptic("soft");
      blank(0.5);
      if (returns === 1 && by !== "knock") setHint(tx("back"), 3.5);
    }
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".vf-top, .vf-foot, .stone, button, a, input, .whm-verses:not(.vf-gone)");
    const onDown = (ev) => {
      if (phase !== "work" || skip(ev)) return;
      blank(0.5); // the finger itself knocks the phone
      const wp = W.screenToWater(ev.clientX, Math.max(ev.clientY, W.horizonY() + 24));
      if (wp) W.ripple(wp[0], wp[1], 0.4);
      back("touch");
    };
    const onKey = (ev) => {
      if ((ev.code !== "Space" && ev.code !== "Enter") || ev.repeat || phase !== "work") return;
      ev.preventDefault();
      back("key");
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", fit);

    /* ---------------- sound: a held fifth while the shutter is open; the whole sky is a whole chord */
    function audio() {
      if (!ctx.soundOn() || !AC || !AC.getContext) return null;
      const c = AC.getContext();
      return c && c.state === "running" ? c : null;
    }
    let pad = null;
    function padStart(notes) {
      padStop();
      const c = audio();
      if (!c) return;
      try {
        const out = c.createGain(), lp = c.createBiquadFilter();
        out.gain.value = 0.0001;
        lp.type = "lowpass"; lp.frequency.value = 800;
        const os = [];
        notes.forEach((f, i) => [[1, 0.42], [1.004, 0.34], [2, 0.08]].forEach(([h, a]) => {
          const o = c.createOscillator(), og = c.createGain();
          o.frequency.value = f * h; og.gain.value = a / (1 + i * 0.6);
          o.connect(og); og.connect(lp); o.start();
          os.push(o);
        }));
        lp.connect(out); out.connect(c.destination);
        out.gain.setTargetAtTime(0.03, c.currentTime, 1.8);
        pad = { c, out, os };
      } catch (_) { pad = null; }
    }
    function padStop(quick) {
      if (!pad) return;
      const { c, out, os } = pad;
      pad = null;
      try {
        out.gain.cancelScheduledValues(c.currentTime);
        out.gain.setTargetAtTime(0.0001, c.currentTime, quick ? 0.12 : 0.8);
        os.forEach((o) => o.stop(c.currentTime + (quick ? 0.8 : 4.5)));
      } catch (_) {}
    }
    function padDip() {
      if (!pad) return;
      try {
        const t = pad.c.currentTime;
        pad.out.gain.cancelScheduledValues(t);
        pad.out.gain.setTargetAtTime(0.004, t, 0.08);
        pad.out.gain.setTargetAtTime(0.03, t + 0.6, 0.7);
      } catch (_) {}
    }
    /** a small bowl */
    function bell(f) {
      const c = audio();
      if (!c) return;
      try {
        const t = c.currentTime + 0.01;
        [[1, 0.05, 3.2], [2.71, 0.014, 1.6], [5.2, 0.005, 0.7]].forEach(([h, a, d]) => {
          const o = c.createOscillator(), og = c.createGain();
          o.frequency.value = f * h;
          og.gain.setValueAtTime(0.0001, t);
          og.gain.exponentialRampToValueAtTime(a, t + 0.012);
          og.gain.exponentialRampToValueAtTime(0.0001, t + d);
          o.connect(og); og.connect(c.destination); o.start(t); o.stop(t + d + 0.1);
        });
      } catch (_) {}
    }

    /* ---------------- the sky */
    // the air near the shore line swallows the stars; trees and houses of the far bank stand in front of them
    const clear = (y) => {
      const low = W.waterEdge() < 1e4 ? 0.15 : 0, u = clamp01(((vh * HORIZON - y) / vh - low) / (low ? 0.1 : 0.2));
      return u * u * (3 - 2 * u);
    };
    /* each piece lies over the previous one, so the joints do not show as beads; returns the new tail */
    function strokes(tail, x, y, hue, a, w) {
      if (!tail) return [x, y];
      fg.strokeStyle = rgba(hue, 1 - Math.sqrt(1 - clamp01(a)));
      fg.lineWidth = w;
      fg.beginPath(); fg.moveTo(tail[0], tail[1]);
      if (tail.length > 2) fg.lineTo(tail[2], tail[3]);
      fg.lineTo(x, y); fg.stroke();
      return tail.length > 2 ? [tail[2], tail[3], x, y] : [tail[0], tail[1], x, y];
    }
    function expose() {
      if (Math.abs(theta - drawn) < STEP) return;
      drawn = theta;
      const open = shut <= 0, wx = handX, wy = handY;
      if (rec) {
        rec.wob.push([wx, wy]);
        rec.shake += Math.hypot(wx, wy); rec.n++;
      }
      fg.setTransform(dpr, 0, 0, dpr, 0, 0);
      fg.lineCap = "butt";
      for (const q of sky) {
        const x = px() + Math.cos(q.a + theta) * q.r + wx, y = py() + Math.sin(q.a + theta) * q.r + wy;
        const c = clear(y);
        q.p = open && c > 0.01 && x > -20 && x < vw + 20 && y > -20 ? strokes(q.p, x, y, q.hue, c * (0.34 + 0.6 * q.m), 0.7 + q.m * 1.1) : null;
      }
    }
    /* the last picture: a ring of arcs for each series, a gap at each return, the hand's own notches */
    function printStart() {
      const n = recs.length, r0 = 20, r1 = Math.min(vw * 0.45, vh * 0.262), out = [];
      recs.forEach((R, s) => {
        const a = lerp(r0, r1, s / n), b = lerp(r0, r1, (s + 0.74) / n), m = Math.max(5, Math.round((b - a) / 4.2));
        for (let i = 0; i < m; i++) {
          const j = s * 40 + i;
          out.push({ R, r: lerp(a, b, (i + 0.3 + 0.4 * rnd(j, 11)) / m), a: -Math.PI / 2 + (rnd(j, 12) - 0.5) * 0.24, w: 0.6 + 1.1 * Math.pow(rnd(j, 13), 2), hue: HUES[Math.floor(rnd(j, 14) * HUES.length)], p: null });
        }
      });
      shot = { lines: out, u: 0 };
      fg.setTransform(1, 0, 0, 1, 0, 0);
      fg.clearRect(0, 0, film$.width, film$.height);
      film = 1;
    }
    function print(dt) {
      if (!shot || shot.u >= 1) return;
      if (shot.u === 0) shot.lines.forEach((l) => { l.p = null; });
      const to = Math.min(1, shot.u + dt / 6), sweep = 312 * DEG, n = Math.max(1, Math.ceil(((to - shot.u) * sweep) / (0.8 * DEG)));
      fg.setTransform(dpr, 0, 0, dpr, 0, 0);
      fg.lineCap = "butt";
      for (let i = 1; i <= n; i++) {
        const u = lerp(shot.u, to, i / n);
        for (const l of shot.lines) {
          const w = l.R.wob.length ? l.R.wob[Math.min(l.R.wob.length - 1, Math.floor(u * l.R.wob.length))] : [0, 0];
          const an = l.a + SPIN * u * sweep, k = 0.4;
          const x = px() + Math.cos(an) * l.r + w[0] * k, y = py() + Math.sin(an) * l.r + w[1] * k;
          const gap = l.R.breaks.some((b) => { const d = (u - b / l.R.dur) * sweep; return d >= 0 && d < GAP; });
          l.p = gap ? null : strokes(l.p, x, y, l.hue, 0.92, l.w);
        }
      }
      shot.u = to;
    }
    function dot(x, y, r, hue, a) { g.fillStyle = rgba(hue, a); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    function glow(x, y, r, hue, a) {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, rgba(hue, a)); gr.addColorStop(0.25, rgba(hue, a * 0.34)); gr.addColorStop(1, rgba(hue, 0));
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function draw() {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      if (night < 0.01) return;
      const hy = W.horizonY(), off = hy - vh * HORIZON, X = px(), Y = py();
      g.setTransform(dpr, 0, 0, dpr, 0, off * dpr);
      // airglow over the shore line: without it the still water and the night sky are one darkness.
      // Where trees or houses stand on the far bank, they are the line and no glow is needed
      const band = vh * 0.13, air = g.createLinearGradient(0, vh * HORIZON - band, 0, vh * HORIZON + band * 0.55);
      air.addColorStop(0, "rgba(96,132,176,0)"); air.addColorStop(0.45, `rgba(104,140,178,${(night * 0.1).toFixed(3)})`); air.addColorStop(0.645, `rgba(150,176,190,${(night * 0.2).toFixed(3)})`);
      const bank = W.waterEdge() < 1e4 ? W.waterToScreen(0, 0, W.waterEdge()) : null, shoreY = bank ? Math.max(hy, bank[1]) : hy;
      air.addColorStop(0.652, `rgba(4,8,20,${(night * 0.26).toFixed(3)})`); air.addColorStop(0.7, `rgba(70,100,140,${(night * 0.12).toFixed(3)})`); air.addColorStop(1, "rgba(70,100,140,0)");
      if (!bank) { g.fillStyle = air; g.fillRect(0, vh * HORIZON - band, vw, band * 1.55); }
      const wx = handX, wy = handY, filmA = film * night * (shot ? 0.95 : 0.62);
      if (filmA > 0.01) { g.globalAlpha = filmA; g.drawImage(film$, 0, 0, vw, film$.height / dpr); g.globalAlpha = 1; }
      if (!shot) for (const q of sky) {
        const x = X + Math.cos(q.a + theta) * q.r + wx, y = Y + Math.sin(q.a + theta) * q.r + wy;
        if (x < -4 || x > vw + 4 || y < -4) continue;
        const c = clear(y);
        if (c < 0.01) continue;
        const tw = 0.82 + 0.18 * Math.sin(clock * (2.1 + q.tw * 0.3) + q.tw * 7);
        dot(x, y, 0.6 + q.m * 1.15, q.hue, night * c * tw * (0.42 + 0.58 * q.m));
        if (q.m > 0.5) glow(x, y, 5 + q.m * 5, q.hue, night * c * q.m * 0.22);
      }
      // the narrow beam: away from the star the sky goes quiet, as it does for a gaze that rests
      if (focus > 0.01) {
        const gr = g.createRadialGradient(X, Y, vh * 0.05, X, Y, vh * 0.36);
        gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(0,0,0,${(focus * 0.86).toFixed(3)})`);
        g.globalCompositeOperation = "destination-out";
        g.fillStyle = gr; g.fillRect(0, -off, vw, vh);
        g.globalCompositeOperation = "source-over";
      }
      // the water keeps the same sky, broken into strips by whatever ripple is left
      const H = vh - hy, rip = 0.6 + W.params.chop * 7, s = 4;
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      for (let d = Math.max(2, shoreY - hy + 1); d < H; d += s) {
        const u = d / H, sy = (vh * HORIZON - d - s) * dpr;
        if (sy < 0) break;
        g.globalAlpha = filmA * 0.5 * (1 - u * 0.75) * (1 - Math.max(0, focus) * 0.7);
        const dx = Math.sin(d * 0.31 + clock * 1.5) * rip * u + Math.sin(d * 0.11 - clock * 0.9) * rip * u * 1.4;
        g.setTransform(1, 0, 0, -1, dx * dpr, (hy + d + s) * dpr);
        g.drawImage(film$, 0, sy, film$.width, s * dpr, 0, 0, film$.width, s * dpr);
      }
      g.restore();
      // the star itself: a small sharp disc with an edge to look at, a thin diffraction cross, a breath of light around
      const a = star * night;
      if (a > 0.01) {
        const tw = 1 + 0.05 * Math.sin(clock * 3.1) + 0.04 * Math.sin(clock * 7.3), warm = [255, 246, 222];
        glow(X, Y, 15 + core * 5 + flare * 26, [255, 236, 200], a * (0.4 + flare * 0.3));
        const L = (core * 3.4 + flare * 9) * tw;
        g.lineWidth = 0.7; g.strokeStyle = rgba(warm, a * 0.4);
        g.beginPath(); g.moveTo(X - L, Y); g.lineTo(X + L, Y); g.moveTo(X, Y - L); g.lineTo(X, Y + L); g.stroke();
        dot(X, Y, core * (1 + flare * 0.25), warm, a);
        dot(X, Y, core * 0.55, [255, 255, 255], a);
        if (twin > 0.01) dot(X + 8.5, Y + 5.5, 0.75, [176, 204, 255], a * twin * 0.75);
        // its path of light on the water
        const ry = hy - off + (vh * HORIZON - Y) * 0.985;
        for (let i = -4; i <= 4; i++) {
          const y = ry + i * 5, w = (3.4 - Math.abs(i) * 0.55) * (1 + W.params.chop);
          g.fillStyle = rgba(warm, a * 0.4 * (1 - Math.abs(i) / 5));
          g.beginPath(); g.ellipse(X + Math.sin(clock * 1.7 + i * 1.9) * rip * 0.7, y, w, 0.9, 0, 0, TAU); g.fill();
        }
      }
    }

    /* ---------------- the ending */
    function result() {
      const R = { n: returns, longest: 0, in: 0, steady: 0, sensor: inHand() ? 1 : 0 };
      recs.forEach((r, i) => {
        const marks = [0, ...r.breaks, r.dur];
        for (let k = 1; k < marks.length; k++) if (marks[k] - marks[k - 1] > R.longest + 0.01) { R.longest = marks[k] - marks[k - 1]; R.in = i + 1; }
      });
      R.breaks = recs.reduce((a, r) => a + r.breaks.length, 0);
      R.longest = Math.round(R.longest);
      const sh = recs.map((r) => (r.n ? r.shake / r.n : 0));
      if (R.sensor && sh.every((v) => v > 0)) {
        const m = Math.min(...sh), o = Math.max(...sh);
        if (m < o * 0.75) R.steady = sh.indexOf(m) + 1;
      }
      return R;
    }
    function toAfter() {
      phase = "after"; e = 0; seg = null; rec = null;
      padStop();
      setHint("");
      ui.round.textContent = "";
      const R = result();
      printStart();
      const lines = [tx("shot")];
      if (R.breaks) lines.push(tx("sum", { n: R.breaks }), tx("long", { s: R.longest, i: R.in }));
      else lines.push(tx("none"));
      if (R.steady) lines.push(tx("steady", { i: R.steady }));
      if (SERIES === 3) lines.push(tx("twin"));
      say("");
      lines.forEach((l, i) => later(1 + i * 6, () => say(l)));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), n: R.n, longest: R.longest, by: recs.map((r) => r.breaks.length), sensor: R.sensor, sky: cfg.sky, program: inProgram ? 1 : 0 });
      ls.set("dsm_vf_v1", history.slice(-60));
      ctx.track("vf_done", { n: R.n, longest: R.longest, sensor: R.sensor });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 3122, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- per frame */
    const to = (v, t, sp, dt) => v + (t - v) * (1 - Math.exp(-dt * sp));
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.1, dt0);
      clock += dt;
      if (phase === "setup") { styleVerses(dt); if (!starting) return; }
      const P = W.params;
      let wantO = 0, wantF = 0, wantS = 1, wantW = 0;
      if (phase === "work") {
        e += dt;
        ctx.addTime(dt);
        while (seg.said < seg.say.length && e >= seg.say[seg.said][0] * seg.s) {
          const [, key] = seg.say[seg.said++];
          say(tx(key), seg.k === "hold" ? 5.5 : 0); // the words leave, the star stays
        }
        const u = e / seg.s;
        // a whole series turns the sky by 300°, however long it is; the calm sky by a quarter of that
        if (seg.k === "hold") {
          wantO = ((cfg.sky === "slow" ? 75 : 300) * DEG) / seg.s;
          wantF = 0.15 + 0.4 * ease(u);
          core = to(core, CORE[seg.i], 0.8, dt);
          twin = seg.i === 2 ? ease((u - 0.3) / 0.4) : 0;
        } else if (seg.k === "beam") {
          wantO = (cfg.sky === "slow" ? 1.9 : 7.5) * DEG;
          wantF = seg.w ? 0 : 0.95; wantW = seg.w;
        } else if (seg.k === "rest") { wantS = 0.25; twin = Math.max(0, twin - dt); if (u > 0.8) film = Math.max(0, film - dt / (seg.s * 0.2)); }
        else if (seg.k === "exit") { wantS = 0.3; film = Math.max(0, film - dt / (seg.s * 0.8)); }
        else wantS = u > 0.35 ? 1 : 0;
        if (e >= seg.s) nextSeg();
      } else if (phase === "after") { e += dt; print(dt); wantS = 0.8; core = to(core, CORE[0], 1, dt); }
      else wantS = 0;
      const still = !seg || seg.k !== "hold" && seg.k !== "beam";
      omega = to(omega, wantO, still ? 6 : 1.6, dt); // stops at once: an aftereffect needs a truly still sky
      if (still && omega < 0.002) omega = 0;
      theta += SPIN * omega * dt;
      const held = inHand();
      handX = to(handX, held ? M.x : 0, 9, dt); handY = to(handY, held ? M.y : 0, 9, dt);
      shut = Math.max(0, shut - dt);
      flare *= Math.exp(-dt * 1.9);
      focus = to(focus, wantF, 0.9, dt);
      wide = to(wide, wantW, 0.9, dt);
      star = to(star, wantS * (1 - wide * 0.35), 1.1, dt);
      if (phase === "work" && seg && (seg.k === "hold" || seg.k === "beam")) expose();

      // the sun goes down within the first breaths
      viewK = to(viewK, 1, 0.55, dt);
      const fall = ease(clock0() / Math.max(4, plan[0].s * 0.8));
      P.sunOverride = lerp(elev0, Math.min(elev0, NIGHT), fall);
      night = ease((-0.05 - P.sunOverride) / 0.2) * fall;
      P.starK = 1 - fall; // the lake's own fixed stars give way to the turning ones
      P.moonSink = fall;
      P.cloud = lerp(base.cloud, 0, fall);
      // the hand must not swing the view: the star stands still on the screen
      W.snap("pitch", lerp(0.12, Math.atan((0.5 - HORIZON) / FOCAL) - P.devPitch, ease(viewK)));
      W.snap("tilt", -P.devTilt * viewK);
      const tremble = clamp01(Math.hypot(handX, handY) / 16);
      W.set("chop", lerp(base.chop * 0.6, 0.05, fall) + tremble * 0.25);
      W.set("wind", lerp(Math.min(base.wind, 0.25), 0.04, fall));
      W.set("mist", 0.05); W.set("rain", 0); W.set("snow", 0);
      draw();
    };
    let t0 = null;
    function clock0() { if (t0 == null) t0 = clock; return clock - t0; }
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      padStop(true);
      timers.forEach(clearTimeout);
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", fit);
      document.documentElement.dataset.riteTap = "";
      [line, hint, cv].forEach((el) => el.remove());
      const P = W.params;
      W.set("pitch", 0.12);
      W.set("tilt", 0);
      if (base) { P.floraFlies = base.flies; P.cloud = base.cloud; }
      ctx.restoreWeather();
      // the real hour comes back slowly, not with a jump
      if (P.sunOverride != null) {
        const from = { sun: P.sunOverride, star: P.starK, moon: P.moonSink };
        let k = 0;
        const dawn = (dt) => {
          k += dt / 6;
          const other = P.sunOverride !== dawn.last; // another story has taken the sun
          if (k >= 1 || (dawn.last != null && other)) { if (!other) P.sunOverride = null; P.starK = 1; P.moonSink = 0; W.offFrame(dawn); return; }
          const u = ease(k);
          P.sunOverride = dawn.last = lerp(from.sun, elev0, u);
          P.starK = lerp(from.star, 1, u); P.moonSink = lerp(from.moon, 0, u);
        };
        W.onFrame(dawn);
      }
      if (window.__vf === api) delete window.__vf;
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      const done = Boolean(completed) && phase === "after";
      cleanup();
      ctx.finish(done);
    }
    renderSetup();
    // test hooks: a synthetic hand and a way to skip ahead
    const api = {
      destroy: cleanup,
      _begin: begin, _feed: feed, _back: () => back("key"),
      _skip: (i) => { segI = i - 1; nextSeg(); },
      _frame: frame,
      _debug: () => ({ phase, segI, k: seg && seg.k, e, theta, focus, star, night, twin, returns, recs: recs.map((r) => ({ dur: r.dur, breaks: r.breaks, n: r.n, shake: r.n ? r.shake / r.n : 0 })), hand: inHand(), stands: standing(), quiet: M.quiet, wob: [M.x, M.y], plan, result: result() }),
    };
    window.__vf = api;
    return api;
  });
})();
