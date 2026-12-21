/* Rite: «Двуручное рисование» (catalog: dvuruchnoe-risovanie) — «Два следа на воде».
 * The original: two hands draw figures on one sheet at the same time — first mirrored, then both in the same
 * direction, then one slow big mirrored circle — and the point is not a pretty drawing but noticing how the body
 * holds two trajectories at once. Here the sheet is the water. A low warm light straight ahead lays its glitter
 * path down the middle of the lake: that path is the axis that splits the water into two halves, one per hand.
 *
 * On a phone you put it down on the table and lay both index fingers on the water, one on each side of the path
 * (multi-touch is honest everywhere: Safari, Telegram, Android). Each finger leaves a trace: at night a line of
 * glowing plankton that wakes under the finger (it really glows when stirred), by day a bright wet sheen. Where
 * the two hands agree — the left hand is the mirror image of the right (later: its copy) — both traces warm up
 * to gold; where they part they stay cold and separate. So you see congruence, you are never told a score.
 * Two small lights move along faint figures at a calm pace (the "pace" the card asks for): fingers follow them;
 * without touch (a laptop, or markers on paper, or fingers in the air as the card allows) the lights alone lead.
 * Corners tick (vibration) and the strokes sound like a finger through water, so the eyes can stay on the water.
 * A hand that wanders across the path dims its trace (the card: "return it to its half"). Lost the rhythm? The
 * lights slow down by themselves (the card's if_lost: slow to 0.75×).
 * Phase 3 measures which hand leads and which catches up — the one thing the card asks you to notice. At the end
 * every stroke of the session surfaces once more as one picture ("look at the sheet as a whole") and sinks. */
(function () {
  "use strict";
  const ID = "dvuruchnoe-risovanie";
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
      openTouch: ["Положи телефон на стол перед собой.", "Дорожка света делит воду на две половины.", "Два указательных пальца — по обе стороны от неё.", "Веди за огоньками. Смотри на воду, не на руки."],
      openAir: ["Два пальца в воздухе — или маркеры и лист.", "Огоньки на воде ведут фигуры — веди руками вслед.", "Смотри на воду, не на руки."],
      openShort: ["Два пальца — по обе стороны дорожки света. Веди за огоньками."],
      begin: "Начать", done: "Готово",
      entry: ["Стопы на полу, спина прямая.", "Медленный выдох — плечи вниз."],
      mirror: "зеркально", same: "в одну сторону", slowK: "медленно и крупно",
      fig: { circle: "круг", square: "квадрат", triangle: "треугольник", eight: "восьмёрка" },
      sub: {
        circle: "правая по часовой, левая — против", square: "сверху — в стороны", triangle: "вершины смотрят наружу", eight: "восьмёрка зеркально",
        circleS: "оба круга по часовой", squareS: "оба квадрата в одну сторону", eightS: "обе восьмёрки в одну сторону",
        slow: "какая рука ведёт, а какая догоняет?",
      },
      harder: "это труднее — руки больше не зеркальны",
      cross: "рука ушла на чужую половину — верни её",
      slower: "медленнее — пусть руки догонят огоньки",
      one: "второй палец — по другую сторону дорожки",
      exit: ["Подними пальцы. Встряхни кисти.", "Посмотри на воду целиком."],
      lead: { L: "вела левая, правая догоняла", R: "вела правая, левая догоняла", even: "руки шли вместе" },
      cmp: { harder: "в одну сторону руки расходились сильнее", even: "в одну сторону — почти так же ровно" },
      air: "фигуры пройдены",
      last: (s) => `в прошлый раз: ${s}`,
    },
    en: {
      openTouch: ["Put the phone down on the table in front of you.", "A path of light splits the water in two halves.", "One index finger on each side of it.", "Follow the lights. Watch the water, not your hands."],
      openAir: ["Two fingers in the air — or two markers and a sheet.", "The lights on the water draw the figures — follow with your hands.", "Watch the water, not your hands."],
      openShort: ["A finger on each side of the path of light. Follow the lights."],
      begin: "Begin", done: "Done",
      entry: ["Feet on the floor, back straight.", "One slow breath out — shoulders down."],
      mirror: "mirrored", same: "the same way", slowK: "slow and large",
      fig: { circle: "circle", square: "square", triangle: "triangle", eight: "figure eight" },
      sub: {
        circle: "right clockwise, left counter-clockwise", square: "from the top, apart", triangle: "the tips point outward", eight: "a mirrored eight",
        circleS: "both circles clockwise", squareS: "both squares the same way", eightS: "both eights the same way",
        slow: "which hand leads, which catches up?",
      },
      harder: "this is harder — the hands are no longer mirrored",
      cross: "a hand drifted to the other half — bring it back",
      slower: "slower — let the hands catch the lights",
      one: "the second finger — on the other side of the path",
      exit: ["Lift your fingers. Shake out your hands.", "Look at the water as a whole."],
      lead: { L: "the left hand led, the right caught up", R: "the right hand led, the left caught up", even: "the hands moved together" },
      cmp: { harder: "the same way, the hands drifted apart more", even: "the same way — almost as even" },
      air: "figures done",
      last: (s) => `last time: ${s}`,
    },
    uk: {
      openTouch: ["Поклади телефон на стіл перед собою.", "Доріжка світла ділить воду на дві половини.", "Два вказівні пальці — по обидва боки від неї.", "Веди за вогниками. Дивись на воду, не на руки."],
      openAir: ["Два пальці в повітрі — або маркери й аркуш.", "Вогники на воді ведуть фігури — веди руками слідом.", "Дивись на воду, не на руки."],
      openShort: ["Два пальці — по обидва боки доріжки світла. Веди за вогниками."],
      begin: "Почати", done: "Готово",
      entry: ["Стопи на підлозі, спина пряма.", "Повільний видих — плечі вниз."],
      mirror: "дзеркально", same: "в один бік", slowK: "повільно й великим",
      fig: { circle: "коло", square: "квадрат", triangle: "трикутник", eight: "вісімка" },
      sub: { circle: "права за годинниковою, ліва — проти", square: "згори — в боки", triangle: "вершини дивляться назовні", eight: "вісімка дзеркально", circleS: "обидва кола за годинниковою", squareS: "квадрати в один бік", eightS: "вісімки в один бік", slow: "яка рука веде, а яка наздоганяє?" },
      harder: "це важче — руки вже не дзеркальні", cross: "рука пішла на чужу половину — поверни її", slower: "повільніше — хай руки наздоженуть вогники", one: "другий палець — по інший бік доріжки",
      exit: ["Підніми пальці. Струсни кисті.", "Подивись на воду цілком."],
      lead: { L: "вела ліва, права наздоганяла", R: "вела права, ліва наздоганяла", even: "руки йшли разом" },
      cmp: { harder: "в один бік руки розходилися сильніше", even: "в один бік — майже так само рівно" }, air: "фігури пройдено", last: (s) => `минулого разу: ${s}`,
    },
    es: {
      openTouch: ["Deja el teléfono sobre la mesa frente a ti.", "Un camino de luz divide el agua en dos mitades.", "Un dedo índice a cada lado.", "Sigue las luces. Mira el agua, no las manos."],
      openAir: ["Dos dedos en el aire — o dos rotuladores y una hoja.", "Las luces dibujan las figuras — síguelas con las manos.", "Mira el agua, no las manos."],
      openShort: ["Un dedo a cada lado del camino de luz. Sigue las luces."],
      begin: "Empezar", done: "Listo",
      entry: ["Pies en el suelo, espalda recta.", "Una exhalación lenta — hombros abajo."],
      mirror: "en espejo", same: "en el mismo sentido", slowK: "lento y grande",
      fig: { circle: "círculo", square: "cuadrado", triangle: "triángulo", eight: "ocho" },
      sub: { circle: "derecha en sentido horario, izquierda al revés", square: "desde arriba, hacia fuera", triangle: "las puntas hacia fuera", eight: "un ocho en espejo", circleS: "ambos círculos en sentido horario", squareS: "cuadrados en el mismo sentido", eightS: "ochos en el mismo sentido", slow: "¿qué mano guía y cuál la sigue?" },
      harder: "más difícil — las manos ya no son espejo", cross: "una mano cruzó a la otra mitad — devuélvela", slower: "más despacio — que las manos alcancen las luces", one: "el segundo dedo — al otro lado del camino",
      exit: ["Levanta los dedos. Sacude las manos.", "Mira el agua entera."],
      lead: { L: "guió la izquierda, la derecha la siguió", R: "guió la derecha, la izquierda la siguió", even: "las manos fueron juntas" },
      cmp: { harder: "en el mismo sentido las manos se separaron más", even: "en el mismo sentido — casi igual de parejo" }, air: "figuras hechas", last: (s) => `la última vez: ${s}`,
    },
    fr: {
      openTouch: ["Pose le téléphone sur la table devant toi.", "Un chemin de lumière partage l'eau en deux moitiés.", "Un index de chaque côté.", "Suis les lumières. Regarde l'eau, pas tes mains."],
      openAir: ["Deux doigts en l'air — ou deux feutres et une feuille.", "Les lumières tracent les figures — suis-les des mains.", "Regarde l'eau, pas tes mains."],
      openShort: ["Un doigt de chaque côté du chemin de lumière. Suis les lumières."],
      begin: "Commencer", done: "Terminé",
      entry: ["Pieds au sol, dos droit.", "Une expiration lente — épaules basses."],
      mirror: "en miroir", same: "dans le même sens", slowK: "lent et grand",
      fig: { circle: "cercle", square: "carré", triangle: "triangle", eight: "huit" },
      sub: { circle: "droite dans le sens horaire, gauche à l'inverse", square: "du haut, vers l'extérieur", triangle: "les pointes vers l'extérieur", eight: "un huit en miroir", circleS: "les deux cercles dans le sens horaire", squareS: "carrés dans le même sens", eightS: "huits dans le même sens", slow: "quelle main mène, laquelle suit ?" },
      harder: "plus dur — les mains ne sont plus en miroir", cross: "une main a franchi la moitié — ramène-la", slower: "plus lentement — que les mains rattrapent les lumières", one: "le second doigt — de l'autre côté du chemin",
      exit: ["Lève les doigts. Secoue les mains.", "Regarde l'eau dans son ensemble."],
      lead: { L: "la gauche menait, la droite suivait", R: "la droite menait, la gauche suivait", even: "les mains allaient ensemble" },
      cmp: { harder: "dans le même sens, les mains s'écartaient plus", even: "dans le même sens — presque aussi régulier" }, air: "figures tracées", last: (s) => `la dernière fois : ${s}`,
    },
    de: {
      openTouch: ["Leg das Handy vor dir auf den Tisch.", "Ein Lichtweg teilt das Wasser in zwei Hälften.", "Je ein Zeigefinger auf jede Seite.", "Folge den Lichtern. Schau aufs Wasser, nicht auf die Hände."],
      openAir: ["Zwei Finger in der Luft — oder zwei Stifte und ein Blatt.", "Die Lichter zeichnen die Figuren — folge mit den Händen.", "Schau aufs Wasser, nicht auf die Hände."],
      openShort: ["Je ein Finger neben den Lichtweg. Folge den Lichtern."],
      begin: "Beginnen", done: "Fertig",
      entry: ["Füße am Boden, Rücken gerade.", "Ein langsames Ausatmen — Schultern sinken."],
      mirror: "gespiegelt", same: "gleichsinnig", slowK: "langsam und groß",
      fig: { circle: "Kreis", square: "Quadrat", triangle: "Dreieck", eight: "Acht" },
      sub: { circle: "rechts im Uhrzeigersinn, links dagegen", square: "von oben nach außen", triangle: "die Spitzen zeigen nach außen", eight: "eine gespiegelte Acht", circleS: "beide Kreise im Uhrzeigersinn", squareS: "Quadrate gleichsinnig", eightS: "Achten gleichsinnig", slow: "welche Hand führt, welche folgt?" },
      harder: "schwerer — die Hände sind nicht mehr gespiegelt", cross: "eine Hand ist in die andere Hälfte gewandert — hol sie zurück", slower: "langsamer — lass die Hände die Lichter einholen", one: "der zweite Finger — auf die andere Seite des Wegs",
      exit: ["Finger hoch. Hände ausschütteln.", "Schau aufs ganze Wasser."],
      lead: { L: "die linke führte, die rechte folgte", R: "die rechte führte, die linke folgte", even: "die Hände gingen zusammen" },
      cmp: { harder: "gleichsinnig liefen die Hände weiter auseinander", even: "gleichsinnig — fast genauso gleichmäßig" }, air: "Figuren gezeichnet", last: (s) => `letztes Mal: ${s}`,
    },
    th: {
      openTouch: ["วางโทรศัพท์ไว้บนโต๊ะตรงหน้า", "ทางแสงแบ่งผืนน้ำเป็นสองฝั่ง", "วางนิ้วชี้ข้างละนิ้ว คนละฝั่ง", "ลากตามแสง มองที่น้ำ ไม่ใช่ที่มือ"],
      openAir: ["ยกสองนิ้วกลางอากาศ หรือใช้ปากกาสองด้ามกับกระดาษ", "แสงบนน้ำวาดรูปทรง ให้มือวาดตาม", "มองที่น้ำ ไม่ใช่ที่มือ"],
      openShort: ["นิ้วข้างละฝั่งของทางแสง ลากตามแสง"],
      begin: "เริ่ม", done: "เสร็จ",
      entry: ["เท้าแตะพื้น หลังตรง", "หายใจออกช้าๆ ไหล่ลง"],
      mirror: "แบบกระจก", same: "ทิศเดียวกัน", slowK: "ช้าและใหญ่",
      fig: { circle: "วงกลม", square: "สี่เหลี่ยม", triangle: "สามเหลี่ยม", eight: "เลขแปด" },
      sub: { circle: "ขวาตามเข็ม ซ้ายทวนเข็ม", square: "จากด้านบนแยกออกข้าง", triangle: "ยอดชี้ออกด้านนอก", eight: "เลขแปดแบบกระจก", circleS: "วงกลมทั้งสองตามเข็ม", squareS: "สี่เหลี่ยมทิศเดียวกัน", eightS: "เลขแปดทิศเดียวกัน", slow: "มือไหนนำ มือไหนตาม?" },
      harder: "ยากขึ้น มือไม่เป็นกระจกแล้ว", cross: "มือข้ามไปอีกฝั่ง พากลับมา", slower: "ช้าลง ให้มือตามแสงทัน", one: "นิ้วที่สอง วางอีกฝั่งของทางแสง",
      exit: ["ยกนิ้วขึ้น สะบัดมือ", "มองผืนน้ำทั้งหมด"],
      lead: { L: "มือซ้ายนำ มือขวาตาม", R: "มือขวานำ มือซ้ายตาม", even: "สองมือไปพร้อมกัน" },
      cmp: { harder: "ทิศเดียวกัน มือแยกห่างกันมากกว่า", even: "ทิศเดียวกัน เกือบสม่ำเสมอเท่ากัน" }, air: "วาดครบแล้ว", last: (s) => `ครั้งก่อน: ${s}`,
    },
    vi: {
      openTouch: ["Đặt điện thoại lên bàn trước mặt.", "Một vệt sáng chia mặt nước làm hai nửa.", "Mỗi bên một ngón trỏ.", "Đi theo đốm sáng. Nhìn mặt nước, đừng nhìn tay."],
      openAir: ["Hai ngón tay trong không khí — hoặc hai bút và một tờ giấy.", "Đốm sáng vẽ hình trên nước — tay vẽ theo.", "Nhìn mặt nước, đừng nhìn tay."],
      openShort: ["Mỗi bên vệt sáng một ngón tay. Đi theo đốm sáng."],
      begin: "Bắt đầu", done: "Xong",
      entry: ["Chân chạm sàn, lưng thẳng.", "Một hơi thở ra chậm — hạ vai."],
      mirror: "đối xứng", same: "cùng chiều", slowK: "chậm và to",
      fig: { circle: "vòng tròn", square: "hình vuông", triangle: "tam giác", eight: "số tám" },
      sub: { circle: "phải theo chiều kim, trái ngược chiều", square: "từ trên tách ra hai bên", triangle: "đỉnh hướng ra ngoài", eight: "số tám đối xứng", circleS: "hai vòng theo chiều kim", squareS: "hai hình vuông cùng chiều", eightS: "hai số tám cùng chiều", slow: "tay nào dẫn, tay nào theo?" },
      harder: "khó hơn — hai tay không còn đối xứng", cross: "một tay lạc sang nửa kia — đưa về", slower: "chậm lại — để tay bắt kịp đốm sáng", one: "ngón thứ hai — ở bên kia vệt sáng",
      exit: ["Nhấc ngón tay. Lắc nhẹ hai bàn tay.", "Nhìn toàn bộ mặt nước."],
      lead: { L: "tay trái dẫn, tay phải theo", R: "tay phải dẫn, tay trái theo", even: "hai tay đi cùng nhau" },
      cmp: { harder: "cùng chiều, hai tay lệch nhau nhiều hơn", even: "cùng chiều — gần như đều như vậy" }, air: "đã vẽ xong", last: (s) => `lần trước: ${s}`,
    },
  };

  /* ---------- figures: unit shapes for the RIGHT hand (x → outward, y ↓), t ∈ [0, 1) */
  const poly = (pts) => (t) => {
    const n = pts.length, f = ((t % 1) + 1) % 1 * n, i = Math.floor(f), u = f - i;
    const a = pts[i], b = pts[(i + 1) % n];
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  };
  const FIG = {
    // from the top, clockwise
    circle: { at: (t) => [Math.sin(TAU * t), -Math.cos(TAU * t)], corners: 0, per: 5 },
    // starts at the inner top corner and goes outward ("both hands start at the top and part")
    square: { at: poly([[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]]), corners: 4, per: 6 },
    // the tip points outward
    triangle: { at: poly([[-0.75, -0.95], [1.0, 0], [-0.75, 0.95]]), corners: 3, per: 5.4 },
    // ∞ lying on its side
    eight: { at: (t) => { const a = TAU * t; return [Math.sin(a), 0.62 * Math.sin(2 * a)]; }, corners: 0, per: 6.4 },
  };

  const CSS = `
  .rite-dvr .dvr-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-dvr .dvr-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .dvr-cv { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 1; }
  .rite-dvr { touch-action: none; }
  .dvr-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 2; padding: 0 22px; }
  .dvr-kick2 { font-size: 12.5px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.62)); text-shadow: var(--shadow-text); min-height: 1.3em; }
  .dvr-word { margin-top: 4px; font-family: var(--serif); font-size: clamp(30px, 8.6vw, 46px); font-weight: 400; line-height: 1.1; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .dvr-word.res { font-size: clamp(24px, 6.6vw, 32px); }
  .dvr-sub { margin-top: 8px; font-size: 15px; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .dvr-hint { margin-top: 6px; font-size: 13.5px; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .dvr-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .dvr-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .rite-dvr .dvr-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; pointer-events: none; }
  .rite-dvr .dvr-foot > * { pointer-events: auto; }`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_dvr_v1", []);
    const seen = ls.get("dsm_dvr_seen", false);
    const inProgram = Boolean(ctx.stepSec);
    const touchy = (navigator.maxTouchPoints || 0) >= 2;
    const P = W.params;
    const orig = { chop: P.chopT != null ? P.chopT : P.chop, wind: P.windT != null ? P.windT : P.wind };
    const day = () => (W.daylight ? W.daylight() : 0.6);

    /* ---------- plan: the card's 20 · 60 · 60 · 25 · 15, fitted into the step */
    const total = Math.max(100, ctx.stepSec || 180);
    const k = total / 180;
    const steps = [];
    const add = (mode, fig, sec, o = {}) => steps.push({ mode, fig, sec: sec * k, ...o });
    add("mirror", "circle", 15); add("mirror", "square", 15); add("mirror", "triangle", 15); add("mirror", "eight", 15);
    add("same", "circle", 20, { first: true }); add("same", "square", 20); add("same", "eight", 20);
    add("slow", "circle", 25);
    const entrySec = 20 * k, exitSec = 15 * k;

    let alive = true, ended = false, phase = "open", e = 0, stE = 0, si = -1;
    let gt = 0, pace = 1, lapN = 0, lastCorner = -1, crossShown = -1, slowShown = 0, oneShown = false, errAvg = 0, errAvgT = 0;
    const offs = [];
    const fingers = new Map(); // pointerId → { side, x, y, stroke, lastRip, trail }
    const trails = [];         // live traces: { side, pts:[{x,y,t,warm}] }
    const record = [];         // everything drawn, in unit coords per half: { side, pts:[[ux,uy,warm]] }
    const stats = { mirror: { s: 0, n: 0 }, same: { s: 0, n: 0 }, slow: { s: 0, n: 0 }, lag: 0, lagN: 0, lagAll: 0, lagAllN: 0, touched: 0 };
    let picture = 0; // 0..1 the whole session resurfacing at the end

    if (!document.getElementById("dvr-css")) {
      const st = document.createElement("style");
      st.id = "dvr-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-dvr");
    scr.insertAdjacentHTML("beforeend", `
      <canvas class="dvr-cv"></canvas>
      <div class="dvr-top layer">
        <div class="dvr-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="dvr-center"><div class="dvr-kick2"></div><div class="dvr-word"></div><div class="dvr-sub"></div><div class="dvr-hint"></div></div>
      <div class="dvr-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { cv: $(".dvr-cv"), kick: $(".dvr-kick2"), word: $(".dvr-word"), sub: $(".dvr-sub"), hint: $(".dvr-hint"), center: $(".dvr-center"), foot: $(".dvr-foot") };
    $(".rite-x").addEventListener("click", () => end(false));
    const g = ui.cv.getContext("2d");
    let cw = 0, ch = 0, dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = innerWidth; ch = innerHeight;
      ui.cv.width = Math.round(cw * dpr); ui.cv.height = Math.round(ch * dpr);
    }
    resize();
    addEventListener("resize", resize);
    offs.push(() => removeEventListener("resize", resize));

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const haptic = (kind, gap) => { if (window.DSMTouch) window.DSMTouch.buzz(kind, gap || 0); else SN.haptic(kind); };
    const blow = (el) => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove());
    const placeCenter = () => { ui.center.style.top = `${Math.max(56, W.horizonY() - (innerHeight < 700 ? 176 : 196))}px`; };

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
    const hintFor = (txt, sec) => { surface(ui.hint, txt); later(sec, () => { if (ui.hint.dataset.t === txt) surface(ui.hint, ""); }); };
    function rise(text, o = {}) {
      const el = document.createElement("div");
      el.className = `dvr-line ${o.cls || ""}`;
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

    /* ---------- the light straight ahead and its glitter path = the axis between the hands */
    W.set("orb", [0, 0.36, 24, 0.15]);
    // the lake's own fireflies would draw over the sheet: fewer of them while the hands draw
    const floraFlies0 = P.floraFlies != null ? P.floraFlies : 1;
    P.floraFlies = 0.3;
    W.set("orbCol", [1, 0.82, 0.6, 0.65]);
    let glint = 0;

    /* ---------- layout: the two halves of the "sheet" below the horizon */
    function layout() {
      const hy = W.horizonY();
      const top = hy + 26, bot = ch - (ch < 700 ? 70 : 96);
      const cy = (top + bot) / 2;
      const axis = cw / 2;
      const halfW = cw / 2;
      let s = Math.min(halfW * 0.36, (bot - top) * 0.36, 170);
      const st = steps[si];
      if (st && st.mode === "slow") s *= 1.18;
      const off = Math.min(halfW * 0.52, s * 1.55 + 18);
      return { axis, cy, s, cL: [axis - off, cy], cR: [axis + off, cy], top, bot };
    }
    // a point of a figure for a side: mirror mode flips the left hand; "same" keeps both identical
    function figPt(fig, tt, side, mode, L) {
      let [x, y] = FIG[fig].at(tt);
      if (side === "L" && mode !== "same") x = -x;
      const c = side === "L" ? L.cL : L.cR;
      return [c[0] + x * L.s, c[1] + y * L.s * 0.92];
    }
    const toUnit = (x, y, side, L) => { const c = side === "L" ? L.cL : L.cR; return [(x - c[0]) / L.s, (y - c[1]) / (L.s * 0.92)]; };

    /* ---------- fingers on the water */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".dvr-top, .dvr-foot, .stone, button, a, input");
    const drawing = () => phase === "draw" || phase === "entry";
    function fingerDown(id, x, y) {
      if (!alive || !drawing()) return;
      if (fingers.size >= 2 && !fingers.has(id)) return;
      const L = layout();
      // the side is where the finger landed; if both land on one side the second takes the other
      let side = x < L.axis ? "L" : "R";
      for (const f of fingers.values()) if (f.side === side) side = side === "L" ? "R" : "L";
      const st = window.DSMTouch ? window.DSMTouch.stroke("water", { level: 0.7 }) : null;
      const tr = { side, pts: [] };
      trails.push(tr);
      const rec = { side, pts: [] };
      record.push(rec);
      fingers.set(id, { side, x, y, stroke: st, lastRip: 0, trail: tr, rec, lx: x, ly: y });
      stats.touched++;
      if (window.DSMTouch) window.DSMTouch.tap("water", { size: 0.35, level: 0.55, haptic: "soft" });
      ripAt(x, y, 0.5);
      addPt(fingers.get(id), x, y, true);
    }
    function fingerMove(id, x, y) {
      const f = fingers.get(id);
      if (!f) return;
      f.x = x; f.y = y;
      if (f.stroke) f.stroke.move(x, y);
      if (Math.hypot(x - f.lx, y - f.ly) >= 2.5) addPt(f, x, y);
    }
    function fingerUp(id) {
      const f = fingers.get(id);
      if (!f) return;
      if (f.stroke) f.stroke.end();
      fingers.delete(id);
    }
    function addPt(f, x, y, first) {
      f.lx = x; f.ly = y;
      f.trail.pts.push({ x, y, t: e, warm: f.warm || 0 });
      if (f.trail.pts.length > 900) f.trail.pts.splice(0, 300);
      const L = layout();
      const u = toUnit(x, y, f.side, L);
      if (f.rec.pts.length < 1600) f.rec.pts.push([u[0], u[1], f.warm || 0]);
      if (!first && e - f.lastRip > 0.42) { f.lastRip = e; ripAt(x, y, 0.28); }
    }
    function ripAt(x, y, amp) {
      const wp = W.screenToWater(x, Math.max(y, W.horizonY() + 12));
      if (wp) W.ripple(wp[0], wp[1], amp);
    }
    const down = (ev) => {
      if (!alive || skip(ev)) return;
      if (ev.pointerType === "mouse" && !drawing()) return;
      fingerDown(ev.pointerId, ev.clientX, ev.clientY);
    };
    const move = (ev) => fingerMove(ev.pointerId, ev.clientX, ev.clientY);
    const up = (ev) => fingerUp(ev.pointerId);
    // iOS: two fingers would otherwise pinch-zoom or scroll the page
    const noGesture = (ev) => { if (drawing() && ev.touches && ev.touches.length > 0 && !skip(ev)) ev.preventDefault(); };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", up, true);
    document.addEventListener("touchmove", noGesture, { passive: false });
    document.addEventListener("gesturestart", noGesture, { passive: false });
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
      document.removeEventListener("touchmove", noGesture);
      document.removeEventListener("gesturestart", noGesture);
      document.documentElement.dataset.riteTap = "";
      for (const f of fingers.values()) if (f.stroke) f.stroke.end();
      fingers.clear();
    });

    /* ---------- congruence: is the left hand the mirror (or copy) of the right? */
    function nearestT(fig, u) {
      let best = 1e9, bt = 0;
      for (let i = 0; i < 72; i++) {
        const tt = i / 72, p = FIG[fig].at(tt);
        const d = (p[0] - u[0]) ** 2 + (p[1] - u[1]) ** 2;
        if (d < best) { best = d; bt = tt; }
      }
      return bt;
    }
    function judge(dt) {
      const st = steps[si];
      const L = layout();
      let fl = null, fr = null;
      for (const f of fingers.values()) { if (f.side === "L") fl = f; else fr = f; f.cross = f.side === "L" ? f.x > L.axis + 8 : f.x < L.axis - 8; }
      for (const f of fingers.values()) {
        if (f.cross && crossShown !== si) { crossShown = si; hintFor(T.cross, 4); haptic("light"); }
      }
      if (!st || phase !== "draw") { for (const f of fingers.values()) f.warm = Math.max(0, (f.warm || 0) - dt); return; }
      if (fingers.size === 1 && !oneShown && touchy && stE > 4) { oneShown = true; hintFor(T.one, 4); }
      if (!fl || !fr) { for (const f of fingers.values()) f.warm = Math.max(0, (f.warm || 0) - dt * 1.5); return; }
      const uL = toUnit(fl.x, fl.y, "L", L), uR = toUnit(fr.x, fr.y, "R", L);
      if (st.mode !== "same") uL[0] = -uL[0];
      const err = Math.hypot(uL[0] - uR[0], uL[1] - uR[1]);
      const warm = clamp(1 - (err - 0.14) / 0.36, 0, 1);
      fl.warm = fr.warm = lerp(fl.warm || 0, warm, 1 - Math.exp(-dt / 0.25));
      const S = stats[st.mode];
      S.s += err * dt; S.n += dt;
      errAvg = lerp(errAvg, err, 1 - Math.exp(-dt / 3));
      errAvgT += dt;
      // the card's "if lost": slow down to 0.75× and gather the movement again
      if (errAvgT > 5 && errAvg > 0.62 && pace > 0.76 && e - slowShown > 12) { slowShown = e; pace = Math.max(0.75, pace * 0.86); hintFor(T.slower, 4.5); }
      // who leads: phase along the figure, left minus right, in seconds
      const tl = nearestT(st.fig, uL), tr = nearestT(st.fig, uR);
      let d = tl - tr; d -= Math.round(d);
      if (Math.abs(d) < 0.25) {
        const sec = d * FIG[st.fig].per / pace * (st.mode === "slow" ? 1.6 : st.mode === "same" ? 1.2 : 1);
        stats.lagAll += sec * dt; stats.lagAllN += dt;
        if (st.mode === "slow") { stats.lag += sec * dt; stats.lagN += dt; }
      }
    }

    /* ---------- the guide: two small lights walk the figure at a calm pace */
    function guideTick(dt) {
      const st = steps[si];
      if (!st) return;
      const per = FIG[st.fig].per * (st.mode === "slow" ? 1.6 : st.mode === "same" ? 1.2 : 1) / pace;
      const prev = gt;
      gt += dt / per;
      if (Math.floor(gt) !== Math.floor(prev)) { lapN++; if (!fingers.size) { haptic("soft"); if (soundOn()) AC.playCue(st.mode === "same" ? 330 : 392, 0.5, 0.012); } }
      const c = FIG[st.fig].corners;
      if (c) {
        const ci = Math.floor((gt % 1) * c);
        if (ci !== lastCorner) { lastCorner = ci; haptic("tick", 60); }
      }
    }

    /* ---------- drawing */
    const COL = () => {
      const d = day();
      return d > 0.32
        ? { cold: [235, 246, 255], warm: [255, 214, 140], ghost: [255, 255, 255], lightA: [255, 238, 205], glow: 0.55 }
        : { cold: [110, 228, 255], warm: [255, 206, 130], ghost: [150, 225, 255], lightA: [255, 226, 170], glow: 1 };
    };
    const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;
    const mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    let ghostA = 0, guideA = 0;
    function drawGhost(L, C, st) {
      if (ghostA < 0.01 || !st) return;
      for (const side of ["L", "R"]) {
        const n = 64;
        for (let i = 0; i < n; i++) {
          const tt = i / n;
          const [x, y] = figPt(st.fig, tt, side, st.mode, L);
          const tw = 0.55 + 0.45 * Math.sin(e * 1.7 + i * 2.39 + (side === "L" ? 0 : 1.3));
          const a = 0.32 * ghostA * tw;
          g.fillStyle = rgba(C.ghost, a);
          g.beginPath(); g.ellipse(x, y, 1.8, 1.2, 0, 0, TAU); g.fill();
        }
      }
    }
    function drawLight(x, y, C, a) {
      const r = 22;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, rgba([255, 252, 240], 0.95 * a));
      gr.addColorStop(0.16, rgba(C.lightA, 0.6 * a));
      gr.addColorStop(1, rgba(C.lightA, 0));
      g.fillStyle = gr;
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      // its reflection: a short shimmering streak on the water under it
      const rg = g.createLinearGradient(x, y, x, y + 26);
      rg.addColorStop(0, rgba(C.lightA, 0.28 * a));
      rg.addColorStop(1, rgba(C.lightA, 0));
      g.fillStyle = rg;
      const wob = Math.sin(e * 6.3 + x) * 0.8;
      g.fillRect(x - 2.2 + wob, y + 3, 4.4, 24);
    }
    function drawTrail(tr, C, life, alphaMul) {
      const pts = tr.pts;
      if (pts.length < 2) return;
      // two passes: a wide soft glow and a thin bright core; age fades and blurs it (the light sinks)
      for (let pass = 0; pass < 2; pass++) {
        g.lineCap = "round"; g.lineJoin = "round";
        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1], p1 = pts[i];
          const age = e - p1.t;
          if (age > life) continue;
          const fade = Math.pow(1 - age / life, 1.6) * alphaMul;
          const col = mix(C.cold, C.warm, p1.warm);
          if (pass === 0) {
            g.strokeStyle = rgba(col, 0.13 * fade * C.glow + 0.05 * fade);
            g.lineWidth = 11 + age * 2.2;
          } else {
            g.strokeStyle = rgba(mix(col, [255, 255, 255], 0.45), 0.85 * fade);
            g.lineWidth = Math.max(0.8, 2.4 - age * 0.35);
          }
          g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke();
        }
      }
      // plankton sparks that wake along the fresh part of the trail
      if (C.glow > 0.7) {
        for (let i = pts.length - 1; i >= 0 && i > pts.length - 60; i -= 3) {
          const p = pts[i], age = e - p.t;
          if (age > 2.4) break;
          const s = Math.sin(i * 12.9898 + Math.floor(e * 9) * 0.7) * 43758.5453;
          const r = s - Math.floor(s);
          if (r > 0.45) continue;
          g.fillStyle = rgba(mix(C.cold, C.warm, p.warm), (1 - age / 2.4) * 0.8 * alphaMul);
          g.beginPath(); g.arc(p.x + (r - 0.2) * 14, p.y + (r - 0.25) * 8, 1.1, 0, TAU); g.fill();
        }
      }
    }
    function drawRings(C) {
      // a small ring that keeps spreading from under each finger (squashed: it lies on the water)
      for (const f of fingers.values()) {
        const ph = (e * 1.6 + (f.side === "L" ? 0 : 0.5)) % 1;
        g.strokeStyle = rgba(mix(C.cold, C.warm, f.warm || 0), 0.35 * (1 - ph) * (f.cross ? 0.3 : 1));
        g.lineWidth = 1.2;
        g.beginPath(); g.ellipse(f.x, f.y, 8 + ph * 34, (8 + ph * 34) * 0.38, 0, 0, TAU); g.stroke();
      }
    }
    function drawPicture(L, C) {
      if (picture < 0.01) return;
      g.lineCap = "round"; g.lineJoin = "round";
      for (const r of record) {
        const c = r.side === "L" ? L.cL : L.cR;
        if (r.pts.length < 2) continue;
        for (let pass = 0; pass < 2; pass++) {
          g.beginPath();
          r.pts.forEach((p, i) => { const x = c[0] + p[0] * L.s, y = c[1] + p[1] * L.s * 0.92; if (i) g.lineTo(x, y); else g.moveTo(x, y); });
          const w = r.pts.reduce((a, p) => a + p[2], 0) / r.pts.length;
          const col = mix(C.cold, C.warm, w);
          g.strokeStyle = pass ? rgba(mix(col, [255, 255, 255], 0.4), 0.34 * picture) : rgba(col, 0.07 * picture * (C.glow + 0.4));
          g.lineWidth = pass ? 1.2 : 8;
          g.stroke();
        }
      }
    }
    function render() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, cw, ch);
      const L = layout(), C = COL(), st = steps[si];
      g.globalCompositeOperation = "lighter";
      drawGhost(L, C, st);
      drawPicture(L, C);
      for (const tr of trails) {
        let crossMul = 1;
        for (const f of fingers.values()) if (f.trail === tr && f.cross) crossMul = 0.32;
        drawTrail(tr, C, 5.5, crossMul);
      }
      drawRings(C);
      if (st && guideA > 0.01) {
        for (const side of ["L", "R"]) {
          const [x, y] = figPt(st.fig, gt % 1, side, st.mode, L);
          drawLight(x, y, C, guideA);
        }
      }
      g.globalCompositeOperation = "source-over";
      // drop the traces that have fully sunk
      for (let i = trails.length - 1; i >= 0; i--) {
        const tr = trails[i];
        const last = tr.pts[tr.pts.length - 1];
        let live = false;
        for (const f of fingers.values()) if (f.trail === tr) live = true;
        if (!live && (!last || e - last.t > 6)) trails.splice(i, 1);
        else if (tr.pts.length > 2 && e - tr.pts[0].t > 6) { let j = 0; while (j < tr.pts.length - 2 && e - tr.pts[j].t > 6) j++; tr.pts.splice(0, j); }
      }
    }

    /* ---------- flow */
    function openRite() {
      placeCenter();
      AMB.duck(0.4);
      const lines = inProgram || seen ? T.openShort : touchy ? T.openTouch : T.openAir;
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
      later(Math.min(lines.length * every - 0.6, 3.6), () => {
        stone(T.begin, () => {
          started = true;
          clearStone();
          ls.set("dsm_dvr_seen", true);
          els.forEach((el, i) => setTimeout(() => blow(el), i * 120));
          later(0.9, entry);
        }, { mineral: "jade" });
      });
    }
    function entry() {
      phase = "entry";
      stE = 0;
      placeCenter();
      surface(ui.word, T.entry[0]);
      later(entrySec * 0.45, () => {
        surface(ui.word, T.entry[1]);
        if (soundOn() && AC.playBreath) AC.playBreath({ inhale: false, dur: 5, level: 0.35, warmth: 0.6 });
      });
    }
    function startStep(i) {
      si = i;
      const st = steps[i];
      stE = 0; gt = 0; lastCorner = -1; errAvgT = 0;
      phase = "draw";
      placeCenter();
      const kick = st.mode === "mirror" ? T.mirror : st.mode === "same" ? T.same : T.slowK;
      surface(ui.kick, kick);
      surface(ui.word, T.fig[st.fig]);
      const key = st.mode === "same" ? `${st.fig}S` : st.mode === "slow" ? "slow" : st.fig;
      later(0.5, () => surface(ui.sub, T.sub[key] || ""));
      if (st.first) later(1.2, () => hintFor(T.harder, 5));
      // the name of the figure sinks back once the hands know it; the words stay quiet while you draw
      later(Math.min(5, st.sec * 0.4), () => { if (si === i && st.mode !== "slow") surface(ui.word, ""); });
      if (soundOn()) AC.playCue(st.mode === "same" ? 330 : st.mode === "slow" ? 294 : 392, 0.6, 0.02);
      haptic("medium");
    }
    function exit() {
      phase = "exit";
      si = -1;
      for (const id of [...fingers.keys()]) fingerUp(id);
      [ui.kick, ui.sub, ui.hint].forEach((el) => surface(el, ""));
      surface(ui.word, T.exit[0]);
      later(exitSec * 0.45, () => {
        surface(ui.word, T.exit[1]);
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 4, level: 0.38 }); later(4.2, () => AC.playBreath({ inhale: false, dur: 5, level: 0.36 })); }
      });
      later(exitSec, result);
    }
    function leadKey() {
      const lag = stats.lagN > 3 ? stats.lag / stats.lagN : stats.lagAllN > 3 ? stats.lagAll / stats.lagAllN : null;
      if (lag == null) return null;
      return Math.abs(lag) < 0.09 ? "even" : lag > 0 ? "L" : "R";
    }
    function result() {
      phase = "result";
      const lk = leadKey();
      const m = stats.mirror.n > 3 ? stats.mirror.s / stats.mirror.n : null;
      const s = stats.same.n > 3 ? stats.same.s / stats.same.n : null;
      const prev = history.length ? history[history.length - 1] : null;
      history.push({ at: Date.now(), lead: lk, mirror: m == null ? null : Math.round(m * 100) / 100, same: s == null ? null : Math.round(s * 100) / 100, touched: stats.touched, sec: Math.round(e) });
      ls.set("dsm_dvr_v1", history.slice(-30));
      ui.word.classList.add("res");
      surface(ui.word, lk ? T.lead[lk] : T.air);
      surface(ui.sub, m != null && s != null ? (s > m * 1.18 ? T.cmp.harder : T.cmp.even) : "");
      surface(ui.hint, prev && prev.lead ? T.last(T.lead[prev.lead]) : "");
      if (ctx.track) ctx.track("dvr_done", { lead: lk || "none", mirror: m == null ? -1 : Math.round(m * 100) / 100, same: s == null ? -1 : Math.round(s * 100) / 100 });
      haptic("success");
      if (soundOn()) AC.playCue(294, 0.9, 0.022);
      later(1.4, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
    }

    /* ---------- frame */
    let applyT = 0;
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt;
      if (phase !== "open" && phase !== "result") ctx.addTime(dt);
      stE += dt;
      if (phase === "entry" && stE > entrySec) startStep(0);
      else if (phase === "draw") {
        guideTick(dt);
        if (stE > steps[si].sec) { if (si + 1 < steps.length) startStep(si + 1); else exit(); }
      }
      judge(dt);
      const drawPh = phase === "draw";
      ghostA = lerp(ghostA, drawPh ? 1 : 0, 1 - Math.exp(-dt / 0.8));
      guideA = lerp(guideA, drawPh ? 1 : 0, 1 - Math.exp(-dt / 0.6));
      picture = lerp(picture, phase === "exit" ? 1 : phase === "result" ? 0.55 : 0, 1 - Math.exp(-dt / 1.6));
      glint = lerp(glint, phase === "open" ? 0.9 : 1.8, 1 - Math.exp(-dt / 1.5));
      P.orbGlint = glint;
      applyT -= dt;
      if (applyT <= 0) {
        applyT = 0.3;
        // the sheet should be quiet: the water calms down for the drawing
        const calm = phase === "open" ? 0.4 : 1;
        W.set("chop", lerp(orig.chop, Math.min(orig.chop, 0.12), calm));
        W.set("wind", lerp(orig.wind, Math.min(orig.wind, 0.06), calm));
      }
      render();
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- debugging / filming: skip and two simulated hands */
    let sim = null;
    const dbg = window.__dvr = {
      skip(to) {
        document.querySelectorAll(".dvr-line").forEach((el) => el.remove());
        if (to === "draw" || typeof to === "number") { clearStone(); startStep(typeof to === "number" ? to : 0); }
        else if (to === "exit") exit();
        else if (to === "entry") { clearStone(); entry(); }
      },
      sim(on, o = {}) {
        if (sim) { W.offFrame(sim); sim = null; fingerUp(-11); fingerUp(-12); }
        if (!on) return;
        const lagR = o.lag || 0.04, noise = o.noise || 0.05;
        sim = () => {
          const st = steps[si];
          if (!st || phase !== "draw") { fingerUp(-11); fingerUp(-12); return; }
          const L = layout();
          const wob = (s) => Math.sin(e * 2.1 + s) * noise * L.s;
          const pl = figPt(st.fig, (gt + 0.995) % 1, "L", st.mode, L);
          const pr = figPt(st.fig, (gt - lagR + 1) % 1, "R", st.mode, L);
          const drift = st.mode === "same" ? 2.2 : 1;
          pl[0] += wob(0) * drift; pl[1] += wob(1.7);
          pr[0] += wob(3.1); pr[1] += wob(4.4) * drift;
          if (!fingers.has(-11)) fingerDown(-11, pl[0], pl[1]); else fingerMove(-11, pl[0], pl[1]);
          if (!fingers.has(-12)) fingerDown(-12, pr[0], pr[1]); else fingerMove(-12, pr[0], pr[1]);
        };
        W.onFrame(sim);
        offs.push(() => { if (sim) W.offFrame(sim); });
      },
      get state() { return { phase, si, e, stats, pace }; },
    };

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".dvr-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", orig.chop);
      W.set("wind", orig.wind);
      W.set("orb", [0, 1.15, 8.5, 0.35]);
      W.set("orbCol", [1, 0.86, 0.66, 0]);
      P.orbGlint = 0;
      P.floraFlies = floraFlies0;
      if (window.__dvr === dbg) delete window.__dvr;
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
