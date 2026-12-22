/* The timer on a practice page for search (tools/build-links.js). The page is readable and works at once;
 * the living water (js/scene.js) comes after it. A light rises on the inhale and sinks to the water on the exhale. */
(function () {
  "use strict";
  if (window.gone) return; // the link leads on to the app: this page is already being left
  const C = JSON.parse(document.getElementById("pace").textContent), T = C.words;
  const me = document.currentScript, root = document.documentElement;
  const load = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  load(me.dataset.metrika).catch(() => {});
  const $ = (s) => document.querySelector(s);
  const AC = window.DSMAudioCue;
  const ui = { word: $(".now b"), count: $(".now span"), round: $(".now small"), go: $(".go"), snd: $(".snd"), light: $(".light") };
  const h = new Date().getHours();
  root.dataset.sky = h >= 7 && h < 18 ? "day" : "night";

  /* ---- where the reader came from: search-google, search-yandex… or page. Kept while they go from page to page */
  const ENGINES = /(?:^|\.)(google|bing|yandex|ya|duckduckgo|yahoo|ecosia|baidu|naver|qwant|startpage|coccoc|seznam|brave|chatgpt|perplexity|copilot)\./;
  function from() {
    let host = "";
    try { host = new URL(document.referrer).hostname; } catch (_) {}
    const m = ENGINES.exec(host + ".") || ENGINES.exec((new URLSearchParams(location.search).get("utm_source") || "") + ".");
    try {
      if (m) sessionStorage.setItem("dsm_from", `search-${m[1] === "ya" ? "yandex" : m[1]}`);
      return sessionStorage.getItem("dsm_from") || "page";
    } catch (_) { return m ? `search-${m[1]}` : "page"; }
  }
  const SRC = from();
  const track = (goal, p) => { const A = window.DSMAnalytics; if (A) A.track(goal, { practice_id: C.id, lang: C.lang, from: SRC, ...p }); };
  const on = $(".on");
  on.href = on.getAttribute("href").replace("src=page", `src=${SRC}`);
  on.addEventListener("click", () => {
    // the app opens in the language of this page, unless the person has already chosen one
    try { if (!localStorage.getItem("dsm_lang_v1")) localStorage.setItem("dsm_lang_v1", C.lang); } catch (_) {}
    track("page_to_app");
  });

  /* ---- what is chosen */
  let beat = C.beats[C.beat || 0], min = C.mins ? C.mins[C.min || 0] : 0;
  document.querySelectorAll(".row").forEach((row) => row.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    row.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    if (row.dataset.kind === "beat") beat = C.beats[b.dataset.i]; else min = C.mins[b.dataset.i];
  }));
  let sound = true;
  try { sound = localStorage.getItem("dsm_snd") !== "0"; } catch (_) {}
  const showSound = () => { ui.snd.textContent = sound ? T.soundOn : T.soundOff; ui.snd.setAttribute("aria-pressed", String(sound)); if (AC) AC.setEnabled(sound); };
  ui.snd.addEventListener("click", () => { sound = !sound; try { localStorage.setItem("dsm_snd", sound ? "1" : "0"); } catch (_) {} showSound(); });
  showSound();

  /* ---- the breath itself */
  const ENTER = 2.5; // a moment to settle before the first inhale
  let run = null, height = 0.4, glow = 0.55;
  const ease = (k) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, k)));
  function plan() {
    const [i, a, o, b] = beat, top = 0.82; // the sigh: most of the way up, then the second sip
    const seq = C.sigh
      ? [{ w: T.in, s: i, a: 0, b: top, air: 1 }, { w: T.more, s: a, a: top, b: 1, air: 1 }, { w: T.out, s: o, a: 1, b: 0, air: -1 }, { w: T.rest, s: b, a: 0, b: 0 }]
      : [{ w: T.in, s: i, a: 0, b: 1, air: 1 }, { w: T.hold, s: a, a: 1, b: 1 }, { w: T.out, s: o, a: 1, b: 0, air: -1 }, { w: T.hold, s: b, a: 0, b: 0 }];
    const steps = seq.filter((x) => x.s), len = steps.reduce((n, x) => n + x.s, 0);
    return { steps, rounds: C.rounds || Math.max(1, Math.round((min * 60) / len)) };
  }
  const say = (w, c, r) => { if (ui.word.textContent !== w) ui.word.textContent = w; if (ui.count.textContent !== c) ui.count.textContent = c; if (r != null) ui.round.textContent = r; };
  function start() {
    if (AC) { AC.unlock(); AC.setEnabled(sound); AC.acquireWakeLock(); }
    run = { ...plan(), n: 0, k: -1, t: 0, all: 0 };
    root.classList.remove("over"); root.classList.add("running");
    ui.go.textContent = T.stop;
    say("", "", "");
    scrollTo({ top: 0, behavior: "smooth" });
    track("page_start", { beat: beat.join("-"), rounds: run.rounds });
  }
  function end(done) {
    const r = run;
    run = null;
    root.classList.remove("running"); root.classList.toggle("over", done);
    ui.go.textContent = done ? T.again : T.start;
    say("", "", done ? T.done : "");
    if (AC) { AC.stopBreathGlide(0.6); AC.releaseWakeLock(); }
    track(done ? "page_done" : "page_left", { sec: Math.round(r.all) });
  }
  ui.go.addEventListener("click", () => (run ? end(false) : start()));
  function next() {
    run.k += 1; run.t = 0;
    if (run.k >= run.steps.length) { run.k = 0; run.n += 1; }
    if (run.n >= run.rounds) return end(true);
    const s = run.steps[run.k];
    if (s.air && AC) AC.playBreath({ inhale: s.air > 0, dur: s.s, level: 0.3, warmth: 0.6, even: s.air < 0, fill: 0.92 });
    if (s.air && navigator.vibrate) navigator.vibrate(s.air > 0 ? 18 : [12, 70, 12]);
    if (s.a === 0 && s.b > 0 && world) world.ripple(0, Z, 0.6);
  }
  function tick(dt) {
    if (run) {
      run.t += dt; run.all += dt;
      if (run.k < 0) { if (run.t >= ENTER) next(); } else if (run.t >= run.steps[run.k].s) next();
    }
    if (run && run.k >= 0) {
      const s = run.steps[run.k];
      height = s.a + (s.b - s.a) * ease(run.t / s.s);
      say(s.w, s.s >= 2 ? String(Math.min(Math.round(s.s), Math.floor(run.t) + 1)) : "", T.round.replace("{n}", run.n + 1).replace("{m}", run.rounds));
    } else height += ((run ? 0 : 0.64) + 0.05 * Math.sin(performance.now() / 1900) - height) * Math.min(1, dt * 1.3);
    glow += ((run ? 1 : 0.55) - glow) * Math.min(1, dt);
  }

  /* ---- the light: in the living water, or over the still while it is not there */
  const Z = 7.6, LOW = 0.14, HIGH = 1.7;
  let world = null, last = 0;
  function still(now) {
    if (world) return;
    tick(Math.min(0.5, (now - (last || now)) / 1000)); last = now;
    ui.light.style.transform = `translateY(${(-height * 26).toFixed(2)}vh)`;
    requestAnimationFrame(still);
  }
  requestAnimationFrame(still);
  document.addEventListener("visibilitychange", () => { last = 0; });

  async function wake() {
    const c = navigator.connection || {};
    if (c.saveData || /(^|-)2g/.test(c.effectiveType || "")) return;
    try {
      await Promise.all([load(me.dataset.scene), load(me.dataset.place)]);
      const W = new window.DSMWorld.LivingWorld($("#world"), { noGlobe: true });
      if (!W.ok) return;
      const P = window.DSMPlace;
      if (P) W.setGeo(P.cached() || P.guessFromTimezone()); // the sun stands where it is for this reader; nothing is asked
      let seen = 0;
      const sky = () => { root.dataset.sky = W.daylight() > 0.5 ? "day" : "night"; };
      W.set("chop", 0.5);
      let past = 0;
      W.onFrame(() => {
        const now = performance.now();
        tick(Math.min(0.5, (now - (past || now)) / 1000)); past = now;
        W.snap("orb", [0, LOW + (HIGH - LOW) * height, Z, 0.11 + height * 0.03]);
        W.snap("orbCol", [1, 0.84, 0.6, glow]);
        W.params.orbGlint = glow * (0.5 + 0.5 * height);
        if (++seen === 3) { world = W; sky(); root.classList.add("live"); }
      });
      document.addEventListener("visibilitychange", () => { past = 0; });
      setInterval(sky, 60000);
      // under the text the water is hardly seen: it rests
      new IntersectionObserver((e) => { W.veiled = !e[0].isIntersecting && !run; }).observe($(".set"));
    } catch (err) { console.warn("[pace] still water", err); }
  }
  const soon = () => (window.requestIdleCallback ? requestIdleCallback(wake, { timeout: 1500 }) : setTimeout(wake, 400));
  if (document.readyState === "complete") soon(); else addEventListener("load", soon);
})();
