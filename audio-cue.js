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

  let breathNoiseBuf = null;

  function getBreathNoiseBuffer(c) {
    if (breathNoiseBuf && breathNoiseBuf.sampleRate === c.sampleRate) {
      return breathNoiseBuf;
    }
    try {
      const buf = c.createBuffer(1, Math.floor(c.sampleRate * 2.0), c.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < data.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0526;
        data[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11;
      }
      breathNoiseBuf = buf;
      return buf;
    } catch (_) {
      return null;
    }
  }

  let activeGlideOsc = null;
  let activeGlideGain = null;
  let activeGlideNodes = [];

  function stopBreathGlide() {
    const g = activeGlideGain;
    const nodes = activeGlideNodes.slice();
    activeGlideOsc = null;
    activeGlideGain = null;
    activeGlideNodes = [];
    try {
      if (ctx) {
        const t0 = ctx.currentTime;
        if (g) {
          g.gain.cancelScheduledValues(t0);
          g.gain.setValueAtTime(Math.max(0.0001, g.gain.value || 0.008), t0);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
        }
        for (const node of nodes) {
          try {
            node.stop(t0 + 0.05);
          } catch (_) {}
        }
      } else {
        for (const node of nodes) {
          try {
            node.stop();
          } catch (_) {}
        }
      }
    } catch (_) {}
  }

  // a breath is air, not a tone: pink noise through a moving "throat" formant + nasal/airflow layers
  function playBreathGlide(fromFreq = 220, toFreq = 310, durSec = 4.0, gainPeak = 0.032) {
    if (!soundEnabled) return;
    stopBreathGlide();
    try {
      const c = ensureContext();
      if (!c) return;
      const dur = Math.max(0.6, Math.min(12.0, Number(durSec || 4.0)));
      const peak = Math.max(0.004, Number(gainPeak || 0.032)) * 2.4;
      const isInhale = toFreq >= fromFreq;
      const nBuf = getBreathNoiseBuffer(c);
      if (!nBuf || typeof c.createBiquadFilter !== "function") return;
      const fire = () => {
        try {
          const now = c.currentTime;
          const end = now + dur;
          const gain = c.createGain();
          gain.gain.setValueAtTime(0.0001, now);
          if (isInhale) {
            // inhale: quick-ish onset, swells, closes softly
            gain.gain.linearRampToValueAtTime(peak * 0.7, now + Math.min(0.45, dur * 0.2));
            gain.gain.linearRampToValueAtTime(peak, now + dur * 0.6);
            gain.gain.linearRampToValueAtTime(peak * 0.5, now + dur * 0.9);
          } else {
            // exhale: strongest at the start, long tapering sigh
            gain.gain.linearRampToValueAtTime(peak * 1.05, now + Math.min(0.3, dur * 0.12));
            gain.gain.exponentialRampToValueAtTime(peak * 0.35, now + dur * 0.75);
          }
          gain.gain.exponentialRampToValueAtTime(0.0001, end);
          const lp = c.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.setValueAtTime(isInhale ? 2400 : 1800, now);
          lp.frequency.linearRampToValueAtTime(isInhale ? 3400 : 900, end);
          gain.connect(lp);
          lp.connect(c.destination);
          // two layers: a body formant (throat) and a higher airflow hiss (nose/lips)
          const layers = isInhale
            ? [[500, 900, 1.4, 1], [1900, 2600, 0.9, 0.55]]
            : [[700, 420, 1.2, 1], [1500, 1100, 0.8, 0.45]];
          layers.forEach(([f1, f2, q, amt]) => {
            const src = c.createBufferSource();
            src.buffer = nBuf;
            src.loop = true;
            const bp = c.createBiquadFilter();
            bp.type = "bandpass";
            bp.Q.setValueAtTime(q, now);
            bp.frequency.setValueAtTime(f1, now);
            bp.frequency.exponentialRampToValueAtTime(f2, now + dur * 0.9);
            const g = c.createGain();
            g.gain.value = amt;
            src.connect(bp);
            bp.connect(g);
            g.connect(gain);
            src.start(now, Math.random() * 1.5);
            src.stop(end + 0.06);
            activeGlideNodes.push(src);
          });
          activeGlideGain = gain;
        } catch (_) {}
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
    enableIOSPlaybackSession,
    setEnabled,
    isEnabled,
    playCue,
    playBreathGlide,
    stopBreathGlide,
    playPhaseDoneChime,
    playTestTone,
    getDiagnostics,
    acquireWakeLock,
    releaseWakeLock,
  };
});
