/* Rite: «Крест рук» (catalog: krest-ruk) — «Два колеса над водой».
 * The arms circle in opposite directions while the eyes rest on one point. The person stands, both hands busy, so the
 * phone cannot be held or touched: it stands or lies in front of them, and the screen is the fixed point plus a pacer.
 * Over the water stand two wheels of light, the left one on your left, the right one on your right — your two arms
 * seen from where you stand. A drop of light runs round each wheel; "forward" means the top of the wheel runs away from
 * you (toward the horizon), "back" — toward you. At the bottom of every turn the drop skims the water: a ring spreads
 * and a "plip" sounds from that side (stereo: left wheel in the left ear). So the rhythm works by ear with the eyes on
 * the warm point between the wheels, which is exactly what the card asks for (eyes on the point, not on the hands).
 * Swaps are slow: both wheels brake, pass through stillness and turn the other way; a soft bowl marks the change.
 * The march: footsteps in the shallows below, left and right, two per turn of the wheels, each with its splash.
 * Lost the rhythm? Touch the screen anywhere (or Space): the wheels slow down — the card's "slow down to 0.75×".
 * The end: the drops fall into the lake, shake out the arms (the water shivers), stand still (it becomes glass),
 * one breath, and one question: how does the head sound — clearer, quieter, the same. */
(function () {
  "use strict";
  const ID = "krest-ruk";
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };

  /* ---------- words (ru/en first-class; the rest short and hand-written; unknown → en) */
  const TX = {
    ru: {
      open: ["Поставь телефон перед собой, чтобы видеть его стоя.", "Стопы на ширине плеч, колени мягкие."],
      openShort: ["Телефон перед собой. Стопы на ширине плеч."],
      settle: ["Взгляд — на огонёк между колёсами, не на руки.", "Руки вперёд, на уровне плеч.", "Медленный выдох. Плечи вниз."],
      begin: "Начать", done: "Готово",
      left: "левая", right: "правая", fwd: "вперёд", back: "назад",
      oppA: "Правая вперёд, левая назад", oppB: "Поменяй: правая назад, левая вперёд",
      bothF: "Обе вперёд", bothB: "Обе назад",
      march: "Добавь шаги на месте", marchSwap: "Поменяй руки, шаги не останавливай",
      tangle: "путаются — там и работа", marchLost: "путаешься — оставь только шаги, потом руки",
      slow: "медленнее. верни руки в ритм",
      lostHint: "сбился — коснись экрана: медленнее",
      down: "Опусти руки. Встряхни их.", still: "Постой спокойно.", breathe: "вдох… и выдох",
      ask: "Как звучит голова?", feel: { clear: "яснее", quiet: "тише", same: "так же" },
      last: (f) => `в прошлый раз — ${f}`,
      slowed: (n) => (n ? "темп сбавлен — это нормально" : "ритм удержан"),
    },
    en: {
      open: ["Stand the phone in front of you, where you can see it standing.", "Feet hip-width apart, knees soft."],
      openShort: ["Phone in front of you. Feet hip-width apart."],
      settle: ["Eyes on the light between the wheels, not on your hands.", "Arms out in front, at shoulder height.", "A slow breath out. Shoulders down."],
      begin: "Begin", done: "Done",
      left: "left", right: "right", fwd: "forward", back: "back",
      oppA: "Right forward, left back", oppB: "Swap: right back, left forward",
      bothF: "Both forward", bothB: "Both back",
      march: "Add marching on the spot", marchSwap: "Swap the arms, keep the steps going",
      tangle: "where they tangle — that's the work", marchLost: "tangled? keep only the steps, then add the arms",
      slow: "slower. bring the arms back into rhythm",
      lostHint: "lost it? touch the screen — it slows down",
      down: "Lower your arms. Shake them out.", still: "Stand still.", breathe: "breathe in… and out",
      ask: "How does your head sound?", feel: { clear: "clearer", quiet: "quieter", same: "the same" },
      last: (f) => `last time — ${f}`,
      slowed: (n) => (n ? "the tempo was eased — that's fine" : "the rhythm held"),
    },
    uk: {
      open: ["Постав телефон перед собою, щоб бачити його стоячи.", "Стопи на ширині плечей, коліна м'які."],
      openShort: ["Телефон перед собою. Стопи на ширині плечей."],
      settle: ["Погляд — на вогник між колесами, не на руки.", "Руки вперед, на рівні плечей.", "Повільний видих. Плечі вниз."],
      begin: "Почати", done: "Готово",
      left: "ліва", right: "права", fwd: "вперед", back: "назад",
      oppA: "Права вперед, ліва назад", oppB: "Зміни: права назад, ліва вперед",
      bothF: "Обидві вперед", bothB: "Обидві назад",
      march: "Додай кроки на місці", marchSwap: "Зміни руки, кроки не зупиняй",
      tangle: "плутаються — там і робота", marchLost: "плутаєшся — залиш тільки кроки, потім руки",
      slow: "повільніше. поверни руки в ритм", lostHint: "збився — торкнись екрана, стане повільніше",
      down: "Опусти руки. Струсни їх.", still: "Постій спокійно.", breathe: "вдих… і видих",
      ask: "Як звучить голова?", feel: { clear: "ясніше", quiet: "тихіше", same: "так само" },
      last: (f) => `минулого разу — ${f}`, slowed: (n) => (n ? "темп зменшено — це нормально" : "ритм утримано"),
    },
    es: {
      open: ["Pon el teléfono delante de ti, donde lo veas de pie.", "Pies a la anchura de los hombros, rodillas sueltas."],
      openShort: ["El teléfono delante. Pies a la anchura de los hombros."],
      settle: ["La mirada en la luz entre las ruedas, no en las manos.", "Brazos al frente, a la altura de los hombros.", "Una exhalación lenta. Hombros abajo."],
      begin: "Empezar", done: "Listo",
      left: "izquierda", right: "derecha", fwd: "adelante", back: "atrás",
      oppA: "Derecha adelante, izquierda atrás", oppB: "Cambia: derecha atrás, izquierda adelante",
      bothF: "Las dos adelante", bothB: "Las dos atrás",
      march: "Añade marcha en el sitio", marchSwap: "Cambia los brazos, sin parar los pasos",
      tangle: "donde se enredan — ahí está el trabajo", marchLost: "¿te enredas? quédate solo con los pasos y luego los brazos",
      slow: "más despacio. vuelve al ritmo", lostHint: "¿perdiste el ritmo? toca la pantalla — irá más lento",
      down: "Baja los brazos. Sacúdelos.", still: "Quédate quieto.", breathe: "inhala… y exhala",
      ask: "¿Cómo suena tu cabeza?", feel: { clear: "más clara", quiet: "más tranquila", same: "igual" },
      last: (f) => `la última vez — ${f}`, slowed: (n) => (n ? "el ritmo bajó — está bien" : "el ritmo se mantuvo"),
    },
    fr: {
      open: ["Pose le téléphone devant toi, visible debout.", "Pieds écartés à largeur d'épaules, genoux souples."],
      openShort: ["Le téléphone devant toi. Pieds à largeur d'épaules."],
      settle: ["Le regard sur la lumière entre les roues, pas sur les mains.", "Bras devant, à hauteur d'épaules.", "Une expiration lente. Épaules basses."],
      begin: "Commencer", done: "Terminé",
      left: "gauche", right: "droite", fwd: "en avant", back: "en arrière",
      oppA: "Droite en avant, gauche en arrière", oppB: "Inverse : droite en arrière, gauche en avant",
      bothF: "Les deux en avant", bothB: "Les deux en arrière",
      march: "Ajoute la marche sur place", marchSwap: "Inverse les bras, garde les pas",
      tangle: "là où ça s'emmêle — c'est le travail", marchLost: "emmêlé ? garde seulement les pas, puis les bras",
      slow: "plus lentement. retrouve le rythme", lostHint: "perdu ? touche l'écran — ça ralentit",
      down: "Baisse les bras. Secoue-les.", still: "Reste immobile.", breathe: "inspire… et expire",
      ask: "Comment sonne ta tête ?", feel: { clear: "plus claire", quiet: "plus calme", same: "pareil" },
      last: (f) => `la dernière fois — ${f}`, slowed: (n) => (n ? "le tempo a ralenti — c'est normal" : "le rythme a tenu"),
    },
    de: {
      open: ["Stell das Handy vor dich, sodass du es im Stehen siehst.", "Füße hüftbreit, Knie weich."],
      openShort: ["Handy vor dir. Füße hüftbreit."],
      settle: ["Blick auf das Licht zwischen den Rädern, nicht auf die Hände.", "Arme nach vorn, auf Schulterhöhe.", "Langsam ausatmen. Schultern sinken lassen."],
      begin: "Beginnen", done: "Fertig",
      left: "links", right: "rechts", fwd: "vorwärts", back: "rückwärts",
      oppA: "Rechts vorwärts, links rückwärts", oppB: "Wechsel: rechts rückwärts, links vorwärts",
      bothF: "Beide vorwärts", bothB: "Beide rückwärts",
      march: "Marschier dazu auf der Stelle", marchSwap: "Arme wechseln, Schritte weiter",
      tangle: "wo es sich verheddert — da ist die Arbeit", marchLost: "verheddert? nur die Schritte, dann wieder die Arme",
      slow: "langsamer. zurück in den Rhythmus", lostHint: "raus? tipp auf den Bildschirm — es wird langsamer",
      down: "Arme sinken lassen. Ausschütteln.", still: "Steh still.", breathe: "einatmen… und aus",
      ask: "Wie klingt dein Kopf?", feel: { clear: "klarer", quiet: "ruhiger", same: "gleich" },
      last: (f) => `letztes Mal — ${f}`, slowed: (n) => (n ? "das Tempo wurde gesenkt — in Ordnung" : "der Rhythmus hielt"),
    },
    th: {
      open: ["ตั้งโทรศัพท์ไว้ตรงหน้า ให้มองเห็นตอนยืน", "เท้ากว้างเท่าไหล่ เข่าผ่อนคลาย"],
      openShort: ["โทรศัพท์อยู่ตรงหน้า เท้ากว้างเท่าไหล่"],
      settle: ["มองแสงระหว่างวงล้อ ไม่ต้องมองมือ", "ยื่นแขนไปข้างหน้า ระดับไหล่", "หายใจออกช้าๆ ไหล่ลง"],
      begin: "เริ่ม", done: "เสร็จ",
      left: "ซ้าย", right: "ขวา", fwd: "ไปหน้า", back: "ไปหลัง",
      oppA: "ขวาหมุนไปหน้า ซ้ายหมุนไปหลัง", oppB: "สลับ: ขวาไปหลัง ซ้ายไปหน้า",
      bothF: "ทั้งสองไปหน้า", bothB: "ทั้งสองไปหลัง",
      march: "เพิ่มการย่ำเท้าอยู่กับที่", marchSwap: "สลับแขน เท้ายังย่ำต่อ",
      tangle: "ตรงที่สับสน คือที่ฝึก", marchLost: "สับสน? ย่ำเท้าอย่างเดียวก่อน แล้วค่อยเพิ่มแขน",
      slow: "ช้าลง กลับเข้าจังหวะ", lostHint: "หลุดจังหวะ? แตะหน้าจอ จะช้าลง",
      down: "ลดแขนลง สะบัดมือ", still: "ยืนนิ่งๆ", breathe: "หายใจเข้า… และออก",
      ask: "หัวรู้สึกอย่างไร?", feel: { clear: "ใสขึ้น", quiet: "เงียบลง", same: "เหมือนเดิม" },
      last: (f) => `ครั้งก่อน — ${f}`, slowed: (n) => (n ? "จังหวะช้าลง ไม่เป็นไร" : "รักษาจังหวะได้"),
    },
    vi: {
      open: ["Đặt điện thoại trước mặt, đứng vẫn nhìn thấy.", "Hai bàn chân rộng bằng vai, gối mềm."],
      openShort: ["Điện thoại trước mặt. Chân rộng bằng vai."],
      settle: ["Mắt nhìn đốm sáng giữa hai bánh xe, không nhìn tay.", "Đưa tay ra trước, ngang vai.", "Thở ra chậm. Hạ vai xuống."],
      begin: "Bắt đầu", done: "Xong",
      left: "trái", right: "phải", fwd: "ra trước", back: "ra sau",
      oppA: "Tay phải quay ra trước, tay trái ra sau", oppB: "Đổi: phải ra sau, trái ra trước",
      bothF: "Cả hai ra trước", bothB: "Cả hai ra sau",
      march: "Thêm bước dậm tại chỗ", marchSwap: "Đổi tay, chân vẫn bước",
      tangle: "chỗ nào rối — đó là chỗ tập", marchLost: "rối? chỉ bước chân, rồi thêm tay",
      slow: "chậm lại. đưa tay về nhịp", lostHint: "lạc nhịp? chạm màn hình — sẽ chậm lại",
      down: "Hạ tay xuống. Rũ tay.", still: "Đứng yên.", breathe: "hít vào… và thở ra",
      ask: "Đầu bạn thấy thế nào?", feel: { clear: "sáng hơn", quiet: "yên hơn", same: "như cũ" },
      last: (f) => `lần trước — ${f}`, slowed: (n) => (n ? "nhịp đã chậm lại — không sao" : "giữ được nhịp"),
    },
  };

  const CSS = `
  .rite-kr .kr-top { position: relative; z-index: 6; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-kr .kr-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .kr-cv { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
  .kr-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 3; padding: 0 20px; }
  .kr-word { font-family: var(--serif); font-size: clamp(26px, 7.4vw, 46px); font-weight: 400; line-height: 1.12; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.15em; }
  .kr-hint { margin-top: 10px; font-size: clamp(14px, 3.9vw, 17px); line-height: 1.4; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .kr-tag { position: fixed; z-index: 2; pointer-events: none; transform: translate(-50%, 0); text-align: center; white-space: nowrap;
    font-size: clamp(12.5px, 3.3vw, 16px); letter-spacing: .06em; line-height: 1.3; color: var(--ink-soft); text-shadow: var(--shadow-text); transition: opacity 1.2s ease; }
  .kr-tag b { display: block; font-family: var(--serif); font-weight: 400; font-size: 1.32em; letter-spacing: .01em; color: var(--ink); }
  .kr-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .kr-line.small { font-family: inherit; font-size: 15px; color: var(--ink-soft); }
  .rite-kr .kr-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 5; display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; pointer-events: none; }
  .rite-kr .kr-foot > * { pointer-events: auto; }`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_krest_v1", []);
    const seen = ls.get("dsm_krest_seen", false);
    const inProgram = Boolean(ctx.stepSec);
    const P = W.params;
    const orig = {
      chop: P.chopT != null ? P.chopT : P.chop, wind: P.windT != null ? P.windT : P.wind,
      pitch: P.pitchT != null ? P.pitchT : P.pitch,
    };

    /* ---------- the plan: the catalog's 30 · 40 · 20 · 60 · 30, fitted into the step when inside a program */
    const PLAN = [
      { k: "settle", w: 12 },
      { k: "oppA", w: 20, L: -1, R: 1 },
      { k: "oppB", w: 20, L: 1, R: -1 },
      { k: "bothF", w: 10, L: 1, R: 1 },
      { k: "bothB", w: 10, L: -1, R: -1 },
      { k: "march", w: 30, L: -1, R: 1, steps: true },
      { k: "marchSwap", w: 30, L: 1, R: -1, steps: true },
      { k: "exit", w: 30, fixed: true },
    ];
    const total = Math.max(90, (ctx.stepSec || 180) - 8);
    const flexSum = PLAN.filter((p) => !p.fixed).reduce((a, p) => a + p.w, 0);
    const exitSec = inProgram && total < 150 ? 24 : 30;
    let at = 0;
    PLAN.forEach((p) => { p.sec = p.fixed ? exitSec : (p.w / flexSum) * (total - exitSec); p.start = at; at += p.sec; });

    let alive = true, ended = false, phase = "open", e = 0, runE = 0, pIdx = -1, slows = 0, lastSlow = -99, lostShown = false;
    let period = 1.7; // one turn of the arms; the card's "if lost — slow down to 0.75×" lowers the pace
    const offs = [];

    if (!document.getElementById("kr-css")) {
      const st = document.createElement("style");
      st.id = "kr-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-kr");
    scr.insertAdjacentHTML("beforeend", `
      <canvas class="kr-cv"></canvas>
      <div class="kr-top layer">
        <div class="kr-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="kr-center"><div class="kr-word"></div><div class="kr-hint"></div></div>
      <div class="kr-tag kr-l"></div><div class="kr-tag kr-r"></div>
      <div class="kr-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { cv: $(".kr-cv"), word: $(".kr-word"), hint: $(".kr-hint"), center: $(".kr-center"), foot: $(".kr-foot"), tagL: $(".kr-l"), tagR: $(".kr-r") };
    $(".rite-x").addEventListener("click", () => end(false));

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const haptic = (kind) => { if (window.DSMTouch) window.DSMTouch.buzz(kind); else SN.haptic(kind); };
    const blow = (el) => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove());
    const day = () => (W.daylight ? W.daylight() : 0.5);

    /* ---------- words: surface from the water, evaporate upward */
    function surface(el, text, html) {
      text = text || "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      const show = () => {
        if (html) el.innerHTML = html; else el.textContent = text;
        if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(16px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 900, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
      if (!el.textContent || !el.animate) return show();
      const out = el.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, transform: "translateY(-12px)", filter: "blur(6px)" }], { duration: 420, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => { if (!alive) return; out.cancel(); show(); };
    }
    function rise(text, o = {}) {
      const el = document.createElement("div");
      el.className = `kr-line ${o.cls || ""}`;
      el.textContent = text;
      el.style.top = `${o.y}px`;
      document.body.appendChild(el);
      const wp = W.screenToWater(innerWidth / 2, Math.max(W.horizonY() + 40, innerHeight * 0.6));
      if (wp && o.ripple !== false) W.ripple(wp[0], wp[1], 0.45);
      if (el.animate) el.animate([{ opacity: 0, transform: "translateY(22px)", filter: "blur(6px)" }, { opacity: 1, transform: "translateY(0)", filter: "blur(0)" }], { duration: 1100, easing: "cubic-bezier(.2,.7,.2,1)" });
      if (o.life) { const kill = setTimeout(() => blow(el), o.life * 1000); offs.push(() => clearTimeout(kill)); }
      offs.push(() => el.remove());
      return el;
    }
    function stone(label, fn, o = {}) {
      const el = ctx.stoneEl({ seed: o.seed || 880 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      if (!o.keep) ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStones = () => { ui.foot.innerHTML = ""; };

    /* ---------- sound: each wheel is heard from its own side */
    function audio() {
      if (!soundOn() || !AC.getContext) return null;
      const c = AC.getContext();
      return c && c.state === "running" ? c : null;
    }
    let noiseBuf = null;
    function out(c, pan, gain) {
      const g = c.createGain();
      g.gain.value = gain;
      if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(c.destination); }
      else g.connect(c.destination);
      return g;
    }
    function noise(c) {
      if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
      noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return noiseBuf;
    }
    function env(g, t0, peak, a, d) {
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
    }
    // a drop of light skims the water: a bubble "plip" whose pitch rises as it closes, a little spray
    function plip(side, level = 1) {
      const c = audio();
      if (!c) return;
      try {
        const t0 = c.currentTime + 0.003;
        const bus = out(c, side * 0.75, 0.5 * level);
        const f0 = (side < 0 ? 760 : 900) * (1 + (Math.random() - 0.5) * 0.08);
        const o = c.createOscillator(), g = c.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f0, t0);
        o.frequency.exponentialRampToValueAtTime(f0 * 1.85, t0 + 0.07);
        env(g, t0, 0.09, 0.003, 0.09);
        o.connect(g); g.connect(bus); o.start(t0); o.stop(t0 + 0.12);
        const s = c.createBufferSource(), bp = c.createBiquadFilter(), sg = c.createGain();
        s.buffer = noise(c);
        bp.type = "bandpass"; bp.frequency.value = 3200; bp.Q.value = 0.8;
        env(sg, t0 + 0.01, 0.035, 0.006, 0.16);
        s.connect(bp); bp.connect(sg); sg.connect(bus);
        s.start(t0, Math.random() * 0.8); s.stop(t0 + 0.2);
      } catch (_) {}
    }
    // a bare foot in the shallows: a soft low slap and the water closing after it
    function footstep(side) {
      const c = audio();
      if (!c) return;
      try {
        const t0 = c.currentTime + 0.003;
        const bus = out(c, side * 0.45, 0.6);
        const s = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain();
        s.buffer = noise(c);
        lp.type = "lowpass"; lp.frequency.setValueAtTime(900, t0); lp.frequency.exponentialRampToValueAtTime(260, t0 + 0.18);
        env(g, t0, 0.11, 0.008, 0.2);
        s.connect(lp); lp.connect(g); g.connect(bus);
        s.start(t0, Math.random() * 0.7); s.stop(t0 + 0.24);
        const s2 = c.createBufferSource(), bp = c.createBiquadFilter(), g2 = c.createGain();
        s2.buffer = noise(c);
        bp.type = "bandpass"; bp.frequency.value = 1800; bp.Q.value = 1.2;
        env(g2, t0 + 0.06, 0.025, 0.02, 0.22);
        s2.connect(bp); bp.connect(g2); g2.connect(bus);
        s2.start(t0 + 0.06, Math.random() * 0.7); s2.stop(t0 + 0.34);
      } catch (_) {}
    }
    const bowl = (f = 392, d = 0.6, g = 0.022) => { if (soundOn()) AC.playCue(f, d, g); };

    /* ---------- the world: eye-level horizon, the warm point to rest the eyes on */
    W.set("pitch", 0.03);
    W.set("orb", [0, 1.5, 30, 0.13]);
    W.set("orbCol", [1, 0.8, 0.56, 0.5]);

    /* ---------- two wheels of light over the water.
     * φ = 0 at the bottom (skimming the water), π at the top. depth = sin φ: > 0 the far half (toward the horizon).
     * Forward = the top runs away from you = φ decreasing. On screen "away" is toward the middle and smaller. */
    const wheels = [-1, 1].map((side) => ({ side, phi: 0, vel: 0, dir: 0, glow: 0, ringA: 0, trail: [], sink: null }));
    const drops = [];
    const steps = [];
    let stepNext = 0, stepSide = 1, marching = 0;
    function geom(wh) {
      const w = innerWidth, h = innerHeight, hy = W.horizonY();
      const portrait = w < h;
      const ry = clamp(h * (portrait ? 0.145 : 0.17), 70, 170);
      const rx = ry * (portrait ? 0.62 : 0.66);
      const off = portrait ? clamp(w * 0.27, rx + 18, w / 2 - rx - 6) : clamp(Math.min(w * 0.24, h * 0.56), rx + 40, w / 2 - rx - 30);
      const bottom = hy + clamp(h * 0.035, 14, 34);
      return { cx: w / 2 + wh.side * off, cy: bottom - ry, rx, ry, bottom, hy };
    }
    // a point of the wheel at angle φ → screen, with depth for size and brightness
    function wheelPt(wh, g, phi) {
      const d = Math.sin(phi);
      const x = g.cx - wh.side * g.rx * d * 0.92 - wh.side * g.rx * 0.08 * (1 - Math.cos(phi)) * 0.5;
      const y = g.cy + g.ry * Math.cos(phi) * (1 - 0.06 * d);
      return [x, y, d];
    }
    function placeTags() {
      wheels.forEach((wh) => {
        const g = geom(wh);
        const el = wh.side < 0 ? ui.tagL : ui.tagR;
        el.style.left = `${g.cx}px`;
        el.style.top = `${g.bottom + clamp(innerHeight * 0.05, 18, 46)}px`;
      });
    }
    function tagText(wh) {
      const name = wh.side < 0 ? T.left : T.right;
      if (!wh.dir) return { t: name, h: `<b>${esc(name)}</b>&nbsp;` };
      const d = wh.dir > 0 ? T.fwd : T.back;
      return { t: `${name}|${d}`, h: `<b>${esc(name)}</b>${esc(d)}` };
    }
    function updateTags() { wheels.forEach((wh) => { const tt = tagText(wh); surface(wh.side < 0 ? ui.tagL : ui.tagR, tt.t, tt.h); }); }
    function placeCenter() {
      const hy = W.horizonY();
      const g = geom(wheels[0]);
      const below = g.bottom + clamp(innerHeight * 0.05, 18, 46) + 54;
      ui.center.style.top = `${Math.min(innerHeight - 220, Math.max(below + 18, hy + (innerHeight - hy) * 0.36))}px`;
    }

    /* ---------- drawing */
    const g2 = ui.cv.getContext("2d");
    let cw = 0, ch = 0;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cw = innerWidth; ch = innerHeight;
      ui.cv.width = Math.round(cw * dpr); ui.cv.height = Math.round(ch * dpr);
      g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      placeTags(); placeCenter();
    };
    fit();
    addEventListener("resize", fit);
    offs.push(() => removeEventListener("resize", fit));
    const COL = { "-1": [196, 220, 255], 1: [255, 214, 158] };
    // by day a glow is lost against the bright sky: the same lights as deeper-coloured beads of water
    const DAYCOL = { "-1": [70, 120, 190], 1: [200, 120, 40] };
    function blob(x, y, r, col, a) {
      if (a <= 0.003 || r <= 0.2) return;
      const gr = g2.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`);
      gr.addColorStop(0.35, `rgba(${col[0]},${col[1]},${col[2]},${a * 0.32})`);
      gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
      g2.fillStyle = gr;
      g2.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function drawWheel(wh) {
      const g = geom(wh);
      const dl = day();
      const col = dl > 0.55 ? DAYCOL[wh.side] : COL[wh.side];
      const k = wh.glow;
      if (k <= 0.004) return;
      // the wheel itself: a faint ring of mist, the far half dimmer and thinner
      if (wh.ringA > 0.004) {
        for (let i = 0; i < 72; i++) {
          const a0 = (i / 72) * TAU, a1 = ((i + 1) / 72) * TAU;
          const p0 = wheelPt(wh, g, a0), p1 = wheelPt(wh, g, a1);
          const near = 1 - (p0[2] + 1) / 2;
          const ra = wh.ringA * k * (dl > 0.55 ? 1.1 : 1 - dl * 0.35);
          g2.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${ra * (0.025 + 0.04 * near)})`;
          g2.lineWidth = 7 + near * 9;
          g2.beginPath(); g2.moveTo(p0[0], p0[1]); g2.lineTo(p1[0], p1[1]); g2.stroke();
          g2.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${ra * (0.03 + 0.07 * near)})`;
          g2.lineWidth = 0.8 + near * 1.2;
          g2.stroke();
        }
        // the axle: a dim point at the centre, as if the wheel turned around something
        blob(g.cx, g.cy, 9, col, 0.1 * wh.ringA * k);
      }
      // the trail: where the drop has just been (behind it in the direction of travel)
      const sp = Math.abs(wh.vel);
      const dirS = wh.vel >= 0 ? 1 : -1;
      const len = clamp(sp * 0.22, 0, 1.5);
      const n = 26;
      for (let i = n; i >= 0; i--) {
        const u = i / n;
        const phi = wh.phi - dirS * len * u;
        const [x, y, d] = wheelPt(wh, g, phi);
        const sc = 1 - 0.28 * d;
        const a = k * Math.pow(1 - u, 1.6) * (0.55 - 0.2 * d);
        blob(x, y, (5 + 9 * (1 - u)) * sc, col, a * 0.5);
      }
      // the drop: bright core, wide halo; under the surface it is a sinking glow
      const [x, y, d] = wh.sink ? [wh.sink.x, wh.sink.y, 0] : wheelPt(wh, g, wh.phi);
      const sc = 1 - 0.28 * d;
      const under = wh.sink ? clamp(wh.sink.t / 1.2, 0, 1) : 0;
      if (dl > 0.55) blob(x, y + 3 * sc, 15 * sc, [20, 36, 52], 0.28 * k * (1 - under));
      blob(x, y, 46 * sc * (1 - under * 0.4), col, (dl > 0.55 ? 0.2 : 0.22) * k * (1 - under));
      blob(x, y, 13 * sc, col, 0.75 * k * (1 - under * 0.7));
      blob(x, y, 4.2 * sc, [255, 252, 240], 0.95 * k * (1 - under));
      // its broken reflection on the water below the contact line
      if (!wh.sink) {
        const ry = g.bottom + (g.bottom - y) * 0.92;
        if (ry > g.hy + 2) {
          const tw = 0.35 + 0.3 * Math.sin(e * 9 + wh.side);
          for (let j = 0; j < 5; j++) {
            const yy = ry + (j - 2) * 3.2 * sc;
            const xx = x + Math.sin(e * 7 + j * 1.9 + wh.side) * 3.5 * sc;
            g2.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${0.16 * k * tw * (1 - Math.abs(j - 2) / 3) * (1 - dl * 0.3)})`;
            g2.fillRect(xx - 7 * sc, yy, 14 * sc, 1.6);
          }
        }
      }
    }
    function draw(dt) {
      g2.clearRect(0, 0, cw, ch);
      const dl = day();
      g2.globalCompositeOperation = dl > 0.55 ? "source-over" : "lighter";
      wheels.forEach(drawWheel);
      // spray: droplets thrown up where a wheel skims the water
      for (let i = drops.length - 1; i >= 0; i--) {
        const p = drops[i];
        p.t += dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y > p.floor || p.t > 1.4) { drops.splice(i, 1); continue; }
        blob(p.x, p.y, 2.6, COL[p.side], 0.5 * (1 - p.t / 1.4));
      }
      g2.globalCompositeOperation = "source-over";
    }
    function splash(wh) {
      const g = geom(wh);
      const [x] = wheelPt(wh, g, 0);
      const wp = W.screenToWater(x, g.bottom + 2);
      if (wp) { W.ripple(wp[0], wp[1], 0.55); }
      for (let i = 0; i < 5; i++) {
        drops.push({ side: wh.side, x, y: g.bottom - 2, vx: (Math.random() - 0.5) * 70 - Math.sign(wh.vel) * wh.side * 30, vy: -140 - Math.random() * 120, t: 0, floor: g.bottom + 2 });
      }
      plip(wh.side, 0.9);
    }
    function footfall(side) {
      const y = innerHeight * (innerHeight > innerWidth ? 0.86 : 0.84);
      const x = innerWidth / 2 + side * Math.min(innerWidth * 0.13, 110);
      const wp = W.screenToWater(x, y);
      if (wp) W.ripple(wp[0], wp[1], 0.85);
      footstep(side);
    }

    /* ---------- the motion of the wheels: they brake, pass through stillness, turn the other way */
    function stepWheels(dt) {
      const w0 = TAU / period;
      wheels.forEach((wh) => {
        const target = -wh.dir * w0; // forward = φ decreasing
        const acc = 3.2; // rad/s² — a swap takes about 1.5 s
        const dv = target - wh.vel;
        wh.vel += clamp(dv, -acc * dt, acc * dt);
        const before = wh.phi;
        wh.phi += wh.vel * dt;
        // crossing the bottom (φ ≡ 0) = the drop skims the water
        const k0 = Math.floor(before / TAU), k1 = Math.floor(wh.phi / TAU);
        if (k0 !== k1 && Math.abs(wh.vel) > 0.8 && !wh.sink) splash(wh);
      });
    }

    /* ---------- phases */
    function setPhase(i) {
      pIdx = i;
      const ph = PLAN[i];
      if (!ph) return;
      if (ph.k === "settle") return;
      if (ph.k === "exit") return exitRite();
      const [L, R] = wheels;
      L.dir = ph.L; R.dir = ph.R;
      updateTags();
      surface(ui.word, T[ph.k]);
      const hint = ph.k === "oppA" ? T.tangle : ph.k === "march" ? T.marchLost : "";
      surface(ui.hint, hint);
      if (hint) later(7, () => { if (ui.hint.dataset.t === hint) surface(ui.hint, ""); });
      if (ph.steps && !marching) { marching = 1; stepNext = runE + 0.6; }
      bowl(i % 2 ? 392 : 330, 0.7, 0.022);
      haptic("soft");
    }
    function startRun() {
      phase = "run";
      runE = 0;
      placeTags(); placeCenter();
      // the settling lines take the place of the words below the wheels, one after another
      const every = Math.min(3.6, PLAN[0].sec / T.settle.length);
      T.settle.forEach((l, i) => later(0.2 + i * every, () => {
        if (pIdx !== 0) return;
        surface(ui.word, i === 0 ? l : ui.word.dataset.t || "");
        surface(ui.hint, i === 0 ? "" : l);
      }));
      if (soundOn() && AC.playBreath) later(7.2, () => AC.playBreath({ inhale: false, dur: 5, level: 0.35, warmth: 0.6 }));
      updateTags();
      setPhase(0);
    }

    function openRite() {
      AMB.duck(0.45);
      const lines = !seen && !inProgram ? T.open : T.openShort;
      placeCenter();
      const y0 = parseFloat(ui.center.style.top) || innerHeight * 0.6;
      let y = y0;
      const els = [];
      let started = false;
      lines.forEach((l, i) => later(0.3 + i * 2.4, () => {
        if (started) return;
        const el = rise(l, { y, cls: i ? "small" : "" });
        els.push(el);
        y += el.getBoundingClientRect().height + 14;
      }));
      // the wheels are already there, still, waiting
      wheels.forEach((wh) => { wh.phi = 0; });
      later(lines.length * 2.4 + 0.2, () => {
        stone(T.begin, () => {
          started = true;
          clearStones();
          ls.set("dsm_krest_seen", true);
          els.forEach((el, i) => setTimeout(() => blow(el), i * 120));
          later(0.8, startRun);
        }, { mineral: "jade" });
      });
    }

    /* ---------- lost: any touch (or Space) slows the wheels */
    function slower() {
      if (phase !== "run" || pIdx < 1 || e - lastSlow < 1.2) return;
      lastSlow = e;
      slows++;
      period = Math.min(2.6, period * 1.15);
      surface(ui.hint, T.slow);
      later(4.5, () => { if (ui.hint.dataset.t === T.slow) surface(ui.hint, ""); });
      haptic("soft");
      if (soundOn() && window.DSMTouch) window.DSMTouch.tap("water", { size: 0.5, level: 0.6, haptic: "soft" });
    }
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".kr-top, .kr-foot, .stone, button, a, input");
    const down = (ev) => { if (!alive || skip(ev)) return; slower(); };
    const key = (ev) => { if ((ev.code === "Space" || ev.key === "Enter") && phase === "run") { ev.preventDefault(); if (!ev.repeat) slower(); } };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key);
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("keydown", key);
      document.documentElement.dataset.riteTap = "";
    });

    /* ---------- the exit: the drops fall into the lake, shake out, stand still, one breath, one question */
    let shiver = 0, glass = 0;
    function exitRite() {
      phase = "exit";
      marching = 0;
      wheels.forEach((wh) => { wh.dir = 0; });
      surface(ui.tagL, ""); surface(ui.tagR, "");
      surface(ui.hint, "");
      surface(ui.word, T.down);
      bowl(294, 0.9, 0.024);
      // the drops let go of their wheels and fall
      later(1.6, () => wheels.forEach((wh, i) => later(i * 0.25, () => {
        const g = geom(wh);
        const [x, y] = wheelPt(wh, g, wh.phi);
        wh.sink = { x, y, vy: 0, t: -1, floor: g.bottom };
      })));
      later(2.2, () => { shiver = 1; });
      later(7.5, () => { shiver = 0; glass = 1; surface(ui.word, T.still); });
      later(13, () => {
        surface(ui.hint, T.breathe);
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 4, level: 0.4 }); later(4.2, () => AC.playBreath({ inhale: false, dur: 5, level: 0.38 })); }
        if (SN.breathPulse) SN.breathPulse("in", 4);
      });
      later(exitSec - 9, ask);
    }
    function ask() {
      surface(ui.hint, "");
      surface(ui.word, T.ask);
      const prev = history.length ? history[history.length - 1] : null;
      const keys = ["clear", "quiet", "same"];
      clearStones();
      keys.forEach((kk, i) => stone(T.feel[kk], () => answer(kk, prev), { keep: true, w: innerWidth < 420 ? 104 : 132, h: 66, fs: 15, seed: 930 + i * 7, mineral: ["jade", "quartz", "basalt"][i], cls: "small" }));
      if (prev && prev.feel && T.feel[prev.feel]) surface(ui.hint, T.last(T.feel[prev.feel]));
    }
    function answer(feel) {
      if (ended || phase === "done") return;
      phase = "done";
      clearStones();
      history.push({ at: Date.now(), sec: Math.round(e), slows, period: Math.round(period * 100) / 100, feel });
      ls.set("dsm_krest_v1", history.slice(-30));
      if (ctx.track) ctx.track("krest_done", { slows, feel, sec: Math.round(e) });
      surface(ui.word, T.feel[feel]);
      surface(ui.hint, T.slowed(slows));
      if (SN.haptic) SN.haptic("success");
      bowl(262, 0.9, 0.022);
      later(1.2, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
    }

    /* ---------- frame */
    let applyT = 0;
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt;
      ctx.addTime(dt);
      // the wheels appear softly with the place and stay visible through the opening
      wheels.forEach((wh) => {
        const target = phase === "open" ? 0.55 : wh.sink && wh.sink.t > 1.6 ? 0 : 1;
        wh.glow = lerp(wh.glow, target, 1 - Math.exp(-dt * 1.2));
        wh.ringA = lerp(wh.ringA, phase === "exit" || phase === "done" ? 0 : 1, 1 - Math.exp(-dt * 0.8));
        if (wh.sink) {
          const s = wh.sink;
          if (s.t < 0) {
            s.vy += 1300 * dt; s.y += s.vy * dt;
            if (s.y >= s.floor) {
              s.y = s.floor; s.t = 0;
              const wp = W.screenToWater(s.x, s.floor + 3);
              if (wp) { W.ripple(wp[0], wp[1], 1); later(0.25, () => W.ripple(wp[0], wp[1], 0.4)); }
              plip(wh.side, 1.2);
            }
          } else { s.t += dt; s.y += dt * 10; }
        }
      });
      if (phase === "run") {
        runE += dt;
        let i = pIdx;
        while (PLAN[i + 1] && runE >= PLAN[i + 1].start) i++;
        if (i !== pIdx) setPhase(i);
        if (!lostShown && pIdx >= 2 && !slows) { lostShown = true; surface(ui.hint, T.lostHint); later(6, () => { if (ui.hint.dataset.t === T.lostHint) surface(ui.hint, ""); }); }
        // a slowly rising start: from stillness to the full pace in the settling seconds
        if (pIdx === 0) {
          const [L, R] = wheels;
          if (runE > PLAN[0].sec * 0.45) { L.dir = -1; R.dir = 1; }
        }
        if (marching && runE >= stepNext) {
          footfall(stepSide);
          stepSide = -stepSide;
          stepNext = runE + period / 2;
        }
      }
      stepWheels(dt);
      draw(dt);
      // water: lively while you move, a shiver while you shake out, glass when you stand still
      applyT -= dt;
      if (applyT <= 0) {
        applyT = 0.25;
        const chop = shiver ? 1.25 : glass ? 0.06 : phase === "run" ? Math.max(orig.chop, 0.55) : orig.chop;
        W.set("chop", chop);
        W.set("wind", shiver ? Math.max(orig.wind, 0.45) : glass ? 0.04 : orig.wind);
      }
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".kr-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", orig.chop);
      W.set("wind", orig.wind);
      W.set("pitch", orig.pitch);
      W.set("orb", [0, 1.15, 8.5, 0.35]);
      W.set("orbCol", [1, 0.86, 0.66, 0]);
      ctx.restoreWeather();
    }
    function end(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed));
    }

    window.__krest = {
      skip(k) { const i = PLAN.findIndex((p) => p.k === k); if (i < 0) return; if (phase === "open") { clearStones(); document.querySelectorAll(".kr-line").forEach((el) => el.remove()); startRun(); } runE = PLAN[i].start; },
      day(v) { W.params.sunOverride = v; },
      slower, plan: PLAN,
    };
    openRite();
    return { destroy: cleanup };
  });
})();
