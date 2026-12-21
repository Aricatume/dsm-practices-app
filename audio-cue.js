/* DSMAudioCue & DSMWakeLock — iOS Silent Mode Bypass + Soft Practice Chimes + Screen WakeLock (v3.0)
 * Pure UMD module (runs in browser & Node.js unit tests).
 * Keeps iOS Safari / Telegram WKWebView in AVAudioSessionCategoryPlayback so soft cues
 * play cleanly even when the physical iPhone Silent Switch is ON, and recovers "interrupted" AudioContext.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.DSMAudioCue = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  function createSilentWavUrl() {
    if (
      typeof Uint8Array === "undefined" ||
      typeof Blob === "undefined" ||
      typeof URL === "undefined" ||
      !URL.createObjectURL
    ) {
      return null;
    }
    try {
      const sampleRate = 8000;
      const numSamples = 8000; // 1.0 second exact digital silence
      const buf = new ArrayBuffer(44 + numSamples);
      const view = new DataView(buf);
      const writeStr = (off, s) => {
        for (let i = 0; i < s.length; i += 1) view.setUint8(off + i, s.charCodeAt(i));
      };
      writeStr(0, "RIFF");
      view.setUint32(4, 36 + numSamples, true);
      writeStr(8, "WAVE");
      writeStr(12, "fmt ");
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate, true);
      view.setUint16(32, 1, true);
      view.setUint16(34, 8, true);
      writeStr(36, "data");
      view.setUint32(40, numSamples, true);
      new Uint8Array(buf, 44).fill(0x80);
      return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
    } catch (_) {
      return null;
    }
  }

  let ctx = null;
  let iosAudioEl = null;
  let iosWavUrl = null;
  let iosSessionActive = false;
  let soundEnabled = true;

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && iosAudioEl && !iosAudioEl.paused) {
        try {
          iosAudioEl.pause();
        } catch (_) {}
      }
    });
  }

  function enableIOSPlaybackSession(fromGesture) {
    try {
      if (typeof navigator !== "undefined" && navigator.audioSession) {
        if (navigator.audioSession.type !== "playback") {
          navigator.audioSession.type = "playback";
        }
        iosSessionActive = true;
      }
    } catch (_) {}

    if (fromGesture && typeof document !== "undefined" && !document.hidden && typeof Audio !== "undefined") {
      try {
        if (!iosAudioEl) {
          if (!iosWavUrl) iosWavUrl = createSilentWavUrl();
          if (iosWavUrl) {
            const el = new Audio();
            el.src = iosWavUrl;
            el.loop = true;
            el.muted = false;
            el.volume = 1.0;
            el.preload = "auto";
            el.playsInline = true;
            el.setAttribute("playsinline", "");
            el.setAttribute("webkit-playsinline", "");
            el.setAttribute("x-webkit-airplay", "deny");
            iosAudioEl = el;
          }
        }
        if (iosAudioEl && iosAudioEl.paused) {
          const p = iosAudioEl.play();
          if (p && typeof p.then === "function") {
            p.then(() => {
              iosSessionActive = true;
            }).catch(() => {});
          } else {
            iosSessionActive = true;
          }
        }
      } catch (_) {}
    }
    return iosSessionActive;
  }

  function ensureContext() {
    enableIOSPlaybackSession(false);
    if (!ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state !== "running") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    enableIOSPlaybackSession(true);
    const c = ensureContext();
    if (!c) return;
    if (c.state !== "running") {
      c.resume().catch(() => {});
      try {
        const buf = c.createBuffer(1, 1, c.sampleRate);
        const src = c.createBufferSource();
        src.buffer = buf;
        src.connect(c.destination);
        src.start(0);
      } catch (_) {}
    }
  }

  function setEnabled(flag) {
    soundEnabled = Boolean(flag);
    if (!soundEnabled) stopBreathGlide();
    return soundEnabled;
  }

  function isEnabled() {
    return soundEnabled;
  }

  // soft singing-bowl strike: inharmonic sine partials, slow exponential decay, no harsh attack
  const BOWL = [[1, 1, 1], [2.76, 0.42, 0.62], [5.4, 0.16, 0.38], [8.93, 0.06, 0.24]];
  function playCue(freq = 432, dur = 0.11, gainPeak = 0.055, force = false) {
    if (!force && !soundEnabled) return;
    try {
      const c = ensureContext();
      if (!c) return;
      const fire = () => {
        const now = c.currentTime;
        const f0 = Math.max(140, Math.min(900, freq * 0.5));
        const ring = Math.max(1.6, Math.min(5, dur * 14));
        const peak = Math.max(0.004, gainPeak * 0.9);
        const out = c.createGain();
        out.gain.value = 1;
        let lp = null;
        if (typeof c.createBiquadFilter === "function") {
          lp = c.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.value = 3200;
          out.connect(lp);
          lp.connect(c.destination);
        } else out.connect(c.destination);
        BOWL.forEach(([r, a, d], i) => {
          const o = c.createOscillator();
          const g = c.createGain();
          o.type = "sine";
          const f = f0 * r * (1 + (Math.random() - 0.5) * 0.004);
          o.frequency.setValueAtTime(f, now);
          // slight beating between two close modes gives the bowl its shimmer
          if (i < 2) {
            const o2 = c.createOscillator();
            o2.type = "sine";
            o2.frequency.setValueAtTime(f * 1.0035, now);
            o2.connect(g);
            o2.start(now);
            o2.stop(now + ring * d + 0.1);
          }
          g.gain.setValueAtTime(0.0001, now);
          g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * a * (i < 2 ? 0.5 : 1)), now + 0.012 + i * 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, now + ring * d);
          o.connect(g);
          g.connect(out);
          o.start(now);
          o.stop(now + ring * d + 0.1);
        });
      };
      if (c.state !== "running") {
        c.resume().then(fire).catch(() => {});
      } else {
        fire();
      }
    } catch (_) {}
  }

  // A breath is air, not a tone. Soft, close, unhurried: brown+pink air through a wide, barely moving
  // "mouth" filter, an asymmetric human envelope with tiny irregularities, and no pitch that climbs.
  // Consecutive breaths overlap by a few hundred ms instead of being cut, so nothing clicks.
  // Rarefied air: instead of a solid sheet of noise, sparse random grains ("velvet" noise).
  // Through a soft band they read as moving air; fewer grains per second = thinner, lighter air.
  const airBufs = {};
  let airDensity = 800;
  function getAirBuffer(c, density) {
    const dens = Math.max(40, Math.min(20000, density || airDensity));
    const key = `${c.sampleRate}:${dens}`;
    if (airBufs[key]) return airBufs[key];
    try {
      const len = Math.floor(c.sampleRate * 3.0);
      const buf = c.createBuffer(2, len, c.sampleRate);
      const p = dens / c.sampleRate;
      const amp = 0.7 * Math.sqrt(c.sampleRate / dens); // ≈ same loudness as the old pink air, a bit lighter
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = Math.random() < p ? (Math.random() * 2 - 1) * amp : 0;
      }
      airBufs[key] = buf;
      return buf;
    } catch (_) { return null; }
  }
  // A shared "space" the breath dissolves into: a soft synthetic hall (long, dark, smooth tail)
  // plus a gentle stereo echo — the grains smear into air instead of sounding like pixels.
  let space = null;
  function getSpace(c) {
    if (space && space.c === c) return space.input;
    try {
      const input = c.createGain();
      // hall: decaying, slowly darkening noise as an impulse response
      const sec = 3.2, len = Math.floor(c.sampleRate * sec);
      const ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const tt = i / c.sampleRate;
          const k = 0.35 + 0.6 * Math.exp(-tt / 0.5); // brighter at first, darker later
          lp += k * ((Math.random() * 2 - 1) - lp);
          const fadeIn = Math.min(1, tt / 0.04);
          d[i] = lp * Math.exp(-tt / 0.85) * fadeIn;
        }
      }
      const conv = c.createConvolver();
      conv.normalize = true;
      conv.buffer = ir;
      const hallG = c.createGain(); hallG.gain.value = 0.9;
      input.connect(conv); conv.connect(hallG); hallG.connect(c.destination);
      // echo: two delays, crossing left/right, each repeat darker and quieter
      const merger = c.createChannelMerger(2);
      const dl = c.createDelay(2), dr = c.createDelay(2);
      dl.delayTime.value = 0.29; dr.delayTime.value = 0.43;
      const fbL = c.createGain(), fbR = c.createGain(); fbL.gain.value = 0.38; fbR.gain.value = 0.38;
      const lpL = c.createBiquadFilter(), lpR = c.createBiquadFilter();
      lpL.type = lpR.type = "lowpass"; lpL.frequency.value = lpR.frequency.value = 1600;
      const echoIn = c.createGain(); echoIn.gain.value = 0.45;
      input.connect(echoIn); echoIn.connect(dl);
      dl.connect(lpL); lpL.connect(fbL); fbL.connect(dr);
      dr.connect(lpR); lpR.connect(fbR); fbR.connect(dl);
      lpL.connect(merger, 0, 0); lpR.connect(merger, 0, 1);
      const echoOut = c.createGain(); echoOut.gain.value = 0.5;
      merger.connect(echoOut); echoOut.connect(conv); echoOut.connect(c.destination);
      space = { c, input };
      return input;
    } catch (_) { return null; }
  }
  // continuous aspiration noise for the formant breath: mostly white (turbulence is broadband), a bit of pink
  let whisperBuf = null;
  function getWhisperBuffer(c) {
    if (whisperBuf && whisperBuf.sampleRate === c.sampleRate) return whisperBuf;
    try {
      const len = Math.floor(c.sampleRate * 3), buf = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch); let b0 = 0, b1 = 0;
        for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b0 = 0.997 * b0 + w * 0.03; b1 = 0.6 * b1 + w * 0.4; d[i] = w * 0.35 + (b0 + b1) * 0.5; }
      }
      whisperBuf = buf; return buf;
    } catch (_) { return null; }
  }
  /* Breath the way speech science describes it: a breath is an unvoiced "h" — turbulent aspiration noise
   * shaped by the vocal tract's resonances (formants). Exhale through a relaxed open mouth ≈ a whispered "haa"
   * (F1≈650, F2≈1150, F3≈2500 Hz); inhale ≈ a whispered "hii/hff", thinner and higher, through a narrower
   * tract. The airflow drives both loudness AND brightness (more flow = more high-frequency turbulence), and
   * the flow is never perfectly steady (slow wobble). That coupling is what makes it read as a body, not hiss. */
  function fireWhisper(c, now, d, isInhale, level, warmth, out, nodes, opt = {}) {
    const buf = getWhisperBuffer(c); if (!buf) return null;
    const env = opt.even && !isInhale ? evenExhaleCurve(128, Math.random() * 10) : breathCurve(isInhale, 128, Math.random() * 10);
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    const pre = c.createGain(); pre.gain.value = 1;
    // flow-driven brightness: the tract opens up and the turbulence brightens with the flow
    const tilt = c.createBiquadFilter(); tilt.type = "lowpass"; tilt.Q.value = 0.4;
    const lo = (isInhale ? 900 : 800) * breathSoft, hi = (isInhale ? 2600 : 2200) * (1.05 - warmth * 0.25) * breathSoft;
    tilt.frequency.setValueCurveAtTime(env.map((v) => lo + (hi - lo) * Math.sqrt(v)), now, d);
    const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = isInhale ? 380 : 260; hp.Q.value = 0.6;
    src.connect(hp); hp.connect(tilt); tilt.connect(pre);
    // low Q and weak upper formants: a soft, relaxed tract — high Q sounded hollow and raspy ("a mummy breathing")
    const F = isInhale ? [[500, 1.7, 0.75], [1300, 2, 0.45], [2300, 2.4, 0.1]] : [[560, 1.5, 1], [1050, 1.8, 0.4], [2200, 2.4, 0.06]];
    const sum = c.createGain(); sum.gain.value = 1;
    F.forEach(([f, q, a], i) => {
      const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = q;
      // the tract drifts a little during the breath (jaw/tongue settling)
      bp.frequency.setValueAtTime(f * (isInhale ? 0.96 : 1.03), now);
      bp.frequency.linearRampToValueAtTime(f * (isInhale ? 1.04 : 0.95), now + d);
      const g = c.createGain(); g.gain.value = a;
      pre.connect(bp); bp.connect(g); g.connect(sum);
    });
    // optional soft "sh" through rounded lips (4-7-8 exhale): a wide, low-Q band taken before the darkening,
    // kept well under 3 kHz so it reads as a hush, never as hiss
    if (opt.sh > 0) {
      const shBp = c.createBiquadFilter(); shBp.type = "bandpass"; shBp.Q.value = 1.1;
      shBp.frequency.setValueAtTime(2000, now); shBp.frequency.linearRampToValueAtTime(1800, now + d);
      const shLp = c.createBiquadFilter(); shLp.type = "lowpass"; shLp.frequency.value = 2900; shLp.Q.value = 0.3;
      const shG = c.createGain(); shG.gain.value = 0.5 * Math.min(1, opt.sh) * breathSoft;
      hp.connect(shBp); shBp.connect(shLp); shLp.connect(shG); shG.connect(sum);
    }
    // a little unfiltered aspiration on top (lips/nostrils), very quiet
    const asp = c.createGain(); asp.gain.value = (isInhale ? 0.05 : 0.03) * breathSoft * breathSoft; pre.connect(asp); asp.connect(sum);
    // unsteady flow: slow wobble of the level
    const wob = c.createOscillator(); wob.frequency.value = 1.2 + Math.random() * 1.2;
    const wobG = c.createGain(); wobG.gain.value = 0.035; const flow = c.createGain(); flow.gain.value = 1;
    wob.connect(wobG); wobG.connect(flow.gain);
    sum.connect(flow);
    const gain = c.createGain();
    const peak = (0.12 + level * 0.1) * (isInhale ? 0.75 : 1);
    gain.gain.setValueAtTime(0, now);
    gain.gain.setValueCurveAtTime(env.map((v) => v * peak), now, d);
    flow.connect(gain); gain.connect(out);
    src.start(now, Math.random() * 2.5); src.stop(now + d + 0.1);
    wob.start(now); wob.stop(now + d + 0.1);
    nodes.push(src, wob);
    return { src, gain };
  }
  function setAirDensity(n) { airDensity = Number(n) || 800; }
  // human-ish breath envelope, 0..1 over the breath, with slow irregularity
  function breathCurve(isInhale, n, seed) {
    const a = new Float32Array(n);
    let wob = 0, wv = 0;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      let v;
      if (isInhale) {
        // soft onset, fuller towards the top, gentle close
        const rise = Math.sin(Math.min(1, u / 0.7) * Math.PI * 0.5);
        const close = u > 0.62 ? Math.cos(((u - 0.62) / 0.38) * Math.PI * 0.5) : 1;
        v = Math.pow(rise, 2.2) * Math.pow(close, 1.4);
      } else {
        // a let-go: quick opening, long sigh that fades to nothing
        const open = Math.sin(Math.min(1, u / 0.4) * Math.PI * 0.5);
        v = Math.pow(open, 1.8) * Math.pow(1 - u, 1.6);
      }
      wv += (Math.sin(seed + i * 0.9) * 0.5 + (Math.random() - 0.5)) * 0.08;
      wv *= 0.85; wob += wv; wob *= 0.9;
      a[i] = Math.max(0, v * (1 + wob * 0.6));
    }
    a[0] = 0; a[n - 1] = 0;
    return a;
  }
  // a long, even stream (4-7-8 exhale "to the end of eight"): soft opening, steady flow, gentle close
  function evenExhaleCurve(n, seed) {
    const a = new Float32Array(n);
    let wob = 0, wv = 0;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const open = Math.sin(Math.min(1, u / 0.12) * Math.PI * 0.5);
      const close = u > 0.82 ? Math.cos(((u - 0.82) / 0.18) * Math.PI * 0.5) : 1;
      const v = Math.pow(open, 1.6) * (1 - u * 0.3) * Math.pow(close, 1.2);
      wv += (Math.sin(seed + i * 0.9) * 0.5 + (Math.random() - 0.5)) * 0.06;
      wv *= 0.85; wob += wv; wob *= 0.9;
      a[i] = Math.max(0, v * (1 + wob * 0.5));
    }
    a[0] = 0; a[n - 1] = 0;
    return a;
  }
  const liveBreaths = new Set();
  let breathTexture = "whisper";
  let breathSpace = 0.5;
  let breathSoft = 0.6; // < 1 = darker, softer
  function setBreathSoft(v) { breathSoft = Math.max(0.4, Math.min(1.2, Number(v))); }
  function setBreathSpace(v) { breathSpace = Math.max(0, Math.min(2, Number(v))); }
  function setBreathTexture(t) { breathTexture = ["glass", "air", "whisper"].includes(t) ? t : "whisper"; }
  function stopBreathGlide(fade = 0.12) {
    try {
      if (!ctx) { liveBreaths.clear(); return; }
      const t0 = ctx.currentTime;
      // each breath has its own untouched envelope; stopping only fades a separate "fader" gain,
      // so nothing is cancelled mid-curve (which clicks) and the fade is always smooth
      liveBreaths.forEach((b) => {
        try { b.fader.gain.setTargetAtTime(0, t0, Math.max(0.02, fade / 3)); } catch (_) {}
        try { b.src.stop(t0 + fade * 2 + 0.05); } catch (_) {}
      });
      liveBreaths.clear();
    } catch (_) {}
  }
  /**
   * playBreath({ inhale, dur, level, warmth, fill, even, sh, pan })
   * level 0..1 (≈ loudness, default 0.5), warmth 0..1 (darker = calmer).
   * fill: share of `dur` the sound occupies; even: a steady exhale stream instead of a let-go sigh;
   * sh 0..1: a soft "sh" through the lips on the exhale (4-7-8).
   */
  function playBreath(o = {}) {
    if (!soundEnabled) return;
    try {
      const c = ensureContext();
      if (!c || typeof c.createBiquadFilter !== "function") return;
      const buf = getAirBuffer(c, o.density);
      if (!buf) return;
      const isInhale = o.inhale !== false;
      const dur = Math.max(0.6, Math.min(12, Number(o.dur || 3)));
      const level = Math.max(0, Math.min(1, o.level == null ? 0.5 : o.level));
      const warmth = Math.max(0, Math.min(1, o.warmth == null ? 0.5 : o.warmth));
      // texture: "glass" = a soft, sparse tonal swell with only a whisper of air (default);
      //          "air"   = a thin breeze, narrow band, with gaps between breaths
      const texture = o.texture || breathTexture;
      const fire = () => {
        try {
          // the previous breath simply finishes its own tail underneath this one
          const now = c.currentTime + 0.01;
          // breaths don't fill the whole phase: leave air between them so the sound stays sparse
          const fill = o.fill > 0 ? Math.min(1, o.fill) : (texture === "whisper" ? (isInhale ? 0.85 : 0.8) : texture === "air" ? (isInhale ? 0.6 : 0.5) : (isInhale ? 0.72 : 0.62));
          const d = Math.max(0.45, dur * fill);
          const gain = c.createGain();
          gain.gain.setValueAtTime(0, now);
          const peak = (texture === "air" ? 0.05 : 0.035) + level * (texture === "air" ? 0.05 : 0.05);
          const curve = breathCurve(isInhale, 96, Math.random() * 10).map((v) => v * peak);
          gain.gain.setValueCurveAtTime(curve, now, d);
          const fader = c.createGain();
          fader.gain.value = 1;
          // mostly air: a little of the breath reaches you directly, most of it through the space
          const dry = c.createGain(); dry.gain.value = 0.38;
          // pan -1…1: the breath comes from one side (alternate-nostril breathing); the room around it stays wide
          const pan = Number(o.pan) && c.createStereoPanner ? c.createStereoPanner() : null;
          if (pan) pan.pan.value = Math.max(-1, Math.min(1, Number(o.pan)));
          gain.connect(fader); fader.connect(dry);
          if (pan) { dry.connect(pan); pan.connect(c.destination); } else dry.connect(c.destination);
          const sp = getSpace(c);
          if (sp) { const wet = c.createGain(); wet.gain.value = (texture === "whisper" ? breathSpace : 1.3) * (pan ? 0.7 : 1); fader.connect(wet); wet.connect(sp); }
          const nodes = [];
          if (texture === "whisper") {
            gain.gain.cancelScheduledValues(now); gain.gain.setValueAtTime(1, now);
            dry.gain.value = 0.8; // a close breath, with only a touch of the space around it
            const w = fireWhisper(c, now, d, isInhale, level, warmth, gain, nodes, { even: Boolean(o.even), sh: Number(o.sh) || 0 });
            if (!w) return;
            const rec = { src: w.src, gain: w.gain, fader };
            liveBreaths.add(rec);
            w.src.onended = () => liveBreaths.delete(rec);
            return;
          }
          // whisper of air: narrow band, no hiss on top, no weight below
          const src = c.createBufferSource();
          src.buffer = buf; src.loop = true;
          const bp = c.createBiquadFilter(); bp.type = "bandpass";
          bp.Q.value = texture === "air" ? 0.9 : 2.2;
          const f0 = (texture === "air" ? (isInhale ? 480 : 700) : (isInhale ? 900 : 1100)) * (1.1 - warmth * 0.3);
          bp.frequency.setValueAtTime(f0, now);
          bp.frequency.linearRampToValueAtTime(isInhale ? f0 * 1.45 : f0 * 0.62, now + d);
          const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = texture === "air" ? 2400 : 1900; lp.Q.value = 0.3;
          const airG = c.createGain(); airG.gain.value = texture === "air" ? 1 : 0.22;
          // gusts: the air thins and returns, so it never sounds like a sheet of sand
          const gust = c.createOscillator(); gust.frequency.value = 0.7 + Math.random() * 0.6;
          const gustG = c.createGain(); gustG.gain.value = texture === "air" ? 0.08 : 0.2;
          gust.connect(gustG); gustG.connect(airG.gain);
          // a second, slower sway so the gaps are irregular, like real moving air
          const sway = c.createOscillator(); sway.frequency.value = 0.31 + Math.random() * 0.2;
          const swayG = c.createGain(); swayG.gain.value = texture === "air" ? 0.06 : 0;
          sway.connect(swayG); swayG.connect(airG.gain); sway.start(now); sway.stop(now + d + 0.1);
          src.connect(bp); bp.connect(lp); lp.connect(airG); airG.connect(gain);
          src.start(now, Math.random() * 2.5); src.stop(now + d + 0.1);
          gust.start(now); gust.stop(now + d + 0.1);
          nodes.push(src, gust);
          if (texture !== "air") {
            // the breath itself as a soft glassy swell: a low tone and its fifth, gently gliding
            const base = isInhale ? 196 : 233;
            const to = isInhale ? 233 : 185;
            [[1, 0.6], [1.5, 0.25], [2.003, 0.12]].forEach(([r, amt]) => {
              const os = c.createOscillator(); os.type = "sine";
              os.frequency.setValueAtTime(base * r, now);
              os.frequency.exponentialRampToValueAtTime(to * r, now + d);
              const vib = c.createOscillator(); vib.frequency.value = 0.25 + Math.random() * 0.2;
              const vibG = c.createGain(); vibG.gain.value = base * r * 0.004;
              vib.connect(vibG); vibG.connect(os.frequency);
              const g = c.createGain(); g.gain.value = amt;
              os.connect(g); g.connect(gain);
              os.start(now); os.stop(now + d + 0.1); vib.start(now); vib.stop(now + d + 0.1);
              nodes.push(os, vib);
            });
          }
          const rec = { src, gain, fader };
          liveBreaths.add(rec);
          src.onended = () => liveBreaths.delete(rec);
        } catch (_) {}
      };
      if (c.state !== "running") c.resume().then(fire).catch(() => {});
      else fire();
    } catch (_) {}
  }
  // legacy signature used by the classic engine: rising freq = inhale; gain maps to loudness
  function playBreathGlide(fromFreq = 220, toFreq = 310, durSec = 4.0, gainPeak = 0.032) {
    playBreath({ inhale: toFreq >= fromFreq, dur: durSec, level: Math.max(0.15, Math.min(0.8, (gainPeak || 0.03) * 16)) });
  }

  // A stone set down on a stone: a short knock (noise through a few stiff modes), a low body thud,
  // a touch of the shared space. size 0..1 (bigger = lower), ring 0..1 (basalt rings, pumice doesn't),
  // soft 0..1 (muffled, like pumice or moss). Small stones on top sound higher, so the count is audible.
  function playStone(o = {}) {
    if (!soundEnabled) return;
    try {
      const c = ensureContext();
      if (!c || typeof c.createBiquadFilter !== "function") return;
      const fire = () => {
        const now = c.currentTime + 0.005;
        const size = Math.max(0, Math.min(1, o.size == null ? 0.5 : o.size));
        const ring = Math.max(0, Math.min(1, o.ring == null ? 0.4 : o.ring));
        const soft = Math.max(0, Math.min(1, o.soft || 0));
        const g0 = Math.max(0.005, Math.min(0.2, o.gain || 0.06));
        const out = c.createGain();
        out.gain.value = g0;
        const lp = c.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 7000 - soft * 5600;
        out.connect(lp);
        lp.connect(c.destination);
        const sp = getSpace(c);
        if (sp) { const sg = c.createGain(); sg.gain.value = 0.18; lp.connect(sg); sg.connect(sp); }
        // the contact: a few milliseconds of noise
        const n = Math.floor(c.sampleRate * 0.012);
        const nb = c.createBuffer(1, n, c.sampleRate);
        const nd = nb.getChannelData(0);
        for (let i = 0; i < n; i++) nd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
        const ns = c.createBufferSource();
        ns.buffer = nb;
        const bp = c.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 2600 - size * 900 - soft * 1400;
        bp.Q.value = 0.9;
        const ng = c.createGain();
        ng.gain.value = 0.9 - soft * 0.4;
        ns.connect(bp); bp.connect(ng); ng.connect(out);
        ns.start(now);
        // stiff modes of a small stone (inharmonic, decaying fast)
        const f0 = (1500 + (1 - size) * 1300) * (1 + (Math.random() - 0.5) * 0.06) * (1 - soft * 0.45);
        [[1, 0.5], [2.31, 0.28], [3.92, 0.14]].forEach(([r, a], i) => {
          const osc = c.createOscillator();
          const g = c.createGain();
          osc.type = "sine";
          osc.frequency.value = f0 * r;
          const dec = (0.025 + ring * 0.22) * (1 - i * 0.25) * (1 - soft * 0.8);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.exponentialRampToValueAtTime(Math.max(0.0002, a * (1 - soft * 0.7)), now + 0.002);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.004 + dec);
          osc.connect(g); g.connect(out);
          osc.start(now); osc.stop(now + dec + 0.05);
        });
        // body: the weight of the stone landing
        const th = c.createOscillator();
        const tg = c.createGain();
        th.type = "sine";
        th.frequency.setValueAtTime(150 - size * 50, now);
        th.frequency.exponentialRampToValueAtTime(70, now + 0.09);
        tg.gain.setValueAtTime(0.0001, now);
        tg.gain.exponentialRampToValueAtTime(0.35 + soft * 0.25, now + 0.004);
        tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        th.connect(tg); tg.connect(out);
        th.start(now); th.stop(now + 0.14);
      };
      if (c.state !== "running") c.resume().then(fire).catch(() => {});
      else fire();
    } catch (_) {}
  }

  function playPhaseDoneChime() {
    if (!soundEnabled) return;
    stopBreathGlide();
    playCue(432, 0.2, 0.05);
  }

  function playTestTone() {
    unlock();
    playCue(432, 0.35, 0.085, true);
  }

  function getDiagnostics() {
    const ctxState = ctx ? ctx.state : "standby";
    const iosTag = iosAudioEl && !iosAudioEl.paused
      ? "playback (loop)"
      : iosSessionActive
      ? "playback (api)"
      : "standby";
    return { ctxState, iosTag, soundEnabled };
  }

  // -------- Screen WakeLock (keeps phone awake during 1–15 min breathing/attention sessions) --------
  let wakeSentinel = null;
  let wakeWanted = false;

  async function acquireWakeLock() {
    wakeWanted = true;
    try {
      if (typeof navigator !== "undefined" && navigator.wakeLock && typeof navigator.wakeLock.request === "function") {
        if (wakeSentinel) return true;
        wakeSentinel = await navigator.wakeLock.request("screen");
        wakeSentinel.addEventListener("release", () => {
          wakeSentinel = null;
        });
        return true;
      }
    } catch (_) {}
    return false;
  }

  function releaseWakeLock() {
    wakeWanted = false;
    try {
      if (wakeSentinel) {
        wakeSentinel.release().catch(() => {});
        wakeSentinel = null;
      }
    } catch (_) {}
  }

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && wakeWanted && !wakeSentinel) {
        acquireWakeLock();
      }
    });
  }

  return {
    unlock,
    getContext: ensureContext,
    enableIOSPlaybackSession,
    setEnabled,
    isEnabled,
    playCue,
    playBreathGlide,
    playBreath,
    playStone,
    setBreathTexture,
    setAirDensity,
    setBreathSpace,
    setBreathSoft,
    stopBreathGlide,
    playPhaseDoneChime,
    playTestTone,
    getDiagnostics,
    acquireWakeLock,
    releaseWakeLock,
  };
});
