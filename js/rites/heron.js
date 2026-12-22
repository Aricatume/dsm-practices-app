/* Rite: balance (catalog: balans) — «Цапля» / "The heron".
 * A heron stands in the shallows and does for hours what is asked of you for half a minute: it stands on one leg.
 * It lifts a foot — you lift yours. It is never frozen either: the leg keeps correcting, and rings go out from it.
 *   in      — both feet, by a wall or a chair; where is the weight?
 *   open    — right 30, left 30, twice, a rest on both feet in between; the gaze rests on one point
 *   closed  — right 20, left 20, twice, eyes closed (or open, if so chosen): mist comes down, the heron dozes on one leg
 *   out     — both feet, shake the legs, how does balance feel now?
 * The device. Held to the chest, the phone feels the trunk sway as a tilt of gravity: a sway beyond this person's own
 * two-footed calm is a ring from the heron's leg and a drop of sound; a jolt is a foot that came down. Eyes stay on a
 * point in the room, so everything is led by sound: a high bowl — lift, a low bowl — both feet down and eyes open.
 * Standing on a shelf (or a laptop on a desk) the screen is that point itself, the heron at eye level; it feels
 * nothing then, says so, and asks at the end how it went.
 * Safety is part of the story: support within reach before the start, eyes-closed half is optional, and a third
 * foot-down with the eyes closed ends that half: the catalogue's own stop rule. */
(function () {
  "use strict";
  const ID = "balans";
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
  const LZ = 4.3, TALL = 1.0; // the heron: metres from you, metres tall
  const TX = window.DSMRiteText_heron || {};

  const STYLE = `
.rite-bl .bl-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-bl .bl-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-bl .bl-foot { position: relative; z-index: 4; }
.bl-say { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 24px; }
.bl-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: 0 1px 12px rgba(0,0,0,.4), var(--shadow-text); font-size: clamp(18px, 5vw, 25px); line-height: 1.34; text-wrap: balance; max-width: 22em; margin: 0 auto; }
.bl-far .s-a { font-size: clamp(27px, 7.4vw, 46px); line-height: 1.22; max-width: 17em; }
.bl-hint { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.4), var(--shadow-text); transition: opacity 1s; }
.bl-cv { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 1; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n && window.DSMi18n.riteText ? window.DSMi18n.riteText(ID, TX, lang) : Object.assign({}, TX.en, TX[lang]);
    const tx = (k, vars) => String(T[k] != null ? T[k] : (TX.en && TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));

    if (!document.getElementById("bl-style")) {
      const st = document.createElement("style");
      st.id = "bl-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_bl_v1", []);
    const last = history[history.length - 1];
    const hasTouch = (navigator.maxTouchPoints || 0) > 0;
    const CYCLE = { hold: ["chest", "shelf"], eyes: ["closed", "open"] };
    const cfg = Object.assign({ hold: "chest", eyes: "closed" }, ls.get("dsm_bl_cfg", {}));
    for (const k in CYCLE) if (!CYCLE[k].includes(cfg[k])) cfg[k] = CYCLE[k][0];
    const chest = () => hasTouch && cfg.hold === "chest"; // otherwise the screen stands in front of the eyes
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_bl_demo", 0)) || 0;   // recording aid: seconds for the whole session
    const total = demo || ctx.stepSec || 300;
    const short = total < 200 && !demo;                   // a short step: one round open, one round closed

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, segI = -1, seg = null, base = null;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    let glow = 0, viewK = 0, dusk = 0;
    let eyesOff = false;                 // the eyes-closed half was ended by the stop rule
    let upAgain = 0, downs = 0, comfortSaid = false, run = 0, answer = null;
    const stands = [];                   // {side, closed, best, downs, sway, n}
    let cur = null;

    scr.classList.add("rite", "rite-bl");
    scr.insertAdjacentHTML("beforeend", `
      <div class="bl-top layer">
        <div class="bl-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer bl-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".bl-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const line = mk("bl-say", `<div class="s-a"></div>`);
    const hint = mk("bl-hint");
    const cv = document.createElement("canvas");
    cv.className = "bl-cv";
    document.body.appendChild(cv);
    const g = cv.getContext("2d");
    let dpr = 1;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      // the words live in the sky, above the heron
      const far = starting && !chest() && phase !== "after";
      line.classList.toggle("bl-far", far);
      const y = Math.max(74, innerHeight * 0.115);
      line.style.top = `${y}px`;
      hint.style.top = `${y + (far ? Math.min(124, innerHeight * 0.17) : 68)}px`;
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
      // lines that depend on where the phone is: re-worded in place when the choice changes
      const pd = (k) => `<p data-by="${k}">${esc(typo(tx(chest() ? k : !hasTouch && TX.en[k + "d"] ? k + "d" : k + "s")))}</p>`;
      const lastLine = last ? tx("last", { when: whenText(last.ts) }) + (last.best ? ` · ${tx("lastBest", { n: last.best })}` : "") : "";
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx("sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${v("wv-safe", p("safe1"))}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          ${hasTouch ? `<p>${esc(tx("holdLead"))} ${optWord("hold")}</p>` : ""}
          <p>${esc(tx("eyesLead"))} ${optWord("eyes")}</p>`)}
        ${v("", pd("v1"))}
        ${v("", p("v2"))}
        ${v("", pd("v3"))}
        ${v("", p("v4"))}
        ${v("", pd("v5"))}
        ${v("wv-safe", p("safe2"))}
        ${lastLine ? v("", `<p class="wv-quiet">${esc(lastLine)}</p>`) : ""}
        ${v("wv-noise", `${p("noise")}<div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        ls.set("dsm_bl_cfg", cfg);
        SN.haptic("select");
        const tmp = document.createElement("div");
        tmp.innerHTML = optWord(k);
        b.innerHTML = tmp.firstChild.innerHTML;
        syncUnder(b.closest(".wv"));
        if (k === "hold") ui.verses.querySelectorAll(".wv-a [data-by]").forEach((el) => {
          el.textContent = typo(tx(el.dataset.by + (chest() ? "" : "s")));
          syncUnder(el.closest(".wv"));
        });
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
      ui.verses.classList.add("bl-gone");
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
      const go = ctx.stoneEl({ seed: 3117, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- the way: segments in seconds, fitted to the step. say: [share of the segment, line] */
    function makePlan() {
      const st = (side, closed, s, say) => ({ k: "stand", side, closed, s, say });
      const rest = (s, say) => ({ k: "rest", s, say });
      const shut = cfg.eyes === "closed", far = !chest();
      const S = [
        { k: "enter", s: 24, say: [[0, far ? "in1s" : "in1"], [0.26, far ? "in2s" : "in2"], [0.52, far ? "in3s" : "in3"], [0.78, "in4"]] },
        st("R", false, 30, [[0, "r1"], [0.38, far ? "g1s" : "g1"], [0.72, "g2"]]), rest(7, [[0, "both"]]),
        st("L", false, 30, [[0, "l1"], [0.4, "g3"], [0.74, ""]]),
      ];
      if (!short) S.push(rest(7, [[0, "both"]]),
        st("R", false, 30, [[0, "r2"], [0.4, "g4"], [0.74, ""]]), rest(7, [[0, "both"]]),
        st("L", false, 30, [[0, "l2"], [0.4, "g5"], [0.74, ""]]));
      S.push(rest(10, [[0, shut ? "toC" : "toO"]]),
        st("R", shut, 20, [[0, shut ? "rc" : "r2"], [0.6, ""]]), rest(7, [[0, shut ? "bothC" : "both"]]),
        st("L", shut, 20, [[0, shut ? "lc" : "l2"], [0.6, ""]]));
      if (!short) S.push(rest(7, [[0, shut ? "bothC" : "both"]]),
        st("R", shut, 20, [[0, shut ? "rc" : "r2"], [0.6, ""]]), rest(7, [[0, shut ? "bothC" : "both"]]),
        st("L", shut, 20, [[0, shut ? "lc" : "l2"], [0.6, ""]]));
      S.push({ k: "exit", s: 24, say: [[0, "x1"], [0.34, "x2"], [0.67, "x3"]] });
      const k = total / S.reduce((a, x) => a + x.s, 0);
      S.forEach((x) => { x.s *= k; });
      return S;
    }

    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (chest()) askMotion(); // inside the tap: iPhone asks for the motion sensor only from a gesture
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      document.documentElement.dataset.riteTap = "1";
      AMB.duck(0.45);
      const P = W.params;
      base = { chop: clamp(P.chopT, 0.25, 1.3), wind: clamp(P.windT, 0.1, 1), mist: clamp(P.mistT, 0, 0.5) };
      if (AC && AC.unlock) try { AC.unlock(); } catch (_) {}
      ctx.track("bl_start", { hold: chest() ? "chest" : "far", eyes: cfg.eyes, program: inProgram ? 1 : 0 });
      later(1.2, () => { phase = "work"; fit(); nextSeg(); });
    }
    const closedNow = () => Boolean(seg && seg.closed && !eyesOff);
    function nextSeg() {
      if (cur) { cur.best = Math.max(cur.best, run); cur = null; }
      segI++;
      seg = plan[segI];
      e = 0;
      setHint("");
      if (!seg) { toAfter(); return; }
      seg.said = 0;
      if (eyesOff) {
        const swap = { rc: "r2", lc: "l2", bothC: "both" };
        seg.say = seg.say.map(([u, k]) => [u, swap[k] || k]);
      }
      if (seg.k === "stand") {
        cur = { side: seg.side, closed: closedNow(), best: 0, downs: 0, sway: 0, n: 0 };
        stands.push(cur);
        run = 0; upAgain = 0; downs = 0;
        ui.round.textContent = tx(seg.side === "R" ? "sideR" : "sideL");
        bell(528); later(0.32, () => bell(792));
        // told apart by the hand alone: one knock for the right leg, two for the left
        buzz("medium");
        if (seg.side === "L") later(0.26, () => buzz("medium"));
        blank(3.2); // shifting the weight and lifting the foot is movement, not a loss of balance
        if (chest() && stands.length === 1) later(5, () => { if (phase === "work" && sensing()) setHint(tx("hears"), 7); });
      } else {
        ui.round.textContent = "";
        if (segI) { bell(264); buzz("heavy"); }
      }
    }

    /* ---------------- the chest: what the phone feels */
    const M = { at: -9, g: null, slow: null, lp: null, mag: 0, tremor: 0.12, quiet: 0, unit: 0, dev: 0, lat: 0, calm: 0.7, blankTill: 0, armed: true, heard: 0 };
    const sec1 = () => performance.now() / 1000;
    function blank(s) { M.blankTill = Math.max(M.blankTill, sec1() + s); }
    function buzz(kind) { SN.haptic(kind); blank(0.45); } // the motor shakes the sensor too
    function feed(x, y, z, t) {
      if (!alive || x == null || !isFinite(x)) return;
      const now = t != null ? t : sec1();
      const dt = clamp(now - M.at, 0.002, 0.1), fresh = now - M.at > 1;
      M.at = now;
      const r = Math.hypot(x, y, z);
      if (!M.unit && r > 0.3) M.unit = r < 3 ? 9.81 : 1; // some Telegram clients report g, some m/s²
      const u = M.unit || 1, a = [x * u, y * u, z * u];
      if (!M.lp || fresh) { M.lp = a.slice(); M.g = a.slice(); M.slow = a.slice(); M.mag = 0; return; }
      const k1 = 1 - Math.exp(-dt / 0.2), k2 = 1 - Math.exp(-dt / 0.28), k3 = 1 - Math.exp(-dt / 5);
      let d2 = 0;
      for (let i = 0; i < 3; i++) {
        const h = a[i] - M.lp[i];
        d2 += h * h;
        M.lp[i] += h * k1;                       // for jolts: what is left above this
        M.g[i] += (a[i] - M.g[i]) * k2;          // where "down" is now
        M.slow[i] += (M.g[i] - M.slow[i]) * k3;  // where it is on average: any grip will do
      }
      M.mag += (Math.sqrt(d2) - M.mag) * (1 - Math.exp(-dt / 0.03));
      M.quiet = M.mag < 0.035 ? M.quiet + dt : Math.max(0, M.quiet - dt * 6); // a shelf is stiller than any living chest
      const gm = Math.hypot(...M.g) || 1, sm = Math.hypot(...M.slow) || 1;
      const dot = (M.g[0] * M.slow[0] + M.g[1] * M.slow[1] + M.g[2] * M.slow[2]) / (gm * sm);
      M.dev = Math.acos(clamp(dot, -1, 1)) * 57.2958;             // degrees away from the middle
      M.lat = (M.g[0] / gm - M.slow[0] / sm) * 57.2958;           // sideways share, for the heron's own lean
      if (phase !== "work" || !seg) return;
      // two feet on the floor: this person's own calm, against which one leg is compared
      if (seg.k !== "stand") { if (e > 4 || seg.k === "rest") M.calm += (clamp(M.dev, 0.2, 2) - M.calm) * (1 - Math.exp(-dt / 6)); return; }
      M.heard += dt;
      cur.sway += M.dev * dt; cur.n += dt;
      if (now < M.blankTill) return;
      const thr = clamp(M.calm * 2, 1.3, 3.5);
      if (M.armed && M.dev > thr) { M.armed = false; swayed(clamp01((M.dev - thr) / 5)); }
      else if (M.dev < thr * 0.7) M.armed = true;
      if (M.mag > clamp(M.tremor * 6, 1.6, 3)) footDown("phone");
      M.tremor += (Math.min(M.mag, 0.6) - M.tremor) * (1 - Math.exp(-dt / 5));
    }
    const sensing = () => sec1() - M.at < 1.2;
    let lastRing = -9;
    function swayed(p) {
      if (clock - lastRing < 0.9) return;
      lastRing = clock;
      W.ripple(0, LZ, 0.35 + p * 0.6);
      plip(p);
      H.fix = 1;
    }
    /** the lifted foot came down: no fault in it. The heron puts its foot down too, and lifts it again. */
    function footDown(by) {
      if (phase !== "work" || !seg || seg.k !== "stand" || upAgain > 0 || e < 1.2) return;
      cur.best = Math.max(cur.best, run);
      cur.downs++; downs++;
      run = 0;
      upAgain = 3;
      blank(4);
      splash(0.55);
      W.ripple(0.06, LZ - 0.05, 0.9);
      if (closedNow() && downs >= 3) { // the catalogue's stop rule: lost it more than twice in a row
        eyesOff = true;
        ctx.track("bl_eyes_off", { by });
        nextSeg();
        say(tx("enough"));
        seg.said = 1; // these words instead of its first line
        seg.s = Math.max(seg.s, demo ? 0 : 10);
        return;
      }
      if (downs === 3) setHint(tx("hold"), 7);
      else if (!comfortSaid) { comfortSaid = true; setHint(tx("again"), 6); }
    }
    const offs = [];
    let tgOn = false;
    function askMotion() {
      const tg = window.Telegram && window.Telegram.WebApp;
      try {
        if (tg && tg.initData && tg.Accelerometer && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0")) {
          const th = () => { tgOn = true; feed(tg.Accelerometer.x, tg.Accelerometer.y, tg.Accelerometer.z); };
          tg.Accelerometer.start({ refresh_rate: 20 }, () => {});
          tg.onEvent("accelerometerChanged", th);
          offs.push(() => { try { tg.offEvent("accelerometerChanged", th); tg.Accelerometer.stop(); } catch (_) {} });
        }
      } catch (_) {}
      const web = (ev) => { const a = ev.accelerationIncludingGravity; if (!tgOn && a && a.x != null) feed(a.x, a.y, a.z); };
      window.addEventListener("devicemotion", web);
      offs.push(() => window.removeEventListener("devicemotion", web));
      try {
        const DME = window.DeviceMotionEvent;
        if (DME && typeof DME.requestPermission === "function") DME.requestPermission().catch(() => {});
      } catch (_) {}
    }

    /* ---------------- marking it by hand: the whole screen, or Space */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".bl-top, .bl-foot, .stone, button, a, input, .whm-verses:not(.bl-gone)");
    const onDown = (ev) => { if (phase === "work" && !skip(ev)) { blank(0.5); footDown("touch"); } };
    const onKey = (ev) => {
      if ((ev.code !== "Space" && ev.code !== "Enter") || ev.repeat || phase !== "work") return;
      ev.preventDefault();
      footDown("touch");
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", fit);

    /* ---------------- sound */
    function audio() {
      if (!ctx.soundOn() || !AC || !AC.getContext) return null;
      const c = AC.getContext();
      return c && c.state === "running" ? c : null;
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
    /** a drop from the heron's leg: quiet, a little lower the further you swayed */
    function plip(p) {
      const c = audio();
      if (!c) return;
      try {
        const t = c.currentTime + 0.005, o = c.createOscillator(), a = c.createGain(), f = 760 - p * 320;
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 1.7, t + 0.07);
        a.gain.setValueAtTime(0.0001, t);
        a.gain.exponentialRampToValueAtTime(0.035 + p * 0.04, t + 0.008);
        a.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(a); a.connect(c.destination); o.start(t); o.stop(t + 0.2);
      } catch (_) {}
    }
    function splash(size) {
      if (window.DSMTouch) { try { window.DSMTouch.tap("water", { size }); } catch (_) {} } // sound and a soft tick of the motor
      else SN.haptic("soft");
      blank(0.45);
    }

    /* ---------------- the heron. Its own units: 100 = its height, y up, the standing foot at 0, facing right.
     * Drawn into a small canvas of its own, then laid on the water once upright and once as a broken reflection. */
    const H = { lift: 0, fold: 0, lid: 0, lean: 0, fix: 0, look: 0, lookT: 0, nextLook: 4, blink: 0, nextBlink: 3, near: false, x: 0 };
    const hc = document.createElement("canvas"), hg = hc.getContext("2d");
    const BOX = { l: 48, r: 52, t: 108, b: 4 };
    const rnd = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
    const curve = (c, pts, close) => { // a smooth line through the middles of the given points
      const n = pts.length;
      c.beginPath();
      if (close) {
        c.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
        for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
        c.closePath();
      } else {
        c.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < n - 1; i++) { const p = pts[i], q = pts[i + 1], l = i === n - 2; c.quadraticCurveTo(p[0], p[1], l ? q[0] : (p[0] + q[0]) / 2, l ? q[1] : (p[1] + q[1]) / 2); }
      }
    };
    const spline = (P, u) => { // Catmull–Rom, u 0..1 along all points
      const n = P.length - 1, x = clamp(u, 0, 0.9999) * n, i = Math.floor(x), f = x - i;
      const p = (k) => P[clamp(k, 0, n)], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2);
      return [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f));
    };
    // wing coverts, laid like tiles from the shoulder to the tail
    const COVERTS = [];
    for (let r = 0; r < 6; r++) for (let i = 0; i < 11; i++) {
      const u = (i + (r % 2) * 0.5) / 11;
      COVERTS.push({ x: 9 - u * 34, y: 57.5 - r * 3.1 - u * (13 - r * 1.1), l: 6.2 + u * 2.5, w: 1.75, k: rnd(r * 17 + i), r });
    }
    COVERTS.sort((a, b) => a.x - b.x || a.y - b.y);
    const WING = [[11, 57], [3, 60.5], [-9, 57.5], [-20, 48], [-29, 39], [-37, 30.5], [-29, 32.5], [-17, 36.5], [-4, 40], [7, 46], [12, 52]];
    const BODY = [[17, 54], [14, 44], [6, 38], [-6, 35.5], [-18, 34.5], [-34, 30], [-29, 38], [-19, 49], [-8, 57], [4, 61], [13, 60]];
    const UP = [[9, 55], [14.5, 62], [12, 71], [10.5, 80], [14, 89]], DOZE = [[9, 55], [17, 55], [19, 62], [10.5, 64.5], [8.5, 72]];

    /** one loose feather: a thin blade that narrows to nothing */
    const plume = (c, a, m, b, w, col, al) => {
      const nx = -(b[1] - a[1]), ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1, ox = nx / l * w, oy = ny / l * w;
      c.fillStyle = rgba(col, al);
      c.beginPath(); c.moveTo(a[0] + ox * 0.5, a[1] + oy * 0.5); c.quadraticCurveTo(m[0] + ox, m[1] + oy, b[0], b[1]); c.quadraticCurveTo(m[0] - ox, m[1] - oy, a[0] - ox * 0.5, a[1] - oy * 0.5); c.fill();
    };
    function leg(c, hip, foot, toes, col, w) {
      // the joint that bends backwards is the heron's ankle
      const A = 18, B = 25.5, dx = foot[0] - hip[0], dy = foot[1] - hip[1], d = clamp(Math.hypot(dx, dy), 8, A + B - 0.05);
      const a = Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1)), base = Math.atan2(dy, dx);
      const J = [hip[0] + Math.cos(base - a) * A, hip[1] + Math.sin(base - a) * A];
      const seg2 = (p, q, w0, w1) => {
        const an = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2, cx = Math.cos(an), cy = Math.sin(an);
        const gr = c.createLinearGradient(p[0] - cx * w0, p[1] - cy * w0, p[0] + cx * w0, p[1] + cy * w0);
        gr.addColorStop(0, rgba(mix(col, [255, 240, 214], 0.28), 1)); gr.addColorStop(0.45, rgba(col, 1)); gr.addColorStop(1, rgba(mix(col, [0, 0, 0], 0.5), 1));
        c.fillStyle = gr;
        c.beginPath(); c.moveTo(p[0] + cx * w0, p[1] + cy * w0); c.lineTo(q[0] + cx * w1, q[1] + cy * w1); c.lineTo(q[0] - cx * w1, q[1] - cy * w1); c.lineTo(p[0] - cx * w0, p[1] - cy * w0); c.fill();
      };
      c.lineCap = "round";
      // toes: spread under water when standing, hanging closed when lifted
      c.strokeStyle = rgba(mix(col, [0, 0, 0], 0.25), 1);
      for (const [ax, ay, tw] of toes ? [[3.4, -5.2, 0.55], [1.2, -6.2, 0.6], [-1.2, -5.4, 0.5], [-3, -2.6, 0.4]] : []) {
        c.lineWidth = w * tw;
        c.beginPath(); c.moveTo(foot[0], foot[1]); c.quadraticCurveTo(foot[0] + ax * 0.7, foot[1] + ay * 0.3, foot[0] + ax, foot[1] + ay); c.stroke();
      }
      seg2(J, foot, w * 0.5, w * 0.42);
      seg2(hip, J, w * 0.85, w * 0.5);
      c.fillStyle = rgba(mix(col, [0, 0, 0], 0.12), 1);
      c.beginPath(); c.ellipse(J[0], J[1], w * 0.72, w * 0.85, 0, 0, TAU); c.fill();
      return J;
    }
    function paintHeron(px, day) {
      const s = px / 100, w = Math.ceil((BOX.l + BOX.r) * s), h = Math.ceil((BOX.t + BOX.b) * s);
      if (hc.width !== w || hc.height !== h) { hc.width = w; hc.height = h; }
      const c = hg;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, w, h);
      c.setTransform(s, 0, 0, -s, BOX.l * s, BOX.t * s);
      const D = (x) => mix(mix(x, [22, 30, 44], 0.78), x, 0.12 + 0.88 * day); // night takes the colour first
      const grey = D([134, 145, 158]), pale = D([212, 214, 214]), white = D([238, 236, 230]), ink = D([32, 36, 46]), slate = D([82, 92, 108]);
      const legC = D([126, 108, 78]), bill = D([214, 158, 74]);
      const br = Math.sin(clock * 1.5) * 0.35, lean = H.lean;            // breath; sway in degrees
      const air0 = Math.sin(clock * 1.1);
      const hipY = 39, sh = (y) => Math.tan(lean / 57.3) * y;            // the body leans over the foot…
      const B = (p) => [p[0] + sh(p[1]), p[1] + (p[1] > 45 ? br * 0.5 : 0)];
      // legs: standing on its right means the left one is lifted; which of them is nearer depends on the side
      const k = ease(H.lift);
      const upFoot = [lerp(3.2, 7.5, k) + sh(20) * k, lerp(-1.5, 23, k) + Math.sin(clock * 0.8) * 0.25 * k];
      const hipA = B([-2.5, hipY]), hipB = B([0.5, hipY]);
      const far = mix(legC, [0, 0, 0], 0.34);
      const stand = () => leg(c, hipA, [0, -3], false, H.near ? far : legC, 1.9);
      const lifted = () => leg(c, hipB, upFoot, k > 0.05, H.near ? legC : far, 1.9);
      if (H.near) stand(); else lifted();
      if (!H.near) stand();
      // tail and body
      const body = BODY.map(B), wing = WING.map(B);
      let gr = c.createLinearGradient(0, 62, 0, 33);
      gr.addColorStop(0, rgba(mix(grey, white, 0.25), 1)); gr.addColorStop(0.55, rgba(pale, 1)); gr.addColorStop(1, rgba(mix(pale, ink, 0.42), 1));
      const thigh = (x) => {
        for (let i = 0; i < 9; i++) { const p = B([x - 2.6 + i * 0.6, 36 - rnd(i) * 2]); plume(c, p, [p[0], p[1] - 3], [x - 0.6 + (i - 4) * 0.12, 28.5 + rnd(i + 5) * 3], 0.5, mix(pale, ink, 0.34 + rnd(i) * 0.15), 0.8); }
        c.fillStyle = rgba(mix(pale, ink, 0.17), 1); curve(c, [[x - 4, 40], [x - 1.5, 31], [x + 0.6, 30.5], [x + 5, 39], [x + 2, 44]].map(B), true); c.fill(); };
      thigh(-2.4);
      c.fillStyle = gr; curve(c, body, true); c.fill();
      c.save(); c.clip();
      for (let i = 0; i < 90; i++) {
        const u = rnd(i + 200), p = B([15 - u * 40, 33 + rnd(i + 300) * 14 - u * 2]), l = 2.5 + rnd(i + 400) * 3;
        plume(c, p, [p[0] - l * 0.6, p[1] - l * 0.1], [p[0] - l, p[1] - l * 0.45], 0.4, rnd(i) > 0.5 ? white : mix(pale, ink, 0.4), 0.34);
      }
      c.restore();
      for (let i = 0; i < 26; i++) { // the edge of down is never a clean line
        const u = i / 26, p = B([13 - u * 42, 43 - Math.min(1, u * 3.4) * 7 - u * 2.4 + rnd(i) * 0.8]), l = 2.4 + rnd(i + 33) * 2;
        plume(c, p, [p[0] - l * 0.6, p[1] - l * 0.2], [p[0] - l, p[1] - l * 0.38 + air0 * 0.2], 0.42, mix(pale, ink, 0.3 + rnd(i + 8) * 0.2), 0.7);
      }
      c.fillStyle = rgba(ink, 0.13); curve(c, wing.map((p) => [p[0] + 0.6, p[1] - 2.2]), true); c.fill();
      if (H.near) { lifted(); thigh(0.8); }
      // neck: from the breast to the head. The head stays where it is while the body moves under it
      const f = ease(H.fold), hx = H.look * 0.8;
      const N = UP.map((p, i) => { const q = mix2(p, DOZE[i], f), o = sh(q[1]) * (1 - (i / 4) * 0.85); return [q[0] + o + hx * (i / 4), q[1] + br * 0.3]; });
      const n = 26, lft = [], rgt = [], mid = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n, p = spline(N, u), q = spline(N, Math.min(1, u + 0.02)), an = Math.atan2(q[1] - p[1], q[0] - p[0]);
        const wd = lerp(5.6, 1.95, Math.pow(u, 0.55)) + 0.25 * Math.sin(u * 9);
        mid.push([p[0], p[1], an, wd]);
        lft.push([p[0] - Math.sin(an) * wd, p[1] + Math.cos(an) * wd]); rgt.push([p[0] + Math.sin(an) * wd, p[1] - Math.cos(an) * wd]);
      }
      const neck = () => {
        c.fillStyle = rgba(mix(pale, grey, 0.35), 1); curve(c, lft.concat(rgt.slice().reverse()), true); c.fill();
        c.save(); c.clip();
        c.lineCap = "round";
        for (const [off, ww, col, al] of [[0.75, 0.9, slate, 0.35], [0.2, 0.7, pale, 0.5], [-0.45, 0.9, white, 0.75]]) {
          c.strokeStyle = rgba(col, al);
          for (let i = 1; i <= n; i++) { const p = mid[i - 1], q = mid[i]; c.lineWidth = q[3] * ww; c.beginPath(); c.moveTo(p[0] - Math.sin(p[2]) * p[3] * off, p[1] + Math.cos(p[2]) * p[3] * off); c.lineTo(q[0] - Math.sin(q[2]) * q[3] * off, q[1] + Math.cos(q[2]) * q[3] * off); c.stroke(); }
        }
        // the dark dashes down the front
        for (let i = 3; i < n - 2; i++) for (const o of [-0.42, -0.72]) {
          if (rnd(i * 3 + o * 10) < 0.25) continue;
          const p = mid[i], x = p[0] - Math.sin(p[2]) * p[3] * o, y = p[1] + Math.cos(p[2]) * p[3] * o, l = 0.9 + rnd(i) * 0.7;
          c.strokeStyle = rgba(ink, 0.72); c.lineWidth = 0.42;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(p[2]) * l, y - Math.sin(p[2]) * l); c.stroke();
        }
        c.restore();
      };
      neck();
      for (let i = 1; i < 22; i++) for (const o of [1, -1]) {
        const p = mid[i], x = p[0] - Math.sin(p[2]) * p[3] * o * 0.94, y = p[1] + Math.cos(p[2]) * p[3] * o * 0.94, l = 1.6 + rnd(i * 2 + o) * 1.4;
        plume(c, [x, y], [x - Math.cos(p[2]) * l * 0.5, y - Math.sin(p[2]) * l * 0.5], [x - Math.cos(p[2]) * l - Math.sin(p[2]) * o * 0.35, y - Math.sin(p[2]) * l + Math.cos(p[2]) * o * 0.35], 0.32, o > 0 ? mix(slate, pale, 0.45) : white, 0.7);
      }
      // long pale plumes of the breast, stirred by the air
      const air = Math.sin(clock * 1.1) * 0.5 + Math.sin(clock * 2.3) * 0.25;
      for (let i = 0; i < 30; i++) {
        const a = rnd(i + 40), p = B([16.5 - a * 7, 55 - rnd(i + 9) * 6]), l = 9 + rnd(i + 70) * 7;
        plume(c, p, [p[0] + 0.8, p[1] - l * 0.5], [p[0] - 1.5 - a * 2 + air * (0.4 + a), p[1] - l], 0.42 + rnd(i) * 0.3, mix(white, slate, rnd(i + 5) * 0.55), 0.78);
      }
      // the folded wing
      gr = c.createLinearGradient(6, 61, -14, 33);
      gr.addColorStop(0, rgba(mix(grey, white, 0.22), 1)); gr.addColorStop(0.6, rgba(grey, 1)); gr.addColorStop(1, rgba(slate, 1));
      c.fillStyle = gr; curve(c, wing, true); c.fill();
      c.save(); c.clip();
      for (const q of COVERTS) {
        const p = B([q.x, q.y]), an = -2.45 - q.r * 0.07;
        c.save(); c.translate(p[0], p[1]); c.rotate(an);
        const fc = mix(mix(grey, slate, 0.12 + q.r * 0.09), white, q.k * 0.16);
        c.fillStyle = rgba(fc, 0.9);
        c.beginPath(); c.moveTo(-q.l * 0.4, 0); c.quadraticCurveTo(q.l * 0.1, q.w * 1.1, q.l * 0.6, 0); c.quadraticCurveTo(q.l * 0.1, -q.w * 1.1, -q.l * 0.4, 0); c.fill();
        c.strokeStyle = rgba(mix(fc, white, 0.5), 0.42); c.lineWidth = 0.2;
        c.beginPath(); c.moveTo(q.l * 0.05, -q.w * 0.6); c.quadraticCurveTo(q.l * 0.36, -q.w * 0.5, q.l * 0.6, 0); c.stroke();
        c.strokeStyle = rgba(ink, 0.2); c.lineWidth = 0.18;
        c.beginPath(); c.moveTo(-q.l * 0.3, 0); c.lineTo(q.l * 0.55, 0); c.stroke();
        c.restore();
      }
      c.restore();
      // flight feathers: dark blades under the coverts
      for (let i = 0; i < 6; i++) {
        const a = B([-9 - i * 2.4, 40 - i * 0.7]), b = B([-30 - i * 1.5, 30.2 + i * 0.75]);
        c.fillStyle = rgba(mix(ink, slate, i * 0.1), 0.95);
        c.beginPath(); c.moveTo(a[0], a[1] + 1.4); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2, b[0], b[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1.2, a[0], a[1] - 0.8); c.fill();
        c.strokeStyle = rgba(grey, 0.45); c.lineWidth = 0.18;
        c.beginPath(); c.moveTo(a[0], a[1] + 1.2); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 1.9, b[0], b[1]); c.stroke();
      }
      // the black shoulder and the thin plumes of the back
      for (let i = 0; i < 34; i++) {
        const a = rnd(i + 11), b = rnd(i + 57), p = B([12.4 - a * 5.2 - b * 1.2, 56.6 - b * 5.5]), l = 3.2 + rnd(i + 90) * 3.2;
        plume(c, p, [p[0] - l * 0.25, p[1] - l * 0.5], [p[0] - l * 0.6, p[1] - l], 0.62, mix(ink, slate, rnd(i + 2) * 0.35), 0.8);
      }
      for (let i = 0; i < 18; i++) {
        const p = B([6 - i * 1.05, 59 - i * 0.4 - rnd(i + 3) * 2]), l = 13 + rnd(i + 20) * 8;
        plume(c, p, [p[0] - l * 0.5, p[1] - l * 0.3], [p[0] - l * 0.85, p[1] - l * 0.74 + air * 0.5], 0.4, mix(pale, grey, rnd(i) * 0.8), 0.5);
      }
      // the head
      const hd = mid[n], nod = -0.06 - f * 0.2 + H.look * 0.03;
      c.save(); c.translate(hd[0], hd[1]); c.rotate(nod);
      // bill: two halves
      gr = c.createLinearGradient(0, 3, 0, -0.6);
      gr.addColorStop(0, rgba(mix(bill, ink, 0.25), 1)); gr.addColorStop(0.5, rgba(mix(bill, white, 0.15), 1)); gr.addColorStop(1, rgba(mix(bill, ink, 0.4), 1));
      c.fillStyle = gr;
      c.beginPath(); c.moveTo(6, 2.9); c.quadraticCurveTo(14, 2.7, 22.5, 0.7); c.quadraticCurveTo(14, -0.3, 6, -0.6); c.fill();
      c.strokeStyle = rgba(ink, 0.55); c.lineWidth = 0.22; c.beginPath(); c.moveTo(5.5, 0.8); c.quadraticCurveTo(14, 1, 22, 0.75); c.stroke();
      // skull
      gr = c.createLinearGradient(0, 4.4, 0, -2);
      gr.addColorStop(0, rgba(white, 1)); gr.addColorStop(1, rgba(mix(white, grey, 0.4), 1));
      c.fillStyle = gr;
      c.beginPath(); c.moveTo(-2.6, 0.2); c.bezierCurveTo(-2.4, 4.6, 3.5, 4.8, 8, 2.8); c.lineTo(8, -0.5); c.bezierCurveTo(4, -2, 0, -2.6, -2.4, -1.4); c.closePath(); c.fill();
      // the black brow running into the crest
      c.fillStyle = rgba(ink, 0.96);
      c.beginPath(); c.moveTo(4.4, 3.5); c.bezierCurveTo(1, 4.8, -2, 4.4, -4, 2.6); c.bezierCurveTo(-7, 1, -11, -2.4 + air * 0.5, -15.5, -6 + air); c.bezierCurveTo(-10.5, -2.9 + air * 0.5, -6, -0.8, -2.4, 0.9); c.bezierCurveTo(0, 2.6, 2.4, 2.8, 4.4, 3.5); c.fill();
      c.strokeStyle = rgba(ink, 0.9); c.lineWidth = 0.35; c.beginPath(); c.moveTo(-4, 1.8); c.quadraticCurveTo(-9, -2, -12, -7 + air * 1.2); c.stroke();
      // the eye; when it dozes, the lid comes up from below, as birds' lids do
      const lid = Math.max(H.lid, H.blink);
      c.fillStyle = rgba(D([244, 200, 62]), 1); c.beginPath(); c.arc(4.3, 1.75, 0.95, 0, TAU); c.fill();
      c.fillStyle = "rgba(8,8,10,1)"; c.beginPath(); c.arc(4.4, 1.75, 0.48, 0, TAU); c.fill();
      c.fillStyle = `rgba(255,255,255,${(0.35 + 0.5 * day).toFixed(2)})`; c.beginPath(); c.arc(4.2, 2.05, 0.17, 0, TAU); c.fill();
      if (lid > 0.02) { c.save(); c.beginPath(); c.arc(4.3, 1.75, 1.02, 0, TAU); c.clip(); c.fillStyle = rgba(mix(grey, white, 0.4), 1); c.fillRect(3, 0.7, 2.6, 2.1 * lid); c.restore(); }
      c.restore();
      // light from the sky along everything that faces up, shade below; mist between us takes the contrast
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "source-atop";
      gr = c.createLinearGradient(w * 0.7, 0, w * 0.45, h);
      gr.addColorStop(0, `rgba(255,236,206,${(0.05 + 0.13 * day).toFixed(3)})`); gr.addColorStop(0.45, "rgba(255,236,206,0)"); gr.addColorStop(0.62, `rgba(8,16,26,${(0.2 + 0.1 * (1 - day)).toFixed(3)})`); gr.addColorStop(1, "rgba(8,16,26,0.3)");
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      const haze = mix([44, 56, 74], [186, 198, 204], day);
      c.fillStyle = rgba(haze, 0.1 + dusk * 0.3); c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "source-over";
      return { s, w, h };
    }
    function mix2(a, b, u) { return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; }
    const painted = { size: null, px: 0, n: 0 };
    function draw() {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      if (glow < 0.01) return;
      const o = W.waterToScreen(0, 0, LZ), t = W.waterToScreen(0, TALL, LZ);
      if (!o || !t) return;
      const day = W.daylight(), px = (o[1] - t[1]) * dpr;
      if (px < 20) return;
      const Q = dpr > 1.4 ? 0.72 : 1; // painted a touch smaller: the far water is soft, a razor-sharp bird would look cut out
      // the feathers are the dear part: the bird is repainted every second or third frame, the water under it every frame
      const busy = (H.lift > 0 && H.lift < 1) || Math.abs(px - painted.px) > 0.5;
      if (!painted.size || ++painted.n >= (busy ? 2 : 3)) { painted.size = paintHeron(px * Q, day); painted.px = px; painted.n = 0; }
      const { w } = painted.size, s = painted.px / 100;
      const x = o[0] * dpr - BOX.l * s, y = Math.round(o[1] * dpr), up = BOX.t * s, wd = w / Q;
      // the reflection: the same bird, upside down, in slices that the small waves push apart
      const chop = clamp(W.params.chop, 0.05, 1.2), step = Math.max(2, Math.round(1.2 * dpr)), deep = Math.floor(up * 0.86);
      for (let i = 0; i < deep; i += step) {
        const u = i / deep, sy = up * (1 - (i + step) / deep) * Q, sl = (up * step / deep) * Q;
        if (sy < 0) break;
        const ph = Math.pow(u, 0.6) * 30, amp = (0.3 + u * 2.6) * chop * s * 1.5;
        g.globalAlpha = glow * 0.5 * Math.pow(1 - u, 0.8) * (1 - dusk * 0.35);
        g.setTransform(1, 0, 0, -1, x + Math.sin(ph - clock * 2.2) * amp + Math.sin(ph * 2.6 + clock * 1.4) * amp * 0.4, y + i + step);
        g.drawImage(hc, 0, sy, w, sl, 0, 0, wd, step);
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = glow;
      g.drawImage(hc, 0, 0, w, up * Q, x, y - up, wd, up); // what is under the waterline stays under it
      // where the leg meets the water: a dark dimple and a thin bright lip
      const ring = (dx, a) => {
        g.strokeStyle = `rgba(255,255,255,${(a * (0.2 + 0.3 * day)).toFixed(3)})`; g.lineWidth = Math.max(1, s * 0.3);
        g.beginPath(); g.ellipse(x + (BOX.l + dx) * s, y, s * (2.6 + 0.4 * Math.sin(clock * 2)), s * 0.75, 0, 0, TAU); g.stroke();
      };
      ring(0, 1);
      if (H.lift < 0.25) ring(3.2, 1 - H.lift * 4);
      g.globalAlpha = 1;
    }
    function live(dt) {
      const standing = phase === "work" && seg && seg.k === "stand";
      if (standing && e < 0.1) H.near = seg.side === "L"; // facing right we see its right side: on the left leg, the near one goes up
      const up = standing && upAgain <= 0 ? 1 : 0, was = H.lift;
      H.lift = clamp01(H.lift + clamp(up - H.lift, -dt * 1.5, dt * 0.7));
      if (was > 0 && H.lift === 0) W.ripple(0.04, LZ, 0.5);
      const shut = standing && closedNow() && e > 2 ? 1 : 0;
      H.fold += (shut * 0.9 - H.fold) * (1 - Math.exp(-dt * 0.8));
      H.lid += (shut - H.lid) * (1 - Math.exp(-dt * 1.6));
      dusk += (shut - dusk) * (1 - Math.exp(-dt * 0.7));
      // your sway is its sway; without a sensor it has a small one of its own
      const own = (Math.sin(clock * 1.27) + 0.6 * Math.sin(clock * 2.11 + 1)) * 0.5 * (0.3 + 0.7 * H.lift);
      const want = chest() && sensing() && phase === "work" ? clamp(-M.lat * 0.9, -7, 7) : own;
      H.lean += (want - H.lean) * (1 - Math.exp(-dt * 5));
      if (clock > H.nextLook) { H.lookT = (Math.random() - 0.3) * 1.6; H.nextLook = clock + 5 + Math.random() * 7; }
      H.look += (H.lookT * (1 - H.fold) - H.look) * (1 - Math.exp(-dt * 5));
      if (clock > H.nextBlink) H.nextBlink = clock + 3 + Math.random() * 5;
      H.blink = clamp01(1 - Math.abs(H.nextBlink - clock - 0.12) / 0.12);
      // the leg never stops correcting: small rings when nothing louder is going on
      if (H.lift > 0.9 && !sensing() && clock - lastRing > 4.5) { lastRing = clock; W.ripple(0, LZ, 0.22); }
    }

    /* ---------------- the ending */
    function result() {
      const pick = (f) => stands.filter(f), best = (l) => Math.round(l.reduce((a, x) => Math.max(a, x.best), 0));
      const R = { r: best(pick((x) => x.side === "R" && !x.closed)), l: best(pick((x) => x.side === "L" && !x.closed)), c: best(pick((x) => x.closed)), downs: stands.reduce((a, x) => a + x.downs, 0), steadier: null };
      const stood = stands.reduce((a, x) => a + (x.t || 0), 0);
      R.sensor = chest() && stood > 0 && M.heard > stood * 0.6 && M.quiet < 4;
      const sway = (side) => { const l = pick((x) => x.side === side && x.n > 3); const n = l.reduce((a, x) => a + x.n, 0); return n ? l.reduce((a, x) => a + x.sway, 0) / n : null; };
      const a = sway("R"), b = sway("L");
      if (R.sensor && a != null && b != null) R.steadier = Math.abs(a - b) < 0.15 * Math.max(a, b) ? "same" : a < b ? "R" : "L";
      return R;
    }
    function toAfter() {
      phase = "after"; e = 0; seg = null;
      setHint("");
      surface(line, "");
      ui.round.textContent = "";
      document.documentElement.dataset.riteTap = "";
      later(0.8, fit);
      ui.ctl.innerHTML = "";
      const R = result();
      if (R.sensor || R.downs) { tell(R, null); return; }
      // nobody was listening: the person knows, the phone does not
      later(1, () => say(tx("ask")));
      const w = Math.min(112, (innerWidth - 40) / 3);
      ["a0", "a1", "a2"].forEach((k, i) => {
        const st = ctx.stoneEl({ seed: 3120 + i, w, h: 76, mineral: "river", label: tx(k), fs: 14 });
        ui.ctl.appendChild(st);
        ctx.liveStone(st, () => { if (answer != null) return; answer = i; ui.ctl.innerHTML = ""; tell(R, i); }, { delay: 1 + i * 0.2 });
      });
    }
    function tell(R, ans) {
      const lines = [];
      if (ans == null) {
        lines.push(R.downs ? tx("downs", { n: R.downs }) : tx("none"));
        lines.push(tx("held", { r: R.r, l: R.l }));
        if (R.c) lines.push(tx("heldC", { n: R.c }));
        if (R.steadier) lines.push(tx(`cmp${R.steadier}`));
        if (R.downs) lines.push(tx("fine"));
      } else lines.push(tx(ans ? "fine" : "none"));
      lines.push(tx("bye"));
      lines.forEach((l, i) => later(0.4 + i * 5.5, () => say(l)));
      const known = ans == null;
      history.push({ ts: Date.now(), r: known ? R.r : 0, l: known ? R.l : 0, c: known ? R.c : 0, best: known ? Math.max(R.r, R.l) : 0, downs: known ? R.downs : null, ans, sensor: R.sensor ? 1 : 0, eyes: eyesOff ? "off" : cfg.eyes, program: inProgram ? 1 : 0 });
      ls.set("dsm_bl_v1", history.slice(-60));
      ctx.track("bl_done", { downs: known ? R.downs : -1, ans: ans == null ? -1 : ans, sensor: R.sensor ? 1 : 0 });
      const done = ctx.stoneEl({ seed: 3118, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- per frame */
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.1, dt0);
      clock += dt;
      if (phase === "setup") { styleVerses(dt); if (!starting) return; }
      if (phase === "work") {
        e += dt;
        ctx.addTime(dt);
        while (seg.said < seg.say.length && e >= seg.say[seg.said][0] * seg.s) { const k = seg.say[seg.said++][1]; say(k ? tx(k) : ""); }
        if (cur) {
          cur.t = (cur.t || 0) + dt;
          if (upAgain > 0) upAgain -= dt;
          else if (e > 1.5) run += dt;
        }
        if (e >= seg.s) nextSeg();
      } else if (phase === "after") e += dt;
      glow += ((starting ? 1 : 0) - glow) * (1 - Math.exp(-dt * 0.9));
      viewK += ((starting ? 1 : 0) - viewK) * (1 - Math.exp(-dt * 1.2));
      // the phone at the chest points anywhere; the view stays with the heron
      const dev = SN && SN.hasMotion ? -clamp(SN.pitch, -0.5, 0.6) : 0, tilt = SN && SN.hasMotion ? -clamp(SN.roll, -0.6, 0.6) * 0.85 : 0;
      W.snap("pitch", lerp(0.12, 0.09 - dev, viewK));
      if (chest() && starting) W.snap("tilt", -tilt * viewK);
      if (starting) W.set("camH", 1.0); // the eye of someone at the water's edge, level with the bird
      W.set("chop", lerp(base.chop * 0.5, 0.12, dusk));
      W.set("wind", Math.min(base.wind, 0.2));
      W.set("mist", lerp(Math.min(base.mist, 0.2), 0.55, dusk));
      W.set("dim", dusk * 0.3);
      W.set("rain", 0); W.set("snow", 0);
      live(dt);
      draw();
    };
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      timers.forEach(clearTimeout);
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", fit);
      document.documentElement.dataset.riteTap = "";
      [line, hint, cv].forEach((el) => el.remove());
      W.set("pitch", 0.12);
      W.set("tilt", 0);
      W.set("camH", 1.5);
      W.set("dim", 0);
      ctx.restoreWeather();
      if (window.__bl === api) delete window.__bl;
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      const done = Boolean(completed) && phase === "after";
      cleanup();
      ctx.finish(done);
    }
    // test hooks: a synthetic chest and a way to skip ahead
    const api = {
      destroy: cleanup,
      _begin: begin, _feed: feed, _down: () => footDown("touch"),
      _skip: (i) => { segI = i - 1; nextSeg(); },
      _debug: () => ({ phase, segI, k: seg && seg.k, side: seg && seg.side, closed: closedNow(), e, run, upAgain, downs, eyesOff, stands, H, dev: M.dev, calm: M.calm, mag: M.mag, quiet: M.quiet, sensing: sensing(), plan, result: result() }),
    };
    window.__bl = api;
    renderSetup();
    return api;
  });
})();
