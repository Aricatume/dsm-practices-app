/* Rite: «Серийные семёрки» (catalog: serijnye-semyorki) — «Камешки уходят к огоньку».
 * Serial sevens is a load on working memory: while you hold a number and compute the next, there is no room left
 * to replay a scenario. So the screen must not do the counting for you: the numbers are never shown while you count.
 * You count 100, 93, 86… aloud or to yourself, and with every number you touch the water once, anywhere, without
 * looking. Each touch drops a small pebble on a line of rings that leads from your feet to a warm point low over
 * the horizon (the "point in front of you" the original asks the eyes to rest on): the count goes down, the stones
 * go down, the rings walk away into the distance. You hear the "plip" and feel a tick, so it works with eyes closed.
 * An even tempo calms the water ring by ring; a racing count (the stop sign in the card) makes it choppy and one
 * line asks to slow down. Lost the number? Keep the finger on the water: the number you are on surfaces, and you go
 * on from it — no mistakes are kept anywhere. Phase 2 (300 by 13) comes only when phase 1 went smoothly.
 * The end: stop on any number, one question, one breath; how many numbers and how even the rhythm was. */
(function () {
  "use strict";
  const ID = "serijnye-semyorki";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };

  /* ---------- words (ru/en first-class; the rest short and hand-written; unknown → en) */
  const TX = {
    ru: {
      open: ["Взгляд — на тёплый огонёк у горизонта.", "Один медленный выдох. Реши: вслух или про себя.", "Считай от 100 по семь: 100, 93, 86…", "На каждое число — одно касание воды, не глядя."],
      openShort: ["Взгляд — на огонёк. От 100 по семь, касание на каждое число."],
      begin: "Начать", done: "Готово", next: "Дальше",
      from: (a, s) => `от ${a} по ${s}`,
      slow: "медленнее — каждое число целиком",
      even: "ровно",
      lost: "сбился — подержи палец на воде, число всплывёт",
      againSeven: "ещё круг: снова от 100 по семь",
      harder: "легко шло — теперь сложнее",
      stop: "Остановись на любом числе.",
      ask: "Получалось ли думать о чём-то другом?",
      breathe: "вдох… и выдох",
      total: (n) => `${plRu(n, "число", "числа", "чисел")} подряд`,
      rhythm: (cv) => (cv < 0.18 ? "ритм ровный" : cv < 0.35 ? "ритм почти ровный" : "ритм плыл — это нормально"),
      last: (n) => `в прошлый раз — ${n}`,
    },
    en: {
      open: ["Rest your eyes on the warm light low over the horizon.", "One slow breath out. Decide: aloud or silently.", "Count down from 100 by sevens: 100, 93, 86…", "One touch of the water for every number, without looking."],
      openShort: ["Eyes on the light. From 100 by sevens, a touch for every number."],
      begin: "Begin", done: "Done", next: "Next",
      from: (a, s) => `from ${a} by ${s}`,
      slow: "slower — say each number whole",
      even: "even",
      lost: "lost it? keep a finger on the water — the number will surface",
      againSeven: "one more round: from 100 by sevens",
      harder: "that went easily — now a harder one",
      stop: "Stop on any number.",
      ask: "Could you think about anything else meanwhile?",
      breathe: "breathe in… and out",
      total: (n) => `${n === 1 ? "number" : "numbers"} in a row`,
      rhythm: (cv) => (cv < 0.18 ? "an even rhythm" : cv < 0.35 ? "an almost even rhythm" : "the rhythm drifted — that's fine"),
      last: (n) => `last time — ${n}`,
    },
    uk: {
      open: ["Погляд — на теплий вогник біля обрію.", "Один повільний видих. Виріши: вголос чи подумки.", "Рахуй від 100 по сім: 100, 93, 86…", "На кожне число — один дотик до води, не дивлячись."],
      openShort: ["Погляд — на вогник. Від 100 по сім, дотик на кожне число."],
      begin: "Почати", done: "Готово", next: "Далі",
      from: (a, s) => `від ${a} по ${s}`, slow: "повільніше — кожне число цілком", even: "рівно",
      lost: "збився — потримай палець на воді, число спливе", againSeven: "ще коло: знову від 100 по сім", harder: "йшло легко — тепер складніше",
      stop: "Зупинись на будь-якому числі.", ask: "Чи вдавалося думати про щось інше?", breathe: "вдих… і видих",
      total: () => "чисел поспіль", rhythm: (cv) => (cv < 0.18 ? "ритм рівний" : cv < 0.35 ? "ритм майже рівний" : "ритм плив — це нормально"), last: (n) => `минулого разу — ${n}`,
    },
    es: {
      open: ["Deja la mirada en la luz cálida sobre el horizonte.", "Una exhalación lenta. Decide: en voz alta o por dentro.", "Cuenta desde 100 de siete en siete: 100, 93, 86…", "Por cada número, un toque al agua, sin mirar."],
      openShort: ["Mirada en la luz. Desde 100 de siete en siete, un toque por número."],
      begin: "Empezar", done: "Listo", next: "Siguiente",
      from: (a, s) => `desde ${a} de ${s} en ${s}`, slow: "más despacio — cada número entero", even: "parejo",
      lost: "¿te perdiste? deja el dedo en el agua — el número subirá", againSeven: "otra vuelta: desde 100 de siete en siete", harder: "fue fácil — ahora algo más difícil",
      stop: "Para en cualquier número.", ask: "¿Pudiste pensar en otra cosa mientras tanto?", breathe: "inhala… y exhala",
      total: () => "números seguidos", rhythm: (cv) => (cv < 0.18 ? "ritmo parejo" : cv < 0.35 ? "ritmo casi parejo" : "el ritmo varió — está bien"), last: (n) => `la última vez — ${n}`,
    },
    fr: {
      open: ["Pose le regard sur la lumière chaude au ras de l'horizon.", "Une expiration lente. Choisis : à voix haute ou en silence.", "Compte à rebours depuis 100, de sept en sept : 100, 93, 86…", "À chaque nombre, une touche sur l'eau, sans regarder."],
      openShort: ["Le regard sur la lumière. Depuis 100 de sept en sept, une touche par nombre."],
      begin: "Commencer", done: "Terminé", next: "Suivant",
      from: (a, s) => `depuis ${a}, de ${s} en ${s}`, slow: "plus lentement — chaque nombre en entier", even: "régulier",
      lost: "perdu ? garde le doigt sur l'eau — le nombre remontera", againSeven: "encore un tour : depuis 100 de sept en sept", harder: "c'était facile — un peu plus dur",
      stop: "Arrête-toi sur n'importe quel nombre.", ask: "Pouvais-tu penser à autre chose en même temps ?", breathe: "inspire… et expire",
      total: () => "nombres d'affilée", rhythm: (cv) => (cv < 0.18 ? "rythme régulier" : cv < 0.35 ? "rythme presque régulier" : "le rythme a flotté — c'est normal"), last: (n) => `la dernière fois — ${n}`,
    },
    de: {
      open: ["Lass den Blick auf dem warmen Licht über dem Horizont ruhen.", "Ein langsames Ausatmen. Entscheide: laut oder still.", "Zähl von 100 in Siebenerschritten rückwärts: 100, 93, 86…", "Bei jeder Zahl eine Berührung des Wassers, ohne hinzusehen."],
      openShort: ["Blick aufs Licht. Von 100 in Siebenern, eine Berührung pro Zahl."],
      begin: "Beginnen", done: "Fertig", next: "Weiter",
      from: (a, s) => `von ${a} in ${s}er-Schritten`, slow: "langsamer — jede Zahl ganz", even: "gleichmäßig",
      lost: "verzählt? lass den Finger auf dem Wasser — die Zahl taucht auf", againSeven: "noch eine Runde: von 100 in Siebenern", harder: "das ging leicht — jetzt schwerer",
      stop: "Halt bei irgendeiner Zahl an.", ask: "Konntest du dabei an etwas anderes denken?", breathe: "einatmen… und aus",
      total: () => "Zahlen am Stück", rhythm: (cv) => (cv < 0.18 ? "gleichmäßiger Rhythmus" : cv < 0.35 ? "fast gleichmäßig" : "der Rhythmus schwankte — das ist in Ordnung"), last: (n) => `letztes Mal — ${n}`,
    },
    th: {
      open: ["วางสายตาไว้ที่แสงอุ่นเหนือขอบฟ้า", "หายใจออกช้าๆ หนึ่งครั้ง เลือกว่าจะนับออกเสียงหรือในใจ", "นับถอยหลังจาก 100 ทีละเจ็ด: 100, 93, 86…", "ทุกตัวเลข แตะน้ำหนึ่งครั้งโดยไม่ต้องมอง"],
      openShort: ["มองที่แสง นับจาก 100 ทีละเจ็ด แตะหนึ่งครั้งต่อหนึ่งตัวเลข"],
      begin: "เริ่ม", done: "เสร็จ", next: "ต่อไป",
      from: (a, s) => `จาก ${a} ทีละ ${s}`, slow: "ช้าลง พูดทีละตัวให้ครบ", even: "สม่ำเสมอ",
      lost: "นับหลง? วางนิ้วค้างไว้บนน้ำ ตัวเลขจะลอยขึ้นมา", againSeven: "อีกรอบ: จาก 100 ทีละเจ็ด", harder: "ง่ายไป ลองยากขึ้น",
      stop: "หยุดที่ตัวเลขใดก็ได้", ask: "ระหว่างนับ คิดเรื่องอื่นได้ไหม?", breathe: "หายใจเข้า… และออก",
      total: () => "ตัวเลขต่อเนื่อง", rhythm: (cv) => (cv < 0.18 ? "จังหวะสม่ำเสมอ" : cv < 0.35 ? "จังหวะเกือบสม่ำเสมอ" : "จังหวะแกว่งบ้าง ไม่เป็นไร"), last: (n) => `ครั้งก่อน — ${n}`,
    },
    vi: {
      open: ["Đặt mắt vào đốm sáng ấm trên đường chân trời.", "Một hơi thở ra chậm. Chọn: đếm thành tiếng hay trong đầu.", "Đếm lùi từ 100, mỗi lần trừ bảy: 100, 93, 86…", "Mỗi số, chạm vào mặt nước một lần, không cần nhìn."],
      openShort: ["Mắt nhìn đốm sáng. Từ 100 trừ bảy, mỗi số một lần chạm."],
      begin: "Bắt đầu", done: "Xong", next: "Tiếp",
      from: (a, s) => `từ ${a}, mỗi lần trừ ${s}`, slow: "chậm lại — nói trọn từng số", even: "đều",
      lost: "lạc số? giữ ngón tay trên mặt nước — con số sẽ nổi lên", againSeven: "thêm một vòng: từ 100 trừ bảy", harder: "dễ quá — giờ khó hơn",
      stop: "Dừng ở bất kỳ số nào.", ask: "Trong lúc đếm, bạn có nghĩ được chuyện khác không?", breathe: "hít vào… và thở ra",
      total: () => "số liên tiếp", rhythm: (cv) => (cv < 0.18 ? "nhịp đều" : cv < 0.35 ? "nhịp gần đều" : "nhịp hơi trôi — không sao"), last: (n) => `lần trước — ${n}`,
    },
  };
  function plRu(n, a, b, c) { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; }

  const CSS = `
  .rite-s7 .s7-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-s7 .s7-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .s7-world { position: absolute; inset: 0; pointer-events: none; z-index: 1; overflow: hidden; }
  .s7-peb { position: absolute; left: 0; top: 0; display: block; will-change: transform, opacity; }
  .s7-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 2; padding: 0 22px; }
  .s7-word { font-family: var(--serif); font-size: clamp(34px, 10vw, 54px); font-weight: 400; line-height: 1.08; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .s7-sub { margin-top: 8px; font-size: 15px; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .s7-hint { margin-top: 6px; font-size: 13.5px; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .s7-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .s7-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .s7-num { position: fixed; z-index: 3; pointer-events: none; transform: translate(-50%, -50%); font-family: var(--serif); font-size: 46px; color: rgba(244,248,251,.92);
    text-shadow: 0 0 18px rgba(255,236,200,.35), var(--shadow-text); }
  .rite-s7 .s7-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; pointer-events: none; }
  .rite-s7 .s7-foot > * { pointer-events: auto; }`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_s7_v1", []);
    const seen = ls.get("dsm_s7_seen", false);
    const inProgram = Boolean(ctx.stepSec);
    const budget = ctx.stepSec || 120;
    // the catalog's proportions: entry 10 · by 7 for 60 · by 13 for 40 · exit 10; counting gets what is left
    const countSec = Math.max(50, budget - (inProgram ? 26 : 30));
    const p1Sec = countSec * 0.6, p2Sec = countSec * 0.4;
    const P = W.params;
    const orig = { chop: P.chopT != null ? P.chopT : P.chop, wind: P.windT != null ? P.windT : P.wind, mist: P.mistT != null ? P.mistT : P.mist };
    const busy = { chop: Math.max(0.95, orig.chop), wind: Math.max(0.4, orig.wind) }; // a busy mind: the water is choppy at first
    const world = { chop: busy.chop, wind: busy.wind, calm: 0 };

    let alive = true, ended = false, phase = "open", e = 0, phE = 0, idleE = 0;
    let start = 100, step = 7, k = 0; // k = how many numbers said in this round (the number you're on = start − step·k)
    let total = 0, rounds = [], lastTap = 0, gaps = [], allGaps = [], fastN = 0, slowShown = 0, lostShown = false;
    let hold = null;
    const offs = [];

    if (!document.getElementById("s7-css")) {
      const st = document.createElement("style");
      st.id = "s7-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-s7");
    scr.insertAdjacentHTML("beforeend", `
      <div class="s7-world"></div>
      <div class="s7-top layer">
        <div class="s7-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="s7-center"><div class="s7-word"></div><div class="s7-sub"></div><div class="s7-hint"></div></div>
      <div class="s7-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { world: $(".s7-world"), word: $(".s7-word"), sub: $(".s7-sub"), hint: $(".s7-hint"), center: $(".s7-center"), foot: $(".s7-foot") };
    $(".rite-x").addEventListener("click", () => end(false));

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const haptic = (kind) => { if (window.DSMTouch) window.DSMTouch.buzz(kind); else SN.haptic(kind); };
    const sunLight = () => { const s = W._sun; return [s && s.dir[0] > 0.02 ? 0.45 : -0.45, -0.6, 0.66]; };
    const placeCenter = () => { ui.center.style.top = `${Math.max(62, W.horizonY() - (innerHeight < 700 ? 170 : 190))}px`; };
    const blow = (el) => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove());

    /* ---------- words: surface from the water, evaporate upward */
    function surface(el, text) {
      text = text || "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      const show = () => {
        el.textContent = text;
        if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(16px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 900, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
      if (!el.textContent || !el.animate) return show();
      const out = el.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, transform: "translateY(-12px)", filter: "blur(6px)" }], { duration: 420, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => { if (!alive) return; out.cancel(); show(); };
    }
    function rise(text, o = {}) {
      const el = document.createElement("div");
      el.className = `s7-line ${o.cls || ""}`;
      el.textContent = text;
      const hy = W.horizonY();
      el.style.top = `${o.y != null ? o.y : clamp(hy + 26, innerHeight * 0.3, innerHeight * 0.55)}px`;
      document.body.appendChild(el);
      const wp = W.screenToWater(innerWidth / 2, Math.max(hy + 40, innerHeight * 0.5));
      if (wp && o.ripple !== false) W.ripple(wp[0], wp[1], 0.5);
      if (el.animate) el.animate([{ opacity: 0, transform: "translateY(22px)", filter: "blur(6px)" }, { opacity: 1, transform: "translateY(0)", filter: "blur(0)" }], { duration: 1100, easing: "cubic-bezier(.2,.7,.2,1)" });
      const kill = setTimeout(() => blow(el), (o.life || 5) * 1000);
      offs.push(() => { clearTimeout(kill); el.remove(); });
      return el;
    }
    function stone(label, fn, o = {}) {
      const el = ctx.stoneEl({ seed: o.seed || 770 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStone = () => { ui.foot.innerHTML = ""; };

    /* ---------- the point to rest the eyes on: a warm light low over the far water */
    W.set("orb", [0, 0.42, 26, 0.16]);
    W.set("orbCol", [1, 0.8, 0.56, 0.55]);

    /* ---------- the line of rings: near your feet → toward the light */
    // u = 0 at the front of the water, 1 just below the light; a round of n steps spreads along it
    function pathPoint(i, n) {
      const hy = W.horizonY();
      const front = innerHeight * (innerHeight < 700 ? 0.82 : 0.8);
      const u = clamp(i / Math.max(6, n), 0, 1);
      const y = lerp(front, hy + 16, Math.pow(u, 0.62));
      const sway = Math.sin(i * 1.7 + start) * (1 - u) * innerWidth * 0.06;
      return [innerWidth / 2 + sway, y, u];
    }
    const stoneSpecs = [];
    for (let i = 0; i < 6; i++) stoneSpecs.push({ seed: 5300 + i * 17, w: 46 + (i % 3) * 6, h: 29 + (i % 2) * 5, mineral: ["basalt", "quartz", "slate", "jade", "basalt", "quartz"][i], wet: 0.55, flat: 0.35, dpr: Math.min(window.devicePixelRatio || 1, 2) });
    if (window.DSMStones && window.DSMStones.renderLater) stoneSpecs.forEach((s) => window.DSMStones.renderLater({ ...s, light: sunLight() }, () => {}));
    // a pebble drops from your hand, splashes, and sinks out of sight under the surface
    function dropPebble(i, n) {
      const [x, y, u] = pathPoint(i, n);
      const sc = lerp(1, 0.32, u);
      const spec = { ...stoneSpecs[i % stoneSpecs.length], light: sunLight() };
      let url = null;
      try { url = window.DSMStones && window.DSMStones.renderStone(spec); } catch (_) {}
      const fallT = 0.32 + u * 0.12;
      if (url) {
        const im = document.createElement("img");
        im.className = "s7-peb";
        im.src = url;
        im.alt = "";
        const w = spec.w * sc, h = spec.h * sc;
        im.style.width = `${w}px`;
        im.style.height = `${h}px`;
        const x0 = x - w / 2, y0 = y - h / 2;
        ui.world.appendChild(im);
        const rot = ((i * 37) % 40) - 20;
        if (im.animate) {
          const fall = im.animate([
            { transform: `translate3d(${x0}px, ${y0 - 120 * sc}px, 0) rotate(${rot - 25}deg)`, opacity: 0 },
            { transform: `translate3d(${x0}px, ${y0 - 70 * sc}px, 0) rotate(${rot - 14}deg)`, opacity: 1, offset: 0.35 },
            { transform: `translate3d(${x0}px, ${y0}px, 0) rotate(${rot}deg)`, opacity: 1 },
          ], { duration: fallT * 1000, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" });
          fall.onfinish = () => {
            if (!alive) return;
            // under the surface: darker, bluer, softer, going down and away
            const sink = im.animate([
              { transform: `translate3d(${x0}px, ${y0}px, 0) rotate(${rot}deg) scale(1)`, opacity: 0.62, filter: "blur(.6px) brightness(.75) saturate(.7)" },
              { transform: `translate3d(${x0}px, ${y0 + 10 * sc}px, 0) rotate(${rot + 8}deg) scale(.86)`, opacity: 0.3, filter: "blur(1.6px) brightness(.55) saturate(.5) hue-rotate(-10deg)", offset: 0.5 },
              { transform: `translate3d(${x0}px, ${y0 + 18 * sc}px, 0) rotate(${rot + 12}deg) scale(.72)`, opacity: 0, filter: "blur(2.6px) brightness(.4) saturate(.4)" },
            ], { duration: 2200, easing: "cubic-bezier(.2,.6,.4,1)", fill: "forwards" });
            sink.onfinish = () => im.remove();
          };
        }
        offs.push(() => im.remove());
      }
      later(fallT, () => {
        const wp = W.screenToWater(x, Math.max(y, W.horizonY() + 10));
        if (wp) { W.ripple(wp[0], wp[1], lerp(0.85, 0.45, u)); later(0.18, () => W.ripple(wp[0], wp[1], 0.25)); }
        if (soundOn() && window.DSMTouch) window.DSMTouch.tap("water", { size: lerp(0.55, 0.25, u), level: lerp(0.9, 0.5, u), haptic: "light" });
        else haptic("light");
      });
    }

    /* ---------- one number said = one touch */
    function said() {
      if (phase !== "count") return;
      const now = e;
      if (lastTap) {
        const g = now - lastTap;
        if (g > 0.25) {
          gaps.push(g); allGaps.push(g);
          if (gaps.length > 6) gaps.shift();
        }
        // a racing count is the card's stop sign: say so once in a while, gently
        if (g < 1.1) fastN++; else fastN = Math.max(0, fastN - 1);
        if (fastN >= 3 && e - slowShown > 14) { slowShown = e; fastN = 0; surface(ui.hint, T.slow); later(4, () => { if (ui.hint.dataset.t === T.slow) surface(ui.hint, ""); }); }
      }
      lastTap = now;
      idleE = 0;
      const n = Math.floor(start / step);
      dropPebble(k, n);
      k++; total++;
      calmByRhythm();
      // below zero there's nothing left to subtract: the round closes by itself
      if (start - step * (k + 1) < 0) later(0.9, () => nextRound());
    }
    function cvOf(arr) {
      if (arr.length < 3) return 0.5;
      const m = arr.reduce((a, b) => a + b, 0) / arr.length;
      const v = arr.reduce((a, b) => a + (b - m) * (b - m), 0) / arr.length;
      return Math.sqrt(v) / m;
    }
    // an even tempo calms the water a little more with every number; a racing one stirs it
    function calmByRhythm() {
      const cv = cvOf(gaps);
      const steady = clamp(1 - (cv - 0.12) / 0.4, 0, 1);
      const racing = fastN >= 2 ? 0.25 : 0;
      world.calm = clamp(world.calm + 0.07 * steady - 0.05 * (1 - steady) - racing * 0.1, 0, 1);
    }

    /* ---------- lost the number: hold the finger, it surfaces under it */
    function reveal(x, y) {
      const cur = start - step * k;
      const el = document.createElement("div");
      el.className = "s7-num";
      el.textContent = String(cur);
      el.style.left = `${x}px`;
      el.style.top = `${Math.max(y - 70, W.horizonY() + 30)}px`;
      document.body.appendChild(el);
      if (el.animate) el.animate([{ opacity: 0, filter: "blur(8px)", transform: "translate(-50%, -20%)" }, { opacity: 1, filter: "blur(0)", transform: "translate(-50%, -50%)" }], { duration: 900, easing: "cubic-bezier(.2,.7,.2,1)" });
      haptic("soft");
      if (soundOn()) AC.playCue(392, 0.45, 0.018);
      const kill = setTimeout(() => blow(el), 2600);
      offs.push(() => { clearTimeout(kill); el.remove(); });
      if (ui.hint.dataset.t === T.lost) surface(ui.hint, "");
      lastTap = 0; // a pause to find the number is not a rhythm break
    }

    /* ---------- rounds */
    function beginRound(s, st, line) {
      start = s; step = st; k = 0; lastTap = 0; gaps = []; fastN = 0; phE = 0; idleE = 0;
      phase = "count";
      placeCenter();
      surface(ui.word, String(s));
      later(0.5, () => surface(ui.sub, T.from(s, st)));
      surface(ui.hint, line || "");
      if (line) later(5, () => { if (ui.hint.dataset.t === line) surface(ui.hint, ""); });
      // the start number fades back into the water once the count is running
      later(3.2, () => { if (phase === "count" && start === s) { surface(ui.word, ""); } });
      if (soundOn()) AC.playCue(st === 7 ? 392 : 330, 0.55, 0.022);
      haptic("medium");
    }
    let round = 0;
    function nextRound() {
      if (phase !== "count") return;
      rounds.push({ start, step, n: k });
      phase = "turn";
      round++;
      const r = rounds[rounds.length - 1];
      const smooth = r.n >= 6 && cvOf(gaps) < 0.45;
      const blowWords = () => Promise.all([ui.word, ui.sub, ui.hint].filter((el) => el.textContent).map((el) => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }) : Promise.resolve())));
      blowWords().then(() => {
        if (!alive) return;
        [ui.word, ui.sub, ui.hint].forEach((el) => { el.textContent = ""; el.dataset.t = ""; el.style.opacity = ""; });
        if (round >= 2) return closing();
        later(0.4, () => (smooth ? beginRound(300, 13, T.harder) : beginRound(100, 7, T.againSeven)));
      });
    }

    /* ---------- flow */
    function openRite() {
      placeCenter();
      AMB.duck(0.4);
      const lines = !seen && !inProgram ? T.open : T.openShort;
      const every = 2.6;
      const y0 = Math.max(78, Math.min(innerHeight * 0.17, W.horizonY() - 130));
      let y = y0;
      const els = [];
      let started = false;
      lines.forEach((l, i) => later(0.3 + i * every, () => {
        if (started) return;
        const el = rise(l, { life: 600, y, cls: i === 0 ? "" : "small" });
        els.push(el);
        y += el.getBoundingClientRect().height + 14;
      }));
      if (soundOn() && AC.playBreath) later(2.9, () => AC.playBreath({ inhale: false, dur: 5, level: 0.35, warmth: 0.6 }));
      later(Math.min(lines.length * every - 0.6, 3.6), () => {
        stone(T.begin, () => {
          started = true;
          clearStone();
          ls.set("dsm_s7_seen", true);
          els.forEach((el, i) => setTimeout(() => blow(el), i * 120));
          later(0.9, () => beginRound(100, 7));
        }, { mineral: "jade" });
      });
    }
    function closing() {
      phase = "exit";
      world.calm = Math.max(world.calm, 0.6);
      placeCenter();
      surface(ui.word, T.stop);
      later(1.6, () => surface(ui.sub, T.ask));
      later(6.2, () => {
        surface(ui.hint, T.breathe);
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 4, level: 0.4 }); later(4.2, () => AC.playBreath({ inhale: false, dur: 5, level: 0.38 })); }
        if (SN.breathPulse) SN.breathPulse("in", 4);
      });
      later(inProgram ? 11 : 12.5, () => {
        const cv = cvOf(allGaps);
        const prev = history.length ? history[history.length - 1] : null;
        history.push({ at: Date.now(), total, rounds, cv: Math.round(cv * 100) / 100, sec: Math.round(e) });
        ls.set("dsm_s7_v1", history.slice(-30));
        surface(ui.word, String(total));
        surface(ui.sub, `${T.total(total)} · ${T.rhythm(cv)}`);
        surface(ui.hint, prev ? T.last(prev.total) : "");
        if (ctx.track) ctx.track("s7_done", { total, cv: Math.round(cv * 100) / 100, rounds: rounds.map((r) => `${r.start}/${r.step}:${r.n}`).join(",") });
        if (SN.haptic) SN.haptic("success");
        if (soundOn()) AC.playCue(294, 0.9, 0.024);
        later(1.4, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
      });
    }

    /* ---------- touch anywhere on the water = one number; a still hold = "where am I?" */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".s7-top, .s7-foot, .stone, button, a, input");
    const down = (ev) => {
      if (!alive || phase !== "count" || skip(ev) || hold) return;
      hold = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, t: e, shown: false };
      said();
    };
    const move = (ev) => { if (hold && ev.pointerId === hold.id && Math.hypot(ev.clientX - hold.x, ev.clientY - hold.y) > 18) hold.t = Infinity; };
    const up = (ev) => { if (hold && ev.pointerId === hold.id) hold = null; };
    const key = (ev) => { if ((ev.code === "Space" || ev.key === "Enter") && phase === "count") { ev.preventDefault(); if (!ev.repeat) said(); } };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", up, true);
    window.addEventListener("keydown", key);
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
      window.removeEventListener("keydown", key);
      document.documentElement.dataset.riteTap = "";
    });

    /* ---------- frame */
    let applyT = 0;
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt;
      ctx.addTime(dt);
      if (hold && !hold.shown && e - hold.t > 0.65) {
        hold.shown = true;
        // the touch that started the hold was not a number: take it back
        if (k > 0) { k--; total--; }
        reveal(hold.x, hold.y);
      }
      if (phase === "count") {
        phE += dt;
        idleE += dt;
        if (!lostShown && idleE > 9 && k > 0) { lostShown = true; surface(ui.hint, T.lost); }
        const limit = round === 0 ? p1Sec : p2Sec;
        if (phE > limit) nextRound();
      }
      // water: busy → calm, following the rhythm (and fully calm only at the end)
      applyT -= dt;
      if (applyT <= 0) {
        applyT = 0.25;
        const c = phase === "open" ? 0 : world.calm;
        W.set("chop", lerp(busy.chop, Math.min(orig.chop, 0.16), c));
        W.set("wind", lerp(busy.wind, Math.min(orig.wind, 0.08), c));
      }
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".s7-line, .s7-num").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", orig.chop);
      W.set("wind", orig.wind);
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

    openRite();
    return { destroy: cleanup };
  });
})();
