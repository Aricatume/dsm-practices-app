/* Rite: Гудение / humming breath (bhramari) — catalog id "gudenie".
 * Night water and your own voice. No cards, no frames: the technique rises out of the water line by line,
 * the settings are words inside those lines, the start is a stone.
 *   breath in through the nose → the water is quiet, a warm light hangs just above it
 *   "m-m-m" on the exhale      → the microphone hears the hum: fine rings run out from under the light with
 *                                your frequency (low tone = long slow waves, the light sinks lower and warmer)
 *   the exhale ends            → the ring it drew stays on the water; longer exhales = wider rings,
 *                                so the series becomes a set of rings stepping outward by themselves
 *   the end                    → the last, longest hum, then silence: the water goes to a mirror, you listen
 * No microphone (denied, Telegram, a noisy room): hold a finger on the water while you hum.
 * The app never hums for you and records nothing: the voice is yours, the analysis is live and local.
 * Exhale length comes from the body; the series ends by time only after the current exhale is done. */
(function () {
  "use strict";
  const ID = "gudenie";
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const I = window.DSMi18n;
  if (I && I.extend) {
    I.extend("ru", {
      "rite.gudenie": "Гудение",
      "hum.kicker": "Дыхание · голос на ночной воде",
      "hum.sub": "5 минут · сидя · лучше вечером",
      "hum.scroll": "Листай вниз: там как гудеть и настройки",
      "hum.vs.how": "Вдох носом. На выдохе губы сомкнуты, зубы чуть разомкнуты, и ты тянешь низкое «м-м-м».",
      "hum.vs.water": "Вода услышит тебя. От гула по ней побегут мелкие круги, а свет опустится ниже, когда тон ниже.",
      "hum.vs.rings": "Каждый выдох оставит на воде своё кольцо. Не тянись к длинным: пусть удлиняются сами.",
      "hum.vs.ears": "Если хочешь, закрой уши ладонями: пальцы на затылке, локти вниз. Гул уйдёт внутрь головы.",
      "hum.vs.safe": "Лёгкое щекотание в губах — норма. Боль или саднение в горле, головокружение, нехватка воздуха — остановись и подыши обычно.",
      "hum.o.tapHint": "Коснись выделенного слова, чтобы поменять.",
      "hum.o.listenLead": "слышит гул:", "hum.o.listen.mic": "микрофон", "hum.o.listen.touch": "палец на воде",
      "hum.o.eyesOpen": "глаза открыты", "hum.o.eyesClosed": "глаза закрыты",
      "hum.o.micNote": "Микрофон слушает только здесь и сейчас. Ничего не записывается и никуда не уходит.",
      "hum.o.touchNote": "Держи палец на воде, пока гудишь, и отпусти, когда выдох закончился.",
      "hum.vs.last": "В прошлый раз самый длинный выдох был {s}\u00a0с.",
      "hum.vs.ready": "Когда сядешь удобно — коснись камня.",
      "hum.start": "Начать",
      "hum.p.arrive": "Вход", "hum.p.tune": "Настройка тона", "hum.p.series": "Серия выдохов", "hum.p.last": "Последний выдох", "hum.p.silence": "Тишина",
      "hum.arrive": "Вдох носом… и тихий выдох, без звука",
      "hum.arriveHint": "Просто отметь, как дышится сейчас.",
      "hum.in": "Вдох носом",
      "hum.mmm": "м-м-м…",
      "hum.tuneHint": "Спускайся тоном ниже, пока голос не начнёт дрожать, и вернись на ступень выше.",
      "hum.tuneFound": "Вот твой тон. Тянется без усилия.",
      "hum.shaky": "Голос дрожит — на ступень выше.",
      "hum.where": "Где отдаётся гул: губы, нёбо, горло, грудь?",
      "hum.a.lips": "Слушай губы: щекотание, мелкая дрожь.",
      "hum.a.chest": "Теперь грудь: гул под ладонью, если положить её.",
      "hum.a.head": "Теперь голова: гул внутри, а не снаружи.",
      "hum.a.fade": "Слушай, как гул затихает к концу выдоха.",
      "hum.a.nopush": "Не выжимай воздух до конца. Выдох удлиняется сам.",
      "hum.a.miss": "Сбился или вдохнул ртом — не ошибка. Следующий выдох снова с «м-м-м».",
      "hum.lastWord": "Последний — самый длинный",
      "hum.lastHint": "Сколько получается без натуги.",
      "hum.silence": "Тишина",
      "hum.silenceHint": "Послушай, что осталось в губах и груди после звука.",
      "hum.after": "Выдох стал длиннее",
      "hum.afterEven": "Дыхание стало ровнее",
      "hum.afterHint": "Первый выдох {a}\u00a0с, самый длинный {b}\u00a0с. Это не соревнование — так тело замедляется само.",
      "hum.n": "выдох {n}",
      "hum.sec": "{s} с",
      "hum.noMic": "Микрофон недоступен — держи палец на воде, пока гудишь.",
      "hum.notHeard": "Не слышу гул. Можно держать палец на воде, пока гудишь.",
      "hum.done": "Готово",
    });
    I.extend("en", {
      "rite.gudenie": "Humming breath",
      "hum.kicker": "Breath · a voice on night water",
      "hum.sub": "5 minutes · seated · best in the evening",
      "hum.scroll": "Scroll down: how to hum and your settings",
      "hum.vs.how": "Breathe in through the nose. On the exhale, lips closed, teeth slightly apart, draw out a low “m-m-m”.",
      "hum.vs.water": "The water will hear you. Fine rings will run across it from the hum, and the light sinks lower when your tone is lower.",
      "hum.vs.rings": "Every exhale leaves its own ring on the water. Don't reach for long ones: let them grow by themselves.",
      "hum.vs.ears": "If you like, cover your ears with your palms: fingers on the back of the head, elbows down. The hum moves inside.",
      "hum.vs.safe": "A light tickle in the lips is normal. Pain or rawness in the throat, dizziness, air hunger — stop and breathe normally.",
      "hum.o.tapHint": "Touch a highlighted word to change it.",
      "hum.o.listenLead": "the hum is heard by:", "hum.o.listen.mic": "the microphone", "hum.o.listen.touch": "a finger on the water",
      "hum.o.eyesOpen": "eyes open", "hum.o.eyesClosed": "eyes closed",
      "hum.o.micNote": "The microphone only listens here and now. Nothing is recorded or sent anywhere.",
      "hum.o.touchNote": "Keep a finger on the water while you hum, lift it when the exhale ends.",
      "hum.vs.last": "Last time your longest exhale was {s} s.",
      "hum.vs.ready": "When you're seated comfortably — touch the stone.",
      "hum.start": "Begin",
      "hum.p.arrive": "Arriving", "hum.p.tune": "Finding the tone", "hum.p.series": "Series of exhales", "hum.p.last": "Last exhale", "hum.p.silence": "Silence",
      "hum.arrive": "Breathe in through the nose… and a quiet exhale, no sound",
      "hum.arriveHint": "Just notice how you're breathing right now.",
      "hum.in": "Breathe in through the nose",
      "hum.mmm": "m-m-m…",
      "hum.tuneHint": "Go lower until the voice starts to tremble, then come back up one step.",
      "hum.tuneFound": "That's your tone. It flows without effort.",
      "hum.shaky": "The voice trembles — one step higher.",
      "hum.where": "Where does the hum resonate: lips, palate, throat, chest?",
      "hum.a.lips": "Listen to the lips: a tickle, a fine tremor.",
      "hum.a.chest": "Now the chest: the hum under your palm, if you place it there.",
      "hum.a.head": "Now the head: the hum inside, not outside.",
      "hum.a.fade": "Listen to the hum fading at the end of the exhale.",
      "hum.a.nopush": "Don't squeeze the air out. The exhale lengthens by itself.",
      "hum.a.miss": "Lost it or breathed through the mouth — no mistake. The next exhale is “m-m-m” again.",
      "hum.lastWord": "The last one — the longest",
      "hum.lastHint": "As long as it goes without strain.",
      "hum.silence": "Silence",
      "hum.silenceHint": "Listen to what remains in the lips and chest after the sound.",
      "hum.after": "The exhale grew longer",
      "hum.afterEven": "The breath grew even",
      "hum.afterHint": "First exhale {a}\u00a0s, longest {b}\u00a0s. Not a race — this is how the body slows down by itself.",
      "hum.n": "exhale {n}",
      "hum.sec": "{s} s",
      "hum.noMic": "No microphone — keep a finger on the water while you hum.",
      "hum.notHeard": "I can't hear a hum. You can keep a finger on the water while you hum.",
      "hum.done": "Done",
    });
  }

  /* ---------------- the ear: a hum is a voiced, steady, low sound (70–400 Hz) ---------------- */
  async function openEar() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (_) { return null; }
    const ACx = window.AudioContext || window.webkitAudioContext;
    const ac = new ACx();
    try { await ac.resume(); } catch (_) {}
    const src = ac.createMediaStreamSource(stream);
    // the hum lives low: a gentle low-pass keeps hiss and room clatter out of the pitch search
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 900; lp.Q.value = 0.5;
    const an = ac.createAnalyser();
    an.fftSize = 2048;
    src.connect(lp); lp.connect(an);
    const buf = new Float32Array(an.fftSize);
    const E = { level: 0, voiced: false, pitch: 0, clarity: 0, floor: 0.003, ok: true };
    let calib = 0, flip = 0;
    E.read = () => {
      an.getFloatTimeDomainData(buf);
      let rms = 0;
      for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
      rms = Math.sqrt(rms / buf.length);
      // the floor learns the room in the first moments and then follows only the quiet ones
      if (calib < 30) { E.floor = calib === 0 ? rms : Math.min(E.floor * 0.85 + rms * 0.15, 0.05); calib++; }
      else if (rms < E.floor * 1.5) E.floor = E.floor * 0.995 + rms * 0.005;
      const lv = clamp01((rms - E.floor * 2.2) / 0.05);
      E.level = E.level * 0.7 + lv * 0.3;
      // pitch by normalized autocorrelation, every other frame (cheap on phones)
      flip ^= 1;
      if (lv < 0.03) { E.voiced = false; E.clarity *= 0.8; return E; }
      if (flip) return E;
      const sr = ac.sampleRate, N = 1024;
      const minL = Math.floor(sr / 400), maxL = Math.min(Math.floor(sr / 70), buf.length - N - 1);
      let e0 = 0;
      for (let i = 0; i < N; i += 2) e0 += buf[i] * buf[i];
      let best = 0, bestL = 0;
      for (let L = minL; L <= maxL; L++) {
        let c = 0, e1 = 0;
        for (let i = 0; i < N; i += 2) { const b = buf[i + L]; c += buf[i] * b; e1 += b * b; }
        const r = c / Math.sqrt(e0 * e1 + 1e-12);
        if (r > best) { best = r; bestL = L; }
      }
      E.clarity = E.clarity * 0.5 + best * 0.5;
      if (best > 0.72 && bestL) {
        const p = sr / bestL;
        E.raw = p;
        // octave jumps happen; trust a new pitch only if it is near the last one or the voice just began
        if (!E.pitch || Math.abs(Math.log2(p / E.pitch)) < 0.4 || !E.voiced) E.pitch = E.pitch && E.voiced ? E.pitch * 0.75 + p * 0.25 : p;
        E.voiced = true;
      } else E.voiced = false;
      return E;
    };
    E.stop = () => { try { stream.getTracks().forEach((tr) => tr.stop()); } catch (_) {} try { ac.close(); } catch (_) {} };
    return E;
  }

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const cfg = Object.assign({ listen: "mic", eyes: false }, ls.get("dsm_hum_cfg", {}));
    const history = ls.get("dsm_hum_v1", []);
    const last = history[history.length - 1];
    const CYCLE = { listen: ["mic", "touch"], eyes: [false, true] };
    let phase = "setup", e = 0, clock = 0, alive = true, starting = false;
    let ear = null, earAsked = false, finger = false, fingerXY = null, quietSince = 0, cueQuiet = 0;
    let humOn = false, humT = 0, humOff = 0, humStart = 0, humPitches = [];
    const hums = []; // { sec, pitch, phase }
    let anchorIdx = 0, tuneFound = false, plan = null, nextHintAt = 0;

    scr.classList.add("rite", "rite-whm", "rite-hum");
    // the rings each exhale leaves on the water: drawn in perspective on the water plane, just above the 3D layer
    const cv = document.createElement("canvas");
    cv.className = "rite-frost hum-rings";
    cv.style.mixBlendMode = "screen";
    document.body.appendChild(cv);
    const g2 = cv.getContext("2d");
    const fitCanvas = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(innerWidth * d), h = Math.round(innerHeight * d);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      g2.setTransform(d, 0, 0, d, 0, 0);
    };
    fitCanvas();

    scr.insertAdjacentHTML("beforeend", `
      <div class="whm-top layer">
        <div class="whm-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="rite-center" style="opacity:0">
        <div class="rite-big hum-big"></div>
        <div class="rite-word"></div>
        <div class="rite-hint"></div>
        <div class="rite-rings"></div>
      </div>
      <div class="run-foot layer whm-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { big: $(".rite-big"), word: $(".rite-word"), hint: $(".rite-hint"), rings: $(".rite-rings"), round: $(".whm-round"), ctl: $(".ctl"), center: $(".rite-center"), verses: $(".whm-verses") };
    $(".rite-x").addEventListener("click", () => leave(false));

    /* ---------------- words surface from the water and evaporate */
    // no dash at a line start, no hanging one-letter words
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    function surface(el, text) {
      text = text ? typo(text) : "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      if (!el.animate) { el.textContent = text; return; }
      if (!el.textContent) { el.textContent = text; if (text) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 700, easing: "cubic-bezier(.2,.7,.2,1)" }); return; }
      const out = el.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-12px) scale(1.03)", filter: "blur(5px)" }], { duration: 320, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => {
        if (!alive) return;
        el.textContent = el.dataset.t;
        out.cancel();
        if (el.dataset.t) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 650, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
    }
    const bowl = (f, d, g) => { if (ctx.soundOn() && AC && AC.playCue) { AC.playCue(f, d, g); cueQuiet = clock + d + 1.2; } };
    const breath = (inhale, dur, level) => { if (ctx.soundOn() && AC && AC.playBreath) AC.playBreath({ inhale, dur, level, warmth: 0.6 }); };

    /* ---------------- the opening: the technique rises out of the water */
    function optWord(k) {
      const v = cfg[k];
      const label = k === "listen" ? t(`hum.o.listen.${v}`) : t(v ? "hum.o.eyesClosed" : "hum.o.eyesOpen");
      return `<button type="button" class="wv-opt" data-k="${k}"><span>${esc(label)}</span></button>`;
    }
    const listenNote = () => `<p class="wv-tiny hum-note">${esc(typo(t(cfg.listen === "mic" ? "hum.o.micNote" : "hum.o.touchNote")))}</p>`;
    let verseEls = [], rose = new WeakSet(), autoRise = null, userTouched = false;
    function renderVerses() {
      const v = (cls, html) => `<div class="wv ${cls}">${html}</div>`;
      const best = last && last.hums && last.hums.length ? Math.max(...last.hums) : 0;
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || t("hum.kicker")))}</div><h1>${esc(t("rite." + ID))}</h1><p class="wv-sub">${esc(typo(ctx.stepSec ? t("hum.sub").replace(/^\S+ \S+/, `${Math.max(1, Math.round(ctx.stepSec / 60))} ${t("min")}`) : t("hum.sub")))}</p><p class="wv-scrollhint">${esc(typo(t("hum.scroll")))}<i>↓</i></p>`)}
        ${v("", `<p>${esc(typo(t("hum.vs.how")))}</p>`)}
        ${v("", `<p>${esc(typo(t("hum.vs.water")))}</p>`)}
        ${v("", `<p>${esc(typo(t("hum.vs.rings")))}</p>`)}
        ${v("", `<p class="wv-quiet">${esc(typo(t("hum.vs.ears")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(t("hum.vs.safe")))}</p>`)}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(t("hum.o.tapHint")))}</p>
          <p>${esc(t("hum.o.listenLead"))} ${optWord("listen")}</p>
          <p>${optWord("eyes")}</p>${listenNote()}`)}
        ${best ? v("", `<p class="wv-quiet">${esc(typo(t("hum.vs.last", { s: Math.round(best) })))}</p>`) : ""}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(t("hum.vs.ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        ls.set("dsm_hum_cfg", cfg);
        SN.haptic("select");
        const box = b.closest(".wv");
        const tmp = document.createElement("div");
        tmp.innerHTML = optWord(k);
        b.innerHTML = tmp.firstChild.innerHTML;
        if (k === "listen") { const n = box.querySelector(".wv-a .hum-note"); if (n) n.outerHTML = listenNote(); }
        syncUnder(box);
        if (b.animate) b.animate([{ opacity: 0.2, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 420 });
      }));
      ui.verses.querySelectorAll(".wv").forEach((box) => {
        const a = document.createElement("div");
        a.className = "wv-a";
        while (box.firstChild) a.appendChild(box.firstChild);
        box.appendChild(a);
        syncUnder(box);
      });
    }
    function syncUnder(box) {
      let u = box.querySelector(".wv-u");
      if (!u) { u = document.createElement("div"); u.className = "wv-u"; u.setAttribute("aria-hidden", "true"); box.appendChild(u); }
      const a = box.querySelector(".wv-a");
      u.innerHTML = "";
      a.childNodes.forEach((n) => { if (n.nodeType === 1) u.appendChild(n.cloneNode(true)); });
      u.querySelectorAll("button").forEach((b) => b.setAttribute("tabindex", "-1"));
    }
    if (!document.getElementById("whm-wave-svg")) {
      document.body.insertAdjacentHTML("beforeend", `<svg id="whm-wave-svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="whm-wave" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence id="whm-wave-t" type="fractalNoise" baseFrequency="0.008 0.06" numOctaves="1" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    }
    const waveT = document.getElementById("whm-wave-t");
    function mountVerses() {
      renderVerses();
      verseEls = Array.from(ui.verses.querySelectorAll(".wv"));
      ui.verses.scrollTop = 0;
      const stop = () => { userTouched = true; autoRise = null; };
      ["pointerdown", "wheel", "touchstart"].forEach((ev) => ui.verses.addEventListener(ev, stop, { passive: true }));
      const first = verseEls[0];
      autoRise = { from: 0, to: first ? Math.max(0, first.offsetTop - innerHeight * 0.34) : 0, t: 0, dur: 3.2 };
    }
    function styleVerses(dt) {
      if (!verseEls.length) return;
      if (autoRise && !userTouched) {
        autoRise.t += dt;
        ui.verses.scrollTop = autoRise.from + (autoRise.to - autoRise.from) * ease(autoRise.t / autoRise.dur);
        if (autoRise.t >= autoRise.dur) autoRise = null;
      }
      const vh = innerHeight, water = vh * 0.68, air = vh * 0.2;
      if (waveT && Math.floor(clock * 30) % 2 === 0) waveT.setAttribute("baseFrequency", `${(0.008 + Math.sin(clock * 0.7) * 0.002).toFixed(4)} ${(0.06 + Math.sin(clock * 1.1) * 0.012).toFixed(4)}`);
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
          const wp = W.screenToWater(innerWidth * (0.35 + 0.3 * ((i * 0.37) % 1)), Math.max(water + 30, vh * 0.74));
          if (wp) W.ripple(wp[0], wp[1], 0.5);
        }
      }
    }
    function dissolveVerses() {
      verseEls.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        el.animate([{ opacity: el.style.opacity || 1, transform: el.style.transform || "none", filter: el.style.filter || "none" },
          { opacity: 0, transform: "translate3d(0,-40px,0)", filter: "blur(8px)", letterSpacing: ".16em" }],
          { duration: 1100, delay: i * 40, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
      });
      setTimeout(() => { ui.verses.remove(); verseEls = []; }, 1400);
    }
    function renderSetup() {
      mountVerses();
      const go = ctx.stoneEl({ seed: 640, w: 150, h: 84, mineral: "jade", label: t("hum.start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, () => begin(), { delay: 1.6 });
    }

    /* ---------------- time: the story fits the program step, or the natural 5 minutes */
    function makePlan() {
      const total = Math.max(120, ctx.stepSec || 300);
      const k = total / 300;
      return { arrive: Math.max(14, 30 * k), tune: Math.max(30, 60 * k), series: Math.max(50, 180 * k), silence: Math.max(14, 25 * k) };
    }

    /* ---------------- flow */
    async function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      plan = makePlan();
      // ask for the microphone right inside the touch, so iOS/Telegram show their prompt
      if (cfg.listen === "mic" && !earAsked) {
        earAsked = true;
        const p = openEar();
        ear = await p;
        if (!alive) { if (ear) ear.stop(); return; }
        if (!ear) cfg.listen = "touch";
      }
      dissolveVerses();
      ui.ctl.innerHTML = "";
      if (cfg.eyes) ctx.setEyes(true);
      document.documentElement.dataset.riteTap = "1"; // touches reach the water even behind the eyes-closed veil
      AMB.duck(0.18);
      setTimeout(() => { if (!alive) return; ui.center.style.opacity = "1"; toArrive(); }, 900);
      ctx.track("hum_start", { listen: cfg.listen, mic: Boolean(ear) });
    }
    function setPhase(p) { phase = p; e = 0; }
    function toArrive() {
      setPhase("arrive");
      surface(ui.round, t("hum.p.arrive"));
      surface(ui.word, t("hum.arrive"));
      surface(ui.hint, t("hum.arriveHint"));
      bowl(330, 0.9, 0.03);
      setTimeout(() => alive && phase === "arrive" && breath(true, 3.2, 0.35), 1600);
      setTimeout(() => alive && phase === "arrive" && breath(false, 4.6, 0.3), 5000);
    }
    function toTune() {
      setPhase("tune");
      surface(ui.round, t("hum.p.tune"));
      surface(ui.word, t("hum.in"));
      surface(ui.hint, cfg.listen === "mic" ? t("hum.tuneHint") : t("hum.o.touchNote"));
      nextHintAt = 0;
      humOff = clock;
      bowl(262, 0.9, 0.03);
      SN.haptic("light");
    }
    function toSeries() {
      setPhase("series");
      surface(ui.round, t("hum.p.series"));
      surface(ui.hint, t("hum.where"));
      nextHintAt = 14;
      bowl(294, 0.8, 0.026);
      SN.haptic("light");
    }
    function toLast() {
      setPhase("last");
      surface(ui.round, t("hum.p.last"));
      surface(ui.word, t("hum.lastWord"));
      surface(ui.hint, t("hum.lastHint"));
      bowl(220, 1, 0.026);
    }
    function toSilence() {
      setPhase("silence");
      surface(ui.round, t("hum.p.silence"));
      surface(ui.word, t("hum.silence"));
      surface(ui.hint, t("hum.silenceHint"));
      ui.big.textContent = "";
      if (ear) { ear.stop(); ear = null; } // the voice part is over: give the microphone back
    }
    function toAfter() {
      setPhase("after");
      const xs = hums.filter((h) => h.phase !== "tune").map((h) => h.sec);
      const all = xs.length ? xs : hums.map((h) => h.sec);
      const first = all[0] || 0, best = all.length ? Math.max(...all) : 0;
      const n3 = Math.min(3, Math.floor(all.length / 2));
      const avg = (a) => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
      const grew = n3 > 0 && avg(all.slice(-n3)) > avg(all.slice(0, n3)) * 1.1;
      surface(ui.round, "");
      surface(ui.word, t(grew ? "hum.after" : "hum.afterEven"));
      surface(ui.hint, all.length ? t("hum.afterHint", { a: Math.round(first), b: Math.round(best) }) : "");
      if (all.length) {
        history.push({ ts: Date.now(), hums: all.map((s) => Math.round(s * 10) / 10), pitch: Math.round(median(hums.map((h) => h.pitch).filter(Boolean)) || 0), listen: cfg.listen });
        ls.set("dsm_hum_v1", history.slice(-40));
      }
      ctx.track("hum_done", { n: all.length, first: Math.round(first), best: Math.round(best) });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 641, w: 150, h: 88, mineral: "jade", label: ctx.doneLabel || t("hum.done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }
    const median = (a) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

    /* ---------------- a hum begins, lives, ends */
    const voicePhase = () => phase === "tune" || phase === "series" || phase === "last";
    function humBegin() {
      humOn = true; humStart = clock; humT = 0; humPitches = [];
      rings.push({ r: 0, sec: 0, born: clock, live: true, pitch: 0, a: 1, tune: phase === "tune" });
      if (rings.length > 24) rings.shift();
      surface(ui.word, t("hum.mmm"));
      if (phase === "tune" && !tuneFound && ear) surface(ui.hint, t("hum.tuneHint"));
    }
    function humEnd() {
      humOn = false;
      const sec = clock - humStart;
      const ring = rings[rings.length - 1];
      if (sec < 1.2) { if (ring && ring.live) rings.pop(); surface(ui.word, t("hum.in")); return; } // a cough, a word: not a hum
      const pitch = median(humPitches);
      if (ring) { ring.live = false; ring.sec = sec; ring.pitch = pitch; }
      hums.push({ sec, pitch, phase });
      SN.haptic("soft");
      const wp = humCenter();
      W.ripple(wp[0], wp[1], 0.5 + Math.min(1.2, sec / 12));
      ui.big.textContent = "";
      if (phase === "tune") {
        // a hum that trembled (pitch wanders) → one step higher; a steady one → that's the tone
        const jit = jitter(humPitches);
        if (cfg.listen === "mic" && humPitches.length > 6 && jit > 0.03) surface(ui.hint, t("hum.shaky"));
        else if (cfg.listen === "mic" && humPitches.length > 6 && !tuneFound) { tuneFound = true; surface(ui.hint, t("hum.tuneFound")); }
      }
      if (phase === "last") { toSilence(); return; }
      surface(ui.word, t("hum.in"));
      if (phase === "series") {
        const n = hums.filter((h) => h.phase === "series").length;
        surface(ui.round, `${t("hum.p.series")} · ${t("hum.n", { n })}`);
        if (e >= plan.series || n >= 15) toLast();
      } else if (phase === "tune" && e >= plan.tune && hums.length >= 2) toSeries();
    }
    const jitter = (ps) => { if (ps.length < 4) return 0; let s = 0; for (let i = 1; i < ps.length; i++) s += Math.min(0.12, Math.abs(Math.log2(ps[i] / ps[i - 1]))); return s / (ps.length - 1); };

    /* ---------------- touch: the finger on the water is the hum when there is no microphone */
    const onDown = (ev) => {
      if (!voicePhase() || (ev.target.closest && ev.target.closest(".rite-x, .stone, button"))) return;
      finger = true; fingerXY = [ev.clientX, ev.clientY];
    };
    const onUp = () => { finger = false; };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);

    /* ---------------- the water answers */
    const humCenter = () => [0, 6.2];
    const rings = [];
    let lightY = 0.55, voiceLv = 0, pitchU = 0.4;
    function drawRings(dt) {
      fitCanvas();
      g2.clearRect(0, 0, innerWidth, innerHeight);
      if (!rings.length) return;
      const [cx, cz] = humCenter();
      g2.globalCompositeOperation = "lighter";
      const day = W.daylight();
      for (let i = 0; i < rings.length; i++) {
        const R = rings[i];
        // a living ring grows with the exhale; a finished one settles to its size (radius ∝ seconds)
        const target = 0.25 + (R.live ? clock - R.born : R.sec) * 0.095;
        R.r += (Math.min(target, 3.6) - R.r) * (1 - Math.exp(-dt * (R.live ? 6 : 2.5)));
        const age = clock - R.born;
        const newest = i === rings.length - 1;
        const fade = Math.max(0.25, 1 - (rings.length - 1 - i) * 0.06);
        const alpha = (R.tune ? 0.4 : 0.7) * fade * Math.min(1, age * 2) * (newest ? 1 : 0.7);
        const warm = R.live ? 1 : 0.6;
        g2.beginPath();
        const segs = 120;
        let first = true;
        for (let s = 0; s <= segs; s++) {
          const a = (s / segs) * Math.PI * 2;
          const wob = 1 + 0.012 * Math.sin(a * 5 + clock * 0.9 + i) + (R.live ? voiceLv * 0.02 * Math.sin(a * 23 - clock * 14) : 0);
          const p = W.waterToScreen(cx + Math.cos(a) * R.r * wob, 0, cz + Math.sin(a) * R.r * wob);
          if (!p) { first = true; continue; }
          if (first) { g2.moveTo(p[0], p[1]); first = false; } else g2.lineTo(p[0], p[1]);
        }
        const near = W.waterToScreen(cx, 0, cz - R.r), far = W.waterToScreen(cx, 0, cz + R.r);
        const thick = near && far ? Math.max(0.6, Math.min(2.4, (near[1] - far[1]) / 60)) : 1;
        const col = day > 0.5 ? [255, 250, 236] : [255, 214 + 30 * (1 - warm), 160 + 60 * (1 - warm)];
        g2.strokeStyle = `rgba(${col[0]},${col[1] | 0},${col[2] | 0},${(alpha * 0.07).toFixed(3)})`;
        g2.lineWidth = thick * 4;
        g2.stroke();
        g2.strokeStyle = `rgba(${col[0]},${col[1] | 0},${col[2] | 0},${(alpha * 0.3).toFixed(3)})`;
        g2.lineWidth = thick * 0.7;
        g2.stroke();
      }
      g2.globalCompositeOperation = "source-over";
    }

    /* ---------------- per frame */
    let notHeardShown = false;
    const frame = (dt) => {
      if (!alive) return;
      clock += dt;
      if (phase === "setup") { styleVerses(dt); W.set("chop", 0.1); drawRings(dt); return; }
      e += dt;
      ctx.addTime(dt);
      const day = W.daylight();
      // the ear and the finger
      let heard = false, lv = 0;
      if (ear && voicePhase()) {
        ear.read();
        if (clock > cueQuiet && ear.voiced && ear.level > 0.05) { heard = true; lv = ear.level; }
        else if (humOn && ear.level > 0.04 && clock - humOff < 0.25) { heard = true; lv = ear.level; } // bridge tiny dropouts
      }
      if (finger && voicePhase()) { heard = true; lv = Math.max(lv, 0.55); }
      if (heard) humOff = clock;
      if (voicePhase()) {
        if (heard && !humOn) { humT += dt; if (humT > 0.18) humBegin(); }
        else if (!heard && !humOn) humT = 0;
        if (humOn && !heard && clock - humOff > 0.4) humEnd();
      }
      if (humOn && ear && ear.voiced && ear.raw) { humPitches.push(ear.raw); ear.raw = 0; }
      // the water picks the voice up quickly and calms down slowly after it
      const vt = humOn ? Math.max(lv, 0.3) : 0;
      voiceLv += (vt - voiceLv) * (1 - Math.exp(-dt * (vt > voiceLv ? 6 : 1.6)));
      // tone → light height and wave length: 80 Hz low and warm, 260 Hz higher and paler
      if (humOn && ear && ear.pitch) pitchU += (clamp01(Math.log2(ear.pitch / 80) / 1.7) - pitchU) * (1 - Math.exp(-dt * 4));
      const [cx, cz] = humCenter();
      lightY += ((humOn ? 0.28 + pitchU * 0.75 : 0.62) - lightY) * (1 - Math.exp(-dt * 2));
      W.set("hum", [cx, cz, voiceLv * 1.1, 3.2 + pitchU * 9]);
      W.set("orb", [cx, lightY, cz, 0.07 + voiceLv * 0.04]);
      W.set("orbCol", [1, 0.74 + pitchU * 0.16, 0.46 + pitchU * 0.3, (0.45 + voiceLv * 1.5) * (1 - day * 0.35)]);
      W.set("tint", [0.86, 0.9, 1.06, 0.16 + (phase === "silence" || phase === "after" ? 0.08 : 0)]);
      W.set("chop", phase === "silence" || phase === "after" ? 0.02 : 0.08);
      W.set("wind", 0.08); W.set("mist", 0.16); W.set("rain", 0); W.set("snow", 0);
      if (humOn) ui.big.textContent = String(Math.floor(clock - humStart));
      // phases by time (a running exhale is never cut)
      if (phase === "arrive") { if (e >= plan.arrive) toTune(); }
      else if (phase === "tune") { if (!humOn && e >= plan.tune + 20) toSeries(); }
      else if (phase === "series") {
        if (!humOn && e >= nextHintAt && nextHintAt) {
          const A = ["hum.a.lips", "hum.a.fade", "hum.a.chest", "hum.a.nopush", "hum.a.head", "hum.a.miss"];
          surface(ui.hint, t(A[anchorIdx++ % A.length]));
          nextHintAt = e + 24;
        }
        if (!humOn && e >= plan.series + 25) toLast();
      } else if (phase === "last") { if (!humOn && e > 30) toSilence(); }
      else if (phase === "silence") { if (e >= plan.silence) toAfter(); }
      // no voice for a while: offer the finger
      if (voicePhase() && !humOn && !notHeardShown && clock - Math.max(humOff, 0) > 18 && e > 16) {
        notHeardShown = true;
        surface(ui.hint, t(ear ? "hum.notHeard" : "hum.noMic"));
      }
      drawRings(dt);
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
      if (ear) { ear.stop(); ear = null; }
      cv.remove();
      W.set("hum", [0, 7, 0, 6]);
      W.set("tint", [1, 1, 1, 0]);
      W.set("orbCol", [1, 0.86, 0.66, 0]);
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (!alive) return;
      cleanup();
      ctx.finish(Boolean(completed) && hums.length > 0);
    }
    renderSetup();
    return { destroy: cleanup };
  });
})();
