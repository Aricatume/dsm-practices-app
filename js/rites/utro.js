/* Rite: morning light (catalog: utrennij-svet) — «Солнце на щеке» / "Sun on your cheek" (at night: "where dawn will be").
 * The practice is not on the screen: it is ten minutes under the real sky with open eyes and never a look at the sun.
 * So the phone does the one thing a person cannot do alone, and then asks to be put down:
 *   find  — the phone knows where the sun is (place + time) and where you face (compass). You turn, holding it at the
 *           chest; it trembles faster as the sun comes to your SIDE (45° off, "on the cheek"). It never leads you to
 *           the sun itself: facing it is answered with "lower your gaze and turn away". Without a compass or an exact
 *           place you touch the water on the brighter side; with a high sun there is nothing to find: look ahead.
 *   enter — shoulders, one exhale, the phone goes down.
 *   p1..4 — far gaze · whole field · steps · three long exhales (catalog: 2 min each). The screen sleeps black; a bowl
 *           and a tremble call for each change. Your real steps splash in shallow water (accelerometer).
 *   exit  — just stand; then lift a light with a finger: how clear do you feel.
 * Meanwhile the lake gathers light: it starts at dusk and reaches your own real sky exactly when the time is up.
 * Clouds, rain, a low sun or glass → twice the time is offered (less light → more minutes, as in the catalog).
 * Night (sun lower than 6° under the horizon) → no pretending: the rite becomes a two-minute search for the side the
 * sun will rise from, with the real time of sunrise, and is not counted as a light session. */
(function () {
  "use strict";
  const ID = "utrennij-svet";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const DEG = Math.PI / 180;
  const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const SIDE = 45;                 // the sun this many degrees off the gaze = on the cheek
  const NIGHT = -6 * DEG;          // end of civil twilight: below it there is no useful light
  const HIGH = 60 * DEG;           // above it the sun is overhead: no side to find
  const RISE = -0.833 * DEG;       // the upper edge of the sun at the horizon, with refraction
  const DAWN = -0.1;               // the lake starts here

  const TX = window.DSMRiteText_utro || {};

  const STYLE = `
.rite-ut .ut-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-ut .ut-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-ut .ut-foot { position: relative; z-index: 4; }
.ut-say { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px; }
.ut-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); font-size: clamp(23px, 6.6vw, 36px); line-height: 1.28; text-wrap: balance; max-width: 19em; margin: 0 auto; }
.ut-say .s-h { margin-top: 12px; font-size: 15.5px; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; transition: opacity .8s; text-wrap: balance; }
/* read outdoors, at a glance, over a half-lit sky: the light words need a firmer shade under them */
[data-sky="night"] .ut-say .s-a, [data-sky="night"] .ut-say .s-h { text-shadow: 0 1px 2px rgba(10,8,14,.7), 0 0 12px rgba(20,14,22,.55), 0 0 34px rgba(20,14,22,.5); }
[data-sky="night"] .ut-say .s-h { color: rgba(244,248,251,.92); }
.ut-cv { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 1; }
.ut-sleep { position: fixed; inset: 0; z-index: 60; background: #020304; opacity: 0; pointer-events: none; transition: opacity 2.4s ease; }
.ut-sleep.on { opacity: .93; pointer-events: auto; }
.ut-sleep.waking { transition-duration: .35s; }
.wv .ut-glass:empty { display: none; }
`;

  /** the next sunrise at this place within 24 h: { at: Date, az } or null (polar night, or a sun that never sets) */
  function nextSunrise(geo, from) {
    const f = (ms) => window.DSMWorld.solar(new Date(ms), geo.lat, geo.lon);
    const t0 = from.getTime(), step = 5 * 60000;
    let prev = f(t0).elev;
    for (let ms = t0 + step; ms <= t0 + 24.2 * 3600000; ms += step) {
      const el = f(ms).elev;
      if (prev < RISE && el >= RISE) {
        let a = ms - step, b = ms;
        while (b - a > 5000) { const m = (a + b) / 2; if (f(m).elev < RISE) a = m; else b = m; }
        return { at: new Date(b), az: f(b).az / DEG };
      }
      prev = el;
    }
    return null;
  }

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const TT = window.DSMTouch;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const tx = (k, vars) => String(T[k] != null ? T[k] : k).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const P = W.params;

    if (!document.getElementById("ut-style")) {
      const st = document.createElement("style");
      st.id = "ut-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    /* ---------------- what the sky is doing right now */
    const now0 = new Date();
    const geo = W.geo;
    const approx = Boolean(geo.approx);
    const sunNow = () => window.DSMWorld.solar(new Date(), geo.lat, geo.lon);
    const s0 = sunNow();
    const hour = now0.getHours();
    // a place guessed only from the clock's offset may be in the wrong hemisphere: there the clock decides
    const night = approx && geo.source === "offset" ? hour < 6 || hour >= 20 : s0.elev < (approx ? NIGHT * 1.6 : NIGHT);
    const rise = nextSunrise(geo, now0);
    const hm = (d) => d.toLocaleTimeString(ctx.lang || undefined, { hour: "2-digit", minute: "2-digit" });
    const lowSun = !night && s0.elev < 0;
    const dawning = lowSun && rise && rise.at - now0 < 2.5 * 3600000;
    const wet = () => Math.max(P.rainT || 0, P.snowT || 0) > 0.3;
    const cloudy = () => wet() || P.cloud >= 0.8 || (P.mistT || 0) > 0.75;

    const journal = ls.get("dsm_ul_v1", []);
    const last = journal[journal.length - 1];
    const saved = ls.get("dsm_ul_cfg", {});
    const cfg = { place: ["out", "open", "glass"].includes(saved.place) ? saved.place : "out", min: 10 };
    let minTouched = false;
    const suggestMin = () => (cloudy() || lowSun || cfg.place === "glass" ? 20 : 10);
    cfg.min = suggestMin();
    const CYCLE = { place: ["out", "open", "glass"], min: [5, 10, 20] };
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_ul_demo", 0)) || 0; // recording aid: seconds for the whole session

    function todayLines() {
      const lines = [];
      if (lowSun) lines.push(dawning ? tx("tLow", { t: hm(rise.at) }) : tx("tLowEve"));
      else if (wet()) lines.push(tx("tWet"));
      else lines.push(tx(cloudy() ? "tCloud" : "tClear"));
      if (hour >= 16) lines.push(tx("tEve"));
      else if (hour >= 11) lines.push(tx("tNoon"));
      return lines.map((x) => `<p>${esc(typo(x))}</p>`).join("");
    }

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, base = null, noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    let lightT = 0, awayT = 0, saved1 = false;   // seconds in the light, of them without the screen
    let sunElev = null;                          // the lake's own sun height while the rite plays
    let side = 0;                                // where the real sun is: -1 left, 1 right, 0 overhead / unknown
    let bloom = 0, bloomT = 0;                   // the warm light coming from that side
    let onT = 0, frontSaid = -99, tickAt = 0, turnSaid = "", found = false;
    let asleep = false, wakeUntil = 0, reading = true;
    let steps = 0, rate = null, rateY = 0;
    let riseAz = null, dawnK = 0;

    scr.classList.add("rite", "rite-ut");
    scr.insertAdjacentHTML("beforeend", `
      <div class="ut-top layer">
        <div class="ut-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer ut-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".ut-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const line = mk("ut-say", `<div class="s-a"></div><div class="s-h"></div>`);
    const lineA = line.querySelector(".s-a"), lineH = line.querySelector(".s-h");
    const sleep = mk("ut-sleep");
    const cv = document.createElement("canvas");
    cv.className = "ut-cv";
    document.body.appendChild(cv);
    const g = cv.getContext("2d");
    let dpr = 1;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    };
    fit();

    /* ---------------- words */
    const timers = [];
    function later(sec, fn) { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); timers.push(id); return id; }
    const placeLine = () => { line.style.top = `${clamp(innerHeight * 0.2, 74, innerHeight * 0.3)}px`; };
    placeLine();
    let sayT = null;
    function say(text) {
      text = typo(text || "");
      if (lineA.dataset.t === text) return;
      lineA.dataset.t = text;
      const show = () => {
        lineA.textContent = text;
        if (text && lineA.animate) lineA.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 1000, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
      clearTimeout(sayT);
      if (!lineA.textContent || !lineA.animate) { show(); return; }
      const out = lineA.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, transform: "translateY(-14px)", filter: "blur(6px)" }], { duration: 500, easing: "ease-in", fill: "forwards" });
      sayT = setTimeout(() => { try { out.cancel(); } catch (_) {} if (alive) show(); }, 520);
      timers.push(sayT);
    }
    let hintT = null;
    function setHint(text) {
      text = typo(text || "");
      if (lineH.dataset.t === text) return;
      lineH.dataset.t = text;
      lineH.style.opacity = "0";
      clearTimeout(hintT);
      hintT = setTimeout(() => { if (alive) { lineH.textContent = text; lineH.style.opacity = text ? "1" : "0"; } }, lineH.textContent ? 700 : 0);
    }
    const buzz = (k) => { if (TT) TT.buzz(k); else SN.haptic(k); };
    const bowl = (f, d, gn) => { if (ctx.soundOn() && AC && AC.playCue) AC.playCue(f, d, gn); };

    /* ---------------- the opening: the practice rises out of the lake */
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    const optLabel = (key) => (key === "min" ? tx("min", { n: cfg.min }) : tx(`place_${cfg.place}`));
    const optWord = (key) => `<button type="button" class="wv-opt" data-k="${key}"><span>${esc(optLabel(key))}</span></button>`;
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
      const p = (k, vars) => `<p>${esc(typo(tx(k, vars)))}</p>`;
      const head = v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx(night ? "subNight" : "sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`);
      const noise = v("wv-noise", `${p("noise")}<div class="wv-scale"></div>`);
      const end = (k) => v("wv-end", `<p class="wv-quiet">${esc(typo(tx(k)))}</p>`);
      if (night) {
        ui.verses.innerHTML = `${head}${v("", p("n1"))}${v("", rise ? p(approx ? "n2a" : "n2", { t: hm(rise.at) }) : p("n2p"))}${noise}${end(canPoint() && rise ? "nReady" : "ready")}`;
      } else {
        const lastLine = last ? tx("last", { when: whenText(last.ts), m: last.min }) : "";
        ui.verses.innerHTML = `
        ${head}
        ${v("", p("v1"))}
        ${inProgram ? "" : v("", p("v2"))}
        ${v("", p("v3"))}
        ${v("wv-safe", p("safe"))}
        ${v("ut-today", todayLines())}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${esc(tx("placeLead"))} ${optWord("place")}</p>
          ${inProgram ? "" : `<p>${esc(tx("minLead"))} ${optWord("min")}</p>`}
          <p class="wv-note ut-glass">${esc(typo(cfg.place === "glass" ? tx("glass") : ""))}</p>`)}
        ${lastLine ? v("", `<p class="wv-quiet">${esc(lastLine)}</p>`) : ""}
        ${noise}
        ${end("ready")}`;
      }
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        if (k === "min") minTouched = true;
        if (k === "place" && !minTouched) cfg.min = suggestMin();
        ls.set("dsm_ul_cfg", { place: cfg.place });
        SN.haptic("select");
        if (k === "place") {
          const note = ui.verses.querySelector(".wv-a .ut-glass"), mb = ui.verses.querySelector('.wv-a .wv-opt[data-k="min"] span');
          if (note) note.textContent = cfg.place === "glass" ? typo(tx("glass")) : "";
          if (mb) mb.textContent = optLabel("min");
        }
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
      ui.verses.classList.add("ut-gone");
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
      stone(tx(night && rise ? "nStart" : "start"), begin, 1.6);
    }
    function stone(label, fn, delay) {
      ui.ctl.innerHTML = "";
      const el = ctx.stoneEl({ seed: 2207, w: 156, h: 86, mineral: "amber", label, cls: "main", fs: 16 });
      ui.ctl.appendChild(el);
      ctx.liveStone(el, fn, { delay: delay || 0 });
    }

    /* ---------------- where the person faces, against the sun */
    const coarse = () => { try { return matchMedia("(pointer: coarse)").matches; } catch (_) { return false; } };
    // only a real compass and a real place may say where the sun is; otherwise the person's own eyes know better
    const canPoint = () => Boolean(SN.hasCompass && SN.heading != null && !approx && coarse());
    const facing = () => (P.heading != null ? P.heading : SN.heading);

    /* ---------------- timing: catalog 30 s · 4 × 2 min · 90 s, scaled to the chosen minutes or the program's step */
    function makePlan() {
      const total = demo || ctx.stepSec || cfg.min * 60;
      const k = total / 600;
      const enter = clamp(30 * k, 10, 40), exit = clamp(90 * k, 22, 120);
      return { total, enter, exit, part: Math.max(8, (total - enter - exit) / 4) };
    }

    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      try { if (SN.enable) SN.enable(); } catch (_) {}       // iOS asks for the compass inside this very touch
      if (!night) listenSteps();
      if (AC && AC.unlock) try { AC.unlock(); } catch (_) {}
      if (AC && AC.acquireWakeLock) try { AC.acquireWakeLock(); } catch (_) {}
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      base = { chop: P.chopT, mist: P.mistT, wind: P.windT };
      document.documentElement.dataset.riteTap = "1";
      ctx.track("ul_start", { place: cfg.place, min: cfg.min, night: night ? 1 : 0, compass: canPoint() ? 1 : 0, program: inProgram ? 1 : 0 });
      // a compass that was only just allowed needs a moment to speak
      later(1.6, () => (night ? toDawn() : toFind()));
    }
    function setPhase(p) { phase = p; e = 0; }

    /* ---------------- find: the sun comes to your cheek */
    function toFind() {
      setPhase("find");
      ui.round.textContent = tx("rf");
      const s = sunNow();
      if (s.elev > HIGH && !approx) {
        side = 0; bloomT = 0.7;
        say(tx("fHigh")); setHint(tx("fOk"));
      } else if (canPoint()) {
        say(tx("f1")); setHint(tx("f2"));
      } else {
        say(tx(cloudy() || lowSun ? "fCloud" : "fHand"));
        setHint(tx("fSide"));
      }
    }
    function findFrame(dt) {
      if (found || !canPoint() || sunNow().elev > HIGH) return;
      const d = wrap(sunNow().az / DEG - facing());      // + = the sun is to the right of the gaze
      const ad = Math.abs(d);
      side = d < 0 ? -1 : 1;
      const err = Math.abs(ad - SIDE);
      bloomT = 0.25 + 0.75 * clamp01(1 - err / 90);
      if (ad < 22 && sunNow().elev > -0.02) {
        // straight at the sun: the one place the phone must not leave you
        onT = 0;
        if (clock - frontSaid > 4) { frontSaid = clock; say(tx("fFront")); setHint(""); SN.haptic("warning"); turnSaid = "front"; }
        return;
      }
      if (err < 15) {
        onT += dt;
        if (onT > 1) return placeFound();
      } else onT = Math.max(0, onT - dt * 2);
      if (clock > tickAt) {
        tickAt = clock + clamp(0.12 + err / 80, 0.14, 1.3);
        buzz(err < 30 ? "light" : "tick");
      }
      if (e > 5 && err >= 15) {
        // sun closer than the cheek → turn away from it; further → turn towards it
        const right = (ad > SIDE) === (d > 0);
        const k = right ? "fRight" : "fLeft";
        if (k !== turnSaid && clock - frontSaid > 3) { turnSaid = k; say(tx(k)); setHint(e > 14 ? tx("fOk") : tx("f2")); }
      }
    }
    function placeFound(x) {
      if (found) return;
      found = true;
      if (x != null && !canPoint()) {
        side = x < innerWidth / 2 ? -1 : 1;
        // the lake's sun moves out of sight to the same side, where the real one is
        P.sunAz = (W._yaw || 0) + side * SIDE * DEG;
      }
      // overhead sun: the lake's dawn still comes from the side, never into the eyes
      if (canPoint() && sunNow().elev > HIGH) P.sunAz = (W._yaw || 0) + SIDE * DEG;
      bloomT = 1;
      SN.haptic("success");
      bowl(392, 1, 0.026);
      setHint("");
      if (sunNow().elev <= HIGH || approx) say(tx(cloudy() || lowSun ? "fOnC" : "fOn"));
      later(3.2, toEnter);
    }

    /* ---------------- the light itself */
    function toEnter() {
      if (phase !== "find") return;
      setPhase("enter");
      ui.round.textContent = tx("r0");
      side = side || 0;
      say(tx("e1")); setHint("");
      if (ctx.soundOn() && AC && AC.playBreath) AC.playBreath({ inhale: false, dur: Math.min(6, plan.enter * 0.45), level: 0.4, warmth: 0.6 });
      later(plan.enter * 0.5, () => { if (phase === "enter") { say(tx("e2")); wakeUntil = clock + 5; } });
    }
    const CALL = [330, 392, 440, 294];
    function toPart(i) {
      setPhase(`p${i}`);
      ui.round.textContent = `${tx(`r${i}`)} · ${i}/4`;
      call(CALL[i - 1]);
      say(tx(`p${i}`));
      setHint(tx("down"));
      if (i === 4) {
        // three breaths the ear can follow with the phone down: 4 in, 7 out
        const gap = clamp((plan.part - 4) / 3, 7, 13), k = Math.min(1, gap / 12);
        for (let n = 0; n < 3; n++) {
          later(5 * k + n * gap, () => breath(true, 4 * k));
          later(5 * k + n * gap + 4.3 * k, () => breath(false, 7 * k));
        }
      }
    }
    function breath(inhale, dur) {
      if (phase !== "p4" && phase !== "ndawn") return;
      if (ctx.soundOn() && AC && AC.playBreath) AC.playBreath({ inhale, dur, level: 0.5, warmth: 0.6 });
      buzz(inhale ? "soft" : "medium");
    }
    /** the phone calls: a bowl, two pulses, and the screen wakes for a glance */
    function call(f) {
      wakeUntil = clock + 13;
      bowl(f, 1.2, 0.04);
      SN.haptic("medium");
      later(0.35, () => SN.haptic("medium"));
    }
    function toExit() {
      setPhase("exit");
      ui.round.textContent = tx("rx");
      call(262);
      say(tx("x1")); setHint(tx("down"));
    }
    function toRate() {
      setPhase("rate");
      record();
      wakeUntil = Infinity;
      call(392); wakeUntil = Infinity;
      say(tx("x2")); setHint(tx("x2h"));
      later(9, () => phase === "rate" && !ui.ctl.children.length && stone(tx("done"), toAfter));
    }
    const rateWord = (v) => tx(`c${clamp(Math.floor(v / 2.2), 0, 4)}`);
    function setRate(v) {
      const was = rate == null ? null : Math.round(rate);
      rate = clamp(v, 0, 10);
      if (was !== Math.round(rate)) { buzz("tick"); say(rateWord(rate)); setHint(""); }
    }
    const minutes = (sec) => Math.max(1, Math.round(sec / 60));
    function record() {
      if (saved1 || lightT < (demo ? 1 : 60)) return;
      saved1 = true;
      journal.push({ ts: Date.now(), min: minutes(lightT), away: Math.round(awayT / 60), sky: cloudy() ? "cloud" : "clear", place: cfg.place, h: hour, steps, rate: null });
      ls.set("dsm_ul_v1", journal.slice(-90));
    }
    function toAfter() {
      if (phase !== "rate") return;
      setPhase("after");
      ui.round.textContent = "";
      if (rate != null && saved1) { journal[journal.length - 1].rate = Math.round(rate); ls.set("dsm_ul_v1", journal.slice(-90)); }
      const from = Date.now() - 7 * 86400000;
      const days = new Set(journal.filter((x) => x.ts > from).map((x) => new Date(x.ts).toDateString())).size;
      say(tx("a1", { m: minutes(lightT) }));
      setHint(awayT > 60 ? tx("aAway", { m: Math.round(awayT / 60) }) : "");
      later(5.5, () => { if (phase === "after") { say(tx("a2")); setHint(days > 1 ? tx("aWeek", { n: days }) : ""); } });
      later(13, () => { if (phase === "after") { say(tx("a3")); setHint(""); } });
      document.documentElement.dataset.riteTap = "";
      ctx.track("ul_done", { min: minutes(lightT), away: Math.round(awayT / 60), rate: rate == null ? -1 : Math.round(rate), steps });
      stone(ctx.doneLabel || tx("done"), () => leave(true), 1.4);
      SN.haptic("success");
    }

    /* ---------------- night: where the sun will rise */
    const pointDawn = () => Boolean(rise && canPoint());
    function toDawn() {
      setPhase("nfind");
      ui.round.textContent = tx("subNight");
      say(tx(pointDawn() ? "nTurn" : "nHand"));
      setHint("");
    }
    function dawnFrame(dt) {
      if (found || !pointDawn()) return;
      const err = Math.abs(wrap(rise.az - facing()));
      if (err < 9) { onT += dt; if (onT > 0.8) dawnFound(rise.az * DEG); } else onT = 0;
      if (clock > tickAt) { tickAt = clock + clamp(0.12 + err / 70, 0.14, 1.6); buzz(err < 25 ? "light" : "tick"); }
    }
    function dawnFound(az) {
      if (found) return;
      found = true;
      riseAz = az;
      SN.haptic("success");
      bowl(330, 1.4, 0.03);
      say(rise ? tx(approx ? "nOnA" : "nOn", { t: hm(rise.at) }) : tx("nOnP"));
      setHint("");
      later(5, () => {
        setPhase("ndawn");
        say(tx("n3"));
        for (let n = 0; n < 3; n++) { later(1 + n * 12, () => breath(true, 4)); later(5.3 + n * 12, () => breath(false, 7)); }
        later(38, () => {
          setPhase("nafter");
          say(tx("n4"));
          document.documentElement.dataset.riteTap = "";
          stone(ctx.doneLabel || tx("done"), () => leave(false), 0.6);
        });
      });
    }

    /* ---------------- the phone in a pocket hears your steps */
    let grav = null, stepAt = 0, hot = false;
    function feed(x, y, z) {
      if (x == null) return;
      const m = Math.hypot(x, y, z);
      grav = grav == null ? m : grav * 0.92 + m * 0.08;
      const a = m - grav;
      if (phase !== "p3" || !alive) return;
      if (!hot && a > 1.5 && clock - stepAt > 0.32) {
        hot = true; stepAt = clock; steps++;
        if (TT) TT.tap("water", { size: 0.35 + Math.random() * 0.3, level: 0.7 });
        W.ripple((steps % 2 ? 1 : -1) * 0.35, 2.6, 0.5);
      } else if (a < 0.4) hot = false;
    }
    const onMotion = (ev) => { const a = ev.accelerationIncludingGravity; if (a) feed(a.x, a.y, a.z); };
    let tgMotion = null;
    function listenSteps() {
      try {
        const tg = window.Telegram && window.Telegram.WebApp;
        if (tg && tg.initData && tg.Accelerometer && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0")) {
          tg.Accelerometer.start({ refresh_rate: 40 }, () => {});
          tgMotion = () => feed(tg.Accelerometer.x, tg.Accelerometer.y, tg.Accelerometer.z);
          tg.onEvent("accelerometerChanged", tgMotion);
          return;
        }
        const DME = window.DeviceMotionEvent;
        if (DME && typeof DME.requestPermission === "function") DME.requestPermission().catch(() => {});
        window.addEventListener("devicemotion", onMotion);
      } catch (_) {}
    }

    /* ---------------- touch: which side is brighter; a tap wakes the sleeping screen; a finger lifts the light */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".ut-top, .ut-foot, .stone, button, a, input, .whm-verses:not(.ut-gone)");
    let drag = null;
    // the lifted light stands under the finger: from the waterline 7 m away up to a hand above the horizon
    const rateSpan = () => { const hy = W.horizonY(); const a = W.waterToScreen(0, 0, 7), b = hy - innerHeight * 0.07; return [a ? a[1] : hy + innerHeight * 0.3, b]; };
    const yToRate = (y) => { const [lo, hi] = rateSpan(); return ((lo - y) / (lo - hi)) * 10; };
    const onDown = (ev) => {
      if (!alive) return;
      if (asleep) { ev.stopPropagation(); ev.preventDefault(); wake(9); return; }
      if (skip(ev)) return;
      wakeUntil = Math.max(wakeUntil, clock + 9);
      const wp = W.screenToWater(ev.clientX, Math.max(ev.clientY, W.horizonY() + 20));
      if (wp) W.ripple(wp[0], wp[1], 0.6);
      if (phase === "find" && e > 0.8) { if (TT) TT.tap("water", { size: 0.5 }); placeFound(ev.clientX); }
      else if (phase === "nfind" && e > 0.8 && !pointDawn()) dawnFound((W._yaw || 0) + Math.atan2(ev.clientX - innerWidth / 2, P.focal * innerHeight));
      else if (phase === "rate") { drag = ev.pointerId; setRate(yToRate(ev.clientY)); }
    };
    const onMove = (ev) => { if (drag === ev.pointerId && phase === "rate") setRate(yToRate(ev.clientY)); };
    const onUp = (ev) => { if (drag !== ev.pointerId) return; drag = null; if (phase === "rate" && !ui.ctl.children.length) stone(tx("done"), toAfter); };
    const onKey = (ev) => {
      if (!alive || ev.repeat) return;
      if (asleep) { wake(9); return; }
      const go = ev.code === "Space" || ev.code === "Enter";
      if (phase === "find" && (ev.code === "ArrowLeft" || ev.code === "ArrowRight" || go)) { ev.preventDefault(); placeFound(ev.code === "ArrowLeft" ? 0 : innerWidth); }
      else if (phase === "nfind" && go && !pointDawn()) { ev.preventDefault(); dawnFound(W._yaw || 0); }
      else if (phase === "rate" && (ev.code === "ArrowUp" || ev.code === "ArrowDown")) {
        ev.preventDefault();
        setRate((rate == null ? 5 : rate) + (ev.code === "ArrowUp" ? 1 : -1));
        if (!ui.ctl.children.length) stone(tx("done"), toAfter);
      }
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    window.addEventListener("keydown", onKey);
    const onResize = () => { fit(); placeLine(); };
    window.addEventListener("resize", onResize);

    /* ---------------- the screen sleeps while the phone is down */
    const working = () => /^p[1-4]$/.test(phase) || phase === "exit";
    function wake(sec) { wakeUntil = Math.max(wakeUntil, clock + sec); setSleep(false); }
    function setSleep(on) {
      if (asleep === on) return;
      asleep = on;
      sleep.classList.toggle("waking", !on);
      sleep.classList.toggle("on", on);
    }
    function sleepFrame(dt) {
      // held to be read: the back camera looks 15–75° below the horizon; anything else = hanging, pocket, lying flat
      const inHand = !SN.hasMotion || (SN.elev < -0.26 && SN.elev > -1.3);
      if (SN.hasMotion && inHand && !reading) wakeUntil = Math.max(wakeUntil, clock + 7); // lifted for a look
      reading = inHand;
      setSleep(working() && clock > wakeUntil);
      if (asleep) awayT += dt;
    }

    // the real light keeps falling while the phone is locked: that time counts too (up to the end of the parts)
    let hiddenAt = 0;
    const onVis = () => {
      if (document.hidden) { hiddenAt = Date.now(); return; }
      if (!hiddenAt || !plan) return;
      let gap = (Date.now() - hiddenAt) / 1000;
      hiddenAt = 0;
      if (!working() && phase !== "enter") return;
      const order = ["enter", "p1", "p2", "p3", "p4", "exit"];
      let i = order.indexOf(phase);
      const lenOf = (p) => (p === "enter" ? plan.enter : p === "exit" ? plan.exit : plan.part);
      const start = i;
      while (gap > 0 && i < order.length) {
        const left = lenOf(order[i]) - e, use = Math.min(left, gap);
        e += use; gap -= use; lightT += use; awayT += use; ctx.addTime(use);
        if (e < lenOf(order[i]) - 0.01) break;
        i++; e = 0;
      }
      if (i === start) return;
      if (i >= order.length) return toRate();
      const keep = e;
      if (order[i] === "exit") toExit(); else toPart(i);
      e = keep;
    };
    document.addEventListener("visibilitychange", onVis);

    /* ---------------- drawing: the light arrives from the side, breaks on the water and lights up the morning haze */
    const rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
    const GL = Array.from({ length: 130 }, (_, i) => ({ z: 2.2 + Math.pow(rnd(i), 2) * 26, u: rnd(i + 200) * 2 - 1, ph: rnd(i + 400) * 6.28, sp: 1.3 + rnd(i + 600) * 2.6, s: 0.6 + rnd(i + 800) }));
    const HZ = Array.from({ length: 34 }, (_, i) => ({ x: rnd(i + 31), y: rnd(i + 77), r: 0.6 + rnd(i + 5) * 1.5, v: 0.004 + rnd(i + 9) * 0.01, ph: rnd(i + 3) * 6.28 }));
    // a round glint drawn once, then only stamped
    const dot = document.createElement("canvas");
    dot.width = dot.height = 32;
    { const d = dot.getContext("2d"), r = d.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "rgba(255,252,240,1)"); r.addColorStop(0.25, "rgba(255,238,204,.75)"); r.addColorStop(1, "rgba(255,214,150,0)"); d.fillStyle = r; d.fillRect(0, 0, 32, 32); }
    function horizonGlow(x, hy, w, h, a) {
      if (a < 0.01) return;
      g.save();
      g.globalCompositeOperation = "screen";
      const R = Math.max(w * 0.95, h * 0.55);
      for (const [dir, amt, sq] of [[-1, 1, 0.5], [1, 0.55, 0.8]]) {   // the sky, then its reflection
        g.save();
        g.beginPath(); g.rect(0, dir < 0 ? 0 : hy, w, dir < 0 ? hy : h - hy); g.clip();
        g.translate(x, hy); g.scale(1, sq);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
        gr.addColorStop(0, `rgba(255,168,92,${clamp01(0.72 * a * amt).toFixed(3)})`);
        gr.addColorStop(0.3, `rgba(244,118,78,${clamp01(0.36 * a * amt).toFixed(3)})`);
        gr.addColorStop(0.65, `rgba(176,78,104,${clamp01(0.14 * a * amt).toFixed(3)})`);
        gr.addColorStop(1, "rgba(120,60,110,0)");
        g.fillStyle = gr;
        g.fillRect(-w * 2, -h * 2, w * 4, h * 4);
        g.restore();
      }
      g.restore();
    }
    function draw() {
      const w = innerWidth, h = innerHeight;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const soft = cloudy() ? 0.55 : 1;               // clouds scatter the light: wide and quiet, few glints
      const k = bloom * soft;
      if (asleep) return;
      const hy = W.horizonY();
      if (night) {
        // the first glow at the place where the sun will come up
        if (dawnK > 0.01 && riseAz != null) {
          const q = W.worldToScreen(Math.sin(riseAz) * 200, 0, Math.cos(riseAz) * 200);
          if (q) horizonGlow(q[0], hy, w, h, 0.95 * dawnK);
        }
        return;
      }
      if (k < 0.01) return;
      // around sunrise the horizon itself burns, brightest on the sun's side
      if (sunElev != null) horizonGlow(w / 2 + side * w * 0.5, hy, w, h, k * 0.75 * Math.exp(-Math.pow((sunElev - 0.01) / 0.1, 2)));
      const warm = clamp01(1 - (sunElev == null ? 0.3 : sunElev) / 0.55);
      const col = (a) => `rgba(255,${Math.round(lerp(240, 196, warm))},${Math.round(lerp(214, 128, warm))},${clamp01(a).toFixed(3)})`;
      const sx = side ? w / 2 + side * (w / 2 + w * 0.1) : w / 2, sy = side ? hy - h * 0.13 : -h * 0.12;
      g.globalCompositeOperation = "screen";
      const R = Math.max(w * 1.05, h * 0.62);
      let gr = g.createRadialGradient(sx, sy, 0, sx, sy, R);
      gr.addColorStop(0, col(0.62 * k)); gr.addColorStop(0.22, col(0.28 * k)); gr.addColorStop(0.55, col(0.08 * k)); gr.addColorStop(1, col(0));
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      // the same light lying on the water
      g.save();
      g.beginPath(); g.rect(0, hy, w, h - hy); g.clip();
      g.translate(sx, hy); g.scale(1, 0.5);
      gr = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.95);
      gr.addColorStop(0, col(0.34 * k)); gr.addColorStop(0.4, col(0.1 * k)); gr.addColorStop(1, col(0));
      g.fillStyle = gr;
      g.fillRect(-w * 2, 0, w * 4, h * 2);
      g.restore();
      // glints: each is a wave tilted for an instant towards the eye, denser near the light
      const hot2 = cloudy() ? 0.25 : 1;
      for (const p of GL) {
        const tw = Math.sin(clock * p.sp + p.ph) * Math.sin(clock * p.sp * 0.37 + p.ph * 2.1);
        if (tw < 0.35) continue;
        const half = (p.z / P.focal) * (w / h) * 0.55;
        const cx = p.u * half + side * half * 0.35;
        const s = W.waterToScreen(cx, 0, p.z);
        if (!s || s[1] < hy + 1) continue;
        const near = side ? clamp01(0.5 + side * (s[0] - w / 2) / w) : 0.6;
        const a = (tw - 0.35) * 2.2 * k * hot2 * (0.12 + 0.88 * near * near);
        const sz = clamp((24 * p.s) / Math.sqrt(p.z), 3, 16);
        g.globalAlpha = clamp01(a);
        g.drawImage(dot, s[0] - sz, s[1] - sz * 0.36, sz * 2, sz * 0.72);
      }
      // haze: specks of moisture crossing the beam
      if (!reduce) for (const p of HZ) {
        const x = ((p.x + clock * p.v * 0.6) % 1) * w, y = hy - h * 0.3 + p.y * h * 0.42 + Math.sin(clock * 0.3 + p.ph) * 9;
        const near = side ? clamp01(0.5 + side * (x - w / 2) / w) : 0.5;
        g.globalAlpha = clamp01(k * 0.5 * near * (0.5 + 0.5 * Math.sin(clock * 0.8 + p.ph)));
        g.drawImage(dot, x - p.r * 2, y - p.r * 2, p.r * 4, p.r * 4);
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
    }

    /* ---------------- the world: from dusk to your own sky */
    let ambAt = 0;
    function worldFrame(dt) {
      const realE = sunNow().elev;
      if (night) {
        // tomorrow's dawn shows for as long as you face it, then the real night returns
        const want = phase === "ndawn" || (phase === "nfind" && found) ? 1 : 0;
        dawnK += (want - dawnK) * (1 - Math.exp(-dt * 0.22));
        if (riseAz != null) {
          P.sunAz = riseAz;
          P.sunOverride = dawnK > 0.004 ? lerp(Math.max(realE, -0.24), -0.105, dawnK) : null;
        }
        return;
      }
      const start = Math.min(DAWN, realE - 0.06);
      const u = clamp01(lightT / Math.max(1, plan.total));
      const goal = phase === "after" || phase === "rate" ? realE : lerp(start, realE, Math.pow(u, 1.15));
      if (sunElev == null) sunElev = realE;
      // the lake sinks into dusk first, within a few seconds, then the light is earned minute by minute
      sunElev += (goal - sunElev) * (1 - Math.exp(-dt * (phase === "find" ? 0.9 : 0.6)));
      P.sunOverride = sunElev;
      const calm = clamp01(lightT / 40);
      W.set("chop", lerp(Math.min(base.chop, 0.35), clamp(base.chop, 0.4, 0.9), u));
      W.set("mist", lerp(Math.max(base.mist, 0.5), base.mist, Math.pow(u, 0.6)));
      if (clock > ambAt) { ambAt = clock + 4; AMB.duck(lerp(0.6, 0.12, u)); AMB.setWeather({ day: W.daylight() }); }
      if (phase === "enter" || working()) bloomT = 0.75 + 0.35 * u * calm;
      if (phase === "after") bloomT = 0.6;
    }
    function rateFrame(dt) {
      // the light follows the finger: at the bottom it is still under the water, at the top it stands over the lake
      const v = rate == null ? 1.5 + Math.sin(clock * 1.1) * 0.6 : rate;
      rateY += (v - rateY) * (1 - Math.exp(-dt * 7));
      const k = phase === "rate" ? 1 : Math.max(0, 1 - e / 2.5);
      const [lo, hi] = rateSpan(), a = W.waterToScreen(0, 0, 7), b = W.waterToScreen(0, 1, 7);
      const y = a && b ? (a[1] - lerp(lo, hi, rateY / 10)) / Math.max(1, a[1] - b[1]) : rateY * 0.17;
      W.snap("orb", [0, y, 7, 0.2 + rateY * 0.012]);
      W.snap("orbCol", [1, 0.82, 0.55, k * (0.55 + rateY * 0.06)]);
      P.orbGlint = 1.1 * k;
    }
    const skyNow = () => { document.documentElement.dataset.sky = W.daylight() > 0.5 ? "day" : "night"; };

    /* ---------------- per frame */
    let wall = null;
    const frame = (dt0) => {
      if (!alive) return;
      // the world's own step is capped at 0.1 s; minutes of light are counted by the wall clock
      const t1 = performance.now();
      const real = wall == null ? dt0 : clamp((t1 - wall) / 1000, 0, 1.5);
      wall = t1;
      const dt = Math.min(0.1, dt0);
      if (phase === "setup") { clock += dt; if (!starting) { styleVerses(dt); return; } if (plan) { worldFrame(dt); skyNow(); } return; }
      clock += real; e += real;
      if (phase !== "after" && phase !== "nafter") ctx.addTime(real);
      if (phase === "enter" || working()) lightT += real;
      bloom += (bloomT - bloom) * (1 - Math.exp(-dt * 1.1));
      worldFrame(dt);
      sleepFrame(real);
      skyNow();
      draw();
      if (phase === "find") findFrame(dt);
      else if (phase === "nfind") dawnFrame(dt);
      else if (phase === "enter") { if (e >= plan.enter) toPart(1); }
      else if (working() && phase !== "exit") { if (e >= plan.part) { const i = Number(phase[1]); if (i < 4) toPart(i + 1); else toExit(); } }
      else if (phase === "exit") { if (e >= plan.exit) toRate(); }
      if (phase === "rate" || (phase === "after" && e < 3)) rateFrame(dt);
    };
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      record();
      timers.forEach(clearTimeout);
      clearTimeout(hintT);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("devicemotion", onMotion);
      document.removeEventListener("visibilitychange", onVis);
      if (tgMotion) { try { const tg = window.Telegram.WebApp; tg.offEvent("accelerometerChanged", tgMotion); tg.Accelerometer.stop(); } catch (_) {} }
      document.documentElement.dataset.riteTap = "";
      [line, sleep, cv].forEach((el) => el.remove());
      P.sunOverride = null;
      P.sunAz = null;
      P.orbGlint = 0;
      W.snap("orbCol", [1, 0.86, 0.66, 0]);
      if (base) W.set("chop", base.chop);
      W._sun = W.sunDirection();
      skyNow();
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }
    renderSetup();
    // test hooks: a recording can start, jump to a phase and read the state
    const api = {
      destroy: cleanup,
      _begin: begin,
      _feed: feed,
      _debug: () => ({ phase, e, side, found, asleep, lightT, awayT, steps, rate, night, approx, sunElev, rise: rise && { at: rise.at.toISOString(), az: rise.az }, cfg, canPoint: canPoint(), plan }),
    };
    window.__ut = api;
    return api;
  });
})();
