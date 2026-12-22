/* Rite: physiological sigh — «Туман над водой» (catalog: fiziologicheskij-vzdoh).
 * Mist lies over the person's own water, and the water is as restless as they are (the 0–10 they
 * mark on the way in sets the chop and the density of the mist). Every sigh blows the mist further
 * toward the horizon and stills the water; after a minute the lake is a mirror under the real sky.
 *   inhale (nose)       — a finger rests on the water: the water lifts under it, the mist draws in
 *   top-up (no exhale)  — lift and press again at once: a short bright swell, "filled to the brim"
 *   long exhale (mouth) — let go: a path of calm runs from the finger to the horizon, the mist is blown away
 *   pause               — stillness, a mirror
 * No touch at all → the rhythm leads by itself (sound + haptics), so it works with eyes closed.
 * The microphone is optional: when allowed, the exhale itself is the wind and its length is measured by ear. */
(function () {
  "use strict";
  const ID = "fiziologicheskij-vzdoh";
  const LEAD = { in: 2.0, gap: 0.25, sip: 0.7, out: 7.0, rest: 2.2 };
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const LENS = [1, 3, 5];

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const cfg = Object.assign({ min: 1, mic: false }, ctx.first ? {} : ls.get("dsm_sigh_cfg", {}));
    const history = ls.get("dsm_sigh_v1", []);
    const last = history[history.length - 1];
    // inside a program the step decides the length: ~11 s per sigh after a short arrival
    const budget = ctx.stepSec ? Math.min(ctx.stepSec, 300) : cfg.min * 60;
    const cycles = Math.max(3, Math.round((budget - 6) / 11));
    let alive = true, phase = "setup", e = 0, clock = 0, k = 0, led = true, starting = false;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    let mist0 = 0.5, chop0 = 1, clear = 0, clearFrom = 0;
    let down = false, downAt = 0, tx = innerWidth / 2, ty = innerHeight * 0.72, idle = 0;
    let sipped = 0, outs = [], outStart = 0, mic = null, micHeard = 0, micOn = false, pathT = 0;

    scr.classList.add("rite", "rite-whm", "rite-sigh");
    scr.insertAdjacentHTML("beforeend", `
      <div class="whm-top layer">
        <div class="whm-round meta-air sigh-dots"></div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="rite-center" style="opacity:0">
        <div class="rite-word"></div>
        <div class="rite-hint"></div>
        <div class="rite-rings"></div>
      </div>
      <div class="run-foot layer whm-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { word: $(".rite-word"), hint: $(".rite-hint"), rings: $(".rite-rings"), dots: $(".sigh-dots"), ctl: $(".ctl"), center: $(".rite-center"), verses: $(".whm-verses") };
    $(".rite-x").addEventListener("click", () => leave(false));

    /* ---------------- words rise out of the water and evaporate */
    function surface(el, text) {
      if (el.textContent === text) return;
      if (!el.textContent || !el.animate) { el.textContent = text; if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 700, easing: "cubic-bezier(.2,.7,.2,1)" }); return; }
      const out = el.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-12px) scale(1.03)", filter: "blur(5px)" }], { duration: 320, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => {
        if (!alive) return;
        el.textContent = text;
        out.cancel();
        if (text) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 650, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
    }
    const breath = (inhale, dur, level, warmth = 0.55) => {
      if (!ctx.soundOn() || !AC) return;
      if (AC.playBreath) AC.playBreath({ inhale, dur, level, warmth });
      else if (AC.playBreathGlide) AC.playBreathGlide(inhale ? 220 : 300, inhale ? 300 : 220, dur, 0.02);
    };
    const hush = () => { if (AC && AC.stopBreathGlide) AC.stopBreathGlide(); };
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");

    /* ---------------- the opening: lines out of the mist, the 0–10 on the water, one stone */
    const optWord = (key) => {
      const label = key === "min" ? t("sigh.o.min", { n: cfg.min }) : t(cfg.mic ? "sigh.o.micOn" : "sigh.o.micOff");
      return `<button type="button" class="wv-opt" data-k="${key}"><span>${esc(label)}</span></button>`;
    };
    if (!document.getElementById("whm-wave-svg")) {
      document.body.insertAdjacentHTML("beforeend", `<svg id="whm-wave-svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="whm-wave" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence id="whm-wave-t" type="fractalNoise" baseFrequency="0.008 0.06" numOctaves="1" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    }
    let verseEls = [], rose = new WeakSet(), autoRise = null, userTouched = false;
    function renderVerses() {
      const v = (cls, html) => `<div class="wv ${cls}">${html}</div>`;
      ui.verses.innerHTML = ctx.first ? `
        ${v("wv-title wv-first", `<h1>${esc(typo(t("first.stone")))}</h1><p>${esc(typo(t("sigh.vs.how")))}</p><p class="wv-note">${esc(typo(t("sigh.vs.safe")))}</p>`)}` : `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || t("sigh.kicker")))}</div><h1>${esc(typo(t("rite." + ID)))}</h1><p class="wv-sub">${esc(typo(t("sigh.vs.sub")))}</p><p class="wv-scrollhint">${esc(typo(t("whm.vs.scroll")))}<i>↓</i></p>`)}
        ${v("", `<p>${esc(typo(t("sigh.vs.how")))}</p>`)}
        ${v("", `<p>${esc(typo(t("sigh.vs.touch")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(t("sigh.vs.safe")))}</p>`)}
        ${ctx.stepSec ? "" : v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(t("whm.o.tapHint")))}</p><p>${optWord("min")} · ${optWord("mic")}</p>`)}
        ${last && last.outs && last.outs.length ? v("", `<p class="wv-quiet">${esc(t("sigh.last", { s: Math.round(Math.max(...last.outs)) }))}</p>`) : ""}
        ${v("wv-noise", `<p>${esc(typo(t("sigh.vs.noise")))}</p><div class="wv-scale"></div>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const key = b.dataset.k;
        if (key === "min") cfg.min = LENS[(LENS.indexOf(cfg.min) + 1) % LENS.length];
        else cfg.mic = !cfg.mic;
        ls.set("dsm_sigh_cfg", cfg);
        SN.haptic("select");
        const tmp = document.createElement("div");
        tmp.innerHTML = optWord(key);
        b.innerHTML = tmp.firstChild.innerHTML;
        syncUnder(b.closest(".wv"));
      }));
      ui.verses.querySelectorAll(".wv").forEach((box) => {
        const a = document.createElement("div");
        a.className = "wv-a";
        while (box.firstChild) a.appendChild(box.firstChild);
        box.appendChild(a);
        syncUnder(box);
      });
      const noise = ui.verses.querySelector(".wv-scale");
      if (ctx.waterScale && noise) ctx.waterScale(noise, noiseVal, (val) => { noiseVal = val; setMistFor(val); });
    }
    function syncUnder(box) {
      let u = box.querySelector(".wv-u");
      if (!u) { u = document.createElement("div"); u.className = "wv-u"; u.setAttribute("aria-hidden", "true"); box.appendChild(u); }
      const a = box.querySelector(".wv-a");
      u.innerHTML = "";
      a.childNodes.forEach((n) => { if (n.nodeType === 1 && !n.classList.contains("wv-scale")) u.appendChild(n.cloneNode(true)); });
      u.querySelectorAll("button").forEach((b) => b.setAttribute("tabindex", "-1"));
    }
    function mountVerses() {
      renderVerses();
      verseEls = Array.from(ui.verses.querySelectorAll(".wv"));
      ui.verses.scrollTop = 0;
      const stop = () => { userTouched = true; autoRise = null; };
      ["pointerdown", "wheel", "touchstart"].forEach((ev) => ui.verses.addEventListener(ev, stop, { passive: true }));
      const first = verseEls[0];
      autoRise = { from: 0, to: first ? Math.max(0, first.offsetTop - innerHeight * (ctx.first ? 0.16 : 0.34)) : 0, t: 0, dur: 3.2 };
    }
    const waveT = () => document.getElementById("whm-wave-t");
    function styleVerses(dt) {
      if (!verseEls.length) return;
      if (autoRise && !userTouched) {
        autoRise.t += dt;
        ui.verses.scrollTop = autoRise.from + (autoRise.to - autoRise.from) * ease(autoRise.t / autoRise.dur);
        if (autoRise.t >= autoRise.dur) autoRise = null;
      }
      const vh = innerHeight, water = vh * 0.68, air = vh * 0.2;
      const wt = waveT();
      if (wt && (Math.floor(clock * 30) % 2 === 0)) wt.setAttribute("baseFrequency", `${(0.008 + Math.sin(clock * 0.7) * 0.002).toFixed(4)} ${(0.06 + Math.sin(clock * 1.1) * 0.012).toFixed(4)}`);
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
        const cy = r.top + r.height * 0.5;
        const up = clamp01((air + r.height * 0.3 - cy) / (vh * 0.22));
        el.style.opacity = ((1 - deep * 0.9) * (1 - up)).toFixed(3);
        el.style.filter = up > 0.02 ? `blur(${(up * 6).toFixed(2)}px)` : "none";
        el.style.transform = up > 0.001 ? `translate3d(${(up * 26).toFixed(2)}px, ${(-up * 14).toFixed(2)}px, 0)` : "none";
        if (wl > r.height * 0.5 && !rose.has(el) && phase === "setup") {
          rose.add(el);
          const wp = W.screenToWater(innerWidth * (0.35 + 0.3 * ((i * 0.37) % 1)), Math.max(water + 30, vh * 0.74));
          if (wp) W.ripple(wp[0], wp[1], 0.55);
        }
      }
    }
    // the mist leaves the way it came: sideways, with the wind
    function dissolveVerses() {
      verseEls.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        el.animate([{ opacity: el.style.opacity || 1, transform: el.style.transform || "none", filter: el.style.filter || "none" },
          { opacity: 0, transform: "translate3d(60px,-24px,0)", filter: "blur(9px)", letterSpacing: ".14em" }],
          { duration: 1200, delay: i * 50, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
      });
      setTimeout(() => { ui.verses.remove(); verseEls = []; }, 1500);
    }

    /* ---------------- the place answers the person's own number */
    function setMistFor(v) {
      mist0 = 0.42 + clamp01(v / 10) * 0.52;
      chop0 = 0.35 + clamp01(v / 10) * 1.6;
    }
    setMistFor(noiseVal);

    function renderSetup() {
      mountVerses();
      const go = ctx.stoneEl({ seed: 641, w: 150, h: 84, mineral: "jade", label: t("whm.start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, () => begin(), { delay: 1.6 });
    }

    /* ---------------- flow */
    async function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      AMB.duck(0.6);
      ctx.track("sigh_start", { cycles, mic: cfg.mic ? 1 : 0, before: Math.round(noiseVal) });
      if (cfg.mic) { mic = await openMic(); micOn = Boolean(mic); }
      setTimeout(() => {
        if (!alive) return;
        ui.center.style.opacity = "1";
        renderDots();
        surface(ui.hint, t("sigh.hint1"));
        toIn(true);
      }, 1100);
    }
    // the exhale through the mouth is broadband air: energy high in the spectrum, no pitch
    async function openMic() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
      let stream;
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (_) { return null; }
      if (!alive) { stream.getTracks().forEach((tr) => tr.stop()); return null; }
      const AC2 = window.AudioContext || window.webkitAudioContext;
      const ac = new AC2();
      try { await ac.resume(); } catch (_) {}
      const an = ac.createAnalyser();
      an.fftSize = 1024;
      ac.createMediaStreamSource(stream).connect(an);
      const buf = new Float32Array(an.fftSize), spec = new Uint8Array(an.frequencyBinCount);
      const M = { level: 0, hiss: 0, floor: 0.004, n: 0 };
      M.read = () => {
        an.getFloatTimeDomainData(buf);
        let rms = 0;
        for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
        rms = Math.sqrt(rms / buf.length);
        if (M.n < 40) { M.floor = M.n === 0 ? rms : M.floor * 0.9 + rms * 0.1; M.n++; }
        else if (rms < M.floor * 1.6) M.floor = M.floor * 0.995 + rms * 0.005;
        const lv = clamp01((rms - M.floor * 1.8) / 0.06);
        M.level = M.level * 0.6 + lv * 0.4;
        an.getByteFrequencyData(spec);
        let hi = 0, lo = 0;
        const binHz = ac.sampleRate / an.fftSize;
        for (let i = 1; i < spec.length; i++) { const f = i * binHz; if (f > 1500 && f < 6000) hi += spec[i]; else if (f < 600) lo += spec[i]; }
        M.hiss = M.hiss * 0.6 + clamp01((hi / Math.max(1, lo + hi)) * lv * 3) * 0.4;
        return M;
      };
      M.stop = () => { try { stream.getTracks().forEach((tr) => tr.stop()); } catch (_) {} try { ac.close(); } catch (_) {} };
      return M;
    }
    const offMic = () => { if (mic) mic.stop(); mic = null; };
    function renderDots() { ui.dots.textContent = Array.from({ length: cycles }, (_, i) => (i < k ? "●" : "○")).join(" "); }
    function setPhase(p) { phase = p; e = 0; }
    function toIn(lead) {
      led = lead;
      setPhase("in");
      clearFrom = clear;
      surface(ui.word, t("sigh.in"));
      SN.haptic("soft");
      breath(true, lead ? LEAD.in : 2.2, 0.42, 0.62);
      K_ripple(tx, ty, 0.5);
    }
    function toGap() { setPhase("gap"); }
    function toSip() {
      setPhase("sip");
      sipped++;
      surface(ui.word, t("sigh.sip"));
      SN.haptic("light");
      breath(true, 0.6, 0.5, 0.35);
      K_ripple(tx, ty, 0.9);
    }
    function toOut() {
      setPhase("out");
      outStart = clock;
      pathT = 0;
      micHeard = 0;
      surface(ui.word, t("sigh.out"));
      if (k === 0) surface(ui.hint, "");
      if (k === 2) surface(ui.hint, t("sigh.longer"));
      SN.haptic("medium");
      hush();
      breath(false, led ? LEAD.out : 6.5, 0.4, 0.68);
    }
    function toRest() {
      outs.push(Math.max(1, clock - outStart));
      k++;
      idle = 0;
      renderDots();
      setPhase("rest");
      surface(ui.word, "");
      if (k === 3) surface(ui.hint, "");
    }
    function toAfter() {
      setPhase("after");
      AMB.duck(0.25);
      surface(ui.dots, "");
      surface(ui.word, t("sigh.after"));
      const r = (s) => Math.round(s);
      if (outs.length >= 2) surface(ui.hint, t("sigh.outs", { a: r(outs[0]), b: r(outs[outs.length - 1]) }));
      history.push({ ts: Date.now(), before: Math.round(noiseVal), outs: outs.map((s) => Math.round(s * 10) / 10), sips: sipped, cycles: k, mic: micOn ? 1 : 0, led: led ? 1 : 0 });
      ls.set("dsm_sigh_v1", history.slice(-60));
      ctx.track("sigh_done", { cycles: k, sips: sipped, out_first: r(outs[0] || 0), out_last: r(outs[outs.length - 1] || 0) });
      SN.haptic("success");
      const done = ctx.stoneEl({ seed: 643, w: 150, h: 88, mineral: "jade", label: ctx.doneLabel || t("whm.done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
    }
    function K_ripple(x, y, amp) {
      const wp = W.screenToWater(x, Math.max(y, W.horizonY() + 14));
      if (wp) W.ripple(wp[0], wp[1], amp);
    }

    /* ---------------- the finger on the water */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".whm-top, .run-foot, .stone, button, a, input, .whm-verses");
    const onDown = (ev) => {
      if (!alive || phase === "setup" || phase === "after" || skip(ev)) return;
      down = true; downAt = clock; idle = 0;
      tx = ev.clientX; ty = Math.max(ev.clientY, W.horizonY() + 40);
      if (phase === "gap") { led = false; return toSip(); }
      if (phase === "in" || phase === "sip") { led = false; return; }
      if (phase === "rest" || (phase === "out" && e > 2)) {
        if (phase === "out") toRest();
        if (k >= cycles) return toAfter();
        return toIn(false);
      }
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      if (phase === "in" && !led) toGap();
      else if (phase === "sip" && !led) toOut();
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    document.documentElement.dataset.riteTap = "1";

    /* ---------------- per-frame nature */
    const frame = (dt) => {
      if (!alive) return;
      clock += dt;
      if (phase === "setup") {
        styleVerses(dt);
        W.set("mist", mist0); W.set("chop", chop0); W.set("wind", 0.2);
        return;
      }
      e += dt;
      ctx.addTime(dt);
      const lv = mic ? mic.read().level : 0;
      const hiss = mic ? mic.hiss : 0;
      // how clear the lake already is: every finished exhale takes away its share of mist
      const share = 1 / cycles;
      let lift = 0, wind = 0.12;
      if (phase === "in") {
        const dur = led ? LEAD.in : 2.2;
        lift = ease(e / dur) * 0.7;
        if (!led && !down && e > 0.2) toGap();
        if (led && e >= LEAD.in) toGap();
        if (!led && down && e > 4.5) { toGap(); }
      } else if (phase === "gap") {
        lift = 0.7;
        if (led && e >= LEAD.gap) toSip();
        else if (!led && e > 0.6) toOut(); // no second press: a single breath and a long exhale, no fuss
      } else if (phase === "sip") {
        lift = 0.7 + ease(e / 0.5) * 0.3;
        if (led && e >= LEAD.sip) toOut();
        if (!led && !down && e > 0.15) toOut();
        if (!led && down && e > 1.6) toOut();
      } else if (phase === "out") {
        const dur = led ? LEAD.out : 7;
        // with a microphone the breath itself is the wind; otherwise the wind follows the guide
        const mouth = micOn ? clamp01(hiss * 2.4 + lv * 0.8) : 1 - ease(e / dur) * 0.6;
        if (micOn && mouth > 0.12) micHeard = clock;
        wind = 0.25 + mouth * 1.6;
        lift = 1 - ease(e / Math.min(dur, 5));
        clear = Math.min(1, clearFrom + share * ease(e / dur));
        pathT += dt;
        // a path of calm runs from where the finger was, out to the horizon
        if (pathT > 0.32 && e < dur) {
          pathT = 0;
          const hy = W.horizonY();
          const fy = ty - (ty - hy - 8) * ease(e / dur);
          const fx = tx + (innerWidth / 2 - tx) * ease(e / dur);
          K_ripple(fx, fy, 0.35 + mouth * 0.5);
        }
        if (led && e >= LEAD.out) toRest();
        if (!led && micOn && micHeard && clock - micHeard > 1.4 && e > 3) toRest();
        if (!led && e > 14) toRest();
      } else if (phase === "rest") {
        lift = 0;
        clear = Math.min(1, Math.max(clear, k * share));
        idle += dt;
        if (k >= cycles && e > 1.6) return toAfter();
        if (led && e >= LEAD.rest) toIn(true);
        // the person stopped touching: the guide takes the rhythm back, gently
        if (!led && idle > 6) toIn(true);
      } else if (phase === "after") {
        clear = 1;
      }
      const day = W.daylight();
      const c = ease(clear);
      W.set("mist", Math.max(0.02, mist0 * (1 - c) * (1 - lift * 0.12)));
      W.set("chop", Math.max(0.01, chop0 * (1 - c * 0.97) + lift * 0.18));
      W.set("wind", wind * (1 - c * 0.6));
      W.set("tint", [1.0, 1.0, 1.02, 0.05 + (1 - c) * 0.08]);
      W.set("orb", [0, 0.72 + lift * 0.35, 9, 0.12 + lift * 0.1]);
      W.set("orbCol", [0.95, 0.96, 1, (0.35 + lift * 0.5) * (1 + day * 0.6)]);
    };
    W.onFrame(frame);

    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      document.documentElement.dataset.riteTap = "";
      offMic();
      hush();
      W.set("mist", 0.1); W.set("tint", [1, 1, 1, 0]);
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (!alive) return;
      cleanup();
      ctx.finish(completed && k >= cycles);
    }
    renderSetup();
    return { destroy: cleanup };
  });
})();
