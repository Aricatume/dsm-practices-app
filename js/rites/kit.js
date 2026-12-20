/* DSM Rite kit — what every living practice shares, so each rite only tells its own story.
 *
 * No framed windows: words rise out of the water and dissolve in the air; the only controls are
 * the person's own body (a finger on the water, the breath into the microphone, the phone's motion)
 * and, where unavoidable, a stone. The device drives the mechanics:
 *   touch   — K.touch({down, move, up}) anywhere on the water (works with eyes closed: the veil lets it through)
 *   breath  — K.mic() → level / voiced / pitch (hum, sigh, whistle) — optional, always with a touch fallback
 *   motion  — K.motion() → shake energy and stillness from the accelerometer
 *   haptics — SN.haptic (Telegram native, Android vibrate, iOS 18 Safari switch tick)
 * Time comes from the program step when the practice runs inside a program (ctx.stepSec). */
(function () {
  "use strict";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1));

  function make(scr, ctx, opts = {}) {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const K = { W, SN, AC, AMB, t, esc, ctx, clamp, ease, alive: true, paused: false, e: 0 };
    const offs = [];
    const frames = [];
    let ended = false;

    scr.classList.add("rite", "rite-kit");
    if (opts.cls) scr.classList.add(opts.cls);
    scr.insertAdjacentHTML("beforeend", `
      <div class="run-head layer rk-head">
        <div class="titles"><div class="kicker">${esc(ctx.kicker || opts.kicker || "")}</div>
          <div class="rk-title">${esc(ctx.title)}</div>
          <div class="rk-thread"><i></i></div></div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="rite-center rk-center">
        <div class="rk-big"></div>
        <div class="rk-word"></div>
        <div class="rk-hint"></div>
      </div>
      <div class="rk-sky"></div>
      <div class="run-foot layer rk-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    K.ui = { big: $(".rk-big"), word: $(".rk-word"), hint: $(".rk-hint"), sky: $(".rk-sky"), ctl: $(".ctl"), center: $(".rk-center"), thread: $(".rk-thread i") };
    $(".rite-x").addEventListener("click", () => K.end(false));

    /* ---------- text that belongs to the place: rises from the water, dissolves into the air */
    K.setWord = (txt) => fadeSwap(K.ui.word, txt);
    K.setHint = (txt) => fadeSwap(K.ui.hint, txt);
    K.setBig = (txt) => { if (K.ui.big.textContent !== txt) K.ui.big.textContent = txt; };
    function fadeSwap(el, txt) {
      txt = txt || "";
      if (el.dataset.t === txt) return;
      el.dataset.t = txt;
      el.classList.add("rk-fade");
      clearTimeout(el._sw);
      el._sw = setTimeout(() => { el.textContent = txt; el.classList.remove("rk-fade"); }, el.textContent ? 650 : 0);
    }
    /** a line of text surfaces at (x, y) [css px; default: just above the water], floats up and is carried off by the wind */
    K.rise = (txt, o = {}) => {
      const el = document.createElement("div");
      el.className = `rk-rise ${o.cls || ""}`;
      el.textContent = txt;
      const hy = W.horizonY();
      const y = o.y != null ? o.y : clamp(hy + 40, innerHeight * 0.32, innerHeight * 0.62);
      el.style.top = `${y}px`;
      if (o.x != null) { el.style.left = `${o.x}px`; el.style.transform = "translateX(-50%)"; el.classList.add("at"); }
      el.style.setProperty("--life", `${o.life || 5}s`);
      document.body.appendChild(el);
      const wp = W.screenToWater(o.x != null ? o.x : innerWidth / 2, Math.max(y + 30, hy + 12));
      if (wp && o.ripple !== false) W.ripple(wp[0], wp[1], o.amp || 0.6);
      const life = (o.life || 5) * 1000;
      const kill = setTimeout(() => {
        if (window.DSMWind && !o.noWind) window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove());
        else el.remove();
      }, life);
      offs.push(() => { clearTimeout(kill); el.remove(); });
      return el;
    };
    /** guidance lines one after another, each rising from the water */
    K.sequence = (lines, every = 3.2, o = {}) => {
      lines.forEach((l, i) => K.later(i * every, () => K.rise(l, { life: o.life || every + 2.4, y: o.y })));
      return lines.length * every;
    };

    /* ---------- sound & haptics */
    K.soundOn = () => ctx.soundOn() && AC;
    K.cue = (f = 432, d = 0.25, g = 0.02) => { if (K.soundOn() && AC.playCue) AC.playCue(f, d, g); };
    K.breath = (inhale, sec, gain = 0.018) => {
      if (!K.soundOn() || !AC.playBreathGlide) return;
      if (inhale) AC.playBreathGlide(200, 300, sec, gain); else AC.playBreathGlide(300, 190, sec, gain);
    };
    K.hush = () => { if (AC && AC.stopBreathGlide) AC.stopBreathGlide(); };
    K.haptic = (k) => SN.haptic(k);

    /* ---------- timers bound to the rite's life */
    K.later = (sec, fn) => { const id = setTimeout(() => { if (K.alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    K.frame = (fn) => { frames.push(fn); };
    const loop = (dt, time) => {
      if (!K.alive || K.paused) return;
      K.e += dt;
      ctx.addTime(dt);
      for (const f of frames) f(dt, time);
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));
    K.thread = (u) => { K.ui.thread.style.width = `${clamp(u, 0, 1) * 100}%`; };

    /* ---------- a timeline of named phases with relative weights, fitted into the available time */
    K.budget = (natural) => (ctx.stepSec ? ctx.stepSec : natural);
    K.timeline = (phases, total) => {
      const sum = phases.reduce((a, p) => a + (p.w || p.sec || 1), 0);
      let at = 0;
      return phases.map((p) => {
        const sec = p.fixed ? p.sec : ((p.w || p.sec || 1) / sum) * total;
        const r = { ...p, start: at, sec };
        at += sec;
        return r;
      });
    };

    /* ---------- the water as a touch surface (anywhere except the stones / head) */
    K.touch = (h) => {
      const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".rk-head, .rk-foot, .stone, button, a, input");
      let id = null;
      const down = (ev) => {
        if (!K.alive || skip(ev) || id != null) return;
        id = ev.pointerId;
        if (h.down) h.down(ev.clientX, ev.clientY, ev);
      };
      const move = (ev) => { if (ev.pointerId === id && h.move) h.move(ev.clientX, ev.clientY, ev); };
      const up = (ev) => { if (ev.pointerId !== id) return; id = null; if (h.up) h.up(ev.clientX, ev.clientY, ev); };
      window.addEventListener("pointerdown", down, true);
      window.addEventListener("pointermove", move, true);
      window.addEventListener("pointerup", up, true);
      window.addEventListener("pointercancel", up, true);
      document.documentElement.dataset.riteTap = "1"; // the eyes-closed veil lets touches through to the water
      offs.push(() => {
        window.removeEventListener("pointerdown", down, true);
        window.removeEventListener("pointermove", move, true);
        window.removeEventListener("pointerup", up, true);
        window.removeEventListener("pointercancel", up, true);
        document.documentElement.dataset.riteTap = "";
      });
    };
    K.rippleAt = (x, y, amp = 1) => {
      const wp = W.screenToWater(x, Math.max(y, W.horizonY() + 14));
      if (wp) W.ripple(wp[0], wp[1], amp);
      return wp;
    };

    /* ---------- stones (only where a decision is truly needed) */
    K.stone = (label, fn, o = {}) => {
      const el = ctx.stoneEl({ seed: o.seed || 700 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      K.ui.ctl.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    };
    K.clearStones = () => { K.ui.ctl.innerHTML = ""; };

    /* ---------- microphone: the breath and the voice become the controller */
    K.mic = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      } catch (_) { return null; }
      if (!K.alive) { stream.getTracks().forEach((tr) => tr.stop()); return null; }
      const AC2 = window.AudioContext || window.webkitAudioContext;
      const ac = new AC2();
      try { await ac.resume(); } catch (_) {}
      const src = ac.createMediaStreamSource(stream);
      const an = ac.createAnalyser();
      an.fftSize = 2048;
      src.connect(an);
      const buf = new Float32Array(an.fftSize);
      const spec = new Uint8Array(an.frequencyBinCount);
      const M = { level: 0, voiced: false, pitch: 0, noise: 0, floor: 0.004, hiss: 0 };
      let calib = 0;
      M.read = () => {
        an.getFloatTimeDomainData(buf);
        let rms = 0;
        for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
        rms = Math.sqrt(rms / buf.length);
        // adapt to the room: the floor follows quiet moments, so the meter means "your breath", not the fridge
        if (calib < 40) { M.floor = calib === 0 ? rms : M.floor * 0.9 + rms * 0.1; calib++; }
        else if (rms < M.floor * 1.6) M.floor = M.floor * 0.995 + rms * 0.005;
        const lv = clamp((rms - M.floor * 1.8) / 0.06, 0, 1);
        M.level = M.level * 0.6 + lv * 0.4;
        // pitch by autocorrelation (hum lives in 70–400 Hz)
        M.voiced = false;
        if (lv > 0.04) {
          const sr = ac.sampleRate, minL = Math.floor(sr / 420), maxL = Math.floor(sr / 65);
          let best = 0, bestL = 0, e0 = 0;
          for (let i = 0; i < 1024; i += 2) e0 += buf[i] * buf[i];
          for (let L = minL; L <= maxL; L++) {
            let c = 0;
            for (let i = 0; i < 1024; i += 2) c += buf[i] * buf[i + L];
            if (c > best) { best = c; bestL = L; }
          }
          const clarity = e0 > 0 ? best / e0 : 0;
          if (clarity > 0.55 && bestL) { M.voiced = true; const p = sr / bestL; M.pitch = M.pitch ? M.pitch * 0.7 + p * 0.3 : p; }
        }
        // breath (air) is broadband hiss: energy high in the spectrum without a clear pitch
        an.getByteFrequencyData(spec);
        let hi = 0, lo = 0;
        const binHz = ac.sampleRate / an.fftSize;
        for (let i = 1; i < spec.length; i++) { const f = i * binHz; if (f > 1500 && f < 6000) hi += spec[i]; else if (f < 600) lo += spec[i]; }
        M.hiss = M.hiss * 0.6 + clamp((hi / Math.max(1, lo + hi)) * lv * 3, 0, 1) * 0.4;
        return M;
      };
      M.stop = () => { try { stream.getTracks().forEach((tr) => tr.stop()); } catch (_) {} try { ac.close(); } catch (_) {} };
      offs.push(M.stop);
      return M;
    };

    /* ---------- motion: shaking and stillness of the hand holding the phone */
    K.motion = async () => {
      const M = { energy: 0, still: 0, ok: false };
      try {
        const DME = window.DeviceMotionEvent;
        if (DME && typeof DME.requestPermission === "function") {
          const r = await DME.requestPermission();
          if (r !== "granted") return null;
        }
      } catch (_) { /* Telegram path below */ }
      let last = null;
      const feed = (x, y, z) => {
        M.ok = true;
        if (last) {
          const d = Math.hypot(x - last[0], y - last[1], z - last[2]); // jerk-ish: gravity cancels out
          M.energy = M.energy * 0.85 + clamp(d / 6, 0, 2) * 0.15;
        }
        last = [x, y, z];
      };
      const h = (ev) => { const a = ev.accelerationIncludingGravity || ev.acceleration; if (a && a.x != null) feed(a.x, a.y, a.z); };
      window.addEventListener("devicemotion", h);
      offs.push(() => window.removeEventListener("devicemotion", h));
      const tg = window.Telegram && window.Telegram.WebApp;
      try {
        if (tg && tg.initData && tg.Accelerometer && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0")) {
          tg.Accelerometer.start({ refresh_rate: 60 }, () => {});
          const th = () => feed(tg.Accelerometer.x, tg.Accelerometer.y, tg.Accelerometer.z);
          tg.onEvent("accelerometerChanged", th);
          offs.push(() => { try { tg.offEvent("accelerometerChanged", th); tg.Accelerometer.stop(); } catch (_) {} });
        }
      } catch (_) {}
      return M;
    };

    /* ---------- an opening without a panel: a few lines rise from the water, then one stone */
    K.open = (lines, label, onGo, o = {}) => {
      K.ui.center.style.opacity = "1";
      K.setWord(o.word || "");
      const dur = K.sequence(lines, o.every || 2.6, { life: o.life || 7 });
      K.later(Math.min(dur, o.stoneAt != null ? o.stoneAt : 1.6), () => {
        K.stone(label, () => { K.clearStones(); onGo(); }, { mineral: "jade" });
      });
    };

    /* ---------- the end: exactly once, whatever is tapped how many times */
    K.cleanup = () => {
      if (!K.alive) return;
      K.alive = false;
      K.hush();
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      if (opts.onCleanup) try { opts.onCleanup(); } catch (_) {}
      document.querySelectorAll(".rk-rise").forEach((el) => el.remove());
      W.set("tint", [1, 1, 1, 0]);
      W.set("band", [8, 1.2, 0, 0]);
      W.set("orbCol", [1, 0.86, 0.66, 0]);
      W.set("flame", [0, 0.62, 4.6, 0]);
      ctx.restoreWeather();
    };
    K.end = (completed) => {
      if (ended) return;
      ended = true;
      K.cleanup();
      ctx.finish(Boolean(completed));
    };
    K.api = { destroy: K.cleanup };
    return K;
  }

  window.DSMRiteKit = { make, clamp, ease };
})();
