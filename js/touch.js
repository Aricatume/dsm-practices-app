/* DSM · Touch textures. A phone has no texture under the glass, but the brain builds one from what arrives
 * together with the finger: a sound that starts with the contact (audio-tactile integration, the
 * "parchment-skin" illusion), a tick of the vibration motor, and an object that lags or resists
 * (pseudo-haptics). The three are fired in the same frame as the touch, so they fuse into one feeling.
 *
 *   stone · tap   — a short dry "tok": body thump made audible on a small speaker through its harmonics
 *                   (the ear restores the missing low fundamental) + a tiny mineral ring + a hard tick
 *   stone · drag  — grain: a click every few millimetres of travel (spacing jitters like real grit),
 *                   plus a scrape whose loudness and brightness follow the finger's speed
 *   water · tap   — a "plip": a bubble whose pitch rises as it closes (Minnaert resonance) + a soft tap
 *   water · drag  — smooth: no grain at all, only a hush that swells with speed and rare small bubbles
 *   glide         — the finger on a fine surface (sliders, scales): faint fine grain, selection ticks
 *
 * Vibration channels, best first:
 *   Telegram (iOS + Android) — WebApp.HapticFeedback: real Taptic patterns, any time, also during a drag.
 *   Android browsers — navigator.vibrate(ms): 2–6 ms pulses read as ticks.
 *   iPhone Safari — no vibration API. A real tap on an <input type=checkbox switch> still gives one
 *                   system tick (iOS 17.4+). attachTapHaptic() lays such a switch over an element so the
 *                   finger's own tap flips it. Programmatic clicks stopped working in iOS 26.5, and drags
 *                   never click, so on iPhone Safari texture during a drag is carried by sound and motion.
 */
(function () {
  "use strict";
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } };

  /* ---------------- vibration ---------------- */
  const tgHaptics = (() => {
    try {
      if (!tg || !tg.HapticFeedback) return false;
      if (typeof tg.isVersionAtLeast === "function" && !tg.isVersionAtLeast("6.1")) return false;
      // desktop and web clients accept the call and do nothing
      return ["ios", "android", "android_x"].includes(String(tg.platform || ""));
    } catch (_) { return false; }
  })();
  const canVibrate = !tgHaptics && typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const hasSwitch = (() => { try { return "switch" in document.createElement("input"); } catch (_) { return false; } })();
  const iosSwitch = !tgHaptics && isIOS && hasSwitch;

  const hapticsOn = () => {
    const sn = window.DSMSensors;
    return !(sn && sn.hapticsOn === false) && lsGet("dsm_hap", "1") === "1";
  };
  let lastBuzz = 0;
  // style: tick | soft | light | medium | heavy | rigid
  function buzz(style, minGap = 0) {
    if (!hapticsOn()) return;
    const now = performance.now();
    if (now - lastBuzz < minGap) return;
    lastBuzz = now;
    try {
      if (tgHaptics) {
        if (style === "tick") tg.HapticFeedback.selectionChanged();
        else tg.HapticFeedback.impactOccurred(style);
        return;
      }
      if (canVibrate) {
        const ms = { tick: 3, soft: 5, light: 8, medium: 14, heavy: 24, rigid: 10 }[style] || 6;
        navigator.vibrate(ms);
      }
    } catch (_) {}
  }

  /* A tap on the element flips a hidden native switch: iPhone Safari answers with a system tick.
   * A drag that ends on the element must not tick, so a click after movement is swallowed. */
  function attachTapHaptic(el, opts = {}) {
    if (!iosSwitch || !el || el.querySelector(":scope > .tt-hap")) return null;
    const lab = document.createElement("label");
    lab.className = "tt-hap";
    lab.setAttribute("aria-hidden", "true");
    lab.style.cssText = "position:absolute;inset:0;z-index:5;border-radius:inherit;-webkit-tap-highlight-color:transparent;cursor:inherit";
    const inp = document.createElement("input");
    inp.type = "checkbox";
    inp.setAttribute("switch", "");
    inp.tabIndex = -1;
    inp.style.cssText = "display:none";
    lab.appendChild(inp);
    let sx = 0, sy = 0, moved = 0;
    lab.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; moved = 0; }, { passive: true });
    lab.addEventListener("pointermove", (e) => { moved = Math.max(moved, Math.hypot(e.clientX - sx, e.clientY - sy)); }, { passive: true });
    lab.addEventListener("click", (e) => {
      // keep the click from reaching anything that listens for it; the haptic is the switch's own default action
      e.stopPropagation();
      if (moved > (opts.slop || 10) || !hapticsOn() || (opts.when && !opts.when())) e.preventDefault();
    });
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    el.appendChild(lab);
    return lab;
  }

  /* ---------------- sound ---------------- */
  let out = null, noiseBuf = null;
  const soundOn = () => lsGet("dsm_snd", "1") === "1";
  function ctx() {
    const AC = window.DSMAudioCue;
    const c = AC && AC.getContext ? AC.getContext() : null;
    if (!c) return null;
    if (!out || out.context !== c) {
      out = c.createGain();
      out.gain.value = 0.9;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 9000;
      out.connect(lp); lp.connect(c.destination);
      noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return c.state === "running" ? c : null;
  }
  function env(g, t, peak, a, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function noiseBurst(c, t, { f = 2500, q = 1.5, type = "bandpass", peak = 0.1, a = 0.001, d = 0.01, dest = out }) {
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const bp = c.createBiquadFilter();
    bp.type = type; bp.frequency.value = f; bp.Q.value = q;
    const g = c.createGain();
    env(g, t, peak, a, d);
    src.connect(bp); bp.connect(g); g.connect(dest);
    src.start(t, Math.random() * 0.9);
    src.stop(t + a + d + 0.02);
  }
  function tone(c, t, { f, f2 = null, glide = 0.04, peak, a = 0.002, d, type = "sine", dest = out }) {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + glide);
    const g = c.createGain();
    env(g, t, peak, a, d);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + a + d + 0.03);
  }

  // stone tok. mass 0..1: small pebble → heavy cobble; wet: duller
  function soundStone(c, { mass = 0.5, level = 1, wet = 0.3 } = {}) {
    const t = c.currentTime + 0.002;
    const body = 95 + (1 - mass) * 110;
    // a phone speaker cannot play the ~100–200 Hz body of a knock, so the knock is built from its harmonics:
    // the ear restores the missing fundamental and hears weight the speaker never produced
    const bus = c.createGain(); bus.gain.value = 0.22 * level;
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1500 - wet * 500;
    bus.connect(lp); lp.connect(out);
    const dec = 0.045 + mass * 0.035;
    [[1, 0.5], [2, 0.6], [3, 0.42], [4, 0.24], [5, 0.12]].forEach(([h, a]) =>
      tone(c, t, { f: body * h * 1.3, f2: body * h, glide: 0.028, peak: a, a: 0.001, d: dec / Math.sqrt(h), dest: bus }));
    // contact click
    noiseBurst(c, t, { f: 3800 - wet * 1200, q: 0.9, peak: 0.16 * level, d: 0.006 });
    // two inharmonic mineral modes, very short
    const m = 1700 + (1 - mass) * 1600 + Math.random() * 200;
    tone(c, t, { f: m, peak: 0.035 * level * (1 - wet * 0.6), d: 0.028 });
    tone(c, t, { f: m * 1.61, peak: 0.018 * level * (1 - wet * 0.6), d: 0.018 });
  }
  // water plip: bubble rising in pitch as it closes; size 0..1
  function soundWater(c, { size = 0.4, level = 1 } = {}) {
    const t = c.currentTime + 0.002;
    const f0 = 1300 - size * 800 + Math.random() * 160;
    tone(c, t, { f: f0, f2: f0 * (1.7 + Math.random() * 0.4), glide: 0.045 + size * 0.04, peak: 0.1 * level, a: 0.003, d: 0.06 + size * 0.06 });
    noiseBurst(c, t, { f: 500 + size * 200, q: 0.7, type: "lowpass", peak: 0.08 * level * (0.4 + size), a: 0.004, d: 0.08 + size * 0.12 });
    if (size > 0.55) setTimeout(() => { const c2 = ctx(); if (c2) tone(c2, c2.currentTime, { f: f0 * 1.4, f2: f0 * 2.6, glide: 0.04, peak: 0.03 * level, d: 0.05 }); }, 70 + Math.random() * 60);
  }

  /* ---------------- taps ---------------- */
  // kind: stone | water | glass. opts: mass, size, level, wet, haptic (override style), silent
  function tap(kind = "stone", opts = {}) {
    const style = opts.haptic || { stone: opts.mass > 0.7 ? "heavy" : "rigid", water: "soft", glass: "light" }[kind] || "light";
    buzz(style);
    if (opts.silent || !soundOn()) return;
    const c = ctx();
    if (!c) return;
    try {
      if (kind === "stone") soundStone(c, opts);
      else if (kind === "water") soundWater(c, opts);
      else noiseBurst(c, c.currentTime, { f: 5200, q: 2, peak: 0.05 * (opts.level || 1), d: 0.012 });
    } catch (_) {}
  }

  /* ---------------- strokes: a finger moving over a surface ---------------- */
  const SURF = {
    // grain spacing in px, friction band, grain band, haptic style per grain
    stone: { grain: 20, jitter: 0.8, fricF: [400, 1800], fricQ: 0.8, fricGain: 0.022, grainF: [1100, 3400], grainQ: 5, grainGain: 0.16, hap: "tick", hapGap: 34 },
    water: { grain: 0, fricF: [250, 900], fricQ: 0.5, fricGain: 0.05, bubbleEvery: 150, hap: "soft", hapGap: 260 },
    glide: { grain: 12, jitter: 0.6, fricF: [1800, 4000], fricQ: 0.7, fricGain: 0.008, grainF: [3000, 6000], grainQ: 3, grainGain: 0.03, hap: "tick", hapGap: 45 },
  };
  function stroke(kind = "stone", opts = {}) {
    const S = SURF[kind] || SURF.stone;
    const level = opts.level == null ? 1 : opts.level;
    let lx = null, ly = null, lt = 0, acc = 0, next = 0, speed = 0, bubbleAcc = 0, alive = true;
    let src = null, bp = null, g = null;
    const nextGap = () => S.grain * (1 + (Math.random() - 0.5) * 2 * (S.jitter || 0));
    next = nextGap();
    function startBed(c) {
      if (src || !soundOn()) return;
      src = c.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = S.fricF[0]; bp.Q.value = S.fricQ;
      g = c.createGain(); g.gain.value = 0.0001;
      src.connect(bp); bp.connect(g); g.connect(out);
      src.start();
    }
    function move(x, y, t = performance.now()) {
      if (!alive) return;
      if (lx == null) { lx = x; ly = y; lt = t; return; }
      const d = Math.hypot(x - lx, y - ly);
      const dt = Math.max(1, t - lt);
      lx = x; ly = y; lt = t;
      const v = Math.min(3, d / dt);             // px per ms
      speed += (v - speed) * 0.35;
      const c = soundOn() ? ctx() : null;
      if (c) {
        startBed(c);
        if (g) {
          const k = Math.min(1, speed / 1.6);
          g.gain.setTargetAtTime(S.fricGain * level * k * k + 0.0001, c.currentTime, 0.03);
          bp.frequency.setTargetAtTime(S.fricF[0] + (S.fricF[1] - S.fricF[0]) * k, c.currentTime, 0.05);
        }
      }
      if (S.grain) {
        acc += d;
        let n = 0;
        while (acc >= next && n < 3) {
          acc -= next; next = nextGap(); n++;
          if (c) noiseBurst(c, c.currentTime + n * 0.004, { f: S.grainF[0] + Math.random() * (S.grainF[1] - S.grainF[0]), q: S.grainQ || 2.2, peak: S.grainGain * level * (0.4 + Math.min(1, speed) * 0.6) * (0.6 + Math.random() * 0.4), d: 0.004 + Math.random() * 0.006 });
          if (opts.haptic !== false) buzz(S.hap, S.hapGap);
        }
        if (n === 3) acc = 0;
      }
      if (S.bubbleEvery) {
        bubbleAcc += d;
        if (bubbleAcc > S.bubbleEvery * (0.6 + Math.random())) {
          bubbleAcc = 0;
          if (c && speed > 0.25) soundWater(c, { size: 0.1 + Math.random() * 0.2, level: 0.35 * level });
          if (speed > 0.9 && opts.haptic !== false) buzz(S.hap, S.hapGap);
        }
      }
    }
    function end() {
      if (!alive) return;
      alive = false;
      const c = window.DSMAudioCue && window.DSMAudioCue.getContext ? window.DSMAudioCue.getContext() : null;
      if (src && c) {
        g.gain.setTargetAtTime(0.0001, c.currentTime, 0.04);
        const s = src;
        setTimeout(() => { try { s.stop(); } catch (_) {} }, 300);
      }
      src = null;
    }
    return { move, end, get speed() { return speed; } };
  }

  function caps() {
    return {
      vibration: tgHaptics ? "telegram" : canVibrate ? "vibrate" : iosSwitch ? "ios-switch-tap" : "none",
      dragTicks: tgHaptics || canVibrate,
      sound: !!(window.DSMAudioCue && window.DSMAudioCue.getContext),
    };
  }

  window.DSMTouch = { tap, stroke, buzz, attachTapHaptic, caps };
})();
