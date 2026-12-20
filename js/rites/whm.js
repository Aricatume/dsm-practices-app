/* Rite: Wim Hof–style breathing (catalog: ciklicheskoe-dyhanie-s-pauzoj).
 * Story of one round = one year of the lake:
 *   breathing series  → summer tide: the sun rises and warms with every breath, the water heaves with you
 *   hold on empty     → winter: the lake freezes still, frost grows over the glass, snow begins to fall, silence
 *   recovery breath   → spring: the ice cracks where you touched, a burst of sun melts it (15 s hold)
 *   release           → a wide ring spreads across the open water
 * Timing is yours: the hold ends when *your body* asks for air (tap the water), never by a target.
 * Safety comes first: lying down, on dry land, never in water or while driving. */
(function () {
  "use strict";
  const ID = "ciklicheskoe-dyhanie-s-pauzoj";
  const PACE = { calm: [2.3, 1.9], std: [1.75, 1.35], fast: [1.35, 1.05] };
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));
  const fmt = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const V = window.DSMVoice;
    const say = (k, vars) => V && V.say(t(k, vars), ctx.lang);
    const cfg = Object.assign({ breaths: 30, rounds: 3, pace: "std", voice: true, eyes: false }, ls.get("dsm_whm_cfg", {}));
    const history = ls.get("dsm_whm_v1", []);
    const last = history[history.length - 1];
    let phase = "setup", round = 0, e = 0, n = 0, holds = [], paused = false, lastHalf = -1, mark = 0, alive = true;

    scr.classList.add("rite", "rite-whm");
    const frostCv = document.createElement("canvas");
    frostCv.className = "rite-frost";
    document.body.appendChild(frostCv);
    const frost = new window.DSMFrost.Frost(frostCv);
    const rime = document.createElement("div");
    rime.className = "rite-rime";
    document.body.appendChild(rime);

    scr.insertAdjacentHTML("beforeend", `
      <div class="run-head layer">
        <div class="titles"><div class="kicker">${esc(t("whm.kicker"))}</div>
          <div class="h-air sm" style="font-size:24px">${esc(t("rite." + ID))}</div>
          <div class="meta-air rite-round"></div></div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="rite-center">
        <div class="rite-big"></div>
        <div class="rite-word"></div>
        <div class="rite-hint"></div>
        <div class="rite-rings"></div>
      </div>
      <div class="rite-panel glass layer"></div>
      <div class="run-foot layer"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { big: $(".rite-big"), word: $(".rite-word"), hint: $(".rite-hint"), rings: $(".rite-rings"), panel: $(".rite-panel"), round: $(".rite-round"), ctl: $(".ctl"), center: $(".rite-center") };
    $(".rite-x").addEventListener("click", () => leave(false));

    /* ---------------- setup & safety */
    function opt(key, val, label) { return `<button type="button" class="wopt ${String(cfg[key]) === String(val) ? "on" : ""}" data-k="${key}" data-v="${val}">${esc(label)}</button>`; }
    function renderSetup() {
      const safeSeen = ls.get("dsm_whm_safe", false);
      ui.center.style.opacity = "0";
      ui.panel.innerHTML = `
        <div class="rp-title">${esc(t("whm.setupTitle"))}</div>
        <div class="whm-safety ${safeSeen ? "short" : ""}">
          <b>${esc(t("whm.safetyTitle"))}</b>
          <ul><li>${esc(t("whm.safe1"))}</li><li>${esc(t("whm.safe2"))}</li><li>${esc(t("whm.safe3"))}</li><li>${esc(t("whm.safe4"))}</li></ul>
        </div>
        <div class="opt-row"><span>${esc(t("whm.breaths"))}</span>${[20, 30, 40].map((v) => opt("breaths", v, String(v))).join("")}</div>
        <div class="opt-row"><span>${esc(t("whm.rounds"))}</span>${[2, 3, 4].map((v) => opt("rounds", v, String(v))).join("")}</div>
        <div class="opt-row"><span>${esc(t("whm.pace"))}</span>${opt("pace", "calm", t("whm.calm"))}${opt("pace", "std", t("whm.std"))}${opt("pace", "fast", t("whm.fast"))}</div>
        <div class="opt-row"><span>${esc(t("whm.voice"))}</span>${opt("voice", true, t("on"))}${opt("voice", false, t("off"))}</div>
        <div class="opt-row"><span>${esc(t("whm.eyes"))}</span>${opt("eyes", true, t("on"))}${opt("eyes", false, t("off"))}</div>
        ${last ? `<div class="guidance">${esc(t("whm.last"))}: ${last.holds.map(fmt).join(" · ")}</div>` : ""}
        <div class="guidance">${esc(t("whm.rule"))}</div>`;
      ui.panel.classList.remove("hidden");
      ui.panel.querySelectorAll(".wopt").forEach((b) => b.addEventListener("click", () => {
        const k = b.dataset.k, raw = b.dataset.v;
        cfg[k] = raw === "true" ? true : raw === "false" ? false : isNaN(Number(raw)) ? raw : Number(raw);
        ls.set("dsm_whm_cfg", cfg);
        SN.haptic("select");
        renderSetup();
      }));
      ui.ctl.innerHTML = "";
      const go = ctx.stoneEl({ seed: 611, w: 196, h: 96, mineral: "jade", label: t(safeSeen ? "whm.start" : "whm.agree"), cls: "main", fs: 15 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, () => { ls.set("dsm_whm_safe", true); begin(); });
    }

    /* ---------------- flow */
    function begin() {
      ui.panel.classList.add("hidden");
      ui.center.style.opacity = "1";
      ui.ctl.innerHTML = "";
      const pause = ctx.stoneEl({ seed: 612, w: 96, h: 64, mineral: "basalt", label: t("run.pause"), cls: "small" });
      ui.ctl.appendChild(pause);
      ctx.liveStone(pause, () => { if (phase === "breathe") { paused = !paused; pause.querySelector("b").textContent = paused ? t("run.resume") : t("run.pause"); if (paused && AC && AC.stopBreathGlide) AC.stopBreathGlide(); } });
      if (V) V.setEnabled(cfg.voice);
      if (cfg.eyes) ctx.setEyes(true);
      AMB.duck(0.5);
      round = 0;
      holds = [];
      startRound();
      ctx.track("whm_start", { breaths: cfg.breaths, rounds: cfg.rounds, pace: cfg.pace });
    }
    function setPhase(p) { phase = p; e = 0; lastHalf = -1; mark = 0; document.documentElement.dataset.riteTap = p === "hold" ? "1" : ""; }
    function startRound() {
      round++;
      ui.round.textContent = t("whm.round", { n: round, m: cfg.rounds });
      ui.rings.innerHTML = "";
      n = 0;
      setPhase("breathe");
      ui.hint.textContent = t("whm.breatheHint");
      say(round === 1 ? "whm.v.begin" : "whm.v.again");
    }
    function toHold() {
      setPhase("hold");
      frost.start();
      AMB.duck(1);
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      ui.word.textContent = t("whm.hold");
      ui.hint.textContent = t("whm.holdHint");
      say("whm.v.hold");
      SN.haptic("medium");
    }
    function endHold(x, y) {
      if (phase !== "hold") return;
      holds.push(e);
      frost.crack(x, y);
      setTimeout(() => frost.melt(3.2), 700);
      setPhase("recover");
      SN.haptic("heavy");
      if (AC && AC.playBreathGlide && ctx.soundOn()) AC.playBreathGlide(180, 340, 2.2, 0.035);
      ui.word.textContent = t("whm.recover");
      ui.hint.textContent = t("whm.recoverHint");
      say("whm.v.recover");
      const wp = x != null ? W.screenToWater(x, Math.max(y, window.innerHeight * 0.62)) : null;
      W.ripple(wp ? wp[0] : 0, wp ? wp[1] : 8, 1.6);
    }
    function toRelease() {
      setPhase("release");
      ui.word.textContent = t("br.out");
      ui.hint.textContent = "";
      say("whm.v.release");
      if (AC && AC.playBreathGlide && ctx.soundOn()) AC.playBreathGlide(320, 180, 3.2, 0.03);
      for (let k = 0; k < 3; k++) setTimeout(() => W.ripple(0, 8, 2.2 - k * 0.5), k * 420);
      SN.haptic("success");
    }
    function toAfter() {
      setPhase("after");
      AMB.duck(0.25);
      ui.round.textContent = "";
      ui.word.textContent = t("whm.after");
      ui.hint.textContent = t("whm.afterHint");
      say("whm.v.after");
      ui.rings.innerHTML = holds.map((h, i) => `<span class="ice-ring" style="--k:${i}"><b>${fmt(h)}</b><small>${esc(t("whm.roundShort", { n: i + 1 }))}</small></span>`).join("");
      if (last && last.holds.length) ui.rings.insertAdjacentHTML("beforeend", `<div class="guidance">${esc(t("whm.last"))}: ${last.holds.map(fmt).join(" · ")}</div>`);
      ui.rings.insertAdjacentHTML("beforeend", `<div class="guidance">${esc(t("whm.noRace"))}</div>`);
      history.push({ ts: Date.now(), breaths: cfg.breaths, rounds: cfg.rounds, holds: holds.map((h) => Math.round(h)) });
      ls.set("dsm_whm_v1", history.slice(-40));
      ctx.track("whm_done", { holds: holds.map((h) => Math.round(h)).join(","), rounds: cfg.rounds });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 613, w: 150, h: 88, mineral: "jade", label: t("whm.done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true));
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
      if (!alive || phase === "setup" || paused) return;
      e += dt;
      ctx.addTime(dt);
      const day = W.daylight();
      if (phase === "breathe") {
        const [inS, outS] = PACE[cfg.pace] || PACE.std;
        const per = inS + outS;
        const k = Math.floor(e / per);
        if (k >= cfg.breaths) {
          setPhase("last");
          ui.word.textContent = t("whm.lastOut");
          ui.big.textContent = "";
          say("whm.v.last");
          if (AC && AC.playBreathGlide && ctx.soundOn()) AC.playBreathGlide(300, 170, 3, 0.03);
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
            SN.haptic(n % 10 === 0 ? "medium" : "light");
            if (ctx.soundOn() && AC && AC.playBreathGlide) AC.playBreathGlide(190 + n * 2.2, 280 + n * 3, inS, 0.026);
            if (n % 10 === 0 && n < cfg.breaths && ctx.soundOn() && AC && AC.playCue) AC.playCue(660, 0.25, 0.02);
          } else {
            ui.word.textContent = t("br.out");
            if (ctx.soundOn() && AC && AC.playBreathGlide) AC.playBreathGlide(280 + n * 3, 200 + n * 2, outS, 0.022);
            W.ripple(0, 8.4, 0.7 + prog * 0.6);
          }
        }
        W.set("orb", [0, 0.85 + b * 0.42 + prog * 0.3, 9, 0.15 + b * 0.16 + prog * 0.14]);
        W.set("orbCol", [1, 0.8 + prog * 0.1, 0.55 + prog * 0.15, (0.55 + b * 0.6) * (1 + prog * 0.9) * (1 + day * 0.8)]);
        W.set("tint", [1.1, 1.0, 0.88, 0.08 + prog * 0.28]);
        W.set("chop", 0.25 + (1 - b) * 0.9 + prog * 0.4);
        W.set("snow", 0); W.set("mist", 0.08); W.set("wind", 0.35);
        rime.style.opacity = "0";
      } else if (phase === "last") {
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
        const m = Math.floor(e / 30);
        if (m > mark) {
          mark = m;
          if (ctx.soundOn() && AC && AC.playCue) AC.playCue(880, 0.35, 0.012);
          if (m % 2 === 0) say("whm.v.minutes", { m: m / 2 });
          if (e > 210 && m % 2 === 1) say("whm.v.free");
        }
      } else if (phase === "recover") {
        const left = 15 - e;
        ui.big.textContent = String(Math.max(0, Math.ceil(left)));
        const burst = Math.min(1, e / 2.5);
        W.set("orb", [0, 1.0 + burst * 0.45, 9, 0.22 + burst * 0.75]);
        W.set("orbCol", [1, 0.84, 0.56, 1.6 + burst * 3.4 * (1 + day * 0.8)]);
        W.set("tint", [1.2, 1.04, 0.78, 0.42]);
        W.set("snow", 0); W.set("mist", 0.1); W.set("chop", 0.05);
        rime.style.opacity = "0";
        if (Math.floor(left) % 5 === 0 && Math.floor(left) !== mark && left > 0.5) { mark = Math.floor(left); SN.haptic("select"); }
        if (left <= 0) toRelease();
      } else if (phase === "release") {
        ui.big.textContent = "";
        W.set("orb", [0, 1.1, 9, 0.24]);
        W.set("orbCol", [1, 0.86, 0.66, 1.0 + day * 0.4]);
        W.set("tint", [1.05, 1.0, 0.92, 0.12]);
        W.set("chop", 0.3);
        if (e > 4) {
          if (round < cfg.rounds) { setPhase("rest"); ui.word.textContent = t("whm.rest"); ui.hint.textContent = ""; say("whm.v.rest"); }
          else toAfter();
        }
      } else if (phase === "rest") {
        ui.big.textContent = String(Math.max(0, Math.ceil(6 - e)));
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
