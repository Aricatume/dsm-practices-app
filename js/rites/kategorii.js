/* Rite: «Категории» (catalog: kategorii) — cairns on the shallows.
 * The practice is about looking *away* from the screen, so the screen asks for as little looking as possible:
 * a category word rises out of the water, the person looks around the real room, and every thing found is a
 * touch anywhere on the water — blind. Each find is a stone set on a small cairn standing in the shallows in front
 * of them: you hear stone on stone (smaller stones up the cairn sound higher, so the count is heard, not read)
 * and feel a tick. Five finds close the category: the cairn moves off along the shore, the word is blown away.
 * Stone = category: red jasper, petrified wood, round white quartz, dark ringing basalt, soft pumice.
 * The water calms a little with every category (the inner chatter quietens); during «sounds» the nature
 * soundscape steps back so the real room can be heard. The end: five cairns along the shore, a mirror, one breath. */
(function () {
  "use strict";
  const ID = "kategorii";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };

  /* ---------- words (ru/en first-class; the rest are short and hand-written; unknown → en) */
  const TX = {
    ru: {
      open: ["Три минуты смотри не в телефон, а вокруг.", "Я назову, что искать. Найди рядом пять таких вещей.", "Нашёл — назови про себя с деталью и коснись воды, не глядя.", "Каждая находка — камень в пирамидку."],
      openShort: ["Смотри вокруг. Нашёл — коснись воды, не глядя."],
      begin: "Начать", next: "Дальше", done: "Готово",
      cats: { red: "красное", wood: "деревянное", round: "круглое", sound: "звучащее", soft: "мягкое" },
      sub: { red: "пять красных вещей вокруг", wood: "пять деревянных", round: "пять круглых", sound: "пять звуков рядом", soft: "пять мягких" },
      ex: { red: ["корешок книги", "кнопка, крышка, провод"], wood: ["край стола с царапиной", "ручка двери, рамка"], round: ["циферблат, кружка сверху", "кнопка, лампа"], sound: ["гул холодильника", "шаги, ветер, дыхание"], soft: ["ворот свитера", "подушка, ковёр под ногами"] },
      touch: "коснись воды на каждую находку",
      hush: "природа стихнет — слушай комнату",
      sixth: "ещё одна — с деталью?",
      enough: "сколько нашлось — столько и есть",
      stop: "Остановись.", notice: "Что из этого ты раньше не видел?", breathe: "вдох… и выдох",
      total: (n) => `${n} ${plRu(n, "вещь", "вещи", "вещей")} вокруг тебя`,
      last: (n) => `в прошлый раз — ${n}`,
    },
    en: {
      open: ["For three minutes, look around you, not at the phone.", "I'll name what to look for. Find five such things nearby.", "Found one? Name it to yourself with a detail and touch the water, without looking.", "Every find is a stone on the cairn."],
      openShort: ["Look around. Found one — touch the water, without looking."],
      begin: "Begin", next: "Next", done: "Done",
      cats: { red: "red", wood: "wooden", round: "round", sound: "making a sound", soft: "soft" },
      sub: { red: "five red things around you", wood: "five wooden things", round: "five round things", sound: "five sounds nearby", soft: "five soft things" },
      ex: { red: ["a book's spine", "a button, a lid, a cable"], wood: ["a table edge with a scratch", "a door handle, a frame"], round: ["a clock face, a cup from above", "a button, a lamp"], sound: ["the fridge humming", "steps, wind, your breath"], soft: ["a sweater collar", "a pillow, the rug underfoot"] },
      touch: "touch the water for every find",
      hush: "nature goes quiet — listen to the room",
      sixth: "one more — with a detail?",
      enough: "what was found is enough",
      stop: "Stop.", notice: "Which of these had you not seen before?", breathe: "breathe in… and out",
      total: (n) => `${n} ${n === 1 ? "thing" : "things"} around you`,
      last: (n) => `last time — ${n}`,
    },
    uk: {
      open: ["Три хвилини дивись не в телефон, а довкола.", "Я назву, що шукати. Знайди поруч п'ять таких речей.", "Знайшов — назви подумки з деталлю й торкнися води, не дивлячись.", "Кожна знахідка — камінь у пірамідку."],
      openShort: ["Дивись довкола. Знайшов — торкнися води, не дивлячись."],
      begin: "Почати", next: "Далі", done: "Готово",
      cats: { red: "червоне", wood: "дерев'яне", round: "кругле", sound: "те, що звучить", soft: "м'яке" },
      sub: { red: "п'ять червоних речей довкола", wood: "п'ять дерев'яних", round: "п'ять круглих", sound: "п'ять звуків поруч", soft: "п'ять м'яких" },
      ex: { red: ["корінець книги", "кнопка, кришка, дріт"], wood: ["край столу з подряпиною", "ручка дверей, рамка"], round: ["циферблат, чашка згори", "кнопка, лампа"], sound: ["гул холодильника", "кроки, вітер, подих"], soft: ["комір светра", "подушка, килим під ногами"] },
      touch: "торкайся води на кожну знахідку", hush: "природа стихне — слухай кімнату", sixth: "ще одна — з деталлю?", enough: "скільки знайшлося — стільки й є",
      stop: "Зупинись.", notice: "Чого з цього ти раніше не бачив?", breathe: "вдих… і видих",
      total: (n) => `${n} речей довкола тебе`, last: (n) => `минулого разу — ${n}`,
    },
    es: {
      open: ["Durante tres minutos, mira a tu alrededor, no al teléfono.", "Te diré qué buscar. Encuentra cinco cosas así cerca.", "¿La encontraste? Nómbrala por dentro con un detalle y toca el agua sin mirar.", "Cada hallazgo es una piedra en el montículo."],
      openShort: ["Mira alrededor. ¿Encontraste algo? Toca el agua sin mirar."],
      begin: "Empezar", next: "Siguiente", done: "Listo",
      cats: { red: "rojo", wood: "de madera", round: "redondo", sound: "lo que suena", soft: "blando" },
      sub: { red: "cinco cosas rojas a tu alrededor", wood: "cinco de madera", round: "cinco redondas", sound: "cinco sonidos cerca", soft: "cinco blandas" },
      ex: { red: ["el lomo de un libro", "un botón, una tapa, un cable"], wood: ["el borde de la mesa con un rasguño", "un pomo, un marco"], round: ["la esfera del reloj, una taza desde arriba", "un botón, una lámpara"], sound: ["el zumbido de la nevera", "pasos, viento, tu respiración"], soft: ["el cuello del jersey", "un cojín, la alfombra"] },
      touch: "toca el agua por cada hallazgo", hush: "la naturaleza calla — escucha la habitación", sixth: "¿una más, con detalle?", enough: "lo encontrado basta",
      stop: "Para.", notice: "¿Qué de esto no habías visto antes?", breathe: "inhala… y exhala",
      total: (n) => `${n} cosas a tu alrededor`, last: (n) => `la última vez — ${n}`,
    },
    fr: {
      open: ["Pendant trois minutes, regarde autour de toi, pas le téléphone.", "Je nomme ce qu'il faut chercher. Trouve cinq choses ainsi autour de toi.", "Trouvé ? Nomme-le en toi avec un détail et touche l'eau sans regarder.", "Chaque trouvaille est une pierre sur le cairn."],
      openShort: ["Regarde autour. Trouvé — touche l'eau sans regarder."],
      begin: "Commencer", next: "Suivant", done: "Terminé",
      cats: { red: "rouge", wood: "en bois", round: "rond", sound: "ce qui sonne", soft: "doux" },
      sub: { red: "cinq choses rouges autour de toi", wood: "cinq en bois", round: "cinq rondes", sound: "cinq sons proches", soft: "cinq douces" },
      ex: { red: ["le dos d'un livre", "un bouton, un couvercle, un câble"], wood: ["le bord de la table, une rayure", "une poignée, un cadre"], round: ["un cadran, une tasse vue d'en haut", "un bouton, une lampe"], sound: ["le frigo qui ronronne", "des pas, le vent, ton souffle"], soft: ["le col du pull", "un coussin, le tapis"] },
      touch: "touche l'eau à chaque trouvaille", hush: "la nature se tait — écoute la pièce", sixth: "encore une, avec un détail ?", enough: "ce qui est trouvé suffit",
      stop: "Arrête-toi.", notice: "Qu'est-ce que tu n'avais pas vu avant ?", breathe: "inspire… et expire",
      total: (n) => `${n} choses autour de toi`, last: (n) => `la dernière fois — ${n}`,
    },
    de: {
      open: ["Drei Minuten lang: schau dich um, nicht aufs Handy.", "Ich nenne, wonach du suchst. Finde fünf solche Dinge in deiner Nähe.", "Gefunden? Benenne es innerlich mit einem Detail und berühre das Wasser, ohne hinzusehen.", "Jeder Fund ist ein Stein auf dem Steinmann."],
      openShort: ["Schau dich um. Gefunden — berühre das Wasser, ohne hinzusehen."],
      begin: "Beginnen", next: "Weiter", done: "Fertig",
      cats: { red: "Rotes", wood: "Hölzernes", round: "Rundes", sound: "was klingt", soft: "Weiches" },
      sub: { red: "fünf rote Dinge um dich", wood: "fünf aus Holz", round: "fünf runde", sound: "fünf Geräusche in der Nähe", soft: "fünf weiche" },
      ex: { red: ["ein Buchrücken", "ein Knopf, ein Deckel, ein Kabel"], wood: ["die Tischkante mit Kratzer", "ein Türgriff, ein Rahmen"], round: ["ein Zifferblatt, eine Tasse von oben", "ein Knopf, eine Lampe"], sound: ["das Summen des Kühlschranks", "Schritte, Wind, dein Atem"], soft: ["der Pulloverkragen", "ein Kissen, der Teppich"] },
      touch: "berühre das Wasser bei jedem Fund", hush: "die Natur wird still — hör in den Raum", sixth: "noch eins — mit Detail?", enough: "was gefunden ist, genügt",
      stop: "Halt an.", notice: "Was davon hattest du vorher nicht gesehen?", breathe: "einatmen… und aus",
      total: (n) => `${n} Dinge um dich`, last: (n) => `letztes Mal — ${n}`,
    },
    th: {
      open: ["สามนาทีนี้ มองรอบตัว ไม่ใช่มองโทรศัพท์", "ฉันจะบอกว่าให้หาอะไร หาสิ่งแบบนั้นใกล้ตัวห้าอย่าง", "เจอแล้ว เรียกชื่อในใจพร้อมรายละเอียด แล้วแตะน้ำโดยไม่ต้องมอง", "ทุกสิ่งที่เจอคือหินหนึ่งก้อนบนกองหิน"],
      openShort: ["มองรอบตัว เจอแล้วแตะน้ำโดยไม่ต้องมอง"],
      begin: "เริ่ม", next: "ต่อไป", done: "เสร็จ",
      cats: { red: "สีแดง", wood: "ไม้", round: "ทรงกลม", sound: "สิ่งที่มีเสียง", soft: "นุ่ม" },
      sub: { red: "ของสีแดงห้าอย่างรอบตัว", wood: "ของทำจากไม้ห้าอย่าง", round: "ของทรงกลมห้าอย่าง", sound: "เสียงใกล้ตัวห้าเสียง", soft: "ของนุ่มห้าอย่าง" },
      ex: { red: ["สันหนังสือ", "ปุ่ม ฝา สายไฟ"], wood: ["ขอบโต๊ะมีรอยขีด", "ลูกบิดประตู กรอบรูป"], round: ["หน้าปัดนาฬิกา แก้วจากด้านบน", "ปุ่ม โคมไฟ"], sound: ["เสียงตู้เย็น", "เสียงเท้า ลม ลมหายใจ"], soft: ["คอเสื้อ", "หมอน พรมใต้เท้า"] },
      touch: "แตะน้ำทุกครั้งที่เจอ", hush: "ธรรมชาติเงียบลง ฟังเสียงในห้อง", sixth: "อีกหนึ่งอย่าง พร้อมรายละเอียด?", enough: "เจอเท่าไรก็พอแล้ว",
      stop: "หยุด", notice: "อะไรในนี้ที่ก่อนหน้านี้ไม่เคยสังเกต?", breathe: "หายใจเข้า… และออก",
      total: (n) => `${n} สิ่งรอบตัวคุณ`, last: (n) => `ครั้งก่อน — ${n}`,
    },
    vi: {
      open: ["Ba phút này, hãy nhìn quanh, đừng nhìn điện thoại.", "Mình sẽ nói cần tìm gì. Hãy tìm năm thứ như vậy gần bạn.", "Tìm thấy — gọi tên trong đầu kèm một chi tiết và chạm vào mặt nước, không cần nhìn.", "Mỗi lần tìm thấy là một viên đá đặt lên chồng đá."],
      openShort: ["Nhìn quanh. Tìm thấy — chạm vào nước, không cần nhìn."],
      begin: "Bắt đầu", next: "Tiếp", done: "Xong",
      cats: { red: "màu đỏ", wood: "bằng gỗ", round: "hình tròn", sound: "thứ phát ra tiếng", soft: "mềm" },
      sub: { red: "năm thứ màu đỏ quanh bạn", wood: "năm thứ bằng gỗ", round: "năm thứ hình tròn", sound: "năm âm thanh gần bạn", soft: "năm thứ mềm" },
      ex: { red: ["gáy sách", "nút bấm, nắp, dây điện"], wood: ["mép bàn có vết xước", "tay nắm cửa, khung ảnh"], round: ["mặt đồng hồ, miệng cốc", "nút bấm, đèn"], sound: ["tiếng tủ lạnh", "bước chân, gió, hơi thở"], soft: ["cổ áo len", "gối, tấm thảm dưới chân"] },
      touch: "chạm vào nước mỗi lần tìm thấy", hush: "thiên nhiên lặng đi — hãy nghe căn phòng", sixth: "thêm một thứ — kèm chi tiết?", enough: "tìm được bao nhiêu là đủ",
      stop: "Dừng lại.", notice: "Điều gì ở đây trước giờ bạn chưa thấy?", breathe: "hít vào… và thở ra",
      total: (n) => `${n} thứ quanh bạn`, last: (n) => `lần trước — ${n}`,
    },
  };
  function plRu(n, a, b, c) { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; }

  /* ---------- the stones: each category leaves its own material */
  const CATS = [
    { key: "red", mineral: "kat-jasper", ring: 0.45, soft: 0, flat: 0.45 },
    { key: "wood", mineral: "kat-wood", ring: 0.2, soft: 0.25, flat: 0.55, long: true },
    { key: "round", mineral: "quartz", ring: 0.55, soft: 0, flat: 0.18, round: true },
    { key: "sound", mineral: "basalt", ring: 1, soft: 0, flat: 0.4, hush: true },
    { key: "soft", mineral: "kat-pumice", ring: 0, soft: 1, flat: 0.3 },
  ];
  function addMinerals() {
    const M = window.DSMStones && window.DSMStones.MINERALS;
    if (!M || M["kat-jasper"]) return;
    M["kat-jasper"] = { base: [146, 58, 46], alt: [108, 38, 32], speck: [64, 22, 20], speck2: [196, 128, 104], speckK: 0.05, veins: 0.35 };
    M["kat-wood"] = { base: [146, 112, 80], alt: [98, 72, 50], speck: [66, 48, 34], speck2: [190, 156, 118], speckK: 0.03, veins: 0, bands: 1.6 };
    M["kat-pumice"] = { base: [204, 198, 186], alt: [170, 164, 152], speck: [118, 112, 104], speck2: [232, 228, 220], speckK: 0.2, veins: 0 };
  }
  // the i-th stone of a cairn (0 = base); the 6th is a small cap stone
  function pebbleSpec(cat, ci, i, light) {
    const k = Math.pow(0.86, i);
    let w = Math.round((cat.long ? 100 : 86) * k), h = Math.round((cat.round ? 48 : cat.long ? 34 : 40) * Math.pow(0.9, i));
    if (i >= 5) { w = Math.round(w * 0.8); h = Math.round(h * 0.85); }
    return { seed: 3100 + ci * 37 + i * 11, w, h, mineral: cat.mineral, wet: cat.soft ? 0.12 : 0.45, flat: cat.flat, dpr: Math.min(window.devicePixelRatio || 1, 2), light };
  }

  const CSS = `
  .kat-world { position: absolute; inset: 0; pointer-events: none; z-index: 1; overflow: hidden; }
  .kat-cairn { position: absolute; left: 0; top: 0; width: 0; height: 0; will-change: transform; }
  .kat-stack, .kat-refl { position: absolute; left: 0; top: 0; width: 0; height: 0; }
  .kat-refl { transform: scaleY(-1); opacity: .26; filter: blur(1.4px) brightness(.8); }
  .kat-peb { position: absolute; left: 0; bottom: 0; display: block; transform-origin: 50% 100%; }
  .kat-refl .kat-peb { -webkit-mask-image: linear-gradient(to top, rgba(0,0,0,.9), transparent 75%); mask-image: linear-gradient(to top, rgba(0,0,0,.9), transparent 75%); }
  .kat-shadow { opacity: 0; transition: opacity .5s; position: absolute; left: -64px; top: -10px; width: 128px; height: 20px; border-radius: 50%;
    background: radial-gradient(closest-side, rgba(0,14,22,.42), rgba(0,14,22,.16) 60%, transparent); }
  .kat-meniscus { position: absolute; left: -54px; top: -4px; width: 108px; height: 8px; border-radius: 50%;
    border-top: 1px solid rgba(255,255,255,.22); filter: blur(.6px); opacity: 0; transition: opacity 1s; }
  .kat-cairn.has .kat-meniscus, .kat-cairn.has .kat-shadow { opacity: 1; }
  .kat-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 2; padding: 0 22px; }
  .kat-word { font-family: var(--serif); font-size: clamp(40px, 12vw, 64px); font-weight: 400; letter-spacing: .01em; line-height: 1.05; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .kat-sub { margin-top: 8px; font-size: 15px; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .kat-hint { margin-top: 6px; font-size: 13.5px; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; transition: opacity .8s; }
  .kat-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .kat-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .rite-kat .kat-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-kat .kat-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .rite-kat .kat-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; pointer-events: none; }
  .rite-kat .kat-foot > * { pointer-events: auto; }
  @media (prefers-reduced-motion: reduce) { .kat-line { transition: none; } }`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    addMinerals();
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_kat_v1", []);
    const seen = ls.get("dsm_kat_seen", false);
    const inProgram = Boolean(ctx.stepSec);
    const budget = ctx.stepSec || 180;
    const window1 = clamp((budget - 30) / 5, 16, 40); // how long a category waits before offering «next»
    let alive = true, ended = false, phase = "open", ci = -1, found = 0, extra = 0, catE = 0, idleE = 0, e = 0;
    let exampleShown = false, nextShown = false, graceT = 0, counts = [];
    const offs = [];
    const chop0 = W.params.chopT != null ? W.params.chopT : W.params.chop;

    if (!document.getElementById("kat-css")) {
      const st = document.createElement("style");
      st.id = "kat-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-kat");
    scr.insertAdjacentHTML("beforeend", `
      <div class="kat-world"></div>
      <div class="kat-top layer">
        <div class="kat-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="kat-center"><div class="kat-word"></div><div class="kat-sub"></div><div class="kat-hint"></div></div>
      <div class="kat-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { world: $(".kat-world"), word: $(".kat-word"), sub: $(".kat-sub"), hint: $(".kat-hint"), center: $(".kat-center"), foot: $(".kat-foot") };
    $(".rite-x").addEventListener("click", () => end(false));

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const sunLight = () => { const s = W._sun; return [s && s.dir[0] > 0.02 ? 0.45 : -0.45, -0.6, 0.66]; };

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
    // a line rises out of the water near the horizon, lingers, then the wind takes it
    function rise(text, o = {}) {
      const el = document.createElement("div");
      el.className = `kat-line ${o.cls || ""}`;
      el.textContent = text;
      const hy = W.horizonY();
      el.style.top = `${o.y != null ? o.y : clamp(hy + 26, innerHeight * 0.3, innerHeight * 0.55)}px`;
      document.body.appendChild(el);
      const wp = W.screenToWater(innerWidth / 2, Math.max(hy + 40, innerHeight * 0.5));
      if (wp && o.ripple !== false) W.ripple(wp[0], wp[1], 0.5);
      if (el.animate) el.animate([{ opacity: 0, transform: "translateY(22px)", filter: "blur(6px)" }, { opacity: 1, transform: "translateY(0)", filter: "blur(0)" }], { duration: 1100, easing: "cubic-bezier(.2,.7,.2,1)" });
      const life = (o.life || 5) * 1000;
      const kill = setTimeout(() => {
        if (window.DSMWind) window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove());
        else el.remove();
      }, life);
      offs.push(() => { clearTimeout(kill); el.remove(); });
      return el;
    }
    function stone(label, fn, o = {}) {
      const el = ctx.stoneEl({ seed: o.seed || 760 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStone = () => { ui.foot.innerHTML = ""; };

    /* ---------- cairns standing in the shallows, anchored to the water so they sway with the world */
    const cairns = [];
    function anchorAt(sx, sy) { return W.screenToWater(sx, Math.max(sy, W.horizonY() + 8)); }
    function frontY() { return innerHeight * (innerHeight < 700 ? 0.76 : 0.74); }
    function newCairn() {
      const el = document.createElement("div");
      el.className = "kat-cairn";
      el.innerHTML = '<div class="kat-shadow"></div><div class="kat-refl"></div><div class="kat-stack"></div><div class="kat-meniscus"></div>';
      ui.world.appendChild(el);
      const a = anchorAt(innerWidth / 2, frontY()) || [0, 4];
      const c = { el, stack: el.querySelector(".kat-stack"), refl: el.querySelector(".kat-refl"), x: a[0], z: a[1], z0: a[1], top: 0, n: 0, lastW: 0, moving: null };
      cairns.push(c);
      return c;
    }
    // the stone is lowered by an unseen hand, touches, rocks a little and settles
    function placeStone(c, cat, i) {
      const spec = pebbleSpec(cat, ci, i, sunLight());
      const url = window.DSMStones.renderStone(spec);
      const dx = i === 0 ? 0 : (((spec.seed * 7) % 13) - 6) * (i >= 5 ? 0.4 : 0.8);
      const rot = (((spec.seed * 5) % 9) - 4) * 0.9;
      const bottom = i === 0 ? -spec.h * 0.22 : c.top - (c.lastH || 0) * 0.3;
      const mk = () => {
        const im = document.createElement("img");
        im.className = "kat-peb";
        im.src = url;
        im.alt = "";
        im.style.width = `${spec.w}px`;
        im.style.height = `${spec.h}px`;
        im.style.left = `${-spec.w / 2 + dx}px`;
        im.style.bottom = `${bottom}px`;
        im.style.transform = `rotate(${rot}deg)`;
        return im;
      };
      const im = mk(), rf = mk();
      c.stack.appendChild(im);
      c.refl.appendChild(rf);
      c.top = bottom + spec.h;
      c.lastH = spec.h;
      c.n++;
      c.el.classList.add("has");
      const land = 0.46;
      if (im.animate) {
        const kf = [
          { transform: `translateY(-70px) rotate(${rot - 3}deg)`, opacity: 0 },
          { transform: `translateY(-30px) rotate(${rot - 2}deg)`, opacity: 1, offset: 0.4 },
          { transform: `translateY(0) rotate(${rot + 1.6}deg)`, offset: 0.72 },
          { transform: `translateY(0) rotate(${rot - 0.8}deg)`, offset: 0.86 },
          { transform: `translateY(0) rotate(${rot}deg)` },
        ];
        im.animate(kf, { duration: land * 1000 / 0.72, easing: "cubic-bezier(.45,0,.75,1)" });
        rf.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: land * 1000 / 0.72 });
      }
      later(land, () => {
        if (soundOn() && AC.playStone) AC.playStone({ size: clamp(1 - i * 0.2, 0, 1), ring: cat.ring, soft: cat.soft, gain: 0.07 });
        SN.haptic(cat.soft ? "soft" : "light");
        const s = W.waterToScreen(c.x, 0, c.z);
        if (s) { const wp = W.screenToWater(s[0], s[1] + 4); if (wp) W.ripple(wp[0], wp[1], 0.45 + 0.08 * i); }
      });
    }
    // the finished cairn walks off along the shore to its own place in the distance
    const SLOTS = [[0.2, 0.42], [0.8, 0.42], [0.31, 0.22], [0.69, 0.22], [0.5, 0.12]];
    function sendAway(c, k) {
      const [sx, f] = SLOTS[k];
      const hy = W.horizonY();
      const a = anchorAt(sx * innerWidth, hy + (frontY() - hy) * f) || [c.x, c.z * 3];
      c.moving = { fx: c.x, fz: c.z, tx: a[0], tz: a[1], t: 0, dur: 2.4 };
    }
    function place(c) {
      const s = W.waterToScreen(c.x, 0, c.z);
      if (!s) { c.el.style.opacity = "0"; return; }
      const k = clamp(c.z0 / c.z, 0.08, 1.4);
      c.el.style.opacity = "1";
      c.el.style.transform = `translate3d(${s[0].toFixed(1)}px, ${s[1].toFixed(1)}px, 0) scale(${k.toFixed(3)})`;
      c.el.style.filter = k < 0.7 ? `blur(${((0.7 - k) * 0.9).toFixed(2)}px) saturate(${(0.7 + k * 0.4).toFixed(2)})` : "";
    }

    /* ---------- the water calms as the categories close */
    function settleWater(u) { W.set("chop", Math.max(0.1, chop0 * (1 - 0.75 * u) + 0.1 * u)); }

    /* ---------- flow */
    function openRite() {
      ui.center.style.top = `${Math.max(64, W.horizonY() - 150)}px`;
      const lines = !seen && !inProgram ? T.open : T.openShort;
      const every = 2.6;
      // the lines surface one under another and stay until the start, then the wind takes them all
      const y0 = Math.max(70, Math.min(innerHeight * 0.16, W.horizonY() - 120));
      let y = y0;
      const els = [];
      lines.forEach((l, i) => later(0.3 + i * every, () => {
        const el = rise(l, { life: 600, y, cls: i === 0 ? "" : "small" });
        els.push(el);
        y += el.getBoundingClientRect().height + 14;
      }));
      later(Math.min(lines.length * every - 0.6, 3.4), () => {
        stone(T.begin, () => {
          clearStone();
          ls.set("dsm_kat_seen", true);
          els.forEach((el, i) => setTimeout(() => window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove(), i * 120));
          later(0.9, () => startCat(0));
        }, { mineral: "jade", delay: 0 });
      });
      if (soundOn() && AC.playBreath) later(0.6, () => AC.playBreath({ inhale: false, dur: 4.5, level: 0.35, warmth: 0.6 }));
    }
    let cur = null;
    function startCat(i) {
      ci = i;
      found = 0; extra = 0; catE = 0; idleE = 0; exampleShown = false; nextShown = false; graceT = 0;
      phase = "cat";
      const cat = CATS[i];
      // pre-cut this category's stones (and the next one's) between frames, so a touch never waits
      if (window.DSMStones.renderLater) {
        for (let j = 0; j < 6; j++) window.DSMStones.renderLater(pebbleSpec(cat, i, j, sunLight()), () => {});
      }
      cur = newCairn();
      place(cur);
      ui.center.style.top = `${Math.max(64, W.horizonY() - 150)}px`;
      surface(ui.word, T.cats[cat.key]);
      later(0.5, () => surface(ui.sub, T.sub[cat.key]));
      later(1.1, () => surface(ui.hint, cat.hush ? T.hush : i === 0 ? T.touch : ""));
      if (soundOn()) AC.playCue(i % 2 ? 330 : 392, 0.5, 0.026);
      if (cat.hush) AMB.duck(0.92);
      else AMB.duck(0.4);
    }
    function find() {
      if (phase !== "cat" || !cur) return;
      const cat = CATS[ci];
      idleE = 0;
      if (found < 5) {
        placeStone(cur, cat, found);
        found++;
        if (found === 5) {
          graceT = 3.2;
          later(0.8, () => { if (phase === "cat" && found === 5 && !extra) surface(ui.hint, T.sixth); });
        }
      } else if (!extra && graceT > 0) {
        extra = 1;
        placeStone(cur, cat, 5);
        graceT = Math.min(graceT, 1.1);
      }
    }
    function closeCat() {
      if (phase !== "cat") return;
      phase = "turn";
      clearStone();
      const n = found + extra;
      counts[ci] = n;
      if (soundOn()) AC.playCue(ci === 4 ? 294 : 440, 0.7, 0.03);
      SN.haptic("success");
      settleWater((ci + 1) / CATS.length);
      const words = [ui.word, ui.sub, ui.hint];
      const go = () => {
        words.forEach((el) => { el.textContent = ""; el.dataset.t = ""; el.style.opacity = ""; });
        if (ci + 1 < CATS.length) startCat(ci + 1);
        else closing();
      };
      if (window.DSMWind && ui.word.textContent) {
        Promise.all(words.filter((el) => el.textContent).map((el) => window.DSMWind.blowAway(el, { dir: 1 }))).then(() => { if (alive) later(0.25, go); });
      } else later(0.8, go);
      if (cur) { sendAway(cur, ci); cur = null; }
    }
    function closing() {
      phase = "exit";
      AMB.duck(0.55);
      settleWater(1.2);
      W.set("chop", 0.08);
      ui.center.style.top = `${Math.max(64, W.horizonY() - 150)}px`;
      surface(ui.word, T.stop);
      later(1.6, () => surface(ui.sub, T.notice));
      later(6.4, () => {
        surface(ui.hint, T.breathe);
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 4, level: 0.4 }); later(4.2, () => AC.playBreath({ inhale: false, dur: 5, level: 0.38 })); }
        SN.breathPulse && SN.breathPulse("in", 4);
      });
      later(inProgram ? 11 : 12.5, () => {
        surface(ui.hint, "");
        const total = counts.reduce((a, b) => a + (b || 0), 0);
        const prev = history.length ? history[history.length - 1] : null;
        history.push({ at: Date.now(), counts: counts.slice(), sec: Math.round(e) });
        ls.set("dsm_kat_v1", history.slice(-30));
        surface(ui.word, String(total));
        surface(ui.sub, T.total(total).replace(/^\d+\s*/, ""));
        if (prev && prev.counts) later(1.2, () => surface(ui.hint, T.last(prev.counts.reduce((a, b) => a + (b || 0), 0))));
        if (ctx.track) ctx.track("kategorii_done", { total, counts: counts.join(",") });
        later(1.4, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
      });
    }
    function offerNext() {
      if (nextShown) return;
      nextShown = true;
      surface(ui.hint, T.enough);
      stone(T.next, () => closeCat(), { mineral: "slate", w: 120, h: 70, cls: "small", fs: 14 });
    }

    /* ---------- touch anywhere on the water = one find (works without looking) */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".kat-top, .kat-foot, .stone, button, a, input");
    const down = (ev) => {
      if (!alive || phase !== "cat" || skip(ev)) return;
      const wp = W.screenToWater(ev.clientX, Math.max(ev.clientY, W.horizonY() + 14));
      if (wp) W.ripple(wp[0], wp[1], 0.35);
      find();
    };
    const key = (ev) => { if (ev.code === "Space" || ev.key === " " || ev.key === "Enter") { if (phase === "cat") { ev.preventDefault(); find(); } } };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key);
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("keydown", key);
      document.documentElement.dataset.riteTap = "";
    });

    /* ---------- frame: time, cairns, grace windows */
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt;
      ctx.addTime(dt);
      for (const c of cairns) {
        if (c.moving) {
          const m = c.moving;
          m.t += dt / m.dur;
          const u = m.t >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * m.t);
          c.x = m.fx + (m.tx - m.fx) * u;
          c.z = m.fz + (m.tz - m.fz) * u;
          if (m.t >= 1) c.moving = null;
        }
        place(c);
      }
      if (phase === "cat") {
        catE += dt;
        idleE += dt;
        if (graceT > 0) { graceT -= dt; if (graceT <= 0) closeCat(); return; }
        if (!exampleShown && found === 0 && idleE > Math.min(8, window1 * 0.35)) {
          exampleShown = true;
          const ex = T.ex[CATS[ci].key], k = ci;
          surface(ui.hint, `«${ex[0]}»`);
          later(4.5, () => { if (ci === k && phase === "cat" && !nextShown) surface(ui.hint, `«${ex[1]}»`); });
        }
        if (!nextShown && catE > window1) offerNext();
      }
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".kat-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", chop0);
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
