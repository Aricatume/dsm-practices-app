/* Rite: deconcentration of attention (catalog: dekoncentraciya-vnimaniya) — «Дождь без середины» / "Rain without a middle".
 * A single drop catches the attention, and the next one catches it again. When it rains evenly over the whole lake
 * there is nothing left to chase: rain is a thing with no middle and no edges, seen, heard and felt at once.
 *   in     — single drops here and there: watch the attention jump; three exhales; the rain thickens
 *   plane  — the eyes look down at the water, it fills the whole screen; rain everywhere at once
 *   volume — the eyes rise: drops near and far, then the room itself, above, below, behind
 *   senses — the whole sound at once, the whole skin at once, all three evenly
 *   out    — the last drop: a point; finger down = a point, finger up = the whole field; a point again
 * What the device knows and what it does not: nobody can sense where the attention is. The person says "it gathered"
 * by a touch in the middle: the rain gathers into a point and opens again. But evenness can be tried honestly: four
 * times, once on each side, the rain slowly pauses there. An attention that is really everywhere finds the silence
 * without moving the eyes; the touch on that side answers. A hand that jerks brings a gust, a calm one lets the
 * rain fall straight. The rain itself (rings, splashes) is drawn by the water shader: uShower in js/scene.js. */
(function () {
  "use strict";
  const ID = "dekoncentraciya-vnimaniya";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const TAU = Math.PI * 2;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const DOWN = 0.64, LEVEL = 0.07;       // where the eyes look: at the water / into the depth, rad
  const WHOLE = 1.7, POINT = 0.035;      // the radius of the rain on the screen, in heights
  const SIDES = { L: [-1, 0], R: [1, 0], U: [0, 1], D: [0, -1] };
  const GAP_IN = 2.2, GAP_HOLD = 6, GAP_OUT = 2, GRACE = 1.4; // the pause comes slowly: nothing jumps at the eye

  const TX = window.DSMRiteText_rain || {};

  const STYLE = `
.rite-dk .dk-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-dk .dk-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-dk .dk-foot { position: relative; z-index: 4; }
.dk-say { position: fixed; left: 0; right: 0; top: 44%; z-index: 3; pointer-events: none; text-align: center; padding: 0 24px; transform: translateY(-50%); }
.dk-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: 0 1px 12px rgba(0,0,0,.4), var(--shadow-text); font-size: clamp(20px, 5.6vw, 30px); line-height: 1.34; text-wrap: balance; max-width: 20em; margin: 0 auto; }
.dk-hint { position: fixed; left: 0; right: 0; bottom: 15vh; z-index: 3; pointer-events: none; text-align: center; text-wrap: balance;
  padding: 0 28px; font-family: var(--serif); font-style: italic; font-size: clamp(15px, 4.2vw, 19px); color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.4), var(--shadow-text); transition: opacity 1s; }
.dk-cv { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 1; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n && window.DSMi18n.riteText ? window.DSMi18n.riteText(ID, TX, lang) : Object.assign({}, TX.en, TX[lang]);
    const tx = (k, vars) => String(T[k] != null ? T[k] : (TX.en && TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));

    if (!document.getElementById("dk-style")) {
      const st = document.createElement("style");
      st.id = "dk-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_dk_v1", []);
    const last = history[history.length - 1];
    const cfg = Object.assign({ depth: "full" }, ls.get("dsm_dk_cfg", {}));
    const CYCLE = { depth: ["full", "flat"] };
    if (!CYCLE.depth.includes(cfg.depth)) cfg.depth = "full";
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_dk_demo", 0)) || 0; // recording aid: seconds for the whole session
    const hasTouch = (navigator.maxTouchPoints || 0) > 0;

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, segI = -1, seg = null, base = null;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    let amount = 0, over = 0, pitch = 0.12, focal = 1.45, camH = 1.5; // the rain and the eye now
    let radius = WHOLE, held = false, everHeld = false, gather = -9;  // the rain gathered into a point
    let gust = 0, gustX = 0, dropAt = 0, tickAt = 0, buzzAt = 0;
    let gaps = [], gap = null, marks = [], returns = 0, lastBack = -9, evenFrom = 0, longest = 0;

    scr.classList.add("rite", "rite-dk");
    scr.insertAdjacentHTML("beforeend", `
      <div class="dk-top layer">
        <div class="dk-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer dk-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".dk-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const line = mk("dk-say", `<div class="s-a"></div>`);
    const hint = mk("dk-hint");
    const cv = document.createElement("canvas");
    cv.className = "dk-cv";
    document.body.appendChild(cv);
    const g = cv.getContext("2d");
    let dpr = 1, vw = 0, vh = 0;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      vw = innerWidth; vh = innerHeight;
      cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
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
      const lastLine = last ? tx("last", { when: whenText(last.ts), n: last.n || 0, m: last.m || 0 }) : "";
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx("sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${v("", p("v1"))}
        ${v("", p("v2"))}
        ${v("", p(hasTouch ? "v3" : "v3d"))}
        ${v("", p(hasTouch ? "v4" : "v4d"))}
        ${v("", p(hasTouch ? "v5" : "v5d"))}
        ${v("wv-safe", p("safe"))}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${esc(tx("depthLead"))} ${optWord("depth")}</p>`)}
        ${lastLine ? v("", `<p class="wv-quiet">${esc(lastLine)}</p>`) : ""}
        ${v("wv-noise", `${p("noise")}<div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        ls.set("dsm_dk_cfg", cfg);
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
      ui.verses.classList.add("dk-gone");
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
      const go = ctx.stoneEl({ seed: 3141, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- the way in seconds (catalog: in 60 · plane 180 · volume 180 · other channels 120 · out 60).
     * say: [share of the segment, line]; the words leave, the middle stays empty */
    function makePlan() {
      const flat = cfg.depth === "flat";
      const S = [
        { k: "enter", s: 60, say: [[0.02, "in1"], [0.2, "in2"], [0.46, "in3"], [0.76, "in4"]] },
        { k: "plane", s: flat ? 120 : 180, say: [[0.01, "a1"], [0.07, "a2"], [0.13, "a3"], [0.42, "a4"], [0.72, "a5"]] },
      ];
      if (!flat) S.push(
        { k: "volume", s: 180, say: [[0.02, "b1"], [0.2, "b2"], [0.38, "b3"], [0.56, "b4"], [0.76, "b5"]] },
        { k: "senses", s: 120, say: [[0.02, "c1"], [0.26, "c2"], [0.48, "c3"], [0.74, "c4"]] });
      S.push({ k: "exit", s: 60, say: [[0.02, "x1"], [0.18, "x2"], [0.36, hasTouch ? "x3" : "x3d"], [0.78, "x4"]] });
      const sum = S.reduce((a, x) => a + x.s, 0), total = demo || ctx.stepSec || sum;
      S.forEach((x) => { x.s *= total / sum; });
      // the four pauses in the rain, one on each side, in a new order every time
      const P = S[1], room = P.s * 0.76, each = GAP_IN + GAP_HOLD + GAP_OUT + 7;
      const order = Object.keys(SIDES).map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      const n = Math.min(4, Math.floor(room / each));
      gaps = order.slice(0, n).map((side, i) => ({ side, at: P.s * 0.2 + (room / n) * (i + 0.1 + 0.5 * Math.random() * (1 - each / (room / n))), noticed: false }));
      return S;
    }

    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (SN.enable) SN.enable(); // inside the tap: iPhone asks for the motion sensor only from a gesture
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      document.documentElement.dataset.riteTap = "1";
      AMB.duck(0.35);
      const P = W.params;
      base = { flies: P.floraFlies, orb: P.orbT.slice() };
      P.floraFlies = 0; P.floraLilies = 0; // nothing else twinkles, nothing on the water to hold on to
      W.set("rain", 0); W.set("snow", 0);
      pitch = P.pitch; focal = P.focal; camH = P.camH;
      if (AC && AC.unlock) try { AC.unlock(); } catch (_) {}
      ctx.track("dk_start", { depth: cfg.depth, program: inProgram ? 1 : 0 });
      later(1.2, () => { phase = "work"; nextSeg(); });
    }
    function nextSeg() {
      segI++;
      seg = plan[segI];
      e = 0;
      closeGap();
      if (!seg) { toAfter(); return; }
      seg.said = 0;
      ui.round.textContent = tx({ enter: "s0", plane: "s1", volume: "s2", senses: "s3", exit: "s4" }[seg.k]);
      if (seg.k === "enter") {
        if (ctx.soundOn() && AC && AC.playBreath) {
          const s = seg.s;
          [0.48, 0.58, 0.68].forEach((u) => later(s * u, () => AC.playBreath({ inhale: false, dur: clamp(s * 0.08, 1.4, 4), level: 0.34, warmth: 0.7 })));
        }
      } else {
        SN.haptic(seg.k === "exit" ? "medium" : "light");
        if (seg.k === "plane") { rainStart(); evenFrom = clock; later(seg.s * 0.19, () => phase === "work" && seg.k === "plane" && setHint(tx(hasTouch ? "mark" : "markd"), 7)); }
        if (seg.k === "exit") { note(); evenFrom = 0; }
      }
    }
    const note = () => { if (evenFrom) longest = Math.max(longest, clock - evenFrom); };

    /* ---------------- the attention: gathered (the middle) or found a pause at a side */
    function back() {
      if (phase !== "work" || !seg || seg.k === "enter" || seg.k === "exit" || clock - lastBack < 1.4) return;
      lastBack = gather = clock;
      note(); evenFrom = clock + 3;
      returns++;
      if (ctx.addReturn) ctx.addReturn();
      plip(0, 0.7);
      SN.haptic("soft");
      if (returns === 1) setHint(tx("back"), 3.5);
    }
    function closeGap() { if (gap) { if (!marks.includes(gap)) marks.push(gap); gap = null; } }
    /** side: L R U D, or null for the middle */
    function answer(side) {
      if (side && gap && !gap.noticed && gap.side === side && gap.t > GAP_IN * 0.35) {
        gap.noticed = true; // the rain comes back there
        gap.from = gapK(gap); gap.back = clock;
        const d = SIDES[side];
        ring(d[0] * 0.33 * Math.min(1, vw / vh * 1.1), d[1] * 0.3, 1);
        plip(d[0] * 0.8, 1);
        SN.haptic("light");
        return;
      }
      back();
    }
    function gapK(q) {
      if (q.noticed) return q.from * (1 - ease((clock - q.back) / 1.2));
      return q.t < GAP_IN ? ease(q.t / GAP_IN) : 1 - ease((q.t - GAP_IN - GAP_HOLD) / GAP_OUT);
    }
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".dk-top, .dk-foot, .stone, button, a, input, .whm-verses:not(.dk-gone)");
    function sideOf(x, y) {
      const dx = (x / vw - 0.5) * 2, dy = (0.5 - y / vh) * 2;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 0.34) return null;
      return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "L" : "R") : dy > 0 ? "U" : "D";
    }
    const onDown = (ev) => {
      if (phase !== "work" || skip(ev)) return;
      if (seg && seg.k === "exit") { hold(true); return; }
      answer(sideOf(ev.clientX, ev.clientY));
    };
    const onUp = () => hold(false);
    function hold(on) {
      if (on === held) return;
      held = on;
      if (on) { everHeld = true; plip(0, 0.8); }
      if (phase === "work") SN.haptic(on ? "medium" : "soft");
    }
    const KEYS = { ArrowLeft: "L", ArrowRight: "R", ArrowUp: "U", ArrowDown: "D" };
    const onKey = (ev) => {
      if (phase !== "work" || !seg) return;
      const side = KEYS[ev.code];
      if (!side && ev.code !== "Space" && ev.code !== "Enter") return;
      ev.preventDefault();
      if (ev.repeat) return;
      if (seg.k === "exit") { if (!side) hold(true); } else answer(side || null);
    };
    const onKeyUp = (ev) => { if (ev.code === "Space" || ev.code === "Enter") hold(false); };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("resize", fit);

    /* ---------------- sound: rain has no source. Two unlike noises, left and right, and drops from every side */
    function audio() {
      if (!ctx.soundOn() || !AC || !AC.getContext) return null;
      const c = AC.getContext();
      return c && c.state === "running" ? c : null;
    }
    let snd = null, noise = null;
    function noiseBuf(c) {
      if (noise && noise.sampleRate === c.sampleRate) return noise;
      const n = c.sampleRate * 5;
      noise = c.createBuffer(2, n, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { // pink, each ear its own: the ears find no place it comes from
        const d = noise.getChannelData(ch);
        let a = 0, b = 0, p = 0;
        for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; a = 0.99765 * a + w * 0.099; b = 0.963 * b + w * 0.2965; p = 0.57 * p + w * 1.0526; d[i] = (a + b + p + w * 0.18) * 0.17; }
        for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); }
      }
      return noise;
    }
    function rainStart() {
      const c = audio();
      if (!c || snd) return;
      try {
        const src = c.createBufferSource(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), out = c.createGain();
        src.buffer = noiseBuf(c); src.loop = true; src.loopEnd = src.buffer.duration - 4000 / c.sampleRate;
        hp.type = "highpass"; hp.frequency.value = 260;
        lp.type = "lowpass"; lp.frequency.value = 2600; lp.Q.value = 0.3; // warm rain on water, no hiss
        out.gain.value = 0.0001;
        src.connect(hp); hp.connect(lp); lp.connect(out); out.connect(c.destination);
        src.start();
        snd = { c, src, lp, out };
      } catch (_) { snd = null; }
    }
    function rainLevel() {
      if (!snd) return;
      const whole = clamp01(radius / 0.8), full = seg && seg.k === "senses" ? 1 : seg && seg.k === "volume" ? 0.72 : 0.5;
      const t = snd.c.currentTime;
      snd.out.gain.setTargetAtTime(0.0001 + 0.17 * amount * full * (0.08 + 0.92 * whole) * (1 + gust * 0.4), t, 0.25);
      snd.lp.frequency.setTargetAtTime(lerp(700, seg && seg.k === "senses" ? 3600 : 2600, whole), t, 0.3);
    }
    function rainStop(quick) {
      if (!snd) return;
      const { c, src, out } = snd;
      snd = null;
      try {
        out.gain.cancelScheduledValues(c.currentTime);
        out.gain.setTargetAtTime(0.0001, c.currentTime, quick ? 0.12 : 0.9);
        src.stop(c.currentTime + (quick ? 0.8 : 5));
      } catch (_) {}
    }
    /** a drop on water: a bubble closes and its tone runs up. from: -1..1, or [x, y, z] around the head */
    function plip(from, level) {
      const c = audio();
      if (!c) return;
      try {
        const t = c.currentTime + 0.01, o = c.createOscillator(), og = c.createGain(), f = 620 + Math.random() * 900, d = 0.07 + Math.random() * 0.06;
        o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.7, t + d);
        og.gain.setValueAtTime(0.0001, t);
        og.gain.exponentialRampToValueAtTime(0.055 * level, t + 0.006);
        og.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.05);
        o.connect(og);
        let out = og;
        if (Array.isArray(from) && c.createPanner) {
          const p = c.createPanner();
          p.panningModel = "HRTF"; p.rolloffFactor = 0;
          if (p.positionX) { p.positionX.value = from[0]; p.positionY.value = from[1]; p.positionZ.value = from[2]; } else p.setPosition(from[0], from[1], from[2]);
          og.connect(p); out = p;
        } else if (c.createStereoPanner) {
          const p = c.createStereoPanner();
          p.pan.value = clamp(Array.isArray(from) ? from[0] : from, -1, 1);
          og.connect(p); out = p;
        }
        out.connect(c.destination);
        o.start(t); o.stop(t + d + 0.1);
        o.onended = () => { try { out.disconnect(); } catch (_) {} };
      } catch (_) {}
    }

    /* ---------------- the drops in the air, in real depth: a near one is wide and pale, a far one a hair */
    const N = Math.round(280 * clamp(innerWidth / innerHeight / 0.56, 1, 2)), FALL = 6.5;
    const air = Array.from({ length: N }, () => ({ y: -1 }));
    const lands = [];
    /** where on the screen (heights from the middle, y up) does it rain, 0..1 */
    function rains(ux, uy) {
      let k = 1 - clamp01((Math.hypot(ux, uy) - radius) / 0.12);
      if (gap) { const d = SIDES[gap.side]; k *= 1 - gapK(gap) * clamp01((ux * d[0] + uy * d[1] - gapEdge(gap.side) + 0.05) / 0.14); }
      return k;
    }
    const gapEdge = (side) => (side === "L" || side === "R" ? 0.17 * vw / vh : 0.17);
    function seedDrop(q, top) {
      // evenly over the screen at every depth, so that no part of it is denser than another
      q.z = lerp(0.7, 11, Math.pow(Math.random(), 1.5));
      const wide = (q.z / focal) * (vw / vh) * 0.62;
      q.x = (Math.random() * 2 - 1) * wide;
      q.y = top ? camH + (q.z / focal) * 0.6 + Math.random() * 1.2 : Math.random() * (camH + (q.z / focal) * 0.6);
      q.v = FALL * (0.8 + Math.random() * 0.4);
      q.a = Math.random();
    }
    function drawAir(dt) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, vw, vh);
      if (amount < 0.02 && !lands.length) return;
      const day = W.daylight ? W.daylight() : 1, c = day > 0.4 ? [236, 242, 248] : [176, 190, 214];
      const live = Math.round(N * clamp01(amount * 1.1)), slant = gustX * gust * 2.2;
      g.lineCap = "round";
      for (let i = 0; i < N; i++) {
        const q = air[i];
        if (q.y <= 0) { if (i < live) seedDrop(q, q.seen); q.seen = true; continue; }
        q.y -= q.v * dt; q.x += slant * dt;
        const a = W.waterToScreen(q.x, Math.max(0, q.y), q.z), b = W.waterToScreen(q.x - slant * 0.022, q.y + q.v * 0.02, q.z);
        if (!a || !b) { q.y = -1; continue; }
        const k = rains((a[0] - vw / 2) / vh, (vh / 2 - a[1]) / vh);
        if (q.y <= 0) { if (k > 0.5 && q.z < 7) lands.push({ x: a[0], y: a[1], z: q.z, t: 0 }); continue; }
        if (k < 0.02) continue;
        const near = clamp01(1.6 / q.z);
        g.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${(k * lerp(0.26, 0.44, q.a) * lerp(0.75, 0.5, near) * lerp(0.6, 1, day)).toFixed(3)})`;
        g.lineWidth = lerp(0.55, 2.2, near * near);
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      }
      // where a drop lands the water jumps up: a bead over a bright dent
      for (let i = lands.length - 1; i >= 0; i--) {
        const s = lands[i];
        s.t += dt / 0.22;
        if (s.t >= 1) { lands.splice(i, 1); continue; }
        const r = (0.02 * vh * focal) / s.z, h = Math.sin(Math.PI * s.t) * r * 0.9, al = (1 - s.t) * 0.6 * lerp(0.55, 1, day), w = Math.max(0.35, r * 0.07);
        g.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(al * 0.7).toFixed(3)})`;
        g.beginPath(); g.ellipse(s.x, s.y, r * (0.16 + 0.3 * s.t), r * (0.05 + 0.1 * s.t), 0, 0, TAU); g.fill();
        g.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${al.toFixed(3)})`;
        g.beginPath(); g.arc(s.x, s.y - h * 1.3, w, 0, TAU); g.fill();
      }
    }
    /** one real ring on the water; ux, uy in heights from the middle */
    function ring(ux, uy, amp) {
      const wp = W.screenToWater(vw / 2 + ux * vh, clamp(vh / 2 - uy * vh, W.horizonY() + 30, vh));
      if (wp) W.ripple(wp[0], wp[1], amp);
      return wp;
    }

    /* ---------------- the ending */
    function toAfter() {
      phase = "after"; e = 0; seg = null; held = false;
      rainStop();
      setHint("");
      ui.round.textContent = "";
      const n = marks.filter((q) => q.noticed).length, m = marks.length, miss = marks.filter((q) => !q.noticed);
      const lines = [];
      if (m) {
        lines.push(tx("sum", { n, m }));
        if (n) lines.push(tx("rings"));
        if (miss.length) lines.push(tx("miss", { side: miss.map((q) => tx(`side_${q.side}`)).join(", ") }));
      }
      lines.push(returns ? tx("ret", { n: returns }) : tx("none"));
      lines.push(tx("short"), tx("sharp"));
      say("");
      lines.forEach((l, i) => later(1 + i * 6.5, () => say(l)));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), n, m, sides: marks.map((q) => q.side + (q.noticed ? 1 : 0)).join(""), ret: returns, longest: Math.round(longest), depth: cfg.depth, program: inProgram ? 1 : 0 });
      ls.set("dsm_dk_v1", history.slice(-60));
      ctx.track("dk_done", { n, m, returns, depth: cfg.depth });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 3142, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- per frame */
    const to = (v, t, sp, dt) => v + (t - v) * (1 - Math.exp(-dt * sp));
    let hand = null;
    /** a gust when the hand jerks: how fast the phone turns, rad/s */
    function feelHand(dt) {
      if (!SN.hasMotion) return;
      const now = [SN._rollT, SN._pitchT];
      if (hand && dt > 0) {
        const vx = (now[0] - hand[0]) / dt, vy = (now[1] - hand[1]) / dt, v = Math.hypot(vx, vy);
        hand[2] = to(hand[2], v, 6, dt);
        const k = clamp01((hand[2] - 0.35) / 1.4);
        if (k > gust) { gust = to(gust, k, 5, dt); if (Math.abs(vx) > 0.2) gustX = to(gustX, Math.sign(vx), 4, dt); }
        hand[0] = now[0]; hand[1] = now[1];
      } else hand = [now[0], now[1], 0];
    }
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.1, dt0);
      clock += dt;
      if (phase === "setup") { styleVerses(dt); if (!starting) return; }
      const P = W.params;
      let wantA = 0, wantO = 0.6, wantP = DOWN, wantF = 1.45, wantR = WHOLE, wantH = 1.9, dim = 0;
      gust *= Math.exp(-dt * 0.7);
      feelHand(dt);
      if (phase === "work") {
        e += dt;
        ctx.addTime(dt);
        while (seg.said < seg.say.length && e >= seg.say[seg.said][0] * seg.s) {
          const [at, key] = seg.say[seg.said++], next = seg.say[seg.said];
          say(tx(key), clamp(((next ? next[0] : 1) - at) * seg.s - 1, 1.5, 6));
        }
        const u = e / seg.s;
        if (seg.k === "enter") {
          // single drops, each in a new place: the attention jumps after every one
          wantA = 0.75 * Math.pow(clamp01((u - 0.72) / 0.28), 1.4);
          wantO = 0.6 + 0.4 * ease((u - 0.4) / 0.5);
          if (u > 0.72) rainStart();
          if (clock > dropAt && u < 0.8) {
            const ux = (Math.random() - 0.5) * (vw / vh) * 0.84, uy = (Math.random() - 0.5) * 0.72;
            ring(ux, uy, 0.9); plip((ux * 2 * vh) / vw, 0.9);
            dropAt = clock + clamp(seg.s * 0.045, 0.7, 2.7) * lerp(0.75, 1.25, Math.random());
          }
        } else if (seg.k === "exit") {
          wantO = 1 - 0.6 * ease((u - 0.8) / 0.2);
          // the rain thins to a point; then a finger holds the point and lets go of the whole field; a point again
          const play = u > 0.36 && u < 0.78;
          const auto = play && !everHeld ? Math.floor(((u - 0.36) / 0.42) * 6) % 2 === 1 : true;
          wantR = play ? ((everHeld ? !held : auto) ? WHOLE : POINT) : u < 0.12 ? WHOLE : POINT;
          wantA = play ? 0.8 : u < 0.12 ? 0.55 : 0.0;
          if (wantR === POINT && radius < 0.3) wantA = 0; // the point itself is single real drops
          if (wantR === POINT && radius < 0.35 && clock > dropAt) { ring(0, -0.02, 0.8); plip(0, 0.8); dropAt = clock + 2.3; }
        } else {
          wantO = 1;
          wantA = seg.k === "plane" ? 0.82 : 0.92;
          if (seg.k !== "plane") { wantP = LEVEL; wantF = 1.05; wantH = 1.25; }
          if (seg.k === "senses") dim = 0.22; // the eyes are one of three now
          if (clock - gather < 1.1) wantR = POINT;
        }
        // the pauses at the sides
        if (seg.k === "plane") {
          if (!gap && gaps.length && e >= gaps[0].at) { gap = gaps.shift(); gap.t = 0; marks.push(gap); }
          if (gap) {
            gap.t += dt;
            if (gap.noticed ? clock - gap.back > 1.3 : gap.t > GAP_IN + GAP_HOLD + GAP_OUT + GRACE) gap = null;
          }
        }
        // drops around the head; in the hand too, where the phone can tremble
        if (clock > tickAt && amount > 0.3 && seg.k !== "exit") {
          const an = Math.random() * TAU, el = seg.k === "plane" ? 0 : Math.random() * 0.9;
          plip(seg.k === "plane" ? Math.random() * 2 - 1 : [Math.sin(an) * 2, el * 2, -Math.cos(an) * 2], 0.1 + Math.random() * 0.22);
          tickAt = clock + lerp(0.09, 0.34, Math.random());
        }
        if (seg.k === "senses" && u > 0.48 && clock > buzzAt) { SN.haptic("soft"); buzzAt = clock + lerp(0.25, 1.1, Math.random()); }
        if (e >= seg.s) nextSeg();
      } else if (phase === "after") {
        e += dt;
        wantO = 0.7; wantP = 0.5;
        const seen = marks.filter((q) => q.noticed);
        if (seen.length && clock > dropAt) { // rings where the pause was found; the other sides stay still
          const d = SIDES[seen[Math.floor(e / 1.6) % seen.length].side];
          ring(d[0] * 0.34 * (vw / vh), d[1] * 0.26, 0.9);
          dropAt = clock + 1.6;
        }
      }
      amount = to(amount, wantA, phase === "work" && seg && seg.k === "exit" ? 2.2 : 0.7, dt);
      over = to(over, wantO, 0.4, dt);
      radius = to(radius, wantR, wantR < radius ? 4.2 : 1.1, dt);
      pitch = to(pitch, wantP, 0.45, dt); focal = to(focal, wantF, 0.4, dt); camH = to(camH, wantH, 0.4, dt);
      P.shower = [amount, over];
      P.moonSink = ease(over * 1.6); // no moon behind such clouds
      P.showerEye = [0, 0, radius, 0.1];
      if (gap) { const d = SIDES[gap.side]; P.showerGap = [d[0], d[1], gapEdge(gap.side), gapK(gap)]; } else P.showerGap = [1, 0, 9, 0];
      // the hand keeps the frame: the water stays level on the screen while the phone sways
      W.snap("pitch", pitch - P.devPitch);
      W.snap("tilt", -P.devTilt * ease(clock0() / 3));
      W.snap("focal", focal); W.snap("camH", camH);
      W.set("chop", 0.1 + gust * 1.1);
      W.set("wind", 0.08 + gust * 0.8);
      W.set("rain", 0); W.set("snow", 0); W.set("mist", seg && (seg.k === "volume" || seg.k === "senses") ? 0.3 : 0.08);
      W.set("dim", dim);
      rainLevel();
      drawAir(dt);
    };
    let t0 = null;
    function clock0() { if (t0 == null) t0 = clock; return clock - t0; }
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      rainStop(true);
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", fit);
      document.documentElement.dataset.riteTap = "";
      [line, hint, cv].forEach((el) => el.remove());
      const P = W.params;
      if (base) P.floraFlies = base.flies;
      P.floraLilies = 1;
      P.showerGap = [1, 0, 9, 0];
      W.set("pitch", 0.12); W.set("tilt", 0); W.set("focal", 1.45); W.set("camH", 1.5); W.set("dim", 0);
      ctx.restoreWeather();
      // the rain stops and the sky clears slowly, not with a jump
      let k = 0, mine = P.shower, sunk = P.moonSink;
      const from = P.shower.slice();
      const clear = (dt) => {
        k += dt / 3;
        if (k >= 1 || P.shower !== mine) { if (P.shower === mine) P.shower = [0, 0]; if (P.moonSink === sunk) P.moonSink = 0; W.offFrame(clear); return; } // another story may already rain
        P.shower = mine = [from[0] * (1 - ease(k * 1.6)), from[1] * (1 - ease(k))];
        P.moonSink = sunk = ease(mine[1] * 1.6);
      };
      W.onFrame(clear);
      if (window.__dk === api) delete window.__dk;
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      const done = Boolean(completed) && phase === "after";
      cleanup();
      ctx.finish(done);
    }
    renderSetup();
    // test hooks
    const api = {
      destroy: cleanup, _begin: begin, _answer: answer,
      _skip: (i, u) => { segI = i - 1; nextSeg(); if (u && seg) e = u * seg.s; },
      _gap: (side) => { gap = { side, t: 0, noticed: false }; marks.push(gap); },
      _debug: () => ({ phase, k: seg && seg.k, e, amount, over, radius, gust, held, gap, gaps, marks, returns, longest, plan, pitch, air: air.filter((q) => q.y > 0).length }),
    };
    window.__dk = api;
    return api;
  });
})();
