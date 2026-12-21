/* Rite: saccades (catalog: sakkady) — «Стрекоза на камышах» / "A dragonfly on the reeds" (at night: a firefly).
 * Without a target the eye does not glide, it jumps; a jump lasts hundredths of a second and while it lasts the brain
 * sees almost nothing (saccadic suppression) — only the landing is seen. The story is built on exactly that:
 *   a dragonfly sits on the tip of a reed. A click — and it is already on the other one: it does not fly across
 *   the screen, it is simply there (the only trace is a hair-thin shimmer for 60 ms). The gaze jumps after it in
 *   one move and catches it sharp. At night a firefly goes dark on one reed and flares on the other.
 *   in    — the head stays, only the eyes move; the dragonfly flies in and settles on the left reed
 *   h     — left ↔ right between the two reed tips at one height (catalog: 60 s, ~1 jump a second)
 *   v     — up ↔ down: reed tip ↔ the lily pad at its foot, left side then right side
 *   d     — across: corner to corner, then the other diagonal
 *   out   — blink softly (the lids close twice), the dragonfly flies off to the horizon: follow it and look far away
 * The device: every jump is a click from the side the gaze has to go (stereo) and a tick of the motor on landing;
 * up is a high click, down a low one — so the same rhythm leads the eyes between two real points in the room
 * ("points: in the room"), where the screen is too small for wide jumps. A touch anywhere (Space/Enter on a
 * laptop) = "missed or crept up" → the dragonfly jumps a third less often; 12 s clean → a little livelier.
 * The ending is honest: misses at the start against the end, and the direction where landings were most precise. */
(function () {
  "use strict";
  const ID = "sakkady";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp01(a).toFixed(3)})`;
  const TAU = Math.PI * 2;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const DF = 1.5; // the dragonfly against the reeds (≈ 6–7 cm body against a 1.5 m reed seen from the shore)
  const DWELL0 = 1.05, DWELL_MAX = 1.8, DWELL_MIN = 0.85;

  const TX = window.DSMRiteText_sakkady || {};

  const STYLE = `
.rite-sk .sk-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-sk .sk-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-sk .sk-foot { position: relative; z-index: 4; }
.sk-say { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 24px; transition: opacity 1.2s, top 1.4s; }
.sk-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); font-size: clamp(17px, 4.6vw, 21px); white-space: normal; text-wrap: balance; max-width: 22em; margin: 0 auto; }
.sk-hint { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.35), var(--shadow-text); transition: opacity 1s, top 1.4s; }
.sk-cv { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 2; }
.sk-lid { position: fixed; left: 0; right: 0; height: 52vh; z-index: 5; pointer-events: none; background: #05070a; transform: scaleY(0); }
.sk-lid.t { top: 0; transform-origin: top; } .sk-lid.b { bottom: 0; transform-origin: bottom; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n && window.DSMi18n.riteText ? window.DSMi18n.riteText(ID, TX, lang) : Object.assign({}, TX.en, TX[lang]);
    const tx = (k, vars) => String(T[k] != null ? T[k] : (TX.en && TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!document.getElementById("sk-style")) {
      const st = document.createElement("style");
      st.id = "sk-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_sk_v1", []);
    const last = history[history.length - 1];
    const cfg = Object.assign({ pts: "screen" }, ls.get("dsm_sk_cfg", {}));
    if (!["screen", "room"].includes(cfg.pts)) cfg.pts = "screen";
    const CYCLE = { pts: ["screen", "room"] };
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_sk_demo", 0)) || 0; // recording aid: seconds for the whole session
    const night = W.daylight() < 0.32; // by day a dragonfly in the sun, at dusk and night a firefly

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, base = null;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    // the jumps
    let L = null;                       // layout: the four perches in screen space
    let pair = null, at = 0, cur = null; // current pair of perches, which end the dragonfly is on, the perch itself
    let nextJump = 0, dwell = DWELL0, lastMiss = -99, lastFaster = -99, slowSaid = -99;
    let landT = -9, dart = null, enterFly = null, leaveFly = null, twitch = 0, twitchAt = 3;
    const stat = { jumps: 0, misses: 0, dir: { h: [0, 0], v: [0, 0], d: [0, 0] }, half: [0, 0], jumpsHalf: [0, 0] };
    let workT = 0, workTotal = 1;
    let fade = 0, show = 0;

    scr.classList.add("rite", "rite-sk");
    scr.insertAdjacentHTML("beforeend", `
      <div class="sk-top layer">
        <div class="sk-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer sk-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".sk-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const line = mk("sk-say", `<div class="s-a"></div>`);
    const hint = mk("sk-hint");
    const lidT = mk("sk-lid t"), lidB = mk("sk-lid b");
    const cv = document.createElement("canvas");
    cv.className = "sk-cv";
    document.body.appendChild(cv);
    const g = cv.getContext("2d");
    let dpr = 1;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    };
    fit();

    /* ---------------- where things are: two reeds standing in the shallows, a lily pad at the foot of each.
     * Reed tips at one height = the horizontal pair; tip ↔ pad = vertical; tip ↔ the other pad = diagonal.
     * The span is as wide as the screen allows (on a laptop ≈ 25° of the visual field, on a phone ≈ 10°). */
    function layout() {
      const w = innerWidth, h = innerHeight, hy = W.horizonY();
      const span = Math.min(w * 0.7, h * 1.15, 1080);
      const cx = w / 2, xl = cx - span / 2, xr = cx + span / 2;
      const sc = clamp(Math.min(h / 700, w / 380), 0.9, 1.5);
      const tipY = clamp(hy - h * (w > 700 ? 0.17 : 0.13), 96, hy - 30);
      const baseY = hy + (h - hy) * 0.16;
      const lilyY = Math.min(hy + (h - hy) * 0.58, h - 215);
      const pad = { rx: 30 * sc * (w > 700 ? 1.25 : 1) };
      pad.ry = pad.rx * 0.36;
      const P = {
        TL: { x: xl, y: tipY - 5 * sc * DF, kind: "reed", up: 1, pan: -1 }, TR: { x: xr, y: tipY - 5 * sc * DF, kind: "reed", up: 1, pan: 1 },
        BL: { x: xl + 4 * sc, y: lilyY - pad.ry * 0.2 - 5 * sc * DF, kind: "lily", up: 0, pan: -1 }, BR: { x: xr - 4 * sc, y: lilyY - pad.ry * 0.2 - 5 * sc * DF, kind: "lily", up: 0, pan: 1 },
      };
      const reeds = [-1, 1].map((s, i) => {
        const x = s < 0 ? xl : xr;
        // a clump: the tall stem the dragonfly sits on, and a few shorter blades and a cattail around it
        const blades = [{ dx: 0, h: baseY - tipY, w: 2.6 * sc, lean: 0, main: true }];
        const r = (k) => Math.abs(Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1;
        for (let k = 0; k < 5; k++) blades.push({ dx: (r(k) - 0.5) * 34 * sc, h: (baseY - tipY) * (0.42 + 0.4 * r(k + 9)), w: (1.6 + r(k + 3) * 1.6) * sc, lean: (r(k + 5) - 0.5) * 0.5, cattail: k === 2, phase: r(k + 7) * 6 });
        return { x, baseY, blades, side: s };
      });
      return { w, h, hy, sc, tipY, baseY, lilyY, pad, P, reeds, span };
    }
    function placeLine() {
      if (!L) L = layout();
      const h = innerHeight;
      if (phase === "after") { const y = clamp((L.baseY + L.lilyY) / 2 - 24, 90, h * 0.6); line.style.top = `${y}px`; hint.style.top = `${y + 60}px`; return; }
      const y = Math.max(L.lilyY + L.pad.ry + 34, h - 150);
      line.style.top = `${y}px`;
      hint.style.top = `${Math.min(y + 54, h - 70)}px`;
    }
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
      const label = tx(`pts_${v}`);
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
      const lastLine = last ? (last.n ? tx("last", { when: whenText(last.ts), n: last.n, m: last.m || 0 }) : tx("lastPlain", { when: whenText(last.ts) })) : "";
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx(night ? "subNight" : "subDay")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${long ? v("", `<p>${esc(typo(tx("v1")))}</p>`) : ""}
        ${v("", `<p>${esc(typo(tx("v2")))}</p>`)}
        ${v("", `<p>${esc(typo(tx(night ? "v3n" : "v3d")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v4")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(tx("safe")))}</p>`)}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${esc(tx("ptsLead"))} ${optWord("pts")}</p>`)}
        ${lastLine ? v("", `<p class="wv-quiet">${esc(lastLine)}</p>`) : ""}
        ${v("wv-noise", `<p>${esc(typo(tx("noise")))}</p><div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        ls.set("dsm_sk_cfg", cfg);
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
      ui.verses.classList.add("sk-gone");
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
      const go = ctx.stoneEl({ seed: 2141, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- timing (catalog: in 15 s · left-right 60 s · up-down + across 45 s · out 15 s), fitted to the step */
    function makePlan() {
      const total = demo || ctx.stepSec || 140;
      const k = total / 140;
      return { total, enter: Math.max(10, 15 * k), h: Math.max(24, 60 * k), v: Math.max(12, 21 * k), d: Math.max(12, 24 * k), exit: Math.max(13, 20 * k) };
    }
    const room = () => cfg.pts === "room";

    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      workTotal = plan.h + plan.v + plan.d;
      document.documentElement.dataset.riteTap = "1";
      AMB.duck(0.4);
      const P = W.params;
      const pick = (k, d) => (P[k + "T"] != null ? P[k + "T"] : P[k] != null ? P[k] : d);
      base = { chop: clamp(pick("chop", 0.5), 0.2, 1.3), wind: clamp(pick("wind", 0.3), 0.1, 1), mist: clamp(pick("mist", 0.1), 0, 0.6), flies: W.params.floraFlies };
      if (night) W.params.floraFlies = 0.3; // the lake's own fireflies quiet down, so this one is clearly yours
      if (AC && AC.unlock) try { AC.unlock(); } catch (_) {}
      ctx.track("sk_start", { pts: cfg.pts, night: night ? 1 : 0, program: inProgram ? 1 : 0 });
      setTimeout(() => { if (alive) toEnter(); }, 900);
    }
    function setPhase(p) { phase = p; e = 0; }
    const ROUND = { enter: "r0", h: "r1", v: "r2", d: "r3", exit: "r4" };
    function roundText() {
      ui.round.textContent = ROUND[phase] ? tx(ROUND[phase]) + (stat.jumps && ["h", "v", "d"].includes(phase) ? ` · ${stat.jumps}` : "") : "";
    }

    function toEnter() {
      setPhase("enter");
      L = layout();
      placeLine();
      roundText();
      say(tx("in1"));
      // the dragonfly comes in from over the water and settles on the left reed: the only time it really flies
      const from = { x: L.w * 0.5 + L.span * 0.1, y: L.hy - 6 };
      enterFly = { t0: clock + plan.enter * 0.22, dur: 2.2, from };
      cur = L.P.TL; at = 0; pair = [L.P.TL, L.P.TR];
      later(plan.enter * 0.3, () => phase === "enter" && say(tx(room() ? "in2r" : night ? "in2n" : "in2d")));
      later(plan.enter * 0.66, () => phase === "enter" && say(tx("in3")));
    }
    function startWork(p) {
      setPhase(p);
      roundText();
      if (p === "h") {
        pair = [L.P.TL, L.P.TR];
        say(tx(room() ? "roomH" : night ? "h1n" : "h1"));
        later(plan.h * 0.22, () => phase === "h" && say(tx("h2"), plan.h * 0.2));
        later(plan.h * 0.48, () => phase === "h" && say(tx("h3"), plan.h * 0.2));
        later(plan.h * 0.74, () => phase === "h" && say(tx("h4")));
        later(5, () => phase === "h" && stat.misses === 0 && setHint(tx("miss"), 8));
      } else if (p === "v") {
        pair = [L.P.TL, L.P.BL];
        say(tx(room() ? "roomV" : "v1s"));
        later(plan.v / 2, () => { if (phase !== "v") return; pair = [L.P.TR, L.P.BR]; say(tx("vSwap"), 4); jumpNow(0); });
      } else if (p === "d") {
        pair = [L.P.TL, L.P.BR];
        say(tx(room() ? "roomD" : "d1"));
        later(plan.d / 2, () => { if (phase !== "d") return; pair = [L.P.TR, L.P.BL]; say(tx("dSwap"), 4); jumpNow(0); });
      }
      // the new pair starts from where the dragonfly can be found: its upper perch
      if (cur !== pair[0] && cur !== pair[1]) jumpNow(0);
      else at = cur === pair[0] ? 0 : 1;
      nextJump = clock + dwell;
    }
    function toExit() {
      setPhase("exit");
      roundText();
      setHint("");
      say(tx("x1"));
      blink(0.2); blink(1.3);
      later(plan.exit * 0.28, () => {
        if (phase !== "exit") return;
        say(tx(night ? "x2n" : "x2d"));
        const far = { x: L.w * 0.5 + (cur.x < L.w / 2 ? 1 : -1) * L.span * 0.12, y: L.hy - 3 };
        leaveFly = { t0: clock, dur: Math.max(4, plan.exit * 0.4), from: { x: cur.x, y: cur.y }, to: far };
        wings(cur.pan * 0.6, 0.8);
      });
      later(plan.exit * 0.78, () => phase === "exit" && say(tx("x3")));
    }
    function blink(at0) {
      later(at0, () => {
        [lidT, lidB].forEach((el) => el.animate && el.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)", offset: 0.45 }, { transform: "scaleY(1)", offset: 0.55 }, { transform: "scaleY(0)" }], { duration: 520, easing: "ease-in-out" }));
        SN.haptic("soft");
      });
    }
    function result() {
      const R = { n: stat.jumps, m: stat.misses, a: stat.half[0], b: stat.half[1], best: null };
      if (stat.misses >= 2) {
        let best = null, bestR = 9, second = 9;
        for (const k of ["h", "v", "d"]) {
          const [j, m] = stat.dir[k];
          if (j < 6) continue;
          const r = m / j;
          if (r < bestR) { second = bestR; bestR = r; best = k; } else if (r < second) second = r;
        }
        if (best && second - bestR > 0.04) R.best = best;
      }
      return R;
    }
    function toAfter() {
      setPhase("after");
      roundText();
      placeLine();
      const R = result();
      say(tx("after1", { n: R.n, m: R.m }));
      let own;
      if (!R.m) own = tx("sumClean");
      else if (R.b < R.a) own = tx("sumBetter", { a: R.a, b: R.b });
      else if (R.b > R.a) own = tx("sumWorse", { a: R.a, b: R.b });
      else own = tx("sumSame", { a: R.a, b: R.b });
      later(5, () => phase === "after" && say(own));
      if (R.best) later(11, () => phase === "after" && say(tx("best", { dir: tx(`dir_${R.best}`) })));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), pts: cfg.pts, n: R.n, m: R.m, a: R.a, b: R.b, best: R.best, dwell: +dwell.toFixed(2), program: inProgram ? 1 : 0 });
      ls.set("dsm_sk_v1", history.slice(-60));
      ctx.track("sk_done", { pts: cfg.pts, n: R.n, m: R.m });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 2142, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- sound: the dragonfly is heard from where it lands; up is high, down is low */
    function audio() {
      if (!ctx.soundOn() || !AC || !AC.getContext) return null;
      const c = AC.getContext();
      return c && c.state === "running" ? c : null;
    }
    let noiseBuf = null;
    function noise(c) {
      if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
      noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return noiseBuf;
    }
    function bus(c, pan, gain) {
      const gn = c.createGain();
      gn.gain.value = gain;
      if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); gn.connect(p); p.connect(c.destination); }
      else gn.connect(c.destination);
      return gn;
    }
    function env(gn, t0, peak, a, d) {
      gn.gain.setValueAtTime(0.0001, t0);
      gn.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + a);
      gn.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
    }
    /** the landing: a dry click of a leg on a reed (or a pad), from the side it lands on; up = higher */
    function click(p) {
      const c = audio();
      if (!c) return;
      try {
        const t0 = c.currentTime + 0.004;
        const pan = room() ? p.pan : p.pan * 0.8;
        const o = bus(c, pan, room() ? 0.75 : 0.5);
        const s = c.createBufferSource(), bp = c.createBiquadFilter(), sg = c.createGain();
        s.buffer = noise(c);
        bp.type = "bandpass"; bp.frequency.value = p.up ? 4200 : 1500; bp.Q.value = 2.2;
        env(sg, t0, 0.5, 0.0015, 0.03);
        s.connect(bp); bp.connect(sg); sg.connect(o);
        s.start(t0, Math.random() * 0.8); s.stop(t0 + 0.06);
        const f = p.up ? 2350 : 980;
        const os = c.createOscillator(), og = c.createGain();
        os.type = "sine"; os.frequency.value = f * (1 + (Math.random() - 0.5) * 0.02);
        env(og, t0, night ? 0.06 : 0.09, 0.002, night ? 0.22 : 0.06);
        os.connect(og); og.connect(o); os.start(t0); os.stop(t0 + 0.3);
      } catch (_) {}
    }
    /** a whirr of four wings: soft low noise beating at ~30 Hz */
    function wings(pan, len) {
      const c = audio();
      if (!c || night) return;
      try {
        const t0 = c.currentTime + 0.002;
        const o = bus(c, pan, 0.35);
        const s = c.createBufferSource(), lp = c.createBiquadFilter(), am = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(), eg = c.createGain();
        s.buffer = noise(c);
        lp.type = "bandpass"; lp.frequency.value = 260; lp.Q.value = 0.8;
        am.gain.value = 0.5; lfo.frequency.value = 31; lg.gain.value = 0.5;
        lfo.connect(lg); lg.connect(am.gain);
        env(eg, t0, 0.5, 0.01, len);
        s.connect(lp); lp.connect(am); am.connect(eg); eg.connect(o);
        s.start(t0, Math.random() * 0.5); s.stop(t0 + len + 0.1); lfo.start(t0); lfo.stop(t0 + len + 0.1);
      } catch (_) {}
    }

    /* ---------------- the jump */
    function dirKey() { return phase === "v" ? "v" : phase === "d" ? "d" : "h"; }
    function jumpNow(to) {
      const from = cur;
      at = to;
      cur = pair[at];
      if (from && from !== cur) dart = { from: { x: from.x, y: from.y }, to: cur, t0: clock };
      landT = clock;
      if (from !== cur) {
        click(cur);
        wings(cur.pan * 0.7, 0.07);
        SN.haptic(cur.up ? "light" : "soft");
        if (cur.kind === "lily") { const wp = W.screenToWater(cur.x, L.lilyY + 2); if (wp) W.ripple(wp[0], wp[1], 0.22); }
      }
    }
    function jump() {
      jumpNow(1 - at);
      if (["h", "v", "d"].includes(phase)) {
        stat.jumps++;
        stat.dir[dirKey()][0]++;
        stat.jumpsHalf[workT < workTotal / 2 ? 0 : 1]++;
        roundText();
      }
      // about one jump a second, a little uneven so the eyes answer the click rather than a metronome
      nextJump = clock + dwell * (0.88 + Math.random() * 0.24);
    }
    function miss(x, y) {
      if (!["h", "v", "d"].includes(phase)) return;
      stat.misses++;
      stat.dir[dirKey()][1]++;
      stat.half[workT < workTotal / 2 ? 0 : 1]++;
      lastMiss = clock;
      const before = dwell;
      dwell = Math.min(DWELL_MAX, dwell * 1.33);
      nextJump = Math.max(nextJump, clock + dwell * 0.6);
      if (x != null) {
        const wp = W.screenToWater(x, Math.max(y, W.horizonY() + 20));
        if (wp) W.ripple(wp[0], wp[1], 0.5);
      }
      if (window.DSMTouch) { try { window.DSMTouch.tap("water", { size: 0.3 }); } catch (_) {} }
      SN.haptic("soft");
      if (dwell > before + 0.01 && clock - slowSaid > 8) { slowSaid = clock; setHint(tx("slower"), 5); }
    }

    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".sk-top, .sk-foot, .stone, button, a, input, .whm-verses:not(.sk-gone)");
    const onDown = (ev) => {
      if (!alive || skip(ev)) return;
      miss(ev.clientX, ev.clientY);
    };
    const onKey = (ev) => {
      if ((ev.code !== "Space" && ev.code !== "Enter") || ev.repeat || !["h", "v", "d"].includes(phase)) return;
      ev.preventDefault();
      miss(null, null);
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("keydown", onKey);
    const onResize = () => {
      fit();
      if (!L) return;
      const keys = ["TL", "TR", "BL", "BR"];
      const ci = keys.find((k) => L.P[k] === cur), pi = pair ? pair.map((p) => keys.find((k) => L.P[k] === p)) : null;
      L = layout();
      if (ci) cur = L.P[ci];
      if (pi) pair = pi.map((k) => L.P[k]);
      placeLine();
    };
    window.addEventListener("resize", onResize);
    const onVis = () => { if (!document.hidden) nextJump = clock + 1.2; };
    document.addEventListener("visibilitychange", onVis);

    /* ---------------- drawing: the reeds and their reflections, the lily pads, the dragonfly or the firefly */
    function bladePath(bx, by, b, s, t) {
      const sway = b.main ? Math.sin(t * 0.6) * 0.8 * s : Math.sin(t * 0.7 + b.phase) * 2.2 * s + Math.sin(t * 1.9 + b.phase * 2) * 0.6 * s;
      const tipX = bx + b.lean * b.h * 0.35 + sway, tipY = by - b.h;
      const cx = bx + b.lean * b.h * 0.12 + sway * 0.3, cy = by - b.h * 0.55;
      g.beginPath();
      g.moveTo(bx - b.w, by);
      g.quadraticCurveTo(cx - b.w * 0.55, cy, tipX, tipY);
      g.quadraticCurveTo(cx + b.w * 0.55, cy, bx + b.w, by);
      g.closePath();
      return { tipX, tipY, cx, cy };
    }
    function drawReed(rd, day, t, reflect) {
      const dark = [16, 22, 19], lit = [92, 116, 72];
      const col = mix(dark, lit, day);
      for (const b of rd.blades) {
        const bx = rd.x + b.dx, by = rd.baseY;
        const p = bladePath(bx, by, b, L.sc, t);
        if (reflect) { g.fillStyle = rgba(mix(col, [30, 50, 60], 0.4), 0.9); g.fill(); continue; }
        const gr = g.createLinearGradient(bx, by, p.tipX, p.tipY);
        gr.addColorStop(0, rgba(mix(col, [6, 9, 7], 0.45), 0.97));
        gr.addColorStop(0.65, rgba(col, 0.95));
        gr.addColorStop(1, rgba(mix(col, [196, 190, 128], 0.32 * day), 0.92));
        g.fillStyle = gr;
        g.fill();
        if (b.main && day > 0.2) {
          // the sunlit edge of the stem
          g.strokeStyle = `rgba(235,240,200,${(0.22 * day).toFixed(3)})`;
          g.lineWidth = 0.7;
          g.beginPath(); g.moveTo(bx + b.w * 0.5, by); g.quadraticCurveTo(p.cx + b.w * 0.3, p.cy, p.tipX, p.tipY); g.stroke();
        }
        if (b.cattail) {
          const u = 0.84;
          const hx = (1 - u) * (1 - u) * bx + 2 * (1 - u) * u * p.cx + u * u * p.tipX;
          const hy2 = (1 - u) * (1 - u) * by + 2 * (1 - u) * u * p.cy + u * u * p.tipY;
          const hc = mix([30, 20, 14], [118, 78, 46], day);
          g.save(); g.translate(hx, hy2); g.rotate(Math.atan2(p.tipY - p.cy, p.tipX - p.cx) + Math.PI / 2);
          const g2 = g.createLinearGradient(-b.w * 2, 0, b.w * 2, 0);
          g2.addColorStop(0, rgba(mix(hc, [0, 0, 0], 0.45), 0.96));
          g2.addColorStop(0.45, rgba(mix(hc, [255, 220, 180], 0.18 * day), 0.96));
          g2.addColorStop(1, rgba(mix(hc, [0, 0, 0], 0.5), 0.96));
          g.fillStyle = g2;
          g.beginPath(); g.ellipse(0, 0, b.w * 1.6, b.h * 0.08, 0, 0, TAU); g.fill();
          g.restore();
        }
      }
    }
    function drawReflection(rd, day, t, a) {
      // the reeds stand in the water: their reflection hangs below, broken into slices by the small waves
      const by = rd.baseY, H = Math.max(...rd.blades.map((b) => b.h)) * 0.75;
      const strips = 12;
      for (let i = 0; i < strips; i++) {
        const y0 = by + (i / strips) * H, y1 = by + ((i + 1) / strips) * H + 1;
        const k = 1 - i / strips;
        g.save();
        g.beginPath(); g.rect(rd.x - 60 * L.sc, y0, 120 * L.sc, y1 - y0); g.clip();
        g.globalAlpha = a * 0.3 * k * k;
        g.translate((reduce ? 0 : Math.sin(i * 1.7 + t * 2.1)) * 1.4 * L.sc * (0.4 + i / strips), by);
        g.scale(1, -0.78);
        g.translate(0, -by);
        drawReed(rd, day, t, true);
        g.restore();
      }
    }
    function drawPad(x, y, day, t, notch) {
      const { rx, ry } = L.pad;
      const bob = Math.sin(t * 0.9 + notch) * ry * 0.04;
      y += bob;
      const padCol = mix([10, 26, 18], [58, 104, 58], day);
      g.fillStyle = `rgba(0,10,12,${(0.18 * day + 0.1).toFixed(3)})`;
      g.beginPath(); g.ellipse(x, y + ry * 0.08, rx * 1.04, ry * 1.04, 0, 0, TAU); g.fill();
      const gr = g.createRadialGradient(x - rx * 0.2, y - ry * 0.3, rx * 0.1, x, y, rx);
      gr.addColorStop(0, rgba(mix(padCol, [160, 200, 120], 0.35 * day), 1));
      gr.addColorStop(1, rgba(mix(padCol, [0, 0, 0], 0.25), 1));
      g.fillStyle = gr;
      g.beginPath();
      const gap = 0.22;
      g.moveTo(x, y);
      g.ellipse(x, y, rx, ry, 0, notch + gap, notch + TAU - gap);
      g.closePath(); g.fill();
      g.strokeStyle = `rgba(200,230,170,${(0.12 * day).toFixed(3)})`;
      g.lineWidth = Math.max(0.5, rx * 0.012);
      g.beginPath();
      for (let v = 0; v < 9; v++) { const a = notch + gap + (v / 8) * (TAU - gap * 2); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * rx * 0.92, y + Math.sin(a) * ry * 0.92); }
      g.stroke();
      g.fillStyle = `rgba(255,255,255,${(0.1 + 0.08 * day).toFixed(3)})`;
      g.beginPath(); g.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.3, ry * 0.12, -0.2, 0, TAU); g.fill();
    }
    /** a dragonfly seen a little from above: four glassy wings spread flat, a long segmented abdomen, big eyes.
     * f = facing (+1 head to the right), fl = flutter 0..1 (just landed / flying), s = scale, a = alpha */
    function dragonfly(x, y, f, fl, s, a, day, look) {
      if (a <= 0.01) return;
      g.save();
      g.globalAlpha = a;
      g.translate(x, y);
      const lightK = 0.45 + 0.55 * day;
      // wings: along-body (+ = toward the head) and lateral (+ = toward us, drawn lower), seen at a slant
      const beat = fl > 0.02 ? Math.cos(clock * 2 * Math.PI * 31) : 1;
      const wingsDef = [[0.32, -1, 1.0], [0.32, 1, 1.0], [-0.22, -1, 0.94], [-0.22, 1, 0.94]];
      for (const [al, lat, len] of wingsDef) {
        const Lw = 21 * s * len;
        const lift = lerp(0.48, 0.48 * beat, fl);
        const dx = f * al * Lw, dy = lat * Lw * lift - Lw * 0.06;
        const ang = Math.atan2(dy, dx), l = Math.hypot(dx, dy);
        g.save();
        g.translate(f * (al > 0 ? 1.2 : -0.6) * s, -1.4 * s);
        g.rotate(ang);
        const ww = 3.3 * s * len;
        const wg = g.createLinearGradient(0, 0, l, 0);
        wg.addColorStop(0, `rgba(190,170,120,${(0.26 * lightK * (1 - fl * 0.5)).toFixed(3)})`);
        wg.addColorStop(0.25, `rgba(232,240,246,${(0.26 * lightK * (1 - fl * 0.5)).toFixed(3)})`);
        wg.addColorStop(1, `rgba(240,246,250,${(0.2 * lightK * (1 - fl * 0.5)).toFixed(3)})`);
        g.fillStyle = wg;
        g.beginPath();
        g.moveTo(0, 0);
        g.bezierCurveTo(l * 0.3, -ww * 1.05, l * 0.85, -ww * 0.95, l, -ww * 0.15);
        g.bezierCurveTo(l * 0.9, ww * 0.75, l * 0.35, ww * 0.85, 0, 0);
        g.fill();
        g.strokeStyle = `rgba(255,255,255,${(0.5 * lightK * (1 - fl * 0.6)).toFixed(3)})`;
        g.lineWidth = 0.6;
        g.stroke();
        // veins and the dark pterostigma near the tip of the leading edge
        g.strokeStyle = `rgba(60,60,50,${(0.18 * (1 - fl * 0.6)).toFixed(3)})`;
        g.beginPath(); g.moveTo(0, -ww * 0.1); g.lineTo(l * 0.95, -ww * 0.4); g.moveTo(0, ww * 0.15); g.lineTo(l * 0.8, ww * 0.35); g.stroke();
        g.fillStyle = `rgba(40,30,20,${(0.55 * (1 - fl * 0.5)).toFixed(3)})`;
        g.beginPath(); g.ellipse(l * 0.84, -ww * 0.62, ww * 0.32, ww * 0.12, 0.1, 0, TAU); g.fill();
        g.restore();
      }
      // abdomen: ten segments, thin and slightly drooping, metallic blue fading darker to the tail
      const segN = 10, aLen = 27 * s;
      const blue = mix([22, 54, 80], [48, 132, 178], day), tail = mix([10, 16, 24], [24, 40, 60], day);
      for (let i = segN - 1; i >= 0; i--) {
        const u0 = i / segN, u1 = (i + 1) / segN;
        const x0 = -f * (3.5 * s + aLen * u0), x1 = -f * (3.5 * s + aLen * u1);
        const y0 = 0.6 * s + u0 * u0 * 2.2 * s, y1 = 0.6 * s + u1 * u1 * 2.2 * s;
        const w0 = s * lerp(2.1, 1.05, u0) * (i === 0 ? 1.15 : 1);
        const c = mix(blue, tail, Math.pow(u0, 1.5));
        g.strokeStyle = rgba(c, 1);
        g.lineWidth = w0;
        g.lineCap = "round";
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        // a dark ring between segments and the sheen on top
        g.strokeStyle = "rgba(8,10,12,0.55)";
        g.lineWidth = w0 * 1.02;
        g.beginPath(); g.moveTo(x1 + f * 0.35 * s, y1); g.lineTo(x1, y1); g.stroke();
      }
      g.strokeStyle = `rgba(200,235,255,${(0.32 * day).toFixed(3)})`;
      g.lineWidth = 0.6 * s;
      g.beginPath(); g.moveTo(-f * 4 * s, -0.2 * s); g.quadraticCurveTo(-f * (4 * s + aLen * 0.5), 0.5 * s, -f * (4 * s + aLen * 0.85), 1.9 * s); g.stroke();
      // thorax
      const th = mix([24, 36, 22], [92, 128, 70], day);
      let gr = g.createRadialGradient(f * 0.6 * s, -1.6 * s, 0.3 * s, 0, 0, 4.6 * s);
      gr.addColorStop(0, rgba(mix(th, [230, 240, 200], 0.35 * day), 1));
      gr.addColorStop(1, rgba(mix(th, [0, 0, 0], 0.45), 1));
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(0, 0, 4.6 * s, 3.4 * s, f * -0.15, 0, TAU); g.fill();
      // legs gripping the perch
      g.strokeStyle = "rgba(10,10,10,0.7)";
      g.lineWidth = 0.55 * s;
      g.beginPath();
      for (const k of [-1.6, 0, 1.6]) { g.moveTo(k * s * f, 2.4 * s); g.lineTo((k * 1.3 + 0.6) * s * f, 5.2 * s); }
      g.stroke();
      // head: two big compound eyes almost touching, a highlight in each
      const hx = f * (5.6 * s) + look * s * 0.4, hyy = -0.8 * s;
      const eye = mix([18, 40, 38], [56, 150, 140], day);
      for (const k of [-1, 1]) {
        gr = g.createRadialGradient(hx - 0.6 * s, hyy + k * 1.2 * s - 0.8 * s, 0.2 * s, hx, hyy + k * 1.2 * s, 2.7 * s);
        gr.addColorStop(0, rgba(mix(eye, [220, 255, 240], 0.4 * day), 1));
        gr.addColorStop(1, rgba(mix(eye, [0, 0, 0], 0.5), 1));
        g.fillStyle = gr;
        g.beginPath(); g.arc(hx, hyy + k * 1.05 * s, 2.6 * s, 0, TAU); g.fill();
      }
      g.fillStyle = `rgba(255,255,255,${(0.75 * lightK).toFixed(3)})`;
      g.beginPath(); g.arc(hx - 0.9 * s, hyy - 1.6 * s, 0.55 * s, 0, TAU); g.fill();
      g.restore();
    }
    function firefly(x, y, k, s) {
      if (k <= 0.01) return;
      g.save();
      g.globalCompositeOperation = "lighter";
      const R = clamp(40 * s, 22, 80);
      let gr = g.createRadialGradient(x, y, 0, x, y, R);
      gr.addColorStop(0, `rgba(214,255,140,${(0.6 * k).toFixed(3)})`);
      gr.addColorStop(0.1, `rgba(190,250,110,${(0.3 * k).toFixed(3)})`);
      gr.addColorStop(0.35, `rgba(150,220,90,${(0.09 * k).toFixed(3)})`);
      gr.addColorStop(1, "rgba(120,200,80,0)");
      g.fillStyle = gr;
      g.fillRect(x - R, y - R, R * 2, R * 2);
      gr = g.createRadialGradient(x, y, 0, x, y, clamp(3.4 * s, 2, 6));
      gr.addColorStop(0, `rgba(250,255,214,${(0.95 * k).toFixed(3)})`);
      gr.addColorStop(1, "rgba(214,255,150,0)");
      g.fillStyle = gr;
      g.fillRect(x - 8, y - 8, 16, 16);
      g.restore();
    }
    /** a point in the air (screen) → camera space, standing over the water point below it, for the world's own light */
    function airPoint(sx, sy, baseSy) {
      const wp = W.screenToWater(sx, baseSy);
      if (!wp) return null;
      let lo = 0, hi = 6;
      for (let i = 0; i < 22; i++) {
        const m = (lo + hi) / 2;
        const p = W.waterToScreen(wp[0], m, wp[1]);
        if (!p) return null;
        if (p[1] > sy) lo = m; else hi = m;
      }
      return [wp[0], (lo + hi) / 2, wp[1]];
    }
    function creaturePos() {
      // where it is right now (screen), and how it moves: perched, flying in, or leaving
      const t = clock;
      if (enterFly) {
        const u = (t - enterFly.t0) / enterFly.dur;
        if (u < 0) return null;
        if (u < 1) {
          const k = ease(u);
          const zig = Math.sin(u * 9) * (1 - u) * 14 * L.sc;
          return { x: lerp(enterFly.from.x, cur.x, k) + zig * 0.4, y: lerp(enterFly.from.y, cur.y, k) - Math.sin(Math.PI * u) * 40 * L.sc + zig * 0.3, s: lerp(0.35, 1, k), fl: 1, a: clamp01(u * 4), f: cur.x > enterFly.from.x ? 1 : -1 };
        }
        enterFly = null;
        landT = t;
        click(cur);
        SN.haptic("light");
      }
      if (leaveFly) {
        const u = (t - leaveFly.t0) / leaveFly.dur;
        const k = ease(u);
        const zig = Math.sin(u * 11) * (1 - u) * 10 * L.sc;
        return { x: lerp(leaveFly.from.x, leaveFly.to.x, k) + zig, y: lerp(leaveFly.from.y, leaveFly.to.y, k) - Math.sin(Math.PI * Math.min(1, u)) * 30 * L.sc, s: lerp(1, 0.18, k), fl: 1, a: clamp01((1 - u) * 3), f: leaveFly.to.x > leaveFly.from.x ? 1 : -1 };
      }
      if (!cur) return null;
      const sway = Math.sin(t * 0.6) * 0.8 * L.sc;
      const f = cur.x < L.w / 2 ? 1 : -1; // it sits facing the other perch
      return { x: cur.x + (cur.kind === "reed" ? sway : 0), y: cur.y, s: 1, fl: Math.exp(-(t - landT) / 0.12), a: 1, f };
    }
    function draw() {
      const w = innerWidth, h = innerHeight;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      if (!L || fade < 0.005) return;
      const day = W.daylight();
      const t = clock;
      const base0 = fade * (room() && ["h", "v", "d"].includes(phase) ? 0.5 : 1);
      g.globalAlpha = base0;
      for (const rd of L.reeds) drawReflection(rd, day, t, 1);
      g.globalAlpha = base0;
      drawPad(L.P.BL.x - 4 * L.sc, L.lilyY, day, t, 0.9);
      drawPad(L.P.BR.x + 4 * L.sc, L.lilyY, day, t, 2.3);
      for (const rd of L.reeds) drawReed(rd, day, t, false);
      const c = creaturePos();
      if (!c) return;
      const s = L.sc * c.s * DF;
      if (night) {
        const sinceLand = t - landT;
        const k = (leaveFly ? c.a : enterFly ? c.a : clamp01(sinceLand / 0.09)) * (0.86 + 0.14 * Math.sin(t * 2.2));
        firefly(c.x, c.y + 3 * L.sc, k * base0, s * 0.7);
        const ap = airPoint(c.x, c.y, cur && cur.kind === "lily" ? L.lilyY : L.baseY);
        W.params.flyCol = [0.72, 1, 0.42];
        if (ap) W.snap("fly", [ap[0], ap[1], ap[2], k * 0.9 * fade]);
        return;
      }
      // the jump itself is almost nothing: a hair-thin shimmer for 60 ms, as the eye sees during its own saccade
      if (dart && t - dart.t0 < 0.06 && !reduce) {
        g.strokeStyle = `rgba(230,240,250,${(0.12 * base0).toFixed(3)})`;
        g.lineWidth = 1.1;
        g.beginPath(); g.moveTo(dart.from.x, dart.from.y); g.lineTo(dart.to.x, dart.to.y); g.stroke();
      }
      dragonfly(c.x, c.y, c.f, c.fl, s, base0 * c.a, day, twitch);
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
      fade = lerp(fade, phase === "after" && e > 14 ? 0.75 : 1, dt * 0.8);
      W.set("chop", lerp(base.chop, base.chop * 0.55, clamp01(e / 6)));
      W.set("wind", Math.min(base.wind, 0.12));
      W.set("mist", Math.min(base.mist, 0.12));
      W.set("rain", 0); W.set("snow", 0);
      // the head of a resting dragonfly twitches now and then
      if (clock > twitchAt) { twitch = (Math.random() - 0.5) * 2; twitchAt = clock + 1.5 + Math.random() * 3; }
      const working = ["h", "v", "d"].includes(phase);
      if (working) {
        workT += dt;
        if (clock >= nextJump) jump();
        if (clock - lastMiss > 12 && clock - lastFaster > 12 && dwell > DWELL_MIN + 0.01) {
          const was = dwell;
          dwell = Math.max(DWELL_MIN, dwell * 0.93);
          lastFaster = clock;
          if (was > DWELL0 + 0.05 && dwell <= DWELL0 + 0.05 && clock - slowSaid > 8) { slowSaid = clock; setHint(tx("quicker"), 4); }
        }
      }
      draw();
      if (phase === "enter") { if (e >= plan.enter) startWork("h"); }
      else if (phase === "h") { if (e >= plan.h) startWork("v"); }
      else if (phase === "v") { if (e >= plan.v) startWork("d"); }
      else if (phase === "d") { if (e >= plan.d) toExit(); }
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
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.dataset.riteTap = "";
      [line, hint, cv, lidT, lidB].forEach((el) => el.remove());
      W.params.floraFlies = base && base.flies != null ? base.flies : 1;
      W.set("fly", [0, 1.1, 6, 0]);
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }
    renderSetup();
    // test hooks: a recording can skip ahead, mark a miss and read the state
    const api = {
      destroy: cleanup,
      _debug: () => ({ phase, e, dwell, stat, cfg, night, result: result() }),
      _miss: () => miss(innerWidth / 2, innerHeight * 0.7),
      _begin: () => begin(),
      _skip: (p) => { if (p === "exit") toExit(); else if (p === "after") toAfter(); else startWork(p); },
    };
    window.__sk = api;
    return api;
  });
})();
