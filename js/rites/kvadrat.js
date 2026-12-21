/* Rite: box breathing (catalog: kvadratnoe-dyhanie) — «Четыре камня на мелководье».
 * A daytime practice of an even count: four flat stones surface in the shallows in front of you and make a square.
 * A small light walks its sides, one count per second, and the side it is on is the breath:
 *   inhale     — near-left → far-left: the light lifts off the water and moves away (the chest fills, space opens)
 *   hold full  — along the far side, high and still: the wind drops, the lake goes to glass for a moment
 *   exhale     — far-right → near-right: the light comes back to you and sinks, the soft formant breath
 *   hold empty — along the near side, skimming the water: a small wake behind it, silence
 * Every corner is a stone the light touches: a knock you hear and feel. Each stone has its own voice
 * (quartz high at the top of the inhale, basalt low at the bottom of the exhale), so with closed eyes the
 * square is heard and felt, not watched; every count is a light tick.
 * Over the cycles the real day stays, but the place clears: the wind dies, the mist lifts, the water settles
 * (box breathing is for a calm, clear head, not for sleep: that is 4-7-8's night).
 * The rhythm leads. A finger may walk with the light (the water texture under it, the light glows warmer
 * when the finger is close). If a pause presses, a touch on the water shortens that side: the light glides on.
 * Texts: ru/en in full, uk/es/fr/de/th/vi hand-written; others fall back to English. */
(function () {
  "use strict";
  const ID = "kvadratnoe-dyhanie";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const COUNTS = [4, 5, 6, 3];

  const TX = {
    ru: {
      kicker: "дыхание · ясная голова", title: "Квадратное дыхание", sub: "четыре камня на мелководье", scroll: "листай вниз",
      v1: "Сядь ровно, стопы на полу. Взгляд мягкий, или глаза закрыты.",
      v2: "Вдох — на четыре. Держишь полный — на четыре. Выдох — на четыре. Пусто — на четыре. Это квадрат.",
      v3: "Огонёк обходит четыре камня: каждая сторона — одна часть дыхания. В каждом углу камень стукнет.",
      v4: "Можно вести огонёк пальцем. Пауза давит — коснись воды, и эта сторона станет короче.",
      safe: "Закружится голова или станет тесно в груди — дыши как обычно.",
      tap: "Коснись выделенного слова, чтобы его поменять.",
      countLead: "счёт", count: "по {n}", eyesLead: "глаза", eyes_open: "открыты", eyes_closed: "закрыты",
      last: "в прошлый раз: {when} · {n}",
      noise: "Насколько неспокойна вода внутри сейчас?", ready: "Когда будешь готов — коснись камня.", start: "Начать",
      enter1: "сядь ровно, стопы на полу", enter2: "два обычных вдоха — как дышится сейчас?", enter3: "четыре камня — четыре стороны",
      inhale: "вдох", holdIn: "держи", exhale: "выдох", holdOut: "пусто",
      g_in: "носом, на {n}", g_hold: "воздух просто стоит", g_out: "ровной струёй", g_empty: "ничего не набирай",
      hint: "можно идти за огоньком пальцем",
      which: "какая сторона даётся труднее?", back: "ушёл в мысли — вернись к «раз» этой стороны",
      short: "пауза давит — коснись воды, сторона станет короче", palms: "ладони — теплее? тяжелее?",
      longer: "длиннее · {n}", easier: "легче · {n}", resume: "продолжим с вдоха",
      free1: "отпусти квадрат", free2: "один свободный вдох… и выдох", free3: "чем это дыхание отличается от квадрата?",
      clear: "вода прозрачная до самого дна", done: "готово",
      today: "сегодня, {t}", yesterday: "вчера, {t}",
    },
    en: {
      kicker: "breath · a clear head", title: "Box breathing", sub: "four stones in the shallows", scroll: "scroll down",
      v1: "Sit upright, feet on the floor. A soft gaze, or eyes closed.",
      v2: "In for four. Hold it full for four. Out for four. Empty for four. That is the square.",
      v3: "A small light walks around four stones: every side is one part of the breath. At every corner a stone knocks.",
      v4: "You can walk the light with your finger. If a pause presses, touch the water and that side gets shorter.",
      safe: "If you feel dizzy or tight in the chest, just breathe normally.",
      tap: "Touch a highlighted word to change it.",
      countLead: "count", count: "of {n}", eyesLead: "eyes", eyes_open: "open", eyes_closed: "closed",
      last: "last time: {when} · {n}",
      noise: "How restless is the water inside right now?", ready: "When you're ready, touch the stone.", start: "Begin",
      enter1: "sit upright, feet on the floor", enter2: "two ordinary breaths — how does it breathe now?", enter3: "four stones — four sides",
      inhale: "in", holdIn: "hold", exhale: "out", holdOut: "empty",
      g_in: "through the nose, for {n}", g_hold: "the air simply stays", g_out: "an even stream", g_empty: "don't take anything in",
      hint: "you can follow the light with a finger",
      which: "which side is the hardest?", back: "drifted off? come back to “one” of this side",
      short: "pause pressing? touch the water — the side gets shorter", palms: "your palms — warmer? heavier?",
      longer: "longer · {n}", easier: "easier · {n}", resume: "we'll pick up from the inhale",
      free1: "let the square go", free2: "one free breath in… and out", free3: "how is this breath different from the square?",
      clear: "the water is clear to the bottom", done: "done",
      today: "today, {t}", yesterday: "yesterday, {t}",
    },
    uk: {
      kicker: "дихання · ясна голова", title: "Квадратне дихання", sub: "чотири камені на мілині", scroll: "гортай униз",
      v1: "Сядь рівно, стопи на підлозі. Погляд м'який, або очі заплющені.",
      v2: "Вдих — на чотири. Тримаєш повний — на чотири. Видих — на чотири. Порожньо — на чотири. Це квадрат.",
      v3: "Вогник обходить чотири камені: кожна сторона — одна частина дихання. У кожному куті камінь стукне.",
      v4: "Можна вести вогник пальцем. Пауза тисне — торкнися води, і ця сторона стане коротшою.",
      safe: "Запаморочиться голова або стане тісно в грудях — дихай як звичайно.",
      tap: "Торкнися виділеного слова, щоб його змінити.",
      countLead: "рахунок", count: "по {n}", eyesLead: "очі", eyes_open: "розплющені", eyes_closed: "заплющені",
      last: "минулого разу: {when} · {n}",
      noise: "Наскільки неспокійна вода всередині зараз?", ready: "Коли будеш готовий — торкнися каменя.", start: "Почати",
      enter1: "сядь рівно, стопи на підлозі", enter2: "два звичайні вдихи — як дихається зараз?", enter3: "чотири камені — чотири сторони",
      inhale: "вдих", holdIn: "тримай", exhale: "видих", holdOut: "порожньо",
      g_in: "носом, на {n}", g_hold: "повітря просто стоїть", g_out: "рівним струменем", g_empty: "нічого не набирай",
      hint: "можна йти за вогником пальцем",
      which: "яка сторона дається найважче?", back: "пішов у думки — повернись до «раз» цієї сторони",
      short: "пауза тисне — торкнися води, сторона стане коротшою", palms: "долоні — тепліші? важчі?",
      longer: "довше · {n}", easier: "легше · {n}", resume: "продовжимо з вдиху",
      free1: "відпусти квадрат", free2: "один вільний вдих… і видих", free3: "чим це дихання відрізняється від квадрата?",
      clear: "вода прозора до самого дна", done: "готово",
      today: "сьогодні, {t}", yesterday: "учора, {t}",
    },
    es: {
      kicker: "respiración · mente clara", title: "Respiración cuadrada", sub: "cuatro piedras en la orilla", scroll: "desliza hacia abajo",
      v1: "Siéntate recto, los pies en el suelo. Mirada suave, o los ojos cerrados.",
      v2: "Inhala en cuatro. Retén lleno en cuatro. Exhala en cuatro. Vacío en cuatro. Ese es el cuadrado.",
      v3: "Una pequeña luz rodea cuatro piedras: cada lado es una parte de la respiración. En cada esquina suena una piedra.",
      v4: "Puedes acompañar la luz con el dedo. Si una pausa aprieta, toca el agua y ese lado se acorta.",
      safe: "Si te mareas o sientes el pecho apretado, respira con normalidad.",
      tap: "Toca una palabra resaltada para cambiarla.",
      countLead: "cuenta", count: "de {n}", eyesLead: "ojos", eyes_open: "abiertos", eyes_closed: "cerrados",
      last: "la última vez: {when} · {n}",
      noise: "¿Qué tan inquieta está el agua por dentro ahora?", ready: "Cuando estés listo, toca la piedra.", start: "Empezar",
      enter1: "siéntate recto, pies en el suelo", enter2: "dos respiraciones normales — ¿cómo respiras ahora?", enter3: "cuatro piedras — cuatro lados",
      inhale: "inhala", holdIn: "retén", exhale: "exhala", holdOut: "vacío",
      g_in: "por la nariz, en {n}", g_hold: "el aire simplemente se queda", g_out: "un flujo parejo", g_empty: "no tomes nada",
      hint: "puedes seguir la luz con un dedo",
      which: "¿qué lado cuesta más?", back: "¿te fuiste? vuelve al «uno» de este lado",
      short: "¿aprieta la pausa? toca el agua — el lado se acorta", palms: "las palmas — ¿más calientes? ¿más pesadas?",
      longer: "más largo · {n}", easier: "más fácil · {n}", resume: "seguimos desde la inhalación",
      free1: "suelta el cuadrado", free2: "una inhalación libre… y exhala", free3: "¿en qué se diferencia esta respiración del cuadrado?",
      clear: "el agua es clara hasta el fondo", done: "listo",
      today: "hoy, {t}", yesterday: "ayer, {t}",
    },
    fr: {
      kicker: "souffle · tête claire", title: "Respiration carrée", sub: "quatre pierres au bord de l'eau", scroll: "fais défiler",
      v1: "Assieds-toi droit, les pieds au sol. Regard doux, ou les yeux fermés.",
      v2: "Inspire sur quatre. Garde plein sur quatre. Expire sur quatre. Vide sur quatre. C'est le carré.",
      v3: "Une petite lumière fait le tour de quatre pierres : chaque côté est une partie du souffle. À chaque coin, une pierre résonne.",
      v4: "Tu peux accompagner la lumière du doigt. Si une pause pèse, touche l'eau et ce côté raccourcit.",
      safe: "Si la tête tourne ou si la poitrine se serre, respire normalement.",
      tap: "Touche un mot souligné pour le changer.",
      countLead: "compte", count: "de {n}", eyesLead: "yeux", eyes_open: "ouverts", eyes_closed: "fermés",
      last: "la dernière fois : {when} · {n}",
      noise: "À quel point l'eau intérieure est-elle agitée maintenant ?", ready: "Quand tu es prêt, touche la pierre.", start: "Commencer",
      enter1: "assieds-toi droit, pieds au sol", enter2: "deux souffles ordinaires — comment ça respire ?", enter3: "quatre pierres — quatre côtés",
      inhale: "inspire", holdIn: "garde", exhale: "expire", holdOut: "vide",
      g_in: "par le nez, sur {n}", g_hold: "l'air reste, simplement", g_out: "un filet régulier", g_empty: "ne prends rien",
      hint: "tu peux suivre la lumière du doigt",
      which: "quel côté est le plus difficile ?", back: "parti ailleurs ? reviens au « un » de ce côté",
      short: "la pause pèse ? touche l'eau — le côté raccourcit", palms: "les paumes — plus chaudes ? plus lourdes ?",
      longer: "plus long · {n}", easier: "plus doux · {n}", resume: "on reprend à l'inspiration",
      free1: "lâche le carré", free2: "une inspiration libre… et expire", free3: "en quoi ce souffle diffère-t-il du carré ?",
      clear: "l'eau est claire jusqu'au fond", done: "terminé",
      today: "aujourd'hui, {t}", yesterday: "hier, {t}",
    },
    de: {
      kicker: "Atem · klarer Kopf", title: "Box-Atmung", sub: "vier Steine im Flachwasser", scroll: "nach unten wischen",
      v1: "Setz dich aufrecht hin, Füße auf dem Boden. Weicher Blick, oder Augen zu.",
      v2: "Ein auf vier. Voll halten auf vier. Aus auf vier. Leer auf vier. Das ist das Quadrat.",
      v3: "Ein kleines Licht umrundet vier Steine: jede Seite ist ein Teil des Atems. An jeder Ecke klopft ein Stein.",
      v4: "Du kannst das Licht mit dem Finger begleiten. Drückt eine Pause, berühre das Wasser — die Seite wird kürzer.",
      safe: "Wird dir schwindlig oder eng in der Brust, atme einfach normal.",
      tap: "Berühre ein markiertes Wort, um es zu ändern.",
      countLead: "Zählen", count: "bis {n}", eyesLead: "Augen", eyes_open: "offen", eyes_closed: "geschlossen",
      last: "letztes Mal: {when} · {n}",
      noise: "Wie unruhig ist das Wasser innen gerade?", ready: "Wenn du bereit bist, berühre den Stein.", start: "Beginnen",
      enter1: "aufrecht sitzen, Füße am Boden", enter2: "zwei gewöhnliche Atemzüge — wie atmet es jetzt?", enter3: "vier Steine — vier Seiten",
      inhale: "ein", holdIn: "halten", exhale: "aus", holdOut: "leer",
      g_in: "durch die Nase, bis {n}", g_hold: "die Luft steht einfach", g_out: "ein gleichmäßiger Strom", g_empty: "nichts nachholen",
      hint: "du kannst dem Licht mit dem Finger folgen",
      which: "welche Seite fällt am schwersten?", back: "abgeschweift? zurück zur „eins“ dieser Seite",
      short: "drückt die Pause? Wasser berühren — die Seite wird kürzer", palms: "die Handflächen — wärmer? schwerer?",
      longer: "länger · {n}", easier: "leichter · {n}", resume: "weiter mit dem Einatmen",
      free1: "lass das Quadrat los", free2: "ein freier Atemzug ein… und aus", free3: "was ist an diesem Atem anders als im Quadrat?",
      clear: "das Wasser ist klar bis zum Grund", done: "fertig",
      today: "heute, {t}", yesterday: "gestern, {t}",
    },
    th: {
      kicker: "ลมหายใจ · ใจแจ่มใส", title: "หายใจแบบสี่เหลี่ยม", sub: "หินสี่ก้อนในน้ำตื้น", scroll: "เลื่อนลง",
      v1: "นั่งตัวตรง เท้าวางบนพื้น มองอย่างผ่อนคลาย หรือหลับตา",
      v2: "หายใจเข้านับสี่ กลั้นไว้นับสี่ หายใจออกนับสี่ ว่างไว้นับสี่ นี่คือสี่เหลี่ยม",
      v3: "แสงเล็ก ๆ เดินรอบหินสี่ก้อน แต่ละด้านคือหนึ่งช่วงของลมหายใจ ทุกมุมหินจะส่งเสียงเคาะ",
      v4: "ใช้นิ้วเดินตามแสงได้ ถ้าช่วงหยุดอึดอัด แตะน้ำ แล้วด้านนั้นจะสั้นลง",
      safe: "ถ้าเวียนหัวหรือแน่นหน้าอก ให้หายใจตามปกติ",
      tap: "แตะคำที่ขีดเส้นเพื่อเปลี่ยน",
      countLead: "นับ", count: "ถึง {n}", eyesLead: "ตา", eyes_open: "ลืม", eyes_closed: "หลับ",
      last: "ครั้งก่อน: {when} · {n}",
      noise: "ตอนนี้น้ำข้างในกระเพื่อมแค่ไหน?", ready: "พร้อมเมื่อไร แตะหิน", start: "เริ่ม",
      enter1: "นั่งตรง เท้าวางบนพื้น", enter2: "หายใจตามปกติสองครั้ง — ตอนนี้หายใจเป็นอย่างไร?", enter3: "หินสี่ก้อน — สี่ด้าน",
      inhale: "เข้า", holdIn: "กลั้น", exhale: "ออก", holdOut: "ว่าง",
      g_in: "ทางจมูก นับ {n}", g_hold: "อากาศแค่อยู่นิ่ง", g_out: "ปล่อยออกสม่ำเสมอ", g_empty: "ไม่ต้องสูดเพิ่ม",
      hint: "ใช้นิ้วตามแสงได้",
      which: "ด้านไหนยากที่สุด?", back: "ใจลอยไป? กลับมาที่ «หนึ่ง» ของด้านนี้",
      short: "ช่วงหยุดอึดอัด? แตะน้ำ ด้านนี้จะสั้นลง", palms: "ฝ่ามือ — อุ่นขึ้นไหม? หนักขึ้นไหม?",
      longer: "ยาวขึ้น · {n}", easier: "ง่ายขึ้น · {n}", resume: "เริ่มใหม่จากหายใจเข้า",
      free1: "ปล่อยสี่เหลี่ยมไป", free2: "หายใจเข้าอย่างอิสระ… แล้วออก", free3: "ลมหายใจนี้ต่างจากสี่เหลี่ยมอย่างไร?",
      clear: "น้ำใสจนเห็นก้น", done: "เสร็จ",
      today: "วันนี้ {t}", yesterday: "เมื่อวาน {t}",
    },
    vi: {
      kicker: "hơi thở · đầu óc trong", title: "Thở hộp", sub: "bốn hòn đá nơi nước nông", scroll: "vuốt xuống",
      v1: "Ngồi thẳng, chân chạm sàn. Mắt nhìn dịu, hoặc nhắm lại.",
      v2: "Hít vào đếm bốn. Giữ đầy đếm bốn. Thở ra đếm bốn. Để trống đếm bốn. Đó là hình vuông.",
      v3: "Một đốm sáng nhỏ đi quanh bốn hòn đá: mỗi cạnh là một phần của hơi thở. Ở mỗi góc, đá gõ khẽ.",
      v4: "Có thể dẫn đốm sáng bằng ngón tay. Nếu khoảng dừng khó chịu, chạm vào nước — cạnh đó sẽ ngắn lại.",
      safe: "Nếu chóng mặt hoặc tức ngực, hãy thở bình thường.",
      tap: "Chạm vào từ được gạch chân để đổi.",
      countLead: "đếm", count: "đến {n}", eyesLead: "mắt", eyes_open: "mở", eyes_closed: "nhắm",
      last: "lần trước: {when} · {n}",
      noise: "Lúc này nước bên trong xao động đến đâu?", ready: "Khi sẵn sàng, chạm vào hòn đá.", start: "Bắt đầu",
      enter1: "ngồi thẳng, chân chạm sàn", enter2: "hai hơi thở bình thường — giờ thở thế nào?", enter3: "bốn hòn đá — bốn cạnh",
      inhale: "hít vào", holdIn: "giữ", exhale: "thở ra", holdOut: "trống",
      g_in: "qua mũi, đếm {n}", g_hold: "không khí chỉ đứng yên", g_out: "một dòng đều", g_empty: "đừng hít thêm",
      hint: "có thể theo đốm sáng bằng ngón tay",
      which: "cạnh nào khó nhất?", back: "lạc vào suy nghĩ? quay lại «một» của cạnh này",
      short: "khoảng dừng khó? chạm nước — cạnh ngắn lại", palms: "lòng bàn tay — ấm hơn? nặng hơn?",
      longer: "dài hơn · {n}", easier: "nhẹ hơn · {n}", resume: "tiếp tục từ hít vào",
      free1: "buông hình vuông", free2: "một hơi hít vào tự do… và thở ra", free3: "hơi thở này khác hình vuông thế nào?",
      clear: "nước trong đến tận đáy", done: "xong",
      today: "hôm nay, {t}", yesterday: "hôm qua, {t}",
    },
  };
  const cyclesWord = (lang, n) => {
    if (lang === "ru") { const m10 = n % 10, m100 = n % 100; return `${n} ${m10 === 1 && m100 !== 11 ? "круг" : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? "круга" : "кругов"}`; }
    if (lang === "uk") { const m10 = n % 10, m100 = n % 100; return `${n} ${m10 === 1 && m100 !== 11 ? "коло" : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? "кола" : "кіл"}`; }
    const w = { en: ["round", "rounds"], es: ["vuelta", "vueltas"], fr: ["tour", "tours"], de: ["Runde", "Runden"], th: ["รอบ", "รอบ"], vi: ["vòng", "vòng"] }[lang] || ["round", "rounds"];
    return `${n} ${n === 1 ? w[0] : w[1]}`;
  };

  // four stones, four voices: the corner the light arrives at says where in the breath you are
  // corner 0 near-left (end of «empty»), 1 far-left (top of the inhale), 2 far-right (end of the hold), 3 near-right (bottom of the exhale)
  const STONES = [
    { mineral: "river", seed: 1610, w: 78, h: 34, size: 0.62, ring: 0.35 },
    { mineral: "quartz", seed: 1621, w: 72, h: 31, size: 0.18, ring: 0.75 },
    { mineral: "slate", seed: 1633, w: 76, h: 30, size: 0.4, ring: 0.55 },
    { mineral: "basalt", seed: 1647, w: 82, h: 35, size: 0.9, ring: 0.6 },
  ];

  const STYLE = `
.rite-kv .kv-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-kv .kv-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-kv .kv-foot { position: relative; z-index: 4; }
.kv-world { position: fixed; inset: 0; pointer-events: none; z-index: 1; overflow: hidden; }
.kv-stone { position: absolute; left: 0; top: 0; width: 0; height: 0; will-change: transform, opacity; opacity: 0; }
.kv-stone img { position: absolute; display: block; left: 0; bottom: 0; transition: filter .9s ease-out; }
.kv-stone .kv-refl { position: absolute; left: 0; top: 0; transform: scaleY(-1); opacity: .28; filter: blur(1.2px) brightness(.82);
  -webkit-mask-image: linear-gradient(to top, rgba(0,0,0,.9), transparent 80%); mask-image: linear-gradient(to top, rgba(0,0,0,.9), transparent 80%); }
.kv-stone .kv-wet { position: absolute; border-radius: 50%; filter: blur(.7px); border-top: 1px solid rgba(255,255,255,.24); }
.kv-stone .kv-sh { position: absolute; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,14,22,.38), rgba(0,14,22,.12) 62%, transparent); }
.kv-stone.lit img.kv-a { filter: brightness(1.28) saturate(1.1) drop-shadow(0 0 10px rgba(255,226,178,.55)); transition: filter .12s ease-out; }
.kv-say { position: fixed; left: 0; right: 0; z-index: 2; pointer-events: none; text-align: center; padding: 0 24px; }
.kv-say .s-a, .kv-say .s-u { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); white-space: nowrap; }
.kv-say .s-u { position: absolute; left: 0; right: 0; opacity: .3; transform: scaleY(-1); filter: url(#kv-wave) blur(1px); text-shadow: none;
  color: color-mix(in srgb, var(--ink) 55%, #2f6f86);
  -webkit-mask-image: linear-gradient(to top, transparent 0, #000 70%); mask-image: linear-gradient(to top, transparent 0, #000 70%); }
.kv-word .s-a, .kv-word .s-u { font-size: clamp(34px, 10vw, 44px); letter-spacing: .04em; font-weight: 400; }
.kv-line .s-a, .kv-line .s-u { font-size: clamp(18px, 5.1vw, 23px); white-space: normal; text-wrap: balance; }
.kv-line.dry .s-u { display: none; }
.kv-count { position: fixed; left: 0; right: 0; z-index: 2; pointer-events: none; text-align: center; font-family: var(--serif); font-size: 17px; letter-spacing: .5em; text-indent: .5em; transition: opacity .8s; }
.kv-count b { font-weight: 400; color: var(--ink); opacity: .22; text-shadow: var(--shadow-text); transition: opacity .35s, text-shadow .35s; }
.kv-count b.on { opacity: .95; text-shadow: 0 0 12px rgba(255,236,206,.55), var(--shadow-text); }
.kv-hint { position: fixed; left: 0; right: 0; bottom: calc(112px + env(safe-area-inset-bottom)); z-index: 2; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: var(--shadow-text); transition: opacity 1s; }
.kv-tempo { position: fixed; left: 50%; transform: translateX(-50%); bottom: calc(70px + env(safe-area-inset-bottom)); z-index: 4;
  font: inherit; font-size: 13px; letter-spacing: .06em; color: var(--ink-faint); background: none; border: 0; padding: 10px 16px;
  text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--ink) 30%, transparent); text-underline-offset: 4px; transition: opacity .8s; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const D = window.DSMi18n.riteText(ID, TX, lang);
    const tx = (k, vars) => String(D[k] != null ? D[k] : (TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));

    if (!document.getElementById("kv-style")) {
      const st = document.createElement("style");
      st.id = "kv-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }
    if (!document.getElementById("kv-wave-svg")) {
      document.body.insertAdjacentHTML("beforeend", `<svg id="kv-wave-svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="kv-wave" x="-5%" y="-30%" width="110%" height="160%"><feTurbulence id="kv-wave-t" type="fractalNoise" baseFrequency="0.01 0.08" numOctaves="1" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    }
    if (!document.getElementById("whm-wave-svg")) {
      document.body.insertAdjacentHTML("beforeend", `<svg id="whm-wave-svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="whm-wave" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence id="whm-wave-t" type="fractalNoise" baseFrequency="0.008 0.06" numOctaves="1" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    }
    const waveT = document.getElementById("kv-wave-t");

    const history = ls.get("dsm_kv_v1", []);
    const last = history[history.length - 1];
    const cfg = Object.assign({ count: 4, eyes: false }, ls.get("dsm_kv_cfg", {}));
    if (!COUNTS.includes(cfg.count)) cfg.count = 4;
    const CYCLE = { count: COUNTS, eyes: [false, true] };
    const inProgram = Boolean(ctx.stepSec);

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, flowT = 0, cycles = 0, side = 0, sideLen = 4, cut = null, lastCount = -1, cutsTotal = 0;
    let n = cfg.count, nNext = cfg.count, lineAt = {}, offered = false, hiddenAt = 0, resumeHint = false;
    let corners = null, lightPos = [0, 0.1, 6], lightA = 0, near = 0, nearT = 0, flowTouch = 0, skimNext = 0;
    let base = null;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;

    scr.classList.add("rite", "rite-kv");
    scr.insertAdjacentHTML("beforeend", `
      <div class="kv-top layer">
        <div class="kv-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer kv-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".kv-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const world = mk("kv-world");
    const word = mk("kv-say kv-word", `<div class="s-a"></div><div class="s-u" aria-hidden="true"></div>`);
    const line = mk("kv-say kv-line", `<div class="s-a"></div><div class="s-u" aria-hidden="true"></div>`);
    const count = mk("kv-count");
    const hint = mk("kv-hint");
    const tempoBtn = document.createElement("button");
    tempoBtn.type = "button";
    tempoBtn.className = "kv-tempo";
    tempoBtn.style.opacity = "0";
    tempoBtn.style.pointerEvents = "none";
    document.body.appendChild(tempoBtn);
    tempoBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const to = Number(tempoBtn.dataset.to || n);
      nNext = to;
      cfg.count = to;
      ls.set("dsm_kv_cfg", cfg);
      SN.haptic("select");
      hideTempo();
      ctx.track("kv_tempo", { to, cycle: cycles });
    });
    function offerTempo(to, key) {
      tempoBtn.dataset.to = String(to);
      tempoBtn.textContent = tx(key, { n: to });
      tempoBtn.style.opacity = "1";
      tempoBtn.style.pointerEvents = "";
    }
    function hideTempo() { tempoBtn.style.opacity = "0"; tempoBtn.style.pointerEvents = "none"; }

    /* ---------------- the stage: a word above the horizon with its image in the water, a line, the count */
    function place() {
      const hy = W.horizonY();
      const wy = clamp(hy - 150, 86, window.innerHeight * 0.4);
      word.style.top = `${wy}px`;
      word.querySelector(".s-u").style.top = `${hy - wy + 2}px`;
      count.style.top = `${wy + 60}px`;
      const ly = Math.max(wy + 92, hy - 54);
      line.style.top = `${ly}px`;
      line.querySelector(".s-u").style.top = `${hy - ly + 2}px`;
      line.classList.toggle("dry", Boolean(word.dataset.t));
    }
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
    function setCount(total, on) {
      if (count.childElementCount !== total) count.innerHTML = Array.from({ length: total }, (_, i) => `<b>${i + 1}</b>`).join("");
      for (let i = 0; i < total; i++) count.children[i].classList.toggle("on", i === on - 1);
    }

    /* ---------------- sound */
    const sound = () => ctx.soundOn() && AC;
    function breathIn(dur) {
      if (!sound()) return;
      if (AC.playBreath) AC.playBreath({ inhale: true, dur, level: 0.36, warmth: 0.55, fill: 0.92 });
      else if (AC.playBreathGlide) AC.playBreathGlide(200, 300, dur, 0.018);
    }
    function breathOut(dur) {
      if (!sound()) return;
      if (AC.playBreath) AC.playBreath({ inhale: false, dur, level: 0.4, warmth: 0.6, even: true, fill: 0.94 });
      else if (AC.playBreathGlide) AC.playBreathGlide(300, 190, dur, 0.018);
    }
    function knock(i, gain = 0.075) {
      const s = STONES[i];
      if (sound() && AC.playStone) AC.playStone({ size: s.size, ring: s.ring, gain });
    }

    /* ---------------- the square: four stones anchored to the water, so they sway with the world */
    function layout() {
      const Wd = window.innerWidth, H = window.innerHeight, hy = W.horizonY();
      const nearY = clamp(H * (H < 720 ? 0.715 : 0.7), hy + 110, H - 160);
      const hw = Math.min(Wd * 0.27, H * 0.24);
      const a = W.screenToWater(Wd / 2 - hw, nearY);
      const f = W.screenToWater(Wd / 2, hy + (nearY - hy) * 0.6);
      if (!a || !f) return;
      const X = Math.abs(a[0]), zn = a[1], zf = Math.max(f[1], zn * 1.4);
      corners = [[-X, zn], [-X, zf], [X, zf], [X, zn]];
      stones.forEach((s, i) => { s.x = corners[i][0]; s.z = corners[i][1]; s.z0 = zn; });
    }
    const sunLight = () => { const s = W._sun; return [s && s.dir[0] > 0.02 ? 0.45 : -0.45, -0.6, 0.66]; };
    const stones = STONES.map((spec, i) => {
      const el = document.createElement("div");
      el.className = "kv-stone";
      world.appendChild(el);
      return { el, spec, i, x: 0, z: 6, z0: 6, shown: 0, showT: -1, lit: 0 };
    });
    function buildStone(s) {
      const sp = s.spec;
      const url = window.DSMStones.renderStone({ seed: sp.seed, w: sp.w, h: sp.h, mineral: sp.mineral, wet: 0.55, flat: 0.75, dpr: Math.min(window.devicePixelRatio || 1, 2), light: sunLight() });
      const rot = ((sp.seed % 7) - 3) * 1.1;
      s.el.innerHTML = `
        <div class="kv-sh" style="left:${-sp.w * 0.62}px;top:${-sp.h * 0.22}px;width:${sp.w * 1.24}px;height:${sp.h * 0.6}px"></div>
        <img class="kv-refl" alt="" src="${url}" style="width:${sp.w}px;height:${sp.h}px;left:${-sp.w / 2}px;top:${sp.h * 0.18}px;transform:scaleY(-1) rotate(${-rot}deg)">
        <img class="kv-a" alt="" src="${url}" style="width:${sp.w}px;height:${sp.h}px;left:${-sp.w / 2}px;bottom:${-sp.h * 0.2}px;transform:rotate(${rot}deg)">
        <div class="kv-wet" style="left:${-sp.w * 0.52}px;top:${-sp.h * 0.08}px;width:${sp.w * 1.04}px;height:${sp.h * 0.34}px"></div>`;
    }
    function showStone(i) {
      const s = stones[i];
      if (!s.el.firstChild) buildStone(s);
      s.showT = 0;
      knock(i, 0.06);
      SN.haptic("light");
      W.ripple(s.x, s.z, 0.7);
    }
    function drawStones(dt) {
      for (const s of stones) {
        if (s.showT >= 0 && s.shown < 1) { s.showT += dt; s.shown = ease(s.showT / 1.1); }
        s.lit = Math.max(0, s.lit - dt * 0.9);
        s.el.classList.toggle("lit", s.lit > 0.35);
        if (s.shown <= 0) continue;
        const p = W.waterToScreen(s.x, 0, s.z);
        if (!p) { s.el.style.opacity = "0"; continue; }
        const k = clamp(s.z0 / s.z, 0.25, 1.4) * clamp(window.innerHeight / 760, 1, 1.4);
        const rise = (1 - s.shown) * 10;
        s.el.style.opacity = s.shown.toFixed(3);
        s.el.style.transform = `translate3d(${p[0].toFixed(1)}px, ${(p[1] + rise).toFixed(1)}px, 0) scale(${k.toFixed(3)})`;
        s.el.style.filter = k < 0.8 ? `blur(${((0.8 - k) * 0.7).toFixed(2)}px) saturate(${(0.75 + k * 0.3).toFixed(2)})` : "";
      }
    }

    /* ---------------- the opening: the technique rises out of the lake (as in Wim Hof and 4-7-8) */
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    function optWord(key) {
      const v = cfg[key];
      const label = key === "count" ? tx("count", { n: v }) : tx(v ? "eyes_closed" : "eyes_open");
      return `<button type="button" class="wv-opt" data-k="${key}"><span>${esc(label)}</span></button>`;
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
        ${long ? v("", `<p>${esc(typo(tx("v1")))}</p>`) : ""}
        ${v("", `<p>${esc(typo(tx("v2")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v3")))}</p>`)}
        ${long ? v("", `<p>${esc(typo(tx("v4")))}</p>`) : ""}
        ${v("wv-safe", `<p>${esc(typo(tx("safe")))}</p>`)}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${esc(tx("countLead"))} ${optWord("count")} · ${esc(tx("eyesLead"))} ${optWord("eyes")}</p>`)}
        ${last ? v("", `<p class="wv-quiet">${esc(tx("last", { when: whenText(last.ts), n: cyclesWord(lang, last.cycles || 0) }))}</p>`) : ""}
        ${v("wv-noise", `<p>${esc(typo(tx("noise")))}</p><div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        ls.set("dsm_kv_cfg", cfg);
        SN.haptic("select");
        const tmp = document.createElement("div");
        tmp.innerHTML = optWord(k);
        b.innerHTML = tmp.firstChild.innerHTML;
        syncUnder(b.closest(".wv"));
        if (b.animate) b.animate([{ opacity: 0.2, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 420 });
        if (k === "count") { n = nNext = cfg.count; knock(1, 0.05); }
      }));
      ui.verses.querySelectorAll(".wv").forEach((box) => {
        const a = document.createElement("div");
        a.className = "wv-a";
        while (box.firstChild) a.appendChild(box.firstChild);
        box.appendChild(a);
        syncUnder(box);
      });
      const sc = ui.verses.querySelector(".wv-scale");
      if (ctx.waterScale && sc) ctx.waterScale(sc, noiseVal, (val) => { noiseVal = val; });
    }
    function syncUnder(box) {
      let u = box.querySelector(".wv-u");
      if (!u) { u = document.createElement("div"); u.className = "wv-u"; u.setAttribute("aria-hidden", "true"); box.appendChild(u); }
      const a = box.querySelector(".wv-a");
      u.innerHTML = "";
      a.childNodes.forEach((nd) => { if (nd.nodeType === 1 && !nd.classList.contains("wv-scale")) u.appendChild(nd.cloneNode(true)); });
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
      const go = ctx.stoneEl({ seed: 1604, w: 150, h: 84, mineral: "slate", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- timing: the square fitted into the time it has */
    function makePlan() {
      const total = ctx.stepSec || 300;
      const enter = total <= 200 ? 16 : 26;
      const exit = total <= 200 ? 20 : 30;
      return { total, enter, exit, flow: Math.max(3 * 4 * 3, total - enter - exit) };
    }

    /* ---------------- flow */
    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      n = nNext = cfg.count;
      if (cfg.eyes) ctx.setEyes(true);
      document.documentElement.dataset.riteTap = "1";
      AMB.duck(0.4);
      const P = W.params;
      const pick = (k, d) => (P[k + "T"] != null ? P[k + "T"] : P[k] != null ? P[k] : d);
      base = { chop: clamp(pick("chop", 0.5), 0.25, 1.4), wind: clamp(pick("wind", 0.3), 0.15, 1), mist: clamp(pick("mist", 0.1), 0, 0.6) };
      layout();
      ctx.track("kv_start", { count: n, eyes: cfg.eyes ? 1 : 0, program: inProgram ? 1 : 0 });
      setTimeout(() => { if (alive) toEnter(); }, 900);
    }
    function setPhase(p) { phase = p; e = 0; }
    function toEnter() {
      setPhase("enter");
      place();
      surface(line, tx("enter1"));
      later(plan.enter * 0.3, () => phase === "enter" && surface(line, tx("enter2")));
      // the stones surface one by one, each with its own voice
      const s0 = plan.enter * 0.55;
      later(s0 - 0.6, () => phase === "enter" && surface(line, tx("enter3")));
      [0, 1, 2, 3].forEach((i) => later(s0 + i * 1.1, () => { if (phase === "enter") { showStone(i); if (i === 0) lightPos = [corners[0][0], 0.1, corners[0][1]]; } }));
    }
    const SIDE_WORD = ["inhale", "holdIn", "exhale", "holdOut"];
    const SIDE_LINE = ["g_in", "g_hold", "g_out", "g_empty"];
    function startCycle() {
      if (nNext !== n) n = nNext;
      cycles++;
      ui.round.textContent = cyclesWord(lang, cycles);
      if (cycles === 1) setHint(resumeHint ? tx("resume") : tx("hint"));
      if (cycles === 2) later(1.5, () => setHint(""));
      startSide(0);
    }
    function startSide(s) {
      side = s;
      sideLen = n;
      cut = null;
      lastCount = -1;
      e = 0;
      surface(word, tx(SIDE_WORD[s]));
      if (cycles === 1) surface(line, tx(SIDE_LINE[s], { n }));
      else if (cycles === 2 && s === 0) surface(line, "");
      if (s === 0) breathIn(n);
      if (s === 2) breathOut(n);
    }
    function arrive(c) {
      // the light touches a stone: a knock, a ring, a tick in the hand, the stone glows for a moment
      const st = stones[c];
      st.lit = 1;
      knock(c);
      SN.haptic("medium");
      W.ripple(st.x, st.z, c === 1 || c === 2 ? 0.55 : 0.9);
    }
    function guidance() {
      // the catalogue's prompts, one at a time, spread over the flow
      const u = flowT / plan.flow;
      const say = (k, at) => { if (!lineAt[k] && u >= at) { lineAt[k] = 1; surface(line, tx(k)); later(n * 2, () => { if (line.dataset.t === tx(k)) surface(line, ""); }); return true; } return false; };
      if (cycles >= 3 && side === 0) say("which", 0);
      if (side === 1 || side === 3) { if (say("back", 0.38)) return; if (say("short", 0.55)) return; }
      if (side === 2) say("palms", 0.8);
    }
    function toRelease() {
      setPhase("release");
      surface(word, "");
      setCount(0, 0);
      ui.round.textContent = "";
      hideTempo();
      setHint("");
      surface(line, tx("free1"));
      // the light lowers itself into the water at the first stone: one wide ring
      later(1.6, () => { const s = stones[0]; W.ripple(s.x, s.z, 1.6); SN.haptic("soft"); });
      later(plan.exit * 0.28, () => { if (phase === "release") { surface(line, tx("free2")); breathIn(4); later(4.4, () => phase === "release" && breathOut(6)); } });
      later(plan.exit * 0.66, () => phase === "release" && surface(line, tx("free3")));
      later(plan.exit * 0.5, () => { if (phase === "release" && document.documentElement.dataset.blackout === "true") ctx.setEyes(false); });
    }
    function toAfter() {
      setPhase("after");
      surface(line, tx("clear"));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), cycles, count: n, cuts: cutsTotal, touch: Math.round(flowTouch), program: inProgram ? 1 : 0 });
      ls.set("dsm_kv_v1", history.slice(-60));
      ctx.track("kv_done", { cycles, count: n, cuts: cutsTotal });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 1605, w: 150, h: 84, mineral: "slate", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- the finger: walks with the light; in a pause, a touch makes that side shorter */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".kv-top, .kv-foot, .stone, button, a, input, .whm-verses");
    let pid = null, stroke = null, fx = 0, fy = 0;
    const onDown = (ev) => {
      if (!alive || pid != null || skip(ev)) return;
      if (!["enter", "flow", "release"].includes(phase)) return;
      pid = ev.pointerId;
      fx = ev.clientX; fy = ev.clientY;
      const wp = W.screenToWater(fx, Math.max(fy, W.horizonY() + 14));
      if (wp) W.ripple(wp[0], wp[1], 0.4);
      if (window.DSMTouch) { try { window.DSMTouch.tap("water"); stroke = window.DSMTouch.stroke("water", { level: 0.6 }); } catch (_) { stroke = null; } }
      if (phase === "flow" && (side === 1 || side === 3) && !cut && e > 0.6 && e < sideLen - 0.8) {
        cut = { e0: e, u0: e / sideLen };
        cutsTotal++;
        SN.haptic("soft");
        ctx.track("kv_cut", { side, cycle: cycles });
      }
    };
    const onMove = (ev) => {
      if (ev.pointerId !== pid) return;
      fx = ev.clientX; fy = ev.clientY;
      if (stroke) stroke.move(fx, fy);
    };
    const onUp = (ev) => {
      if (ev.pointerId !== pid) return;
      pid = null;
      if (stroke) { stroke.end(); stroke = null; }
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    const onResize = () => { if (plan && corners) { layout(); } };
    window.addEventListener("resize", onResize);

    // folded away or screen locked: the square waits; back again, the cycle starts over from the inhale
    const onVis = () => {
      if (document.hidden) { hiddenAt = Date.now(); if (AC && AC.stopBreathGlide) AC.stopBreathGlide(); return; }
      if (!hiddenAt) return;
      const away = (Date.now() - hiddenAt) / 1000;
      hiddenAt = 0;
      if (away > 1.5 && phase === "flow") {
        cycles = Math.max(0, cycles - 1);
        resumeHint = true;
        setHint(tx("resume"));
        later(4, () => setHint(""));
        startCycle();
      }
    };
    document.addEventListener("visibilitychange", onVis);

    const timers = [];
    function later(sec, fn) { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); timers.push(id); return id; }

    /* ---------------- where the light is on side s at u (water coords; y = height above the water) */
    const LOW = 0.1, HIGH = 0.95;
    function lightAt(s, u) {
      const a = corners[s], b = corners[(s + 1) % 4];
      const m = u * 0.8 + ease(u) * 0.2; // even like a count, with the corners softly rounded
      const x = lerp(a[0], b[0], m), z = lerp(a[1], b[1], m);
      const y = s === 0 ? lerp(LOW, HIGH, ease(u)) : s === 1 ? HIGH + 0.05 * Math.sin(Math.PI * u) : s === 2 ? lerp(HIGH, LOW, ease(u)) : LOW;
      return [x, y, z];
    }

    /* ---------------- per-frame nature */
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.1, dt0);
      clock += dt;
      if (waveT && Math.floor(clock * 30) % 2 === 0) waveT.setAttribute("baseFrequency", `${(0.01 + Math.sin(clock * 0.7) * 0.002).toFixed(4)} ${(0.08 + Math.sin(clock * 1.1) * 0.015).toFixed(4)}`);
      word.querySelector(".s-u").style.transform = `scaleY(-1) translateX(${(Math.sin(clock * 1.2) * 2).toFixed(2)}px)`;
      line.querySelector(".s-u").style.transform = `scaleY(-1) translateX(${(Math.sin(clock * 1.2 + 1) * 2).toFixed(2)}px)`;
      if (phase === "setup") { styleVerses(dt); return; }
      if (!plan || !corners) return;
      e += dt;
      if (phase !== "after") ctx.addTime(dt);
      place();
      drawStones(dt);
      const prog = clamp01(flowT / plan.flow);
      // the place clears as the square settles: wind drops, mist lifts, the water calms (the real day stays)
      const chopBase = lerp(base.chop, 0.05, ease(prog));
      let chop = chopBase;
      W.set("wind", lerp(base.wind, 0.04, ease(prog)));
      W.set("mist", lerp(base.mist, 0, ease(Math.min(1, prog * 1.4))));
      W.set("rain", 0); W.set("snow", 0);
      AMB.duck(0.4 + prog * 0.3);
      let target = lightPos, aim = 0;

      if (phase === "enter") {
        aim = stones[0].shown * 0.35;
        target = [corners[0][0], LOW, corners[0][1]];
        if (e >= plan.enter && stones[3].shown >= 1) { setPhase("flow"); surface(line, ""); startCycle(); }
      } else if (phase === "flow") {
        flowT += dt;
        let u;
        if (cut) u = cut.u0 + (1 - cut.u0) * clamp01((e - cut.e0) / 0.9);
        else u = e / sideLen;
        u = clamp01(u);
        const k = cut ? sideLen : Math.min(sideLen, Math.floor(e) + 1);
        if (k !== lastCount) {
          lastCount = k;
          setCount(sideLen, k);
          if (k > 1 && !cut) SN.haptic("light");
        }
        target = lightAt(side, u);
        aim = side === 3 ? 0.62 : 0.85;
        // the holds: everything goes still for a moment (glass on the full one, almost on the empty one)
        if (side === 1) chop = lerp(chopBase, chopBase * 0.12, ease(Math.min(1, e / 1.4)) * (1 - ease((u - 0.86) / 0.14)));
        if (side === 3) chop = lerp(chopBase, chopBase * 0.35, ease(Math.min(1, e / 1.4)) * (1 - ease((u - 0.86) / 0.14)));
        if (side === 1) W.set("wind", 0);
        // skimming the water on the empty side: a small wake behind the light
        if (side === 3 && e >= skimNext) { W.ripple(target[0], target[2], 0.18); skimNext = e + 0.55; }
        if (u >= 1) {
          arrive((side + 1) % 4);
          skimNext = 0;
          if (side < 3) startSide(side + 1);
          else {
            const nextLen = 4 * nNext;
            if (flowT + nextLen > plan.flow + 2 && cycles >= 3) toRelease();
            else startCycle();
          }
          if (phase === "flow" && side === 0) guidance();
          else if (phase === "flow") guidance();
        }
        // after about two minutes the count may grow (5, 6), never inside a program's short step
        if (!offered && !inProgram && flowT > 120 && n < 6 && n >= 4 && side === 0) { offered = true; offerTempo(n + 1, "longer"); }
        if (cutsTotal >= 3 && n > 3 && tempoBtn.style.opacity === "0" && !offered) { offered = true; offerTempo(n - 1, "easier"); }
        // a finger close to the light: it glows warmer (walking together)
        if (pid != null) {
          const sp = W.waterToScreen(target[0], target[1], target[2]);
          const d = sp ? Math.hypot(sp[0] - fx, sp[1] - fy) : 999;
          near = lerp(near, d < 90 ? 1 : 0, dt * 4);
          if (d < 90) flowTouch += dt;
        } else near = lerp(near, 0, dt * 3);
      } else if (phase === "release") {
        const g = ease(e / 2.2);
        target = [corners[0][0], lerp(lightPos[1], -0.05, g), corners[0][1]];
        aim = lerp(0.6, 0, g);
        chop = lerp(chopBase, 0.02, ease(e / plan.exit));
        if (e >= plan.exit) { surface(line, ""); toAfter(); }
      } else if (phase === "after") {
        chop = 0.02;
        aim = 0;
      }
      W.set("chop", chop);
      // light follows its target closely (snap keeps the count exact; the eased path already looks soft)
      lightPos = [lerp(lightPos[0], target[0], Math.min(1, dt * 14)), lerp(lightPos[1], target[1], Math.min(1, dt * 14)), lerp(lightPos[2], target[2], Math.min(1, dt * 14))];
      lightA = lerp(lightA, aim + near * 0.25, Math.min(1, dt * 3));
      const warm = [1, 0.86 - near * 0.04, 0.64 - near * 0.06];
      W.snap("orb", [lightPos[0], lightPos[1], lightPos[2], 0.04 + lightA * 0.025]);
      W.snap("orbCol", [warm[0], warm[1], warm[2], lightA * 1.15]);
      count.style.opacity = phase === "flow" ? "1" : "0";
    };
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.dataset.riteTap = "";
      if (stroke) { try { stroke.end(); } catch (_) {} stroke = null; }
      [world, word, line, count, hint, tempoBtn].forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("tint", [1, 1, 1, 0]);
      W.set("orbCol", [1, 0.86, 0.66, 0]);
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }
    renderSetup();
    // test hook: lets a recording step through the story without waiting on touches
    return { destroy: cleanup, _debug: () => ({ phase, e, side, cycles, flowT, n, plan, corners }) };
  });
})();
