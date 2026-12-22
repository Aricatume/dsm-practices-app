/* Rite: slow movement (catalog: medlennoe-dvizhenie) — «Рыбы у света» / "Fish by the light".
 * Fish near the shore do not mind you, they mind jerks. A light rises out of the water as slowly as the arm should
 * (40 s up, 35 s down), and while the movement is even the lake turns to glass and fish come out to the light, one
 * by one. A jerk — and they dart away; wait, and they come back.
 *   in     — sit, hands on the knees, three calm exhales, notice the breath
 *   right  — the arm goes up with the light (40), hangs (5), goes down (35)
 *   left   — a shorter way (20 + 20): which arm was smoother?
 *   body   — the phone to the chest: stand up over a minute and sit down as slowly (or both arms, if knees or balance say so)
 *   out    — stand and sit as usual: the fish scatter, feel the contrast, sit quietly until they are back
 * The device: the phone lies in the moving hand. At this speed the movement itself is far below what an
 * accelerometer can feel, so the phone does not pretend to know where the arm is: it hears only what breaks the
 * evenness — jolts above this hand's own tremor, and turning faster than the way allows. The light's tone rises and
 * falls with it, so the eyes can be closed. Without a sensor (laptop, phone on the table) the light leads and the
 * person marks a jerk they noticed: a touch on the water, or Space. */
(function () {
  "use strict";
  const ID = "medlennoe-dvizhenie";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp01(a).toFixed(3)})`;
  const angDiff = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const TAU = Math.PI * 2;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const LZ = 4.2, LOW = 0.1, HIGH = 1.45; // the light: metres from you, lowest and highest point over the water
  const FISH = 7;

  const TX = window.DSMRiteText_slow || {};

  const STYLE = `
.rite-md .md-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-md .md-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-md .md-foot { position: relative; z-index: 4; }
.md-say { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 24px; }
.md-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: 0 1px 12px rgba(0,0,0,.4), var(--shadow-text); font-size: clamp(18px, 5vw, 25px); line-height: 1.34; text-wrap: balance; max-width: 22em; margin: 0 auto; }
.md-hint { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.4), var(--shadow-text); transition: opacity 1s; }
.md-cv { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 1; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n && window.DSMi18n.riteText ? window.DSMi18n.riteText(ID, TX, lang) : Object.assign({}, TX.en, TX[lang]);
    const tx = (k, vars) => String(T[k] != null ? T[k] : (TX.en && TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));

    if (!document.getElementById("md-style")) {
      const st = document.createElement("style");
      st.id = "md-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_md_v1", []);
    const last = history[history.length - 1];
    const cfg = Object.assign({ part: "stand" }, ls.get("dsm_md_cfg", {}));
    const CYCLE = { part: ["stand", "arms"] };
    if (!CYCLE.part.includes(cfg.part)) cfg.part = "stand";
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_md_demo", 0)) || 0; // recording aid: seconds for the whole session
    const total = demo || ctx.stepSec || 300;
    const short = total < 200 && !demo;                 // a short step: arms only, a hurried minute is no minute
    const hasTouch = (navigator.maxTouchPoints || 0) > 0;

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, segI = -1, seg = null, base = null;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    let level = 0;                       // where the light is on its way, 0 at the water … 1 at the top
    let glow = 0, startle = 0, calm = 0, trust = 0, restless = 0, viewK = 0;
    const jerks = [];                    // {part, u: 0..1 along the way (from the bottom), dir, by}
    const sec = { right: 0, left: 0, body: 0 }, heard = { right: 0, left: 0, body: 0 };
    let lastJerk = -9, comfortSaid = false;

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
    cv.className = "md-cv";
    document.body.appendChild(cv);
    const g = cv.getContext("2d");
    let dpr = 1;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const y = phase === "after" ? Math.max(92, innerHeight * 0.17) : innerHeight - (innerHeight < 720 ? 132 : 168);
      line.style.top = `${y}px`;
      hint.style.top = `${y + 66}px`;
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
      const lastLine = last ? tx("last", { when: whenText(last.ts), n: last.fish || 0, m: last.n || 0 }) : "";
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx("sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${v("", p(hasTouch ? "v1" : "v1d"))}
        ${v("", p("v2"))}
        ${v("", p("v3"))}
        ${v("", p("v4"))}
        ${v("", p(hasTouch ? "v5" : "v5d"))}
        ${v("wv-safe", p("safe"))}
        ${short ? "" : v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${esc(tx("partLead"))} ${optWord("part")}</p>`)}
        ${lastLine ? v("", `<p class="wv-quiet">${esc(lastLine)}</p>`) : ""}
        ${v("wv-noise", `${p("noise")}<div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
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
      const go = ctx.stoneEl({ seed: 2217, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- the way: segments in seconds (catalog: in 30 · arm 120 · standing up 120 · out 30), fitted to the step.
     * say: [share of the segment, line] */
    function makePlan() {
      const stand = cfg.part === "stand";
      const mv = (part, dir, s, say) => ({ k: "move", part, dir, s, say });
      const S = [
        { k: "enter", s: 24, say: [[0, "in1"], [0.2, hasTouch ? "in2" : "in2d"], [0.4, "in3"], [0.84, "in4"]] },
        mv("right", 1, 40, [[0, "ru1"], [0.33, "ru2"], [0.66, "ru3"]]),
        { k: "top", part: "right", s: 5, say: [[0, "top"]] },
        mv("right", -1, 35, [[0, "rd1"], [0.45, "rd2"]]),
        { k: "swap", s: 7, say: [[0, hasTouch ? "toL" : "toLd"]] },
        mv("left", 1, 20, [[0, "lu1"], [0.55, "lu2"]]),
        mv("left", -1, 20, [[0, "ld1"], [0.5, "ld2"]]),
      ];
      if (!short) S.push(
        { k: "swap", s: 7, say: [[0, stand ? (hasTouch ? "toB" : "toBd") : (hasTouch ? "toA" : "toAd")]] },
        mv("body", 1, 60, stand ? [[0, "bu1"], [0.25, "bu2"], [0.5, "bu3"], [0.76, "bu4"]] : [[0, "au1"], [0.33, "au2"], [0.66, "lu2"]]),
        { k: "top", part: "body", s: 4, say: [[0, stand ? "stood" : "top"]] },
        mv("body", -1, 55, stand ? [[0, "bd1"], [0.4, "bd2"], [0.8, "bd3"]] : [[0, "rd1"], [0.45, "rd2"]]));
      S.push({ k: "exit", s: 23, say: [[0, !short && stand ? "x1" : "x1a"], [0.36, "x2"], [0.62, "x3"]] });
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
      base = { chop: clamp(P.chopT, 0.25, 1.3), wind: clamp(P.windT, 0.1, 1), mist: clamp(P.mistT, 0, 0.6), flies: P.floraFlies };
      P.floraFlies = 0.3; // the lake's own fireflies quiet down: one light leads
      if (AC && AC.unlock) try { AC.unlock(); } catch (_) {}
      ctx.track("md_start", { part: short ? "short" : cfg.part, program: inProgram ? 1 : 0 });
      later(1.2, () => { phase = "work"; fit(); nextSeg(); });
    }
    const ROUND = { enter: "r0", right: "r1", left: "r2", exit: "r4" };
    function nextSeg() {
      segI++;
      seg = plan[segI];
      e = 0;
      if (!seg) { toAfter(); return; }
      seg.said = 0;
      // a hand passed the phone over, or a knock of the motor: not a jerk of the movement
      blank(seg.k === "move" ? 0.9 : 0.5);
      const part = seg.part || seg.k;
      if (part === "body") ui.round.textContent = tx(cfg.part === "stand" ? "r3" : "r3a");
      else if (ROUND[part]) ui.round.textContent = tx(ROUND[part]);
      if (seg.k === "enter" && ctx.soundOn() && AC && AC.playBreath) {
        const s = seg.s;
        [0.44, 0.59, 0.74].forEach((u) => later(s * u, () => AC.playBreath({ inhale: false, dur: Math.min(3.4, s * 0.14), level: 0.34, warmth: 0.6 })));
      }
      if (seg.k === "move") {
        toneStart();
        buzz("light");
        if (seg.part === "right" && seg.dir > 0) later(4, () => { if (phase === "work") setHint(tx(inHand() ? "hears" : hasTouch ? "mark" : "markd"), 7); });
      } else if (seg.k === "top") { bell(660); buzz("medium"); }
      else { toneStop(); if (segI) { bell(330); buzz("medium"); } }
      if (seg.k === "exit") later(seg.s * 0.1, () => { if (phase === "work") { scare(0.9); splash(0.8); } });
    }

    /* ---------------- the hand: what the phone honestly hears */
    const M = { at: -9, g: null, lp: null, mag: 0, tremor: 0.12, quiet: 0, unit: 0, prev: null, fast: 0, blankTill: 0, n: 0 };
    function blank(s) { M.blankTill = Math.max(M.blankTill, performance.now() / 1000 + s); }
    function buzz(kind) { SN.haptic(kind); blank(0.45); } // the motor shakes the sensor too
    function feed(x, y, z, t) {
      if (!alive || x == null || !isFinite(x)) return;
      const now = t != null ? t : performance.now() / 1000;
      const dt = clamp(now - M.at, 0.002, 0.1);
      const fresh = now - M.at > 1;
      M.at = now;
      // Telegram clients differ: some report in g, some in m/s²
      const r = Math.hypot(x, y, z);
      if (!M.unit && r > 0.3) M.unit = r < 3 ? 9.81 : 1;
      const a = [x * (M.unit || 1), y * (M.unit || 1), z * (M.unit || 1)];
      if (!M.lp || fresh) { M.lp = a.slice(); M.prev = null; M.mag = 0; M.fast = 0; return; }
      const k = 1 - Math.exp(-dt / 0.22);
      let d2 = 0;
      for (let i = 0; i < 3; i++) { const h = a[i] - M.lp[i]; d2 += h * h; M.lp[i] += h * k; }
      M.mag += (Math.sqrt(d2) - M.mag) * (1 - Math.exp(-dt / 0.03));
      const quietNow = M.mag < 0.035; // a table is stiller than any living hand
      M.quiet = quietNow ? M.quiet + dt : Math.max(0, M.quiet - dt * 6);
      // how fast the hand turns: the direction of gravity in the phone, degrees a second
      const gm = Math.hypot(M.lp[0], M.lp[1], M.lp[2]) || 1, n = M.lp.map((v) => v / gm);
      if (!M.prev) M.prev = { t: now, n };
      else if (now - M.prev.t > 0.25) {
        const c = clamp(n[0] * M.prev.n[0] + n[1] * M.prev.n[1] + n[2] * M.prev.n[2], -1, 1);
        const rate = (Math.acos(c) * 57.2958) / (now - M.prev.t);
        M.fast = rate > 16 ? M.fast + 1 : 0;
        M.prev = { t: now, n };
      }
      if (phase !== "work" || !seg || seg.k !== "move" || now < M.blankTill) { M.fast = 0; return; }
      heard[seg.part] += dt;
      const body = seg.part === "body" && cfg.part === "stand";
      const thr = clamp(M.tremor * 4.2, 0.34, 1.3) * (body ? 1.35 : 1);
      if (M.mag > thr) jerk("phone", M.mag / thr);
      else if (M.fast >= 2) { M.fast = 0; jerk("phone", 1); setHint(tx("ahead"), 4); }
      // this hand's own tremor, learned as it goes: a table teaches nothing, a single jolt very little
      if (!quietNow) M.tremor += (Math.min(M.mag, 0.5) - M.tremor) * (1 - Math.exp(-dt / 5));
    }
    const sensing = () => performance.now() / 1000 - M.at < 1.2;
    const inHand = () => sensing() && M.quiet < 4;
    function jerk(by, power) {
      if (phase !== "work" || !seg || seg.k !== "move" || clock - lastJerk < 1.6) return;
      lastJerk = clock;
      const u = clamp01(e / seg.s);
      jerks.push({ part: seg.part, u: seg.dir > 0 ? u : 1 - u, dir: seg.dir, by });
      const p = clamp(power, 0.7, 2) / 2;
      scare(p);
      splash(0.35 + p * 0.5);
      if (!comfortSaid) { comfortSaid = true; setHint(tx("back"), 5); }
    }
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

    /* ---------------- marking a jerk by hand */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".md-top, .md-foot, .stone, button, a, input, .whm-verses:not(.md-gone)");
    const onDown = (ev) => {
      if (phase !== "work" || skip(ev)) return;
      blank(0.5); // the finger itself knocks the phone
      const wp = W.screenToWater(ev.clientX, Math.max(ev.clientY, W.horizonY() + 20));
      if (wp) W.ripple(wp[0], wp[1], 0.4);
      jerk("touch", 1);
    };
    const onKey = (ev) => {
      if ((ev.code !== "Space" && ev.code !== "Enter") || ev.repeat || phase !== "work") return;
      ev.preventDefault();
      jerk("touch", 1);
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", fit);

    /* ---------------- sound: the light has a voice that climbs and descends with it */
    function audio() {
      if (!ctx.soundOn() || !AC || !AC.getContext) return null;
      const c = AC.getContext();
      return c && c.state === "running" ? c : null;
    }
    let tone = null;
    const toneF = () => 174.6 * Math.pow(2, (level * 7) / 12); // a fifth from the water to the top
    function toneStart() {
      if (tone) return;
      const c = audio();
      if (!c) return;
      try {
        const out = c.createGain(), lp = c.createBiquadFilter();
        out.gain.value = 0.0001;
        lp.type = "lowpass"; lp.frequency.value = 900;
        const os = [[1, 0.5], [1.003, 0.4], [2, 0.16], [3.002, 0.05]].map(([h, a]) => {
          const o = c.createOscillator(), og = c.createGain();
          o.type = "sine"; o.frequency.value = toneF() * h; og.gain.value = a;
          o.connect(og); og.connect(lp); o.start();
          return { o, h };
        });
        lp.connect(out); out.connect(c.destination);
        out.gain.setTargetAtTime(0.045, c.currentTime, 1.6);
        tone = { c, out, os };
      } catch (_) { tone = null; }
    }
    function toneStop(quick) {
      if (!tone) return;
      const { c, out, os } = tone;
      tone = null;
      try {
        out.gain.cancelScheduledValues(c.currentTime);
        out.gain.setTargetAtTime(0.0001, c.currentTime, quick ? 0.12 : 0.9);
        os.forEach(({ o }) => o.stop(c.currentTime + (quick ? 0.8 : 5)));
      } catch (_) {}
    }
    function toneStep() {
      if (!tone) return;
      const t = tone.c.currentTime, f = toneF() * (1 - startle * 0.012);
      tone.os.forEach(({ o, h }) => o.frequency.setTargetAtTime(f * h, t, 0.25));
      tone.out.gain.setTargetAtTime(0.045 * (1 - startle * 0.6), t, 0.4);
    }
    /** a small bowl: the top of the way is higher, the bottom lower */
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
    function splash(size) {
      if (window.DSMTouch) { try { window.DSMTouch.tap("water", { size }); } catch (_) {} } // sound and a soft tick of the motor
      else SN.haptic("soft");
      blank(0.45);
    }

    /* ---------------- the fish: bodies in the plane of the water, a hand below the surface, projected like everything else.
     * A wave runs down the body to the tail; the faster they swim, the faster it runs. */
    const school = Array.from({ length: FISH }, (_, i) => {
      const r = (k) => Math.abs(Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1;
      const side = i % 2 ? 1 : -1;
      return {
        i, len: 0.34 + 0.15 * r(1), depth: 0.05 + 0.1 * r(2), hue: r(3), ring: 0.27 + 0.075 * i, spin: r(4) > 0.45 ? 1 : -1,
        x: side * (3.2 + r(5)), z: LZ + (r(6) - 0.4) * 3, dir: side > 0 ? -Math.PI / 2 : Math.PI / 2,
        v: 0, bend: 0, wave: r(7) * 6, fear: 0, wait: 0, a: 0, home: side * (3.4 + r(8)), homeZ: LZ + (r(9) - 0.3) * 3,
      };
    });
    function scare(p) {
      startle = Math.min(1, startle + 0.5 + p * 0.5);
      restless = Math.min(1, restless + 0.35 + p * 0.4);
      trust = Math.max(0, trust - 0.12 - p * 0.16);
      W.ripple(0, LZ, 0.5 + p * 0.7);
      for (const f of school) {
        const dx = f.x, dz = f.z - LZ, d = Math.hypot(dx, dz);
        if (d > 1.9) continue;
        // away from the light, each in its own direction: a flick of the whole body, then a glide
        const away = Math.atan2(dx, dz) + (Math.random() - 0.5) * 1.1;
        f.bend = clamp(angDiff(away - f.dir), -1.4, 1.4);
        f.dir += angDiff(away - f.dir) * 0.8;
        f.v = (0.9 + Math.random() * 0.8) * (0.55 + p * 0.6);
        f.fear = 1;
        f.wait = 1.6 + Math.random() * 3.5;
      }
    }
    function swim(dt) {
      const invited = phase === "after" ? Math.max(1, Math.round(trust * FISH)) : Math.floor(trust * FISH + 0.02);
      for (const f of school) {
        f.wait = Math.max(0, f.wait - dt);
        f.fear = Math.max(0, f.fear - dt * 0.55);
        const guest = f.i < invited && f.wait <= 0;
        let want, speed;
        const dx = f.x, dz = f.z - LZ, d = Math.hypot(dx, dz);
        if (guest) {
          // around the light: steer to the tangent of its own circle, a little in or out
          const ring = f.ring * clamp(innerWidth / innerHeight * 1.9, 0.85, 1.5) + 0.06 * Math.sin(clock * 0.23 + f.i * 2);
          const out = Math.atan2(dx, dz), off = clamp((d - ring) * 1.9, -1.2, 1.35);
          want = out + f.spin * (Math.PI / 2 + off);
          speed = d > 1.3 ? 0.42 : 0.1 + 0.05 * Math.sin(clock * 0.5 + f.i * 1.7);
        } else {
          want = Math.atan2(f.home - f.x, f.homeZ - f.z);
          speed = f.wait > 0 ? 0.16 : Math.abs(f.home - f.x) < 0.3 ? 0.02 : 0.34;
        }
        if (f.fear < 0.35) {
          const turn = clamp(angDiff(want - f.dir), -1, 1) * (d > 1.3 ? 1.5 : 1.1);
          f.dir += turn * dt;
          f.bend += (clamp(turn * 0.55, -0.6, 0.6) - f.bend) * (1 - Math.exp(-dt * 3));
        } else f.bend *= Math.exp(-dt * 6);
        f.v += (speed - f.v) * (1 - Math.exp(-dt * (f.v > speed ? 1.7 : 1.1)));
        f.x += Math.sin(f.dir) * f.v * dt;
        f.z = clamp(f.z + Math.cos(f.dir) * f.v * dt, 2.1, 9);
        f.wave += dt * (2.2 + f.v * 17);
        f.a += ((Math.abs(f.x) < 3 ? 1 : 0) - f.a) * (1 - Math.exp(-dt * 1.6));
      }
    }
    // half-width along the body, nose → the root of the tail: a roach seen from above
    const GIRTH = [0.014, 0.056, 0.09, 0.108, 0.112, 0.103, 0.084, 0.06, 0.038, 0.023, 0.015];
    function drawFish(f, day) {
      const a = f.a * clamp01(glow * 1.4);
      if (a < 0.02) return;
      const n = GIRTH.length, L = f.len, sn = Math.sin(f.dir), cs = Math.cos(f.dir);
      const wob = (x, z) => Math.sin(x * 9 + z * 5 + clock * 1.3) * 0.004 * (1 + restless * 4); // the skin of the water between us
      const put = (u, side) => {
        // u: 0 nose … 1 tail root … 1.2 fin tips; the wave grows toward the tail, the turn bends the whole body
        const amp = 0.008 + 0.075 * u * u * (0.5 + Math.min(1, f.v * 1.6));
        const lat = (Math.sin(u * 5.2 - f.wave) * amp + f.bend * 0.16 * (u - 0.35) * (u - 0.35) * Math.sign(u - 0.35) + side) * L;
        const along = (0.45 - u) * L;
        const x = f.x + sn * along + cs * lat, z = f.z + cs * along - sn * lat;
        return W.waterToScreen(x + wob(x, z), -f.depth, z);
      };
      const lft = [], rgt = [], mid = [];
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const p = put(u, GIRTH[i]), q = put(u, -GIRTH[i]), m = put(u, 0);
        if (!p || !q || !m) return;
        lft.push(p); rgt.push(q); mid.push(m);
      }
      const near = Math.hypot(f.x, f.z - LZ);
      const lit = glow * (0.35 + 0.65 * (1 - level * 0.45)) / (1 + near * near * 1.7); // the light falls on the backs
      const back = mix(mix([10, 18, 22], [30, 42, 36], day), [150, 100, 58], lit * (0.32 - 0.1 * day));
      const flank = mix(mix([40, 56, 70], [104, 118, 98], day), [236, 180, 112], lit * 0.8);
      const veil = a * (0.92 - f.depth * 2.2);
      const body = () => {
        g.beginPath();
        g.moveTo(lft[0][0], lft[0][1]);
        for (let i = 1; i < n; i++) { const p = lft[i - 1], q = lft[i]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
        for (let i = n - 1; i > 0; i--) { const p = rgt[i], q = rgt[i - 1]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
        g.closePath();
      };
      const poly = (pts) => { g.beginPath(); pts.forEach((p, i) => p && (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
      // fins first, thin and see-through: the forked tail, a pair of pectorals, a pair of pelvics
      const swing = Math.sin(5.6 - f.wave) * 0.03;
      g.fillStyle = rgba(mix(back, [150, 74, 46], 0.4), veil * 0.55);
      poly([put(0.97, 0.012), put(1.2, 0.075 + swing), put(1.1, swing * 0.6), put(1.2, -0.06 + swing), put(0.97, -0.012)]); g.fill();
      const fan = 0.03 * Math.sin(clock * 2.1 + f.i);
      g.fillStyle = rgba(mix(back, [160, 84, 52], 0.45), veil * 0.4);
      for (const s of [1, -1]) {
        poly([put(0.27, s * 0.08), put(0.4, s * (0.185 + fan)), put(0.45, s * (0.15 + fan)), put(0.35, s * 0.085)]); g.fill();
        poly([put(0.56, s * 0.065), put(0.66, s * 0.12), put(0.68, s * 0.09), put(0.63, s * 0.055)]); g.fill();
      }
      // the body: a soft edge (water), a lighter flank, the dark back along the spine
      const w = Math.max(1, Math.hypot(lft[4][0] - rgt[4][0], lft[4][1] - rgt[4][1]));
      body();
      g.lineJoin = "round";
      g.strokeStyle = rgba(back, veil * 0.28); g.lineWidth = w * 0.2; g.stroke();
      g.fillStyle = rgba(flank, veil * 0.95); g.fill();
      g.save(); g.clip();
      for (const [k, al] of [[0.84, 0.4], [0.6, 0.55], [0.34, 0.7]]) {
        g.strokeStyle = rgba(back, veil * al); g.lineWidth = w * k; g.lineCap = "round";
        g.beginPath(); mid.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
      }
      g.restore();
      // the eyes, and a wet glint on the side that faces the light
      const px = innerHeight * 1.45 / f.z * L;
      if (px > 34) {
        g.fillStyle = rgba([4, 6, 7], veil * 0.9);
        for (const s of [1, -1]) { const p = put(0.1, s * 0.045); if (p) { g.beginPath(); g.ellipse(p[0], p[1], px * 0.011, px * 0.008, 0, 0, TAU); g.fill(); } }
      }
      const toL = Math.atan2(-f.x, LZ - f.z), s = Math.sin(toL - f.dir) > 0 ? 1 : -1;
      const flash = lit * (0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(f.wave * 0.5 + f.i)), 6));
      if (flash > 0.02) {
        g.strokeStyle = rgba([255, 226, 172], veil * flash * 0.8); g.lineWidth = Math.max(0.6, w * 0.07);
        g.beginPath();
        for (let i = 2; i < 8; i++) { const p = put(i / (n - 1), s * GIRTH[i] * 0.8); if (p) (i === 2 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1])); }
        g.stroke();
      }
    }
    function draw() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, innerWidth, innerHeight);
      const day = W.daylight();
      school.slice().sort((a, b) => b.z - a.z).forEach((f) => drawFish(f, day));
      // the light hangs above the water and the fish swim below it: nothing passes in front of the light
      const o = W.waterToScreen(0, lerp(LOW, HIGH, level), LZ);
      if (o && level < 0.6) {
        const R = innerHeight * 0.05, gr = g.createRadialGradient(o[0], o[1], R * 0.35, o[0], o[1], R);
        gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
        g.globalCompositeOperation = "destination-out";
        g.fillStyle = gr;
        g.fillRect(o[0] - R, o[1] - R, R * 2, R * 2);
        g.globalCompositeOperation = "source-over";
      }
    }

    /* ---------------- the ending */
    function result() {
      const by = (p) => jerks.filter((j) => j.part === p).length;
      const R = { n: jerks.length, right: by("right"), left: by("left"), body: by("body"), fish: 0, where: null, smoother: null };
      const moved = sec.right + sec.left + sec.body, ear = heard.right + heard.left + heard.body;
      R.sensor = moved > 0 && ear > moved * 0.6 && M.quiet < 4;
      R.fish = Math.max(1, Math.round(trust * FISH));
      if (R.n >= 3) {
        const bins = [0, 0, 0];
        jerks.forEach((j) => bins[Math.min(2, Math.floor(j.u * 3))]++);
        const m = Math.max(...bins), i = bins.indexOf(m);
        if (m > R.n * 0.5) R.where = ["low", "mid", "high"][i];
      }
      if (R.right + R.left >= 1 && sec.right > 5 && sec.left > 5) {
        // the ways differ in length: compare jerks per minute
        const a = (R.right / sec.right) * 60, b = (R.left / sec.left) * 60;
        R.smoother = Math.abs(a - b) < 0.8 ? "same" : a < b ? "right" : "left";
      }
      return R;
    }
    function toAfter() {
      phase = "after"; e = 0; seg = null;
      toneStop();
      setHint("");
      ui.round.textContent = "";
      const R = result();
      surface(line, "");
      later(0.8, fit);
      const lines = [tx("fish", { n: R.fish })];
      if (!R.n) lines.push(tx(R.sensor ? "none" : "noneT"));
      else {
        lines.push(R.sensor && !short ? tx(cfg.part === "stand" ? "sum" : "sumA", { r: R.right, l: R.left, b: R.body })
          : R.sensor ? tx("sumS", { r: R.right, l: R.left }) : tx("sumT", { n: R.n }));
        if (R.smoother) lines.push(tx(`cmp_${R.smoother}`));
        if (R.where) lines.push(tx(`at_${R.where}`));
      }
      lines.forEach((l, i) => later(1 + i * 5.5, () => say(l)));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), n: R.n, r: R.right, l: R.left, b: R.body, fish: R.fish, where: R.where, sensor: R.sensor ? 1 : 0, part: short ? "short" : cfg.part, program: inProgram ? 1 : 0 });
      ls.set("dsm_md_v1", history.slice(-60));
      ctx.track("md_done", { n: R.n, fish: R.fish, sensor: R.sensor ? 1 : 0 });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 2218, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- per frame */
    let lyingSaid = false;
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.1, dt0);
      clock += dt;
      if (phase === "setup") { styleVerses(dt); if (!starting) return; }
      const P = W.params;
      if (phase === "work") {
        e += dt;
        ctx.addTime(dt);
        while (seg.said < seg.say.length && e >= seg.say[seg.said][0] * seg.s) say(tx(seg.say[seg.said++][1]));
        if (seg.k === "move") {
          const u = clamp01(e / seg.s);
          // an even pull with soft ends: a clock hand, not a spring
          const s = u < 0.06 ? (u * u) / 0.12 : u > 0.94 ? 0.94 - (1 - u) * (1 - u) / 0.12 + 0 : u - 0.03;
          level = clamp01((seg.dir > 0 ? s / 0.94 : 1 - s / 0.94));
          sec[seg.part] += dt;
          if (clock - lastJerk > 2.5) trust = Math.min(1, trust + dt / (total * 0.28));
          if (!lyingSaid && sec.right > 9 && sensing() && !inHand()) { lyingSaid = true; setHint(tx("lying"), 8); }
        } else if (seg.k === "top") level = 1;
        else level = Math.max(0, level - dt * 0.3);
        if (seg.k === "exit" && clock - lastJerk > 2.5 && e > seg.s * 0.35) trust = Math.min(1, trust + dt / 60);
        toneStep();
        if (e >= seg.s) nextSeg();
      } else if (phase === "after") { e += dt; level = Math.max(0, level - dt * 0.3); }
      startle = Math.max(0, startle - dt * 0.7);
      restless *= Math.exp(-dt / 3.2);
      calm = trust * (1 - restless);
      glow += ((phase === "setup" ? 0 : 1) - glow) * (1 - Math.exp(-dt * 0.9));
      // the hand turns the phone, the view would swing with it: here the gaze rests on the light
      viewK += ((starting ? 1 : 0) - viewK) * (1 - Math.exp(-dt * 1.2));
      const dev = SN && SN.hasMotion ? -clamp(SN.pitch, -0.5, 0.6) : 0;
      W.snap("pitch", lerp(0.12, 0.27 - dev, viewK));
      if (starting) W.set("camH", 1.75); // a little higher over the water: the fish are seen from above
      W.set("chop", lerp(base.chop * 0.7, 0.04, calm) + restless * 0.5);
      W.set("wind", lerp(Math.min(base.wind, 0.25), 0.04, calm));
      W.set("mist", Math.min(base.mist, 0.12));
      W.set("rain", 0); W.set("snow", 0);
      const flick = 1 - startle * (0.35 + 0.2 * Math.sin(clock * 31));
      const y = lerp(LOW, HIGH, level) + Math.sin(clock * 0.7) * 0.006;
      W.snap("orb", [0, y, LZ, 0.085]);
      W.snap("orbCol", [1, 0.58, 0.22, glow * 1.05 * flick]);
      P.orbGlint = glow * (0.9 + calm * 0.9) * flick;
      swim(dt);
      draw();
    };
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      toneStop(true);
      timers.forEach(clearTimeout);
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", fit);
      document.documentElement.dataset.riteTap = "";
      [line, hint, cv].forEach((el) => el.remove());
      if (base) W.params.floraFlies = base.flies;
      W.set("pitch", 0.12);
      W.set("camH", 1.5);
      W.set("orbCol", [1, 0.86, 0.66, 0]);
      W.params.orbGlint = 0;
      ctx.restoreWeather();
      if (window.__md === api) delete window.__md;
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
      _begin: begin, _feed: feed, _jerk: () => jerk("touch", 1),
      _skip: (i) => { segI = i - 1; nextSeg(); },
      _trust: (v) => { trust = v; },
      _debug: () => ({ phase, segI, k: seg && seg.k, part: seg && seg.part, e, level, trust, jerks, inHand: inHand(), tremor: M.tremor, quiet: M.quiet, plan, result: result() }),
    };
    window.__md = api;
    return api;
  });
})();
