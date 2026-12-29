/* DSM · Living World — main controller.
 * Flow: arrival from space → calm water home (stones) → quick practice / program for now / choose →
 * arrival at the practice (measure your inner water) → the practice lives in water and light →
 * measure again → noted → rhythm. Storage, analytics, catalog and Tribute are kept from v4. */
(() => {
  "use strict";
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  const $ = (id) => document.getElementById(id);
  const I = window.DSMi18n;
  const t = (k, v) => I.t(k, v);
  const SN = window.DSMSensors;
  const WIND = window.DSMWind;
  const ST = window.DSMStones;
  const PL = window.DSMPlace;
  const AMB = window.DSMAmbience;
  const RF = window.DSMRefuge;
  const AC = window.DSMAudioCue;
  const TT = window.DSMTouch;
  const LAP = window.DSMLaptop;
  const SPECS = (window.DSMVisualizer && window.DSMVisualizer.SPECS) || {};

  const TRIBUTE_TG_URL = "https://t.me/tribute/app?startapp=dUHt";
  const TRIBUTE_WEB_URL = "https://web.tribute.tg/d/UHt";

  // what this interface reads of the catalogue (tools/build-core.py makes it from catalog.json)
  const CATALOG_CORE = "./catalog.core.json?v=781";

  const W = new window.DSMWorld.LivingWorld($("world"));
  if (LAP) LAP.world(W);
  const flora = new window.DSMFlora.Flora($("flora"), W);
  const stage = $("stage");

  const state = {
    client: null, catalog: null, userState: null,
    geo: null, wx: null,
    screen: null, history: [],
    // run
    runMode: "single", practice: null, phases: [], phaseIdx: 0, phaseElapsed: 0, totalElapsed: 0,
    running: false, paused: false, phaseStarted: false,
    program: null, programRunId: null, programStep: 0,
    noiseBefore: 5, noiseAfter: 4, friction: "none", focusReturns: 0, completed: true,
    sessionKey: null, lastDelta: 0, fig: null,
    breath: { idx: -1 }, fx: {},
  };

  // every event carries the source of the person's first launch: a channel is judged by who stays, not by who opens
  const track = (g, p) => { try { DA && DA.track(g, { ...p, from: funnel ? funnel.from() : "web" }); } catch (_) {} };
  const trackScreen = (h, title) => { try { window.DSMAnalytics && window.DSMAnalytics.screen(h, title); } catch (_) {} };
  // the path of a new person (analytics.js): each step is sent once in a lifetime
  const DA = window.DSMAnalytics;
  const funnel = DA && DA.createFunnel ? DA.createFunnel({
    src: DA.source(),
    cloud: tg && tg.initData && tg.CloudStorage && tg.isVersionAtLeast && tg.isVersionAtLeast("6.9") ? tg.CloudStorage : null,
  }) : null;
  const newStep = (g, p) => { try { funnel && funnel.step(g, p); } catch (_) {} };
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  const fmtClock = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const minLabel = (sec) => `${Math.max(1, Math.round(sec / 60))} ${t("min")}`;

  /* ------------------------------------------------------------------ Telegram chrome */
  if (tg) {
    try { tg.ready(); tg.expand(); } catch (_) {}
    try { if (tg.isVersionAtLeast && tg.isVersionAtLeast("7.7")) tg.disableVerticalSwipes(); } catch (_) {}
    try { tg.BackButton.onClick(() => back()); } catch (_) {}
  }
  function syncChrome() {
    const day = W.daylight();
    const isDay = day > 0.5 && document.documentElement.dataset.blackout !== "true";
    document.documentElement.dataset.sky = isDay ? "day" : "night";
    const hex = isDay ? "#b9c9d8" : "#0b1220";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", hex);
    if (tg) {
      try { tg.setHeaderColor(hex); tg.setBackgroundColor(hex); } catch (_) {}
      try { if (tg.setBottomBarColor) tg.setBottomBarColor(hex); } catch (_) {}
    }
  }
  setInterval(syncChrome, 2500);

  /* ------------------------------------------------------------------ first gesture: audio, sensors */
  let gestured = false;
  function onGesture() {
    if (AC && AC.unlock) AC.unlock();
    if (gestured) return;
    gestured = true;
    if (lsGet("dsm_amb", "1") === "1") AMB.start();
    AMB.setEnabled(lsGet("dsm_amb", "1") === "1");
  }
  // iPhone's browser asks before it gives the motion sensors. A new person is not asked on the first touch:
  // the question waits for a practice that needs them, or for the first finished practice
  let motionOn = false;
  function wakeMotion() {
    if (motionOn) return;
    const DOE = window.DeviceOrientationEvent;
    const asks = DOE && typeof DOE.requestPermission === "function" && !(tg && tg.initData && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0"));
    if (asks && isNewcomer() && !(state.screen === "run" && !state.firstRun)) return;
    motionOn = true;
    SN.enable();
  }
  // no practice finished yet, on this device or in the cloud
  function isNewcomer() {
    return lsGet("dsm_first_done", "0") !== "1" && !(state.atlas && state.atlas.personal.total > 0);
  }
  document.addEventListener("pointerdown", () => { onGesture(); wakeMotion(); }, { capture: true, passive: true });
  document.addEventListener("touchend", () => AC && AC.unlock && AC.unlock(), { capture: true, passive: true });

  /* ------------------------------------------------------------------ content helpers */
  const CAT = {
    "дыхание": { key: "breath", mineral: "slate", icon: "〰" },
    "тело": { key: "body", mineral: "river", icon: "◍" },
    "зрение": { key: "vision", mineral: "jade", icon: "◉" },
    "слух": { key: "hearing", mineral: "basalt", icon: "◌" },
    "нейрогимнастика": { key: "neuro", mineral: "slate", icon: "∞" },
    "внимание": { key: "attention", mineral: "basalt", icon: "✧" },
    "экстра": { key: "extra", mineral: "river", icon: "✦" },
    "__deep__": { key: "deep", mineral: "jade", icon: "◐" },
  };
  const CAT_ORDER = ["дыхание", "тело", "зрение", "слух", "внимание", "нейрогимнастика", "экстра", "__deep__"];
  const catOf = (p) => (p.layer === "deep" ? "__deep__" : p.category);
  const findPractice = (id) => state.catalog && state.catalog.practices.find((p) => p.id === id);
  const findProgram = (id) => state.catalog && state.catalog.programs.find((p) => p.id === id);
  const pTitle = (p) => I.txt("practices", p.id, "title", p.title);
  const pSummary = (p) => I.txt("practices", p.id, "summary", p.summary);
  const prTitle = (pr) => I.txt("programs", pr.id, "title", pr.title);
  const prGoal = (pr) => I.txt("programs", pr.id, "goal", pr.goal);
  function pPhases(p) {
    const r = I.pick("practices", p.id, "phases", null);
    const ov = r.v;
    return {
      lang: ov ? r.lang : "ru",
      phases: p.phases.map((ph, i) => ({
        ...ph,
        title: (ov && ov[i] && ov[i].title) || ph.title,
        steps: (ov && ov[i] && ov[i].steps) || ph.steps,
      })),
    };
  }
  function stepTitle(pr, step, i) {
    if (step.kind === "practice" && step.practice_id) {
      const p = findPractice(step.practice_id);
      if (p) return pTitle(p);
    }
    const ov = I.txt("programs", pr.id, "custom", null);
    return (ov && ov[i]) || (I.lang === "ru" ? step.title : t("prog.custom"));
  }
  function langNote(contentLang) {
    if (contentLang === I.lang || I.lang === "ru" && contentLang === "ru") return "";
    return `<div class="lang-note">${esc(t("src.lang", { l: I.LANG_NAMES[contentLang] || contentLang }))}</div>`;
  }

  /* ------------------------------------------------------------------ stones */
  function sunSide() {
    const s = W._sun;
    return s && s.dir[0] > 0.02 ? 1 : -1;
  }
  // «в Tribute», «5 мин»: a short word stays with the one it belongs to when the stone breaks the line
  const glue = (x) => String(x).replace(/(^|\s)(\S{1,3}) (\S+)$/, "$1$2\u00a0$3");
  function stoneEl(o) {
    const w = o.w || 140, h = o.h || 96;
    const el = document.createElement("button");
    el.type = "button";
    el.className = `stone ${o.cls || ""} ${["quartz", "sandstone"].includes(o.mineral) ? "light" : ""}`.trim();
    el.style.setProperty("--w", `${w}px`);
    el.style.setProperty("--h", `${h}px`);
    if (o.fs) el.style.setProperty("--fs", `${o.fs}px`);
    if (o.aria) el.setAttribute("aria-label", o.aria);
    const small = /\bsmall\b/.test(o.cls || "");
    const spec = (label, sub) => ({
      seed: o.seed || 1, w, h, mineral: o.mineral || "river", wet: o.wet ?? 0.4, flat: o.flat ?? 0.35,
      dpr: Math.min(window.devicePixelRatio || 1, o.dpr || 2.5), light: [sunSide() * 0.45, -0.6, 0.66],
      // the label is raised out of the stone itself (see stones.js); the DOM text stays for screen readers
      text: label || sub || o.icon ? { label, sub, icon: o.icon, fs: o.fs, small, ...(LAP && LAP.on ? { far: 1 } : null) } : null,
    });
    el.classList.add("raised");
    el.innerHTML = `
      ${o.ring === false ? "" : '<span class="stone-ring"></span><span class="stone-ring r2"></span>'}
      ${o.reflect === false ? "" : '<span class="stone-reflect"></span>'}
      <span class="stone-body"></span>
      <span class="stone-label">${o.icon ? `<i>${o.icon}</i>` : ""}${o.label ? `<b>${esc(o.label)}</b>` : ""}${o.sub ? `<small>${esc(o.sub)}</small>` : ""}</span>`;
    let want = 0;
    const paint = (label, sub) => {
      const my = ++want;
      let sync = true;
      ST.renderLater(spec(label, sub), (u) => {
        if (my !== want || !u) return;
        el.querySelectorAll(".stone-body,.stone-reflect").forEach((x) => { x.style.backgroundImage = `url(${u})`; });
        if (!sync) el.querySelector(".stone-body").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
      });
      sync = false;
    };
    paint(o.label, o.sub);
    // labels that change later (pause ↔ resume) are re-carved
    const lab = el.querySelector(".stone-label");
    if (typeof MutationObserver !== "undefined") {
      new MutationObserver(() => {
        const b = lab.querySelector("b"), sm = lab.querySelector("small");
        paint(b ? b.textContent : "", sm ? sm.textContent : "");
      }).observe(lab, { subtree: true, childList: true, characterData: true });
    }
    return el;
  }
  function liveStone(el, onTap, opts = {}) {
    let armed = true;
    return new ST.LivingStone(el, {
      onTap: (s) => {
        // a stone answers one touch at a time; a screen that is being carried away answers none
        if (!armed || el.closest(".screen.leaving") || !el.isConnected) return;
        armed = false;
        setTimeout(() => { armed = true; }, opts.repeatMs || 700);
        const r = el.getBoundingClientRect();
        // a bigger stone knocks lower and heavier (js/touch.js: sound + vibration in the same frame)
        if (TT) TT.tap("stone", { mass: clamp((r.width * r.height) / 26000, 0.15, 1), wet: 0.35 });
        else SN.haptic("medium");
        const wp = W.screenToWater(r.left + r.width / 2, r.bottom - r.height * 0.15);
        if (wp) W.ripple(wp[0], wp[1], 1.1);
        setTimeout(() => { if (onTap && el.isConnected && !el.closest(".screen.leaving")) onTap(s); }, 160);
      },
      onDrop: () => SN.haptic("soft"),
      enterDelay: opts.delay || 0,
      bob: opts.bob,
      free: opts.free, hx: opts.hx, hy: opts.hy, clamp: opts.clamp,
      onPlace: opts.onPlace, onThrow: opts.onThrow,
      onGone: (st) => {
        // a thrown stone leaves a splash where it leaves the screen
        const r = el.getBoundingClientRect();
        const cx = clamp(r.left + r.width / 2, 8, window.innerWidth - 8), cy = clamp(r.top + r.height / 2, window.innerHeight * 0.45, window.innerHeight - 8);
        const wp = W.screenToWater(cx, cy);
        if (wp) W.ripple(wp[0], wp[1], 1.4);
        if (TT) TT.tap("water", { size: 0.95 }); else SN.haptic("soft");
        setTimeout(() => { st.destroy(); el.remove(); }, 900);
        if (opts.onGone) opts.onGone(st);
      },
    });
  }

  /* ---- the home shore is the person's own: stones stay where they were put, favourite practices
   * can be laid there (hold a stone on the shore list), and a stone thrown off the screen is let go. */
  const PIN_KEY = "dsm_home_pins_v1", LAYOUT_KEY = "dsm_home_layout_v1";
  const lsJSON = (k, d) => { try { const v = JSON.parse(lsGet(k, "")); return v == null ? d : v; } catch (_) { return d; } };
  // a short line that rises from an element and dissolves in the air (no toast windows)
  function airLine(anchor, text) {
    const r = anchor.getBoundingClientRect();
    const d = document.createElement("div");
    d.className = "air-line";
    d.textContent = text;
    d.style.left = `${clamp(r.left + r.width / 2, 90, window.innerWidth - 90)}px`;
    d.style.top = `${Math.max(40, r.top - 6)}px`;
    document.body.appendChild(d);
    d.animate([
      { opacity: 0, transform: "translate(-50%, 8px)", filter: "blur(3px)" },
      { opacity: 1, transform: "translate(-50%, -6px)", filter: "blur(0)", offset: 0.25 },
      { opacity: 0, transform: "translate(-50%, -34px)", filter: "blur(6px)" },
    ], { duration: 2400, easing: "ease-out", fill: "forwards" }).onfinish = () => d.remove();
  }
  function homePins() { return lsJSON(PIN_KEY, []).filter((id) => findPractice(id)); }
  function isPinned(id) { return homePins().includes(id); }
  function setPinned(id, on) {
    let pins = homePins().filter((x) => x !== id);
    if (on) pins = [id, ...pins].slice(0, 6);
    lsSet(PIN_KEY, JSON.stringify(pins));
    if (!on) { const L = lsJSON(LAYOUT_KEY, {}); delete L[`pin:${id}`]; lsSet(LAYOUT_KEY, JSON.stringify(L)); }
    track(on ? "pin_add" : "pin_remove", { practice_id: id });
    return pins;
  }

  /* ------------------------------------------------------------------ navigation */
  // one screen change at a time: a tap during a change is dropped; a forced change (the end of a
  // practice, arrival) waits for the one in flight instead of running beside it (two screens at once)
  let navDepth = 0, navQ = Promise.resolve();
  async function go(name, params = {}, opts = {}) {
    if (navDepth > 0 && !opts.force) return false;
    // a rite opens straight into its own living space: no card in between
    if (name === "arrive" && params.practiceId && !params.programId && window.DSMRites && window.DSMRites.has(params.practiceId)) {
      const rp = findPractice(params.practiceId);
      const rit = state.atlas && state.atlas.byId[params.practiceId];
      // the gate (if still closed) keeps its own screen; once open, the rite starts with no card in between
      if (rp && (!rit || state.atlas.isOpen(rit))) { prepSingle(rp, Number(lsGet("dsm_last_noise", "5"))); state.firstRun = Boolean(params.first); name = "run"; params = {}; opts = { ...opts, clearHistory: true }; }
    }
    navDepth += 1;
    const run = navQ.then(() => goInner(name, params, opts));
    navQ = run.catch(() => {});
    try { await run; } finally { navDepth -= 1; }
    return true;
  }
  async function goInner(name, params, opts) {
    const old = stage.querySelector(".screen:not(.leaving)");
    if (name !== "moment" && guestSky) leaveGuestSky();
    if (old && !opts.replace) state.history.push({ name: state.screen, params: state.params });
    if (opts.clearHistory) state.history = [];
    if (state.rite && name !== "run") { try { state.rite.destroy(); } catch (_) {} state.rite = null; }
    if (state.fig) { const f = state.fig; state.fig = null; setTimeout(() => f.stop(), 1400); }
    state.screen = name;
    state.params = params;
    const scene = name === "run" ? riteForRun() : null;
    const sceneReady = scene ? window.DSMRites.load(scene.id) : null;   // comes while the wind carries the old screen away
    if (old) {
      old.classList.add("leaving");
      SN.haptic("soft");
      const blow = WIND.blowAway(old, { dir: opts.dir || 1, color: document.documentElement.dataset.sky === "day" ? "255,255,255" : "220,230,240" });
      blow.then(() => { ST.clearAll(old); old.remove(); });
      await new Promise((r) => setTimeout(r, 380));
    }
    // a scene that never answers must not leave the person before empty water: the general engine leads then
    if (sceneReady) await Promise.race([sceneReady, new Promise((r) => setTimeout(r, 15000))]);
    const scr = document.createElement("section");
    scr.className = "screen";
    scr.dataset.name = name;
    stage.appendChild(scr);
    try {
      SCREENS[name](scr, params);
    } catch (err) {
      console.error(err);
    }
    WIND.settleIn(scr);
    trackScreen(`#${name}`, name);
    if (tg) { try { if (name === "home" || name === "run") tg.BackButton.hide(); else tg.BackButton.show(); } catch (_) {} }
  }
  function back() {
    if (state.screen === "run") return;
    const prev = state.history.pop();
    if (!prev || !prev.name) return go("home", {}, { replace: true, dir: -1, clearHistory: true });
    go(prev.name, prev.params || {}, { replace: true, dir: -1 });
  }
  function navRow(scr, { home = true, backBtn = true, right = null } = {}) {
    const row = document.createElement("div");
    row.className = "nav-row layer";
    if (backBtn) {
      const b = stoneEl({ seed: 901, w: 58, h: 44, mineral: "basalt", label: "‹", fs: 22, cls: "small", aria: t("nav.back"), ring: false });
      row.appendChild(b);
      liveStone(b, back);
    } else row.appendChild(document.createElement("span"));
    if (right) row.appendChild(right);
    else if (home) {
      const h = stoneEl({ seed: 902, w: 58, h: 44, mineral: "basalt", label: "⌂", fs: 18, cls: "small", aria: t("nav.home"), ring: false });
      row.appendChild(h);
      liveStone(h, () => go("home", {}, { clearHistory: true, replace: true, dir: -1 }));
    }
    scr.appendChild(row);
    return row;
  }
  // a drifting row of words keeps the chosen one in sight (it would otherwise hide past the faded edge)
  function revealOn(row) {
    if (!row) return;
    requestAnimationFrame(() => {
      const on = row.querySelector(".on");
      if (!on || row.scrollWidth <= row.clientWidth) return;
      const r = row.getBoundingClientRect(), o = on.getBoundingClientRect();
      if (o.right > r.right - 48 || o.left < r.left + 22) row.scrollLeft += o.left - r.left - (r.width - o.width) / 2;
    });
  }
  function waterTap(scr, fn) {
    const wt = document.createElement("div");
    wt.className = "water-tap";
    // touch the water: a plip; draw a finger through it: a smooth hush, small bubbles, a wake of ripples
    let st = null, lastRip = null;
    wt.addEventListener("pointerdown", (e) => {
      const wp = W.screenToWater(e.clientX, e.clientY);
      if (wp) {
        W.ripple(wp[0], wp[1], 1);
        if (TT) TT.tap("water", { size: 0.35 + Math.random() * 0.2 }); else SN.haptic("soft");
        if (TT) { st = TT.stroke("water"); st.move(e.clientX, e.clientY); lastRip = [e.clientX, e.clientY]; try { wt.setPointerCapture(e.pointerId); } catch (_) {} }
        if (fn) fn(e, wp);
      }
    });
    wt.addEventListener("pointermove", (e) => {
      if (!st) return;
      st.move(e.clientX, e.clientY);
      if (Math.hypot(e.clientX - lastRip[0], e.clientY - lastRip[1]) > 34) {
        lastRip = [e.clientX, e.clientY];
        const wp = W.screenToWater(e.clientX, e.clientY);
        if (wp) W.ripple(wp[0], wp[1], 0.35 + Math.min(0.5, st.speed * 0.3));
      }
    });
    const endStroke = () => { if (st) { st.end(); st = null; } };
    wt.addEventListener("pointerup", endStroke);
    wt.addEventListener("pointercancel", endStroke);
    wt.addEventListener("pointerleave", endStroke);
    scr.appendChild(wt);
    return wt;
  }

  /* ------------------------------------------------------------------ time of day helpers */
  function localHour() { return new Date().getHours() + new Date().getMinutes() / 60; }
  function greetKey() {
    const h = localHour();
    return h >= 5 && h < 12 ? "greet.morning" : h < 17 ? "greet.day" : h < 22 ? "greet.evening" : "greet.night";
  }
  function programForNow() {
    const h = localHour();
    const id = h >= 21 || h < 5 ? "перед-сном" : h >= 17 ? "вечер" : h < 12 ? "утро" : "день";
    return findProgram(id) || state.catalog.programs[0];
  }
  // the first practice of a new person: one minute, no sensors, no permissions, any time of day, sitting or standing
  const FIRST_ID = "fiziologicheskij-vzdoh";

  /* ------------------------------------------------------------------ SCREENS */
  const SCREENS = {};

  // ---- HOME: one warm stone "now", a question "how are you?", the path of the day, the shore
  const NEED_ICON = { calm: "〰", energy: "☀", focus: "◎", ground: "▽", release: "◍", sleep: "☾", eyes: "◉", deep: "◌" };
  const EL_MINERAL = { air: "slate", light: "quartz", echo: "basalt", earth: "granite", water: "jade", grove: "river" };
  function currentNeed() {
    const saved = lsGet("dsm_need", "");
    const ts = Number(lsGet("dsm_need_ts", "0"));
    if (saved && Date.now() - ts < 3 * 3600 * 1000) return saved;
    return window.DSMAtlas.defaultNeed(window.DSMAtlas.timeNow());
  }
  function itemTitle(it) { return pTitle(it.p); }
  SCREENS.home = (scr) => {
    flora.setMode("full");
    W.resetPractice();
    W.set("chop", chopFor(Number(lsGet("dsm_last_noise", "4"))));
    waterTap(scr);
    const top = document.createElement("div");
    top.className = "home-top layer";
    top.innerHTML = `
      <div class="kicker">${esc(t("brand"))}</div>
      <h1 class="h-air">${esc(t(greetKey()))}</h1>`;
    // where the person is and what the weather is shows only as the world itself (light, sky, rain),
    // never as coordinates or numbers: presence, not telemetry
    scr.appendChild(top);
    placeWord(top);

    const A = state.atlas;
    // a new person sees one thing to do: a minute of breath. The rest of the shore comes after the first practice
    const fresh = isNewcomer();
    let need = fresh && !lsGet("dsm_need", "") ? null : currentNeed();
    const ask = document.createElement("div");
    ask.className = "needs layer";
    ask.innerHTML = `<div class="needs-q">${esc(t("need.q"))}</div><div class="needs-row">${window.DSMAtlas.NEEDS.map((n) => `<button type="button" data-n="${n}" class="leaf ${n === need ? "on" : ""}"><i>${NEED_ICON[n]}</i>${esc(t(`need.${n}`))}</button>`).join("")}</div>`;
    scr.appendChild(ask);
    revealOn(ask.querySelector(".needs-row"));

    const field = document.createElement("div");
    field.className = "home-stones";
    scr.appendChild(field);
    const H = field.clientHeight || window.innerHeight * 0.55;
    const Wd = field.clientWidth || window.innerWidth;
    const sc = clamp(Wd / 390, 0.82, 1.25);
    const big = (w, h) => [Math.round(w * sc), Math.round(h * sc)];
    const place = (el, x, y, wh) => {
      el.style.left = `${clamp(x * Wd - wh[0] / 2, 4, Wd - wh[0] - 4)}px`;
      el.style.top = `${clamp(y * H, 0, H - wh[1])}px`;
    };
    let nowEl = null, altEl = null;
    const skipped = new Set();
    const layout = lsJSON(LAYOUT_KEY, {});
    // keep a moved stone fully on the field
    const clampIn = (el) => (x, y) => {
      const l = parseFloat(el.style.left) || 0, tp = parseFloat(el.style.top) || 0;
      const w = el.offsetWidth || 100, h = el.offsetHeight || 60;
      return [clamp(x, -l + 2, Wd - w - l - 2), clamp(y, -tp - H * 0.25, H - h - tp + 4)];
    };
    const arrange = (el, key) => {
      const p = layout[key];
      const o = { free: true, clamp: clampIn(el), onPlace: (st) => {
        const L = lsJSON(LAYOUT_KEY, {});
        L[key] = [+(st.hx / Wd).toFixed(4), +(st.hy / H).toFixed(4)];
        lsSet(LAYOUT_KEY, JSON.stringify(L));
      } };
      if (p) { const c = clampIn(el)(p[0] * Wd, p[1] * H); o.hx = c[0]; o.hy = c[1]; }
      return o;
    };
    function renderFirst() {
      const wh = big(212, 132);
      nowEl = stoneEl({ seed: 23, w: wh[0], h: wh[1], mineral: "jade", label: t("first.stone"), sub: t("first.sub"), fs: 21, cls: "now-stone" });
      place(nowEl, 0.5, 0.0, wh);
      field.appendChild(nowEl);
      liveStone(nowEl, () => go("arrive", { practiceId: FIRST_ID, first: true }), { delay: 0.25 });
      altEl = document.createElement("div");
      altEl.className = "alt-line first-line";
      altEl.style.top = `${clamp(wh[1] + 8, 0, H)}px`;
      altEl.textContent = t("first.tap");
      field.appendChild(altEl);
    }
    function renderNow(animate) {
      if (!need && findPractice(FIRST_ID)) return renderFirst();
      const recs = A.recommend(need, { n: 3 + skipped.size, maxSec: need === "sleep" || need === "deep" ? 16 * 60 : 9 * 60 }).filter((r) => !skipped.has(r.id)).slice(0, 3);
      const it = recs[0];
      if (!it) return;
      if (nowEl) { ST.clearAll(nowEl); nowEl.remove(); }
      const wh = big(212, 132);
      nowEl = stoneEl({ seed: 17 + it.id.length, w: wh[0], h: wh[1], mineral: EL_MINERAL[it.element] || "jade",
        label: itemTitle(it), sub: `${t("home.now")} · ${minLabel(it.sec)}`, fs: 17, cls: "now-stone" });
      place(nowEl, 0.5, 0.0, wh);
      field.appendChild(nowEl);
      const ne = nowEl;
      liveStone(nowEl, () => go("arrive", { practiceId: it.id, quick: true, need }), {
        delay: animate ? 0 : 0.25,
        // "not this one": thrown away, the water offers the next stone
        onThrow: () => { skipped.add(it.id); track("now_throw", { practice_id: it.id }); return true; },
        onGone: () => { if (nowEl === ne) { nowEl = null; setTimeout(() => renderNow(true), 350); } },
      });
      if (altEl) altEl.remove();
      altEl = document.createElement("div");
      altEl.className = "alt-line meta-air";
      altEl.style.top = `${clamp(wh[1] + 6, 0, H)}px`;
      altEl.innerHTML = recs.slice(1).map((r) => `<button type="button" data-id="${esc(r.id)}">${esc(itemTitle(r))}</button>`).join(`<span>·</span>`);
      altEl.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { SN.haptic("light"); go("arrive", { practiceId: b.dataset.id, need }); }));
      field.appendChild(altEl);
    }
    renderNow(false);
    ask.querySelectorAll(".leaf").forEach((b) => b.addEventListener("click", () => {
      need = b.dataset.n;
      lsSet("dsm_need", need); lsSet("dsm_need_ts", String(Date.now()));
      ask.querySelectorAll(".leaf").forEach((x) => x.classList.toggle("on", x === b));
      SN.haptic("select");
      const r = b.getBoundingClientRect();
      const wp = W.screenToWater(r.left + r.width / 2, Math.max(r.bottom + 80, window.innerHeight * 0.6));
      if (wp) W.ripple(wp[0], wp[1], 0.9);
      track("need_pick", { need });
      renderNow(true);
    }));

    const pr = programForNow();
    const run = state.userState && state.userState.active_program_run;
    const runPr = run && findProgram(run.program_id);
    const cnt = A.counts();
    const items = [
      { seed: 31, mineral: "slate", wh: big(168, 100), x: 0.74, y: 0.42, label: t("home.path"),
        sub: runPr ? t("resume.text", { t: prTitle(runPr) }) : `${prTitle(pr)} · ${pr.duration_min} ${t("min")}`,
        tap: () => (runPr ? resumeProgram(run, runPr) : go("arrive", { programId: pr.id })) },
      { seed: 47, mineral: "granite", wh: big(168, 104), x: 0.28, y: 0.52, label: t("home.shore"), fs: 18,
        sub: t("home.shoreSub", { n: cnt.total, k: cnt.touched }), tap: () => go("choose", { tab: "practices" }) },
      ...(fresh ? [] : Object.keys((window.DSMRites && window.DSMRites.list) || {})).slice(0, 1).filter((id) => A.byId[id]).map((id) => ({
        seed: 101, mineral: "river", wh: big(150, 70), x: 0.72, y: 0.67, label: `✦ ${t(`rite.${id}`)}`, fs: 13.5,
        tap: () => go("arrive", { practiceId: id }) })),
      ...(fresh ? [] : [{ seed: 61, mineral: "basalt", wh: big(96, 64), x: 0.13, y: 0.84, label: t("nav.rhythm"), cls: "small", tap: () => go("rhythm") },
      { seed: 73, mineral: "amber", wh: big(80, 60), x: 0.88, y: 0.86, label: "♡", fs: 20, cls: "small", tap: () => go("support") }]),
      { seed: 89, mineral: "river", wh: big(108, 62), x: 0.5, y: 0.9, label: t("nav.settings"), cls: "small", tap: () => go("settings") },
    ];
    items.forEach((it, i) => {
      const el = stoneEl({ seed: it.seed, w: it.wh[0], h: it.wh[1], mineral: it.mineral, label: it.label, sub: it.sub, cls: it.cls, fs: it.fs });
      place(el, it.x, it.y, it.wh);
      field.appendChild(el);
      liveStone(el, it.tap, { delay: 0.15 * i + 0.45, ...arrange(el, `core:${it.seed}`) });
    });
    // favourite practices laid by the person on their shore
    const SPOTS = [[0.18, 0.31], [0.5, 0.31], [0.83, 0.29], [0.5, 0.75], [0.24, 0.75], [0.5, 0.6]];
    homePins().forEach((id, i) => {
      const it = A.byId[id];
      if (!it) return;
      const wh = big(122, 66);
      const el = stoneEl({ seed: 1400 + id.length * 7 + i, w: wh[0], h: wh[1], mineral: EL_MINERAL[it.element] || "river", label: itemTitle(it), fs: 13, ring: false });
      el.classList.add("pinned");
      const sp = SPOTS[i % SPOTS.length];
      place(el, sp[0], sp[1], wh);
      field.appendChild(el);
      liveStone(el, () => go("arrive", { practiceId: id }), {
        delay: 0.12 * i + 0.9, ...arrange(el, `pin:${id}`),
        onThrow: () => { setPinned(id, false); return true; },
      });
    });
    if (!fresh) {
      const legacy = document.createElement("a");
      legacy.className = "legacy-link home-legacy";
      legacy.href = "./legacy/";
      legacy.textContent = t("set.legacy");
      legacy.addEventListener("click", () => track("legacy_open", { at: "home" }));
      scr.appendChild(legacy);
    }
    lsSet("dsm_home_visits", String(Number(lsGet("dsm_home_visits", "0")) + 1));
  };

  // ---- SHORE (all practices, on several planes) & PATHS (programs)
  SCREENS.choose = (scr, params) => {
    flora.setMode("soft");
    scr.classList.add("scroll");
    const nav = navRow(scr);
    const tab = params.tab || "practices";
    // the two shores are words hanging between the back and home stones, not a segmented control
    const wrap = document.createElement("div");
    wrap.className = "seg seg-main";
    wrap.innerHTML = `<button data-t="practices" class="${tab === "practices" ? "on" : ""}">${esc(t("choose.practices"))}</button><button data-t="programs" class="${tab === "programs" ? "on" : ""}">${esc(t("choose.programs"))}</button>`;
    nav.insertBefore(wrap, nav.lastChild);
    // long names (Vietnamese, German) shrink a little instead of touching the stones
    requestAnimationFrame(() => {
      let fs = parseFloat(getComputedStyle(wrap.firstChild).fontSize) || 20;
      while (wrap.scrollWidth > wrap.clientWidth + 1 && fs > 13) { fs -= 1; wrap.querySelectorAll("button").forEach((b) => (b.style.fontSize = `${fs}px`)); }
    });
    wrap.querySelectorAll(".seg button").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.t === tab) return;
      SN.haptic("select");
      go("choose", { ...params, tab: b.dataset.t }, { replace: true });
    }));
    if (tab === "programs") return renderPrograms(scr, params);
    const A = state.atlas;
    const plane = params.plane || "need";
    const planes = document.createElement("div");
    planes.className = "seg planes layer";
    planes.innerHTML = ["need", "element", "depth", "mine"].map((k) => `<button data-p="${k}" class="${k === plane ? "on" : ""}">${esc(t(`plane.${k}`))}</button>`).join("");
    scr.appendChild(planes);
    planes.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.p === plane) return;
      SN.haptic("select");
      go("choose", { ...params, plane: b.dataset.p, val: null }, { replace: true });
    }));
    const vals = plane === "need" ? window.DSMAtlas.NEEDS : plane === "element" ? window.DSMAtlas.ELEMENTS : plane === "depth" ? [1, 2, 3, 4] : [];
    let val = params.val ?? (plane === "need" ? currentNeed() : plane === "element" ? "air" : plane === "depth" ? 1 : null);
    const chips = document.createElement("div");
    chips.className = "needs-row chips-row layer";
    const label = (v) => (plane === "need" ? `${NEED_ICON[v]} ${t(`need.${v}`)}` : plane === "element" ? t(`el.${v}`) : t(`depth.${v}`));
    chips.innerHTML = vals.map((v) => `<button type="button" class="leaf ${String(v) === String(val) ? "on" : ""}" data-v="${v}">${esc(label(v))}</button>`).join("");
    if (vals.length) { scr.appendChild(chips); revealOn(chips); }
    const search = document.createElement("input");
    search.className = "search layer";
    search.type = "search";
    search.placeholder = t("choose.search");
    search.value = params.q || "";
    scr.appendChild(search);
    if (Number(lsGet("dsm_pin_hint", "0")) < 3) {
      lsSet("dsm_pin_hint", String(Number(lsGet("dsm_pin_hint", "0")) + 1));
      scr.insertAdjacentHTML("beforeend", `<div class="pin-hint meta-air layer">${esc(t("pin.hint"))}</div>`);
    }
    // living stories — practices already re-imagined as their own scene
    const rites = Object.keys((window.DSMRites && window.DSMRites.list) || {});
    if (rites.length && !search.value) {
      const row = document.createElement("div");
      row.className = "rites layer";
      row.innerHTML = `<div class="kicker">${esc(t("shore.rites"))}</div>`;
      rites.forEach((id) => {
        const it = A.byId[id];
        if (!it) return;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "rite-chip";
        const rn = t(`rite.${id}`);
        b.innerHTML = `<i>✦</i><span>${esc(rn !== `rite.${id}` ? rn : itemTitle(it))}</span>`;
        b.addEventListener("click", () => { SN.haptic("light"); go("arrive", { practiceId: id }); });
        row.appendChild(b);
      });
      scr.appendChild(row);
    }
    const river = document.createElement("div");
    river.className = "river layer";
    scr.appendChild(river);
    function fill() {
      const q = search.value.trim();
      const query = q ? { q } : plane === "need" ? { need: val } : plane === "element" ? { element: val } : plane === "depth" ? { depth: Number(val) } : { mine: true };
      A.items.forEach((it) => (it.titleI18n = pTitle(it.p)));
      const list = A.query(query);
      river.innerHTML = list.length ? "" : `<div class="empty">${esc(plane === "mine" && !q ? t("shore.mineEmpty") : t("choose.empty"))}</div>`;
      list.forEach((it, i) => {
        const p = it.p;
        const open = A.isOpen(it);
        const per = A.personal.per[it.id];
        const gl = A.gateLeft(it);
        const card = document.createElement("button");
        card.type = "button";
        card.className = `pebble-card ${open ? "" : "locked"} ${per ? "touched" : ""}`;
        const sub = open ? (pSummary(p) || "") : t("shore.locked", { s: gl.sessions, d: gl.days });
        const marks = `${per ? `<em class="pc-mark">${"•".repeat(Math.min(5, per.count))}</em>` : ""}${window.DSMRites && window.DSMRites.list[p.id] ? '<em class="pc-mark rite">✦</em>' : ""}`;
        card.innerHTML = `<span class="pc-ico">${open ? esc(p.emoji || "•") : "◌"}</span>
          <span class="pc-main"><div class="pc-title">${esc(pTitle(p))} ${marks}</div><div class="pc-sub">${esc(sub)}</div></span>
          <span class="pc-dur">${esc(minLabel(it.sec))}<small>${esc(t(`depth.${it.depth}`))}</small></span>`;
        if (open && isPinned(p.id)) card.classList.add("pinned");
        let holdT = 0, held = false, sx = 0, sy = 0;
        const cancelHold = () => { clearTimeout(holdT); holdT = 0; card.classList.remove("holding"); };
        card.addEventListener("pointerdown", (e) => {
          if (!open) return;
          held = false; sx = e.clientX; sy = e.clientY;
          card.classList.add("holding");
          holdT = setTimeout(() => {
            held = true; holdT = 0;
            card.classList.remove("holding");
            const on = !isPinned(p.id);
            setPinned(p.id, on);
            card.classList.toggle("pinned", on);
            card.animate([{ transform: "none" }, { transform: "translateY(-10px) scale(1.02)" }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.2,.7,.2,1)" });
            SN.haptic(on ? "success" : "soft");
            airLine(card, t(on ? "pin.added" : "pin.removed"));
          }, 520);
        });
        card.addEventListener("pointermove", (e) => { if (holdT && Math.hypot(e.clientX - sx, e.clientY - sy) > 9) cancelHold(); });
        ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => card.addEventListener(ev, cancelHold));
        card.addEventListener("contextmenu", (e) => e.preventDefault());
        card.addEventListener("click", (e) => { if (held) { held = false; e.preventDefault(); return; } SN.haptic("light"); go("arrive", { practiceId: p.id }); });
        river.appendChild(card);
        paintPebble(card, open ? EL_MINERAL[it.element] || "river" : "basalt", i);
        card.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: Math.min(i, 12) * 50, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" });
      });
    }
    chips.querySelectorAll(".leaf").forEach((b) => b.addEventListener("click", () => {
      val = b.dataset.v;
      chips.querySelectorAll(".leaf").forEach((x) => x.classList.toggle("on", x === b));
      SN.haptic("select");
      search.value = "";
      state.params = { ...params, plane, val };
      fill();
    }));
    let deb = 0;
    search.addEventListener("input", () => { clearTimeout(deb); deb = setTimeout(fill, 160); });
    fill();
  };
  const pebbleQueue = [];
  let pebbleBusy = false;
  function paintPebble(el, mineral, i) {
    const w = Math.round(Math.min(window.innerWidth - 44, 560)), h = 84;
    const opts = { seed: 500 + (i % 5), w, h, mineral, wet: 0.3, flat: 0.9, dpr: 1, light: [-0.45, -0.6, 0.66], sq: 3.6, pad: 0.025 };
    pebbleQueue.push([el, opts]);
    if (!pebbleBusy) drainPebbles();
  }
  function drainPebbles() {
    pebbleBusy = true;
    const item = pebbleQueue.shift();
    if (!item) { pebbleBusy = false; return; }
    const [el, o] = item;
    if (document.body.contains(el)) el.style.backgroundImage = `url(${ST.renderStone(o)})`;
    setTimeout(drainPebbles, 0);
  }
  function renderPrograms(scr, params) {
    const group = params.group || "daily";
    const seg = document.createElement("div");
    seg.className = "seg layer";
    seg.innerHTML = `<button data-g="daily" class="${group === "daily" ? "on" : ""}">${esc(t("choose.daily"))}</button><button data-g="deep" class="${group === "deep" ? "on" : ""}">${esc(t("choose.deep"))}</button>`;
    scr.appendChild(seg);
    seg.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.g === group) return;
      go("choose", { ...params, group: b.dataset.g }, { replace: true });
    }));
    const river = document.createElement("div");
    river.className = "river layer";
    scr.appendChild(river);
    state.catalog.programs.filter((p) => p.group === group).sort((a, b) => a.sort_order - b.sort_order).forEach((pr, i) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "pebble-card";
      card.innerHTML = `<span class="pc-ico">${esc(pr.emoji || "•")}</span>
        <span class="pc-main"><div class="pc-title">${esc(prTitle(pr))}</div><div class="pc-sub">${esc(prGoal(pr) || "")}</div></span>
        <span class="pc-dur">${esc(`${pr.duration_min} ${t("min")}`)}</span>`;
      card.addEventListener("click", () => { SN.haptic("light"); go("arrive", { programId: pr.id }); });
      river.appendChild(card);
      paintPebble(card, group === "deep" ? "jade" : "slate", i);
    });
  }

  // ---- ARRIVE (pre-start for practice or program)
  function chopFor(v) { return 0.06 + Math.pow(clamp(v, 0, 10) / 10, 1.4) * 2.7; }
  function waterScale(container, initial, onChange) {
    const sc = document.createElement("div");
    sc.className = "scale";
    sc.innerHTML = `<div class="scale-line"></div><div class="scale-ends"><span>0 · ${esc(t("arrive.calm"))}</span><span>${esc(t("arrive.restless"))} · 10</span></div>`;
    const st = stoneEl({ seed: 333, w: 74, h: 60, mineral: "river", cls: "small", ring: false, reflect: false });
    sc.appendChild(st);
    const val = document.createElement("div");
    val.className = "scale-val";
    container.appendChild(val);
    container.appendChild(sc);
    let v = initial;
    const place = () => {
      const r = sc.getBoundingClientRect();
      const x = 34 + (r.width - 68) * (v / 10);
      st.style.left = `${x}px`;
      st.style.transform = `rotate(${(v - 5) * 6}deg)`;
      val.innerHTML = `${esc(t(`lvl.${Math.round(v)}`))}<small>${Math.round(v)}/10</small>`;
    };
    const set = (nv, fromUser) => {
      const old = Math.round(v);
      v = clamp(nv, 0, 10);
      place();
      W.set("chop", chopFor(v));
      W.set("wind", 0.15 + v * 0.07);
      if (Math.round(v) !== old && fromUser) {
        SN.haptic("select");
        const wp = W.screenToWater(st.getBoundingClientRect().left + 37, st.getBoundingClientRect().bottom);
        if (wp && Math.random() < 0.5) W.ripple(wp[0], wp[1], 0.6);
      }
      onChange(Math.round(v));
    };
    let drag = false;
    const fromEvent = (e) => {
      const r = sc.getBoundingClientRect();
      return ((e.clientX - r.left - 34) / (r.width - 68)) * 10;
    };
    let gl = null; // the finger glides over the scale: fine grain under it (ticks stay on whole steps)
    sc.addEventListener("pointerdown", (e) => { drag = true; try { sc.setPointerCapture(e.pointerId); } catch (_) {} if (TT) { gl = TT.stroke("glide", { haptic: false }); gl.move(e.clientX, e.clientY); } set(fromEvent(e), true); });
    sc.addEventListener("pointermove", (e) => { if (drag) { if (gl) gl.move(e.clientX, e.clientY); set(fromEvent(e), true); } });
    const end = () => { if (!drag) return; drag = false; if (gl) { gl.end(); gl = null; } set(Math.round(v), false); SN.haptic("light"); };
    sc.addEventListener("pointerup", end);
    sc.addEventListener("pointercancel", end);
    requestAnimationFrame(() => set(v, false));
    return { get: () => Math.round(v) };
  }

  SCREENS.arrive = (scr, params) => {
    flora.setMode("soft");
    navRow(scr);
    const isProg = Boolean(params.programId);
    const pr = isProg ? findProgram(params.programId) : null;
    const p = isProg ? null : findPractice(params.practiceId);
    if (!pr && !p) return go("home", {}, { replace: true, force: true });
    const head = document.createElement("div");
    head.className = "layer";
    if (p) {
      const { phases, lang } = pPhases(p);
      const m = CAT[catOf(p)] || CAT["экстра"];
      head.innerHTML = `
        <div class="kicker">${esc(t(`cat.${m.key}`))} · ${esc(minLabel(p.total_sec || p.duration_min * 60))}</div>
        <h1 class="h-air sm">${esc(pTitle(p))}</h1>
        <p class="p-air clamp" tabindex="0">${esc(pSummary(p))}</p>
        ${langNote(I.pick("practices", p.id, "summary", null).v ? I.pick("practices", p.id, "summary", null).lang : "ru")}
        <details class="steps"><summary>${esc(t("arrive.steps"))} · ${phases.length}</summary>
          <div class="steps-body glass">${phases.map((ph) => `<h4>${esc(airTitle(ph.title))}</h4><ul>${(ph.steps || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`).join("")}
          ${p.mode_note && I.lang === "ru" ? `<h4>⚠︎</h4><p>${esc(p.mode_note)}</p>` : ""}
          ${(p.safety || []).length && (I.lang === "ru" || lang === "ru") ? `<h4>⚠︎</h4><ul>${p.safety.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
          </div></details>`;
    } else {
      head.innerHTML = `
        <div class="kicker">${esc(t("arrive.program"))} · ${pr.duration_min} ${esc(t("min"))}</div>
        <h1 class="h-air sm">${esc(prTitle(pr))}</h1>
        <p class="p-air">${esc(prGoal(pr))}</p>
        <div class="path">${pr.steps.map((s, i) => `${i ? '<span class="arr" aria-hidden="true"></span>' : ""}<span class="pp">${esc(stepTitle(pr, s, i))} · ${Math.max(1, Math.round(s.duration_sec / 60))}′</span>`).join("")}</div>`;
    }
    scr.appendChild(head);
    scr.classList.add("scroll");
    head.querySelectorAll(".clamp").forEach((el) => el.addEventListener("click", () => el.classList.toggle("open")));
    const it = p && state.atlas ? state.atlas.byId[p.id] : null;
    if (p && it && state.atlas.isOpen(it)) {
      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = "pin-word";
      const paintPin = () => { pin.textContent = `⌂ ${t(isPinned(p.id) ? "pin.remove" : "pin.add")}`; };
      paintPin();
      pin.addEventListener("click", () => {
        const on = !isPinned(p.id);
        setPinned(p.id, on);
        SN.haptic(on ? "success" : "soft");
        paintPin();
        airLine(pin, t(on ? "pin.added" : "pin.removed"));
      });
      head.querySelector("h1").insertAdjacentElement("afterend", pin);
    }
    if (p && window.DSMRites && window.DSMRites.has(p.id)) head.querySelector(".kicker").insertAdjacentHTML("afterbegin", `<span class="rite-badge">✦ ${esc(t("shore.rite"))}</span> `);
    if (it && !state.atlas.isOpen(it)) {
      const gl = state.atlas.gateLeft(it);
      const lock = document.createElement("div");
      lock.className = "arrive-body layer";
      lock.innerHTML = `<div class="lock-card glass"><div class="rp-title">◌ ${esc(t("lock.title"))}</div>
        <p>${esc(t("lock.text", { s: gl.sessions, d: gl.days }))}</p><p class="guidance">${esc(t("lock.why"))}</p></div><div class="go-row"></div>`;
      scr.appendChild(lock);
      const open = stoneEl({ seed: 405, w: 190, h: 96, mineral: "basalt", label: t("lock.open"), cls: "big", fs: 15 });
      lock.querySelector(".go-row").appendChild(open);
      liveStone(open, () => { state.atlas.openConsciously(p.id); track("gate_open", { practice_id: p.id }); go("arrive", params, { replace: true }); }, { delay: 0.3 });
      return;
    }
    const body = document.createElement("div");
    body.className = "arrive-body layer";
    body.innerHTML = `<div class="p-air" style="text-align:center;margin:0 auto">${esc(t("arrive.state"))}</div>`;
    scr.appendChild(body);
    const initial = Number(lsGet("dsm_last_noise", "5"));
    let nb = initial;
    waterScale(body, initial, (v) => { nb = v; });
    const row = document.createElement("div");
    row.className = "go-row";
    const begin = stoneEl({ seed: 404, w: 172, h: 108, mineral: "jade", label: t("arrive.begin"), cls: "big", fs: 20 });
    row.appendChild(begin);
    body.appendChild(row);
    liveStone(begin, () => {
      state.noiseBefore = nb;
      lsSet("dsm_last_noise", String(nb));
      if (pr) startProgram(pr);
      else startSingle(p);
    }, { delay: 0.4 });
  };

  // ---- RUN
  function startSingle(p) {
    prepSingle(p);
    go("run", {}, { clearHistory: true });
  }
  function prepSingle(p, noiseBefore) {
    if (noiseBefore != null) state.noiseBefore = noiseBefore;
    state.finishing = false;
    state.saving = false;
    state.firstRun = false;
    state.runMode = "single";
    state.program = null;
    state.practice = p;
    state.sessionKey = `sess:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`;
    state.focusReturns = 0;
    state.completed = true;
    state.totalElapsed = 0;
    state.stepElapsed = 0;
    track("practice_start", { practice_id: p.id, noise_before: state.noiseBefore, lang: I.lang });
  }
  async function startProgram(pr) {
    state.finishing = false;
    state.runMode = "program";
    state.program = pr;
    state.focusReturns = 0;
    state.completed = true;
    state.totalElapsed = 0;
    try {
      const data = await state.client.startProgram({ program_id: pr.id, noise_before: state.noiseBefore, trigger_source: "living_world" });
      state.programRunId = data.run_id;
    } catch (_) { state.programRunId = null; }
    state.stepElapsed = 0;
    track("program_start", { program_id: pr.id, noise_before: state.noiseBefore });
    launchProgramStep(0);
    bringScenes(pr);
  }
  function resumeProgram(run, pr) {
    state.runMode = "program";
    state.program = pr;
    state.programRunId = run.run_id;
    state.noiseBefore = Number(run.noise_before ?? 5);
    state.focusReturns = 0;
    state.completed = true;
    state.stepElapsed = 0;
    launchProgramStep(clamp(Number(run.current_step_idx || 0), 0, pr.steps.length - 1));
    bringScenes(pr);
  }
  function launchProgramStep(i) {
    const pr = state.program;
    if (!pr || i >= pr.steps.length) return go("finish", {}, { clearHistory: true });
    state.finishing = false;
    state.saving = false;
    state.programStep = i;
    const step = pr.steps[i];
    // «one practice of your choice from each category»: the choice is made on the water, category by category
    if (isPickStep(step)) {
      if (!state.pick || state.pick.step !== i || state.pick.prog !== pr.id) state.pick = { prog: pr.id, step: i, idx: 0, chosen: [], running: false };
      state.pick.running = false;
      return go("pick", {}, { clearHistory: true });
    }
    if (state.pick && state.pick.step !== i) state.pick = null;
    const p = step.kind === "practice" && step.practice_id ? findPractice(step.practice_id) : null;
    if (p) state.practice = p;
    else {
      const title = stepTitle(pr, step, i);
      state.practice = {
        id: null, emoji: step.emoji || "✨", title, custom: true, category: "внимание", interactive_kind: "focus_return",
        phases: [{ title, duration_sec: step.duration_sec, steps: [I.lang === "ru" ? (step.note || step.title) : title] }],
      };
    }
    go("run", {}, { clearHistory: true, force: true });
  }

  SCREENS.run = (scr) => {
    flora.setMode("practice");
    const p = state.practice;
    state.runFrom = state.stepElapsed || 0;
    state.beganRun = false;
    if (state.runMode === "program") scr.classList.add("in-prog");
    const scene = riteForRun();
    state.riteRun = false;
    if (scene && window.DSMRites.ready(scene.id)) {
      const quiet = scene.id === TISHINA ? window.DSMRites.tishinaFor(state.program.steps[state.programStep]) : null;
      if (scene.id !== TISHINA) return mountRite(scr, p, scene.id);
      if (quiet) return mountRite(scr, p, TISHINA, { variant: quiet });
    }
    const ph = p.custom ? { phases: p.phases, lang: I.lang } : pPhases(p);
    state.phases = ph.phases;
    state.phaseIdx = 0;
    state.spec = (p.id && SPECS[p.id]) || { engine: p.custom ? "deep" : "body", mode: p.custom ? "silence" : "slow" };
    state.fig = null;
    W.resetPractice();
    W.set("chop", chopFor(Math.max(1, state.noiseBefore - 2)));
    state.isFocus = p.interactive_kind === "focus_return";
    waterTap(scr, () => {
      if (!state.phaseStarted || state.paused) return;
      if (state.isFocus) {
        state.focusReturns += 1;
        SN.haptic("light");
        paintReturns(scr);
      }
    });
    const pr = state.program;
    const kicker = pr ? `${prTitle(pr)} · ${t("prog.step", { n: state.programStep + 1, m: pr.steps.length })}` : t(`cat.${(CAT[catOf(p)] || CAT["экстра"]).key}`);
    scr.insertAdjacentHTML("beforeend", `
      <div class="run-head layer">
        <div class="titles"><div class="kicker">${esc(kicker)}</div><div class="h-air sm run-name">${esc(p.custom ? p.title : pTitle(p))}</div></div>
        <div class="phase-path" role="img">${state.phases.map(() => "<i><b></b></i>").join("")}</div>
      </div>
      <div class="run-center">
        <div class="phase-title"></div>
        <div class="two-legend hidden"></div>
        <div class="step-line"></div>
      </div>
      <div class="breath-word"></div>
      <svg class="two-ring" aria-hidden="true"><path d=""/></svg>
      <div class="ready-panel layer hidden"></div>
      <div class="run-foot layer">
        ${state.isFocus ? `<div class="drift-dots" role="status"></div><div class="drift-hint">${esc(t("run.drift"))}</div>` : ""}
        <div class="row ctl"></div>
      </div>`);
    const ctl = scr.querySelector(".ctl");
    const eyes = stoneEl({ seed: 610, w: 84, h: 64, mineral: "basalt", label: t("run.eyes"), cls: "small" });
    const main = stoneEl({ seed: 611, w: 112, h: 80, mineral: "jade", label: t("run.go"), cls: "main" });
    const next = stoneEl({ seed: 612, w: 84, h: 64, mineral: "slate", label: t("run.next"), cls: "small" });
    ctl.append(eyes, main, next);
    liveStone(eyes, () => setEyes(true));
    liveStone(main, () => {
      if (!state.phaseStarted) beginPhase();
      else setPaused(!state.paused);
    });
    liveStone(next, () => nextPhase(true));
    const end = document.createElement("button");
    end.className = "meta-air";
    end.style.padding = "8px 14px";
    end.textContent = t("run.end");
    end.addEventListener("click", () => { if (state.finishing) return; state.completed = state.phaseIdx >= state.phases.length - 1; endRun(); });
    scr.querySelector(".run-foot").appendChild(end);
    state.ui = {
      scr, main, path: scr.querySelector(".phase-path"),
      phaseTitle: scr.querySelector(".phase-title"), word: scr.querySelector(".breath-word"),
      line: scr.querySelector(".step-line"), ready: scr.querySelector(".ready-panel"),
      center: scr.querySelector(".run-center"), head: scr.querySelector(".run-head"), legend: scr.querySelector(".two-legend"), ring: scr.querySelector(".two-ring"),
    };
    if (p.id && window.DSMFigures && window.DSMFigures.has(p.id)) {
      state.fig = window.DSMFigures.start(p.id, { W, scr, SN, TT, AC, sound: () => lsGet("dsm_snd", "1") === "1" });
    }
    AMB.duck(0.45);
    preparePhase(0, true);
  };
  // which scene the run screen will need. The program's own quiet steps (silence, the day's intention,
  // letting go) have their own small story
  const TISHINA = "__tishina";
  function riteForRun() {
    const p = state.practice, R = window.DSMRites;
    if (!p || !R) return null;
    if (p.id && !p.custom) return R.has(p.id) ? { id: p.id } : null;
    return p.custom && state.program && R.has(TISHINA) ? { id: TISHINA } : null;
  }
  // a program walks without stops: the scenes of its steps are brought ahead, one after another
  async function bringScenes(pr) {
    const R = window.DSMRites;
    if (!R || !pr) return;
    for (const s of pr.steps) {
      if (state.program !== pr) return;
      await R.load(s.kind === "practice" && s.practice_id ? s.practice_id : TISHINA);
    }
  }
  // the name of a phase as a person would say it: without «Phase 2 —» and without «(90 s)», the lake keeps the time
  const airTitle = (s) => {
    const x = String(s || "").replace(/\s*[（(][^()（）]*\d[^()（）]*[)）]\s*$/, "").replace(/^[^\d—–:]{0,16}\d+\s*(?:단계)?\s*[—–:：.\-]+\s*/, "").trim();
    return x ? x[0].toLocaleUpperCase(I.lang) + x.slice(1) : String(s || "");
  };
  // long steps are said one breath at a time: whole sentences, a few lines each, longer ones stay longer
  function phaseLines(ph) {
    const out = [];
    // scripts without spaces say more in fewer signs
    const cjk = /^(zh|ja|ko)/.test(I.lang), MAX = (window.innerHeight < 620 ? 78 : 120) * (cjk ? 0.5 : 1);
    const join = (a, b) => (/[。！？；，、]$/.test(a) ? a + b : `${a} ${b}`);
    (ph.steps || []).forEach((step) => {
      const parts = String(step).replace(/([.!?…;])\s+(?=\S)|([。！？；])\s*(?=\S)/g, "$1$2\u0001").split("\u0001").reduce((a, x) => {
        // «т. е.», «см. панель», «4.5» are not ends of a sentence
        const prev = a[a.length - 1];
        if (prev && (/(?:^|[\s(«„"])\p{L}{1,3}\.$/u.test(prev) || (/^[\p{Ll}\d)»”]/u.test(x) && !/[;；。]$/.test(prev)))) a[a.length - 1] = join(prev, x);
        else a.push(x);
        return a;
      }, []);
      const small = [];
      parts.forEach((x) => {
        while (x.length > MAX * 1.35) {
          const mid = x.slice(0, MAX);
          let at = Math.max(mid.lastIndexOf(" — ") + 1, mid.lastIndexOf(": ") + 1, mid.lastIndexOf(", ") + 1, mid.lastIndexOf("、") + 1, mid.lastIndexOf("，") + 1);
          if (at < MAX * 0.4) at = mid.lastIndexOf(" ");
          if (at < MAX * 0.4) break;
          small.push(x.slice(0, at).trim());
          x = x.slice(at).trim();
        }
        small.push(x);
      });
      let cur = "";
      small.forEach((x) => {
        if (cur && cur.length + x.length > MAX) { out.push(cur); cur = x; } else cur = cur ? join(cur, x) : x;
      });
      if (cur) out.push(cur);
    });
    const w = out.map((x) => x.length + 30), sum = w.reduce((a, b) => a + b, 0) || 1;
    let acc = 0;
    return out.map((text, i) => { const at = acc; acc += w[i] / sum; return { text, at }; });
  }
  // every return of attention leaves a small light by the water; no score
  function paintReturns(scr) {
    const d = scr.querySelector(".drift-dots"), h = scr.querySelector(".drift-hint");
    if (!d) return;
    if (h) h.classList.add("gone");
    if (d.children.length < 24) d.appendChild(document.createElement("i"));
    d.setAttribute("aria-label", `${state.focusReturns} ${t("run.returns")}`);
  }
  function mountRite(scr, p, riteId, extra = {}) {
    state.riteRun = true;
    W.resetPractice();
    AMB.duck(0.3);
    if (AC && AC.acquireWakeLock) try { AC.acquireWakeLock(); } catch (_) {}
    const inProg = state.runMode === "program" && state.program;
    const lastStep = !inProg || state.programStep >= state.program.steps.length - 1;
    state.rite = window.DSMRites.mount(riteId, scr, {
      ...extra,
      W, SN, AC, AMB, t, esc, lang: I.lang, title: p.custom ? p.title : pTitle(p), practice: p,
      phases: p.custom ? p.phases : pPhases(p).phases,
      // inside a program the last stone of a step leads on along the path; the one completion is at the end
      doneLabel: inProg && !lastStep ? t("prog.next") : null,
      addReturn: () => { state.focusReturns += 1; },
      // in a program the step has its own length (e.g. body scan "short — 3 min"); rites fit their story into it
      stepSec: stepSecNow(),
      programId: state.runMode === "program" && state.program ? state.program.id : null,
      kicker: state.runMode === "program" && state.program ? `${prTitle(state.program)} · ${t("prog.step", { n: state.programStep + 1, m: state.program.steps.length })}${state.pick && state.pick.running ? ` · ${t(`cat.${CAT[PICK_ORDER[state.pick.idx]].key}`)}` : ""}` : null,
      stoneEl, liveStone, track, waterScale,
      first: state.runMode === "single" && Boolean(state.firstRun),   // the very first minute of a new person: only what is needed to breathe
      lastNoise: () => Number(lsGet("dsm_last_noise", "5")),
      // a program measured the water once, before its first step: a step inside it does not overwrite that
      setNoiseBefore: (v) => { if (inProg) return; state.noiseBefore = v; lsSet("dsm_last_noise", String(v)); },
      soundOn: () => lsGet("dsm_snd", "1") === "1",
      setEyes, addTime: (dt) => { state.totalElapsed += dt; state.stepElapsed = (state.stepElapsed || 0) + dt; noteLived(); },
      restoreWeather: () => { applyWeather(); },
      finish: (completed) => {
        state.completed = Boolean(completed);
        state.rite = null;
        if (document.documentElement.dataset.blackout === "true") setEyes(false);
        finishPracticeOrStep(!completed);
      },
    });
  }
  function setMainLabel(txt) {
    const b = state.ui && state.ui.main && state.ui.main.querySelector(".stone-label b");
    if (b) b.textContent = txt;
  }
  const AUTOFLOW = new Set(["дыхание", "тело", "слух"]);
  function preparePhase(i, first) {
    const ph = state.phases[i];
    if (!ph) return finishPracticeOrStep();
    state.phaseIdx = i;
    state.phaseElapsed = 0;
    state.phaseStarted = false;
    state.paused = false;
    state.breath = { idx: -1 };
    state.fx = { lastEmit: 0, stepIdx: -1, words: [] };
    state.lines = phaseLines(ph);
    const u = state.ui;
    u.path.setAttribute("aria-label", t("run.phase", { n: i + 1, m: state.phases.length }));
    [...u.path.children].forEach((x, k) => { x.className = k < i ? "done" : k === i ? "cur" : ""; x.style.setProperty("--p", k < i ? 1 : 0); });
    u.phaseTitle.textContent = airTitle(ph.title);
    u.word.textContent = "";
    u.line.textContent = "";
    renderTwoLegend(ph, i);
    placeCenter();
    const auto = !first && AUTOFLOW.has(state.practice.category);
    if (auto) return beginPhase();
    // no card: the steps simply stand in the air above the water, the lilies step aside for them
    u.ready.innerHTML = `<div class="rp-title">${esc(airTitle(ph.title))}</div>${(ph.steps || []).map((s) => `<p>${esc(s)}</p>`).join("")}`;
    u.ready.scrollTop = 0;
    flora.lilyKT = 0;
    if (state.fig) state.fig.quiet();
    u.ready.classList.remove("hidden");
    u.center.style.opacity = "0";
    setMainLabel(t("run.go"));
    WIND.settleIn(u.ready);
  }
  // the phase text starts right under the header (long titles wrap to 2–3 lines; a fixed % top overlapped them)
  function placeCenter() {
    const u = state.ui;
    if (!u || !u.head || !u.center) return;
    const top = u.head.getBoundingClientRect().bottom - u.scr.getBoundingClientRect().top;
    u.center.style.top = `${Math.round(top + 14)}px`;
    u.center.classList.toggle("two", Boolean(state.twoKind));
    u.scr.classList.toggle("two-mode", Boolean(state.twoKind));
    if (state.twoKind) { u.line.style.minHeight = ""; if (state.fx) state.fx.lineKey = null; fitTwoFigure(); }
    else { u.line.style.top = ""; fitAir(); }
  }
  // the free air between the words and the stones: whatever the practice shows lives there and nowhere else
  function fitAir() {
    const u = state.ui;
    const H = window.innerHeight, Wd = window.innerWidth;
    const foot = u.scr.querySelector(".run-foot").getBoundingClientRect().top;
    const breath = state.spec.engine === "breath";
    // room for the tallest line of this phase, so that the light under it never jumps and is never covered
    const lines = state.lines || [], key = `${state.phaseIdx}:${Wd}`;
    if (state.fx && state.fx.lineKey !== key) {
      const said = u.line.textContent;
      state.fx.lineKey = key;
      u.line.style.minHeight = "0";
      let h = 0;
      lines.forEach((l) => { u.line.textContent = l.text; h = Math.max(h, u.line.offsetHeight); });
      u.line.textContent = said;
      u.line.style.minHeight = `${h}px`;
    }
    const top = u.center.getBoundingClientRect().bottom + 6;
    const wordH = breath ? 40 : 0;
    const bottom = Math.max(top + 70, foot - 10 - wordH);
    u.word.style.top = `${Math.round(bottom - u.scr.getBoundingClientRect().top)}px`;
    state.air = { top, bottom, w: Wd, h: H };
    if (state.fig) state.fig.layout(state.air);
  }
  // a light in that free air: sx in half-widths, k = 0 (low) … 1 (high), r in pixels
  function airOrb(sx, k, r, col, glow, z = 5) {
    const A = state.air || { top: 220, bottom: 460, w: window.innerWidth, h: window.innerHeight };
    const gap = A.bottom - A.top, H = A.h;
    r = Math.min(r, gap * 0.24);
    const sy = A.bottom - r - 6 - k * Math.max(0, gap - r * 2.6 - 10);
    const p = W.params.pitch + (W.params.devPitch || 0), cp = Math.cos(p), sp = Math.sin(p), q = (H / 2 - sy) / H / 1.45;
    const dy = (z * (q * cp - sp)) / (cp + q * sp), zf = -dy * sp + z * cp;
    const x = (sx * Math.min(A.w * 0.5, 300)) / H * (zf / 1.45);
    W.set("orb", [x, W.params.camH + dy, z, ((r / H) * zf) / 1.45]);
    W.set("orbCol", [...col, glow]);
    return [A.w / 2 + sx * Math.min(A.w * 0.5, 300), sy];
  }
  // put the figure into the free air between the text and the stones, then lift it into world space
  function fitTwoFigure() {
    const u = state.ui;
    const H = window.innerHeight, Wd = window.innerWidth;
    const sTop = u.scr.getBoundingClientRect().top;
    // text on top (title + legend), the figure in the middle, the current step under it
    const cRect = u.center.getBoundingClientRect();
    const top = u.legend.getBoundingClientRect().bottom || cRect.top;
    const foot = u.scr.querySelector(".run-foot");
    const lineH = parseFloat(getComputedStyle(u.line).minHeight) || 80;
    const bottom = (foot ? foot.getBoundingClientRect().top : H * 0.75) - lineH - 10;
    const gap = Math.max(90, bottom - top);
    const rPx = Math.min(gap * 0.42, Wd * 0.32, H * 0.2);
    const sy = top + gap / 2;
    u.line.style.top = `${Math.round(sy + rPx + 18 - cRect.top)}px`;
    const z = 4;
    const p = W.params.pitch;
    const cp = Math.cos(p), sp = Math.sin(p);
    const k = (H / 2 - sy) / H / 1.45;
    const dy = (z * (k * cp - sp)) / (cp + k * sp);
    const zf = -dy * sp + z * cp;
    state.twoGeom = { y: W.params.camH + dy, z, R: ((rPx / H) * zf) / 1.45, aspect: Wd / H };
  }
  window.addEventListener("resize", () => { if (state.screen === "run") placeCenter(); });

  /* two channels, gaze and attention: two lights over the water.
     gaze = cool firefly (uFly), attention = small warm ember (uOrb). */
  const CROSS_ORDER = ["sync", "eye_orbit_attn_center", "eye_center_attn_cw", "eye_center_attn_ccw", "defocus"];
  function twoKind(ph, i) {
    const s = state.spec;
    if (s.engine === "eye" && s.mode === "cross") return (ph && ph.viz_phase) || CROSS_ORDER[Math.min(CROSS_ORDER.length - 1, i)];
    if (s.engine === "attention" && s.mode === "orbit_attn" && ph && /^sector_\d$/.test(ph.viz_phase || "")) return ph.viz_phase;
    return null;
  }
  const TWO_CUES = {
    sync: ["two.e.orbit", "two.a.with"],
    eye_orbit_attn_center: ["two.e.orbit", "two.a.center"],
    eye_center_attn_cw: ["two.e.center", "two.a.cw"],
    eye_center_attn_ccw: ["two.e.center", "two.a.ccw"],
    defocus: ["two.e.soft", "two.a.field"],
    sector_0: ["two.e.still", "two.a.here"],
    sector_1: ["two.e.still", "two.a.cw"],
    sector_2: ["two.e.still", "two.a.ccw"],
    sector_3: ["two.e.still", "two.a.small"],
    sector_4: ["two.e.still", "two.a.snag"],
    sector_5: ["two.e.still", "two.a.home"],
  };
  function renderTwoLegend(ph, i) {
    const u = state.ui;
    const kind = twoKind(ph, i);
    state.twoKind = kind;
    if (!u.legend) return;
    if (!kind) { u.legend.classList.add("hidden"); u.legend.innerHTML = ""; return; }
    const [e, a] = TWO_CUES[kind];
    u.legend.innerHTML = `<div class="tl gaze"><i></i><b>${esc(t("two.gaze"))}</b> ${esc(t(e))}</div>
      <div class="tl attn"><i></i><b>${esc(t("two.attn"))}</b> ${esc(t(a))}</div>`;
    u.legend.classList.remove("hidden");
  }
  // world frame of the figure: a vertical circle floating above the water in front of you
  function twoFrame(kind, e, day) {
    const G = state.twoGeom || { y: 0.9, z: 4, R: 0.36, aspect: 0.56 };
    const { y: cy, z: cz, R } = G;
    // the room-sized circle of «Вращение внимания» is a wide ellipse, as wide as the screen allows
    const big = [Math.min(R * 2, (G.aspect * 0.42 * cz) / 1.45), R * 1.15];
    // clockwise as seen by the viewer, starting at 12 o'clock
    const onCircle = (th, rx, ry, zz = cz, yy = cy) => [Math.sin(th) * rx, yy + Math.cos(th) * ry, zz];
    const lap = 11.5;
    const cw = (e / lap) * Math.PI * 2;
    let g = [0, cy, cz], a = [0, cy, cz], gk = 1, ar = 0.05, ai = 1.15;
    if (kind !== "defocus") W.set("band", [8, 1.2, 0, 0]);
    switch (kind) {
      case "sync": g = onCircle(cw, R, R); a = g.slice(); ai = 0.9; break;
      case "eye_orbit_attn_center": g = onCircle(cw, R, R); break;
      case "eye_center_attn_cw": a = onCircle(cw, R, R); gk = 0.8; break;
      case "eye_center_attn_ccw": a = onCircle(-cw, R, R); gk = 0.8; break;
      case "defocus": {
        const br = 0.5 + 0.5 * Math.sin(e * 0.7);
        // both lights dissolve into a soft wide glow on the water: nothing to hold on to
        gk = 0.3; ar = 0.03; ai = 0.25 + br * 0.2;
        W.set("band", [cz + 5, 7, 0.25 + br * 0.2, 0]);
        break;
      }
      case "sector_0": gk = 0.7; ar = 0.045 + 0.015 * Math.sin(e * 1.2); ai = 0.9; break;
      case "sector_1": a = onCircle((e / 20) * Math.PI * 2, big[0], big[1]); gk = 0.7; break;
      case "sector_2": a = onCircle(-(e / 20) * Math.PI * 2, big[0], big[1]); gk = 0.7; break;
      case "sector_3": a = onCircle((e / 16) * Math.PI * 2, R * 0.4, R * 0.4); gk = 0.7; break;
      case "sector_4": {
        // same big circle, but the attention "snags": three near-stops per lap
        const base = (e / 20) * Math.PI * 2;
        a = onCircle(base + 0.31 * Math.sin(base * 3), big[0], big[1]); gk = 0.7;
        break;
      }
      case "sector_5": {
        const k = clamp(e / 12, 0, 1);
        a = [0, cy - k * R * 1.6, cz - k * 1.2]; gk = 0.7 * (1 - k * 0.6); ai = 1.1 - k * 0.5;
        break;
      }
    }
    // one soft tick each time the moving light passes 12 o'clock
    const moving = kind === "sync" || kind === "eye_orbit_attn_center" || /attn_c/.test(kind) || /^sector_[1-4]$/.test(kind);
    const lapLen = /^sector_[124]$/.test(kind) ? 20 : kind === "sector_3" ? 16 : lap;
    const n = moving ? Math.floor(e / lapLen) : -1;
    if (moving && n !== state.fx.lap) {
      if (state.fx.lap != null) {
        SN.haptic("select");
        if (lsGet("dsm_snd", "1") === "1" && AC && AC.playCue) AC.playCue(kind.startsWith("eye_orbit") || kind === "sync" ? 523 : 392, 0.2, 0.02);
      }
      state.fx.lap = n;
    }
    const ring = /^(sync|eye_)/.test(kind) ? [R, R] : /^sector_[124]$/.test(kind) ? big : kind === "sector_3" ? [R * 0.4, R * 0.4] : null;
    drawTwoRing(ring, cy, cz);
    W.set("fly", [g[0], g[1], g[2], gk * (1 + day * 0.8)]);
    W.params.flyCol = day > 0.5 ? [0.72, 0.88, 1.0] : [0.62, 0.86, 1.0];
    W.set("orb", [a[0], a[1], a[2], ar]);
    W.set("orbCol", [1, 0.74, 0.36, ai * (1 + day * 1.2)]);
  }

  // a faint trace of the path, projected from the same world circle the lights move on
  function drawTwoRing(ring, cy, cz) {
    const svg = state.ui && state.ui.ring;
    if (!svg) return;
    if (!ring) { svg.classList.remove("on"); return; }
    const sTop = state.ui.scr.getBoundingClientRect().top;
    let d = "";
    for (let i = 0; i <= 48; i++) {
      const th = (i / 48) * Math.PI * 2;
      const q = W.waterToScreen(Math.sin(th) * ring[0], cy + Math.cos(th) * ring[1], cz);
      if (!q) return;
      d += `${i ? "L" : "M"}${q[0].toFixed(1)} ${(q[1] - sTop).toFixed(1)}`;
    }
    svg.firstChild.setAttribute("d", d + "Z");
    svg.classList.add("on");
  }

  function beginPhase() {
    const u = state.ui;
    state.phaseStarted = true;
    state.paused = false;
    u.ready.classList.add("hidden");
    u.center.style.opacity = "1";
    placeCenter();
    setMainLabel(t("run.pause"));
    SN.haptic("medium");
    if (AC && AC.acquireWakeLock) try { AC.acquireWakeLock(); } catch (_) {}
    flora.lilyKT = 0;
  }
  function setPaused(p) {
    state.paused = p;
    setMainLabel(p ? t("run.resume") : t("run.pause"));
    if (p && AC && AC.stopBreathGlide) AC.stopBreathGlide();
    SN.haptic("light");
  }
  function nextPhase(skipped) {
    if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
    if (!skipped) {
      if (AC && AC.playPhaseDoneChime && lsGet("dsm_snd", "1") === "1") AC.playPhaseDoneChime();
      SN.haptic("success");
    }
    if (state.phaseIdx + 1 >= state.phases.length) return finishPracticeOrStep(skipped);
    preparePhase(state.phaseIdx + 1, false);
  }
  // "started" is ten seconds lived in it: a link or a touch may open a practice that is never begun
  function noteLived() {
    if (state.beganRun || !state.practice || !state.practice.id) return;
    if ((state.stepElapsed || 0) - (state.runFrom || 0) < 10) return;
    state.beganRun = true;
    newStep("new_start", { practice_id: state.practice.id });
  }
  // the practice itself has ended, before any measuring: lived through to the end, or left on the way.
  // Without a scene, stones can carry a person through the phases early: most of the time must have been lived
  function noteRunEnd(full) {
    const p = state.practice;
    if (state.screen !== "run" || !p || !p.id) return;
    const sec = Math.max(0, Math.round((state.stepElapsed || 0) - (state.runFrom || 0)));
    const plan = state.riteRun ? 0 : state.phases.reduce((a, ph) => a + (ph.duration_sec || 0), 0);
    const done = full || (plan > 0 && sec >= plan * 0.6);
    const pr = state.runMode === "program" && state.program;
    track(done ? "practice_done" : "practice_left", { practice_id: p.id, sec, program_id: pr ? pr.id : "" });
    if (done) { newStep("new_start", { practice_id: p.id }); newStep("new_finish", { practice_id: p.id }); }
  }
  async function finishPracticeOrStep(skipped) {
    if (state.finishing) return;
    state.finishing = true;
    noteRunEnd(!skipped);
    state.phaseStarted = false;
    if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
    if (state.runMode === "program" && state.pick && state.pick.running && state.pick.step === state.programStep) {
      state.pick.running = false;
      state.pick.idx += 1;
      if (state.pick.idx < PICK_ORDER.length) {
        await go("pick", {}, { clearHistory: true, force: true });
        state.finishing = false;
        return;
      }
    }
    if (state.runMode === "program") {
      if (state.pick && state.pick.step === state.programStep) state.pick = null;
      // the path leads on at once; the step is written down behind the scenes (Telegram storage is slow)
      const step = { run_id: state.programRunId, step_idx: state.programStep, duration_sec: Math.max(10, Math.round(state.stepElapsed || 60)), skipped: Boolean(skipped) };
      persist(() => state.client.advanceProgramStep(step)).catch(() => {});
      track("program_step_done", { program_id: state.program.id, step_idx: state.programStep });
      await go(state.programStep + 1 >= state.program.steps.length ? "finish" : "between", {}, { clearHistory: true, force: true });
      return;
    }
    if (skipped && barelyBegun()) return leaveQuietly();
    // the first minute ends with a result, not with questions: the water is measured from the second practice on
    if (state.firstRun) { calmAfterRun(); state.friction = "none"; return saveResult(state.noiseBefore); }
    await go("finish", {}, { clearHistory: true, force: true });
  }
  // closed before it really began: nothing to measure and nothing to write down, simply back to the shore
  function barelyBegun() { return state.runMode === "single" && (state.firstRun || (state.stepElapsed || 0) < 20); }
  function calmAfterRun() {
    if (AC && AC.releaseWakeLock) try { AC.releaseWakeLock(); } catch (_) {}
    AMB.duck(0);
    if (document.documentElement.dataset.blackout === "true") setEyes(false);
  }
  function leaveQuietly() {
    calmAfterRun();
    return go("home", {}, { clearHistory: true, replace: true, force: true, dir: -1 });
  }
  function endRun() {
    if (state.finishing) return;
    state.finishing = true;
    noteRunEnd(false);
    if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
    state.phaseStarted = false;
    if (barelyBegun()) { leaveQuietly(); return; }
    if (state.runMode === "program" && state.programStep < state.program.steps.length - 1) state.completed = false;
    go("finish", {}, { clearHistory: true, force: true });
  }
  function setEyes(on) {
    document.documentElement.dataset.blackout = on ? "true" : "false";
    $("eyes-veil-text").textContent = on ? t("run.eyesHint") : "";
    W.set("dim", on ? 0.85 : 0);
    W.veiled = Boolean(on);   // behind the closed-eyes veil the water is drawn rarely: the phone rests too
    if (on) {
      lsSet("dsm_snd", "1");
      if (AC && AC.setEnabled) AC.setEnabled(true);
      // a living story has its own beginning: the common phase must not start behind it
      if (!state.rite && !state.phaseStarted && state.screen === "run") beginPhase();
    }
    SN.haptic("medium");
    syncChrome();
  }
  $("eyes-veil").addEventListener("click", () => { if (document.documentElement.dataset.riteTap === "1") return; setEyes(false); });

  // the practice "frame": drive time + nature per engine
  function easeSine(u) { return 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1)); }
  function hexRgb(h) { const n = parseInt(String(h || "#9fd4ff").slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  function breathKind(c, prev, spec) {
    if (spec.shape === "hum" && c.target < prev) return "hum";
    if (c.target > prev + 0.05) return "in";
    if (c.target < prev - 0.05) return "out";
    return c.target > 0.6 ? "hold" : "rest";
  }
  W.onFrame((dt, time) => {
    if (state.screen !== "run" || !state.phaseStarted || state.paused) return;
    const ph = state.phases[state.phaseIdx];
    if (!ph) return;
    state.phaseElapsed += dt;
    state.totalElapsed += dt;
    state.stepElapsed = (state.stepElapsed || 0) + dt;
    noteLived();
    const u = state.ui;
    const left = ph.duration_sec - state.phaseElapsed, prog = clamp(state.phaseElapsed / ph.duration_sec, 0, 1);
    const cur = u.path.children[state.phaseIdx];
    if (cur) cur.style.setProperty("--p", prog.toFixed(3));
    // the words: one breath of text at a time; once read, they thin out and leave the place to the practice
    const lines = state.lines || [];
    if (lines.length) {
      let si = 0;
      while (si < lines.length - 1 && prog >= lines[si + 1].at) si++;
      if (si !== state.fx.stepIdx) {
        const first = state.fx.stepIdx < 0;
        state.fx.stepIdx = si;
        state.fx.saidAt = state.phaseElapsed;
        u.line.classList.remove("far");
        u.line.classList.add("fade");
        setTimeout(() => { if (state.fx.stepIdx === si) { u.line.textContent = lines[si].text; u.line.classList.remove("fade"); } }, first ? 60 : 700);
      } else if (state.phaseElapsed - state.fx.saidAt > 8 + lines[si].text.length * 0.09) u.line.classList.add("far");
    }
    natureFrame(dt, time, ph);
    if (left <= 0) nextPhase(false);
  });

  function natureFrame(dt, time, ph) {
    const s = state.spec;
    const e = state.phaseElapsed;
    const u = state.ui;
    const day = W.daylight();
    const col = hexRgb(s.color);
    const warm = [1, 0.86, 0.66];
    const lightCol = [0, 1, 2].map((i) => col[i] * 0.45 + warm[i] * 0.55);
    if (s.engine === "breath" && s.cycles && s.cycles.length) {
      const total = s.cycles.reduce((a, c) => a + c.sec, 0);
      let pos = e % total, i = 0;
      while (i < s.cycles.length - 1 && pos > s.cycles[i].sec) { pos -= s.cycles[i].sec; i++; }
      const c = s.cycles[i];
      const prev = s.cycles[(i - 1 + s.cycles.length) % s.cycles.length].target;
      const b = prev + (c.target - prev) * easeSine(pos / c.sec);
      if (state.breath.idx !== i) {
        state.breath.idx = i;
        const kind = breathKind(c, prev, s);
        u.word.textContent = I.lang === "ru" ? c.label : t(kind === "hum" ? "br.hum" : `br.${kind}`);
        SN.breathPulse(kind === "hum" ? "out" : kind, c.sec);
        if (lsGet("dsm_snd", "1") === "1" && AC && AC.playBreathGlide) {
          if (kind === "in") AC.playBreathGlide(200, 300, c.sec, 0.03);
          else if (kind === "out" || kind === "hum") AC.playBreathGlide(300, 190, c.sec, 0.03);
          else if (AC.stopBreathGlide) AC.stopBreathGlide();
        }
        if ((kind === "out" || kind === "hum") && state.air) { const wp = W.screenToWater((state.fx.orbAt || [state.air.w / 2])[0], state.air.bottom); if (wp) W.ripple(wp[0], wp[1], 1.1); }
      }
      let x = 0;
      if (s.shape === "nostrils") x = c.side === "left" ? -0.42 : c.side === "right" ? 0.42 : 0;
      state.fx.orbX = x;
      const lit = airOrb(x, b, 16 + b * 26, lightCol, 0.42 + b * 0.38 + (1 - day) * 0.12);
      state.fx.orbAt = lit;
      W.set("chop", chopFor(1.2 + (1 - b) * 0.8));
      if (s.shape === "hum" && c.target < prev && Math.floor(e * 2.5) !== state.fx.hum) {
        state.fx.hum = Math.floor(e * 2.5);
        if (state.air) { const wp = W.screenToWater(lit[0] + (Math.random() - 0.5) * 40, state.air.bottom); if (wp) W.ripple(wp[0], wp[1], 0.5); }
      }
      return;
    }
    u.word.textContent = "";
    const pace = s.defaultPaceSec || 1.4;
    if (state.twoKind) { twoFrame(state.twoKind, e, day); return; }
    if (state.fig) { state.fig.frame(e, state.phaseIdx, ph, dt); return; }
    if (s.engine === "eye") {
      let fx = 0, fy = 1.05, fz = 6, k = 1;
      if (s.mode === "smooth") { fx = Math.sin(e * 0.55) * 1.5; fy = 1.05 + Math.sin(e * 0.37) * 0.32; }
      else if (s.mode === "saccade") {
        const pts = [[-1.4, 1.2], [1.4, 1.2], [-1.4, 0.75], [1.4, 0.75], [0, 1.35], [0, 0.7]];
        const n = Math.floor(e / pace);
        const pt = pts[n % pts.length];
        fx = pt[0]; fy = pt[1];
        if (n !== state.fx.sacc) { state.fx.sacc = n; SN.haptic("select"); }
      } else if (s.mode === "depth") { fz = 4 + (0.5 + 0.5 * Math.sin(e * 0.5)) * 14; fy = 0.9 + fz * 0.02; }
      else if (s.mode === "cross") {
        const seg = Math.floor(e / 2.5) % 4, uu = easeSine((e % 2.5) / 2.5);
        const path = [[0, 0, 1.5, 0], [1.5, 0, -1.5, 0], [-1.5, 0, 0, 0], [0, 0.45, 0, -0.35]][seg];
        fx = path[0] + (path[2] - path[0]) * uu; fy = 1.05 + path[1] + ((path[3] || 0) - path[1]) * uu;
      } else if (s.mode === "flame") {
        W.set("flame", [0, 0.6, 4.4, 1.0]);
        W.set("fly", [0, 1, 6, 0]);
        return;
      } else if (s.mode === "sun") {
        W.set("orb", [0, 0.35 + Math.min(1, e / 60) * 0.5, 18, 0.7]);
        W.set("orbCol", [1, 0.72, 0.45, 0.9]);
        return;
      } else if (s.mode === "panorama") {
        k = 0.25 + 0.15 * Math.sin(e * 0.4);
        W.set("band", [12, 6, 0.5, 0]);
        W.set("pitch", 0.08);
      }
      W.set("fly", [fx, fy, fz, k]);
      W.params.flyCol = day > 0.5 ? [1, 0.95, 0.8] : [0.75, 0.95, 1];
      return;
    }
    if (s.engine === "deep") {
      if (s.mode === "silence") { W.set("chop", 0.02); }
      else if (s.mode === "space") { W.set("camH", 3.2); W.set("pitch", -0.02); W.set("chop", 0.15); }
      else if (s.mode === "light") { airOrb(0, 0.55, 26 + Math.min(1, e / 90) * 34, [1, 0.94, 0.84], 0.5 + Math.min(1, e / 90) * 0.5); W.set("chop", 0.1); }
      else if (s.mode === "sky") { W.set("pitch", -0.22); W.set("chop", 0.2); }
      return;
    }
    if (s.engine === "sound") {
      const period = s.mode === "hold" ? 4 : s.mode === "three_rings" ? 2.2 : 2.6;
      const n = Math.floor(e / period);
      if (n !== state.fx.snd) {
        state.fx.snd = n;
        let x = 0, z = 7;
        if (s.mode === "radar") { const a = n * 0.9; x = Math.sin(a) * 2.6; z = 7 + Math.cos(a) * 2.4; }
        else if (s.mode === "field") { x = (Math.random() - 0.5) * 6; z = 4 + Math.random() * 9; }
        else if (s.mode === "three_rings") { z = [4, 8, 14][n % 3]; x = (Math.random() - 0.5) * 2; }
        W.ripple(x, z, 1.2);
        if (lsGet("dsm_snd", "1") === "1" && AC && AC.playCue) AC.playCue(260 + (14 - z) * 22, 0.18, 0.022);
      }
      W.set("chop", 0.12);
      return;
    }
    if (s.engine === "attention" && s.mode === "orbit_attn") {
      const a = e * ((Math.PI * 2) / 16);
      W.set("fly", [Math.sin(a) * 1.8, 1.0, 7 + Math.cos(a) * 2.5, 1]);
      return;
    }
    if (s.engine === "body") {
      if (s.mode === "scan") { const cyc = 24; const z = 22 - ((e % cyc) / cyc) * 20; W.set("band", [z, 1.6, 1, 0]); W.set("chop", 0.35); }
      else if (s.mode === "cold") { W.set("tint", [0.72, 0.9, 1.15, 0.45]); W.set("mist", 0.7); W.set("chop", 0.5); }
      else if (s.mode === "shake") { W.set("chop", 1.4 + Math.abs(Math.sin(e * 3.2)) * 1.2); }
      else if (s.mode === "feet") { W.set("camH", 0.75); W.set("chop", 0.35); }
      else if (s.mode === "slow") { W.set("chop", 0.25); airOrb(Math.sin(e * 0.13) * 0.45, 0.5 + Math.sin(e * 0.4) * 0.3, 15, lightCol, 0.7); }
      else if (s.mode === "tense_release") {
        const cyc = 12, k = e % cyc;
        W.set("chop", k < 7 ? 0.3 + (k / 7) * 2.2 : 0.15);
        if (Math.floor(e / cyc) !== state.fx.tr && k >= 7) { state.fx.tr = Math.floor(e / cyc); W.ripple(0, 6, 2); SN.haptic("heavy"); }
      } else if (s.mode === "balance") { W.set("tilt", Math.sin(e * 0.5) * 0.06 * Math.max(0, 1 - e / 120)); W.set("chop", 0.2); }
      return;
    }
    W.set("chop", 0.3);
  }

  // stepping stones across the water: a program is a path you walk, stone by stone.
  // `from` (optional) = the stone you were on: the camera walks from it to `cur` (one step across the water)
  function pathStones(scr, pr, cur, { z0 = 5.5, dz = 2.7, from = null, walk = 1.7, onStep = null, maxAhead = 99 } = {}) {
    const box = document.createElement("div");
    box.className = "path-water";
    scr.appendChild(box);
    const items = pr.steps.map((st, k) => {
      const el = document.createElement("div");
      el.className = `ps ${k < cur ? "done" : k === cur ? "cur" : ""}`;
      const url = ST.renderStone({ seed: 950 + k * 7, w: 120, h: 64, mineral: k < cur ? "jade" : k === cur ? "river" : "slate", wet: 0.6, flat: 0.75, dpr: 1, light: [sunSide() * 0.45, -0.6, 0.66] });
      el.innerHTML = `<i style="background-image:url(${url})"></i><span>${k < cur ? "✓" : k + 1}</span>`;
      box.appendChild(el);
      return { el };
    });
    const at = (k, c) => {
      const rel = k - c;
      // behind you one stone stays in view, ahead only the next few (the far ones would sit in the words)
      return { x: Math.sin(rel * 0.95) * 0.85 + rel * 0.08, z: rel < 0 ? Math.max(3.2, z0 + rel * dz * 0.45) : z0 + rel * dz, vis: clamp(1 + (rel + 1) * 1.5, 0, 1) * clamp(maxAhead + 1 - rel, 0, 1) };
    };
    const t0 = performance.now();
    let stepped = from == null;
    const fr = () => {
      if (!box.isConnected) { W.offFrame(fr); return; }
      const H = window.innerHeight;
      const now = performance.now();
      // the walk: ease from the old stone to the new one, the new one answers with a soft knock
      const u = from == null ? 1 : clamp((now - t0) / 1000 / walk, 0, 1);
      const e = u * u * (3 - 2 * u);
      const c = from == null ? cur : from + (cur - from) * e;
      if (!stepped && u >= 1) { stepped = true; if (onStep) onStep(items[cur] && items[cur].el); }
      items.forEach((it, k) => {
        const g = at(k, c);
        const bob = Math.sin(now / 1000 * 0.9 + k) * 0.012;
        const sp = W.waterToScreen(g.x, bob, g.z);
        if (!sp || g.vis <= 0) { it.el.style.opacity = "0"; return; }
        it.el.style.opacity = g.vis.toFixed(2);
        const px = (0.72 / g.z) * 1.45 * H;
        const sc = px / 120;
        it.el.style.transform = `translate(${sp[0] - 60}px, ${sp[1] - 46}px) scale(${sc.toFixed(3)})`;
        it.el.style.zIndex = String(100 - k);
      });
    };
    W.onFrame(fr);
    fr();
    return box;
  }

  // ---- PICK: one live practice from each category, chosen on the water (a program step of its own)
  const PICK_ORDER = ["дыхание", "зрение", "слух", "тело", "внимание", "нейрогимнастика"];
  function isPickStep(step) {
    return Boolean(step && step.kind !== "practice" && /по одной практике|one practice/i.test(step.title || ""));
  }
  function stepSecNow() {
    if (state.runMode !== "program" || !state.program) return null;
    const st = state.program.steps[state.programStep];
    if (!st) return null;
    // each chosen practice gets its share of the step (30 min / 6 = 5 min)
    if (state.pick && state.pick.running) return Math.max(120, Math.round(st.duration_sec / PICK_ORDER.length));
    return st.duration_sec;
  }
  SCREENS.pick = (scr) => {
    flora.setMode("soft");
    const pr = state.program;
    const pk = state.pick;
    if (!pr || !pk) return go("home", {}, { replace: true, force: true, clearHistory: true });
    const cat = PICK_ORDER[pk.idx];
    const step = pr.steps[pk.step];
    const per = Math.max(2, Math.round(step.duration_sec / PICK_ORDER.length / 60));
    const live = state.catalog.practices.filter((p) => p.category === cat && p.layer !== "deep" && window.DSMRites && window.DSMRites.has(p.id));
    scr.classList.add("pick");
    scr.insertAdjacentHTML("beforeend", `
      <div class="layer bt-air pk-air">
        <div class="kicker">${esc(prTitle(pr))} · ${esc(t("prog.step", { n: pk.step + 1, m: pr.steps.length }))}</div>
        <div class="bt-onward">${esc(t("pick.of", { c: t(`cat.${CAT[cat].key}`), n: pk.idx + 1, m: PICK_ORDER.length }))}</div>
        <h1 class="h-air">${esc(t("pick.title"))}</h1>
        <p class="p-air bt-lead">${esc(per)} ${esc(t("min"))} · ${esc(t("pick.touch"))}</p>
      </div>
      <div class="ti-words pk-words"></div>
      <div class="run-foot layer bt-foot"><button type="button" class="bt-stop meta-air pk-skip">${esc(t("pick.skip"))}</button><button type="button" class="bt-stop meta-air pk-stop">${esc(t("prog.stop"))}</button></div>`);
    waterTap(scr);
    const box = scr.querySelector(".pk-words");
    const air = scr.querySelector(".pk-air"), foot = scr.querySelector(".bt-foot");
    let gone = false;
    const items = live.map((p, k) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "ti-w pk-w";
      el.textContent = pTitle(p);
      box.appendChild(el);
      // titles drift on the near water in two loose rows, the last practice of the kind you chose sits closer
      // one title per row in the open water between the words and the foot, far ones smaller, each a little to the side
      const it = { el, p, k, u: live.length > 1 ? k / (live.length - 1) : 0.5, born: performance.now() + k * 260 };
      el.addEventListener("click", () => choose(it));
      return it;
    });
    const fr = () => {
      if (!box.isConnected) { W.offFrame(fr); return; }
      const now = performance.now();
      const top = Math.max(W.horizonY() + 24, air.getBoundingClientRect().bottom + 34);
      const bot = foot.getBoundingClientRect().top - 12;
      items.forEach((it) => {
        if (it.picked) return;
        const life = (now - it.born) / 1000;
        const y = top + (bot - top) * (0.08 + it.u * 0.88) + Math.sin(now / 900 + it.k) * 2;
        const x = innerWidth / 2 + (it.k % 2 ? 1 : -1) * Math.min(56, innerWidth * 0.08) + Math.sin(now / 4000 + it.k) * 6;
        const sc = 0.82 + it.u * 0.22;
        it.el.style.opacity = clamp(life / 1.2, 0, 1).toFixed(2);
        it.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%) scale(${sc.toFixed(3)})`;
      });
    };
    W.onFrame(fr);
    fr();
    function choose(it) {
      if (gone || scr.classList.contains("leaving")) return;
      gone = true;
      it.picked = true;
      const r = it.el.getBoundingClientRect();
      const wp = W.screenToWater(r.left + r.width / 2, r.bottom);
      if (wp) W.ripple(wp[0], wp[1], 1.2);
      if (TT) TT.tap("water", { size: 0.7 }); else SN.haptic("light");
      it.el.classList.add("chosen");
      items.forEach((o) => { if (o !== it) o.el.animate([{ opacity: o.el.style.opacity }, { opacity: 0, filter: "blur(4px)" }], { duration: 700, fill: "forwards" }); });
      pk.chosen.push(it.p.id);
      track("pick_practice", { program_id: pr.id, category: CAT[cat].key, practice_id: it.p.id });
      setTimeout(() => {
        state.practice = it.p;
        pk.running = true;
        state.finishing = false;
        go("run", {}, { clearHistory: true }); // stepElapsed keeps counting the whole step across the chosen practices
      }, 650);
    }
    scr.querySelector(".pk-skip").addEventListener("click", () => {
      if (gone) return;
      gone = true;
      pk.running = true; // the category is passed over: as if its practice had ended
      state.finishing = false;
      finishPracticeOrStep(true);
    });
    scr.querySelector(".pk-stop").addEventListener("click", () => { gone = true; go("home", {}, { clearHistory: true, replace: true, dir: -1 }); });
  };

  // ---- BETWEEN program steps: no "step complete" card. You step onto the next stone of the path,
  // the next practice's name rises from the water, and the path leads on by itself after a few breaths.
  SCREENS.between = (scr) => {
    flora.setMode("soft");
    const pr = state.program;
    const i = state.programStep + 1;
    const step = pr.steps[i];
    const p = step.kind === "practice" && step.practice_id ? findPractice(step.practice_id) : null;
    const mins = Math.max(1, Math.round(step.duration_sec / 60));
    const lead = p ? (String(pSummary(p) || "").match(/^[\s\S]*?[.!?…](?=\s|$)/) || [String(pSummary(p) || "")])[0] : "";
    scr.classList.add("between");
    scr.insertAdjacentHTML("beforeend", `
      <div class="layer bt-air">
        <div class="kicker">${esc(prTitle(pr))} · ${esc(t("prog.step", { n: i + 1, m: pr.steps.length }))}</div>
        <div class="bt-onward">${esc(t("prog.onward"))}</div>
        <h1 class="h-air">${esc(stepTitle(pr, step, i))}</h1>
        <p class="p-air bt-lead">${esc(mins)} ${esc(t("min"))}${lead && lead.length < 96 ? ` · ${esc(lead)}` : ""}</p>
        <div class="bt-walk meta-air"></div>
      </div>
      <div class="run-foot layer bt-foot"><button type="button" class="bt-stop meta-air">${esc(t("prog.stop"))}</button></div>`);
    let gone = false;
    const onward = () => {
      if (gone || !scr.isConnected || scr.classList.contains("leaving")) return;
      gone = true;
      state.stepElapsed = 0;
      launchProgramStep(i);
    };
    pathStones(scr, pr, i, {
      z0: 4.4, dz: 1.9, from: i - 1, walk: 1.8, maxAhead: 2,
      onStep: () => {
        // the foot lands on the next stone: a soft knock you can feel
        if (TT) TT.tap("stone", { mass: 0.45, wet: 0.5 }); else SN.haptic("light");
        const wp = W.screenToWater(window.innerWidth / 2, window.innerHeight * 0.78);
        if (wp) W.ripple(wp[0], wp[1], 0.9);
      },
    });
    // a touch on the water or on the path = go now
    waterTap(scr, () => setTimeout(onward, 260));
    const walkEl = scr.querySelector(".bt-walk");
    setTimeout(() => { if (walkEl.isConnected) { walkEl.textContent = t("prog.walk"); WIND.settleIn(walkEl); } }, 2200);
    // three slow breaths, then the path leads on by itself
    const auto = setTimeout(onward, 11000);
    scr.querySelector(".bt-stop").addEventListener("click", () => { clearTimeout(auto); gone = true; go("home", {}, { clearHistory: true, replace: true, dir: -1 }); });
  };

  // ---- FINISH (measure again)
  SCREENS.finish = (scr) => {
    flora.setMode("soft");
    W.resetPractice();
    calmAfterRun();
    waterTap(scr);
    const title = state.runMode === "program" ? prTitle(state.program) : (state.practice.custom ? state.practice.title : pTitle(state.practice));
    scr.insertAdjacentHTML("beforeend", `
      <div class="layer" style="margin-top:8vh">
        <div class="kicker">${esc(title)}</div>
        <h1 class="h-air">${esc(t("fin.title"))}</h1>
      </div>
      <div class="arrive-body layer"></div>`);
    const body = scr.querySelector(".arrive-body");
    let na = clamp(state.noiseBefore, 0, 10);   // where it was: a better number is the person's to give, not ours
    waterScale(body, na, (v) => { na = v; });
    // one question at first; what got in the way is asked once a person has a few practices behind them
    const askWhy = Boolean(state.atlas && state.atlas.personal.total >= 3);
    body.insertAdjacentHTML("beforeend", `${askWhy ? `<div class="p-air" style="text-align:center;margin:6px auto 0">${esc(t("fin.friction"))}</div><div class="chips"></div>` : ""}<div class="go-row"></div>`);
    const chips = body.querySelector(".chips");
    state.friction = "none";
    const chipEls = {};
    (askWhy ? ["none", "tired", "rushed", "distracted", "stopped_early"] : []).forEach((k, i) => {
      const el = stoneEl({ seed: 800 + i, w: 92, h: 56, mineral: k === "none" ? "jade" : "river", label: t(`fr.${k}`), cls: `small ${k === "none" ? "on" : ""}`, ring: false, reflect: false });
      chipEls[k] = el;
      chips.appendChild(el);
      liveStone(el, () => { state.friction = k; Object.entries(chipEls).forEach(([kk, e]) => e.classList.toggle("on", kk === k)); }, { delay: 0.05 * i, bob: 0.3 });
    });
    const save = stoneEl({ seed: 820, w: 172, h: 104, mineral: "jade", label: t("fin.save"), cls: "big", fs: 18 });
    body.querySelector(".go-row").appendChild(save);
    liveStone(save, () => saveResult(na), { delay: 0.4 });
  };

  // writes to storage run one after another, never in front of the person: a step or a result is
  // shown at once and written behind it (Telegram CloudStorage can take seconds per call)
  let persistQ = Promise.resolve();
  function persist(job) {
    const p = persistQ.then(job);
    persistQ = p.catch(() => {});
    return p;
  }
  async function saveResult(after) {
    if (state.saving) return; // one result per session: the stone may be touched many times
    state.saving = true;
    state.noiseAfter = after;
    lsSet("dsm_last_noise", String(after));
    state.lastDelta = state.noiseBefore - after;
    state.lastResult = null;
    const token = (state.resultToken = {});
    if (state.completed) lsSet("dsm_first_done", "1");
    const nb = state.noiseBefore;
    let job = null, ev = null;
    if (state.runMode === "program" && state.program) {
      const payload = { run_id: state.programRunId, noise_after: after, friction_tag: state.friction, completed: state.completed };
      job = () => state.client.finishProgram(payload);
      ev = ["program_finish", { program_id: state.program.id, noise_before: nb, noise_after: after }];
    } else if (state.practice && state.practice.id) {
      const payload = {
        practice_id: state.practice.id, noise_before: nb, noise_after: after,
        duration_sec: Math.max(10, Math.round(state.totalElapsed)), focus_returns: state.focusReturns,
        friction_tag: state.friction, trigger_source: "living_world", completed: state.completed, idempotency_key: state.sessionKey,
      };
      job = () => state.client.completeSession(payload);
      ev = ["practice_finish", { practice_id: state.practice.id, noise_before: nb, noise_after: after, focus_returns: state.focusReturns, asked: state.firstRun ? 0 : 1 }];
    }
    if (job) {
      track(ev[0], { ...ev[1], completed: state.completed ? 1 : 0, delta_noise: state.lastDelta });   // at once: the person may leave before the storage answers
      persist(job).then((data) => {
        if (state.resultToken !== token || !data) return;
        state.lastResult = data;
        if (typeof data.delta_noise === "number") state.lastDelta = data.delta_noise;
        // the result screen is still open: the reflection and the next date rise into it
        const scr = stage.querySelector('.screen[data-name="done"]:not(.leaving)');
        if (scr && state.screen === "done") doneExtra(scr, data, true);
      }).catch((err) => console.warn(err)).then(() => refreshUserState()).catch(() => {});
    }
    if (RM && state.completed) RM.here(true);
    state.moment = buildMoment(nb, after);
    await go("done", {}, { clearHistory: true, force: true });
  }

  /* ---- MOMENT: a picture of this moment (place, weather, hour, the element, the session's trace)
   * that can be shared; a guest who follows the link lands in the same moment (js/moment.js) */
  const MO = window.DSMMoment;
  // the Telegram Mini App's direct link: a moment shared from Telegram opens straight in it (startapp=m_<code>)
  const TG_APP_LINK = "https://t.me/keepandcalm_bot/begin";
  function buildMoment(nb, na) {
    const prog = state.runMode === "program" && state.program;
    const it = prog ? state.program : state.practice;
    if (!it) return null;
    const list = state.catalog ? (prog ? state.catalog.programs : state.catalog.practices) : [];
    const idx = it.custom ? -1 : list.indexOf(it);
    let cat = it.category;
    if (prog) { const st = (it.steps || []).find((x) => x.practice_id); const p0 = st && findPractice(st.practice_id); cat = p0 && p0.category; }
    return {
      kind: prog ? "program" : "practice", idx, id: idx >= 0 ? it.id : null, title: prog ? prTitle(it) : (it.custom ? it.title : pTitle(it)),
      category: cat, place: state.place || "shore", wx: (state.wx && state.wx.kind) || "partly",
      hour: new Date().getHours(), nb: clamp(Math.round(nb), 0, 10), na: clamp(Math.round(after_(na)), 0, 10),
      min: Math.max(1, Math.round((state.totalElapsed || 60) / 60)), seed: Math.floor(Math.random() * 46656),
    };
  }
  function after_(v) { return Number.isFinite(Number(v)) ? Number(v) : 5; }
  function momentTitle(m) {
    if (m.title) return m.title;
    const it = m.id ? (m.kind === "program" ? findProgram(m.id) : findPractice(m.id)) : null;
    if (!it) return t("mo.quiet");
    if (!m.category && m.kind === "practice") m.category = it.category;
    return m.kind === "program" ? prTitle(it) : pTitle(it);
  }
  function momentWords(m) {
    const d = m.nb - m.na;
    return {
      kicker: [t(`place.${m.place}`), t(`mo.tod.${MO.todOf(m.hour)}`), t(`wx.${m.wx}`)].join(" · "),
      title: momentTitle(m),
      delta: `${m.nb} → ${m.na}`,
      sub: `${d > 0 ? t("done.calmer", { n: d }) : d === 0 ? t("done.same") : t("mo.quiet")} · ${t("mo.min", { n: m.min })}`,
      foot: `${t("brand")} · ${new Date().toLocaleDateString(I.lang, { day: "numeric", month: "long" })}`,
    };
  }
  function momentLink(code, m) {
    // shared from Telegram: the link opens the Mini App right there; from a browser: the web app
    if (TG_APP_LINK && isInsideTelegram()) return `${TG_APP_LINK}?startapp=m_${code}`;
    // the page of that practice in the sharer's language: its preview says what this is (tools/build-links.js)
    const page = m.id && m.kind === "practice" ? `${I.lang}/${m.id}/` : `${I.lang}/`;
    return `${new URL(page, location.href.split(/[?#]/)[0]).href}?m=${code}`;
  }
  // a guest's sky takes the sharer's hour, weather and place for as long as the moment is open
  let guestSky = null;
  function enterGuestSky(m) {
    if (!guestSky) guestSky = { place: state.place };
    const wx = PL.toScene(m.wx, { windKmh: m.wx === "storm" ? 40 : 10 });
    W.set("rain", wx.rain); W.set("snow", wx.snow); W.set("mist", wx.mist); W.set("wind", wx.wind);
    W.params.cloud = wx.cloud; W.params.storm = m.wx === "storm" ? 1 : 0;
    W.params.sunOverride = MO.sunFor(m.hour);
    AMB.setWeather({ wind: wx.wind, rain: wx.rain, snow: wx.snow, day: W.daylight() });
    if (m.place !== state.place) dissolveTo(m.place);
    syncChrome();
  }
  function leaveGuestSky() {
    if (!guestSky) return;
    const back = guestSky;
    guestSky = null;
    W.params.sunOverride = null;
    applyWeather();
    resolvePlace().then((k) => { if (k !== state.place) dissolveTo(k || back.place); });
    syncChrome();
  }
  SCREENS.moment = (scr, params) => {
    const m = params.m;
    const guest = Boolean(params.guest);
    if (!m) { setTimeout(() => go("home", {}, { clearHistory: true, replace: true }), 0); return; }
    flora.setMode("full");
    if (guest) enterGuestSky(m);
    const words = momentWords(m);
    waterTap(scr);
    // the trace is drawn as light on the water, behind the words, with no frame around anything
    const cv = document.createElement("canvas");
    cv.className = "moment-trace";
    scr.appendChild(cv);
    scr.insertAdjacentHTML("beforeend", `
      <div class="layer moment-words">
        <div class="kicker">${esc(guest ? t("mo.guest") : words.kicker)}</div>
        <h1 class="h-air">${esc(words.title)}</h1>
        ${guest ? `<div class="kicker mo-k2">${esc(words.kicker)}</div>` : ""}
        <div class="delta-big mo-delta">${esc(words.delta)}</div>
        <div class="delta-sub">${esc(words.sub)}</div>
      </div>
      ${guest ? `<p class="layer p-air mo-invite">${esc(t("mo.invite"))}</p>` : ""}
      <div class="run-foot layer"><div class="row r1"></div></div>`);
    const TRACE_Y = 0.64;
    const el = MO.element(m.category, m.seed);
    const pts = MO.tracePoints(m, el);
    const col = MO.lightOf(m.hour);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let u = reducedMotion ? 1 : 0, rippled = false;
    const t0 = performance.now();
    const draw = () => {
      if (!cv.isConnected) { W.offFrame(tick); return; }
      const w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      const ctx = cv.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const rx = Math.min(w * 0.4, 330), ry = Math.min(h * 0.085, rx * 0.34);
      // the hand that holds the phone turns the trace a little: a guest's own moment is never the sharer's twin
      const rot = ((m.seed % 360) / 360 - 0.5) * 0.3 + (W.params.devTilt || 0) * 0.5 + Math.sin((performance.now() - t0) / 9000) * 0.04;
      MO.drawTrace(ctx, pts, { cx: w / 2, cy: h * TRACE_Y, rx, ry, upto: u, color: col, scale: 1, rot });
      return [w / 2, h * TRACE_Y];
    };
    const tick = W.onFrame((dt) => {
      if (u < 1) u = Math.min(1, u + dt / 5.5);
      const c = draw();
      if (c && !rippled) { rippled = true; const wp = W.screenToWater(c[0], c[1]); if (wp) W.ripple(wp[0], wp[1], 1.2); }
    });
    const r1 = scr.querySelector(".r1");
    const home = stoneEl({ seed: 911, w: 120, h: 80, mineral: "slate", label: guest ? t("mo.home") : t("nav.home"), cls: "small" });
    const goHome = () => { leaveGuestSky(); go("home", {}, { clearHistory: true, replace: true, dir: -1 }); };
    if (guest) {
      const it = m.id ? (m.kind === "program" ? findProgram(m.id) : findPractice(m.id)) : null;
      const mine = stoneEl({ seed: 912, w: 172, h: 100, mineral: "jade", label: it ? t("mo.mine") : t("mo.mineAny"), cls: "big", fs: 17 });
      r1.append(home, mine);
      liveStone(home, goHome, { delay: 0.5 });
      liveStone(mine, () => {
        track("moment_guest_start", { kind: m.kind, id: m.id || "" });
        leaveGuestSky();
        if (it && m.kind === "program") go("arrive", { programId: it.id }, { clearHistory: true });
        else if (it) go("arrive", { practiceId: it.id }, { clearHistory: true });
        else go("home", {}, { clearHistory: true, replace: true });
      }, { delay: 0.7 });
      track("moment_guest_open", { kind: m.kind, id: m.id || "", place: m.place, wx: m.wx });
      return;
    }
    track("moment_open", { kind: m.kind, id: m.id || "" });
    // the picture is made ahead, so the share sheet opens within the touch (Safari needs that)
    let ready = null;
    const prepare = () => {
      if (ready) return ready;
      ready = Promise.race([W.grab(), new Promise((r) => setTimeout(() => r(null), 1500))])
        .then((bg) => {
          // the reeds and lilies live on their own canvas: lay them over the world's still
          const fl = $("flora");
          if (bg && fl && fl.width > 4) { try { bg.getContext("2d").drawImage(fl, 0, 0, bg.width, bg.height); } catch (_) {} }
          return MO.toBlob(MO.renderCard(bg, m, words));
        });
      return ready;
    };
    setTimeout(() => { if (scr.isConnected) prepare(); }, reducedMotion ? 200 : 1200);
    const share = stoneEl({ seed: 913, w: 172, h: 100, mineral: "amber", label: t("mo.share"), cls: "big", fs: 17 });
    r1.append(home, share);
    liveStone(home, goHome, { delay: 0.5 });
    liveStone(share, async () => {
      const code = MO.encode(m);
      const url = momentLink(code, m);
      const blob = await prepare();
      const res = await MO.share({ blob, url, text: t("mo.text", { title: words.title }), title: words.title, tg: isInsideTelegram() ? tg : null });
      track(res === "cancel" || res === "none" ? "moment_cancel" : "moment_share", { kind: m.kind, id: m.id || "", via: res });
      const say = { copied: "mo.copied", saved: "mo.saved", "saved+copied": "mo.savedCopied" }[res];
      if (say) airLine(share, t(say));
    }, { delay: 0.7, repeatMs: 1500 });
  };

  // ---- DONE
  SCREENS.done = (scr) => {
    flora.setMode("full");
    W.set("chop", chopFor(state.noiseAfter));
    waterTap(scr);
    const first = state.runMode === "single" && Boolean(state.firstRun);   // nothing was measured: words, no numbers
    if (first) W.resetPractice();
    const d = state.lastDelta;
    const sub = d > 0 ? t("done.calmer", { n: d }) : d === 0 ? t("done.same") : t("done.more", { n: Math.abs(d) });
    scr.insertAdjacentHTML("beforeend", `
      <div class="layer">
        ${first ? `<h1 class="h-air first-done">${esc(t("first.done"))}</h1>` : `<div class="kicker" style="text-align:center;margin-top:6vh">${esc(t("done.title"))}</div>
        <div class="delta-big" style="margin-top:3vh">${state.noiseBefore} <span style="opacity:.5">→</span> ${state.noiseAfter}</div>
        <div class="delta-sub">${esc(sub)}</div>`}
        <div class="done-extra"></div>
      </div>
      <div class="run-foot layer"><div class="row r1"></div><div class="row r2"></div></div>`);
    const r1 = scr.querySelector(".r1"), r2 = scr.querySelector(".r2");
    const home = stoneEl({ seed: 901, w: 120, h: 80, mineral: "slate", label: t("nav.home"), cls: "small" });
    r1.appendChild(home);
    liveStone(home, () => go("home", {}, { clearHistory: true, replace: true }), { delay: 0.3 });
    if (state.runMode === "single") {
      const again = stoneEl({ seed: 902, w: 160, h: 92, mineral: "jade", label: glue(t("done.again")), fs: 15 });
      r1.appendChild(again);
      liveStone(again, () => { const p = findPractice("nablyudenie-dyhaniya") || state.practice; state.noiseBefore = state.noiseAfter; startSingle(p); }, { delay: 0.4 });
    }
    const rh = stoneEl({ seed: 903, w: 70, h: 58, mineral: "basalt", label: t("nav.rhythm"), cls: "small" });
    const sup = stoneEl(first ? { seed: 904, w: 82, h: 62, mineral: "amber", label: "♡", fs: 20, cls: "small", aria: t("sup.btn") }
      : { seed: 904, w: 154, h: 84, mineral: "amber", label: glue(t("sup.btn")), cls: "small" });
    if (!first) r2.append(rh);
    r2.append(sup);
    if (state.moment && MO) {
      const mo = stoneEl({ seed: 905, w: 82, h: 62, mineral: "river", label: t("mo.stone"), cls: "small" });
      r2.prepend(mo);
      liveStone(mo, () => go("moment", { m: state.moment }), { delay: 0.45 });
    }
    liveStone(rh, () => go("rhythm"), { delay: 0.5 });
    liveStone(sup, () => openTribute("done_card"), { delay: 0.6 });
    if (state.lastResult) doneExtra(scr, state.lastResult, false);
    // an offer, not a nag: three times at most, and never to those who already have it
    const offered = Number(lsGet("dsm_call_offered", "0"));
    if (RM && RM.can() && !RM.mine() && state.completed && offered < 3) {
      lsSet("dsm_call_offered", String(offered + 1));
      const b = document.createElement("button");
      b.type = "button";
      b.className = "call-invite layer";
      b.textContent = t("call.invite");
      b.addEventListener("click", () => { SN.haptic("light"); track("call_offer_open", {}); go("call"); });
      scr.querySelector(".done-extra").after(b);
    }
    SN.haptic("success");
  };
  function doneExtra(scr, data, late) {
    const box = scr.querySelector(".done-extra");
    if (!box || box.dataset.filled || (state.runMode === "single" && state.firstRun)) return;
    const due = data.schedule && data.schedule.next_due_at ? new Date(data.schedule.next_due_at) : null;
    const dueStr = due && !isNaN(due) ? due.toLocaleDateString(I.lang, { day: "numeric", month: "long" }) : "";
    const html = `${data.reflection && data.reflection.text && I.lang === "ru" ? `<div class="reflection glass">${esc(data.reflection.text)}</div>` : ""}${dueStr ? `<div class="note" style="text-align:center">${esc(t("done.next", { d: dueStr }))}</div>` : ""}`;
    if (!html) return;
    box.dataset.filled = "1";
    box.innerHTML = html;
    if (late) WIND.settleIn(box);
  }

  // ---- RHYTHM
  SCREENS.rhythm = (scr) => {
    flora.setMode("soft");
    scr.classList.add("scroll");
    navRow(scr);
    const us = state.userState || {};
    const hud = us.hud || {};
    const wrap = document.createElement("div");
    wrap.className = "layer";
    wrap.innerHTML = `<h1 class="h-air sm">${esc(t("rh.title"))}</h1><p class="p-air">${esc(t("rh.sub"))}</p><div class="stats"></div>`;
    scr.appendChild(wrap);
    const stats = wrap.querySelector(".stats");
    const avg = Number(hud.avg_delta_noise || 0);
    [
      [hud.completed_practices || 0, t("rh.sessions"), "slate"],
      [hud.total_minutes || 0, t("rh.minutes"), "river"],
      [(avg > 0 ? "−" : "") + Math.abs(avg).toFixed(1), t("rh.shift"), "jade"],
      [hud.calm_days || 0, t("rh.days"), "basalt"],
    ].forEach(([v, l, m], i) => {
      const el = stoneEl({ seed: 1000 + i, w: 86, h: 74, mineral: m, label: String(v), sub: l, cls: "small", ring: false, reflect: false });
      stats.appendChild(el);
      liveStone(el, null, { delay: 0.08 * i, bob: 0.4 });
    });
    const trend = hud.recent_trend || [];
    if (trend.length > 1) {
      const box = document.createElement("div");
      box.className = "wave-box glass layer";
      // the legend speaks the person's language: its two words are the two halves of "before → after"
      const [wBefore, wAfter] = String(t("rh.wave")).split("→").map((x) => x.trim());
      box.innerHTML = `<div class="sec-title" style="margin:0 4px 6px">${esc(t("rh.wave"))}</div><canvas></canvas>
        <div class="legend"><span><i style="background:rgba(255,200,160,.9)"></i>${esc(wBefore || "")}</span><span><i style="background:rgba(170,230,255,.95)"></i>${esc(wAfter || "")}</span></div>`;
      scr.appendChild(box);
      requestAnimationFrame(() => drawWave(box.querySelector("canvas"), trend));
    }
    const best = hud.top_effective || [];
    if (best.length) {
      scr.insertAdjacentHTML("beforeend", `<div class="sec-title layer">${esc(t("rh.best"))}</div><div class="list glass layer">${best.map((b) => {
        const p = b.kind === "practice" ? findPractice(b.entity_id) : null;
        const pr = b.kind === "program" ? findProgram(String(b.entity_id || "").replace(/^program:/, "")) : null;
        const title = p ? pTitle(p) : pr ? prTitle(pr) : b.title;
        return `<div class="li"><span class="l">${esc(title)}</span><span class="r">${b.avg_delta > 0 ? "−" : ""}${Math.abs(b.avg_delta)} · ×${b.count}</span></div>`;
      }).join("")}</div>`);
    }
    const hist = (hud.recent_trend || []).slice().reverse().slice(0, 14);
    scr.insertAdjacentHTML("beforeend", `<div class="sec-title layer">${esc(t("rh.history"))}</div><div class="list glass layer">${hist.length ? hist.map((h) => {
      // titles and dates in the person's language now, not the one the entry was written in
      const p = h.kind === "practice" ? findPractice(h.entity_id) : null;
      const pr = h.kind === "program" ? findProgram(String(h.entity_id || "").replace(/^program:/, "")) : null;
      const title = p ? pTitle(p) : pr ? prTitle(pr) : h.title;
      const when = h.ts ? new Date(h.ts) : null;
      const day = when && !isNaN(when) ? when.toLocaleDateString(I.lang, { day: "numeric", month: "short" }) : String(h.ts || "").slice(5, 10);
      return `<div class="li"><span class="l">${esc(title)}</span><span class="r">${h.before} → ${h.after} · ${esc(day)}</span></div>`;
    }).join("") : `<div class="li"><span class="l" style="white-space:normal">${esc(t("rh.empty"))}</span></div>`}</div>`);
    supportBlock(scr, "rhythm_card");
  };
  function drawWave(cv, trend) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    const c = cv.getContext("2d");
    c.scale(dpr, dpr);
    const pts = trend.slice(-12);
    const n = pts.length;
    const X = (i) => (n === 1 ? w / 2 : 10 + (i / (n - 1)) * (w - 20));
    const Y = (v) => 10 + (v / 10) * (h - 20);
    const line = (key, color, fill) => {
      c.beginPath();
      pts.forEach((p, i) => {
        const x = X(i), y = Y(Number(p[key]));
        if (!i) c.moveTo(x, y);
        else { const px = X(i - 1), py = Y(Number(pts[i - 1][key])); c.bezierCurveTo((px + x) / 2, py, (px + x) / 2, y, x, y); }
      });
      c.strokeStyle = color; c.lineWidth = 2; c.stroke();
      if (fill) { c.lineTo(X(n - 1), h); c.lineTo(X(0), h); c.closePath(); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, fill); g.addColorStop(1, "rgba(120,200,255,0)"); c.fillStyle = g; c.fill(); }
    };
    line("before", "rgba(255,200,160,.9)");
    line("after", "rgba(170,230,255,.95)", "rgba(120,200,255,.25)");
  }

  // ---- SETTINGS
  SCREENS.settings = (scr) => {
    flora.setMode("soft");
    scr.classList.add("scroll");
    navRow(scr);
    const wrap = document.createElement("div");
    wrap.className = "layer";
    wrap.innerHTML = `<h1 class="h-air sm">${esc(t("set.title"))}</h1><div class="sec-title">${esc(t("set.lang"))}</div><div class="langs"></div>`;
    scr.appendChild(wrap);
    const langs = wrap.querySelector(".langs");
    I.LANGS.forEach(([code, name], i) => {
      const el = stoneEl({ seed: 1200 + i, w: 108, h: 56, mineral: ["slate", "river", "basalt", "jade"][i % 4], label: name, cls: `small ${code === I.lang ? "on" : ""}`, ring: false, reflect: false, dpr: 1.25 });
      langs.appendChild(el);
      liveStone(el, async () => {
        await I.setLang(code);
        track("lang_set", { lang: code });
        go("settings", {}, { replace: true });
      }, { delay: 0.03 * i, bob: 0.3 });
    });
    const wxMode = lsGet("dsm_wx_mode", "auto");
    const opts = document.createElement("div");
    opts.className = "list glass layer";
    opts.style.marginTop = "14px";
    const onoff = (v) => (v ? t("on") : t("off"));
    const callNow = () => { const c = RM.mine(); return c ? [c.morning, c.evening].filter((x) => x != null).map(callClock).join(" · ") : t("off"); };
    opts.innerHTML = `
      <button class="opt" data-a="snd"><span class="l">${esc(t("set.sound"))}</span><span class="v">${esc(onoff(lsGet("dsm_snd", "1") === "1"))}</span></button>
      <button class="opt" data-a="amb"><span class="l">${esc(t("set.ambience"))}</span><span class="v">${esc(onoff(lsGet("dsm_amb", "1") === "1"))}</span></button>
      <div class="opt" style="display:block">${esc(t("set.weather"))}
        <div class="wxs">${["auto", "clear", "partly", "fog", "rain", "storm", "snow"].map((k) => `<button data-wx="${k}" class="${wxMode === k ? "on" : ""}">${esc(k === "auto" ? t("set.wx.auto") : t(`wx.${k}`))}</button>`).join("")}</div></div>
      ${RM && RM.can() ? `<button class="opt" data-a="call"><span class="l">${esc(t("call.set"))}</span><span class="v">${esc(callNow())}</span></button>
      <button class="opt" data-a="chat"><span class="l">${esc(t("call.chat"))}</span><span class="v">↗</span></button>` : ""}
      <button class="opt" data-a="intro"><span class="l">${esc(t("set.intro"))}</span><span class="v">🌍</span></button>
      <button class="opt" data-a="locate"><span class="l">${esc(t("set.locate"))}</span><span class="v">↻</span></button>
      <button class="opt" data-a="export"><span class="l">${esc(t("set.export"))}</span><span class="v">JSON</span></button>
      <button class="opt" data-a="voice"><span class="l">${esc(t("whm.voice"))}</span><span class="v">${esc(onoff(window.DSMVoice ? window.DSMVoice.enabled() : false))}</span></button>
      <button class="opt" data-a="reset"><span class="l">${esc(t("set.reset"))}</span><span class="v">↺</span></button>
      <button class="opt" data-a="legacy"><span class="l">${esc(t("set.legacy"))}</span><span class="v">↗</span></button>`;
    scr.appendChild(opts);
    scr.insertAdjacentHTML("beforeend", `<div class="note layer">${esc(t("set.privacy"))}<br>${esc(t("set.storage", { s: state.client ? state.client.storageLabel : "—" }))}</div>`);
    opts.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-a],[data-wx]");
      if (!b) return;
      SN.haptic("select");
      if (b.dataset.wx) {
        lsSet("dsm_wx_mode", b.dataset.wx);
        await applyWeather();
        return go("settings", {}, { replace: true });
      }
      const a = b.dataset.a;
      if (a === "snd") {
        const v = lsGet("dsm_snd", "1") !== "1";
        lsSet("dsm_snd", v ? "1" : "0");
        if (AC && AC.setEnabled) AC.setEnabled(v);
        try { await state.client.updatePrefs({ sound_enabled: v }); } catch (_) {}
      } else if (a === "voice") {
        if (window.DSMVoice) window.DSMVoice.setEnabled(!window.DSMVoice.enabled());
      } else if (a === "call") {
        return go("call");
      } else if (a === "chat") {
        track("chat_invite", { place: "settings" });
        inviteChat();
        return;
      } else if (a === "legacy") {
        track("legacy_open", {});
        window.location.href = "./legacy/";
        return;
      } else if (a === "amb") {
        const v = lsGet("dsm_amb", "1") !== "1";
        lsSet("dsm_amb", v ? "1" : "0");
        if (v) AMB.start();
        AMB.setEnabled(v);
      } else if (a === "intro") {
        stage.innerHTML = "";
        ST.clearAll();
        await playArrival(true, Promise.resolve());
        return go("home", {}, { clearHistory: true, replace: true, force: true });
      } else if (a === "locate") {
        state.geo = await PL.locate({ tg, timeoutMs: 9000 });
        W.setGeo(state.geo);
        updateSkyBodies();
        await applyWeather();
      } else if (a === "export") {
        try {
          const snap = await state.client.exportSnapshot();
          const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const aEl = document.createElement("a");
          aEl.href = url; aEl.download = `dsm-practices-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(aEl); aEl.click(); aEl.remove();
          setTimeout(() => URL.revokeObjectURL(url), 2000);
        } catch (_) {}
        return;
      } else if (a === "reset") {
        if (!window.confirm(t("set.resetConfirm"))) return;
        try { await state.client.resetAll(); } catch (_) {}
        await refreshUserState();
      }
      go("settings", {}, { replace: true });
    });
  };

  // ---- THE QUIET CALL (js/remind.js): two stones, morning and evening; the bot writes at that hour
  const RM = window.DSMRemind;
  const callClock = (min) => new Date(2020, 0, 1, 0, min).toLocaleTimeString(I.lang, { hour: "numeric", minute: "2-digit" });
  SCREENS.call = (scr) => {
    flora.setMode("full");
    navRow(scr);
    waterTap(scr);
    scr.insertAdjacentHTML("beforeend", `
      <div class="layer call-words"><h1 class="h-air">${esc(t("call.title"))}</h1><p class="p-air">${esc(t("call.sub"))}</p></div>
      <div class="call-stones layer"></div>
      <p class="note layer call-note">${esc(t("call.privacy"))}</p>`);
    const box = scr.querySelector(".call-stones");
    const say = scr.querySelector(".call-words .p-air");
    const kept = RM.mine();
    const on = { m: kept ? kept.morning : null, e: kept ? kept.evening : null };
    const wish = { m: on.m ?? 8 * 60, e: on.e ?? 21 * 60 + 30 };
    let busy = false;
    const spots = [["m", "call.morning", "amber", 1501], ["e", "call.evening", "slate", 1502]].map(([k, name, mineral, seed]) => {
      const spot = document.createElement("div");
      spot.className = "call-spot";
      const el = stoneEl({ seed, w: 148, h: 96, mineral, label: t(name), fs: 17 });
      // the time is the phone's own time wheel, dressed as a word in the air
      const time = document.createElement("label");
      time.className = "call-time";
      time.innerHTML = `<span></span><input type="time" aria-label="${esc(t(name))}">`;
      spot.append(el, time);
      box.appendChild(spot);
      const inp = time.querySelector("input");
      const draw = () => {
        const lit = on[k] != null;
        el.classList.toggle("on", lit);
        el.setAttribute("aria-pressed", String(lit));
        time.classList.toggle("lit", lit);
        time.querySelector("span").textContent = lit ? callClock(on[k]) : t("call.off");
        inp.disabled = !lit;
        inp.value = `${String(Math.floor(wish[k] / 60)).padStart(2, "0")}:${String(wish[k] % 60).padStart(2, "0")}`;
      };
      liveStone(el, () => change(k, on[k] == null ? wish[k] : null), { delay: 0.3 });
      // the wheel reports every turn: wait until it is put away
      inp.addEventListener("blur", () => {
        const [h, m] = inp.value.split(":").map(Number);
        if (!inp.value || h * 60 + m === on[k]) return draw();
        wish[k] = h * 60 + m;
        change(k, wish[k]);
      });
      inp.addEventListener("click", () => { try { inp.showPicker(); } catch (_) {} });
      draw();
      return draw;
    });
    const drawAll = () => spots.forEach((d) => d());
    async function change(k, min) {
      if (busy) return;
      busy = true;
      const was = { ...on }, first = on.m == null && on.e == null;
      on[k] = min;
      drawAll();
      const r = await RM.set(on.m, on.e);
      busy = false;
      if (r.ok) { on.m = r.on ? r.morning : null; on.e = r.on ? r.evening : null; } else Object.assign(on, was);
      if (r.ok) track(r.on ? "call_set" : "call_off", { morning: on.m != null ? 1 : 0, evening: on.e != null ? 1 : 0, first: first ? 1 : 0 });
      if (!scr.isConnected) return;
      SN.haptic(r.ok ? "success" : "soft");
      drawAll();
      say.textContent = t(r.ok ? "call.sub" : r.why === "write" ? "call.write" : "call.later");
    }
    // it may have been switched off in the chat, or set from another phone
    RM.load().then((r) => {
      if (!r.ok || busy || !scr.isConnected || box.contains(document.activeElement)) return;
      on.m = r.on ? r.morning : null; on.e = r.on ? r.evening : null;
      for (const k of ["m", "e"]) if (on[k] != null) wish[k] = on[k];
      drawAll();
    });
  };

  // ---- A MINUTE FOR A CHAT (js/rites/lake.js): the bot's button in a group leads here
  const inviteChat = () => { try { tg.openTelegramLink(`${TG_APP_LINK.replace(/\/[^/]*$/, "")}?startgroup=minute`); } catch (_) {} };
  function chatScreen(id) {
    return (scr, params) => {
      flora.setMode(id === "__lake" ? "soft" : "full");
      W.resetPractice();
      navRow(scr, { backBtn: false });
      state.rite = window.DSMRites.mount(id, scr, {
        W, SN, AC, AMB, t, esc, lang: I.lang, stoneEl, liveStone, track, code: params.code,
        soundOn: () => lsGet("dsm_snd", "1") === "1",
        server: RM.chat,
        home: () => go("home", {}, { clearHistory: true, replace: true, dir: -1 }),
        lake: () => go("lake", params, { clearHistory: true }),
        hour: () => go("hour", params),
        invite: RM.can() ? inviteChat : null,
        // for someone who came from a chat this was the first minute: the rest of the shore opens after it
        finished: () => {
          newStep("new_start", { practice_id: "chat-minute" });
          newStep("new_finish", { practice_id: "chat-minute" });
          lsSet("dsm_first_done", "1");
          RM.here(true);
        },
      });
    };
  }
  SCREENS.lake = chatScreen("__lake");
  SCREENS.hour = chatScreen("__hour");

  // ---- SUPPORT
  SCREENS.support = (scr) => {
    flora.setMode("full");
    navRow(scr);
    waterTap(scr);
    scr.insertAdjacentHTML("beforeend", `<div class="layer" style="margin-top:auto"></div>`);
    supportBlock(scr.lastElementChild, "home_stone");
  };
  function supportBlock(parent, placement) {
    const box = document.createElement("div");
    box.className = "support glass layer";
    box.innerHTML = `<h3>${esc(t("sup.title"))}</h3><p>${esc(t("sup.text"))}</p>`;
    const btn = stoneEl({ seed: 1300, w: 230, h: 84, mineral: "amber", label: glue(t("sup.btn")), fs: 16 });
    box.appendChild(btn);
    parent.appendChild(box);
    liveStone(btn, () => openTribute(placement), { delay: 0.3 });
  }
  function isInsideTelegram() { return Boolean(tg && (tg.initData || (tg.platform && tg.platform !== "unknown"))); }
  function openTribute(placement) {
    const inTg = isInsideTelegram();
    const url = inTg ? TRIBUTE_TG_URL : TRIBUTE_WEB_URL;
    track("donate_click", { provider: "tribute", placement, env: inTg ? "telegram" : "web", screen: state.screen, delta_noise: state.lastDelta });
    try { window.DSMAnalytics && window.DSMAnalytics.params({ donate_clicked: { tribute: 1, [placement]: 1, [inTg ? "telegram" : "web"]: 1 } }); } catch (_) {}
    SN.haptic("success");
    if (inTg && tg && typeof tg.openTelegramLink === "function") tg.openTelegramLink(url);
    else if (inTg && tg && typeof tg.openLink === "function") tg.openLink(url);
    else window.open(url, "_blank", "noopener,noreferrer");
  }

  /* ------------------------------------------------------------------ place of solitude */
  // "here" follows where the person physically is; otherwise it is the refuge they chose.
  function applyPlace(kind) {
    state.place = kind;
    W.setPlace(kind, { lat: state.geo && state.geo.lat });
    flora.setPlace(kind);
    AMB.setPlace(kind);
  }
  async function resolvePlace() {
    const m = RF.mode();
    return m === "here" ? RF.inferHere(state.geo) : m;
  }
  // the old place dissolves into mist and the new one condenses out of it
  let placeTween = null;
  function dissolveTo(kind) {
    if (placeTween) W.offFrame(placeTween);
    if (reducedMotion) { applyPlace(kind); return; }
    let u = 0, swapped = false;
    const r0 = W.params.reveal;
    placeTween = W.onFrame((dt) => {
      u += dt / 2.6;
      const k = u < 0.42 ? r0 * (1 - ease(u / 0.42)) : ease((u - 0.42) / 0.58);
      W.snap("reveal", Math.max(0, Math.min(1, k)));
      if (!swapped && u >= 0.42) { swapped = true; applyPlace(kind); }
      if (u >= 1) { W.snap("reveal", 1); W.offFrame(placeTween); placeTween = null; }
    });
    SN.haptic("soft");
  }
  function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function placeWord(scr) {
    const box = document.createElement("div");
    box.className = "place-pick layer";
    const draw = (open) => {
      const m = RF.mode();
      const cur = state.place || "shore";
      const label = m === "here" ? `${t(`place.${cur}`)} · ${t("place.here")}` : t(`place.${cur}`);
      box.innerHTML = `<button type="button" class="place-now">${esc(label)}</button>` + (open ? `<div class="place-list">${["here", ...RF.KINDS]
        .map((k) => `<button type="button" data-k="${k}" class="${k === m ? "on" : ""}">${esc(t(k === "here" ? "place.hereLong" : `place.${k}`))}</button>`).join("")}</div>` : "");
      box.classList.toggle("open", Boolean(open));
      box.querySelector(".place-now").addEventListener("click", () => { SN.haptic("light"); draw(!open); });
      box.querySelectorAll(".place-list button").forEach((b) => b.addEventListener("click", async () => {
        const k = b.dataset.k;
        RF.setMode(k);
        track("place_pick", { place: k });
        const kind = k === "here" ? await RF.inferHere(state.geo) : k;
        if (kind !== state.place) dissolveTo(kind);
        draw(false);
      }));
    };
    draw(false);
    scr.appendChild(box);
  }

  /* ------------------------------------------------------------------ world: weather, sky bodies */
  async function applyWeather() {
    const mode = lsGet("dsm_wx_mode", "auto");
    let wx = null;
    if (mode === "auto") wx = await PL.weather(state.geo);
    else wx = PL.toScene(mode, { windKmh: mode === "storm" ? 40 : 10 });
    if (!wx) wx = PL.toScene("partly", {});
    state.wx = wx;
    W.set("rain", wx.rain);
    W.set("snow", wx.snow);
    W.set("mist", wx.mist);
    W.set("wind", wx.wind);
    W.params.cloud = wx.cloud;
    W.params.storm = wx.kind === "storm" ? 1 : 0;
    AMB.setWeather({ wind: wx.wind, rain: wx.rain, snow: wx.snow, day: W.daylight(), temp: typeof wx.temp === "number" ? wx.temp : null });
    return wx;
  }
  function updateSkyBodies() {
    const g = state.geo;
    if (!g) return;
    const m = SN.moon(new Date(), g.lat, g.lon);
    W.params.moonDir = { alt: m.alt, az: m.azFromNorth };
    W.params.moonPhase = [m.fraction, (m.waxing ? 1 : -1) * (g.lat >= 0 ? 1 : -1)];
    flora.season = SN.season(g.lat);
    AMB.setWeather({ day: W.daylight() });
  }
  setInterval(updateSkyBodies, 60000);

  async function refreshUserState() {
    try { state.userState = await state.client.getState(); } catch (_) {}
    try {
      const snap = await state.client.exportSnapshot();
      if (state.atlas) state.atlas.setSessions((snap && snap.sessions) || []);
    } catch (_) {}
  }

  /* ------------------------------------------------------------------ arrival */
  // Every launch: the field → the universe → the Earth → here. The app loads behind it,
  // so the intro is also the loading time. `full` = the long version (first launch, or asked for).
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  async function playArrival(full, appReady) {
    const ui = $("intro-ui");
    const line = $("intro-line"), coords = $("intro-coords");
    line.textContent = ""; coords.textContent = "";
    ui.classList.remove("hidden", "gone");
    const skip = $("intro-skip");
    skip.textContent = t("intro.skip");
    skip.classList.remove("shown");
    skip.onclick = () => W.skipIntro();
    // the skip word appears only once there is somewhere to arrive
    Promise.resolve(appReady).then(() => skip.classList.add("shown"));
    flora.setMode("none");
    flora.visible = 0; flora.reedK = 0; flora.lilyK = 0; // no reeds over open space
    let asked = false, over = false;
    const askPlace = (words) => {
      if (asked) return;
      asked = true;
      // the flight does not wait for the answer longer than it can (scene.js); a late one still brings the
      // person's own sun and weather to the shore, only the shore itself is not swapped under their feet
      PL.locate({ tg, timeoutMs: words ? 60000 : 7000, quiet: true }).then((g) => {
        state.geo = g || PL.cached() || PL.guessFromTimezone();
        W.setGeo(state.geo);
        line.classList.add("spent");
        if (!over) { resolvePlace().then(applyPlace); W.introGeoReady(); } else { updateSkyBodies(); applyWeather(); }
      });
    };
    // Never asked before: not over a black screen in the first second. The flight begins, the words say why,
    // then the system asks. Whoever skips the flight before that is not asked this time.
    const explain = PL.willAsk();
    line.classList.remove("spent");
    if (!explain) askPlace(false);
    // "reduce motion" (often on by default on laptops): still the flight, but the short, slow one
    const intro = W.playIntro({
      full: full && !reducedMotion,
      waitReady: true,
      onStage: (st) => {
        if (st === "universe" && explain) {
          line.textContent = t("first.geo");
          line.animate([{ opacity: 0, filter: "blur(4px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 1100, easing: "ease-out" });
          setTimeout(() => { if (!over) askPlace(true); }, full ? 2600 : 1200);
        }
        if (st === "clouds") line.classList.add("spent");
        if (st === "point") SN.haptic("soft");
        if (st === "clouds") SN.haptic("soft");
      },
    });
    if (explain && !W.pCosmos) askPlace(false);   // a device that cannot draw the flight: there is no moment for the words
    Promise.resolve(appReady).then(() => W.introAppReady(), () => W.introAppReady());
    await intro;
    over = true;
    ui.classList.add("gone");
    setTimeout(() => ui.classList.add("hidden"), 1500);
    lsSet("dsm_intro_seen", "1");
    track("intro_done", { approx: Boolean(!state.geo || state.geo.approx), full: full ? 1 : 0 });
    newStep("new_intro");
  }

  /* ------------------------------------------------------------------ the next launch, and no network */
  // Once the shore is calm: the app is kept on the phone (sw.js), so the next launch does not wait for the
  // network, and the scenes come one by one, so a practice opens at once, on a plane too. Where there are no
  // service workers (Telegram on iPhone) the browser's own cache gets the scenes, once per version.
  function keepForLater() {
    const c = navigator.connection || {};
    if (c.saveData || /(^|-)2g/.test(c.effectiveType || "")) return;
    const R = window.DSMRites;
    const scenes = R ? Object.keys(R.list).flatMap((id) => R.urls(id)) : [];
    setTimeout(async () => {
      try {
        if ("serviceWorker" in navigator && window.isSecureContext) {
          const reg = await navigator.serviceWorker.register("./sw.js");
          await navigator.serviceWorker.ready;
          const used = performance.getEntriesByType("resource").map((e) => e.name)
            .filter((u) => u.startsWith(location.origin + "/") && !/4k\.jpg/.test(u));
          if (reg.active) reg.active.postMessage({ keep: [location.href.split(/[?#]/)[0], ...used, ...scenes] });
          return;
        }
      } catch (_) {}
      const mark = scenes.join("|").length + ":" + (scenes.join("").match(/v=\d+/g) || []).reduce((a, v) => a + Number(v.slice(2)), 0);
      if (lsGet("dsm_scenes_kept", "") === mark) return;
      for (const u of scenes) {
        while (document.hidden || state.screen === "run") await new Promise((r) => setTimeout(r, 4000));
        try { await (await fetch(u)).text(); } catch (_) { return; }
        await new Promise((r) => setTimeout(r, 250));
      }
      lsSet("dsm_scenes_kept", mark);
    }, 5000);
  }

  /* ------------------------------------------------------------------ boot */
  async function boot() {
    const lang = I.detect(tg);
    const words = I.setLang(lang);   // the interface's own words are here at once; the practices' come behind the intro
    state.geo = PL.cached();
    if (state.geo) W.setGeo(state.geo);
    resolvePlace().then(applyPlace);
    const first = lsGet("dsm_intro_seen", "0") !== "1";
    // a guest who follows a shared moment gets the short flight: the moment is what they came for
    const dl0 = window.DSMAnalytics && window.DSMAnalytics.parseDeepLink ? window.DSMAnalytics.parseDeepLink(window.location.search, tg) : {};
    // seen before this count began, or known by the sessions kept in Telegram's cloud
    const sortOut = (sessions) => { if (funnel) funnel.open(!first || sessions > 0).catch(() => {}); };
    let away = 0;
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { away = Date.now(); return; }
      if (away && Date.now() - away > 30 * 60000 && DA && DA.resumed) DA.resumed();
      if (funnel) funnel.visit();
    });
    let markReady;
    const appReady = new Promise((r) => { markReady = r; });
    // the same for a link to one practice: the long flight can be seen from the settings
    const forOne = Boolean(dl0.moment || dl0.practiceId || dl0.programId || dl0.lake || dl0.hour);
    const arrival = playArrival(first && !forOne, appReady);
    try {
      state.client = await window.DSMStorage.createClient({ tg, catalogUrl: CATALOG_CORE, authHeaders: () => ({ "Content-Type": "application/json", "X-Telegram-Init-Data": tg ? tg.initData || "" : "" }) });
      state.catalog = state.client.catalog;
      await words;
      state.atlas = new window.DSMAtlas.Atlas(state.catalog);
      await refreshUserState();
      sortOut(Number((state.userState && state.userState.hud && state.userState.hud.completed_practices) || 0));
      const prefs = (state.userState && state.userState.prefs) || {};
      if (prefs.sound_enabled === false && lsGet("dsm_snd", null) == null) lsSet("dsm_snd", "0");
      if (AC && AC.setEnabled) AC.setEnabled(lsGet("dsm_snd", "1") === "1");
      markReady();
    } catch (err) {
      markReady();
      console.error(err);
      stage.insertAdjacentHTML("beforeend", `<div class="boot-err glass">${esc(t("err.load"))}</div>`);
      return;
    }
    await arrival;
    if (!state.geo) state.geo = PL.cached() || PL.guessFromTimezone();
    W.setGeo(state.geo);
    updateSkyBodies();
    applyWeather();
    syncChrome();
    track("app_open", { src: DA && DA.source ? DA.source() : "web", lang: I.lang, first: first ? 1 : 0, tg: isInsideTelegram() ? 1 : 0 });
    // deep links
    const dl = window.DSMAnalytics && window.DSMAnalytics.parseDeepLink ? window.DSMAnalytics.parseDeepLink(window.location.search, tg) : {};
    if (dl && /^call-/.test(dl.src || "")) track("call_open", { slot: dl.src.slice(5) });
    if (RM) RM.here(false);
    const guestMoment = dl && dl.moment && MO ? MO.decode(dl.moment, state.catalog) : null;
    if (guestMoment) {
      // the address bar keeps no moment: a reload is the person's own shore again
      try { history.replaceState(null, "", location.pathname + location.hash); } catch (_) {}
      await go("moment", { m: guestMoment, guest: true }, { clearHistory: true, force: true });
      return;
    }
    if (dl && (dl.lake || dl.hour) && RM && await window.DSMRites.load("__lake")) {
      await go(dl.lake ? "lake" : "hour", { code: dl.lake || dl.hour }, { clearHistory: true, force: true });
      keepForLater();
      return;
    }
    // a link to a practice leads straight to it, the shore is where one comes out
    const toP = dl && dl.practiceId && findPractice(dl.practiceId), toPr = dl && !toP && dl.programId && findProgram(dl.programId);
    if (toP || toPr) {
      await go("arrive", toP ? { practiceId: dl.practiceId } : { programId: dl.programId }, { clearHistory: true, force: true });
      keepForLater();
      return;
    }
    if (first) {
      const msg = document.createElement("div");
      msg.className = "screen";
      msg.innerHTML = `<div class="layer" style="margin:auto;text-align:center"><h1 class="h-air">${esc(t("intro.breathe"))}</h1></div>`;
      stage.appendChild(msg);
      WIND.settleIn(msg);
      await new Promise((r) => setTimeout(r, 2600));
    }
    await go("home", {}, { clearHistory: true, force: true });
    keepForLater();
    if (dl && dl.tab === "rhythm") go("rhythm");
    else if (dl && (dl.tab === "single" || dl.tab === "practices")) go("choose", { tab: "practices" });
  }
  boot();

  // debugging handle for development
  window.__dsm = { state, W, go, begin: () => beginPhase(), next: () => nextPhase(true), stepDone: () => finishPracticeOrStep(false), setPlace: (k, now) => (now ? applyPlace(k) : dissolveTo(k)) };
})();
