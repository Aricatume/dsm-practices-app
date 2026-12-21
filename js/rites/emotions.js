/* Rite: naming emotions (catalog: nazyvanie-emocij) — «words on the evening water».
 * Affect labeling (Lieberman et al., 2007; Hariri et al., 2000): putting a feeling into a precise word
 * dampens the amygdala's response. The scene makes that literal and quiet:
 *   an unnamed feeling is ripple; words drift across your water like leaves on a slow current;
 *   touch the ones that answer inside you — a word lifts off the water and hangs in the air in front of you;
 *   the body lies along the lake (face at the horizon, feet at you): touch where it lives, warm light gathers there;
 *   strength 0–10 is the water itself: slide a finger, 0 is a mirror, 10 is a storm;
 *   at the end the named words settle back on the water and it stills by itself — nothing to change, only named.
 * No frames, no panels: every choice is a word on the water. Stones only for begin / next / quiet / done.
 * Journal stays on the device (dsm_emo_v1); the strength feeds the app's own before/after "inner water". */
(function () {
  "use strict";
  const ID = "nazyvanie-emocij";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };

  /* ---------- words: ru and en in full, other languages fall back to English */
  const TX = {
    ru: {
      kicker: "две минуты · слова по воде",
      o1: "Слова поплывут по воде, как листья.",
      o2: "Коснись тех, что откликаются в тебе. Точнее, чем «плохо» или «нормально».",
      o3: "Потом найдёшь, где чувство живёт в теле и насколько оно сильное.",
      begin: "Начать", last: "В прошлый раз",
      stop: "Остановись.", stopHint: "Один медленный выдох. Почувствуй опору под собой.",
      ask: "Что я чувствую прямо сейчас?", askHint: "Не отвечай сразу. Послушай, что всплывёт первым.",
      pick: "Коснись слов, которые откликаются", pickHint: "До трёх. Можно одно.",
      more: "Ещё, если есть", back: "Коснись слова в воздухе, чтобы вернуть его в воду",
      stuck: "Слова не идут? Перебирай по кругу: злость? грусть? страх? стыд? радость?",
      stuck2: "«Пусто», «ровно», «тихо» — это тоже состояния, и у них есть имя.",
      next: "Дальше", quiet: "Сейчас тихо",
      where: "Где это живёт в теле?", whereHint: "Коснись места. Лицо у горизонта, ноги у тебя.",
      what: "Какое оно?", whatHint: "Только отметь. Ничего не меняй.",
      how: "Насколько сильно?", howHint: "Веди пальцем по воде вверх или вниз", dunno: "Не знаю",
      let: "Ничего не делай с чувством.", letHint: "Оно просто названо. Один спокойный вдох и выдох.",
      quietLet: "Сейчас тихо.", quietLetHint: "Это тоже состояние. Ничего выжимать не нужно.",
      done: "Готово", of10: "из 10",
    },
    en: {
      kicker: "two minutes · words on the water",
      o1: "Words will drift across the water, like leaves.",
      o2: "Touch the ones that answer inside you. More precise than “bad” or “fine”.",
      o3: "Then you’ll find where the feeling lives in the body, and how strong it is.",
      begin: "Begin", last: "Last time",
      stop: "Pause.", stopHint: "One slow breath out. Feel what holds you up.",
      ask: "What am I feeling right now?", askHint: "Don’t answer yet. Listen for what surfaces first.",
      pick: "Touch the words that answer", pickHint: "Up to three. One is enough.",
      more: "More, if there is", back: "Touch a word in the air to give it back to the water",
      stuck: "No words come? Go round: anger? sadness? fear? shame? joy?",
      stuck2: "“Empty”, “flat”, “quiet” are states too, and they have names.",
      next: "Next", quiet: "Quiet now",
      where: "Where does it live in the body?", whereHint: "Touch the place. Face at the horizon, feet at you.",
      what: "What is it like?", whatHint: "Just notice. Change nothing.",
      how: "How strong?", howHint: "Slide a finger up or down the water", dunno: "Not sure",
      let: "Do nothing with the feeling.", letHint: "It is simply named. One calm breath in and out.",
      quietLet: "Quiet now.", quietLetHint: "That is a state too. Nothing to squeeze out.",
      done: "Done", of10: "of 10",
    },
  };
  // families: the broad word first, then the precise ones (round-robin, so the stream "goes round" like the original)
  const LEX = {
    ru: {
      fam: [
        ["злость", "раздражение", "досада", "обида", "нетерпение", "возмущение"],
        ["грусть", "печаль", "тоска", "разочарование", "одиночество", "сожаление"],
        ["страх", "тревога", "беспокойство", "растерянность", "напряжение", "неуверенность"],
        ["стыд", "неловкость", "вина", "смущение"],
        ["радость", "облегчение", "благодарность", "нежность", "лёгкость", "азарт"],
        ["интерес", "любопытство", "предвкушение", "воодушевление"],
        ["усталость", "опустошённость", "вялость", "перегруз"],
        ["спокойствие", "тихо", "ровно", "пусто", "скука"],
      ],
      zones: [["лицо", "в лице"], ["челюсть", "в челюсти"], ["горло", "в горле"], ["плечи", "в плечах"], ["грудь", "в груди"],
        ["живот", "в животе"], ["руки", "в руках"], ["ноги", "в ногах"], ["всё тело", "во всём теле"]],
      qual: ["сжатие", "давление", "тепло", "холод", "тяжесть", "дрожь", "ком", "пустота", "покалывание", "жар"],
    },
    en: {
      fam: [
        ["anger", "irritation", "annoyance", "resentment", "impatience", "indignation"],
        ["sadness", "sorrow", "longing", "disappointment", "loneliness", "regret"],
        ["fear", "anxiety", "worry", "confusion", "tension", "insecurity"],
        ["shame", "awkwardness", "guilt", "embarrassment"],
        ["joy", "relief", "gratitude", "tenderness", "lightness", "excitement"],
        ["interest", "curiosity", "anticipation", "enthusiasm"],
        ["tiredness", "emptiness", "sluggishness", "overload"],
        ["calm", "quiet", "flat", "empty", "boredom"],
      ],
      zones: [["face", "in the face"], ["jaw", "in the jaw"], ["throat", "in the throat"], ["shoulders", "in the shoulders"], ["chest", "in the chest"],
        ["belly", "in the belly"], ["hands", "in the hands"], ["legs", "in the legs"], ["whole body", "all through the body"]],
      qual: ["tightness", "pressure", "warmth", "cold", "heaviness", "trembling", "a lump", "hollowness", "tingling", "heat"],
    },
  };

  const CSS = `
.rite-emo { padding-left: 0; padding-right: 0; touch-action: none; }
.rite-emo .emo-cv { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none !important; z-index: 1; }
.rite-emo .emo-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; padding: 0 16px; }
.rite-emo .emo-kicker { font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-emo .rite-center { top: calc(58px + var(--safe-t, 0px)); z-index: 2; padding: 0 18px; }
.rite-emo .rite-word { margin-top: 0; font-family: var(--serif); font-size: clamp(21px, 5.6vw, 27px); line-height: 1.25; }
.rite-emo .rite-hint { font-size: 14px; margin-top: 8px; }
.rite-emo .emo-num { font-family: var(--serif); font-weight: 300; font-size: clamp(48px, 13vw, 72px); line-height: 1; margin-top: 4px; color: var(--ink); text-shadow: 0 2px 24px rgba(0,0,0,.3); font-variant-numeric: tabular-nums; min-height: 0; }
.rite-emo .emo-num small { display: block; font-family: inherit; font-size: 13px; color: var(--ink-faint); margin-top: 4px; letter-spacing: .04em; }
.rite-emo .emo-sum { font-family: var(--serif); font-size: clamp(19px, 5vw, 23px); line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); margin-top: 14px; }
.rite-emo .emo-sum small { display: block; font-family: inherit; font-size: 13px; color: var(--ink-faint); margin-top: 8px; }
.rite-emo .emo-foot { position: absolute; left: 0; right: 0; bottom: calc(14px + var(--safe-b, 0px)); z-index: 4; display: flex; flex-direction: column; align-items: center; gap: 6px; pointer-events: none; }
.rite-emo .emo-foot > * { pointer-events: auto; }
.rite-emo .emo-fhint { font-size: 13px; color: var(--ink-soft); text-shadow: var(--shadow-text); text-align: center; padding: 0 24px; min-height: 1.3em; pointer-events: none !important; }
.rite-emo .emo-foot .ctl { display: flex; gap: 14px; justify-content: center; align-items: flex-end; min-height: 90px; }
.rite-emo .emo-open { position: absolute; left: 0; right: 0; top: 20%; text-align: center; pointer-events: none; z-index: 2; padding: 0 26px; }
.rite-emo .emo-open h1 { font-family: var(--serif); font-weight: 400; font-size: clamp(30px, 8.4vw, 44px); margin: 6px 0 0; color: var(--ink); text-shadow: var(--shadow-text); }
.rite-emo .emo-open .kicker { margin-top: 0; }
.rite-emo .emo-open p { font-family: var(--serif); font-size: clamp(16px, 4.4vw, 19px); line-height: 1.45; color: var(--ink); text-shadow: var(--shadow-text); margin: 14px auto 0; max-width: 23em; }
.rite-emo .emo-open p.q { font-family: inherit; font-size: 13px; color: var(--ink-faint); }
@media (max-height: 700px) { .rite-emo .emo-open { top: 15%; } .rite-emo .emo-open p { margin-top: 10px; } }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = String(ctx.lang || "en").slice(0, 2);
    const TT = window.DSMi18n.riteText(ID, TX, lang);
    const L = (k) => (TT[k] != null ? TT[k] : TX.en[k]);
    const lex = window.DSMi18n.riteText(ID + ".lex", LEX, lang);
    const history = ls.get("dsm_emo_v1", []);
    const prev = history[history.length - 1];
    let alive = true, ended = false, phase = "open", pe = 0, clock = 0, starting = false;

    if (!document.getElementById("emo-css")) document.head.insertAdjacentHTML("beforeend", `<style id="emo-css">${CSS}</style>`);
    scr.classList.add("rite", "rite-emo");
    scr.insertAdjacentHTML("beforeend", `
      <canvas class="emo-cv"></canvas>
      <div class="emo-top layer">
        <div class="emo-kicker">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="emo-open"></div>
      <div class="rite-center" style="opacity:0">
        <div class="rite-word"></div>
        <div class="emo-num"></div>
        <div class="rite-hint"></div>
        <div class="emo-sum"></div>
      </div>
      <div class="emo-foot"><div class="emo-fhint"></div><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { cv: $(".emo-cv"), word: $(".rite-word"), hint: $(".rite-hint"), num: $(".emo-num"), sum: $(".emo-sum"), center: $(".rite-center"), open: $(".emo-open"), fhint: $(".emo-fhint"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));
    const g = ui.cv.getContext("2d");

    /* ---------- text that surfaces from below and evaporates upward (same motion as Wim Hof) */
    function surface(el, text) {
      text = text || "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      const inn = () => { el.textContent = text; if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 700, easing: "cubic-bezier(.2,.7,.2,1)" }); };
      if (!el.textContent || !el.animate) return inn();
      const out = el.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-12px) scale(1.03)", filter: "blur(5px)" }], { duration: 340, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => { if (!alive || el.dataset.t !== text) return; out.cancel(); inn(); };
    }

    /* ---------- sound: a water drop for each touched word, soft breath at the edges, bowl at the end */
    let dctx = null;
    function drop(pitch = 1, gain = 0.05) {
      if (!ctx.soundOn()) return;
      try {
        if (!dctx) dctx = (AC && AC.getContext && AC.getContext()) || new (window.AudioContext || window.webkitAudioContext)();
        if (dctx.state !== "running") dctx.resume();
        const n = dctx.currentTime;
        // a falling drop: a short sine whose pitch rises as the bubble closes, then a tiny lower plop
        const o = dctx.createOscillator(), gn = dctx.createGain(), f = dctx.createBiquadFilter();
        f.type = "lowpass"; f.frequency.value = 2600;
        o.type = "sine";
        o.frequency.setValueAtTime(620 * pitch, n);
        o.frequency.exponentialRampToValueAtTime(1350 * pitch, n + 0.07);
        gn.gain.setValueAtTime(0.0001, n);
        gn.gain.exponentialRampToValueAtTime(gain, n + 0.008);
        gn.gain.exponentialRampToValueAtTime(0.0001, n + 0.16);
        o.connect(f); f.connect(gn); gn.connect(dctx.destination);
        o.start(n); o.stop(n + 0.2);
        const o2 = dctx.createOscillator(), g2 = dctx.createGain();
        o2.type = "sine";
        o2.frequency.setValueAtTime(240 * pitch, n + 0.05);
        o2.frequency.exponentialRampToValueAtTime(140 * pitch, n + 0.3);
        g2.gain.setValueAtTime(0.0001, n + 0.05);
        g2.gain.exponentialRampToValueAtTime(gain * 0.5, n + 0.07);
        g2.gain.exponentialRampToValueAtTime(0.0001, n + 0.34);
        o2.connect(g2); g2.connect(dctx.destination);
        o2.start(n + 0.05); o2.stop(n + 0.36);
      } catch (_) {}
    }
    const breath = (inhale, dur, level = 0.4) => {
      if (!ctx.soundOn() || !AC) return;
      if (AC.playBreath) AC.playBreath({ inhale, dur, level, warmth: 0.6 });
      else if (AC.playBreathGlide) AC.playBreathGlide(inhale ? 220 : 300, inhale ? 300 : 220, dur, 0.02);
    };
    const bowl = (f, d, gn) => { if (ctx.soundOn() && AC && AC.playCue) AC.playCue(f, d, gn); };

    /* ---------- canvas: words float on the water with their reflection, real leaves drift with them */
    let dpr = 1, VW = innerWidth, VH = innerHeight;
    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      VW = innerWidth; VH = innerHeight;
      ui.cv.width = Math.round(VW * dpr); ui.cv.height = Math.round(VH * dpr);
    }
    resize();
    addEventListener("resize", resize);
    const cs = getComputedStyle(document.documentElement);
    const SERIF = (cs.getPropertyValue("--serif") || "Georgia, serif").trim();
    function inkScheme() {
      const ink = (getComputedStyle(document.documentElement).getPropertyValue("--ink") || "#f4f8fb").trim();
      const m = ink.match(/^#?([0-9a-f]{6})$/i);
      const lum = m ? (parseInt(m[1].slice(0, 2), 16) * 0.3 + parseInt(m[1].slice(2, 4), 16) * 0.59 + parseInt(m[1].slice(4, 6), 16) * 0.11) / 255 : 0.9;
      const dark = lum > 0.5; // light ink = the dark (evening / night) look
      return dark
        ? { ink, shadow: "rgba(0,12,26,.62)", warm: "#ffe4bd", warmGlow: "rgba(255,170,80,.55)", glint: "255,255,255" }
        : { ink, shadow: "rgba(255,255,255,.85)", warm: "#4a2a0c", warmGlow: "rgba(255,214,150,.95)", glint: "255,255,255" };
    }
    let scheme = inkScheme();
    const spriteCache = new Map();
    function sprite(text, px, warm) {
      const key = `${text}|${px}|${warm ? 1 : 0}|${dpr}|${scheme.ink}`;
      if (spriteCache.has(key)) return spriteCache.get(key);
      const c = document.createElement("canvas");
      const x = c.getContext("2d");
      const fs = px * dpr;
      const font = `${warm ? 500 : 400} ${fs}px ${SERIF}`;
      x.font = font;
      const w = x.measureText(text).width;
      const pad = Math.ceil(fs * 0.55);
      c.width = Math.ceil(w + pad * 2); c.height = Math.ceil(fs * 1.35 + pad * 2);
      x.font = font; x.textAlign = "center"; x.textBaseline = "alphabetic";
      const by = pad + fs * 1.02;
      x.shadowColor = warm ? scheme.warmGlow : scheme.shadow;
      x.shadowBlur = fs * (warm ? 0.7 : 0.45);
      x.fillStyle = warm ? scheme.warm : scheme.ink;
      x.fillText(text, c.width / 2, by);
      x.shadowBlur = fs * 0.12;
      x.fillText(text, c.width / 2, by);
      const s = { c, w: c.width / dpr, h: c.height / dpr, base: by / dpr, tw: w / dpr };
      spriteCache.set(key, s);
      return s;
    }
    // a leaf: drawn once per kind (birch, willow, maple-ish), translucent, with veins and a soft edge
    const LEAF_COL = [["#d9a441", "#a86a1f"], ["#c9822f", "#8a4a19"], ["#b8b24a", "#7d7a24"], ["#9fae55", "#5f6f2c"], ["#d46e3a", "#8f3c1c"]];
    const leafSprites = LEAF_COL.map(([a, b], i) => {
      const c = document.createElement("canvas");
      const s = 64; c.width = s * 2; c.height = s;
      const x = c.getContext("2d");
      const long = i % 2 === 0 ? 0.9 : 0.62;
      x.translate(s * 0.1, s / 2);
      const Lx = s * 1.75 * long, Hh = s * (i % 2 === 0 ? 0.2 : 0.3);
      x.beginPath();
      x.moveTo(0, 0);
      x.bezierCurveTo(Lx * 0.25, -Hh * 1.25, Lx * 0.7, -Hh * 1.05, Lx, 0);
      x.bezierCurveTo(Lx * 0.7, Hh * 1.05, Lx * 0.25, Hh * 1.25, 0, 0);
      const gr = x.createLinearGradient(0, -Hh, 0, Hh);
      gr.addColorStop(0, a); gr.addColorStop(1, b);
      x.fillStyle = gr; x.globalAlpha = 0.92; x.fill();
      x.globalAlpha = 0.35; x.strokeStyle = "#fff3d0"; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Lx * 0.5, -Hh * 0.08, Lx * 0.98, 0); x.stroke();
      x.lineWidth = 0.7; x.globalAlpha = 0.22;
      for (let k = 1; k < 6; k++) {
        const px = Lx * k / 6.5;
        x.beginPath(); x.moveTo(px, 0); x.lineTo(px + Lx * 0.08, -Hh * 0.75 * Math.sin(Math.PI * k / 6.5)); x.stroke();
        x.beginPath(); x.moveTo(px, 0); x.lineTo(px + Lx * 0.08, Hh * 0.75 * Math.sin(Math.PI * k / 6.5)); x.stroke();
      }
      // stem
      x.globalAlpha = 0.8; x.strokeStyle = b; x.lineWidth = 1.6;
      x.beginPath(); x.moveTo(0, 0); x.lineTo(-s * 0.08, s * 0.02); x.stroke();
      return { c, w: s * 2, h: s };
    });

    /* ---------- layout of the lake on this screen */
    const FOOT = 118; // stones + gesture hint
    function lake() {
      const hy = clamp(W.horizonY ? W.horizonY() : VH * 0.33, VH * 0.18, VH * 0.5);
      const top = hy + Math.max(26, VH * 0.045);
      const bot = VH - FOOT - 20;
      return { hy, top, bot, span: Math.max(80, bot - top) };
    }
    const rowsFor = (lk) => (lk.span > 300 ? [0.06, 0.33, 0.62, 0.94] : lk.span > 200 ? [0.08, 0.5, 0.94] : [0.15, 0.9]);
    const depthScale = (d) => 0.74 + d * 0.42;
    const basePx = () => clamp(VW / 17, 19, 28);
    const gapPx = () => 46 + Math.max(0, VW - 420) * 0.14; // wide screens: a calm, sparse current, not a wall of words

    /* ---------- the stream */
    let items = [];   // floating words: {text,key,kind,row,d,x,y,sp,a,st,t,ph,...}
    let leaves = [];
    let held = [];    // picked feelings, in the air
    let queue = [], qi = 0, streamOn = false, streamKind = "feel";
    function buildFeelQueue() {
      const fam = lex.fam;
      const q = fam.map((f, i) => ({ text: f[0], fam: i }));
      const maxLen = Math.max(...fam.map((f) => f.length));
      for (let k = 1; k < maxLen; k++) fam.forEach((f, i) => { if (f[k]) q.push({ text: f[k], fam: i }); });
      return q;
    }
    function nextWord() {
      for (let n = 0; n < queue.length; n++) {
        const w = queue[qi % queue.length]; qi++;
        if (items.some((it) => it.text === w.text) || held.some((h) => h.text === w.text)) continue;
        return w;
      }
      return null;
    }
    function spawn(rowIdx, x, rising) {
      const lk = lake(), rows = rowsFor(lk);
      const w = nextWord();
      if (!w) return null;
      const d = rows[rowIdx];
      const s = depthScale(d);
      // keep the row that runs through the warm light clear, so the place stays readable
      if (streamKind === "qual" && glow && Math.abs(lerp(lk.top, lk.bot, d) - glow.y) < 34) return null;
      const sp = sprite(w.text, Math.round(basePx() * s), false);
      const it = { text: w.text, fam: w.fam, kind: streamKind, row: rowIdx, d, s, sp, x: x != null ? x : -sp.tw / 2 - 30 - Math.random() * 30, a: rising ? 0 : 1, st: "float", t: 0, ph: Math.random() * 6.28, rise: rising ? 1 : 0 };
      items.push(it);
      return it;
    }
    function fillStream() {
      const lk = lake(), rows = rowsFor(lk);
      rows.forEach((d, r) => {
        let x = 30 + Math.random() * 40 + (r % 2) * 50;
        while (x < VW - 40) {
          const it = spawn(r, x, true);
          if (!it) return;
          it.x = x + it.sp.tw / 2;
          x += it.sp.tw + gapPx() + Math.random() * 60;
        }
      });
    }
    function leafSpawn(initial) {
      const lk = lake();
      const d = Math.random();
      leaves.push({ k: Math.floor(Math.random() * leafSprites.length), d, x: initial ? Math.random() * VW : -40, y: lerp(lk.top, lk.bot, d) + (Math.random() - 0.5) * 24, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.25, s: 0.22 + d * 0.22, ph: Math.random() * 6.28 });
    }
    function speedOf(d) { return (9 + d * 15) * Math.pow(VW / 390, 0.35); }

    /* ---------- drawing */
    function drawFloating(sp, x, y, a, s, t, ph, lift) {
      // y = the waterline under the word. lift = how far it has risen off the surface (px)
      const bob = Math.sin(t * 1.05 + ph) * 1.3 * s;
      const yy = y + bob - lift;
      const dw = sp.w, dh = sp.h;
      const top = yy - sp.base;
      // reflection: the word upside down in the water, broken into wavering slices, fading as it lifts
      const ra = a * 0.3 * clamp(1 - lift / 40, 0, 1);
      if (ra > 0.01) {
        // mirror around the waterline, cut into thin bands that waver independently (like a real surface)
        const src = sp.c, baseD = Math.floor(sp.base * dpr);
        const bands = 9, bh = Math.ceil(baseD / bands);
        for (let i = 0; i < bands; i++) {
          const sy0 = baseD - (i + 1) * bh; // band i = i-th band above the baseline in the sprite
          if (sy0 + bh <= 0) break;
          const off = Math.sin(t * 2.1 + i * 0.9 + ph) * (0.6 + i * 0.45) * s;
          g.globalAlpha = ra * Math.pow(1 - i / bands, 1.3);
          const dy = y + bob * 0.4 + 3 + lift * 0.4 + (i * bh) / dpr;
          g.save();
          g.translate(x + off, dy + bh / dpr);
          g.scale(1, -1);
          g.drawImage(src, 0, Math.max(0, sy0), src.width, bh, -dw / 2, 0, dw, bh / dpr);
          g.restore();
        }
      }
      // where the word touches the water: a thin bright meniscus and a soft dark under it
      const ca = a * clamp(1 - lift / 18, 0, 1);
      if (ca > 0.01) {
        g.globalAlpha = ca * 0.16;
        g.fillStyle = "rgba(0,10,20,1)";
        g.beginPath(); g.ellipse(x, y + bob + 3, sp.tw * 0.52, 3.2 * s, 0, 0, 6.283); g.fill();
        g.globalAlpha = ca * 0.22;
        g.strokeStyle = `rgba(${scheme.glint},1)`;
        g.lineWidth = 0.8;
        g.beginPath(); g.ellipse(x, y + bob + 1.5, sp.tw * 0.55, 2.6 * s, 0, 0.15, 3.0); g.stroke();
      }
      g.globalAlpha = a;
      g.drawImage(sp.c, x - dw / 2, top, dw, dh);
      g.globalAlpha = 1;
    }
    function drawLeaf(lf, t) {
      const sp = leafSprites[lf.k];
      const bob = Math.sin(t * 0.9 + lf.ph) * 1.2;
      const sx = lf.s, sy = lf.s * (0.38 + lf.d * 0.12); // seen at a grazing angle: flattened
      g.save();
      g.translate(lf.x, lf.y + bob);
      // shadow on the water
      g.globalAlpha = 0.18; g.scale(sx, sy * 1.0); g.rotate(lf.r);
      g.drawImage(sp.c, -sp.w * 0.45, -sp.h / 2 + 7, sp.w, sp.h);
      g.restore();
      g.save();
      g.translate(lf.x, lf.y + bob);
      g.scale(sx, sy); g.rotate(lf.r);
      g.globalAlpha = 0.85;
      g.drawImage(sp.c, -sp.w * 0.45, -sp.h / 2, sp.w, sp.h);
      g.restore();
      g.globalAlpha = 1;
    }
    let glow = null; // warm light where the feeling lives: {x,y,s,a}
    function drawGlow(t) {
      if (!glow || glow.a < 0.01) return;
      const pul = 1 + Math.sin(t * 1.3) * 0.06;
      const rx = 110 * glow.s * pul, ry = 26 * glow.s * pul;
      g.save();
      g.globalCompositeOperation = "lighter";
      g.translate(glow.x, glow.y);
      g.scale(1, ry / rx);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      gr.addColorStop(0, `rgba(255,196,120,${0.42 * glow.a})`);
      gr.addColorStop(0.35, `rgba(255,160,80,${0.2 * glow.a})`);
      gr.addColorStop(1, "rgba(255,140,60,0)");
      g.fillStyle = gr;
      g.beginPath(); g.arc(0, 0, rx, 0, 6.283); g.fill();
      g.restore();
    }

    /* ---------- held words in the air, in front of you */
    function slotPos(i, n) {
      const lk = lake();
      const y = Math.max(lk.hy - 26, 150);
      const gap = 18;
      const ws = held.map((h) => h.spW.tw);
      const total = ws.reduce((a, b) => a + b, 0) + gap * (n - 1);
      let x = VW / 2 - total / 2;
      for (let k = 0; k < i; k++) x += ws[k] + gap;
      return [x + ws[i] / 2, y];
    }
    function heldPx() { return Math.round(clamp(VW / 16, 19, 25)); }
    function relayoutHeld() {
      // three words must fit across the screen: shrink if needed
      let px = heldPx();
      for (let tries = 0; tries < 6; tries++) {
        held.forEach((h) => { h.spW = sprite(h.text, px, true); });
        const tot = held.reduce((a, h) => a + h.spW.tw, 0) + 18 * (held.length - 1);
        if (tot < VW - 36) break;
        px -= 2;
      }
      held.forEach((h, i) => { const [x, y] = slotPos(i, held.length); h.tx = x; h.ty = y; });
    }
    function pick(it) {
      if (held.length >= 3 || it.st !== "float") return;
      it.st = "gone";
      items = items.filter((x) => x !== it);
      const h = { text: it.text, fam: it.fam, x: it.x, y: it.y, fx: it.x, fy: it.y, s0: it.s, t: 0, st: "lift", ph: it.ph, sp0: it.sp };
      held.push(h);
      relayoutHeld();
      held.forEach((o) => { if (o !== h && o.st === "held") { o.fx = o.x; o.fy = o.y; o.t = 0; o.st = "slide"; } });
      K_ripple(it.x, it.y, 0.9);
      drop(1 + held.length * 0.08, 0.05);
      SN.haptic("light");
      ctx.track("emo_pick", { n: held.length });
      onPicked();
    }
    function unpick(h) {
      if (h.st !== "held" && h.st !== "slide") return;
      held = held.filter((x) => x !== h);
      relayoutHeld();
      held.forEach((o) => { o.fx = o.x; o.fy = o.y; o.t = 0; o.st = "slide"; });
      // it falls back to the water and drifts on with the current
      const lk = lake(), rows = rowsFor(lk);
      const r = Math.floor(Math.random() * rows.length);
      const d = rows[r], s = depthScale(d);
      items.push({ text: h.text, fam: h.fam, kind: "feel", row: r, d, s, sp: sprite(h.text, Math.round(basePx() * s), false), x: h.x, y: h.y, a: 1, st: "fall", t: 0, ph: h.ph, fy: h.y, ty: lerp(lk.top, lk.bot, d), rise: 0 });
      SN.haptic("soft");
      drop(0.8, 0.035);
      onPicked();
    }
    function K_ripple(x, y, amp) {
      const wp = W.screenToWater(x, Math.max(y, lake().hy + 14));
      if (wp) W.ripple(wp[0], wp[1], amp);
    }

    /* ---------- body: zones along the lake, face at the horizon, feet at you */
    let zones = [], zone = null, qualPicked = null;
    function showZones() {
      const lk = lake();
      const n = lex.zones.length;
      zones = lex.zones.map((z, i) => {
        const d = n === 1 ? 0.5 : i / (n - 1);
        const s = 0.8 + d * 0.32;
        const y = lerp(lk.top + 6, lk.bot - 4, d);
        // arms and legs lie a little to the sides, like a body seen lying along the water
        const side = z[0] === lex.zones[6][0] ? -0.2 : z[0] === lex.zones[7][0] ? 0.14 : z[0] === lex.zones[8][0] ? 0.26 : 0;
        return { text: z[0], at: z[1], i, d, s, sp: sprite(z[0], Math.round(basePx() * s * 0.94), false), x: VW / 2 + side * Math.min(VW, 520), y, a: 0, t: -i * 0.12, ph: i * 1.7, st: "rise" };
      });
    }
    function pickZone(z) {
      if (zone) return;
      zone = z;
      z.st = "chosen";
      z.spW = sprite(z.text, Math.round(basePx() * z.s), true);
      glow = { x: z.x, y: z.y + 2, s: z.s, a: 0 };
      K_ripple(z.x, z.y, 1.0);
      drop(0.85, 0.05);
      SN.haptic("light");
      setTimeout(() => { if (alive && phase === "where") toWhat(); }, 900);
    }

    /* ---------- strength 0..10: the water itself */
    let val = null, lastTouchVal = 0, dragging = false, dragY = 0, dragV = 0;
    const chopFor = (v) => 0.06 + Math.pow(clamp(v, 0, 10) / 10, 1.4) * 2.7;
    function setVal(v, fromUser) {
      const old = val == null ? null : Math.round(val);
      val = clamp(v, 0, 10);
      const r = Math.round(val);
      ui.num.innerHTML = `${r}<small>${esc(ctx.t(`lvl.${r}`) !== `lvl.${r}` ? ctx.t(`lvl.${r}`) : L("of10"))}</small>`;
      if (fromUser && r !== old) {
        SN.haptic("select");
        if (Math.random() < 0.6) K_ripple(VW * (0.3 + Math.random() * 0.4), lake().bot - 20, 0.5 + r * 0.06);
      }
      lastTouchVal = clock;
    }

    /* ---------- touch: words on the water, words in the air, zones, the strength slide */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".stone, button, a, input, .emo-top");
    function hitFloat(list, x, y) {
      let best = null, bd = 1e9;
      for (const it of list) {
        if (it.a < 0.4) continue;
        const sp = it.spW || it.sp;
        const cy = it.y - sp.base * 0.42 - (it.lift || 0);
        const hw = sp.tw / 2 + 14, hh = Math.max(22, sp.h * 0.4);
        const dx = Math.abs(x - it.x), dy = Math.abs(y - cy);
        if (dx < hw && dy < hh) { const dd = dx / hw + dy / hh; if (dd < bd) { bd = dd; best = it; } }
      }
      return best;
    }
    const onDown = (ev) => {
      if (!alive || skip(ev)) return;
      const x = ev.clientX, y = ev.clientY;
      if (phase === "words") {
        const h = hitFloat(held.filter((o) => o.st === "held" || o.st === "slide").map((o) => Object.assign(o, { sp: o.spW, a: 1 })), x, y);
        if (h) { unpick(h); return; }
        const it = hitFloat(items.filter((o) => o.st === "float" && o.kind === "feel"), x, y);
        if (it) pick(it);
        else K_ripple(x, y, 0.35);
      } else if (phase === "where") {
        const z = hitFloat(zones.filter((o) => o.st !== "fade"), x, y);
        if (z) pickZone(z);
        else K_ripple(x, y, 0.3);
      } else if (phase === "what") {
        const it = hitFloat(items.filter((o) => o.st === "float" && o.kind === "qual"), x, y);
        if (it) pickQual(it);
        else K_ripple(x, y, 0.3);
      } else if (phase === "how") {
        dragging = true; dragY = y;
        if (val == null) { setVal(5, true); surface(ui.fhint, ""); }
        dragV = val;
        try { ev.target.setPointerCapture && ev.target.setPointerCapture(ev.pointerId); } catch (_) {}
      } else if (phase === "ask" && pe > 2) {
        K_ripple(x, y, 0.4);
      }
    };
    const onMove = (ev) => {
      if (!dragging || phase !== "how") return;
      const k = 10 / Math.max(220, VH * 0.42);
      setVal(dragV + (dragY - ev.clientY) * k, true);
      ev.preventDefault && ev.cancelable && ev.preventDefault();
    };
    const onUp = () => { if (dragging) { dragging = false; lastTouchVal = clock; } };
    const onWheel = (ev) => { if (phase !== "how") return; setVal((val == null ? 5 : val) - Math.sign(ev.deltaY) * 0.5, true); };
    const onKey = (ev) => {
      if (phase !== "how") return;
      if (ev.key === "ArrowUp" || ev.key === "ArrowRight") setVal((val == null ? 5 : Math.round(val)) + 1, true);
      else if (ev.key === "ArrowDown" || ev.key === "ArrowLeft") setVal((val == null ? 5 : Math.round(val)) - 1, true);
      else if (ev.key === "Enter" && val != null) toLet();
    };
    addEventListener("pointerdown", onDown, true);
    addEventListener("pointermove", onMove, { capture: true, passive: false });
    addEventListener("pointerup", onUp, true);
    addEventListener("pointercancel", onUp, true);
    addEventListener("wheel", onWheel, { passive: true });
    addEventListener("keydown", onKey);
    document.documentElement.dataset.riteTap = "1";
    const prevTA = document.body.style.touchAction;
    document.body.style.touchAction = "none"; // the strength slide must not scroll or close the Telegram sheet

    /* ---------- stones */
    function stone(label, fn, o = {}) {
      const el = ctx.stoneEl({ seed: o.seed || 720 + label.length, w: o.w || 140, h: o.h || 78, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.ctl.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0.2 });
      return el;
    }
    const clearStones = () => { ui.ctl.innerHTML = ""; };

    /* ---------- flow */
    const timers = [];
    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); timers.push(id); return id; };
    function setPhase(p) { phase = p; pe = 0; }
    function prevLine() {
      if (!prev || !prev.words) return "";
      const bits = [prev.words.join(" · ")];
      if (prev.at) bits.push(prev.at + (prev.q ? `, ${prev.q}` : ""));
      if (prev.n != null) bits.push(String(prev.n));
      return `${L("last")}: ${bits.join(" — ")}`;
    }
    function renderOpen() {
      const lines = [L("o1"), L("o2"), L("o3")];
      const pl = prevLine();
      ui.open.innerHTML = `<div class="kicker">${esc(ctx.kicker || L("kicker"))}</div><h1>${esc(ctx.title)}</h1>${lines.map((l) => `<p>${esc(l)}</p>`).join("")}${pl ? `<p class="q">${esc(pl)}</p>` : ""}`;
      Array.from(ui.open.children).forEach((el, i) => {
        if (el.animate) el.animate([{ opacity: 0, transform: "translateY(22px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 1200, delay: 250 + i * 520, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" });
      });
      W.set("chop", 0.35);
      stone(L("begin"), begin, { delay: 1.6, w: 150, h: 84, fs: 17, seed: 731 });
    }
    function begin() {
      if (starting) return;
      starting = true;
      clearStones();
      Array.from(ui.open.children).forEach((el, i) => {
        if (el.animate) el.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translate3d(0,-40px,0)", filter: "blur(8px)", letterSpacing: ".14em" }], { duration: 1100, delay: i * 50, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
      });
      later(1.4, () => { ui.open.innerHTML = ""; });
      AMB.duck(0.45);
      if (AC && AC.unlock) try { AC.unlock(); } catch (_) {}
      ctx.track("emo_start", {});
      later(0.9, toStop);
    }
    function toStop() {
      setPhase("stop");
      ui.center.style.opacity = "1";
      surface(ui.word, L("stop"));
      surface(ui.hint, L("stopHint"));
      later(1.6, () => { breath(true, 2.6, 0.32); });
      later(4.3, () => { breath(false, 5.2, 0.36); SN.haptic("soft"); for (let k = 0; k < 3; k++) later(k * 0.6, () => W.ripple(0, 7.5, 1.3 - k * 0.3)); });
    }
    function toAsk() {
      setPhase("ask");
      surface(ui.word, L("ask"));
      surface(ui.hint, L("askHint"));
    }
    function toWords() {
      setPhase("words");
      queue = buildFeelQueue(); qi = 0; streamKind = "feel"; streamOn = true;
      fillStream();
      for (let i = 0; i < 4; i++) leafSpawn(true);
      surface(ui.word, L("pick"));
      surface(ui.hint, L("pickHint"));
    }
    let stuckShown = 0;
    function onPicked() {
      if (phase !== "words") return;
      clearStones();
      if (held.length >= 3) {
        surface(ui.word, "");
        surface(ui.hint, "");
        surface(ui.fhint, "");
        later(1.6, () => { if (phase === "words" && held.length >= 3) toWhere(); });
      } else if (held.length > 0) {
        surface(ui.word, L("more"));
        surface(ui.hint, "");
        surface(ui.fhint, L("back"));
        stone(L("next"), () => { if (phase === "words" && held.length) toWhere(); }, { delay: 0.6, w: 128, h: 74, seed: 733 });
      } else {
        surface(ui.word, L("pick"));
        surface(ui.hint, L("pickHint"));
        surface(ui.fhint, "");
      }
    }
    function streamAway() {
      // the current carries the remaining words off; they sink as they go
      items.forEach((it) => { if (it.st === "float") it.st = "sink"; });
      streamOn = false;
    }
    function toWhere() {
      setPhase("where");
      clearStones();
      streamAway();
      surface(ui.fhint, "");
      surface(ui.word, L("where"));
      surface(ui.hint, L("whereHint"));
      later(1.0, showZones);
      later(14, () => { if (phase === "where" && !zone) stone(L("next"), () => { if (phase === "where") toHow(); }, { delay: 0.3, w: 120, h: 70, seed: 734, mineral: "river" }); });
    }
    function toWhat() {
      setPhase("what");
      zones.forEach((z) => { if (z !== zone) z.st = "fade"; });
      queue = lex.qual.map((q) => ({ text: q, fam: -1 })); qi = 0; streamKind = "qual"; streamOn = true;
      later(0.8, () => { if (phase === "what") fillStream(); });
      surface(ui.word, L("what"));
      surface(ui.hint, L("whatHint"));
      later(12, () => { if (phase === "what") { clearStones(); stone(L("next"), () => { if (phase === "what") toHow(); }, { delay: 0.3, w: 120, h: 70, seed: 735, mineral: "river" }); } });
    }
    function pickQual(it) {
      if (qualPicked) return;
      qualPicked = it.text;
      it.st = "toZone"; it.t = 0; it.fx = it.x; it.fy = it.y;
      it.spW = sprite(it.text, Math.round(basePx() * 0.86), true);
      it.tx = zone ? zone.x : VW / 2; it.ty = zone ? zone.y + 26 : lake().top + 40;
      drop(0.95, 0.045);
      SN.haptic("light");
      K_ripple(it.x, it.y, 0.7);
      clearStones();
      later(1.4, () => { if (phase === "what") toHow(); });
    }
    function toHow() {
      setPhase("how");
      clearStones();
      streamAway();
      zones.forEach((z) => { z.st = "fade"; });
      items.forEach((it) => { if (it.st === "toZone" || it.st === "atZone") it.st = "sink"; });
      if (glow) glow.fade = true;
      surface(ui.word, L("how"));
      surface(ui.hint, "");
      surface(ui.fhint, L("howHint"));
      ui.num.innerHTML = `<small style="font-size:15px;opacity:.8">0 · · · · · 10</small>`;
      later(14, () => { if (phase === "how" && val == null) stone(L("dunno"), () => { if (phase === "how") toLet(); }, { delay: 0.3, w: 120, h: 70, seed: 736, mineral: "river" }); });
    }
    function toLet(quiet) {
      if (phase === "let") return;
      setPhase("let");
      clearStones();
      streamAway();
      zones.forEach((z) => { z.st = "fade"; });
      surface(ui.fhint, "");
      if (val != null && ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(val));
      surface(ui.word, L(quiet ? "quietLet" : "let"));
      surface(ui.hint, L(quiet ? "quietLetHint" : "letHint"));
      // the named words come down and lie on the water, which stills by itself
      const lk = lake();
      held.forEach((h, i) => { h.st = "settle"; h.t = -i * 0.25; h.fx = h.x; h.fy = h.y; h.tx = h.x; h.ty = lerp(lk.top, lk.bot, 0.55) + (i - 1) * 6; });
      later(0.8, () => breath(true, 3, 0.3));
      later(4.0, () => { breath(false, 5.5, 0.34); SN.haptic("soft"); W.ripple(0, 6.5, 1.0); });
      const rec = { ts: Date.now(), words: held.map((h) => h.text), at: zone ? zone.at : null, q: qualPicked, n: val == null ? null : Math.round(val), lang };
      if (quiet) rec.words = [L("quiet").toLowerCase()];
      later(5.5, () => {
        const parts = [];
        if (rec.at) parts.push(rec.at + (rec.q ? `, ${rec.q}` : ""));
        if (rec.n != null) parts.push(`${rec.n} ${L("of10")}`);
        const pl = prevLine();
        ui.num.innerHTML = "";
        ui.sum.innerHTML = `${esc(rec.words.join(" · "))}${parts.length ? `<small>${esc(parts.join(" · "))}</small>` : ""}${pl ? `<small>${esc(pl)}</small>` : ""}`;
        if (ui.sum.animate) ui.sum.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 900, easing: "cubic-bezier(.2,.7,.2,1)" });
        history.push(rec);
        ls.set("dsm_emo_v1", history.slice(-60));
        ctx.track("emo_done", { n: rec.n == null ? -1 : rec.n, words: rec.words.length, zone: rec.at ? 1 : 0 });
        bowl(392, 0.8, 0.024);
        SN.haptic("success");
        stone(ctx.doneLabel || L("done"), () => leave(true), { delay: 1.0, w: 140, h: 82, fs: 17, seed: 737 });
      });
    }

    /* ---------- every frame */
    let lastSpawnCheck = 0, leafT = 0;
    const frame = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.05);
      clock += dt; pe += dt;
      if (phase !== "open") ctx.addTime(dt);
      const lk = lake();
      // water mood per phase
      if (phase === "open") { W.set("chop", 0.35); }
      else if (phase === "stop") { W.set("chop", lerp(0.5, 0.18, clamp(pe / 8, 0, 1))); W.set("wind", 0.15); if (pe > 10) toAsk(); }
      else if (phase === "ask") { W.set("chop", 0.06); W.set("wind", 0.05); if (pe > 7.5) toWords(); }
      else if (phase === "words") {
        W.set("chop", 0.14 + held.length * 0.05); W.set("wind", 0.12);
        if (!held.length && pe > 24 && stuckShown === 0) { stuckShown = 1; surface(ui.hint, L("stuck")); }
        if (!held.length && pe > 40 && stuckShown === 1) {
          stuckShown = 2; surface(ui.hint, L("stuck2"));
          stone(L("quiet"), () => { if (phase === "words") toLet(true); }, { delay: 0.3, w: 132, h: 72, seed: 732, mineral: "river" });
        }
      } else if (phase === "where" || phase === "what") { W.set("chop", 0.12); W.set("wind", 0.08); }
      else if (phase === "how") {
        W.set("chop", val == null ? 0.12 : chopFor(val)); W.set("wind", val == null ? 0.1 : 0.15 + val * 0.07);
        if (val != null && !dragging && clock - lastTouchVal > 2.6) toLet();
      } else if (phase === "let") { W.set("chop", lerp(val == null ? 0.2 : chopFor(val) * 0.6, 0.03, clamp(pe / 7, 0, 1))); W.set("wind", 0.04); W.set("mist", 0.16); }

      // stream
      const rows = rowsFor(lk);
      if (streamOn && clock - lastSpawnCheck > 0.25) {
        lastSpawnCheck = clock;
        rows.forEach((d, r) => {
          const inRow = items.filter((it) => it.row === r && it.st === "float");
          const leftmost = inRow.reduce((m, it) => Math.min(m, it.x - it.sp.tw / 2), 1e9);
          if (leftmost > gapPx() * 0.8 + Math.random() * 60) { const it = spawn(r, null, false); if (it) it.x = Math.min(it.x, leftmost - it.sp.tw / 2 - gapPx()); }
        });
      }
      leafT += dt;
      if ((phase === "words" || phase === "what" || phase === "where") && leafT > 5 && leaves.length < 6) { leafT = 0; leafSpawn(false); }

      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, VW, VH);
      drawGlowStep(dt);
      // leaves under the words
      leaves.forEach((lf) => { lf.x += speedOf(lf.d) * 0.9 * dt; lf.r += lf.vr * dt; lf.y = clamp(lf.y, lk.top - 6, lk.bot + 10); drawLeaf(lf, clock); });
      leaves = leaves.filter((lf) => lf.x < VW + 60);
      // floating words, far rows first
      items.sort((a, b) => a.d - b.d);
      for (const it of items) {
        it.t += dt;
        const rowY = lerp(lk.top, lk.bot, it.d);
        if (it.st === "float" || it.st === "sink") {
          it.x += speedOf(it.d) * dt;
          it.y = rowY;
          if (it.rise > 0) it.rise = Math.max(0, it.rise - dt / 1.4);
          if (it.st === "float") it.a = Math.min(1, it.a + dt / 1.2);
          else it.a = Math.max(0, it.a - dt / 1.6);
          drawFloating(it.sp, it.x, it.y + it.rise * 10, it.a * (1 - it.rise * 0.6), it.s, clock, it.ph, 0);
        } else if (it.st === "fall") {
          const u = ease(it.t / 1.1);
          it.y = lerp(it.fy, it.ty, u);
          it.x += speedOf(it.d) * dt * u;
          drawFloating(it.sp, it.x, it.y, 1, it.s, clock, it.ph, (1 - u) * 6);
          if (it.t > 1.1) { it.st = "float"; it.y = it.ty; K_ripple(it.x, it.y, 0.5); }
        } else if (it.st === "toZone" || it.st === "atZone") {
          const u = ease(it.t / 1.2);
          const x = lerp(it.fx, it.tx, u), y = lerp(it.fy, it.ty, u);
          it.x = x; it.y = y;
          const lift = Math.sin(Math.PI * u) * 30;
          drawFloating(it.spW, x, y, 1, 1, clock, it.ph, lift);
          if (it.t > 1.2) it.st = "atZone";
        }
      }
      items = items.filter((it) => it.x - (it.sp ? it.sp.tw : 0) / 2 < VW + 20 && !(it.st === "sink" && it.a <= 0));
      // body zones
      for (const z of zones) {
        z.t += dt;
        let ta = z.st === "fade" ? 0 : z.st === "chosen" ? 1 : 0.92;
        if (z.st === "rise" && z.t < 0) ta = 0;
        z.a += (ta - z.a) * Math.min(1, dt * (z.st === "fade" ? 2.6 : 2.2));
        if (z.a < 0.01) continue;
        const sp = z.st === "chosen" ? z.spW : z.sp;
        z.y = lerp(lk.top + 6, lk.bot - 4, z.d);
        if (glow && z === zone) glow.y = z.y + 2;
        drawFloating(sp, z.x, z.y, z.a, z.s, clock, z.ph, 0);
      }
      // held words in the air
      for (const h of held) {
        h.t += dt;
        if (h.st === "lift" || h.st === "slide") {
          const dur = h.st === "lift" ? 1.25 : 0.6;
          const u = ease(h.t / dur);
          h.x = lerp(h.fx, h.tx, u);
          h.y = lerp(h.fy, h.ty, u) - Math.sin(Math.PI * u) * (h.st === "lift" ? 26 : 6);
          if (h.t >= dur) { h.st = "held"; h.x = h.tx; h.y = h.ty; }
          // while lifting, the word sheds its reflection; a drop falls back from it
          drawHeld(h, h.st === "lift" ? u : 1);
        } else if (h.st === "held") {
          const sw = Math.sin(clock * 0.8 + h.ph) * 1.6;
          h.x = h.tx; h.y = h.ty + sw;
          drawHeld(h, 1);
        } else if (h.st === "settle") {
          const u = ease(h.t / 2.6);
          if (h.t < 0) { drawHeld(h, 1); continue; }
          const y = lerp(h.fy, h.ty, u), x = h.fx;
          h.x = x; h.y = y;
          if (u >= 1 && !h.landed) { h.landed = true; K_ripple(x, y, 0.6); drop(0.75, 0.03); }
          // in the air it glows; on the water it lies quietly with its reflection
          drawFloating(h.spW, x, y, 1, 1, clock, h.ph, (1 - u) * 4);
        }
      }
      // keep the held words in their slots if the window changes
      if (phase === "words" && clock % 1 < dt) relayoutHeld();
    };
    function drawHeld(h, u) {
      const sp = h.spW;
      // the word in the air: crisp and warm, no longer touching the water
      if (u < 1) {
        // still dripping: the water version fades out underneath
        drawFloating(h.sp0, h.fx, h.fy, 1 - u, h.s0, clock, h.ph, 0);
        g.globalAlpha = u;
      }
      g.drawImage(sp.c, h.x - sp.w / 2, h.y - sp.base, sp.w, sp.h);
      g.globalAlpha = 1;
    }
    function drawGlowStep(dt) {
      if (!glow) return;
      glow.a += ((glow.fade ? 0 : 1) - glow.a) * Math.min(1, dt * (glow.fade ? 0.8 : 1.2));
      drawGlow(clock);
    }
    W.onFrame(frame);

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      timers.forEach(clearTimeout);
      removeEventListener("pointerdown", onDown, true);
      removeEventListener("pointermove", onMove, { capture: true });
      removeEventListener("pointerup", onUp, true);
      removeEventListener("pointercancel", onUp, true);
      removeEventListener("wheel", onWheel);
      removeEventListener("keydown", onKey);
      removeEventListener("resize", resize);
      document.documentElement.dataset.riteTap = "";
      document.body.style.touchAction = prevTA;
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      try { g.clearRect(0, 0, ui.cv.width, ui.cv.height); } catch (_) {}
      W.set("tint", [1, 1, 1, 0]);
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      const named = held.length > 0 || phase === "let";
      cleanup();
      ctx.finish(Boolean(completed) && named);
    }
    // the eyes-closed veil is not used here: the practice is reading words; touches go to the water
    // test hook: where a person could touch right now (used by the automated walk-through only)
    window.__emoDbg = {
      pickable(kind = "feel") { const it = items.find((o) => o.st === "float" && o.kind === kind && o.a > 0.9 && o.x > 60 && o.x < VW - 60); return it ? [it.x, it.y - it.sp.base * 0.42] : null; },
      zone(i) { const z = zones[i]; return z ? [z.x, z.y - z.sp.base * 0.42] : null; },
      phase: () => phase,
    };
    renderOpen();
    return { destroy: cleanup };
  });
})();
