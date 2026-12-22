/* Rite: deep rest, NSDR (catalog: glubokij-otdyh) — «Огни гаснут» / "The lights go out".
 * You lie down, and the lake in front of you is you, drawn in small flames: your head at the near shore, your feet at
 * the horizon, your right side on the right. Part by part a flame goes out on a long out-breath, and that part of the
 * body is let go. When the last one is out the world is dark and nothing is asked of you.
 *   pre   — the lights are lit group by group; each group is heard as it will be heard later (one drop = right,
 *           two drops = left, a low bowl = the middle, a high bowl = the face); then the phone goes face down
 *   enter — three long out-breaths, led by the soft breath sound
 *   scan  — the pass through the body: a mark (which side, how high) → one long out-breath → the flame is out
 *   rest  — the breath goes by itself; once a minute a very quiet low bowl: "still here"
 *   will  — one flame in the chest, the chosen phrase three times (three bowls), then it is let go too
 *   exit  — the lights come back, fingers and toes first; stretch, on the side for 30 s, up slowly
 * Face down the screen is truly black and deaf to touch (a mattress must not press ✕), and the world stops being
 * drawn, so the phone stays cool for twenty minutes. Lift it, and you see which lights are still burning.
 * Without a tilt sensor the screen darkens by itself; a touch lights it for a few seconds.
 * On the belly the accelerometer feels the breath: the flame waits for your own out-breath (at most 7 s).
 * If the phone locks anyway, the web page falls silent; the session goes by the wall clock, so on return it is where
 * it would have been, and says so. Falling asleep is fine: "let me sleep" leaves the ending dark and silent. */
(function () {
  "use strict";
  const ID = "glubokij-otdyh";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const TX = window.DSMRiteText_nsdr || {};

  /* The route (catalog, phase 1). g: group 0 right leg · 1 left leg · 2 trunk · 3 right arm · 4 left arm · 5 face.
   * at: flames of the zone as [u, s]: u 0 crown … 1 soles, s −1 left … +1 right. mid: kept in a short step. */
  const ZONES = [
    { g: 0, at: [[0.97, 0.3]], mid: 1 }, { g: 0, at: [[0.84, 0.29]] }, { g: 0, at: [[0.72, 0.28]] }, { g: 0, at: [[0.62, 0.26]], mid: 1 },
    { g: 1, at: [[0.97, -0.3]], mid: 1 }, { g: 1, at: [[0.84, -0.29]] }, { g: 1, at: [[0.72, -0.28]] }, { g: 1, at: [[0.62, -0.26]], mid: 1 },
    { g: 2, at: [[0.52, 0.17], [0.52, -0.17]] }, { g: 2, at: [[0.455, 0]] }, { g: 2, at: [[0.4, 0.12], [0.4, -0.12]], mid: 1 }, { g: 2, at: [[0.31, 0.19], [0.33, 0], [0.31, -0.19]], mid: 1 },
    { g: 3, at: [[0.56, 0.74]] }, { g: 3, at: [[0.49, 0.71]], mid: 1 }, { g: 3, at: [[0.4, 0.64]] }, { g: 3, at: [[0.27, 0.48]], mid: 1 },
    { g: 4, at: [[0.56, -0.74]] }, { g: 4, at: [[0.49, -0.71]], mid: 1 }, { g: 4, at: [[0.4, -0.64]] }, { g: 4, at: [[0.27, -0.48]], mid: 1 },
    { g: 5, at: [[0.225, 0]] }, { g: 5, at: [[0.165, 0.14], [0.165, -0.14]] }, { g: 5, at: [[0.125, 0]], mid: 1 },
    { g: 5, at: [[0.085, 0.21], [0.085, -0.21]] }, { g: 5, at: [[0.06, 0.08], [0.06, -0.08]], mid: 1 }, { g: 5, at: [[0, 0]] },
  ];
  const CHEST = 11;

  /* The breath of a phone lying on the belly: low-passed gravity on the axis that moves most; the longer half of the
   * swing is the out-breath (same reading as in the body scan). exhale() fires as an out-breath begins. */
  function breathSensor(exhale) {
    const B = { ok: false, rate: 0, offs: [] };
    let lp = null, base = null, last = null, jerk = 0, ext = 0, dir = 0, lastTurn = 0, up = 0, down = 0, starts = [];
    const vr = [0, 0, 0];
    B.feed = (x, y, z, at) => {
      if (x == null || !isFinite(x)) return;
      const now = at != null ? at : performance.now() / 1000;
      const a = [x, y, z];
      if (!lp) { lp = a.slice(); base = a.slice(); }
      if (last) jerk = jerk * 0.95 + Math.hypot(x - last[0], y - last[1], z - last[2]) * 0.05;
      last = a;
      let k = 0;
      for (let i = 0; i < 3; i++) {
        lp[i] += (a[i] - lp[i]) * 0.1;
        base[i] += (lp[i] - base[i]) * 0.004;
        const d = lp[i] - base[i];
        vr[i] = vr[i] * 0.996 + d * d * 0.004;
        if (vr[i] > vr[k]) k = i;
      }
      const sig = lp[k] - base[k], thr = Math.max(0.006, Math.sqrt(vr[k]) * 0.6);
      if (now - lastTurn > 16 || jerk > 0.25) B.ok = false;
      const turn = (top) => {
        const dur = lastTurn ? now - lastTurn : 0;
        if (dur && dur < 12) { if (top) up = up ? up * 0.7 + dur * 0.3 : dur; else down = down ? down * 0.7 + dur * 0.3 : dur; }
        dir = top ? -1 : 1; ext = sig; lastTurn = now;
        if (!up || !down || top !== (down >= up)) return;
        starts.push(now);
        starts = starts.filter((s) => now - s < 60);
        const iv = starts.slice(1).map((s, i) => s - starts[i]).filter((d) => d > 1.8 && d < 16).slice(-6);
        if (iv.length < 3) return;
        B.rate = (60 * iv.length) / iv.reduce((s, d) => s + d, 0);
        B.ok = jerk < 0.25 && B.rate > 3 && B.rate < 30;
        if (B.ok) exhale();
      };
      if (dir >= 0) { if (sig > ext) ext = sig; else if (sig < ext - thr) turn(true); }
      else if (sig < ext) ext = sig; else if (sig > ext + thr) turn(false);
    };
    B.start = () => {
      const h = (ev) => { const g = ev.accelerationIncludingGravity; if (g) B.feed(g.x, g.y, g.z); };
      window.addEventListener("devicemotion", h);
      B.offs.push(() => window.removeEventListener("devicemotion", h));
      const tg = window.Telegram && window.Telegram.WebApp;
      try {
        if (tg && tg.initData && tg.Accelerometer && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0")) {
          tg.Accelerometer.start({ refresh_rate: 60 }, () => {});
          const th = () => B.feed(tg.Accelerometer.x * 9.81, tg.Accelerometer.y * 9.81, tg.Accelerometer.z * 9.81);
          tg.onEvent("accelerometerChanged", th);
          B.offs.push(() => { try { tg.offEvent("accelerometerChanged", th); tg.Accelerometer.stop(); } catch (_) {} });
        }
      } catch (_) {}
    };
    B.stop = () => { B.offs.splice(0).forEach((f) => { try { f(); } catch (_) {} }); };
    return B;
  }
  function askMotion() {
    try {
      const DME = window.DeviceMotionEvent;
      if (DME && typeof DME.requestPermission === "function") DME.requestPermission().catch(() => {});
    } catch (_) {}
  }

  /* ---------------- the flame: two sprites (body, glow), drawn once and only scaled afterwards */
  function sprites() {
    const mk = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); return c; };
    const drop = (g, cx, base, w, h) => {
      g.beginPath();
      g.moveTo(cx, base - h);
      g.bezierCurveTo(cx + w * 0.22, base - h * 0.66, cx + w * 0.5, base - h * 0.42, cx + w * 0.42, base - h * 0.16);
      g.bezierCurveTo(cx + w * 0.34, base, cx - w * 0.34, base, cx - w * 0.42, base - h * 0.16);
      g.bezierCurveTo(cx - w * 0.5, base - h * 0.42, cx - w * 0.22, base - h * 0.66, cx, base - h);
    };
    const flame = mk(64, 128, (g) => {
      const layer = (w, h, blur, stops) => {
        const gr = g.createLinearGradient(0, 120, 0, 120 - h);
        stops.forEach(([o, c]) => gr.addColorStop(o, c));
        g.save(); g.shadowColor = stops[1][1]; g.shadowBlur = blur; g.fillStyle = gr; drop(g, 32, 120, w, h); g.fill(); g.restore();
      };
      // blue where the vapour meets the air, orange mantle, a pale hot core
      layer(34, 108, 9, [[0, "rgba(70,110,220,.35)"], [0.22, "rgba(255,150,60,.75)"], [0.7, "rgba(255,176,84,.8)"], [1, "rgba(255,140,50,0)"]]);
      layer(20, 78, 5, [[0, "rgba(120,110,150,.1)"], [0.3, "rgba(255,226,160,.95)"], [0.75, "rgba(255,240,205,.95)"], [1, "rgba(255,214,140,0)"]]);
    });
    const glow = mk(128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, "rgba(255,186,104,.5)"); gr.addColorStop(0.18, "rgba(255,164,84,.2)"); gr.addColorStop(0.5, "rgba(255,140,64,.055)"); gr.addColorStop(1, "rgba(255,130,60,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    return { flame, glow };
  }

  const STYLE = `
.rite-nd .nd-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-nd .nd-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-nd .nd-foot { position: relative; z-index: 4; }
.nd-say { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 24px;
  font-family: var(--serif); color: var(--ink); text-shadow: 0 1px 12px rgba(0,0,0,.45), var(--shadow-text); font-size: clamp(18px, 5vw, 25px); line-height: 1.34; }
.nd-say div { max-width: 21em; margin: 0 auto; text-wrap: balance; }
.nd-say.small { font-size: clamp(14px, 3.9vw, 17px); font-style: italic; color: var(--ink-soft); }
.nd-lights { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 2; }
.nd-dark { position: fixed; inset: 0; z-index: 30; background: #000; opacity: 0; pointer-events: none; touch-action: none; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const VO = window.DSMVoice;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n && window.DSMi18n.riteText ? window.DSMi18n.riteText(ID, TX, lang) : Object.assign({}, TX.en, TX[lang]);
    const tx = (k, vars) => String(T[k] != null ? T[k] : (TX.en && TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));
    const GROUPS = tx("groups").split("|"), NAMES = tx("zones").split("|");
    const phone = Boolean(window.matchMedia && matchMedia("(pointer: coarse)").matches);
    const reduce = Boolean(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (!document.getElementById("nd-style")) {
      const st = document.createElement("style");
      st.id = "nd-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_nsdr_v1", []);
    const last = history[history.length - 1];
    const hour = new Date().getHours();
    const saved = ls.get("dsm_nsdr_cfg", {});
    const cfg = { len: saved.len === 10 ? 10 : 20, word: clamp(saved.word | 0, 0, 3), voice: Boolean(saved.voice), end: hour >= 21 || hour < 4 ? "sleep" : "wake" };
    if (ctx.programId === "перед-сном") cfg.end = "sleep";
    const CYCLE = { len: [20, 10], end: ["wake", "sleep"], word: [0, 1, 2, 3], voice: [false, true] };
    // only a voice that sounds like a person is ever offered, and never switched on by itself
    const hasVoice = Boolean(VO && VO.good && VO.good(lang));
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_nsdr_demo", 0)) || 0; // recording aid: seconds for the whole session

    let alive = true, ended = false, starting = false, phase = "setup", clock = 0;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    // the session: S = seconds since the start (by the wall clock), events fire once, in order
    let S = 0, wall = 0, plan = null, events = [], ei = 0, silent = false;
    let pending = null;             // a zone waiting for your own out-breath
    let awaySec = 0, afterE = 0, bells = 0, released = false, resting = 0;
    let rate0 = 0, rate1 = 0;
    // the dark
    let dark = 0, down = false, downE = 0, lastTouch = 0, wasDown = false, forcedDown = null;
    let base = null, elev0 = 0.3, shown = "";
    const B = breathSensor(() => { if (pending && phase === "scan") { const p = pending; pending = null; release(p.z); } });

    scr.classList.add("rite", "rite-nd");
    scr.insertAdjacentHTML("beforeend", `
      <div class="nd-top layer">
        <div class="nd-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer nd-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".nd-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(phase === "after"));

    const mk = (tag, cls) => { const el = document.createElement(tag); el.className = cls; document.body.appendChild(el); return el; };
    const line = mk("div", "nd-say"), hint = mk("div", "nd-say small"), cv = mk("canvas", "nd-lights"), veil = mk("div", "nd-dark");
    line.innerHTML = hint.innerHTML = "<div></div>";
    const g2 = cv.getContext("2d");
    const SPR = sprites();
    let dpr = 1;

    /* ---------------- where the body lies: along the water, from the near shore to the horizon */
    const lights = [];
    ZONES.forEach((z, zi) => z.at.forEach(([u, s], k) => lights.push({ zi, u, s, seed: zi * 1.7 + k * 0.9 + 0.3, a: 0, to: 0, sp: 1, out: -99, lean: 0 })));
    function layout() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
      const H = innerHeight, hy = clamp(W.horizonY(), H * 0.2, H * 0.5);
      const half = Math.min(innerWidth * 0.42, H * 0.36);
      for (const l of lights) {
        const y = lerp(H * 0.79, hy + H * 0.035, Math.pow(l.u, 0.86));
        const near = clamp01((y - hy) / (H * 0.79 - hy));
        const c = W.screenToWater(innerWidth / 2 + l.s * half * lerp(0.4, 1, near), y);
        l.p = c || [0, 6];
        l.near = near;
      }
      line.style.top = `${Math.round(clamp(hy - 112, 64, H * 0.34))}px`;
      hint.style.top = `${Math.round(clamp(hy - 112, 64, H * 0.34) + 66)}px`;
    }

    /* ---------------- words */
    function put(el, text) {
      text = text || "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      const d = el.firstChild;
      const show = () => {
        d.textContent = el.dataset.t;
        if (el === line) hint.style.top = `${Math.round(line.getBoundingClientRect().bottom + 6)}px`;
        if (el.dataset.t && d.animate) d.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 1300, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
      if (!d.textContent || !d.animate) { show(); return; }
      const out = d.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-14px) scale(1.03)", filter: "blur(6px)" }], { duration: 650, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => { out.cancel(); if (alive) show(); };
    }
    const say = (text) => { if (!silent || !text) put(line, text); };
    const note = (text) => { if (!silent || !text) put(hint, text); };

    /* ---------------- sound: drops for the sides, bowls for the middle and the face, breath for letting go */
    const on = () => ctx.soundOn() && AC;
    function drop(f, pan, gain, delay) {
      if (silent || !on() || !AC.getContext) return;
      const c = AC.getContext();
      if (!c) return;
      const t0 = c.currentTime + 0.02 + (delay || 0);
      const out = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
      if (out.pan) out.pan.value = pan;
      out.connect(c.destination);
      // a drop into still water: the bubble's pitch rises as it closes, then two far answers from the shore
      [[0, 1], [0.31, 0.26], [0.67, 0.1]].forEach(([d, k]) => {
        const o = c.createOscillator(), g = c.createGain(), t = t0 + d;
        o.type = "sine";
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 1.55, t + 0.07);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(gain * k, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
        o.connect(g); g.connect(out);
        o.start(t); o.stop(t + 0.27);
      });
      setTimeout(() => { try { out.disconnect(); } catch (_) {} }, 2500 + (delay || 0) * 1000);
    }
    const bowl = (f, gain, dur) => { if (!silent && on() && AC.playCue) AC.playCue(f, dur || 0.3, gain); };
    const breath = (inhale, dur, level, pan) => { if (!silent && on() && AC.playBreath) AC.playBreath({ inhale, dur, level, warmth: 0.68, even: !inhale, fill: 0.92, pan: pan || 0 }); };
    const buzz = (...list) => { if (silent) return; list.forEach((k, i) => setTimeout(() => alive && SN.haptic(k), i * 210)); };
    const PAN = [0.6, -0.6, 0, 0.6, -0.6, 0];
    /** which part: one drop = right, two = left, low bowl = the middle, high bowl = the face; higher pitch = further up */
    function mark(g, k, loud) {
      const up = Math.pow(2, k / 7), v = loud || 1;
      if (g === 2) { bowl(250 * up, 0.026 * v, 0.24); buzz("medium"); }
      else if (g === 5) { bowl(560 * up, 0.018 * v, 0.2); buzz("light"); }
      else {
        const left = g === 1 || g === 4, f = (g < 2 ? 430 : 610) * up;
        drop(f, PAN[g], 0.05 * v);
        if (left) drop(f, PAN[g], 0.05 * v, 0.26);
        buzz(...(left ? ["soft", "soft"] : ["soft"]));
      }
    }

    /* ---------------- the opening: the practice rises out of the lake */
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    function optWord(key) {
      const v = cfg[key];
      const label = key === "len" ? tx("mins", { n: v }) : key === "end" ? tx(`end_${v}`) : key === "word" ? tx(`w${v}`) : tx(v ? "voice_on" : "voice_off");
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
      const p = (k) => v("", `<p>${esc(typo(tx(k)))}</p>`);
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx("sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${p("v1")}${p("v2")}${p(phone ? "v3" : "v3pc")}${p("v4")}
        ${v("wv-safe", `<p>${esc(typo(tx("safe")))}</p>`)}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${inProgram ? "" : `${optWord("len")} · `}${esc(tx("endLead"))} ${optWord("end")}</p>
          <p>${esc(tx("wordLead"))} ${optWord("word")}</p>${hasVoice ? `<p>${optWord("voice")}</p>` : ""}
          ${phone && !("wakeLock" in navigator) ? `<p class="wv-note">${esc(typo(tx("nolock")))}</p>` : ""}`)}
        ${last ? v("", `<p class="wv-quiet">${esc(tx("last", { when: whenText(last.ts), m: Math.max(1, Math.round(last.sec / 60)) }))}</p>`) : ""}
        ${v("wv-noise", `<p>${esc(typo(tx("noise")))}</p><div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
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
      ui.verses.classList.add("nd-gone");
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
      const go = ctx.stoneEl({ seed: 3407, w: 150, h: 84, mineral: "basalt", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      go.addEventListener("pointerup", askMotion, { once: true }); // iOS asks only inside a real tap
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- the plan (catalog: 1 · 10 · 5 · 2 · 2 min), fitted to the chosen length or the program step */
    function makePlan() {
      const total = demo || ctx.stepSec || cfg.len * 60;
      const pre = Math.min(24, total * 0.2);
      const rest = total - pre;
      const sleep = cfg.end === "sleep";
      const enter = clamp((rest * 36) / 1176, Math.min(30, rest * 0.2), 40);
      const k = (rest - enter) / 1140;
      const P = { total, pre, enter, scan: 600 * k, rest: (sleep ? 540 : 300) * k, will: sleep ? 0 : 120 * k, exit: sleep ? 0 : 120 * k, sleep };
      P.tEnter = pre; P.tScan = P.tEnter + enter; P.tRest = P.tScan + P.scan; P.tWill = P.tRest + P.rest; P.tExit = P.tWill + P.will; P.tEnd = P.tExit + P.exit;
      // how fine the pass is: every zone, two per limb, or the six groups — never faster than an out-breath allows
      const span = P.scan * 0.9;
      const all = ZONES.map((_, i) => i);
      let set = all;
      if (span / 26 < 8) set = all.filter((i) => ZONES[i].mid);
      if (span / set.length < 6) set = [3, 7, 11, 15, 19, 25];
      P.steps = set.map((z, i) => ({ z, i, from: i ? set[i - 1] + 1 : 0 }));
      P.steps[P.steps.length - 1].to = 25;
      P.steps.forEach((s) => { if (s.to == null) s.to = s.z; });
      P.per = span / P.steps.length;
      P.air = clamp(P.per * 0.5, 2.6, 6.5);
      P.coarse = P.steps.length === 6;
      return P;
    }
    function schedule() {
      const P = plan, ev = [];
      const at = (t, fn) => ev.push({ t, fn });
      // the lights are lit, and each group is heard as it will be heard later
      const gs = (P.pre * 0.62) / 6;
      for (let g = 0; g < 6; g++) at(g * gs + 0.6, () => { say(GROUPS[g]); mark(g, g === 2 || g === 5 ? 1 : 0, 1.3); light((z) => z.g === g, 1, 0.9); });
      at(P.pre * 0.68, () => { say(tx(phone ? "lay" : "layPc")); note(phone ? tx("lay2") : ""); });
      // three out-breaths longer than the in-breath
      const cyc = P.enter / 3;
      at(P.tEnter, () => { setPhase("enter"); note(""); });
      for (let n = 0; n < 3; n++) {
        at(P.tEnter + n * cyc, () => { say(tx("in")); breath(true, cyc * 0.36, 0.2); buzz("light"); });
        at(P.tEnter + (n + 0.38) * cyc, () => { say(tx(["ex1", "ex2", "ex3"][n])); breath(false, cyc * 0.58, 0.24); });
      }
      at(P.tScan, () => { setPhase("scan"); rate0 = B.ok ? B.rate : 0; });
      P.steps.forEach((s) => at(P.tScan + s.i * P.per + 0.4, () => zone(s)));
      at(P.tScan + P.scan * 0.9 + 1, () => { flush(); shown = ""; light(() => true, 0, 0.6); say(tx("all")); bowl(196, 0.03, 0.36); ember = 1; });
      at(P.tRest, () => { setPhase("rest"); note(""); say(tx("q1")); });
      ["q2", "q3", "q4"].forEach((k, i) => at(P.tRest + P.rest * (0.16 + i * 0.2), () => say(tx(k))));
      at(P.tRest + P.rest * 0.78, () => say(""));
      for (let t = 60; t < P.rest * (P.sleep ? 0.6 : 0.95); t += 60) at(P.tRest + t, () => { bowl(174, 0.011, 0.3); });
      if (!P.sleep) {
        at(P.tWill, () => { setPhase("will"); say(tx("wl1")); light((z, i) => i === CHEST, 0.9, 0.35); rate1 = B.ok ? B.rate : 0; });
        [0.16, 0.34, 0.52].forEach((k) => at(P.tWill + P.will * k, () => { say(cfg.word < 3 ? tx(`w${cfg.word}`) : tx("own")); bowl(330, 0.03, 0.34); buzz("soft"); beat = 1; }));
        at(P.tWill + P.will * 0.72, () => { say(tx("wl2")); breath(false, 6, 0.2); light((z, i) => i === CHEST, 0, 0.25); });
        at(P.tExit, () => {
          setPhase("exit"); AMB.duck(0.35);
          say(tx("x1")); breath(true, 4.5, 0.22);
          light((z, i) => [0, 4, 12, 13, 16, 17].includes(i), 1, 0.5);
          drop(560, 0.6, 0.045, 1); drop(560, -0.6, 0.045, 1.6); drop(760, 0.6, 0.045, 2.4); drop(760, -0.6, 0.045, 3); buzz("soft", "soft", "light", "light");
        });
        at(P.tExit + P.exit * 0.24, () => { say(tx("x2")); breath(true, 4, 0.22); bowl(392, 0.03, 0.3); light((z) => z.g !== 2 && z.g !== 5, 1, 0.4); });
        at(P.tExit + P.exit * 0.48, () => { say(tx("x3")); bowl(440, 0.034, 0.3); buzz("light", "light"); light((z) => z.g === 2, 1, 0.4); });
        at(P.tExit + P.exit * 0.8, () => { say(tx("x4")); bowl(523, 0.036, 0.3); buzz("medium"); light(() => true, 1, 0.4); });
      } else at(P.tRest + P.rest * 0.9, () => { rate1 = B.ok ? B.rate : 0; });
      at(P.tEnd, toAfter);
      events = ev.sort((a, b) => a.t - b.t);
      ei = 0;
    }

    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      ls.set("dsm_nsdr_cfg", { len: cfg.len, word: cfg.word, voice: cfg.voice });
      dissolveVerses();
      ui.ctl.innerHTML = "";
      document.documentElement.dataset.riteTap = "1";
      const P = W.params, pick = (k, d) => (P[k + "T"] != null ? P[k + "T"] : P[k] != null ? P[k] : d);
      base = { chop: clamp(pick("chop", 0.5), 0.2, 1), wind: clamp(pick("wind", 0.3), 0.05, 1) };
      elev0 = W.sunDirection().elev;
      B.start();
      plan = makePlan();
      schedule();
      ctx.track("nsdr_start", { len: Math.round(plan.total / 60), end: cfg.end, program: inProgram ? 1 : 0 });
      setTimeout(() => { if (!alive) return; layout(); setPhase("pre"); S = 0; wall = Date.now(); lastTouch = clock; }, 1000);
    }
    const ROUND = { enter: "r1", scan: "r2", rest: "r3", will: "r4", exit: "r5" };
    function setPhase(p) { phase = p; pending = null; ui.round.textContent = ROUND[p] ? tx(ROUND[p]) : ""; }

    /* ---------------- the lights themselves */
    let ember = 0, beat = 0;
    function light(test, to, sp) {
      lights.forEach((l) => { if (test(ZONES[l.zi], l.zi) && l.to !== to) { l.to = to; l.sp = sp; if (!to && l.a > 0.05) { l.out = clock; l.lean = (l.s >= 0 ? 1 : -1) * (0.7 + 0.3 * Math.sin(l.seed)); } } });
    }
    let current = null;
    function zone(s) {
      flush();
      current = s;
      const z = ZONES[s.z];
      const k = plan.coarse ? 1 : s.z - ZONES.findIndex((q) => q.g === z.g);
      if (silent) { release(s); return; }
      shown = plan.coarse ? GROUPS[z.g] : NAMES[s.z];
      say(shown);
      if (s.i === 1) note(tx("how")); else if (s.i === 3) note("");
      mark(z.g, k);
      if (cfg.voice && hasVoice) VO.say(shown, lang, { rate: 0.82, volume: 0.6, force: true });
      pending = { z: s, at: S + (cfg.voice ? 2.4 : 1.6), until: S + Math.min(7, plan.per * 0.45) };
    }
    /** one long out-breath from that side of the body, and the flame is out */
    function release(s) {
      const g = ZONES[s.z].g;
      breath(false, plan.air, 0.2, PAN[g] * 0.7);
      light((z, i) => i >= s.from && i <= s.to, 0, 1 / (plan.air * 0.7));
      if (!silent && !down) { const l = lights.find((q) => q.zi === s.z); if (l && l.p) W.ripple(l.p[0], l.p[1], 0.22); }
    }
    function flush() { if (pending) { const p = pending; pending = null; release(p.z); } }

    function draw(dt) {
      const w = innerWidth, h = innerHeight;
      g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      g2.clearRect(0, 0, w, h);
      g2.lineCap = "round";
      ember = Math.max(0, ember - dt / 7);
      beat = Math.max(0, beat - dt / 4);
      for (const l of lights) {
        l.a = l.a < l.to ? Math.min(l.to, l.a + dt * l.sp) : Math.max(l.to, l.a - dt * l.sp);
        const age = clock - l.out;
        if (!l.p || (l.a < 0.004 && age > 9 && ember < 0.01)) continue;
        const q = W.waterToScreen(l.p[0], 0, l.p[1]);
        if (!q || q[0] < -60 || q[0] > w + 60 || q[1] > h + 60) continue;
        const [x, y] = q;
        const size = lerp(9, 20, Math.pow(l.near, 0.8)) * clamp(h / 700, 0.9, 1.35);
        // a flame never repeats itself: three incommensurate slow waves, calmer with "reduce motion"
        const fl = reduce ? 0 : Math.sin(clock * 5.1 + l.seed * 9) * 0.05 + Math.sin(clock * 8.7 + l.seed * 4) * 0.03 + Math.sin(clock * 1.3 + l.seed) * 0.05;
        const going = l.to < l.a ? 1 - l.a : 0;
        const a = l.a * (1 + (l.zi === CHEST ? beat * 0.25 : 0));
        if (a > 0.004) {
          const H = size * (0.35 + 0.65 * Math.sqrt(a)) * (1 + fl), Wd = size * 0.5 * (0.6 + 0.4 * a);
          const lean = l.lean * going * 0.75 + fl * 0.35;
          g2.globalCompositeOperation = "lighter";
          const R = size * (2.7 + fl);
          g2.globalAlpha = Math.min(1, a) * 0.85;
          g2.drawImage(SPR.glow, x - R, y - H * 0.5 - R, R * 2, R * 2);
          // the light lies down on the water and breaks into short pieces
          for (let i = 0; i < 5; i++) {
            const d = (i + 0.5) / 5, ry = y + 2 + d * size * 1.9;
            const sway = Math.sin(clock * 1.7 + l.seed * 3 + i * 1.9) * size * 0.11 * (0.4 + d);
            const rw = Wd * (0.75 + 0.55 * d) * (0.8 + 0.2 * Math.sin(clock * 2.3 + i * 2.2 + l.seed));
            g2.globalAlpha = Math.min(1, a) * 0.42 * (1 - d) * (1 - d * 0.3);
            g2.fillStyle = "rgb(255,176,96)";
            g2.beginPath(); g2.ellipse(x + sway, ry, rw * 0.5, size * 0.085, 0, 0, Math.PI * 2); g2.fill();
          }
          g2.globalCompositeOperation = "source-over";
          // the wax that carries it
          g2.globalAlpha = clamp01(a * 1.6) * 0.55;
          g2.fillStyle = "rgb(74,44,26)";
          g2.beginPath(); g2.ellipse(x, y + size * 0.03, size * 0.24, size * 0.075, 0, 0, Math.PI * 2); g2.fill();
          g2.globalCompositeOperation = "lighter";
          g2.save();
          g2.translate(x, y);
          g2.transform(1, 0, -lean, 1, 0, 0);
          g2.globalAlpha = clamp01(a * 1.5);
          g2.drawImage(SPR.flame, -Wd * 0.94, -H * 1.0, Wd * 1.88, H * 1.06);
          g2.restore();
        }
        g2.globalCompositeOperation = "source-over";
        // the wick keeps a red point for a moment; a thread of smoke leaves it
        const hot = Math.max(l.out > 0 && l.to === 0 ? clamp01(1 - (age - 1.5) / 4.5) * clamp01(1 - l.a) : 0, ember * 0.5 * (l.to === 0 ? 1 : 0));
        if (hot > 0.01) {
          g2.globalAlpha = hot * 0.9;
          g2.fillStyle = "rgb(255,96,42)";
          g2.beginPath(); g2.arc(x, y - size * 0.1, Math.max(0.7, size * 0.05), 0, Math.PI * 2); g2.fill();
        }
        if (l.out > 0 && l.to === 0 && age > 1 && age < 8.5) {
          const u = (age - 1) / 7.5, rise = size * (0.7 + 4.4 * ease(u * 0.75));
          g2.globalAlpha = Math.sin(Math.PI * Math.pow(u, 0.6)) * 0.16;
          g2.strokeStyle = "rgb(214,220,232)";
          g2.lineWidth = Math.max(0.8, size * (0.05 + u * 0.16));
          g2.beginPath();
          for (let i = 0; i <= 14; i++) {
            const v = i / 14, sx = x + Math.sin(v * 4.2 + l.seed * 5 - age * 1.1) * size * 0.34 * v * (0.4 + u) + v * v * size * 0.5 * l.lean;
            if (i) g2.lineTo(sx, y - size * 0.1 - v * rise); else g2.moveTo(sx, y - size * 0.1);
          }
          g2.stroke();
        }
      }
      g2.globalAlpha = 1;
      g2.globalCompositeOperation = "source-over";
    }

    /* ---------------- touch: in the dark a touch only shows the lights */
    const onTouch = () => { lastTouch = clock; };
    veil.addEventListener("pointerdown", (ev) => { ev.preventDefault(); if (!down) lastTouch = clock; });
    scr.addEventListener("pointerdown", onTouch);
    window.addEventListener("keydown", onTouch);
    window.addEventListener("resize", layout);

    function stepDark(dt) {
      const nd = forcedDown != null ? forcedDown : Boolean(SN.hasMotion && SN.elev > 1.15);
      downE = nd === down ? 0 : downE + dt;
      if (downE > (nd ? 0.7 : 0.35)) {
        down = nd; downE = 0;
        if (down) { wasDown = true; if (phase !== "after") note(""); buzz("soft"); }
        else { lastTouch = clock; if (phase === "scan" && shown) say(shown); }
      }
      let want = 0;
      if (down) want = 1;
      else if (["scan", "rest", "will"].includes(phase) && clock - lastTouch > (phone ? 14 : 30)) want = phone ? 0.93 : 0.4;
      else if (phase === "after" && plan.sleep && clock - lastTouch > 20) want = phone ? 1 : 0.6;
      dark += clamp(want - dark, -dt * 1.4, dt * (down ? 1.6 : 0.3));
      veil.style.opacity = dark.toFixed(3);
      veil.style.pointerEvents = dark > 0.25 ? "auto" : "none";
      // nobody looks at a black screen: the world is not drawn, the phone stays cool
      if (W.sleep) W.sleep(dark > 0.995);
    }

    /* ---------------- per frame */
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.1, dt0);
      clock += dt;
      if (phase === "setup") { styleVerses(dt); return; }
      const now = Date.now();
      let real = clamp((now - wall) / 1000, 0, 86400);
      wall = now;
      stepDark(dt);
      if (phase !== "after") {
        // the page slept (screen lock, another app): the rest went on by the wall clock, only the guide was silent
        if (real > 3) {
          const room = Math.max(0, (plan.sleep ? plan.tEnd : plan.tExit) - S - 0.5);
          const jump = Math.min(real, S < plan.tExit || plan.sleep ? room : 0);
          awaySec += real;
          silent = true; S += jump; run(); silent = false;
          lastTouch = clock;
          if (phase === "scan" && current) { shown = plan.coarse ? GROUPS[ZONES[current.z].g] : NAMES[current.z]; say(shown); }
          else if (phase === "rest") say(tx("q1"));
          note(tx("away", { m: Math.max(1, Math.round(real / 60)) }));
          awayNote = clock;
          real = 0;
        }
        S += real;
        resting += real;
        ctx.addTime(real);
        run();
      } else afterFrame(dt);
      if (awayNote && clock - awayNote > 9) { awayNote = 0; note(""); }
      if (pending && S >= pending.at && (!B.ok || S >= pending.until)) flush();

      // evening comes down with the lights and goes away when they return
      const P = plan;
      const fall = ease(S / (P.tEnter + 6)), deep = ease((S - P.tScan) / P.scan);
      const back = P.sleep ? 0 : ease((S - P.tExit) / Math.max(1, P.exit));
      const night = Math.min(elev0, lerp(-0.1, -0.26, deep));
      W.params.sunOverride = lerp(lerp(elev0, night, fall), Math.min(elev0, 0.05), back);
      W.set("dim", lerp(0.1 * fall + 0.42 * deep, 0.08, back));
      W.set("chop", lerp(lerp(base.chop, 0.2, fall), 0.03, deep) + back * 0.12);
      W.set("wind", lerp(lerp(base.wind, 0.14, fall), 0.03, deep) + back * 0.1);
      W.set("rain", 0); W.set("snow", 0);
      const hush = P.sleep && phase === "after" ? 1 : lerp(lerp(0.35, 0.6, fall), 0.82, deep) - back * 0.5;
      if (Math.abs(hush - lastHush) > 0.02) { lastHush = hush; AMB.duck(hush); }
      if (dark < 0.995) draw(dt); else lights.forEach((l) => { l.a = l.to; });
    };
    let awayNote = 0, lastHush = -1;
    // silent = the events still happen, but nothing is said or played
    function run() { while (alive && ei < events.length && events[ei].t <= S) events[ei++].fn(); }
    W.onFrame(frame);

    /* ---------------- the end: one stone; if you are asleep, nobody shouts */
    const LINES = [];
    function toAfter() {
      if (phase === "after") return;
      setPhase("after");
      afterE = 0;
      document.documentElement.dataset.riteTap = "";
      lastTouch = clock;
      const sec = Math.round(S);
      LINES.push(tx(plan.sleep ? "aSleep" : "a1"));
      if (rate0 && rate1) LINES.push(tx("a2", { a: Math.round(rate0), b: Math.round(rate1) }));
      if (!plan.sleep) LINES.push(tx("aCare"));
      history.push({ ts: Date.now(), sec, end: cfg.end, down: wasDown ? 1 : 0, away: Math.round(awaySec), rate: rate0 && rate1 ? [Math.round(rate0), Math.round(rate1)] : null });
      ls.set("dsm_nsdr_v1", history.slice(-60));
      ctx.track("nsdr_done", { sec, end: cfg.end, down: wasDown ? 1 : 0, away: Math.round(awaySec) });
      B.stop();
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 3408, w: 150, h: 84, mineral: "basalt", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      if (!plan.sleep) SN.haptic("success");
    }
    let readE = 0;
    function afterFrame(dt) {
      afterE += dt;
      if (!down && dark < 0.5) { readE += dt; const i = Math.floor(readE / 7); if (i < LINES.length) say(LINES[i]); }
      // still lying with the phone face down: three soft bowls, then silence
      if (!plan.sleep && down && bells < 3 && afterE > [30, 75, 140][bells]) { bells++; bowl(440, 0.03 + bells * 0.006, 0.34); buzz("light", "light"); }
      if (!released && afterE > (plan.sleep ? 20 : 200)) { released = true; if (AC && AC.releaseWakeLock) AC.releaseWakeLock(); }
    }

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      if (W.sleep) W.sleep(false);
      window.removeEventListener("keydown", onTouch);
      window.removeEventListener("resize", layout);
      document.documentElement.dataset.riteTap = "";
      B.stop();
      if (cfg.voice && hasVoice) VO.cancel();
      [line, hint, cv, veil].forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide(0.6);
      W.set("dim", 0);
      ctx.restoreWeather();
      // the real sky comes back slowly, not with a jump
      if (W.params.sunOverride != null) {
        const from = W.params.sunOverride;
        let k = 0;
        const back = (dt) => {
          k += dt / 7;
          if (W.params.sunOverride == null || k >= 1) { W.params.sunOverride = null; W.offFrame(back); return; }
          W.params.sunOverride = lerp(from, elev0, ease(k));
        };
        W.onFrame(back);
      }
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }
    renderSetup();
    // test hooks: lay the phone down, jump along the session, feed a breath without a phone
    return {
      destroy: cleanup,
      _debug: () => ({ phase, S, plan, down, dark, shown, lit: lights.filter((l) => l.to > 0).length, breath: { ok: B.ok, rate: B.rate }, awaySec, resting, ei, n: events.length }),
      _down: (v) => { forcedDown = v; },
      _to: (t) => { silent = true; while (alive && ei < events.length && events[ei].t < t) events[ei++].fn(); S = t; silent = false; lastTouch = clock; },
      _away: (sec) => { wall -= sec * 1000; },
      _feed: B.feed,
    };
  });
})();
