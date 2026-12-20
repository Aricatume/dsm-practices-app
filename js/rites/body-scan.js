/* Rite: Body scan (catalog: skanirovanie-tela).
 * The lake is your body lying in front of you: the water at your feet on the screen is the crown,
 * the horizon is the soles. A warm band of evening light moves across the water zone by zone,
 * from you to the horizon. Right side of the body = right side of the lake (looking down along yourself).
 * A tap anywhere = "something is here": a warm glint stays on the water at that zone.
 * A finger resting on the water = "stay here a little longer": the light waits.
 * At the end the whole lake glows evenly (the whole body at once), then the light sinks and
 * the glints remain: today's constellation of the body. No numbers, no race. */
(function () {
  "use strict";
  const ID = "skanirovanie-tela";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };

  // u: 0 crown … 1 soles; s: −1 left … +1 right; shape: band | pool | pair | fingers | spine | all
  // w: seconds in the 10-minute version; v5: kept in the 5-minute version; b: block for the 3-minute version
  const Z = [
    ["crown", 0.0, 0, "band", 14, 1, "head"], ["skull", 0.02, 0, "band", 12, 0, "head"], ["brow", 0.04, 0, "band", 12, 0, "head"],
    ["lids", 0.055, 0, "band", 12, 0, "head"], ["eyes", 0.06, 0, "band", 12, 1, "head"], ["temples", 0.065, 0, "pair", 12, 0, "head"],
    ["ears", 0.07, 0, "pair", 12, 0, "head"], ["nose", 0.075, 0, "band", 12, 1, "head"], ["jaw", 0.09, 0, "band", 12, 1, "head"],
    ["mouth", 0.085, 0, "band", 12, 0, "head"],
    ["nape", 0.11, 0, "band", 20, 1, "arms"], ["throat", 0.12, 0, "band", 20, 0, "arms"], ["shoulders", 0.16, 0, "pair", 20, 1, "arms"],
    ["armR", 0.3, 1, "pool", 20, 1, "arms"], ["handR", 0.47, 1, "pool", 20, 0, "arms"], ["fingersR", 0.5, 1, "fingers", 20, 0, "arms"],
    ["armL", 0.3, -1, "pool", 20, 1, "arms"], ["handL", 0.47, -1, "pool", 20, 0, "arms"], ["fingersL", 0.5, -1, "fingers", 20, 0, "arms"],
    ["chest", 0.24, 0, "band", 20, 1, "torso"], ["ribs", 0.29, 0, "pair", 20, 0, "torso"], ["belly", 0.38, 0, "band", 20, 1, "torso"],
    ["lowback", 0.43, 0, "band", 20, 0, "torso"], ["upperback", 0.22, 0, "band", 20, 0, "torso"], ["spine", 0.3, 0, "spine", 20, 1, "torso"],
    ["pelvis", 0.5, 0, "band", 24, 1, "legs"], ["legR", 0.7, 0.45, "pool", 24, 1, "legs"], ["footR", 0.96, 0.45, "pool", 24, 0, "legs"],
    ["legL", 0.7, -0.45, "pool", 24, 1, "legs"], ["footL", 0.96, -0.45, "pool", 24, 1, "legs"],
  ];
  const BLOCKS = { head: [0.05, 0, "band"], arms: [0.3, 0, "arms"], torso: [0.33, 0, "band"], legs: [0.75, 0, "band"] };
  const ZONE = Object.fromEntries(Z.map((z) => [z[0], { key: z[0], u: z[1], s: z[2], shape: z[3], w: z[4], v5: z[5], b: z[6] }]));


  /* The phone lying on the chest (or on the bed by the shoulder) feels the breath through the accelerometer:
   * the chest's rise tilts it slightly, so gravity moves between its axes by a few hundredths of g.
   * We low-pass each axis, remove the slow drift, follow the axis that moves most and find turning points.
   * Which turning point ends the out-breath is told by timing: the out-breath is the longer half. */
  function breathSensor(hooks) {
    const B = { ok: false, rate: 0, inStill: false, offs: [] };
    let lp = null, base = null, vr = [0, 0, 0], ext = 0, dir = 0, lastTurn = 0, lastRaw = null, jerk = 0;
    let upDur = 0, downDur = 0, exhaleEnds = [], startedAt = 0;
    const feed = (x, y, z) => {
      const now = performance.now() / 1000;
      if (!startedAt) startedAt = now;
      const a = [x, y, z];
      if (!lp) { lp = a.slice(); base = a.slice(); }
      if (lastRaw) jerk = jerk * 0.95 + Math.hypot(x - lastRaw[0], y - lastRaw[1], z - lastRaw[2]) * 0.05;
      lastRaw = a;
      let k = 0;
      for (let i = 0; i < 3; i++) {
        lp[i] += (a[i] - lp[i]) * 0.1;
        base[i] += (lp[i] - base[i]) * 0.004;
        const d = lp[i] - base[i];
        vr[i] = vr[i] * 0.996 + d * d * 0.004;
        if (vr[i] > vr[k]) k = i;
      }
      const sig = lp[k] - base[k];
      const thr = Math.max(0.004, Math.sqrt(vr[k]) * 0.6);
      B.inStill = jerk < 0.25; // a hand holding the phone shakes far more than a breathing chest
      if (dir >= 0) {
        if (sig > ext) ext = sig;
        else if (sig < ext - thr) turn(now, "top");
      } else {
        if (sig < ext) ext = sig;
        else if (sig > ext + thr) turn(now, "bottom");
      }
      function turn(at, kind) {
        const dur = lastTurn ? at - lastTurn : 0;
        if (kind === "top") { if (dur) upDur = upDur ? upDur * 0.7 + dur * 0.3 : dur; dir = -1; }
        else { if (dur) downDur = downDur ? downDur * 0.7 + dur * 0.3 : dur; dir = 1; }
        ext = sig;
        lastTurn = at;
        if (!upDur || !downDur) return;
        const exhaleIsDown = downDur >= upDur;
        const endsExhale = (kind === "bottom") === exhaleIsDown;
        if (endsExhale) {
          exhaleEnds.push(at);
          exhaleEnds = exhaleEnds.filter((x2) => at - x2 < 60);
          const iv = exhaleEnds.slice(1).map((x2, i) => x2 - exhaleEnds[i]).filter((d) => d > 1.8 && d < 16);
          if (iv.length >= 2) {
            const mean = iv.slice(-6).reduce((s2, d) => s2 + d, 0) / Math.min(6, iv.length);
            B.rate = 60 / mean;
            B.ok = B.inStill && B.rate > 3 && B.rate < 30;
          }
          if (B.ok && hooks.exhaleEnd) hooks.exhaleEnd();
        } else if (B.ok && hooks.inhaleTop) hooks.inhaleTop();
      }
    };
    B.start = async () => {
      try {
        const DME = window.DeviceMotionEvent;
        if (DME && typeof DME.requestPermission === "function") {
          const r = await DME.requestPermission();
          if (r !== "granted") return false;
        }
      } catch (_) { /* Telegram path below */ }
      const h = (ev) => { const g = ev.accelerationIncludingGravity; if (g && g.x != null) feed(g.x, g.y, g.z); };
      window.addEventListener("devicemotion", h);
      B.offs.push(() => window.removeEventListener("devicemotion", h));
      const tg = window.Telegram && window.Telegram.WebApp;
      try {
        if (tg && tg.initData && tg.Accelerometer && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0")) {
          tg.Accelerometer.start({ refresh_rate: 60 }, () => {});
          const th = () => feed(tg.Accelerometer.x, tg.Accelerometer.y, tg.Accelerometer.z);
          tg.onEvent("accelerometerChanged", th);
          B.offs.push(() => { try { tg.offEvent("accelerometerChanged", th); tg.Accelerometer.stop(); } catch (_) {} });
        }
      } catch (_) {}
      return true;
    };
    B.stop = () => { B.offs.splice(0).forEach((f) => { try { f(); } catch (_) {} }); };
    B.feed = feed; // for tests
    return B;
  }

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc, t } = ctx;
    const tx = (k, v) => t(`scan.${k}`, v);
    const zname = (k) => t(`scan.z.${k}`);
    const lenName = (n) => t(`scan.len${n}`);
    const demo = Number(ls.get("dsm_scan_demo", 0)) || 0; // recording aid: seconds for the whole scan
    const cfg = Object.assign({ len: 10 }, ls.get("dsm_scan_cfg", {}));
    const history = ls.get("dsm_scan_v1", []);
    const last = history[history.length - 1];
    let planLen = 10, curRise = null, exhaleSeen = false, waitE = 0, glow = 0, rate0 = 0, paused = false;
    const sleepy = ctx.programId === "перед-сном";
    const BR = breathSensor({ exhaleEnd: () => { exhaleSeen = true; }, inhaleTop: () => { glow = 1; const a = plan[zi] ? spot(0, 0) : null; if (a && phase !== "setup") W.ripple(a.x, a.z, 0.25); } });
    window.__dsmScan = BR;
    let alive = true, phase = "setup", e = 0, zi = -1, ze = 0, plan = [], hold = false, holdT = 0, stayShown = false;
    const felt = new Set();
    const glints = [];

    scr.classList.add("rite", "rite-scan");
    scr.insertAdjacentHTML("beforeend", `
      <div class="scan-top layer"><div class="scan-kick meta-air"></div>
        <button class="rite-x" type="button" aria-label="✕">✕</button></div>
      <div class="scan-verses"></div>
      <div class="rite-center scan-center" style="opacity:0"><div class="rite-word"></div><div class="rite-hint"></div></div>
      <div class="run-foot layer scan-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { kick: $(".scan-kick"), verses: $(".scan-verses"), center: $(".scan-center"), word: $(".rite-word"), hint: $(".rite-hint"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));
    const layer = document.createElement("div");
    layer.className = "scan-layer";
    document.body.appendChild(layer);

    /* ---------- geometry: body coordinate → water (camera space) */
    function spot(u, s) {
      const H = innerHeight, Wd = innerWidth;
      const hy = W.horizonY();
      const y = lerp(H * 0.84, hy + H * 0.04, Math.pow(clamp(u, 0, 1), 0.8));
      const c = W.screenToWater(Wd / 2, y);
      if (!c) return { x: 0, z: 8, y };
      const e2 = W.screenToWater(Wd / 2 + Wd * 0.34, y);
      const half = e2 ? Math.abs(e2[0] - c[0]) : 2;
      return { x: c[0] + s * half, z: c[1], y, half };
    }

    /* ---------- words rise where the light is, with a refracted twin under the waterline */
    function rise(text, y, life = 4.2, cls = "") {
      const el = document.createElement("div");
      el.className = `scan-rise ${cls}`;
      el.innerHTML = `<b>${esc(text)}</b><i aria-hidden="true">${esc(text)}</i>`;
      el.style.top = `${y}px`;
      el.style.setProperty("--life", `${life}s`);
      layer.appendChild(el);
      setTimeout(() => el.remove(), life * 1000 + 200);
      return el;
    }

    /* ---------- glints: light left on the water where something was felt */
    // where each zone's glint lies in today's constellation (fractions of the half-width of the lake)
    const SPREAD = { lids: -0.04, eyes: 0.04, lowback: 0.07, upperback: -0.07 };
    const PAIRW = { temples: 0.07, ears: 0.12, shoulders: 0.3, ribs: 0.2, arms: 0.9 };
    function glint(z, warm) {
      if ((z.shape === "pair" || z.shape === "arms") && !z.side) { const pw = PAIRW[z.key] || PAIRW[z.shape] || 0.3; glint({ ...z, s: pw, side: 1 }, warm); return glint({ ...z, s: -pw, side: -1 }, warm); }
      const p = spot(z.u, z.s + (SPREAD[z.key] || 0));
      const el = document.createElement("div");
      el.className = `scan-glint ${warm ? "warm" : "quiet"}`;
      layer.appendChild(el);
      const g = { el, z, p, warm };
      glints.push(g);
      place(g);
      return g;
    }
    function place(g) {
      const q = W.waterToScreen(g.p.x, 0, g.p.z);
      if (!q) return;
      g.el.style.transform = `translate(${q[0]}px, ${q[1]}px)`;
      const near = clamp((q[1] - W.horizonY()) / (innerHeight * 0.45), 0.25, 1);
      g.el.style.setProperty("--k", near.toFixed(3));
    }

    /* ---------- the opening */
    function renderSetup() {
      ui.kick.textContent = ctx.kicker || tx("kicker");
      const lenWord = () => `<button type="button" class="wv-opt scan-len"><span>${esc(lenName(cfg.len))}</span></button>`;
      const lines = [tx("v1"), tx("v2"), tx("v3"), tx("v4"), tx("v5"), tx("v6")];
      ui.verses.innerHTML = `<h1>${esc(tx("title"))}</h1>` + lines.map((l, i) => `<p style="--i:${i}">${esc(l)}</p>`).join("") + `<p class="scan-opt" style="--i:6">${lenWord()}</p>`;
      ui.verses.querySelector(".scan-len").addEventListener("click", (ev) => {
        ev.stopPropagation();
        const order = [10, 5, 3];
        cfg.len = order[(order.indexOf(cfg.len) + 1) % order.length];
        ls.set("dsm_scan_cfg", cfg);
        ev.currentTarget.innerHTML = `<span>${esc(lenName(cfg.len))}</span>`;
        SN.haptic("select");
      });
      if (last && last.felt) last.felt.forEach((k) => { if (ZONE[k]) glint(ZONE[k], true).el.classList.add("past"); });
      const go = ctx.stoneEl({ seed: 641, w: 150, h: 84, mineral: "jade", label: tx("go"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      let asked = false;
      go.addEventListener("pointerup", () => { if (!asked) { asked = true; BR.start(); } });
      ctx.liveStone(go, begin, { delay: demo ? 0.2 : 2.4 });
    }

    function buildPlan() {
      const step = ctx.stepSec;
      const len = step ? (step <= 260 ? 3 : step <= 420 ? 5 : 10) : cfg.len;
      planLen = len;
      let zs;
      if (len === 3) zs = Object.keys(BLOCKS).map((b) => ({ key: b, u: BLOCKS[b][0], s: 0, shape: BLOCKS[b][2], w: 36 }));
      else zs = Z.map((z) => ZONE[z[0]]).filter((z) => len === 10 || z.v5).map((z) => ({ ...z, w: len === 10 ? z.w : 18 }));
      const total = demo || (step ? step - 50 : len * 60 - 50);
      const sum = zs.reduce((a, z) => a + z.w, 0);
      return zs.map((z) => ({ ...z, sec: (z.w / sum) * total }));
    }

    function begin() {
      ui.ctl.innerHTML = "";
      glints.splice(0).forEach((g) => g.el.remove());
      ui.verses.classList.add("gone");
      setTimeout(() => { if (alive) ui.verses.remove(); }, 1400);
      plan = buildPlan();
      phase = "arrive"; e = 0;
      ui.center.style.opacity = "1";
      surface(ui.word, tx("arrive"));
      surface(ui.hint, tx("arriveHint"));
      AMB.duck(0.3);
      cue(220, 1.2, 0.03);
      window.addEventListener("pointerdown", onDown, true);
      window.addEventListener("pointerup", onUp, true);
      window.addEventListener("pointercancel", onUp, true);
      document.documentElement.dataset.riteTap = "1";
      ctx.track("scan_start", { len: cfg.len });
    }

    function surface(el, text) {
      if (el.textContent === text) return;
      const show = () => { el.textContent = text; if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 800, easing: "cubic-bezier(.2,.7,.2,1)" }); };
      if (!el.textContent || !el.animate) return show();
      const out = el.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-12px)", filter: "blur(5px)" }], { duration: 380, fill: "forwards" });
      out.onfinish = () => { if (!alive) return; out.cancel(); show(); };
    }
    // a zone's tone: high at the crown, low at the soles (≈1.5 octaves)
    const toneOf = (z) => 520 * Math.pow(2, -1.5 * z.u);
    const cue = (f, d = 0.8, g = 0.022) => { if (ctx.soundOn() && AC && AC.playCue) AC.playCue(f, d, g); };

    function enterZone(i) {
      zi = i; ze = 0; holdT = 0; stayShown = false;
      const z = plan[i];
      const p = spot(z.u, z.s);
      const nm = zname(z.key);
      surface(ui.word, "");
      surface(ui.hint, "");
      if (curRise && curRise.animate) { const o = curRise; o.animate([{ opacity: getComputedStyle(o).opacity }, { opacity: 0, filter: "blur(6px)", transform: "translateY(-20px)" }], { duration: 500, fill: "forwards" }).onfinish = () => o.remove(); }
      curRise = rise(nm, Math.max(W.horizonY() + 26, p.y - 46), Math.min(5.5, Math.max(1.3, z.sec * 0.85)));
      cue(toneOf(z), 1.1, 0.02);
      SN.haptic("soft");
      W.ripple(p.x, p.z, 0.35);
    }

    function lightFor(z, k) {
      // k: 0..1 inside the zone (fingers walk five glints; the spine runs from the shore to the horizon)
      const p = spot(z.u, z.s);
      const wz = 0.18 + p.z * 0.06;
      if (z.shape === "spine") {
        const a = spot(0.12, 0), b = spot(0.5, 0);
        W.set("band", [lerp(a.z, b.z, 0.5), (b.z - a.z) * 0.55, 0.9, 0]);
        W.set("bandX", [0, 0.22, 1, 0]);
      } else if (z.shape === "pool") {
        W.set("band", [p.z, wz * 1.3, 1.1, 0]);
        W.set("bandX", [p.x, p.half * 0.38, 1, 0]);
      } else if (z.shape === "fingers") {
        const f = Math.min(4, Math.floor(k * 5));
        W.set("band", [p.z, wz * 0.8, 1.2, 0]);
        W.set("bandX", [p.x + z.s * (f - 2) * p.half * 0.09, p.half * 0.07, 1, 0]);
      } else if (z.shape === "pair") {
        // alternate right / left so both sides are lit in turn
        const side = k < 0.5 ? 1 : -1;
        W.set("band", [p.z, wz, 1.0, 0]);
        const pw = PAIRW[z.key] || 0.3;
        W.set("bandX", [side * p.half * pw, p.half * Math.max(0.12, pw * 0.6), 1, 0]);
      } else if (z.shape === "arms") {
        W.set("band", [p.z, wz * 3, 0.9, 0]);
        W.set("bandX", [(k < 0.5 ? 1 : -1) * p.half * 0.9, p.half * 0.3, 1, 0]);
      } else {
        W.set("band", [p.z, wz * (1 + glow * 0.25), 0.95 + glow * 0.2, 0]);
        W.set("bandX", [0, 0, 1, 0]);
      }
    }

    /* ---------- touch: a tap marks, a resting finger holds the light */
    let downAt = 0;
    function onDown(ev) {
      if (!alive || phase !== "scan" || (ev.target.closest && ev.target.closest(".rite-x, .stone, button"))) return;
      downAt = performance.now();
      hold = true;
    }
    function onUp() {
      if (!hold) return;
      hold = false;
      if (performance.now() - downAt < 450) mark();
    }
    function mark() {
      const z = plan[zi];
      if (!z || felt.has(z.key)) return;
      felt.add(z.key);
      const g = glint(z, true);
      g.el.animate && g.el.animate([{ opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 900 });
      const p = spot(z.u, z.s);
      W.ripple(p.x, p.z, 0.8);
      cue(toneOf(z) * 2, 0.35, 0.012);
      SN.haptic("light");
    }

    const onVis = () => {
      if (document.hidden) { paused = true; return; }
      if (!paused) return;
      paused = false;
      if (phase === "scan" && plan[zi]) surface(ui.hint, tx("back", { z: zname(plan[zi].key) }));
      setTimeout(() => alive && phase === "scan" && surface(ui.hint, ""), 5000);
    };
    document.addEventListener("visibilitychange", onVis);
    const frame = (dt) => {
      if (!alive || paused) return;
      dt = Math.min(dt, 0.1);
      glints.forEach(place);
      if (phase === "setup") return;
      e += dt;
      ctx.addTime(dt);
      if (phase === "arrive") {
        const a = spot(0, 0);
        W.set("band", [a.z, 0.4, clamp(e / 6, 0, 0.7), 0]);
        W.set("bandX", [0, 0, 1, 0]);
        W.set("chop", 0.25);
        if (e > (demo ? 4 : 30)) { phase = "scan"; rate0 = BR.ok ? BR.rate : 0; enterZone(0); }
      } else if (phase === "scan") {
        const z = plan[zi];
        if (hold && performance.now() - downAt > 450) {
          holdT += dt;
          if (holdT > 5 && !stayShown) { stayShown = true; surface(ui.hint, tx("stay")); }
        } else ze += dt;
        glow = Math.max(0, glow - dt * 0.5);
        const stretch = BR.ok && rate0 && BR.rate ? clamp(rate0 / BR.rate, 1, 1.3) : 1;
        const due = z.sec * stretch;
        lightFor(z, clamp(ze / due, 0, 1));
        W.set("chop", lerp(0.25, 0.06, zi / plan.length));
        if (ze >= due) {
          // with the breath felt, the light moves on as an out-breath ends (waiting at most one breath)
          if (BR.ok && !demo && !exhaleSeen && waitE < 8) { waitE += dt; return; }
          waitE = 0;
          if (zi + 1 < plan.length) enterZone(zi + 1);
          else toAll();
        }
        if (ze < due) exhaleSeen = false;
      } else if (phase === "all") {
        const a = spot(0, 0), b = spot(1, 0);
        W.set("band", [lerp(a.z, b.z, 0.5), (b.z - a.z) * 0.9, e < (demo ? 6 : 50) ? 1.4 : 0.15, 0]);
        W.set("bandX", [0, 0, 1, 0]);
        if (sleepy) {
          const dm = clamp((e - 40) / 20, 0, 0.85);
          W.set("dim", dm);
          ui.center.style.opacity = String(1 - dm);
          layer.style.opacity = String(1 - dm * 0.8);
          if (e > 62) { history.push({ ts: Date.now(), len: planLen, felt: [...felt] }); ls.set("dsm_scan_v1", history.slice(-60)); leave(true); }
        } else if (e > (demo ? 7 : 60) && !ui.ctl.children.length) toOut();
      }
    };
    W.onFrame(frame);

    function toAll() {
      phase = "all"; e = 0;
      surface(ui.word, tx("all"));
      surface(ui.hint, tx("allHint"));
      plan.forEach((z, i) => setTimeout(() => alive && cue(toneOf(z), 2.2, 0.008), i * 90));
      // the quiet zones appear too, pale: an absence is data, not a failure
      plan.forEach((z) => { if (!felt.has(z.key)) glint(z, false); });
    }
    function toOut() {
      surface(ui.word, tx("out"));
      const r1 = BR.ok && BR.rate ? Math.round(BR.rate) : 0, r0 = Math.round(rate0);
      surface(ui.hint, r0 && r1 ? tx("breath", { a: r0, b: r1 }) : "");
      history.push({ ts: Date.now(), len: planLen, felt: [...felt], rate: [Math.round(rate0), BR.ok ? Math.round(BR.rate) : 0] });
      ls.set("dsm_scan_v1", history.slice(-60));
      ctx.track("scan_done", { felt: felt.size, zones: plan.length });
      SN.haptic("success");
      const done = ctx.stoneEl({ seed: 642, w: 150, h: 84, mineral: "jade", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
    }

    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      document.documentElement.dataset.riteTap = "";
      document.removeEventListener("visibilitychange", onVis);
      BR.stop();
      if (window.__dsmScan === BR) window.__dsmScan = null;
      W.set("dim", 0);
      layer.remove();
      W.set("band", [8, 1.2, 0, 0]);
      W.set("bandX", [0, 0, 0, 0]);
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (!alive) return;
      cleanup();
      ctx.finish(Boolean(completed));
    }
    renderSetup();
    return { destroy: cleanup };
  });
})();
