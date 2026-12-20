/* Rite: Wim Hof–style breathing (catalog: ciklicheskoe-dyhanie-s-pauzoj).
 * No cards, no frames: the technique rises out of the lake line by line as you scroll and dissolves
 * into the air above; the settings are words inside those lines; the start is a stone on the water.
 * Story of one round = one year of the lake:
 *   breathing series  → summer tide: the sun rises and warms with every breath, the water heaves with you
 *   hold on empty     → winter: the lake freezes still, frost grows over the glass, snow begins to fall, silence
 *   recovery breath   → spring: the ice cracks where you touched, a burst of sun melts it (15 s hold)
 *   release           → a wide ring spreads across the open water
 * Guidance is sound first (soft breath, a low bowl): a device voice is used only when it is a good one.
 * Timing is yours: the hold ends when *your body* asks for air (tap the water), never by a target.
 * Safety comes first: lying down, on dry land, never in water or while driving. */
(function () {
  "use strict";
  const ID = "ciklicheskoe-dyhanie-s-pauzoj";
  const PACE = { calm: [2.3, 1.9], std: [1.75, 1.35], fast: [1.35, 1.05] };
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const fmt = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const CYCLE = { breaths: [20, 30, 40, 50, 60], rounds: [2, 3, 4], pace: ["calm", "std", "fast"], fullPre: [false, true], recovery: [15, 20, 25, 30], guide: ["sound", "voice"], eyes: [false, true] };

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const V = window.DSMVoice;
    const saved = ls.get("dsm_whm_cfg", {});
    const cfg = Object.assign({ breaths: 30, rounds: 3, pace: "std", fullPre: false, recovery: 15, guide: "sound", eyes: false }, saved);
    if (!("guide" in saved)) cfg.guide = "sound"; // the old "voice: on" default read like a robot; sound leads now
    const history = ls.get("dsm_whm_v1", []);
    const last = history[history.length - 1];
    const safeSeen = ls.get("dsm_whm_safe", false);
    let phase = "setup", round = 0, e = 0, n = 0, holds = [], paused = false, lastHalf = -1, mark = 0, alive = true, starting = false;
    let clock = 0;

    scr.classList.add("rite", "rite-whm");
    const frostCv = document.createElement("canvas");
    frostCv.className = "rite-frost";
    document.body.appendChild(frostCv);
    const frost = new window.DSMFrost.Frost(frostCv);
    const rime = document.createElement("div");
    rime.className = "rite-rime";
    document.body.appendChild(rime);

    scr.insertAdjacentHTML("beforeend", `
      <div class="whm-top layer">
        <div class="whm-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="rite-center" style="opacity:0">
        <div class="rite-big"></div>
        <div class="rite-word"></div>
        <div class="rite-hint"></div>
        <div class="rite-rings"></div>
      </div>
      <div class="run-foot layer whm-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { big: $(".rite-big"), word: $(".rite-word"), hint: $(".rite-hint"), rings: $(".rite-rings"), round: $(".whm-round"), ctl: $(".ctl"), center: $(".rite-center"), verses: $(".whm-verses") };
    $(".rite-x").addEventListener("click", () => leave(false));

    /* ---------------- words that surface and dissolve */
    // a word rises out of the water (blurred, low) and the previous one evaporates upward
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

    /* ---------------- guidance: sound first, a voice only when it is a good one */
    const goodVoice = () => Boolean(V && V.good && V.good(ctx.lang));
    const BOWL = { begin: [392, 0.5, 0.034], again: [392, 0.45, 0.028], last: [300, 0.6, 0.03], hold: [260, 0.9, 0.034], minutes: [260, 0.55, 0.02], recover: [440, 0.5, 0.03], release: [392, 0.7, 0.026], after: [330, 1, 0.036] };
    function cue(kind, vars) {
      if (cfg.guide === "voice" && goodVoice()) { V.say(t(`whm.v.${kind}`, vars), ctx.lang, { force: true, rate: 0.86, pitch: 0.95, volume: 0.85 }); return; }
      const b = BOWL[kind];
      if (b && ctx.soundOn() && AC && AC.playCue) AC.playCue(b[0], b[1], b[2]);
    }
    const breath = (inhale, dur, level, warmth = 0.55) => {
      if (!ctx.soundOn() || !AC) return;
      if (AC.playBreath) AC.playBreath({ inhale, dur, level, warmth });
      else if (AC.playBreathGlide) AC.playBreathGlide(inhale ? 220 : 300, inhale ? 300 : 220, dur, 0.02);
    };

    /* ---------------- the opening: technique rising out of the lake */
    function optWord(key) {
      const v = cfg[key];
      const label = key === "breaths" ? t("whm.o.breaths", { n: v }) : key === "rounds" ? t("whm.o.rounds", { n: v })
        : key === "pace" ? t(`whm.o.pace.${v}`) : key === "fullPre" ? t(v ? "whm.o.fullPreOn" : "whm.o.fullPreOff")
        : key === "recovery" ? t("whm.o.recovery", { n: v }) : key === "guide" ? t(`whm.o.guide.${v}`) : t(v ? "whm.o.eyesClosed" : "whm.o.eyesOpen");
      return `<button type="button" class="wv-opt" data-k="${key}"><span>${esc(label)}</span></button>`;
    }
    function voiceNote() {
      return cfg.guide === "voice" && !goodVoice() ? `<p class="wv-note">${esc(t("whm.o.voiceWeak"))}</p>` : "";
    }
    // typography for lines that must never break badly: no dash at a line start, no hanging one-letter words
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    function renderVerses() {
      const v = (cls, html) => `<div class="wv ${cls}">${html}</div>`;
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(t("whm.kicker")))}</div><h1>${esc(typo(t("rite." + ID)))}</h1><p class="wv-sub">${esc(typo(t("whm.vs.sub")))}</p><p class="wv-scrollhint">${esc(typo(t("whm.vs.scroll")))}<i>↓</i></p>`)}
        ${v("", `<p>${esc(typo(t("whm.vs.tide")))}</p>`)}
        ${v("", `<p>${esc(typo(t("whm.vs.still")))}</p>`)}
        ${v("", `<p>${esc(typo(t("whm.vs.spring")))}</p>`)}
        ${v("", `<p>${esc(typo(t("whm.vs.ring")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(t("whm.vs.land")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(t("whm.vs.never")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(t("whm.vs.notfor")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(t("whm.vs.signs")))}</p>`)}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(t("whm.o.tapHint")))}</p>
          <p>${optWord("breaths")} · ${optWord("rounds")}</p>
          <p>${esc(t("whm.o.paceLead"))} ${optWord("pace")}</p>
          <p>${esc(t("whm.o.lastLead"))} ${optWord("fullPre")}</p>
          <p>${esc(t("whm.o.recoveryLead"))} ${optWord("recovery")}</p>
          <p>${esc(t("whm.o.guideLead"))} ${optWord("guide")} · ${optWord("eyes")}</p>${voiceNote()}`)}
        ${last && last.holds && last.holds.length ? v("", `<p class="wv-quiet">${esc(t("whm.last"))}: ${last.holds.map(fmt).join(" · ")}</p><p class="wv-tiny">${esc(typo(t("whm.noRace")))}</p>`) : ""}
        ${v("wv-noise", `<p>${esc(typo(t("whm.vs.noise")))}</p><div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(t(safeSeen ? "whm.vs.ready" : "whm.vs.readyFirst")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        ls.set("dsm_whm_cfg", cfg);
        SN.haptic("select");
        const box = b.closest(".wv");
        const tmp = document.createElement("div");
        tmp.innerHTML = optWord(k);
        b.innerHTML = tmp.firstChild.innerHTML;
        syncUnder(box);
        b.animate && b.animate([{ opacity: 0.2, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 420 });
        const note = box.querySelector(".wv-note");
        if (note) note.remove();
        if (k === "guide") {
          box.querySelector(".wv-a").insertAdjacentHTML("beforeend", voiceNote());
          syncUnder(box);
          if (cfg.guide === "voice" && goodVoice()) V.say(t("whm.v.begin"), ctx.lang, { force: true, rate: 0.86, pitch: 0.95 });
        }
        if (k === "pace") breath(true, PACE[cfg.pace][0], 0.45);
      }));
      // each line exists twice: the real one above the surface, and its refracted image below it.
      // the waterline cuts through the line as it rises, so the words visibly come up out of the water
      ui.verses.querySelectorAll(".wv").forEach((box) => {
        const a = document.createElement("div");
        a.className = "wv-a";
        while (box.firstChild) a.appendChild(box.firstChild);
        box.appendChild(a);
        syncUnder(box);
      });
      const noise = ui.verses.querySelector(".wv-scale");
      if (ctx.waterScale) ctx.waterScale(noise, ctx.lastNoise ? ctx.lastNoise() : 5, (val) => { noiseVal = val; });
    }
    function syncUnder(box) {
      let u = box.querySelector(".wv-u");
      if (!u) { u = document.createElement("div"); u.className = "wv-u"; u.setAttribute("aria-hidden", "true"); box.appendChild(u); }
      const a = box.querySelector(".wv-a");
      u.innerHTML = "";
      a.childNodes.forEach((n) => { if (n.nodeType === 1 && !n.classList.contains("wv-scale")) u.appendChild(n.cloneNode(true)); });
      u.querySelectorAll("button").forEach((b) => b.setAttribute("tabindex", "-1"));
    }
    // one shared refraction filter for every line under the surface
    if (!document.getElementById("whm-wave-svg")) {
      document.body.insertAdjacentHTML("beforeend", `<svg id="whm-wave-svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="whm-wave" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence id="whm-wave-t" type="fractalNoise" baseFrequency="0.008 0.06" numOctaves="1" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    }
    const waveT = document.getElementById("whm-wave-t");
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    let verseEls = [], rose = new WeakSet(), autoRise = null, userTouched = false;
    function mountVerses() {
      renderVerses();
      verseEls = Array.from(ui.verses.querySelectorAll(".wv"));
      ui.verses.scrollTop = 0;
      const stop = () => { userTouched = true; autoRise = null; };
      ["pointerdown", "wheel", "touchstart"].forEach((ev) => ui.verses.addEventListener(ev, stop, { passive: true }));
      // the opening line rises by itself out of the water to the middle of the sky
      const first = verseEls[0];
      const target = first ? Math.max(0, first.offsetTop - window.innerHeight * 0.34) : 0;
      autoRise = { from: 0, to: target, t: 0, dur: 3.2 };
    }
    // every frame: lines below the waterline are under water (wavering, blurred, dim);
    // lines high in the sky thin out and blow away like breath on a cold morning
    function styleVerses(dt) {
      if (!verseEls.length) return;
      if (autoRise && !userTouched) {
        autoRise.t += dt;
        const u = ease(autoRise.t / autoRise.dur);
        ui.verses.scrollTop = autoRise.from + (autoRise.to - autoRise.from) * u;
        if (autoRise.t >= autoRise.dur) autoRise = null;
      }
      const vh = window.innerHeight;
      const water = vh * 0.68, air = vh * 0.2;
      // the surface breathes: the refraction slowly drifts
      if (waveT && (Math.floor(clock * 30) % 2 === 0)) waveT.setAttribute("baseFrequency", `${(0.008 + Math.sin(clock * 0.7) * 0.002).toFixed(4)} ${(0.06 + Math.sin(clock * 1.1) * 0.012).toFixed(4)}`);
      for (let i = 0; i < verseEls.length; i++) {
        const el = verseEls[i];
        const r = el.getBoundingClientRect();
        if (r.bottom < -40 || r.top > vh + 40) { el.style.opacity = "0"; continue; }
        const wl = water - r.top; // waterline inside this line, px from its top
        el.style.setProperty("--wl", `${wl.toFixed(1)}px`);
        el.classList.toggle("wet", wl < r.height + 4);
        el.classList.toggle("dry", wl > 0);
        const u = el.querySelector(".wv-u");
        if (u && wl < r.height + 4) u.style.transform = `translate3d(${(Math.sin(clock * 1.3 + i * 1.7) * 2.5).toFixed(2)}px, 0, 0)`;
        // deep under the surface the image fades into the water
        const deep = clamp01((r.top - water) / (vh * 0.22));
        // high in the sky the line thins out and blows away like breath on a cold morning (no reflow: transform only)
        const cy = r.top + r.height * 0.5;
        const up = clamp01((air + r.height * 0.3 - cy) / (vh * 0.22));
        el.style.opacity = ((1 - deep * 0.9) * (1 - up)).toFixed(3);
        el.style.filter = up > 0.02 ? `blur(${(up * 6).toFixed(2)}px)` : "none";
        el.style.transform = up > 0.001 ? `translate3d(0, ${(-up * 18).toFixed(2)}px, 0) scale(${(1 + up * 0.04).toFixed(4)})` : "none";
        // the moment a line breaks the surface, the lake answers with a small ring
        if (wl > r.height * 0.5 && !rose.has(el) && phase === "setup") {
          rose.add(el);
          const wp = W.screenToWater(window.innerWidth * (0.35 + 0.3 * ((i * 0.37) % 1)), Math.max(water + 30, vh * 0.74));
          if (wp) W.ripple(wp[0], wp[1], 0.55);
        }
      }
    }
    function dissolveVerses() {
      verseEls.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        el.animate([{ opacity: el.style.opacity || 1, transform: el.style.transform || "none", filter: el.style.filter || "none" },
          { opacity: 0, transform: "translate3d(0,-40px,0)", filter: "blur(8px)", letterSpacing: ".16em" }],
          { duration: 1100, delay: i * 40, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
      });
      setTimeout(() => { ui.verses.remove(); verseEls = []; }, 1400);
    }

    function renderSetup() {
      mountVerses();
      ui.round.textContent = "";
      ui.ctl.innerHTML = "";
      const go = ctx.stoneEl({ seed: 611, w: safeSeen ? 150 : 220, h: safeSeen ? 84 : 92, mineral: "jade", label: t(safeSeen ? "whm.start" : "whm.agree"), cls: "main", fs: safeSeen ? 17 : 14.5 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, () => { ls.set("dsm_whm_safe", true); begin(); }, { delay: 1.6 });
    }

    /* ---------------- flow */
    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      const pause = ctx.stoneEl({ seed: 612, w: 96, h: 64, mineral: "basalt", label: t("run.pause"), cls: "small" });
      ui.ctl.appendChild(pause);
      ctx.liveStone(pause, () => {
        if (phase !== "breathe") return;
        paused = !paused;
        pause.querySelector("b").textContent = paused ? t("run.resume") : t("run.pause");
        if (paused && AC && AC.stopBreathGlide) AC.stopBreathGlide();
      }, { delay: 0.8, repeatMs: 400 });
      if (cfg.eyes) ctx.setEyes(true);
      AMB.duck(0.55);
      round = 0;
      holds = [];
      setTimeout(() => { if (!alive) return; ui.center.style.opacity = "1"; startRound(); }, 900);
      ctx.track("whm_start", { breaths: cfg.breaths, rounds: cfg.rounds, pace: cfg.pace, guide: cfg.guide });
    }
    // the pause stone belongs to the breathing series only; elsewhere it sinks out of the way
    const showPause = (on) => { const st = ui.ctl.querySelector(".stone"); if (st && phase !== "after") { st.style.transition = "opacity .6s"; st.style.visibility = ""; st.style.opacity = on ? "" : "0"; st.style.pointerEvents = on ? "" : "none"; } };
    function setPhase(p) { phase = p; if (p !== "after") showPause(p === "breathe"); e = 0; lastHalf = -1; mark = 0; document.documentElement.dataset.riteTap = p === "hold" ? "1" : ""; }
    function startRound() {
      round++;
      surface(ui.round, t("whm.round", { n: round, m: cfg.rounds }));
      ui.rings.innerHTML = "";
      n = 0;
      setPhase("breathe");
      surface(ui.hint, round === 1 ? t("whm.breatheHint") : "");
      cue(round === 1 ? "begin" : "again");
    }
    function toHold() {
      setPhase("hold");
      frost.start();
      AMB.duck(1);
      surface(ui.word, t("whm.hold"));
      surface(ui.hint, t("whm.holdHint"));
      cue("hold");
      SN.haptic("soft");
      setTimeout(() => alive && phase === "hold" && SN.haptic("soft"), 260);
    }
    function endHold(x, y) {
      if (phase !== "hold") return;
      holds.push(e);
      frost.crack(x, y);
      setTimeout(() => frost.melt(3.2), 700);
      setPhase("recover");
      SN.haptic("medium");
      breath(true, 2.2, 0.55, 0.45);
      surface(ui.word, t("whm.recover"));
      surface(ui.hint, t("whm.recoverHint", { n: cfg.recovery || 15 }));
      cue("recover");
      const wp = x != null ? W.screenToWater(x, Math.max(y, window.innerHeight * 0.62)) : null;
      W.ripple(wp ? wp[0] : 0, wp ? wp[1] : 8, 1.6);
    }
    function toRelease() {
      setPhase("release");
      surface(ui.word, t("br.out"));
      surface(ui.hint, "");
      cue("release");
      breath(false, 3.4, 0.45, 0.6);
      for (let k = 0; k < 3; k++) setTimeout(() => alive && W.ripple(0, 8, 2.2 - k * 0.5), k * 420);
      SN.haptic("soft");
    }
    function toAfter() {
      setPhase("after");
      AMB.duck(0.25);
      surface(ui.round, "");
      surface(ui.word, t("whm.after"));
      surface(ui.hint, t("whm.afterHint"));
      cue("after");
      ui.rings.innerHTML = holds.map((h, i) => `<span class="ice-ring" style="--k:${i}"><b>${fmt(h)}</b><small>${esc(t("whm.roundShort", { n: i + 1 }))}</small></span>`).join("");
      if (last && last.holds && last.holds.length) ui.rings.insertAdjacentHTML("beforeend", `<div class="guidance">${esc(t("whm.last"))}: ${last.holds.map(fmt).join(" · ")}</div>`);
      ui.rings.insertAdjacentHTML("beforeend", `<div class="guidance">${esc(t("whm.noRace"))}</div>`);
      history.push({ ts: Date.now(), breaths: cfg.breaths, rounds: cfg.rounds, holds: holds.map((h) => Math.round(h)) });
      ls.set("dsm_whm_v1", history.slice(-40));
      ctx.track("whm_done", { holds: holds.map((h) => Math.round(h)).join(","), rounds: cfg.rounds });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 613, w: 150, h: 88, mineral: "jade", label: ctx.doneLabel || t("whm.done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    // tap on water / anywhere ends the hold (when the body asks)
    const onTap = (ev) => {
      if (phase !== "hold" || e < 3) return;
      ev.stopPropagation();
      endHold(ev.clientX, ev.clientY);
    };
    window.addEventListener("pointerdown", onTap, true);

    /* ---------------- per-frame nature */
    const frame = (dt) => {
      if (!alive) return;
      clock += dt;
      if (phase === "setup") { styleVerses(dt); W.set("chop", 0.12); return; }
      if (paused) return;
      e += dt;
      ctx.addTime(dt);
      const day = W.daylight();
      if (phase === "breathe") {
        const [inS, outS] = PACE[cfg.pace] || PACE.std;
        const per = inS + outS;
        const k = Math.floor(e / per);
        if (k >= cfg.breaths) {
          ui.big.textContent = "";
          ui.word.style.opacity = "1";
          surface(ui.hint, "");
          if (cfg.fullPre) {
            // legacy option: one last deep breath, 10 s on full lungs, then let go into the hold
            setPhase("full");
            surface(ui.word, t("whm.fullIn"));
            breath(true, 2.2, 0.5, 0.5);
            cue("recover");
            return;
          }
          setPhase("last");
          surface(ui.word, t("whm.lastOut"));
          cue("last");
          breath(false, 3.2, 0.42, 0.65);
          return;
        }
        const u = e - k * per;
        const half = u < inS ? 0 : 1;
        const b = half === 0 ? ease(u / inS) : 1 - ease((u - inS) / outS);
        const prog = (k + b * 0.5) / cfg.breaths;
        if (k * 2 + half !== lastHalf) {
          lastHalf = k * 2 + half;
          if (half === 0) {
            n = k + 1;
            ui.big.textContent = String(n);
            ui.word.textContent = t("br.in");
            // one soft touch at the start of each breath; a little firmer every ten
            SN.haptic(n % 10 === 0 ? "light" : "soft");
            breath(true, inS * 0.98, 0.3 + prog * 0.2, 0.55 - prog * 0.1);
            if (round === 1 && n === 4) surface(ui.hint, "");
          } else {
            ui.word.textContent = t("br.out");
            breath(false, outS * 1.25, 0.26 + prog * 0.16, 0.6);
            W.ripple(0, 8.4, 0.7 + prog * 0.6);
          }
        }
        ui.word.style.opacity = String(0.55 + b * 0.45);
        W.set("orb", [0, 0.85 + b * 0.42 + prog * 0.3, 9, 0.15 + b * 0.16 + prog * 0.14]);
        W.set("orbCol", [1, 0.8 + prog * 0.1, 0.55 + prog * 0.15, (0.55 + b * 0.6) * (1 + prog * 0.9) * (1 + day * 0.8)]);
        W.set("tint", [1.1, 1.0, 0.88, 0.08 + prog * 0.28]);
        W.set("chop", 0.25 + (1 - b) * 0.9 + prog * 0.4);
        W.set("snow", 0); W.set("mist", 0.08); W.set("wind", 0.35);
        rime.style.opacity = "0";
      } else if (phase === "full") {
        const left = 10 - e;
        ui.big.textContent = String(Math.max(0, Math.ceil(left)));
        W.set("orb", [0, 1.15, 9, 0.3]);
        W.set("chop", 0.05);
        if (left <= 0) { setPhase("last"); ui.big.textContent = ""; surface(ui.word, t("whm.lastOut")); cue("last"); breath(false, 3.2, 0.42, 0.65); }
      } else if (phase === "last") {
        ui.word.style.opacity = "1";
        W.set("orb", [0, 0.8, 9, 0.12]);
        W.set("chop", 0.15);
        if (e > 3.2) toHold();
      } else if (phase === "hold") {
        frost.step(dt);
        ui.big.textContent = fmt(e);
        const cold = Math.min(1, e / 40);
        W.set("chop", 0.008); W.set("rain", 0);
        W.set("wind", 0);
        W.set("tint", [0.8, 0.92, 1.12, 0.18 + cold * 0.32]);
        W.set("mist", 0.12 + cold * 0.35);
        W.set("snow", e > 6 ? Math.min(0.45, (e - 6) / 30) : 0);
        W.set("orb", [0, 0.7, 12, 0.07]);
        W.set("orbCol", [0.85, 0.92, 1, 0.3 + (1 - day) * 0.2]);
        rime.style.opacity = String(Math.min(0.9, e / 45));
        if (e > 9 && ui.hint.textContent) surface(ui.hint, "");
        const m = Math.floor(e / 60);
        if (m > mark) {
          mark = m;
          cue("minutes", { m });
          if (e > 210 && cfg.guide === "voice" && goodVoice()) V.say(t("whm.v.free"), ctx.lang, { force: true, rate: 0.86 });
        }
      } else if (phase === "recover") {
        const left = (cfg.recovery || 15) - e;
        ui.big.textContent = String(Math.max(0, Math.ceil(left)));
        const burst = Math.min(1, e / 2.5);
        W.set("orb", [0, 1.0 + burst * 0.45, 9, 0.22 + burst * 0.75]);
        W.set("orbCol", [1, 0.84, 0.56, 1.6 + burst * 3.4 * (1 + day * 0.8)]);
        W.set("tint", [1.2, 1.04, 0.78, 0.42]);
        W.set("snow", 0); W.set("mist", 0.1); W.set("chop", 0.05);
        rime.style.opacity = "0";
        if (left <= 0) toRelease();
      } else if (phase === "release") {
        ui.big.textContent = "";
        W.set("orb", [0, 1.1, 9, 0.24]);
        W.set("orbCol", [1, 0.86, 0.66, 1.0 + day * 0.4]);
        W.set("tint", [1.05, 1.0, 0.92, 0.12]);
        W.set("chop", 0.3);
        if (e > 4) {
          if (round < cfg.rounds) { setPhase("rest"); surface(ui.word, t("whm.rest")); surface(ui.hint, ""); }
          else toAfter();
        }
      } else if (phase === "rest") {
        ui.big.textContent = "";
        W.set("chop", 0.25);
        if (e > 6) startRound();
      } else if (phase === "after") {
        ui.big.textContent = fmt(e);
        W.set("orb", [0, 0.95, 10, 0.2]);
        W.set("orbCol", [1, 0.88, 0.7, 0.8 + day * 0.5]);
        W.set("tint", [1, 1, 1, 0]);
        W.set("chop", 0.08);
        W.set("snow", 0); W.set("mist", 0.12);
      }
    };
    W.onFrame(frame);

    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      window.removeEventListener("pointerdown", onTap, true);
      document.documentElement.dataset.riteTap = "";
      frost.destroy();
      frostCv.remove();
      rime.remove();
      if (V) V.cancel();
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("snow", 0); W.set("tint", [1, 1, 1, 0]);
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (!alive) return;
      cleanup();
      ctx.finish(completed && holds.length >= cfg.rounds);
    }
    renderSetup();
    return { destroy: cleanup };
  });
})();
