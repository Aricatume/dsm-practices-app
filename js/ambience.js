/* DSM · Procedural nature soundscape (WebAudio, no files): water lapping, wind, rain, distant birds. */
(function () {
  "use strict";
  let ctx = null, master = null, started = false, enabled = true, mediaEl = null;
  const L = {};
  let birdTimer = 0;
  let state = { wind: 0.3, rain: 0, snow: 0, day: 1, calm: 1 };

  function noiseBuffer(c, kind) {
    const len = c.sampleRate * 4;
    const b = c.createBuffer(1, len, c.sampleRate);
    const d = b.getChannelData(0);
    let last = 0, b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === "brown") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else if (kind === "pink") { b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2; }
      else d[i] = w * 0.5;
    }
    return b;
  }
  function loopSrc(buf) {
    const s = ctx.createBufferSource();
    s.buffer = buf; s.loop = true; s.loopStart = 0; s.loopEnd = buf.duration;
    s.start(0, Math.random() * buf.duration);
    return s;
  }
  function lfo(freq, depth, target, offset) {
    const o = ctx.createOscillator();
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = depth;
    o.connect(g); g.connect(target);
    if (offset != null) target.value = offset;
    o.start();
    return o;
  }

  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    // iOS: "playback" session ignores the silent switch (Safari 16.4+, Telegram iOS WebView)
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (_) {}
    try { window.DSMAudioCue && window.DSMAudioCue.unlock && window.DSMAudioCue.unlock(); } catch (_) {}
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp);
    // Route through a media element: media playback is not muted by the ring/silent switch on older iOS,
    // and keeps playing while the screen is dimmed in eyes-closed mode.
    let routed = false;
    try {
      const ua = navigator.userAgent || "";
      const iOS = /iP(hone|ad|od)/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
      if (iOS && ctx.createMediaStreamDestination) {
        const dest = ctx.createMediaStreamDestination();
        comp.connect(dest);
        const el = document.createElement("audio");
        el.setAttribute("playsinline", "");
        el.setAttribute("webkit-playsinline", "");
        el.srcObject = dest.stream;
        el.volume = 1;
        const p = el.play();
        if (p && p.catch) p.catch(() => { try { comp.disconnect(dest); } catch (_) {} comp.connect(ctx.destination); });
        mediaEl = el;
        routed = true;
      }
    } catch (_) { routed = false; }
    if (!routed) comp.connect(ctx.destination);
    const brown = noiseBuffer(ctx, "brown"), pink = noiseBuffer(ctx, "pink"), white = noiseBuffer(ctx, "white");

    // water lapping: brown noise, lowpass, slow amplitude swells
    {
      const s = loopSrc(brown);
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420; lp.Q.value = 0.6;
      const g = ctx.createGain(); g.gain.value = 0.0;
      const sw = ctx.createGain(); sw.gain.value = 0.5;
      lfo(0.13, 0.35, sw.gain, 0.55);
      lfo(0.071, 120, lp.frequency, 460);
      s.connect(lp); lp.connect(sw); sw.connect(g); g.connect(master);
      L.water = g;
    }
    // wind: pink noise through a wandering bandpass
    {
      const s = loopSrc(pink);
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 0.9;
      lfo(0.05, 260, bp.frequency, 520);
      const g = ctx.createGain(); g.gain.value = 0;
      const sw = ctx.createGain();
      lfo(0.09, 0.4, sw.gain, 0.6);
      s.connect(bp); bp.connect(sw); sw.connect(g); g.connect(master);
      L.wind = g;
    }
    // rain: hiss + droplets
    {
      const s = loopSrc(white);
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1400;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 7000;
      const g = ctx.createGain(); g.gain.value = 0;
      s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(master);
      L.rain = g;
    }
    return true;
  }

  let dropBuf = null;
  function drop() {
    if (!ctx || state.rain < 0.05) return;
    if (!dropBuf) dropBuf = noiseBuffer(ctx, "white");
    const t = ctx.currentTime;
    // a drop on water/leaves is a tiny filtered noise tick, not a tone
    const s = ctx.createBufferSource();
    s.buffer = dropBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900 + Math.random() * 3200;
    bp.Q.value = 2 + Math.random() * 4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05 * state.rain * (0.3 + Math.random()), t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03 + Math.random() * 0.05);
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    s.connect(bp); bp.connect(g);
    if (pan) { pan.pan.value = Math.random() * 2 - 1; g.connect(pan); pan.connect(master); } else g.connect(master);
    s.start(t, Math.random() * 3); s.stop(t + 0.1);
  }

  // distant thunder: brown noise through a falling low-pass, a sharp-ish crack for near strikes
  // and a long rolling tail (echoes from the cloud base and terrain)
  let thunderBuf = null;
  function thunder(near) {
    if (!ctx || !enabled) return;
    near = Math.max(0.15, Math.min(1, near || 0.5));
    if (!thunderBuf) thunderBuf = noiseBuffer(ctx, "brown");
    const t = ctx.currentTime;
    const s = ctx.createBufferSource();
    s.buffer = thunderBuf;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.5;
    lp.frequency.setValueAtTime(260 + near * 900, t);
    lp.frequency.exponentialRampToValueAtTime(70, t + 5);
    const g = ctx.createGain();
    const dur = 4 + (1 - near) * 4;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5 * near, t + 0.08 + (1 - near) * 0.6);
    // rolling: a few swells as the sound returns from different parts of the cloud
    for (let i = 1; i < 4; i++) g.gain.exponentialRampToValueAtTime(0.5 * near * (0.35 + Math.random() * 0.5) / i, t + i * dur / 4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(lp); lp.connect(g); g.connect(master);
    s.start(t, Math.random() * 2); s.stop(t + dur + 0.1);
  }

  function bird() {
    if (!ctx || state.day < 0.45 || state.rain > 0.2 || state.snow > 0.3) return;
    const t0 = ctx.currentTime + 0.05;
    const n = 2 + Math.floor(Math.random() * 4);
    const base = 2600 + Math.random() * 1800;
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) { pan.pan.value = Math.random() * 1.6 - 0.8; pan.connect(master); }
    for (let i = 0; i < n; i++) {
      const t = t0 + i * (0.09 + Math.random() * 0.07);
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(base * (0.9 + Math.random() * 0.25), t);
      o.frequency.exponentialRampToValueAtTime(base * (1.15 + Math.random() * 0.3), t + 0.05);
      o.frequency.exponentialRampToValueAtTime(base * 0.85, t + 0.09);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.006, t + 0.012);
      const vib = ctx.createOscillator(); const vg = ctx.createGain();
      vib.frequency.value = 28 + Math.random() * 20; vg.gain.value = base * 0.04;
      vib.connect(vg); vg.connect(o.frequency); vib.start(t); vib.stop(t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      o.connect(g); g.connect(pan || master);
      o.start(t); o.stop(t + 0.12);
    }
  }

  function apply() {
    if (!ctx) return;
    const t = ctx.currentTime;
    const on = enabled ? 1 : 0;
    master.gain.setTargetAtTime(0.5 * on, t, 1.2);
    L.water.gain.setTargetAtTime(0.26 * (1 - state.snow * 0.6), t, 1.5);
    L.wind.gain.setTargetAtTime(0.035 + state.wind * 0.16 + state.snow * 0.05, t, 1.5);
    L.rain.gain.setTargetAtTime(state.rain * 0.08, t, 1.5);
  }

  function wake() {
    if (!ctx) return;
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    if (mediaEl && mediaEl.paused) { const p = mediaEl.play(); if (p && p.catch) p.catch(() => {}); }
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
  document.addEventListener("pointerdown", wake, { passive: true });
  try {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg && tg.onEvent) tg.onEvent("activated", wake);
  } catch (_) {}
  function start() {
    if (started) { wake(); return; }
    if (!build()) return;
    started = true;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    apply();
    setInterval(() => { if (enabled && Math.random() < state.rain * 0.9) drop(); }, 70);
    const sched = () => {
      birdTimer = setTimeout(() => { if (enabled && Math.random() < 0.55) bird(); sched(); }, 9000 + Math.random() * 16000);
    };
    sched();
  }

  window.DSMAmbience = {
    start,
    thunder,
    setWeather(w) { state = Object.assign(state, w || {}); apply(); },
    setEnabled(v) { enabled = Boolean(v); apply(); },
    isEnabled() { return enabled; },
    duck(k) { if (ctx && master) master.gain.setTargetAtTime((enabled ? 0.5 : 0) * (1 - k), ctx.currentTime, 0.8); },
  };
})();
