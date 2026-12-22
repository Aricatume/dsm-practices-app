/* Rite: 4-7-8 breathing (catalog: dyhanie-4-7-8).
 * The water turns to glass and the sky goes to night over four rounds.
 *   inhale 4   → a finger rests on the water: warm light rises from that point
 *   hold 7     → the wind drops, the lake turns to glass, the light stands still, stars come through
 *   exhale 8   → "tshh": the light sinks and one long ring travels to the horizon
 *   after      → the count is let go; the water breathes slower and slower
 *   exit       → night, a mirror, the real moon; one stone "done"
 * The rhythm leads (this is a rhythm practice); the finger only keeps it company:
 * letting go early starts the exhale at once, holding too long gets one soft nudge.
 * No touch at all works too: sound and haptics carry it, eyes closed, lying down.
 * Texts live here (ru/en; other languages fall back to English) so the rite stays self-contained. */
(function () {
  "use strict";
  const ID = "dyhanie-4-7-8";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const TEMPO = { calm: 1.2, std: 1.0, quick: 0.8 };
  const RHYTHM = { full: [4, 7, 8], soft: [4, 4, 6] };
  const UNLOCK_MORE = 10; // 6 and 8 rounds after ~10 sessions (Weil: four at a time for the first month)

  const TX = {
    ru: {
      kicker: "дыхание · вечер и сон",
      title: "Дыхание 4-7-8",
      sub: "вода стекленеет, небо уходит в ночь",
      scroll: "листай вниз",
      v1: "Ляг или сядь, как перед сном. Кончик языка — за верхние зубы; там он и останется.",
      v2: "Вдох носом — на четыре. Держишь — на семь. Выдох ртом, со звуком «тшш», — на восемь.",
      v3: "Положи палец на воду — это вдох. Держишь — вода стекленеет. Отпустил — выдох, и круг уходит к горизонту.",
      v4: "Можно не касаться: ритм поведут звук и лёгкая вибрация. Глаза можно закрыть.",
      safe: "Закружится голова — дыши как обычно, или выбери ритм мягче: 4-4-6.",
      tap: "Твой вечер. Коснись выделенного слова, чтобы его поменять.",
      rounds: "{n} круга", rounds5: "{n} кругов",
      roundsLocked: "6 и 8 кругов откроются после {n} вечеров",
      tempoLead: "счёт", tempo_calm: "спокойный", tempo_std: "обычный", tempo_quick: "чуть быстрее",
      rhythmLead: "ритм", rhythm_full: "4-7-8", rhythm_soft: "мягче · 4-4-6",
      eyesLead: "глаза", eyes_open: "открыты", eyes_closed: "закрыты",
      last: "в прошлый раз: {when} · {n}",
      noise: "Насколько неспокойна вода внутри сейчас?",
      ready: "Когда будешь готов — коснись камня.",
      start: "Начать",
      enter1: "язык — за верхние зубы",
      enter2: "закрой глаза, если хочется",
      enter3: "выдохни всё ртом — тшш",
      round: "круг {n} из {m}",
      inhale: "вдох", hold: "держи", exhale: "выдох · тшш",
      hintTouch: "палец на воде — вдох · отпустил — выдох",
      hintNoTouch: "можно и без пальца: веди дыхание за звуком",
      notice1: "горло и грудь — спокойно или давит?",
      notice4: "веки, плечи — что стало тяжелее?",
      release: "отпусти",
      resume: "продолжим с вдоха",
      soft: "мягче", full: "4-7-8",
      free1: "отпусти счёт",
      free2: "дыши, как дышится",
      free3: "выдох теперь уходит сам",
      free4: "тело оседает на каждом выдохе",
      exit1: "один медленный выдох ртом",
      exit2: "открой глаза, когда захочется",
      mirror: "вода стала зеркалом",
      done: "готово",
      today: "сегодня, {t}", yesterday: "вчера, {t}",
    },
    en: {
      kicker: "breath · evening and sleep",
      title: "4-7-8 breathing",
      sub: "the water turns to glass, the sky goes to night",
      scroll: "scroll down",
      v1: "Lie down or sit, as before sleep. The tip of your tongue rests just behind your upper teeth, and stays there.",
      v2: "In through the nose for four. Hold for seven. Out through the mouth with a soft “shh” for eight.",
      v3: "Rest a finger on the water: that's the inhale. Keep it there: the water turns to glass. Let go: the exhale, and a ring travels to the horizon.",
      v4: "You don't have to touch: sound and a light vibration carry the rhythm. You can close your eyes.",
      safe: "If you feel dizzy, breathe normally, or choose the softer rhythm: 4-4-6.",
      tap: "Your evening. Touch a highlighted word to change it.",
      rounds: "{n} rounds", rounds5: "{n} rounds",
      roundsLocked: "6 and 8 rounds open after {n} evenings",
      tempoLead: "count", tempo_calm: "calm", tempo_std: "steady", tempo_quick: "a bit quicker",
      rhythmLead: "rhythm", rhythm_full: "4-7-8", rhythm_soft: "softer · 4-4-6",
      eyesLead: "eyes", eyes_open: "open", eyes_closed: "closed",
      last: "last time: {when} · {n}",
      noise: "How restless is the water inside right now?",
      ready: "When you're ready, touch the stone.",
      start: "Begin",
      enter1: "tongue behind the upper teeth",
      enter2: "close your eyes if you like",
      enter3: "breathe everything out — shh",
      round: "round {n} of {m}",
      inhale: "in", hold: "hold", exhale: "out · shh",
      hintTouch: "finger on the water: in · let go: out",
      hintNoTouch: "no finger needed: follow the sound",
      notice1: "throat and chest — calm, or pressing?",
      notice4: "eyelids, shoulders — what feels heavier?",
      release: "let go",
      resume: "we'll pick up from the inhale",
      soft: "softer", full: "4-7-8",
      free1: "let go of the count",
      free2: "breathe however it breathes",
      free3: "the exhale leaves on its own now",
      free4: "the body settles with each out-breath",
      exit1: "one slow breath out through the mouth",
      exit2: "open your eyes when you want to",
      mirror: "the water has become a mirror",
      done: "done",
      today: "today, {t}", yesterday: "yesterday, {t}",
    },
  };

  const STYLE = `
.rite-478 .b-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-478 .b-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-478 .b-foot { position: relative; z-index: 4; }
.b478-say { position: fixed; left: 0; right: 0; z-index: 2; pointer-events: none; text-align: center; padding: 0 24px; }
.b478-say .s-a, .b478-say .s-u { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); white-space: nowrap; }
.b478-say .s-u { position: absolute; left: 0; right: 0; opacity: .32; transform: scaleY(-1); filter: url(#b478-wave) blur(1px); text-shadow: none;
  color: color-mix(in srgb, var(--ink) 55%, #2f6f86);
  -webkit-mask-image: linear-gradient(to top, transparent 0, #000 70%); mask-image: linear-gradient(to top, transparent 0, #000 70%); }
.b478-word .s-a, .b478-word .s-u { font-size: clamp(34px, 10vw, 44px); letter-spacing: .04em; font-weight: 400; }
.b478-line .s-a, .b478-line .s-u { font-size: clamp(19px, 5.4vw, 24px); white-space: normal; text-wrap: balance; }
.b478-line.dry .s-u { display: none; }
.b478-dots { position: fixed; left: 0; right: 0; z-index: 2; pointer-events: none; text-align: center; font-size: 0; transition: opacity .6s; }
.b478-dots i { display: inline-block; width: 7px; height: 7px; margin: 0 5px; border-radius: 50%; background: var(--ink); opacity: .22;
  box-shadow: 0 0 10px rgba(255,255,255,.0); transition: opacity .5s, box-shadow .5s, transform .5s; }
.b478-dots i.on { opacity: .9; box-shadow: 0 0 10px rgba(255,240,215,.55); transform: scale(1.1); }
.b478-hint { position: fixed; left: 0; right: 0; bottom: calc(112px + env(safe-area-inset-bottom)); z-index: 2; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: var(--shadow-text); transition: opacity 1s; }
.b478-soft { position: fixed; left: 50%; transform: translateX(-50%); bottom: calc(70px + env(safe-area-inset-bottom)); z-index: 4;
  font: inherit; font-size: 13px; letter-spacing: .06em; color: var(--ink-faint); background: none; border: 0; padding: 10px 16px;
  text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--ink) 30%, transparent); text-underline-offset: 4px; transition: opacity .8s; }
.rite-478 .whm-verses .wv-opt[disabled] { opacity: .5; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const D = window.DSMi18n.riteText(ID, TX, lang);
    const tx = (k, vars) => String(D[k] != null ? D[k] : (TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));
    const roundsWord = (n) => tx(lang === "ru" && n >= 5 ? "rounds5" : "rounds", { n });

    if (!document.getElementById("b478-style")) {
      const st = document.createElement("style");
      st.id = "b478-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }
    if (!document.getElementById("b478-wave-svg")) {
      document.body.insertAdjacentHTML("beforeend", `<svg id="b478-wave-svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="b478-wave" x="-5%" y="-30%" width="110%" height="160%"><feTurbulence id="b478-wave-t" type="fractalNoise" baseFrequency="0.01 0.08" numOctaves="1" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    }
    const waveT = document.getElementById("b478-wave-t");
    // the verses share Wim Hof's waterline filter
    if (!document.getElementById("whm-wave-svg")) {
      document.body.insertAdjacentHTML("beforeend", `<svg id="whm-wave-svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="whm-wave" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence id="whm-wave-t" type="fractalNoise" baseFrequency="0.008 0.06" numOctaves="1" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    }

    const history = ls.get("dsm_478_v1", []);
    const last = history[history.length - 1];
    const cfg = Object.assign({ rounds: 4, tempo: "std", rhythm: "full", eyes: false }, ls.get("dsm_478_cfg", {}));
    cfg.exhale = "sh"; // chosen by ear (2026-12-22): the exhale with a soft "sh" through the lips
    const moreOpen = history.length >= UNLOCK_MORE;
    if (!moreOpen) cfg.rounds = 4;
    const CYCLE = { rounds: moreOpen ? [4, 6, 8] : [4], tempo: ["std", "calm", "quick"], rhythm: ["full", "soft"], eyes: [false, true] };
    const inProgram = Boolean(ctx.stepSec);
    const sleepy = ctx.programId === "перед-сном";

    let alive = true, phase = "setup", e = 0, clock = 0, starting = false, ended = false;
    let round = 0, touchedRounds = 0, roundTouched = false, fingerDown = false, nudged = false, lastCount = -1;
    let plan = null, runT = 0, freeNext = 0, freeLine = 0;
    let point = [0, 9], lightY = 0.55, lightA = 0, hiddenAt = 0, resumeHint = false;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    let sky0 = null, skyNow = null;

    scr.classList.add("rite", "rite-478");
    scr.insertAdjacentHTML("beforeend", `
      <div class="b-top layer">
        <div class="b-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer b-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".b-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    // the stage: big word and one line of guidance, each with its refracted image under the waterline
    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const word = mk("b478-say b478-word", `<div class="s-a"></div><div class="s-u" aria-hidden="true"></div>`);
    const line = mk("b478-say b478-line", `<div class="s-a"></div><div class="s-u" aria-hidden="true"></div>`);
    const dots = mk("b478-dots");
    const hint = mk("b478-hint");
    const softBtn = document.createElement("button");
    softBtn.type = "button";
    softBtn.className = "b478-soft";
    softBtn.style.opacity = "0";
    softBtn.style.pointerEvents = "none";
    document.body.appendChild(softBtn);
    const syncSoft = () => { softBtn.textContent = cfg.rhythm === "soft" ? tx("full") : tx("soft"); };
    syncSoft();
    softBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      cfg.rhythm = cfg.rhythm === "soft" ? "full" : "soft";
      ls.set("dsm_478_cfg", cfg);
      syncSoft();
      SN.haptic("select");
      ctx.track("b478_rhythm", { rhythm: cfg.rhythm, round });
    });

    function place() {
      // the word stands above the horizon with its image in the water; the dots under it;
      // a line of guidance sits just above the waterline (its own reflection only when the word is gone)
      const hy = W.horizonY();
      const wy = clamp(hy - 150, 86, window.innerHeight * 0.45);
      word.style.top = `${wy}px`;
      word.querySelector(".s-u").style.top = `${hy - wy + 2}px`;
      dots.style.top = `${wy + 62}px`;
      const ly = Math.max(wy + 84, hy - 58);
      line.style.top = `${ly}px`;
      line.querySelector(".s-u").style.top = `${hy - ly + 2}px`;
      line.classList.toggle("dry", Boolean(word.dataset.t));
    }
    // a word surfaces from the water (blurred, low) and the previous one evaporates upward
    function surface(el, text) {
      const a = el.querySelector(".s-a"), u = el.querySelector(".s-u");
      text = text || "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      const show = () => {
        a.textContent = text; u.textContent = text;
        if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(16px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 900, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
      if (!a.textContent || !el.animate) { show(); return; }
      const out = el.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-14px) scale(1.03)", filter: "blur(6px)" }], { duration: 520, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => { if (!alive) return; out.cancel(); show(); };
    }
    function setHint(text) {
      if (hint.dataset.t === (text || "")) return;
      hint.dataset.t = text || "";
      hint.style.opacity = "0";
      setTimeout(() => { if (!alive) return; hint.textContent = text || ""; hint.style.opacity = text ? "1" : "0"; }, hint.textContent ? 700 : 0);
    }
    function setDots(n, on) {
      if (dots.childElementCount !== n) dots.innerHTML = "<i></i>".repeat(n);
      for (let i = 0; i < n; i++) dots.children[i].classList.toggle("on", i < on);
    }

    /* ---------------- sound */
    const sound = () => ctx.soundOn() && AC;
    function breathIn(dur) {
      if (!sound()) return;
      if (AC.playBreath) AC.playBreath({ inhale: true, dur, level: 0.38, warmth: 0.6, fill: 0.9 });
      else if (AC.playBreathGlide) AC.playBreathGlide(200, 300, dur, 0.018);
    }
    function breathOut(dur) {
      if (!sound()) return;
      if (AC.playBreath) AC.playBreath({ inhale: false, dur, level: 0.42, warmth: 0.62, even: true, fill: 0.94, sh: cfg.exhale === "sh" ? 0.55 : 0 });
      else if (AC.playBreathGlide) AC.playBreathGlide(300, 190, dur, 0.018);
    }
    const bowl = (f, d, g) => { if (sound() && AC.playCue) AC.playCue(f, d, g); };

    /* ---------------- the opening: the technique rises out of the lake (as in Wim Hof) */
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    function optWord(key) {
      const v = cfg[key];
      const label = key === "rounds" ? roundsWord(v) : key === "tempo" ? tx(`tempo_${v}`) : key === "rhythm" ? tx(`rhythm_${v}`) : tx(v ? "eyes_closed" : "eyes_open");
      const locked = key === "rounds" && !moreOpen;
      return `<button type="button" class="wv-opt" data-k="${key}"${locked ? " data-locked=\"1\"" : ""}><span>${esc(label)}</span></button>`;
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
      const long = !inProgram;
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx("sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${v("", `<p>${esc(typo(tx("v1")))}</p>`)}
        ${long ? v("", `<p>${esc(typo(tx("v2")))}</p>`) : ""}
        ${v("", `<p>${esc(typo(tx("v3")))}</p>`)}
        ${long ? v("", `<p>${esc(typo(tx("v4")))}</p>`) : ""}
        ${v("wv-safe", `<p>${esc(typo(tx("safe")))}</p>`)}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${optWord("rounds")} · ${esc(tx("tempoLead"))} ${optWord("tempo")}</p>
          <p>${esc(tx("rhythmLead"))} ${optWord("rhythm")}</p>
          <p>${esc(tx("eyesLead"))} ${optWord("eyes")}</p>
          ${moreOpen ? "" : `<p class="wv-tiny">${esc(typo(tx("roundsLocked", { n: UNLOCK_MORE })))}</p>`}`)}
        ${last ? v("", `<p class="wv-quiet">${esc(tx("last", { when: whenText(last.ts), n: roundsWord(last.rounds || 4) }))}</p>`) : ""}
        ${v("wv-noise", `<p>${esc(typo(tx("noise")))}</p><div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (b.dataset.locked) { SN.haptic("soft"); return; }
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        ls.set("dsm_478_cfg", cfg);
        SN.haptic("select");
        const tmp = document.createElement("div");
        tmp.innerHTML = optWord(k);
        b.innerHTML = tmp.firstChild.innerHTML;
        syncUnder(b.closest(".wv"));
        if (b.animate) b.animate([{ opacity: 0.2, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 420 });
        if (k === "tempo") breathIn(4 * TEMPO[cfg.tempo]);
        if (k === "rhythm") syncSoft();
      }));
      ui.verses.querySelectorAll(".wv").forEach((box) => {
        const a = document.createElement("div");
        a.className = "wv-a";
        while (box.firstChild) a.appendChild(box.firstChild);
        box.appendChild(a);
        syncUnder(box);
      });
      const sc = ui.verses.querySelector(".wv-scale");
      if (ctx.waterScale) ctx.waterScale(sc, noiseVal, (val) => { noiseVal = val; });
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
      const go = ctx.stoneEl({ seed: 478, w: 150, h: 84, mineral: "jade", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- timing: the story fitted into the time it has */
    function makePlan() {
      const u = TEMPO[cfg.tempo] || 1;
      const rounds = inProgram ? 4 : cfg.rounds;
      const per = (RHYTHM.full[0] + RHYTHM.full[1] + RHYTHM.full[2]) * u;
      let enter = 30, exit = 30, free = 60;
      if (ctx.stepSec) {
        enter = ctx.stepSec <= 200 ? 20 : 30;
        free = Math.max(24, ctx.stepSec - enter - exit - rounds * per);
      }
      return { u, rounds, enter, free, exit };
    }

    /* ---------------- flow */
    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      if (cfg.eyes) ctx.setEyes(true);
      document.documentElement.dataset.riteTap = "1"; // the eyes-closed veil lets the finger through to the water
      AMB.duck(0.35);
      sky0 = realElev();
      skyNow = sky0;
      ctx.track("b478_start", { rounds: plan.rounds, tempo: cfg.tempo, rhythm: cfg.rhythm, eyes: cfg.eyes ? 1 : 0, program: inProgram ? 1 : 0 });
      setTimeout(() => { if (!alive) return; toEnter(); }, 900);
    }
    function setPhase(p) { phase = p; e = 0; lastCount = -1; nudged = false; }
    function toEnter() {
      setPhase("enter");
      place();
      surface(line, tx("enter1"));
      later(plan.enter * 0.3, () => phase === "enter" && surface(line, tx("enter2")));
      later(plan.enter * 0.6, () => {
        if (phase !== "enter") return;
        surface(line, tx("enter3"));
        breathOut(Math.min(6, plan.enter * 0.35));
        rippleAt(0, 9, 1.1);
      });
    }
    function startRound() {
      round++;
      roundTouched = fingerDown;
      surface(line, "");
      ui.round.textContent = tx("round", { n: round, m: plan.rounds });
      if (round === 1) {
        softBtn.style.opacity = "1";
        softBtn.style.pointerEvents = "";
        setHint(resumeHint ? tx("resume") : tx("hintTouch"));
      }
      toInhale();
    }
    const R = () => RHYTHM[cfg.rhythm] || RHYTHM.full;
    function toInhale() {
      setPhase("in");
      surface(word, tx("inhale"));
      breathIn(R()[0] * plan.u);
      SN.haptic("soft");
      if (fingerDown) roundTouched = true;
    }
    function toHold() {
      setPhase("hold");
      surface(word, tx("hold"));
      bowl(196, 1.4, 0.012);
      SN.haptic("soft");
      if (round === 1 || round === plan.rounds) surface(line, tx(round === 1 ? "notice1" : "notice4"));
    }
    function toExhale() {
      setPhase("out");
      surface(word, tx("exhale"));
      if (round === 1 || round === plan.rounds) later(1.2, () => surface(line, ""));
      breathOut(R()[2] * plan.u);
      SN.haptic("medium");
      rippleAt(point[0], point[1], 2.2);
      later(1.3, () => phase === "out" && rippleAt(point[0], point[1] + 1.5, 1.2));
      if (roundTouched) touchedRounds++;
      if (round === 1 && hint.dataset.t) later(3, () => setHint(""));
    }
    function toFree() {
      setPhase("free");
      surface(word, "");
      setDots(0, 0);
      ui.round.textContent = "";
      softBtn.style.opacity = "0";
      softBtn.style.pointerEvents = "none";
      setHint("");
      freeNext = 2;
      freeLine = 0;
      SN.haptic("soft");
    }
    function toExit() {
      setPhase("exit");
      surface(line, tx("exit1"));
      later(plan.exit * 0.2, () => { if (phase === "exit") { breathOut(5); SN.haptic("soft"); } });
      later(plan.exit * 0.45, () => phase === "exit" && surface(line, tx("exit2")));
      later(plan.exit * 0.45, () => { if (phase === "exit" && document.documentElement.dataset.blackout === "true") ctx.setEyes(false); });
    }
    function toAfter() {
      setPhase("after");
      surface(line, tx("mirror"));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), rounds: round, tempo: cfg.tempo, rhythm: cfg.rhythm, touched: touchedRounds, program: inProgram ? 1 : 0 });
      ls.set("dsm_478_v1", history.slice(-60));
      ctx.track("b478_done", { rounds: round, touched: touchedRounds, rhythm: cfg.rhythm });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 479, w: 150, h: 84, mineral: "jade", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- the finger keeps the breath company */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".b-top, .b-foot, .stone, button, a, input, .whm-verses");
    let pid = null;
    const onDown = (ev) => {
      if (!alive || pid != null || skip(ev)) return;
      if (!["enter", "in", "hold", "out", "free"].includes(phase)) return;
      pid = ev.pointerId;
      fingerDown = true;
      const wp = W.screenToWater(ev.clientX, Math.max(ev.clientY, W.horizonY() + 14));
      if (wp) point = [clamp(wp[0], -6, 6), clamp(wp[1], 4, 16)];
      rippleAt(point[0], point[1], 0.5);
      if (phase === "in" || phase === "hold") roundTouched = true;
    };
    const onUp = (ev) => {
      if (ev.pointerId !== pid) return;
      pid = null;
      fingerDown = false;
      // let go early: the exhale starts right away, no "mistake"
      if ((phase === "in" && e > 1.2) || phase === "hold") toExhale();
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);

    // folded away or screen locked: the story waits; back again, the round starts over from the inhale
    const onVis = () => {
      if (document.hidden) { hiddenAt = Date.now(); if (AC && AC.stopBreathGlide) AC.stopBreathGlide(); return; }
      if (!hiddenAt) return;
      const away = (Date.now() - hiddenAt) / 1000;
      hiddenAt = 0;
      if (away > 1.5 && ["in", "hold", "out"].includes(phase)) {
        round = Math.max(0, round - 1);
        resumeHint = true;
        setHint(tx("resume"));
        later(4, () => setHint(""));
        startRound();
      }
    };
    document.addEventListener("visibilitychange", onVis);

    /* ---------------- helpers bound to the rite's life */
    const timers = [];
    function later(sec, fn) { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); timers.push(id); return id; }
    function rippleAt(x, z, amp) { W.ripple(x, z, amp); }
    function realElev() {
      try { const s = W.sunDirection(); return s && s.raw ? s.raw.elev : 0.3; } catch (_) { return 0.3; }
    }

    /* ---------------- the sky goes to night over the rounds (from wherever the real sky is now) */
    function skyAt(u) {
      // u: 0 → 1 over enter + rounds; first the sun sets, then dusk deepens until the stars are out
      const night = sky0 < -0.16 ? Math.max(-0.42, sky0 - 0.1) : -0.24;
      const dusk = Math.min(sky0, 0.035);
      if (u < 0.25) return lerp(sky0, dusk, ease(u / 0.25));
      return lerp(dusk, night, ease((u - 0.25) / 0.75));
    }

    /* ---------------- per-frame nature */
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.1, dt0);
      clock += dt;
      if (waveT && Math.floor(clock * 30) % 2 === 0) waveT.setAttribute("baseFrequency", `${(0.01 + Math.sin(clock * 0.7) * 0.002).toFixed(4)} ${(0.08 + Math.sin(clock * 1.1) * 0.015).toFixed(4)}`);
      word.querySelector(".s-u").style.transform = `scaleY(-1) translateX(${(Math.sin(clock * 1.2) * 2).toFixed(2)}px)`;
      line.querySelector(".s-u").style.transform = `scaleY(-1) translateX(${(Math.sin(clock * 1.2 + 1) * 2).toFixed(2)}px)`;
      if (phase === "setup") { styleVerses(dt); W.set("chop", 0.16); return; }
      if (!plan || phase === "after" && e > 60) { e += dt; return; }
      e += dt;
      runT += dt;
      ctx.addTime(dt);
      place();
      const u = plan.u;
      const rr = R();
      // how far into the story: sky, calm, silence
      const storyLen = plan.enter + plan.rounds * (RHYTHM.full[0] + RHYTHM.full[1] + RHYTHM.full[2]) * u;
      const prog = clamp01(runT / storyLen);
      skyNow = skyAt(prog);
      const holdDip = phase === "hold" ? -0.025 * ease(e / 2) : 0;
      W.params.sunOverride = skyNow + holdDip;
      AMB.duck(0.35 + prog * 0.5);
      if (document.documentElement.dataset.blackout !== "true") W.set("dim", (sleepy ? 0.5 : 0.12) * ease(prog));
      const baseChop = lerp(0.32, 0.03, ease(prog));
      W.set("wind", lerp(0.3, 0.05, prog));
      W.set("mist", 0.1 + prog * 0.06);
      W.set("rain", 0); W.set("snow", 0);
      // light: small and soft — a glow, not a second sun
      const warm = [1, 0.8 + prog * 0.08, 0.58 + prog * 0.2];
      const cool = [0.82, 0.9, 1];
      let tint = [lerp(1.06, 0.84, prog), lerp(0.97, 0.9, prog), lerp(0.92, 1.1, prog), 0.12 + prog * 0.18];

      if (phase === "enter") {
        W.set("chop", baseChop);
        lightA = lerp(lightA, 0.2, dt);
        if (e >= plan.enter) { surface(line, ""); startRound(); }
      } else if (phase === "in") {
        const len = rr[0] * u;
        const k = Math.min(rr[0], Math.floor(e / u) + 1);
        if (k !== lastCount) { lastCount = k; setDots(rr[0], k); if (k > 1) SN.haptic("soft"); }
        const b = ease(e / len);
        lightY = lerp(0.5, 1.35, b);
        lightA = lerp(0.18, 0.95, b);
        W.set("chop", baseChop * (1 - b * 0.4));
        if (e >= len) toHold();
      } else if (phase === "hold") {
        const len = rr[1] * u;
        const k = Math.min(rr[1], Math.floor(e / u) + 1);
        if (k !== lastCount) { lastCount = k; setDots(rr[1], k); if (k > 1 && k % 2 === 1) SN.haptic("soft"); }
        const g = ease(e / 1.6);
        W.set("chop", lerp(baseChop * 0.6, 0.004, g));
        W.set("wind", 0);
        lightY = 1.35;
        lightA = 0.95;
        tint = [lerp(tint[0], 0.82, g * 0.6), lerp(tint[1], 0.9, g * 0.6), lerp(tint[2], 1.12, g * 0.6), tint[3] + 0.08 * g];
        if (e >= len) {
          // the rhythm leads: if the finger is still down, one soft nudge to let go
          if (fingerDown && !nudged) { nudged = true; SN.haptic("medium"); setHint(tx("release")); later(2.5, () => setHint("")); }
          toExhale();
        }
      } else if (phase === "out") {
        const len = rr[2] * u;
        const k = Math.min(rr[2], Math.floor(e / u) + 1);
        if (k !== lastCount) { lastCount = k; setDots(rr[2], k); }
        const b = ease(e / len);
        lightY = lerp(1.35, 0.42, b);
        lightA = lerp(0.95, 0.12, b);
        W.set("chop", lerp(0.01, baseChop * 0.7, b));
        if (e >= len) {
          if (round < plan.rounds) startRound();
          else toFree();
        }
      } else if (phase === "free") {
        W.set("chop", lerp(0.06, 0.015, clamp01(e / plan.free)));
        lightA = lerp(lightA, 0.08, dt * 0.5);
        lightY = lerp(lightY, 0.5, dt * 0.5);
        // the water breathes slower and slower
        if (e >= freeNext) {
          rippleAt(0, 9 + Math.sin(e) * 1.5, lerp(0.8, 0.35, e / plan.free));
          freeNext = e + lerp(6, 10, clamp01(e / plan.free));
        }
        const lines = ["free1", "free2", "free3", "free4"];
        const at = [0.5, 8, plan.free * 0.45, plan.free * 0.72];
        if (freeLine < lines.length && e >= at[freeLine]) { surface(line, tx(lines[freeLine])); freeLine++; }
        if (e >= plan.free) { surface(line, ""); toExit(); }
      } else if (phase === "exit") {
        W.set("chop", 0.004);
        lightA = lerp(lightA, 0, dt * 0.6);
        if (e >= plan.exit) toAfter();
      } else if (phase === "after") {
        W.set("chop", 0.003);
        lightA = lerp(lightA, 0, dt);
      }
      const col = phase === "hold" ? cool.map((c, i) => lerp(warm[i], c, 0.5)) : warm;
      // a small warm glow, not a disc: tiny core, the light lives in its halo and its path on the water
      W.set("orb", [point[0], lightY, point[1], 0.05 + lightA * 0.03]);
      W.set("orbCol", [col[0], col[1], col[2], lightA * (0.55 + (1 - prog) * 0.35)]);
      W.set("tint", tint);
    };
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.dataset.riteTap = "";
      [word, line, dots, hint, softBtn].forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("tint", [1, 1, 1, 0]);
      W.set("orbCol", [1, 0.86, 0.66, 0]);
      W.set("dim", 0);
      ctx.restoreWeather();
      // the real sky comes back slowly, not with a jump
      if (W.params.sunOverride != null) {
        let k = 0;
        const from = W.params.sunOverride;
        const back = (dt) => {
          k += dt / 7;
          if (W.params.sunOverride == null || k >= 1) { W.params.sunOverride = null; W.offFrame(back); return; }
          W.params.sunOverride = lerp(from, realElev(), ease(k));
        };
        W.onFrame(back);
      }
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && round >= (plan ? plan.rounds : 4));
    }
    renderSetup();
    // test hook: lets a recording step through the story without waiting on touches
    return { destroy: cleanup, _debug: () => ({ phase, e, round, runT, plan, sky: skyNow }) };
  });
})();
