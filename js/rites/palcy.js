/* Rite: «Пальцевая гимнастика» (catalog: palcevaya-gimnastika) — «Пальцы на воде».
 * The card: palms on a surface, fingertips touching it; lift and lower the fingers one at a time — first both hands
 * together (1-2-3-4-5 and back), then as two waves toward each other (right from the thumb, left from the little
 * finger), then faster while every finger still lifts on its own. The anchors are the touch of the pad and the
 * light tap as it comes down; the facts at the end are how many times you missed and whether it got smoother.
 *
 * So the surface is the glass of the phone, and the glass is still water. On a phone lying on the table, the five
 * fingertips of one hand rest on the water (real multitouch: the phone sees all five pads); under each pad a warm
 * light. Lifting a finger lets the light go and the water lets go of the pad; lowering it is a "plip", a ring, a tick
 * — each finger its own drop. The phone knows exactly which finger came down, so a wrong finger is a fact, not a
 * guess. The other hand does the same on the table: its five lights glow far across the water and keep the beat
 * with you (the phone can't feel that hand, and says so by not counting it). On a laptop both hands are measured:
 * the home row of the keyboard (A S D F · J K L ; and the space bar for the thumbs) is the table, and the
 * two hands' simultaneity is measured too. A touch that can't fit five pads falls back to touching the lights.
 * The person leads the tempo; the next finger only glows. In the waves phase the two hands meet in the middle
 * (both middle fingers) — a bright ring where they cross. Exit: shake the hands, fists, one breath; then
 * the plain facts: steps, misses (start vs end), and on a keyboard how often the hands came down together. */
(function () {
  "use strict";
  const ID = "palcevaya-gimnastika";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };

  /* ---------- words (ru/en first-class; the rest short and hand-written; unknown → en) */
  const TX = {
    ru: {
      openGlass: ["Положи телефон на стол перед собой.", "Пять подушечек одной руки лягут на воду, вторая рука — рядом, на столе.", "Поднимай пальцы по одному. Опустил — лёгкий стук по воде."],
      openKeys: ["Ладони на клавиатуру: левая — A S D F, правая — J K L ;", "Большие пальцы — на пробел. Плечи опусти, один медленный выдох.", "Поднимай и опускай пальцы по одному — каждое касание звучит на воде."],
      openShort: ["Подушечки на воду. Пальцы — по одному, каждый отдельно."],
      begin: "Начать", done: "Готово",
      place: "Положи пять подушечек на воду",
      placeN: (n) => `${n} из 5`,
      placeHint: "телефон лежит, рука свободна, пальцы чуть согнуты",
      tapMode: "все пять не помещаются — касайся огоньков по одному",
      keysHint: "A S D F · пробел · J K L ;",
      p1: "Вместе", p1s: "обе руки: 1-2-3-4-5 и обратно", p1h: "каждый палец отдельно, остальные лежат",
      p2: "Навстречу", p2s: "одна рука от большого, другая от мизинца", p2h: "в середине волны встречаются",
      p3: "Быстрее", p3s: "но каждый палец по-прежнему отдельно", p3h: "",
      other: "вторая рука делает то же на столе",
      otherAsync: "вторая рука — навстречу, на столе",
      slow: "сбился — замедлись и собери спокойно",
      back: "положи руку обратно на воду",
      shake: "Встряхни кисти.", fists: "Сожми и разожми кулаки пару раз.", breathe: "вдох… и выдох",
      acc: (p) => `точность ${p}%`,
      steps: (n) => `${n} ${plRu(n, "шаг", "шага", "шагов")}`,
      errs: (a, b) => (a + b === 0 ? "без ошибок" : `ошибок: в начале ${a}, в конце ${b}`),
      together: (k, n) => `руки вместе — ${k} из ${n}`,
      last: (p) => `в прошлый раз — ${p}%`,
    },
    en: {
      openGlass: ["Lay the phone on the table in front of you.", "The five fingertips of one hand rest on the water; the other hand rests beside it on the table.", "Lift the fingers one at a time. Lowering one is a light tap on the water."],
      openKeys: ["Hands on the keyboard: left on A S D F, right on J K L ;", "Thumbs on the space bar. Drop the shoulders, one slow breath out.", "Lift and lower the fingers one at a time — every touch sounds on the water."],
      openShort: ["Fingertips on the water. One finger at a time, each on its own."],
      begin: "Begin", done: "Done",
      place: "Rest five fingertips on the water",
      placeN: (n) => `${n} of 5`,
      placeHint: "the phone lies flat, the hand loose, fingers slightly curved",
      tapMode: "all five don't fit — touch the lights one by one",
      keysHint: "A S D F · space · J K L ;",
      p1: "Together", p1s: "both hands: 1-2-3-4-5 and back", p1h: "each finger on its own, the rest stay down",
      p2: "Toward each other", p2s: "one hand from the thumb, the other from the little finger", p2h: "the waves meet in the middle",
      p3: "Faster", p3s: "but every finger still lifts on its own", p3h: "",
      other: "the other hand does the same on the table",
      otherAsync: "the other hand goes the other way, on the table",
      slow: "lost it — slow down and gather it calmly",
      back: "rest the hand back on the water",
      shake: "Shake out your hands.", fists: "Clench and open your fists a couple of times.", breathe: "breathe in… and out",
      acc: (p) => `${p}% accurate`,
      steps: (n) => `${n} ${n === 1 ? "step" : "steps"}`,
      errs: (a, b) => (a + b === 0 ? "no misses" : `misses: ${a} at the start, ${b} at the end`),
      together: (k, n) => `hands together — ${k} of ${n}`,
      last: (p) => `last time — ${p}%`,
    },
    uk: {
      openGlass: ["Поклади телефон на стіл перед собою.", "П'ять подушечок однієї руки — на воду, друга рука поруч, на столі.", "Піднімай пальці по одному. Опустив — легкий стук по воді."],
      openKeys: ["Долоні на клавіатуру: ліва — A S D F, права — J K L ;", "Великі пальці — на пробіл. Плечі донизу, один повільний видих.", "Піднімай і опускай пальці по одному — кожен дотик звучить на воді."],
      openShort: ["Подушечки на воду. Пальці — по одному, кожен окремо."],
      begin: "Почати", done: "Готово",
      place: "Поклади п'ять подушечок на воду", placeN: (n) => `${n} з 5`, placeHint: "телефон лежить, рука вільна, пальці трохи зігнуті",
      tapMode: "усі п'ять не вміщуються — торкайся вогників по одному", keysHint: "A S D F · пробіл · J K L ;",
      p1: "Разом", p1s: "обидві руки: 1-2-3-4-5 і назад", p1h: "кожен палець окремо, решта лежать",
      p2: "Назустріч", p2s: "одна рука від великого, інша від мізинця", p2h: "посередині хвилі зустрічаються",
      p3: "Швидше", p3s: "але кожен палець і далі окремо", p3h: "",
      other: "друга рука робить те саме на столі", otherAsync: "друга рука — назустріч, на столі",
      slow: "збився — сповільнись і збери спокійно", back: "поклади руку назад на воду",
      shake: "Струсни кисті.", fists: "Стисни й розтисни кулаки кілька разів.", breathe: "вдих… і видих",
      acc: (p) => `точність ${p}%`, steps: (n) => `кроків: ${n}`,
      errs: (a, b) => (a + b === 0 ? "без помилок" : `помилок: на початку ${a}, наприкінці ${b}`),
      together: (k, n) => `руки разом — ${k} з ${n}`, last: (p) => `минулого разу — ${p}%`,
    },
    es: {
      openGlass: ["Deja el teléfono sobre la mesa, frente a ti.", "Las cinco yemas de una mano sobre el agua; la otra mano al lado, en la mesa.", "Levanta los dedos de uno en uno. Al bajar — un toque leve en el agua."],
      openKeys: ["Manos en el teclado: izquierda en A S D F, derecha en J K L ;", "Pulgares en la barra espaciadora. Hombros abajo, una exhalación lenta.", "Levanta y baja los dedos de uno en uno — cada toque suena en el agua."],
      openShort: ["Yemas sobre el agua. Un dedo cada vez, cada uno por separado."],
      begin: "Empezar", done: "Listo",
      place: "Apoya cinco yemas en el agua", placeN: (n) => `${n} de 5`, placeHint: "el teléfono plano, la mano suelta, los dedos algo curvados",
      tapMode: "no caben los cinco — toca las luces de una en una", keysHint: "A S D F · espacio · J K L ;",
      p1: "Juntas", p1s: "ambas manos: 1-2-3-4-5 y de vuelta", p1h: "cada dedo por separado, los demás quietos",
      p2: "Al encuentro", p2s: "una mano desde el pulgar, la otra desde el meñique", p2h: "las olas se cruzan en el medio",
      p3: "Más rápido", p3s: "pero cada dedo sigue subiendo solo", p3h: "",
      other: "la otra mano hace lo mismo en la mesa", otherAsync: "la otra mano va al revés, en la mesa",
      slow: "te perdiste — más despacio y recomponlo con calma", back: "vuelve a apoyar la mano en el agua",
      shake: "Sacude las manos.", fists: "Cierra y abre los puños un par de veces.", breathe: "inhala… y exhala",
      acc: (p) => `precisión ${p}%`, steps: (n) => `${n} pasos`,
      errs: (a, b) => (a + b === 0 ? "sin fallos" : `fallos: ${a} al inicio, ${b} al final`),
      together: (k, n) => `manos juntas — ${k} de ${n}`, last: (p) => `la última vez — ${p}%`,
    },
    fr: {
      openGlass: ["Pose le téléphone sur la table devant toi.", "Les cinq pulpes d'une main sur l'eau ; l'autre main à côté, sur la table.", "Lève les doigts un par un. En redescendant — une petite touche sur l'eau."],
      openKeys: ["Mains sur le clavier : la gauche sur Q S D F, la droite sur J K L M", "Pouces sur la barre d'espace. Épaules basses, une expiration lente.", "Lève et repose les doigts un par un — chaque touche sonne sur l'eau."],
      openShort: ["Les pulpes sur l'eau. Un doigt à la fois, chacun seul."],
      begin: "Commencer", done: "Terminé",
      place: "Pose cinq pulpes de doigts sur l'eau", placeN: (n) => `${n} sur 5`, placeHint: "le téléphone à plat, la main détendue, les doigts un peu courbés",
      tapMode: "les cinq ne tiennent pas — touche les lumières une à une", keysHint: "Q S D F · espace · J K L M",
      p1: "Ensemble", p1s: "les deux mains : 1-2-3-4-5 et retour", p1h: "chaque doigt seul, les autres restent posés",
      p2: "À la rencontre", p2s: "une main depuis le pouce, l'autre depuis l'auriculaire", p2h: "les vagues se croisent au milieu",
      p3: "Plus vite", p3s: "mais chaque doigt se lève toujours seul", p3h: "",
      other: "l'autre main fait pareil sur la table", otherAsync: "l'autre main va en sens inverse, sur la table",
      slow: "perdu — ralentis et rassemble calmement", back: "repose la main sur l'eau",
      shake: "Secoue les mains.", fists: "Serre et ouvre les poings deux ou trois fois.", breathe: "inspire… et expire",
      acc: (p) => `précision ${p} %`, steps: (n) => `${n} pas`,
      errs: (a, b) => (a + b === 0 ? "sans erreur" : `erreurs : ${a} au début, ${b} à la fin`),
      together: (k, n) => `mains ensemble — ${k} sur ${n}`, last: (p) => `la dernière fois — ${p} %`,
    },
    de: {
      openGlass: ["Leg das Telefon vor dir auf den Tisch.", "Die fünf Fingerkuppen einer Hand ruhen auf dem Wasser, die andere Hand daneben auf dem Tisch.", "Heb die Finger einzeln. Beim Absenken — ein leichtes Tippen aufs Wasser."],
      openKeys: ["Hände auf die Tastatur: links A S D F, rechts J K L Ö", "Daumen auf die Leertaste. Schultern locker, einmal langsam ausatmen.", "Heb und senk die Finger einzeln — jede Berührung klingt auf dem Wasser."],
      openShort: ["Fingerkuppen aufs Wasser. Ein Finger nach dem anderen, jeder für sich."],
      begin: "Beginnen", done: "Fertig",
      place: "Leg fünf Fingerkuppen aufs Wasser", placeN: (n) => `${n} von 5`, placeHint: "Telefon flach, Hand locker, Finger leicht gebeugt",
      tapMode: "alle fünf passen nicht — berühr die Lichter einzeln", keysHint: "A S D F · Leertaste · J K L Ö",
      p1: "Zusammen", p1s: "beide Hände: 1-2-3-4-5 und zurück", p1h: "jeder Finger für sich, die anderen bleiben liegen",
      p2: "Aufeinander zu", p2s: "eine Hand vom Daumen, die andere vom kleinen Finger", p2h: "in der Mitte treffen sich die Wellen",
      p3: "Schneller", p3s: "aber jeder Finger hebt sich weiter einzeln", p3h: "",
      other: "die andere Hand macht dasselbe auf dem Tisch", otherAsync: "die andere Hand gegenläufig, auf dem Tisch",
      slow: "verloren — langsamer, ruhig neu sammeln", back: "leg die Hand zurück aufs Wasser",
      shake: "Schüttel die Hände aus.", fists: "Fäuste ein paarmal schließen und öffnen.", breathe: "einatmen… und aus",
      acc: (p) => `${p} % genau`, steps: (n) => `${n} Schritte`,
      errs: (a, b) => (a + b === 0 ? "ohne Fehler" : `Fehler: ${a} am Anfang, ${b} am Ende`),
      together: (k, n) => `Hände zusammen — ${k} von ${n}`, last: (p) => `letztes Mal — ${p} %`,
    },
    th: {
      openGlass: ["วางโทรศัพท์บนโต๊ะตรงหน้า", "ปลายนิ้วทั้งห้าของมือหนึ่งวางบนน้ำ อีกมือวางข้างๆ บนโต๊ะ", "ยกนิ้วทีละนิ้ว วางลง — แตะน้ำเบาๆ"],
      openKeys: ["วางมือบนคีย์บอร์ด: ซ้าย A S D F ขวา J K L ;", "นิ้วโป้งบนสเปซบาร์ ลดไหล่ หายใจออกช้าๆ หนึ่งครั้ง", "ยกและวางนิ้วทีละนิ้ว ทุกการแตะมีเสียงบนน้ำ"],
      openShort: ["ปลายนิ้วบนน้ำ ทีละนิ้ว แยกกันทุกนิ้ว"],
      begin: "เริ่ม", done: "เสร็จ",
      place: "วางปลายนิ้วทั้งห้าบนน้ำ", placeN: (n) => `${n} จาก 5`, placeHint: "โทรศัพท์วางราบ มือผ่อนคลาย นิ้วงอเล็กน้อย",
      tapMode: "วางไม่พอทั้งห้า — แตะแสงทีละดวง", keysHint: "A S D F · สเปซ · J K L ;",
      p1: "พร้อมกัน", p1s: "สองมือ: 1-2-3-4-5 แล้วกลับ", p1h: "ยกทีละนิ้ว นิ้วอื่นวางไว้",
      p2: "สวนทางกัน", p2s: "มือหนึ่งเริ่มจากโป้ง อีกมือจากนิ้วก้อย", p2h: "คลื่นสองข้างพบกันตรงกลาง",
      p3: "เร็วขึ้น", p3s: "แต่ยังยกทีละนิ้ว", p3h: "",
      other: "อีกมือทำแบบเดียวกันบนโต๊ะ", otherAsync: "อีกมือสวนทาง บนโต๊ะ",
      slow: "หลงจังหวะ — ช้าลง แล้วเริ่มใหม่สบายๆ", back: "วางมือกลับบนน้ำ",
      shake: "สะบัดมือ", fists: "กำและแบมือสองสามครั้ง", breathe: "หายใจเข้า… และออก",
      acc: (p) => `แม่นยำ ${p}%`, steps: (n) => `${n} ก้าว`,
      errs: (a, b) => (a + b === 0 ? "ไม่ผิดเลย" : `ผิด: ตอนต้น ${a} ตอนท้าย ${b}`),
      together: (k, n) => `สองมือพร้อมกัน ${k} จาก ${n}`, last: (p) => `ครั้งก่อน — ${p}%`,
    },
    vi: {
      openGlass: ["Đặt điện thoại lên bàn trước mặt.", "Năm đầu ngón của một tay đặt lên mặt nước; tay kia đặt cạnh, trên bàn.", "Nhấc từng ngón một. Hạ xuống — chạm nhẹ vào nước."],
      openKeys: ["Đặt tay lên bàn phím: trái A S D F, phải J K L ;", "Ngón cái trên phím cách. Thả lỏng vai, thở ra chậm một lần.", "Nhấc và hạ từng ngón — mỗi lần chạm vang lên trên mặt nước."],
      openShort: ["Đầu ngón trên mặt nước. Từng ngón một, mỗi ngón riêng."],
      begin: "Bắt đầu", done: "Xong",
      place: "Đặt năm đầu ngón lên mặt nước", placeN: (n) => `${n}/5`, placeHint: "điện thoại nằm phẳng, tay thả lỏng, ngón hơi cong",
      tapMode: "không đủ chỗ cho cả năm — chạm từng đốm sáng", keysHint: "A S D F · cách · J K L ;",
      p1: "Cùng nhau", p1s: "hai tay: 1-2-3-4-5 rồi ngược lại", p1h: "mỗi ngón riêng, các ngón khác nằm yên",
      p2: "Ngược chiều", p2s: "một tay từ ngón cái, tay kia từ ngón út", p2h: "hai làn sóng gặp nhau ở giữa",
      p3: "Nhanh hơn", p3s: "nhưng vẫn nhấc từng ngón riêng", p3h: "",
      other: "tay kia làm như vậy trên bàn", otherAsync: "tay kia đi ngược chiều, trên bàn",
      slow: "lạc nhịp — chậm lại và gom lại bình tĩnh", back: "đặt tay lại lên mặt nước",
      shake: "Vẩy nhẹ hai bàn tay.", fists: "Nắm và mở bàn tay vài lần.", breathe: "hít vào… và thở ra",
      acc: (p) => `chính xác ${p}%`, steps: (n) => `${n} bước`,
      errs: (a, b) => (a + b === 0 ? "không sai lần nào" : `sai: đầu ${a}, cuối ${b}`),
      together: (k, n) => `hai tay cùng lúc — ${k}/${n}`, last: (p) => `lần trước — ${p}%`,
    },
  };
  function plRu(n, a, b, c) { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; }

  /* ---------- the hand: fingertip positions (right hand, palm down, fingers away from you), in hand units */
  const TIPS = [null, [-0.95, 0.5], [-0.42, -0.28], [0.02, -0.42], [0.44, -0.32], [0.82, -0.02]];
  // keyboard: event.code (layout-independent) → [hand, finger]; thumbs share the space bar
  const KEYS = { KeyA: ["L", 5], KeyS: ["L", 4], KeyD: ["L", 3], KeyF: ["L", 2], KeyJ: ["R", 2], KeyK: ["R", 3], KeyL: ["R", 4], Semicolon: ["R", 5] };
  const KEY_LABEL = { L: [null, "␣", "F", "D", "S", "A"], R: [null, "␣", "J", "K", "L", ";"] };
  const BOUNCE = [1, 2, 3, 4, 5, 4, 3, 2];
  // the drop of each finger has its own voice: the thumb a large low drop, the little finger a small high one
  const DROP = [null, 0.72, 0.56, 0.44, 0.33, 0.22];

  const CSS = `
  .rite-pg .pg-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-pg .pg-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .rite-pg { touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
  .pg-cv { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
  .pg-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 2; padding: 0 22px; }
  .pg-word { font-family: var(--serif); font-size: clamp(32px, 9.4vw, 52px); font-weight: 400; line-height: 1.08; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .pg-sub { margin-top: 8px; font-size: 15px; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .pg-hint { margin-top: 6px; font-size: 13.5px; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .pg-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .pg-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .rite-pg .pg-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; pointer-events: none; }
  .rite-pg .pg-foot > * { pointer-events: auto; }`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_palcy_v1", []);
    const seen = ls.get("dsm_palcy_seen", false);
    const inProgram = Boolean(ctx.stepSec);
    const budget = ctx.stepSec || 120;
    // the catalog's proportions: entry 15 · together 30 · waves 45 · faster 20 · exit 10
    const countSec = Math.max(60, budget - 25);
    const PH = [
      { key: "p1", sec: countSec * (30 / 95), async: false },
      { key: "p2", sec: countSec * (45 / 95), async: true },
      { key: "p3", sec: countSec * (20 / 95), async: true, fast: true },
    ];
    const P = W.params;
    const orig = { chop: P.chopT != null ? P.chopT : P.chop, wind: P.windT != null ? P.windT : P.wind };

    // the device decides the surface: a keyboard on a laptop, the glass on a touch screen
    const touchPts = navigator.maxTouchPoints || 0;
    const finePointer = window.matchMedia && matchMedia("(pointer: fine)").matches;
    let mode = touchPts >= 5 && !finePointer ? "glass" : touchPts > 0 && !finePointer ? "tap" : "keys";
    const wide = () => innerWidth >= 700;

    let alive = true, ended = false, phase = "open", e = 0;
    let phIdx = -1, phE = 0, beat = 0;
    let glassHand = "R"; // which hand lies on the glass (found from the thumb at calibration)
    let calib = null; // { t0, ok } while waiting for five pads
    let done = { L: false, R: false }, tHit = { L: 0, R: 0 };
    const stats = { steps: 0, hits: 0, errs: 0, errByPh: [0, 0, 0], stepsByPh: [0, 0, 0], together: 0, pairs: 0, meets: 0, gaps: [] };
    let lastBeatAt = 0, recentErr = [], slowShown = -99, idleOff = 0, backShown = false;
    const offs = [];

    if (!document.getElementById("pg-css")) {
      const st = document.createElement("style");
      st.id = "pg-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-pg");
    scr.insertAdjacentHTML("beforeend", `
      <canvas class="pg-cv"></canvas>
      <div class="pg-top layer">
        <div class="pg-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="pg-center"><div class="pg-word"></div><div class="pg-sub"></div><div class="pg-hint"></div></div>
      <div class="pg-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { cv: $(".pg-cv"), word: $(".pg-word"), sub: $(".pg-sub"), hint: $(".pg-hint"), center: $(".pg-center"), foot: $(".pg-foot") };
    $(".rite-x").addEventListener("click", () => end(false));
    const g = ui.cv.getContext("2d");

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const haptic = (kind) => { if (window.DSMTouch) window.DSMTouch.buzz(kind); else SN.haptic(kind); };
    const placeCenter = () => { ui.center.style.top = `${Math.max(62, W.horizonY() - (innerHeight < 700 ? 176 : 196))}px`; };
    const blow = (el) => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove());
    const night = () => { const s = W._sun; return s && s.dir ? clamp((0.08 - s.dir[1]) / 0.16, 0, 1) : 0.5; };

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
      el.className = `pg-line ${o.cls || ""}`;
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
      const el = ctx.stoneEl({ seed: o.seed || 880 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStone = () => { ui.foot.innerHTML = ""; };

    /* ---------- lights: one under every fingertip */
    const mkHand = () => { const a = [null]; for (let f = 1; f <= 5; f++) a.push({ x: 0, y: 0, r: 20, glow: 0, flash: 0, err: 0, lift: 0, down: false, vis: 0, ring: [] }); return a; };
    const H = { L: mkHand(), R: mkHand() };
    const role = { L: "near", R: "near" }; // near (measured, in front) · far (the other hand on the table, across the water)
    let glassSpots = null; // calibrated pad positions on the glass, screen px

    function layout() {
      const w = innerWidth, h = innerHeight, hy = W.horizonY();
      const front = clamp(h * 0.74, hy + 120, h - 120);
      const place = (side, cx, cy, s) => {
        const sx = side === "R" ? 1 : -1;
        for (let f = 1; f <= 5; f++) { const L = H[side][f]; L.x = cx + sx * TIPS[f][0] * s; L.y = cy + TIPS[f][1] * s; L.r = s * 0.2; }
      };
      if (mode === "keys" || (mode === "tap" && wide())) {
        role.L = role.R = "near";
        const s = Math.min(w * 0.1, h * 0.16);
        place("L", w / 2 - Math.min(w * 0.19, s * 2.6), front, s);
        place("R", w / 2 + Math.min(w * 0.19, s * 2.6), front, s);
        return;
      }
      const near = glassHand, far = near === "R" ? "L" : "R";
      role[near] = "near"; role[far] = "far";
      if (glassSpots) {
        for (let f = 1; f <= 5; f++) { const L = H[near][f]; L.x = glassSpots[f][0]; L.y = glassSpots[f][1]; L.r = Math.min(w * 0.07, 30); }
      } else {
        const s = Math.min(w * 0.33, 150);
        place(near, w / 2 + (near === "R" ? 1 : -1) * s * 0.1, front + s * 0.05, s);
      }
      // the other hand, on the table, seen far across the water (smaller, flattened by distance)
      const fs = Math.min(w * 0.12, 64);
      place(far, w / 2, hy + Math.max(34, (h - hy) * 0.16), fs);
    }

    /* ---------- the sequence */
    const expected = () => {
      const ph = PH[phIdx];
      const f = BOUNCE[beat % BOUNCE.length];
      if (!ph || !ph.async) return { L: f, R: f };
      // two waves toward each other: right from the thumb, left from the little finger
      return { R: f, L: 6 - f };
    };
    const measured = () => (mode === "keys" || (mode === "tap" && wide()) ? ["L", "R"] : [glassHand]);

    function lower(side, f, x, y) {
      const L = H[side][f];
      L.flash = 1;
      const wp = W.screenToWater(x != null ? x : L.x, Math.max(y != null ? y : L.y, W.horizonY() + 12));
      if (wp) W.ripple(wp[0], wp[1], role[side] === "far" ? 0.35 : 0.62);
      L.ring.push({ t: 0, x: L.x, y: L.y, a: 1 });
      if (soundOn() && window.DSMTouch) window.DSMTouch.tap("water", { size: DROP[f], level: role[side] === "far" ? 0.45 : 0.85, haptic: "light" });
      else haptic("light");
    }
    function input(side, f, x, y) {
      if (phase !== "count") { if (side && f && phase !== "open") lower(side, f, x, y); return; }
      const ex = expected();
      const meas = measured();
      if (!meas.includes(side)) return;
      if (f === ex[side] && !done[side]) {
        done[side] = true;
        tHit[side] = e;
        stats.hits++;
        lower(side, f, x, y);
        recentErr.push(0);
      } else if (f !== ex[side]) {
        stats.errs++;
        stats.errByPh[phIdx]++;
        const L = H[side][f];
        L.err = 1;
        const wp = W.screenToWater(L.x, Math.max(L.y, W.horizonY() + 12));
        if (wp) W.ripple(wp[0], wp[1], 0.22);
        if (soundOn() && window.DSMTouch) window.DSMTouch.tap("stone", { mass: 0.2, level: 0.32, haptic: "soft" });
        else haptic("soft");
        recentErr.push(1);
      } else return;
      if (recentErr.length > 8) recentErr.shift();
      const misses = recentErr.reduce((a, b) => a + b, 0);
      if (misses >= 3 && e - slowShown > 12) { slowShown = e; recentErr = []; surface(ui.hint, T.slow); later(4.5, () => { if (ui.hint.dataset.t === T.slow) surface(ui.hint, ""); }); }
      if (meas.every((s) => done[s])) completeBeat();
    }
    function completeBeat() {
      const ex = expected();
      const meas = measured();
      stats.steps++;
      stats.stepsByPh[phIdx]++;
      if (lastBeatAt) { const gp = e - lastBeatAt; if (gp > 0.12 && gp < 6) stats.gaps.push(gp); }
      lastBeatAt = e;
      if (meas.length === 2) {
        stats.pairs++;
        if (Math.abs(tHit.L - tHit.R) < 0.15) stats.together++;
      } else {
        // the other hand keeps the beat on the table: its light answers far across the water
        const far = glassHand === "R" ? "L" : "R";
        lower(far, ex[far]);
      }
      // the waves meet: both middle fingers at once
      if (PH[phIdx] && PH[phIdx].async && ex.L === 3 && ex.R === 3) {
        stats.meets++;
        const a = H.L[3], b = H.R[3];
        const mx = (a.x + b.x) / 2, my = Math.max((a.y + b.y) / 2, W.horizonY() + 30);
        const wp = W.screenToWater(mx, my);
        if (wp) { W.ripple(wp[0], wp[1], 0.9); later(0.22, () => W.ripple(wp[0], wp[1], 0.4)); }
        meet = { t: 0, x: mx, y: my };
        if (soundOn()) AC.playCue(523, 0.5, 0.014);
      }
      beat++;
      done = { L: false, R: false };
    }
    let meet = null;

    /* ---------- phases */
    function beginPhase(i) {
      phIdx = i;
      phE = 0;
      beat = 0;
      done = { L: false, R: false };
      const ph = PH[i];
      placeCenter();
      surface(ui.word, T[ph.key]);
      later(0.5, () => surface(ui.sub, T[`${ph.key}s`]));
      const oneHand = measured().length === 1;
      const h = oneHand ? (ph.async ? T.otherAsync : T.other) : T[`${ph.key}h`];
      surface(ui.hint, i === 0 && !oneHand ? T.p1h : h);
      later(6, () => { if (phase === "count" && phIdx === i) surface(ui.hint, ""); });
      later(9, () => { if (phase === "count" && phIdx === i) { surface(ui.sub, ""); } });
      if (soundOn()) AC.playCue(i === 0 ? 392 : i === 1 ? 349 : 440, 0.5, 0.02);
      haptic("medium");
    }
    function startCount() {
      phase = "count";
      layout();
      beginPhase(0);
    }
    function nextPhase() {
      if (phIdx + 1 >= PH.length) return closing();
      const els = [ui.word, ui.sub, ui.hint].filter((el) => el.textContent);
      Promise.all(els.map((el) => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }) : Promise.resolve()))).then(() => {
        if (!alive) return;
        [ui.word, ui.sub, ui.hint].forEach((el) => { el.textContent = ""; el.dataset.t = ""; el.style.opacity = ""; });
        if (phase === "count") beginPhase(phIdx + 1);
      });
      phE = -1e9; // the phase changes once the old words have blown away
    }

    /* ---------- the glass: five pads, then lift and lower */
    const pads = new Map(); // pointerId → { x, y, f }
    function beginPlace() {
      phase = "place";
      placeCenter();
      layout();
      surface(ui.word, "");
      surface(ui.sub, T.place);
      surface(ui.hint, T.placeHint);
      calib = { t0: e, still: 0 };
    }
    function calibrate() {
      const pts = [...pads.values()].map((p) => [p.x, p.y]);
      // the thumb sits lowest; the side it is on tells the hand
      pts.sort((a, b) => b[1] - a[1]);
      const thumb = pts[0], rest = pts.slice(1);
      const mx = rest.reduce((a, p) => a + p[0], 0) / rest.length;
      glassHand = thumb[0] < mx ? "R" : "L";
      rest.sort((a, b) => Math.abs(a[0] - thumb[0]) - Math.abs(b[0] - thumb[0]));
      glassSpots = [null, thumb, ...rest];
      layout();
      for (const [, p] of pads) { const n = nearest(p.x, p.y, glassHand); p.f = n ? n.f : 0; }
      for (let i = 1; i <= 5; i++) { H[glassHand][i].down = true; H[glassHand][i].flash = 0.8; }
      haptic("success");
      if (soundOn()) AC.playCue(392, 0.6, 0.018);
      calib = null;
      surface(ui.sub, "");
      surface(ui.hint, "");
      later(0.6, startCount);
    }
    function toTapMode() {
      mode = "tap";
      calib = null;
      glassSpots = null;
      layout();
      surface(ui.sub, T.tapMode);
      surface(ui.hint, "");
      later(1.2, startCount);
    }
    function nearest(x, y, only) {
      let best = null;
      for (const side of only ? [only] : ["L", "R"]) {
        if (role[side] === "far") continue;
        for (let f = 1; f <= 5; f++) {
          const L = H[side][f];
          const d = Math.hypot(x - L.x, (y - L.y) * 1.2);
          if (!best || d < best.d) best = { side, f, d };
        }
      }
      return best;
    }
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".pg-top, .pg-foot, .stone, button, a, input");
    const down = (ev) => {
      if (!alive || skip(ev)) return;
      if (phase === "place") {
        pads.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, f: 0 });
        const n = pads.size;
        surface(ui.word, T.placeN(Math.min(n, 5)));
        haptic("tick");
        if (soundOn() && window.DSMTouch) window.DSMTouch.tap("water", { size: 0.3, level: 0.5, haptic: "tick" });
        K.rippleAt(ev.clientX, ev.clientY, 0.3);
        calib.still = 0;
        return;
      }
      if (phase === "open" || phase === "exit") { K.rippleAt(ev.clientX, ev.clientY, 0.35); return; }
      if (mode === "glass") {
        const n = nearest(ev.clientX, ev.clientY, glassHand);
        if (!n || n.d > Math.max(70, innerWidth * 0.16)) return;
        // a pad that is already resting under another pointer can't come down again
        for (const [, q] of pads) if (q.f === n.f) return;
        const L = H[glassHand][n.f];
        // the hand drifts a little on the glass: the pad's place follows it
        glassSpots[n.f] = [lerp(glassSpots[n.f][0], ev.clientX, 0.35), lerp(glassSpots[n.f][1], ev.clientY, 0.35)];
        L.x = glassSpots[n.f][0]; L.y = glassSpots[n.f][1];
        L.down = true;
        pads.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, f: n.f });
        input(glassHand, n.f, ev.clientX, ev.clientY);
        return;
      }
      const n = nearest(ev.clientX, ev.clientY);
      if (!n || n.d > Math.max(46, H[n.side][n.f].r * 2.2)) { K.rippleAt(ev.clientX, ev.clientY, 0.25); return; }
      input(n.side, n.f, ev.clientX, ev.clientY);
    };
    const move = (ev) => {
      const p = pads.get(ev.pointerId);
      if (!p) return;
      if (phase === "place" && Math.hypot(ev.clientX - p.x, ev.clientY - p.y) > 14) calib.still = 0;
      p.x = ev.clientX; p.y = ev.clientY;
    };
    const up = (ev) => {
      const p = pads.get(ev.pointerId);
      if (!p) return;
      pads.delete(ev.pointerId);
      if (phase === "place") { surface(ui.word, pads.size ? T.placeN(pads.size) : ""); return; }
      if (mode === "glass" && p.f) {
        const L = H[glassHand][p.f];
        L.down = false;
        L.lift = 1;
        // the water lets go of the pad: a very small ring
        const wp = W.screenToWater(L.x, Math.max(L.y, W.horizonY() + 12));
        if (wp) W.ripple(wp[0], wp[1], 0.12);
      }
    };
    const K = { rippleAt: (x, y, amp) => { const wp = W.screenToWater(x, Math.max(y, W.horizonY() + 14)); if (wp) W.ripple(wp[0], wp[1], amp); } };
    // five fingers on the glass must not zoom, scroll or switch apps
    const block = (ev) => { if (alive && !skip(ev) && phase !== "end") ev.preventDefault(); };
    const key = (ev) => {
      if (!alive || ev.repeat || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const m = KEYS[ev.code];
      const space = ev.code === "Space";
      if (!m && !space) return;
      if (phase === "open" || phase === "exit") return;
      ev.preventDefault();
      if (mode !== "keys") { mode = "keys"; calib = null; layout(); if (phase === "place") { surface(ui.sub, ""); surface(ui.hint, ""); startCount(); return; } }
      if (space) {
        const ex = expected();
        const want = ["L", "R"].filter((s) => ex[s] === 1 && !done[s]);
        if (!want.length) return input("R", 1);
        want.forEach((s) => input(s, 1));
        return;
      }
      input(m[0], m[1]);
    };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", up, true);
    window.addEventListener("keydown", key);
    scr.addEventListener("touchstart", block, { passive: false });
    scr.addEventListener("touchmove", block, { passive: false });
    scr.addEventListener("gesturestart", block, { passive: false });
    window.addEventListener("resize", layout);
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
      window.removeEventListener("keydown", key);
      scr.removeEventListener("touchstart", block);
      scr.removeEventListener("touchmove", block);
      scr.removeEventListener("gesturestart", block);
      window.removeEventListener("resize", layout);
      document.documentElement.dataset.riteTap = "";
    });

    /* ---------- drawing: warm light under the pads, the meniscus of a lifted finger, rings */
    let dpr = 1;
    function sizeCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      ui.cv.width = Math.round(innerWidth * dpr);
      ui.cv.height = Math.round(innerHeight * dpr);
    }
    sizeCanvas();
    window.addEventListener("resize", sizeCanvas);
    offs.push(() => window.removeEventListener("resize", sizeCanvas));

    function drawLight(side, f, L, ex, nt) {
      const far = role[side] === "far";
      const vis = L.vis;
      if (vis < 0.01) return;
      const r = L.r;
      const isNext = phase === "count" && ex && ex[side] === f && !done[side];
      const pulse = isNext ? 0.5 + 0.5 * Math.sin(e * 3.1) : 0;
      // warm at night, a sun-gold glint by day (with a darker contact shadow so it reads on bright water)
      const warm = [lerp(255, 255, nt), lerp(236, 196, nt), lerp(196, 130, nt)];
      const cold = [150, 196, 255];
      const base = far ? 0.4 : 0.52;
      const a = vis * clamp(base + L.flash * 0.55 + pulse * 0.32 + (L.down ? 0.12 : 0), 0, 1);
      g.save();
      g.translate(L.x, L.y);
      g.scale(1, 0.62); // the water plane flattens every circle into an ellipse
      if (!far && nt < 0.6) {
        const sh = g.createRadialGradient(0, r * 0.25, r * 0.4, 0, r * 0.25, r * 1.7);
        sh.addColorStop(0, `rgba(10,18,26,${0.18 * vis * (1 - nt)})`);
        sh.addColorStop(1, "rgba(10,18,26,0)");
        g.fillStyle = sh;
        g.beginPath(); g.arc(0, r * 0.25, r * 1.7, 0, Math.PI * 2); g.fill();
      }
      g.globalCompositeOperation = "lighter";
      const R = r * (2.0 + L.flash * 1.1 + pulse * 0.4);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
      const c = L.err > 0.02 ? cold.map((v, i) => Math.round(lerp(warm[i], v, L.err))) : warm.map(Math.round);
      gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a})`);
      gr.addColorStop(0.12, `rgba(${Math.min(255, c[0] + 20)},${Math.min(255, c[1] + 30)},${Math.min(255, c[2] + 40)},${a})`);
      gr.addColorStop(0.3, `rgba(${c[0]},${c[1]},${c[2]},${a * 0.5})`);
      gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
      g.fillStyle = gr;
      g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();
      // the next finger: a slow breathing ring on the surface
      if (isNext) {
        g.strokeStyle = `rgba(${warm[0]},${warm[1]},${warm[2]},${(0.22 + pulse * 0.35) * vis})`;
        g.lineWidth = far ? 1 : 1.4;
        g.beginPath(); g.arc(0, 0, r * (1.05 + pulse * 0.18), 0, Math.PI * 2); g.stroke();
      }
      // a lifted finger: the surface still holds the shape of the pad for a moment (meniscus highlight)
      if (L.lift > 0.02 && !far) {
        g.strokeStyle = `rgba(255,255,255,${0.55 * L.lift * vis})`;
        g.lineWidth = 1.2;
        g.beginPath(); g.arc(0, 0, r * (0.7 + (1 - L.lift) * 0.5), Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      }
      g.restore();
      // its own little rings, crisp on top of the water's
      for (const rg of L.ring) {
        const rr = r * (0.8 + rg.t * (far ? 2.4 : 3.4));
        const al = (1 - rg.t) * 0.5 * vis;
        g.save(); g.translate(rg.x, rg.y); g.scale(1, 0.62);
        g.strokeStyle = `rgba(255,255,255,${al * (1 - nt * 0.3)})`;
        g.lineWidth = 1.1;
        g.beginPath(); g.arc(0, 0, rr, 0, Math.PI * 2); g.stroke();
        g.restore();
      }
      // a keyboard: the key's letter, faint, under the light
      if (mode === "keys" && phase !== "exit" && !far) {
        g.font = `${Math.round(Math.max(11, r * 0.6))}px system-ui, sans-serif`;
        g.textAlign = "center";
        g.fillStyle = `rgba(244,248,251,${0.42 * vis})`;
        g.fillText(KEY_LABEL[side][f], L.x, L.y + r * 1.75);
      }
    }
    function draw(dt) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, innerWidth, innerHeight);
      const nt = night();
      const ex = phase === "count" ? expected() : null;
      const showHands = phase === "place" || phase === "count" || phase === "exit";
      for (const side of ["L", "R"]) {
        const visTarget = !showHands ? 0 : phase === "exit" ? 0.25 :
          phase === "place" ? (role[side] === "far" ? 0 : (mode === "glass" ? 0.55 : 1)) : 1;
        for (let f = 1; f <= 5; f++) {
          const L = H[side][f];
          L.vis += (visTarget - L.vis) * Math.min(1, dt * 1.6);
          L.flash = Math.max(0, L.flash - dt * 1.8);
          L.err = Math.max(0, L.err - dt * 1.6);
          L.lift = Math.max(0, L.lift - dt * 2.2);
          for (const rg of L.ring) rg.t += dt / 1.3;
          L.ring = L.ring.filter((rg) => rg.t < 1);
          drawLight(side, f, L, ex, nt);
        }
      }
      // while placing: a light grows under every pad that has landed
      if (phase === "place") {
        for (const [, p] of pads) {
          g.save(); g.translate(p.x, p.y); g.scale(1, 0.62); g.globalCompositeOperation = "lighter";
          const gr = g.createRadialGradient(0, 0, 0, 0, 0, 46);
          gr.addColorStop(0, "rgba(255,220,170,.55)"); gr.addColorStop(1, "rgba(255,220,170,0)");
          g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 46, 0, Math.PI * 2); g.fill(); g.restore();
        }
      }
      if (meet) {
        meet.t += dt / 1.6;
        if (meet.t >= 1) meet = null;
        else {
          g.save(); g.translate(meet.x, meet.y); g.scale(1, 0.5); g.globalCompositeOperation = "lighter";
          const rr = 20 + meet.t * Math.min(innerWidth * 0.3, 260);
          g.strokeStyle = `rgba(255,232,190,${(1 - meet.t) * 0.55})`;
          g.lineWidth = 2 * (1 - meet.t) + 0.6;
          g.beginPath(); g.arc(0, 0, rr, 0, Math.PI * 2); g.stroke();
          const gr = g.createRadialGradient(0, 0, 0, 0, 0, 60);
          gr.addColorStop(0, `rgba(255,236,200,${(1 - meet.t) * 0.5})`); gr.addColorStop(1, "rgba(255,236,200,0)");
          g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 60, 0, Math.PI * 2); g.fill();
          g.restore();
        }
      }
    }

    /* ---------- flow */
    function openRite() {
      placeCenter();
      layout();
      AMB.duck(0.4);
      const lines = inProgram || seen ? T.openShort : mode === "keys" ? T.openKeys : T.openGlass;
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
          ls.set("dsm_palcy_seen", true);
          els.forEach((el, i) => setTimeout(() => blow(el), i * 120));
          later(0.9, () => (mode === "glass" ? beginPlace() : startCount()));
        }, { mineral: "jade" });
      });
    }
    function closing() {
      if (phase === "exit") return;
      phase = "exit";
      pads.clear();
      placeCenter();
      surface(ui.word, T.shake);
      later(0.5, () => surface(ui.sub, ""));
      surface(ui.hint, "");
      later(2.6, () => surface(ui.sub, T.fists));
      later(5.6, () => {
        surface(ui.hint, T.breathe);
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 3.5, level: 0.4 }); later(3.7, () => AC.playBreath({ inhale: false, dur: 4.5, level: 0.38 })); }
        if (SN.breathPulse) SN.breathPulse("in", 3.5);
      });
      later(inProgram ? 10.5 : 11.5, () => {
        const tries = stats.hits + stats.errs;
        const acc = tries ? Math.round((stats.hits / tries) * 100) : 0;
        const prev = history.length ? history[history.length - 1] : null;
        history.push({ at: Date.now(), mode, steps: stats.steps, acc, errs: stats.errByPh, meets: stats.meets, together: stats.pairs ? Math.round((stats.together / stats.pairs) * 100) : null, sec: Math.round(e) });
        ls.set("dsm_palcy_v1", history.slice(-30));
        surface(ui.word, tries ? T.acc(acc) : "");
        const parts = [T.steps(stats.steps), T.errs(stats.errByPh[0], stats.errByPh[2])];
        surface(ui.sub, parts.join(" · "));
        surface(ui.hint, stats.pairs ? T.together(stats.together, stats.pairs) : prev && prev.acc != null ? T.last(prev.acc) : "");
        if (ctx.track) ctx.track("palcy_done", { mode, steps: stats.steps, acc, errs: stats.errByPh.join(","), meets: stats.meets });
        if (SN.haptic) SN.haptic("success");
        if (soundOn()) AC.playCue(294, 0.9, 0.024);
        later(1.4, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
      });
    }

    /* ---------- frame */
    W.set("chop", Math.min(orig.chop, 0.22)); // still water: the rings of the pads must be readable
    W.set("wind", Math.min(orig.wind, 0.1));
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt;
      ctx.addTime(dt);
      if (phase === "place" && calib) {
        if (pads.size >= 5) { calib.still += dt; if (calib.still > 0.6) calibrate(); }
        else if (e - calib.t0 > 14 && pads.size < 5) toTapMode();
      }
      if (phase === "count") {
        phE += dt;
        if (PH[phIdx] && phE > PH[phIdx].sec) nextPhase();
        // the whole hand left the glass for a while: ask it back (once)
        if (mode === "glass") {
          const anyDown = [1, 2, 3, 4, 5].some((f) => H[glassHand][f].down);
          idleOff = anyDown ? 0 : idleOff + dt;
          if (idleOff > 4 && !backShown) { backShown = true; surface(ui.hint, T.back); later(4, () => { if (ui.hint.dataset.t === T.back) surface(ui.hint, ""); }); }
        }
      }
      draw(dt);
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      phase = "end";
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".pg-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", orig.chop);
      W.set("wind", orig.wind);
      ctx.restoreWeather();
    }
    function end(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed));
    }

    // a test hook (Playwright): jump the clock of the current phase, feed a finger
    window.__palcy = {
      get state() { return { phase, mode, phIdx, beat, glassHand, stats: { ...stats } }; },
      skip: () => { if (phase === "count") phE = 1e9; },
      press: (side, f) => input(side, f),
      expected,
    };
    offs.push(() => { if (window.__palcy) delete window.__palcy; });

    openRite();
    return { destroy: cleanup };
  });
})();
