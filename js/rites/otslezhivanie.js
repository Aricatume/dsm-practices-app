/* Rite: «Отслеживание» (catalog: otslezhivanie) — «Светлячок над водой» (at night) / «Пушинка над водой» (by day).
 * Smooth pursuit: the eyes follow a slowly moving target without jumps, the head stays still.
 * Facts the story rests on: the eye can move smoothly only behind a moving target — without one it moves in jumps
 * (saccades); pursuit keeps up well with slow, predictable motion and falls behind (catch-up jumps) when the target is
 * fast or jerky. So the light here flies slowly and naturally, slows down when the gaze slips, and falls behind when the
 * hand rushes.
 *   open   — a few lines from the water, a stop-line, one stone «follow».
 *   lead   — a firefly (by day a dandelion seed in the sun) drifts over the water on its own: wandering, hovering,
 *            touching the water now and then (a ring). The eyes follow it, the head stays still. A touch anywhere
 *            (blind) = «my gaze slipped» → it flies slower; a long time without slips → a little livelier.
 *   you    — the original's «finger at arm's length», honestly: the phone itself is the finger. The arm with the phone
 *            stretched out moves slowly in an arc; the lake stays where it is (compass/gyroscope turn the world) and
 *            the light rides with the phone. Too fast — it falls behind (the eye would too); a jerk — it startles.
 *            Right hand, then the left; which direction went smoother is measured from the hand, not guessed.
 *            Without a gyroscope (laptop): the light is led by the mouse or a finger on the screen.
 *   exit   — the light leaves (the firefly rises and goes out, the seed settles on the water); «now lead the gaze along the
 *            horizon on your own — it goes in steps: smooth only behind a target»; two blinks; look far; one breath;
 *            the result; one stone.
 * Exit runs once. Journal on the device: dsm_otsl_v1. */
(function () {
  "use strict";
  const ID = "otslezhivanie";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const DEG = Math.PI / 180;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const ruTimes = (n) => (n % 10 === 1 && n % 100 !== 11 ? "раз" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "раза" : "раз");

  /* ---------- words. {n} — the light (nominative), {i} — «behind it» form, {a} — «lead it» form */
  const TX = {
    ru: {
      title: "Отслеживание",
      who: { fly: ["светлячок", "светлячком", "светлячка"], seed: ["пушинка", "пушинкой", "пушинку"] },
      open: ["Две минуты. Глаза ведут свет — голова стоит.", "Обопри локти. Работают только глаза: плавно, без ступенек.", "Соскочил взгляд — коснись экрана, и {n} замедлится."],
      openShort: ["Глаза — за {i}. Голова стоит."],
      safety: "Резь, боль в глазах, головокружение — остановись и проморгайся.",
      begin: "Следить", done: "Готово",
      lead: "Следи",
      leadSub: ["глаза за {i} — голова неподвижна", "плавно, без ступенек", "не забегай вперёд — будь рядом", "челюсть и лоб мягкие", "соскочил — просто подхвати снова"],
      tapHint: "взгляд соскочил — коснись экрана",
      slower: "медленнее", livelier: "чуть живее",
      you: "Веди сам",
      arcA: ["вытяни правую руку с телефоном", "медленно веди телефон дугой вправо-влево", "глаза за {i}, голова стоит", "один проход — секунд пять"],
      arcB: ["теперь левая рука — вытяни её", "та же дуга, так же медленно", "в какую сторону глазам ровнее?"],
      swap: "смени руку",
      dragA: ["веди {a} пальцем по экрану — медленно", "глаза за {i}, голова стоит", "дугой вправо-влево"],
      dragB: ["теперь другой рукой", "та же дуга, так же медленно", "в какую сторону глазам ровнее?"],
      mouseA: ["веди {a} мышью — медленно", "глаза за {i}, голова стоит", "дугой вправо-влево"],
      mouseB: ["ещё раз — ещё медленнее", "глаза не забегают вперёд", "в какую сторону глазам ровнее?"],
      fast: "быстро — свет отстаёт, глаза тоже", jerk: "рывок — мягче",
      out: "Теперь сам", outSub: "веди взгляд по горизонту — медленно, без цели",
      steps: "ступеньки? так и должно быть: плавно глаз идёт только за целью",
      blink: "проморгайся", far: "посмотри вдаль", breath: "вдох… и мягкий выдох", what: "как сейчас глазам?",
      resSub: "глаза вели свет",
      resSlips: (n) => `соскочил ${n} ${ruTimes(n)} — темп подстроился`, resNone: "ни одного соскока",
      dir: { r: "рука шла ровнее вправо", l: "рука шла ровнее влево", e: "вправо и влево — одинаково ровно" },
      last: (n) => `в прошлый раз соскоков: ${n}`,
    },
    en: {
      title: "Tracking",
      who: { fly: ["the firefly", "the firefly", "the firefly"], seed: ["the seed", "the seed", "the seed"] },
      open: ["Two minutes. The eyes lead the light — the head stays still.", "Rest your elbows. Only the eyes move: smoothly, without steps.", "Gaze slipped? Touch the screen and {n} will slow down."],
      openShort: ["Eyes behind {i}. The head stays still."],
      safety: "Stinging, pain in the eyes, dizziness — stop and blink.",
      begin: "Follow", done: "Done",
      lead: "Follow",
      leadSub: ["eyes behind {i} — the head stays still", "smoothly, without steps", "don't run ahead — stay with it", "jaw and forehead soft", "slipped — just pick it up again"],
      tapHint: "the gaze slipped — touch the screen",
      slower: "slower", livelier: "a little livelier",
      you: "Lead it",
      arcA: ["stretch out your right arm with the phone", "move the phone slowly in an arc, right and left", "eyes behind {i}, the head still", "one sweep — about five seconds"],
      arcB: ["now the left arm — stretch it out", "the same arc, just as slowly", "which way is smoother for the eyes?"],
      swap: "switch hands",
      dragA: ["lead {a} with a finger on the screen — slowly", "eyes behind {i}, the head still", "in an arc, right and left"],
      dragB: ["now with the other hand", "the same arc, just as slowly", "which way is smoother for the eyes?"],
      mouseA: ["lead {a} with the mouse — slowly", "eyes behind {i}, the head still", "in an arc, right and left"],
      mouseB: ["once more — even slower", "the eyes don't run ahead", "which way is smoother for the eyes?"],
      fast: "too fast — the light falls behind, and so do the eyes", jerk: "a jerk — softer",
      out: "Now on your own", outSub: "lead the gaze along the horizon — slowly, with no target",
      steps: "steps? that's how it should be: the eye moves smoothly only behind a target",
      blink: "blink", far: "look into the distance", breath: "breathe in… and softly out", what: "how do the eyes feel now?",
      resSub: "the eyes led the light",
      resSlips: (n) => `slipped ${n} ${n === 1 ? "time" : "times"} — the pace adjusted`, resNone: "not a single slip",
      dir: { r: "the hand went smoother to the right", l: "the hand went smoother to the left", e: "right and left — equally smooth" },
      last: (n) => `last time slips: ${n}`,
    },
    uk: {
      title: "Відстеження",
      who: { fly: ["світлячок", "світлячком", "світлячка"], seed: ["пушинка", "пушинкою", "пушинку"] },
      open: ["Дві хвилини. Очі ведуть світло — голова стоїть.", "Обіпри лікті. Працюють лише очі: плавно, без сходинок.", "Погляд зіскочив — торкнись екрана, і {n} сповільниться."],
      openShort: ["Очі — за {i}. Голова стоїть."],
      safety: "Різь, біль в очах, запаморочення — зупинись і поморгай.",
      begin: "Стежити", done: "Готово",
      lead: "Стеж",
      leadSub: ["очі за {i} — голова нерухома", "плавно, без сходинок", "не забігай уперед — будь поруч", "щелепа й чоло м'які", "зіскочив — просто підхопи знову"],
      tapHint: "погляд зіскочив — торкнись екрана",
      slower: "повільніше", livelier: "трохи жвавіше",
      you: "Веди сам",
      arcA: ["витягни праву руку з телефоном", "повільно веди телефон дугою вправо-вліво", "очі за {i}, голова стоїть", "один прохід — секунд п'ять"],
      arcB: ["тепер ліва рука — витягни її", "та сама дуга, так само повільно", "в який бік очам рівніше?"],
      swap: "зміни руку",
      dragA: ["веди {a} пальцем по екрану — повільно", "очі за {i}, голова стоїть", "дугою вправо-вліво"],
      dragB: ["тепер іншою рукою", "та сама дуга, так само повільно", "в який бік очам рівніше?"],
      mouseA: ["веди {a} мишею — повільно", "очі за {i}, голова стоїть", "дугою вправо-вліво"],
      mouseB: ["ще раз — ще повільніше", "очі не забігають уперед", "в який бік очам рівніше?"],
      fast: "швидко — світло відстає, очі теж", jerk: "ривок — м'якше",
      out: "Тепер сам", outSub: "веди погляд по горизонту — повільно, без цілі",
      steps: "сходинки? так і має бути: плавно око йде лише за ціллю",
      blink: "поморгай", far: "подивись удалину", breath: "вдих… і м'який видих", what: "як зараз очам?",
      resSub: "очі вели світло",
      resSlips: (n) => `зіскочив ${n} раз(и) — темп підлаштувався`, resNone: "жодного зіскоку",
      dir: { r: "рука йшла рівніше вправо", l: "рука йшла рівніше вліво", e: "вправо й вліво — однаково рівно" },
      last: (n) => `минулого разу зіскоків: ${n}`,
    },
    es: {
      title: "Seguimiento",
      who: { fly: ["la luciérnaga", "la luciérnaga", "la luciérnaga"], seed: ["la pelusa", "la pelusa", "la pelusa"] },
      open: ["Dos minutos. Los ojos llevan la luz — la cabeza quieta.", "Apoya los codos. Solo se mueven los ojos: suave, sin saltos.", "¿Se escapó la mirada? Toca la pantalla y {n} irá más despacio."],
      openShort: ["Los ojos tras {i}. La cabeza quieta."],
      safety: "Escozor, dolor en los ojos, mareo — para y parpadea.",
      begin: "Seguir", done: "Listo",
      lead: "Sigue",
      leadSub: ["los ojos tras {i} — la cabeza quieta", "suave, sin saltos", "no te adelantes — quédate cerca", "mandíbula y frente suaves", "se escapó — recógela otra vez"],
      tapHint: "la mirada se escapó — toca la pantalla",
      slower: "más despacio", livelier: "un poco más viva",
      you: "Llévala tú",
      arcA: ["estira el brazo derecho con el teléfono", "mueve el teléfono despacio en un arco, derecha e izquierda", "los ojos tras {i}, la cabeza quieta", "una pasada — unos cinco segundos"],
      arcB: ["ahora el brazo izquierdo — estíralo", "el mismo arco, igual de despacio", "¿hacia qué lado van más suaves los ojos?"],
      swap: "cambia de mano",
      dragA: ["lleva {a} con un dedo en la pantalla — despacio", "los ojos tras {i}, la cabeza quieta", "en un arco, derecha e izquierda"],
      dragB: ["ahora con la otra mano", "el mismo arco, igual de despacio", "¿hacia qué lado van más suaves los ojos?"],
      mouseA: ["lleva {a} con el ratón — despacio", "los ojos tras {i}, la cabeza quieta", "en un arco, derecha e izquierda"],
      mouseB: ["otra vez — aún más despacio", "los ojos no se adelantan", "¿hacia qué lado van más suaves los ojos?"],
      fast: "muy rápido — la luz se queda atrás, y los ojos también", jerk: "un tirón — más suave",
      out: "Ahora tú solo", outSub: "recorre el horizonte con la mirada — despacio, sin objetivo",
      steps: "¿a saltos? así debe ser: el ojo solo se mueve suave tras un objetivo",
      blink: "parpadea", far: "mira a lo lejos", breath: "inhala… y exhala suave", what: "¿cómo están los ojos ahora?",
      resSub: "los ojos llevaron la luz",
      resSlips: (n) => `se escapó ${n} ${n === 1 ? "vez" : "veces"} — el ritmo se ajustó`, resNone: "ni un solo salto",
      dir: { r: "la mano fue más suave hacia la derecha", l: "la mano fue más suave hacia la izquierda", e: "derecha e izquierda — igual de suave" },
      last: (n) => `la última vez, saltos: ${n}`,
    },
    fr: {
      title: "Poursuite du regard",
      who: { fly: ["la luciole", "la luciole", "la luciole"], seed: ["l'aigrette", "l'aigrette", "l'aigrette"] },
      open: ["Deux minutes. Les yeux suivent la lumière — la tête reste immobile.", "Appuie tes coudes. Seuls les yeux bougent : en douceur, sans à-coups.", "Le regard a décroché ? Touche l'écran et {n} ralentira."],
      openShort: ["Les yeux derrière {i}. La tête immobile."],
      safety: "Picotements, douleur aux yeux, vertige — arrête et cligne des yeux.",
      begin: "Suivre", done: "Fini",
      lead: "Suis",
      leadSub: ["les yeux derrière {i} — la tête immobile", "en douceur, sans à-coups", "ne devance pas — reste tout près", "mâchoire et front détendus", "décroché — reprends simplement"],
      tapHint: "le regard a décroché — touche l'écran",
      slower: "plus lentement", livelier: "un peu plus vive",
      you: "Mène-la",
      arcA: ["tends le bras droit avec le téléphone", "déplace le téléphone lentement en arc, à droite et à gauche", "les yeux derrière {i}, la tête immobile", "un passage — environ cinq secondes"],
      arcB: ["maintenant le bras gauche — tends-le", "le même arc, aussi lentement", "de quel côté les yeux vont-ils plus en douceur ?"],
      swap: "change de main",
      dragA: ["mène {a} du doigt sur l'écran — lentement", "les yeux derrière {i}, la tête immobile", "en arc, à droite et à gauche"],
      dragB: ["maintenant avec l'autre main", "le même arc, aussi lentement", "de quel côté les yeux vont-ils plus en douceur ?"],
      mouseA: ["mène {a} avec la souris — lentement", "les yeux derrière {i}, la tête immobile", "en arc, à droite et à gauche"],
      mouseB: ["encore une fois — encore plus lentement", "les yeux ne devancent pas", "de quel côté les yeux vont-ils plus en douceur ?"],
      fast: "trop vite — la lumière traîne, les yeux aussi", jerk: "un à-coup — plus doux",
      out: "Seul maintenant", outSub: "promène le regard le long de l'horizon — lentement, sans cible",
      steps: "par sauts ? c'est normal : l'œil ne glisse en douceur que derrière une cible",
      blink: "cligne des yeux", far: "regarde au loin", breath: "inspire… et expire doucement", what: "comment vont les yeux maintenant ?",
      resSub: "les yeux ont suivi la lumière",
      resSlips: (n) => `décroché ${n} fois — le rythme s'est ajusté`, resNone: "pas un seul décrochage",
      dir: { r: "la main allait plus en douceur vers la droite", l: "la main allait plus en douceur vers la gauche", e: "droite et gauche — aussi doux" },
      last: (n) => `la dernière fois, décrochages : ${n}`,
    },
    de: {
      title: "Blickfolge",
      who: { fly: ["das Glühwürmchen", "dem Glühwürmchen", "das Glühwürmchen"], seed: ["der Flugsamen", "dem Flugsamen", "den Flugsamen"] },
      open: ["Zwei Minuten. Die Augen führen das Licht — der Kopf bleibt still.", "Stütz die Ellbogen auf. Nur die Augen bewegen sich: weich, ohne Sprünge.", "Blick abgerutscht? Tippe auf den Bildschirm, und {n} wird langsamer."],
      openShort: ["Die Augen folgen {i}. Der Kopf bleibt still."],
      safety: "Brennen, Schmerz in den Augen, Schwindel — aufhören und blinzeln.",
      begin: "Folgen", done: "Fertig",
      lead: "Folge",
      leadSub: ["die Augen folgen {i} — der Kopf still", "weich, ohne Sprünge", "nicht vorauseilen — dicht dabei bleiben", "Kiefer und Stirn weich", "abgerutscht — einfach wieder aufnehmen"],
      tapHint: "der Blick ist abgerutscht — tippe auf den Bildschirm",
      slower: "langsamer", livelier: "etwas lebhafter",
      you: "Führe selbst",
      arcA: ["streck den rechten Arm mit dem Handy aus", "führe das Handy langsam im Bogen nach rechts und links", "die Augen folgen {i}, der Kopf still", "ein Durchgang — etwa fünf Sekunden"],
      arcB: ["jetzt der linke Arm — streck ihn aus", "derselbe Bogen, genauso langsam", "in welche Richtung geht es für die Augen weicher?"],
      swap: "Hand wechseln",
      dragA: ["führe {a} mit dem Finger — langsam", "die Augen folgen {i}, der Kopf still", "im Bogen nach rechts und links"],
      dragB: ["jetzt mit der anderen Hand", "derselbe Bogen, genauso langsam", "in welche Richtung geht es für die Augen weicher?"],
      mouseA: ["führe {a} mit der Maus — langsam", "die Augen folgen {i}, der Kopf still", "im Bogen nach rechts und links"],
      mouseB: ["noch einmal — noch langsamer", "die Augen eilen nicht voraus", "in welche Richtung geht es für die Augen weicher?"],
      fast: "zu schnell — das Licht bleibt zurück, die Augen auch", jerk: "ein Ruck — weicher",
      out: "Jetzt allein", outSub: "lass den Blick am Horizont entlang gleiten — langsam, ohne Ziel",
      steps: "Sprünge? So soll es sein: weich gleitet das Auge nur hinter einem Ziel",
      blink: "blinzeln", far: "schau in die Ferne", breath: "einatmen… und weich aus", what: "wie fühlen sich die Augen jetzt an?",
      resSub: "die Augen führten das Licht",
      resSlips: (n) => `${n}-mal abgerutscht — das Tempo hat sich angepasst`, resNone: "kein einziges Abrutschen",
      dir: { r: "die Hand ging nach rechts weicher", l: "die Hand ging nach links weicher", e: "rechts und links — gleich weich" },
      last: (n) => `letztes Mal abgerutscht: ${n}`,
    },
    th: {
      title: "มองตาม",
      who: { fly: ["หิ่งห้อย", "หิ่งห้อย", "หิ่งห้อย"], seed: ["ปุยเมล็ด", "ปุยเมล็ด", "ปุยเมล็ด"] },
      open: ["สองนาที ตานำแสงไป ศีรษะอยู่นิ่ง", "วางข้อศอกไว้ ขยับแค่ตา นุ่มนวล ไม่กระตุก", "สายตาหลุด แตะหน้าจอ แล้ว{n}จะช้าลง"],
      openShort: ["ตามอง{i} ศีรษะนิ่ง"],
      safety: "แสบตา ปวดตา เวียนหัว ให้หยุดแล้วกะพริบตา",
      begin: "มองตาม", done: "เสร็จ",
      lead: "มองตาม",
      leadSub: ["ตาตาม{i} ศีรษะนิ่ง", "นุ่มนวล ไม่กระตุก", "อย่ามองนำหน้า อยู่ใกล้ๆ", "กรามและหน้าผากผ่อนคลาย", "หลุดแล้ว ก็แค่ตามใหม่"],
      tapHint: "สายตาหลุด แตะหน้าจอ",
      slower: "ช้าลง", livelier: "เร็วขึ้นนิด",
      you: "นำเอง",
      arcA: ["ยื่นแขนขวาถือโทรศัพท์ออกไป", "เลื่อนโทรศัพท์ช้าๆ เป็นโค้ง ซ้าย-ขวา", "ตาตาม{i} ศีรษะนิ่ง", "หนึ่งรอบ ราวห้าวินาที"],
      arcB: ["ตอนนี้แขนซ้าย ยื่นออกไป", "โค้งเดิม ช้าเท่าเดิม", "ตาไปทางไหนลื่นกว่า"],
      swap: "เปลี่ยนมือ",
      dragA: ["ใช้นิ้วนำ{a}บนจอ ช้าๆ", "ตาตาม{i} ศีรษะนิ่ง", "เป็นโค้ง ซ้าย-ขวา"],
      dragB: ["ตอนนี้ใช้อีกมือ", "โค้งเดิม ช้าเท่าเดิม", "ตาไปทางไหนลื่นกว่า"],
      mouseA: ["ใช้เมาส์นำ{a} ช้าๆ", "ตาตาม{i} ศีรษะนิ่ง", "เป็นโค้ง ซ้าย-ขวา"],
      mouseB: ["อีกครั้ง ช้ากว่าเดิม", "ตาไม่มองนำหน้า", "ตาไปทางไหนลื่นกว่า"],
      fast: "เร็วไป แสงตามไม่ทัน ตาก็เช่นกัน", jerk: "กระตุก นุ่มลงหน่อย",
      out: "ตอนนี้ด้วยตัวเอง", outSub: "กวาดสายตาไปตามเส้นขอบฟ้า ช้าๆ ไม่มีเป้า",
      steps: "เป็นจังหวะกระโดด? ถูกต้องแล้ว ตาเคลื่อนลื่นได้ก็ต่อเมื่อมีเป้าให้ตาม",
      blink: "กะพริบตา", far: "มองไปไกลๆ", breath: "หายใจเข้า… แล้วหายใจออกเบาๆ", what: "ตารู้สึกอย่างไรตอนนี้",
      resSub: "ตานำแสงไป",
      resSlips: (n) => `หลุด ${n} ครั้ง จังหวะปรับตามแล้ว`, resNone: "ไม่หลุดเลยสักครั้ง",
      dir: { r: "มือไปทางขวาลื่นกว่า", l: "มือไปทางซ้ายลื่นกว่า", e: "ซ้ายและขวา ลื่นเท่ากัน" },
      last: (n) => `ครั้งก่อนหลุด: ${n}`,
    },
    vi: {
      title: "Dõi theo",
      who: { fly: ["con đom đóm", "con đom đóm", "con đom đóm"], seed: ["hạt bồ công anh", "hạt bồ công anh", "hạt bồ công anh"] },
      open: ["Hai phút. Mắt dẫn ánh sáng — đầu giữ yên.", "Tì khuỷu tay. Chỉ mắt chuyển động: mềm, không giật.", "Ánh nhìn trượt mất? Chạm màn hình và {n} sẽ chậm lại."],
      openShort: ["Mắt theo {i}. Đầu giữ yên."],
      safety: "Cay mắt, đau mắt, chóng mặt — dừng lại và chớp mắt.",
      begin: "Dõi theo", done: "Xong",
      lead: "Dõi theo",
      leadSub: ["mắt theo {i} — đầu giữ yên", "mềm mại, không giật", "đừng nhìn vượt trước — ở gần thôi", "hàm và trán thả lỏng", "trượt rồi — chỉ cần bắt lại"],
      tapHint: "ánh nhìn trượt mất — chạm màn hình",
      slower: "chậm hơn", livelier: "nhanh hơn chút",
      you: "Tự dẫn",
      arcA: ["duỗi tay phải cầm điện thoại", "đưa điện thoại thật chậm theo hình vòng cung, phải-trái", "mắt theo {i}, đầu giữ yên", "một lượt — khoảng năm giây"],
      arcB: ["giờ tay trái — duỗi ra", "cùng vòng cung, chậm như vậy", "mắt đi về phía nào mượt hơn?"],
      swap: "đổi tay",
      dragA: ["dẫn {a} bằng ngón tay trên màn hình — chậm", "mắt theo {i}, đầu giữ yên", "theo vòng cung, phải-trái"],
      dragB: ["giờ bằng tay kia", "cùng vòng cung, chậm như vậy", "mắt đi về phía nào mượt hơn?"],
      mouseA: ["dẫn {a} bằng chuột — chậm", "mắt theo {i}, đầu giữ yên", "theo vòng cung, phải-trái"],
      mouseB: ["lần nữa — còn chậm hơn", "mắt không vượt trước", "mắt đi về phía nào mượt hơn?"],
      fast: "nhanh quá — ánh sáng tụt lại, mắt cũng vậy", jerk: "giật rồi — mềm hơn",
      out: "Giờ tự mình", outSub: "đưa ánh nhìn dọc đường chân trời — chậm, không có mục tiêu",
      steps: "từng bước nhảy? đúng vậy: mắt chỉ trượt mượt khi có mục tiêu để theo",
      blink: "chớp mắt", far: "nhìn ra xa", breath: "hít vào… và thở ra nhẹ", what: "mắt bây giờ thế nào?",
      resSub: "mắt đã dẫn ánh sáng",
      resSlips: (n) => `trượt ${n} lần — nhịp đã điều chỉnh`, resNone: "không trượt lần nào",
      dir: { r: "tay đi sang phải mượt hơn", l: "tay đi sang trái mượt hơn", e: "phải và trái — mượt như nhau" },
      last: (n) => `lần trước trượt: ${n}`,
    },
  };
  const I = window.DSMi18n;
  if (I && I.extend) Object.keys(TX).forEach((l) => I.extend(l, { [`rite.${ID}`]: TX[l].title }));

  const CSS = `
  .ot-glow, .ot-lid { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; }
  .ot-glow { z-index: 2; }
  .ot-lid { z-index: 5; opacity: 0; background: linear-gradient(180deg, rgba(4,6,9,.97) 0%, rgba(4,6,9,.97) 46%, rgba(4,6,9,0) 50%, rgba(4,6,9,.97) 54%, rgba(4,6,9,.97) 100%); }
  .ot-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 3; padding: 0 22px; transition: opacity 1.6s ease; }
  .ot-word { font-family: var(--serif); font-size: clamp(40px, 12vw, 64px); font-weight: 400; letter-spacing: .01em; line-height: 1.05; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .ot-sub { margin-top: 10px; font-size: 16px; line-height: 1.35; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .ot-hint { margin-top: 8px; font-size: 13.5px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .ot-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .ot-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .ot-line.safe { font-family: inherit; font-size: 13px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.62)); }
  .rite-otsl .ot-top { position: relative; z-index: 7; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-otsl .ot-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .rite-otsl .ot-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; gap: 14px; align-items: flex-end; pointer-events: none; }
  .rite-otsl .ot-foot > * { pointer-events: auto; }`;

  /* ---------- the light itself, drawn over the world: a firefly's halo and its reflection, or a dandelion seed in the sun.
   * The world's own emissive point (W.fly) gives the core and its light on the water; this adds what the shader cannot:
   * the soft halo a firefly has to a dark-adapted eye, the hairs of the seed, the long broken reflection. */
  function Glow(cv, W) {
    const g = cv.getContext("2d");
    let w = 0, h = 0;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = innerWidth; h = innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    addEventListener("resize", fit);
    // the pappus: ~48 hairs fanned like an umbrella, each with a slight droop, length varies a little
    const hairs = [];
    for (let i = 0; i < 48; i++) {
      const az = (i / 48) * Math.PI * 2 + Math.sin(i * 7.3) * 0.05;
      hairs.push({ az, up: 0.35 + 0.25 * Math.abs(Math.sin(i * 3.1)), len: 0.85 + 0.15 * Math.sin(i * 5.7), droop: 0.12 + 0.06 * Math.sin(i * 2.3) });
    }
    /** p: [sx, sy] screen of the light, r: [sx, sy] screen of its reflection (or null), s: scale (near = bigger),
     * k: brightness 0..1, seed: day mode, spin: seed rotation, tilt: seed lean, shiver: 0..1 (startled) */
    function draw(p, r, s, k, seed, spin, tilt, shiver, hy) {
      g.clearRect(0, 0, w, h);
      if (!p || k <= 0.01) return;
      const [x, y] = p;
      if (!seed) {
        g.globalCompositeOperation = "lighter";
        const R = clamp(44 * s, 16, 96);
        let gr = g.createRadialGradient(x, y, 0, x, y, R);
        gr.addColorStop(0, `rgba(214,255,140,${0.6 * k})`);
        gr.addColorStop(0.1, `rgba(190,250,110,${0.3 * k})`);
        gr.addColorStop(0.35, `rgba(150,220,90,${0.09 * k})`);
        gr.addColorStop(0.7, `rgba(120,200,80,${0.025 * k})`);
        gr.addColorStop(1, "rgba(120,200,80,0)");
        g.fillStyle = gr;
        g.fillRect(x - R, y - R, R * 2, R * 2);
        // the lantern itself: a tiny warm-green point
        gr = g.createRadialGradient(x, y, 0, x, y, clamp(3.2 * s, 1.6, 6));
        gr.addColorStop(0, `rgba(250,255,214,${0.95 * k})`);
        gr.addColorStop(1, "rgba(214,255,150,0)");
        g.fillStyle = gr;
        g.fillRect(x - 8, y - 8, 16, 16);
        if (r && r[1] > hy) {
          // the little light it throws on the water below (an ellipse: the water is seen at a slant)
          const px = r[0], py = (y + r[1]) / 2 + (r[1] - y) * 0.5;
          const pw = clamp(30 * s, 12, 70) / Math.max(0.6, k ? 1 : 1);
          g.save();
          g.translate(px, py);
          g.scale(1, 0.28);
          const pg = g.createRadialGradient(0, 0, 0, 0, 0, pw);
          pg.addColorStop(0, `rgba(170,230,110,${0.05 * k})`);
          pg.addColorStop(1, "rgba(170,230,110,0)");
          g.fillStyle = pg;
          g.fillRect(-pw, -pw, pw * 2, pw * 2);
          g.restore();
          // reflection: stretched vertically by the little waves, broken into a few stripes
          const rx = r[0], ry = r[1];
          const L = clamp(16 * s, 6, 40);
          for (let j = -2; j <= 2; j++) {
            const yy = ry + j * L * 0.32;
            const a = 0.32 * k * (1 - Math.abs(j) * 0.26);
            const ww = clamp(5 * s, 2.5, 12) * (1 - Math.abs(j) * 0.18);
            const gg = g.createRadialGradient(rx, yy, 0, rx, yy, ww * 2.2);
            gg.addColorStop(0, `rgba(200,250,130,${a})`);
            gg.addColorStop(1, "rgba(200,250,130,0)");
            g.fillStyle = gg;
            g.fillRect(rx - ww * 2.2, yy - ww * 2.2, ww * 4.4, ww * 4.4);
          }
        }
        g.globalCompositeOperation = "source-over";
        return;
      }
      // the seed: a pappus of fine white hairs catching the sun, a thin beak, a small brown achene below
      const L = clamp(16 * s, 8, 34);
      const jx = shiver * Math.sin(performance.now() * 0.05) * 1.2;
      g.save();
      g.translate(x + jx, y);
      g.rotate(tilt);
      // soft sunlit bloom behind it so it reads over bright water too
      g.globalCompositeOperation = "lighter";
      let gr = g.createRadialGradient(0, -L * 0.25, 0, 0, -L * 0.25, L * 1.6);
      gr.addColorStop(0, `rgba(255,250,236,${0.22 * k})`);
      gr.addColorStop(1, "rgba(255,250,236,0)");
      g.fillStyle = gr;
      g.fillRect(-L * 1.6, -L * 1.85, L * 3.2, L * 3.2);
      g.globalCompositeOperation = "source-over";
      g.lineCap = "round";
      const cs = Math.cos(spin), sn = Math.sin(spin);
      for (const hr of hairs) {
        const ca = Math.cos(hr.az + spin), sa = Math.sin(hr.az + spin);
        const depth = sa; // −1 back … 1 front
        const hx = ca * hr.len * L, hyy = -hr.up * L - depth * L * 0.18;
        const mx = hx * 0.55, my = hyy * 0.55 - L * 0.05;
        const a = (0.28 + 0.36 * (0.5 + 0.5 * depth)) * k;
        g.strokeStyle = `rgba(255,253,246,${a})`;
        g.lineWidth = 0.55;
        g.beginPath();
        g.moveTo(0, -L * 0.02);
        g.quadraticCurveTo(mx, my, hx, hyy + hr.droop * L);
        g.stroke();
        // each hair is itself feathery: a faint tip
        g.fillStyle = `rgba(255,255,250,${a * 0.6})`;
        g.beginPath();
        g.arc(hx, hyy + hr.droop * L, 0.7, 0, Math.PI * 2);
        g.fill();
      }
      void cs; void sn;
      // beak and achene
      g.strokeStyle = `rgba(236,230,210,${0.7 * k})`;
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, L * 0.85);
      g.stroke();
      g.fillStyle = `rgba(120,92,64,${0.85 * k})`;
      g.beginPath();
      g.ellipse(0, L * 1.02, L * 0.06, L * 0.2, 0, 0, Math.PI * 2);
      g.fill();
      // the sun on the knot
      g.globalCompositeOperation = "lighter";
      gr = g.createRadialGradient(0, 0, 0, 0, 0, L * 0.3);
      gr.addColorStop(0, `rgba(255,248,226,${0.5 * k})`);
      gr.addColorStop(1, "rgba(255,248,226,0)");
      g.fillStyle = gr;
      g.fillRect(-L * 0.3, -L * 0.3, L * 0.6, L * 0.6);
      g.restore();
      if (r && r[1] > hy) {
        const gg = g.createRadialGradient(r[0], r[1], 0, r[0], r[1], L * 0.7);
        gg.addColorStop(0, `rgba(255,252,240,${0.12 * k})`);
        gg.addColorStop(1, "rgba(255,252,240,0)");
        g.fillStyle = gg;
        g.fillRect(r[0] - L, r[1] - L, L * 2, L * 2);
      }
      g.globalCompositeOperation = "source-over";
    }
    return { draw, destroy() { removeEventListener("resize", fit); g.clearRect(0, 0, w, h); } };
  }

  /* ---------- a natural flight: a sum of slow incommensurate waves (no repeating figure), walked at a controlled speed.
   * Returns camera-space points; the walker advances its parameter so the light moves at a given speed on the screen. */
  function Flight(rnd) {
    const wave = (n, f0) => Array.from({ length: n }, (_, i) => ({ f: f0 * (1 + i * 0.83 + rnd() * 0.37), a: 1 / (1 + i * 0.9), p: rnd() * 6.283 }));
    const U = wave(3, 0.09), Y = wave(3, 0.13), Z = wave(2, 0.05), H = wave(2, 0.07);
    const sum = (ws, s) => { let v = 0, n = 0; for (const q of ws) { v += q.a * Math.sin(q.f * s + q.p); n += q.a; } return v / n; };
    return {
      /** u: −1..1 across the visible width, y: height above water (m), z: distance (m), hover: 0..1 (slows the walk) */
      at(s) {
        return {
          u: clamp(sum(U, s) * 1.55, -1, 1),
          y: 0.62 + 0.42 * sum(Y, s),
          z: 4.1 + 1.3 * sum(Z, s),
          hover: 0.5 + 0.5 * sum(H, s),
        };
      },
    };
  }

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_otsl_v1", []);
    const cfg = Object.assign({ seen: false }, ls.get("dsm_otsl_cfg", {}));
    const inProgram = Boolean(ctx.stepSec);
    const coarse = matchMedia && matchMedia("(pointer: coarse)").matches;
    const day = () => (W.daylight ? W.daylight() : 0.6);
    const seed = day() > 0.32; // by day a dandelion seed in the sun, at dusk and night a firefly
    const who = seed ? T.who.seed : T.who.fly;
    const fill = (s) => String(s).replace("{n}", who[0]).replace("{i}", who[1]).replace("{a}", who[2]);
    // the original: 10 s posture + 50 s right arc + 50 s left arc + 10 s exit = 120 s; a program step scales it
    const plan = (() => {
      const total = Math.max(90, ctx.stepSec || 120);
      const exit = clamp(total * 0.16, 18, 30);
      const rest = total - exit - (inProgram ? 2 : 0);
      const lead = rest * 0.44;
      const hand = (rest - lead - 4) / 2;
      return { lead, hand, swap: 4, exit };
    })();
    let alive = true, ended = false, phase = "open", e = 0, pe = 0, line = -1;
    let mode = "lead"; // during «you»: arc (phone in hand) | drag (finger/mouse)
    let hand = 0; // 0 = first hand, 1 = second
    let k = 0, slips = 0, pace = 1, lastSlip = -99, lastLively = 0, followSec = 0;
    let s = 0, dipCool = 0, startle = 0, tapHinted = false, hintUntil = 0;
    const offs = [];
    const chop0 = W.params.chopT != null ? W.params.chopT : W.params.chop;
    const rnd = (() => { let q = 4242 + Math.floor(Date.now() / 3.6e6); return () => ((q = (q * 16807) % 2147483647) / 2147483647); })();
    const flight = Flight(rnd);
    // where the light is, camera space
    const pos = { x: 0, y: 0.7, z: 5 };
    // arc mode: the light's world bearing chases the view
    let theta = null, lastHead = null, omega = 0, acc = 0, jerkCool = 0;
    const dirs = { r: { mov: 0, bad: 0 }, l: { mov: 0, bad: 0 } };
    let jerks = 0, fastSec = 0;
    // drag mode
    let ptr = null, ptrLast = 0, pv = [0, 0], pvPrev = [0, 0];

    if (!document.getElementById("otsl-css")) {
      const st = document.createElement("style");
      st.id = "otsl-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-otsl");
    scr.insertAdjacentHTML("beforeend", `
      <div class="ot-top layer">
        <div class="ot-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="ot-center"><div class="ot-word"></div><div class="ot-sub"></div><div class="ot-hint"></div></div>
      <div class="ot-foot"></div>`);
    const $ = (q) => scr.querySelector(q);
    const ui = { word: $(".ot-word"), sub: $(".ot-sub"), hint: $(".ot-hint"), center: $(".ot-center"), foot: $(".ot-foot") };
    $(".rite-x").addEventListener("click", () => end(false));

    const glowCv = document.createElement("canvas");
    glowCv.className = "ot-glow";
    const lid = document.createElement("div");
    lid.className = "ot-lid";
    [glowCv, lid].forEach((el) => document.body.appendChild(el));
    const glow = Glow(glowCv, W);
    offs.push(() => { glow.destroy(); [glowCv, lid].forEach((el) => el.remove()); });

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const placeCenter = () => { ui.center.style.top = `${Math.max(64, Math.min(innerHeight * 0.14, W.horizonY() - 200))}px`; };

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
    function blowAll(els) {
      return Promise.all(els.filter((el) => el && el.textContent).map((el) => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }) : Promise.resolve()))).then(() => {
        els.forEach((el) => { if (el) { el.textContent = ""; el.dataset.t = ""; el.style.opacity = ""; } });
      });
    }
    function hint(text, sec) {
      surface(ui.hint, text);
      hintUntil = e + (sec || 3.2);
    }
    function rise(text, o = {}) {
      const el = document.createElement("div");
      el.className = `ot-line ${o.cls || ""}`;
      el.textContent = text;
      el.style.top = `${o.y}px`;
      document.body.appendChild(el);
      const wp = W.screenToWater(innerWidth / 2, Math.max(W.horizonY() + 40, innerHeight * 0.55));
      if (wp && o.ripple !== false) W.ripple(wp[0], wp[1], 0.45);
      if (el.animate) el.animate([{ opacity: 0, transform: "translateY(22px)", filter: "blur(6px)" }, { opacity: 1, transform: "translateY(0)", filter: "blur(0)" }], { duration: 1100, easing: "cubic-bezier(.2,.7,.2,1)" });
      offs.push(() => el.remove());
      return el;
    }
    function stone(label, fn, o = {}) {
      const el = ctx.stoneEl({ seed: o.seed || 960 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStones = () => { ui.foot.innerHTML = ""; };

    /* ---------- geometry: the visible half-width in «u» units at a depth, and screen ↔ camera space */
    const F = () => W.params.focal || 1.45;
    const halfU = () => (innerWidth / (2 * innerHeight)) * 0.82;
    function camFromScreen(sx, sy, zf) {
      const Hh = innerHeight;
      let ux = (sx - innerWidth / 2) / Hh, uy = (Hh / 2 - sy) / Hh;
      const tl = W.params.tilt + W.params.devTilt, ct = Math.cos(tl), st = Math.sin(tl);
      [ux, uy] = [ct * ux - st * uy, st * ux + ct * uy];
      const p = W.params.pitch + W.params.devPitch, cp = Math.cos(p), sp = Math.sin(p);
      const f = F(), m = zf / f;
      // rd = fw·F + right·ux + up·uy with fw = (0,−sp,cp), up = (0,cp,sp); the point at forward depth zf is rd·zf/F
      return { x: ux * m, y: W.params.camH + (-sp * f + cp * uy) * m, z: (cp * f + sp * uy) * m };
    }
    const toScreen = (x, y, z) => W.waterToScreen(x, y, z);

    /* ---------- the light in the world */
    function placeLight(intensity) {
      const col = seed ? [1, 0.97, 0.88] : [0.72, 1, 0.42];
      W.params.flyCol = col;
      W.snap("fly", [pos.x, pos.y, pos.z, intensity * (seed ? 0.22 : 0.9)]);
    }
    function drawLight(intensity) {
      const p = toScreen(pos.x, pos.y, pos.z);
      const r = toScreen(pos.x, -pos.y, pos.z);
      const sc = 5.5 / Math.max(1.5, pos.z);
      const spin = e * 0.35, tilt = Math.sin(e * 0.6) * 0.12 + clamp(-pv[0] / 1500, -0.3, 0.3);
      glow.draw(p, r, sc, intensity, seed, spin, tilt, startle, W.horizonY());
    }

    /* ---------- lead: the light flies on its own; speed is on the screen, so it is the same everywhere */
    function leadStep(dt) {
      const base = 0.085 * Math.hypot(innerWidth, innerHeight);
      const q0 = flight.at(s);
      const hov = 0.45 + 0.55 * q0.hover;
      const v = base * pace * hov;
      const eps = 0.02;
      const q1 = flight.at(s + eps);
      const a0 = toScreen(q0.u * halfU() * q0.z / F(), q0.y, q0.z), a1 = toScreen(q1.u * halfU() * q1.z / F(), q1.y, q1.z);
      const dpx = a0 && a1 ? Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) / eps : 60;
      s += Math.min(0.4, (v * dt) / Math.max(4, dpx));
      const q = flight.at(s);
      const tx = q.u * halfU() * q.z / F();
      // a firefly's flight is not a rail: a slow sway on top (tiny, so the eye can stay with it)
      const sway = seed ? 0.03 * Math.sin(e * 1.3) : 0.025 * Math.sin(e * 2.1 + 1);
      pos.x = lerp(pos.x, tx, 1 - Math.exp(-dt * 8));
      pos.y = lerp(pos.y, Math.max(0.14, q.y + sway), 1 - Math.exp(-dt * 8));
      pos.z = lerp(pos.z, q.z, 1 - Math.exp(-dt * 8));
      dipCool -= dt;
      if (pos.y < 0.3 && dipCool <= 0) touchWater(0.32);
    }
    function touchWater(amp) {
      dipCool = 5;
      W.ripple(pos.x, pos.z, amp);
      if (soundOn() && AC.playStone) AC.playStone({ size: 0.12, ring: 0.9, soft: 0.7, gain: 0.011 });
      SN.haptic("soft");
    }

    /* ---------- you: arc with the phone in hand (gyroscope/compass) */
    function arcStep(dt) {
      const yaw = W._yaw || 0;
      if (theta == null) theta = yaw;
      // the light chases the view at most at a pursuit-friendly angular speed; faster and it falls behind
      const wMax = 24 * DEG;
      const d = wrap(yaw - theta);
      theta = wrap(theta + clamp(d, -wMax * dt, wMax * dt));
      const rel = wrap(theta - yaw);
      const dist = 3.9;
      pos.x = Math.sin(rel) * dist;
      pos.z = Math.max(0.8, Math.cos(rel) * dist);
      pos.y = lerp(pos.y, 0.72 + 0.05 * Math.sin(e * 1.7), 1 - Math.exp(-dt * 3));
      // the hand, measured from the raw heading (not the smoothed view)
      const hd = SN.heading;
      if (hd != null) {
        if (lastHead != null) {
          let dh = ((hd - lastHead + 540) % 360) - 180;
          const w = dh / Math.max(dt, 0.008);
          const prev = omega;
          omega = omega + (w - omega) * clamp01(dt / 0.12);
          acc = acc + ((omega - prev) / Math.max(dt, 0.008) - acc) * clamp01(dt / 0.1);
        }
        lastHead = hd;
      }
      judgeHand(dt, omega, acc, 4, 26, 260);
    }
    // smoothness of the hand per direction: time moving, and how often it rushed or jerked
    function judgeHand(dt, w, a, wMin, wFast, aJerk) {
      jerkCool -= dt;
      const aw = Math.abs(w);
      if (aw > wMin) {
        const D = w > 0 ? dirs.r : dirs.l;
        D.mov += dt;
        if (aw > wFast) { D.bad += dt * 0.5; fastSec += dt; if (e > hintUntil) hint(T.fast, 2.6); }
        if (Math.abs(a) > aJerk && jerkCool <= 0) {
          jerkCool = 1.2; jerks++; D.bad += 1; startle = 1;
          SN.haptic("select");
          if (e > hintUntil) hint(T.jerk, 2.2);
        }
      }
      if (phase === "you" && aw > wMin * 0.6) followSec += dt;
    }

    /* ---------- you: drag with a finger or the mouse (no gyroscope) */
    function dragStep(dt) {
      if (ptr && e - ptrLast < 1.6) {
        const tgt = camFromScreen(ptr[0], Math.max(W.horizonY() + 24, ptr[1]), 5);
        // the light follows the finger, but no faster than an eye can (it lags behind a rushing hand)
        const p0 = toScreen(pos.x, pos.y, pos.z), p1 = toScreen(tgt.x, tgt.y, tgt.z);
        if (p0 && p1) {
          const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dd = Math.hypot(dx, dy);
          const vmax = 0.75 * Math.min(innerWidth, innerHeight) + 0.25 * Math.max(innerWidth, innerHeight);
          const m = dd > 0 ? Math.min(1, (vmax * dt) / dd, 1 - Math.exp(-dt * 14)) : 0;
          const ns = [p0[0] + dx * m, p0[1] + dy * m];
          const c = camFromScreen(ns[0], ns[1], 5);
          pos.x = c.x; pos.y = Math.max(0.14, c.y); pos.z = c.z;
        }
        // the hand's speed in «degrees» of a laptop screen at arm's length: 1 screen-height ≈ 25°
        const degPx = 25 / innerHeight;
        judgeHand(dt, pv[0] * degPx, ((pv[0] - pvPrev[0]) / Math.max(dt, 0.008)) * degPx, 3, 30, 420);
        pvPrev = pv.slice();
      } else {
        // no hand on it: it hovers where it was left, breathing a little
        pos.y = lerp(pos.y, Math.max(0.3, pos.y) + 0.02 * Math.sin(e * 1.4), 1 - Math.exp(-dt * 2));
      }
    }

    /* ---------- flow */
    let openEls = [];
    function openRite() {
      placeCenter();
      // the lake's own fireflies step back so the one you follow is clearly yours
      W.params.floraFlies = 0.3;
      W.set("chop", Math.min(chop0, 0.45));
      const lines = (!cfg.seen && !inProgram ? T.open : T.openShort).map(fill);
      const every = 2.4;
      let y = Math.max(74, Math.min(innerHeight * 0.15, W.horizonY() - 150));
      const put = (txt, o) => {
        const el = rise(txt, { ...o, y });
        openEls.push(el);
        y += el.getBoundingClientRect().height + 14;
        return el;
      };
      lines.forEach((l, i) => later(0.3 + i * every, () => put(l, { cls: i === 0 ? "" : "small" })));
      const tN = 0.3 + lines.length * every;
      later(tN, () => put(T.safety, { cls: "safe", ripple: false }));
      later(Math.min(tN + 0.6, inProgram ? 2.4 : 99), () => {
        stone(T.begin, () => {
          clearStones();
          cfg.seen = true;
          ls.set("dsm_otsl_cfg", cfg);
          try { if (SN && SN.enable) SN.enable(); } catch (_) {}
          openEls.forEach((el, i) => setTimeout(() => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove()), i * 110));
          openEls = [];
          later(0.8, startLead);
        }, { mineral: "jade" });
      });
      // the light is already there, far and faint, waiting
      const q = flight.at(0);
      pos.x = q.u * halfU() * q.z / F(); pos.y = q.y; pos.z = q.z;
      if (soundOn() && AC.playBreath) later(0.6, () => AC.playBreath({ inhale: false, dur: 4.5, level: 0.28, warmth: 0.6 }));
    }

    function startLead() {
      phase = "lead"; pe = 0; line = -1;
      clearStones();
      openEls.forEach((el) => el.remove());
      openEls = [];
      AMB.duck(0.36);
      placeCenter();
      surface(ui.word, T.lead);
      SN.haptic("soft");
    }

    function startYou() {
      if (phase === "you") return;
      phase = "you"; pe = 0; line = -1; hand = 0;
      mode = SN && SN.hasYaw && W._yaw != null && coarse ? "arc" : "drag";
      theta = null; lastHead = null; omega = 0; acc = 0;
      SN.haptic("light");
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive || phase !== "you") return;
        placeCenter();
        line = -1;
        surface(ui.word, T.you);
      });
    }
    function swapHand() {
      hand = 1; line = -1;
      SN.haptic("medium");
      if (soundOn() && AC.playStone) AC.playStone({ size: 0.4, ring: 0.6, soft: 1, gain: 0.016 });
      surface(ui.sub, mode === "arc" ? T.swap : (coarse ? T.dragB[0] : T.mouseB[0]));
      theta = null; lastHead = null; omega = 0; acc = 0;
    }

    let leaveFrom = null;
    function startExit() {
      if (phase === "exit") return;
      phase = "exit"; pe = 0;
      leaveFrom = { ...pos };
      SN.haptic("soft");
      blowAll([ui.word, ui.sub, ui.hint]).then(() => { if (alive) ui.center.style.opacity = "1"; });
    }
    let ex = -1;
    function exitStep(dt) {
      ex += dt;
      if (ex < 0) ex = 0;
      const E = plan.exit;
      const at = (sec) => ex >= sec && ex - dt < sec;
      // the light leaves: the firefly rises and goes out, the seed settles on the water and drifts
      const u = clamp01(ex / 5);
      if (seed) {
        pos.y = lerp(leaveFrom.y, 0.02, ease(u));
        if (u >= 1 && dipCool <= 0 && ex < 6) touchWater(0.5);
        k = ex < 5 ? 1 : Math.max(0, 1 - (ex - 5) / 3);
      } else {
        pos.y = leaveFrom.y + ease(u) * 1.4;
        pos.z = leaveFrom.z + ease(u) * 3;
        k = Math.max(0, 1 - u);
      }
      if (at(0.6)) { placeCenter(); surface(ui.word, T.out); later(0.6, () => surface(ui.sub, T.outSub)); }
      const tSteps = E * 0.3, tBlink = E * 0.5, tFar = E * 0.62, tRes = Math.max(tFar + 6, E - 6);
      if (at(tSteps)) surface(ui.hint, T.steps);
      if (at(tBlink)) {
        surface(ui.sub, T.blink);
        surface(ui.hint, "");
        if (lid.animate) {
          const kf = [{ opacity: 0 }, { opacity: 0.92, offset: 0.4 }, { opacity: 0.92, offset: 0.55 }, { opacity: 0 }];
          lid.animate(kf, { duration: 520, easing: "ease-in-out" });
          later(0.85, () => lid.animate(kf, { duration: 560, easing: "ease-in-out" }));
        }
        SN.haptic("soft");
        later(0.85, () => SN.haptic("soft"));
      }
      if (at(tFar)) {
        surface(ui.sub, T.far);
        later(2.2, () => surface(ui.hint, T.breath));
        if (soundOn() && AC.playBreath) { later(2.2, () => AC.playBreath({ inhale: true, dur: 3.5, level: 0.3 })); later(5.9, () => AC.playBreath({ inhale: false, dur: 5.5, level: 0.28 })); }
      }
      if (at(tRes)) finale();
    }

    function dirVerdict() {
      const { r, l } = dirs;
      if (r.mov < 3 || l.mov < 3) return null;
      const br = r.bad / r.mov, bl = l.bad / l.mov;
      if (Math.abs(br - bl) < 0.04 + 0.25 * Math.max(br, bl)) return "e";
      return br < bl ? "r" : "l";
    }
    function finale() {
      const prev = history.length ? history[history.length - 1] : null;
      const dv = dirVerdict();
      history.push({ at: Date.now(), sec: Math.round(followSec), slips, pace: Math.round(pace * 100) / 100, jerks, fast: Math.round(fastSec), dir: dv, mode });
      ls.set("dsm_otsl_v1", history.slice(-30));
      if (ctx.track) ctx.track("otslezhivanie_done", { slips, jerks, mode, dir: dv || "" });
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive) return;
        surface(ui.word, mmss(followSec));
        surface(ui.sub, T.resSub);
        later(0.8, () => surface(ui.hint, slips > 0 ? T.resSlips(slips) : T.resNone));
        if (dv) later(3.4, () => surface(ui.hint, T.dir[dv]));
        if (prev && prev.slips != null) later(dv ? 6.6 : 3.4, () => surface(ui.hint, T.last(prev.slips)));
        later(1.2, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
      });
    }

    /* ---------- «my gaze slipped» — a touch anywhere (blind) while the light leads: it slows down */
    const skipEl = (ev) => ev.target && ev.target.closest && ev.target.closest(".ot-top, .ot-foot, .stone, button, a, input");
    function slipped() {
      if (phase !== "lead") return;
      if (e - lastSlip < 0.9) return;
      lastSlip = e;
      slips++;
      pace = Math.max(0.45, pace * 0.84);
      startle = 0.6;
      W.ripple(pos.x, Math.max(1.5, pos.z), 0.3);
      if (soundOn() && AC.playStone) AC.playStone({ size: 0.35, ring: 0.7, soft: 1, gain: 0.015 });
      SN.haptic("soft");
      hint(T.slower, 2.4);
    }
    const pdown = (ev) => {
      if (!alive || skipEl(ev)) return;
      if (phase === "you" && mode === "drag") { ptr = [ev.clientX, ev.clientY]; ptrLast = e; pv = [0, 0]; pvPrev = [0, 0]; return; }
      slipped();
    };
    let lastMove = 0;
    const pmove = (ev) => {
      if (!alive || phase !== "you" || mode !== "drag") return;
      // with a mouse the light follows the pointer without a press; with a finger, while it touches
      if (ev.pointerType !== "mouse" && !(ev.buttons & 1) && ev.pressure === 0) return;
      const now = performance.now() / 1000;
      const dtm = Math.max(0.008, now - (lastMove || now - 0.016));
      lastMove = now;
      if (ptr) {
        const vx = (ev.clientX - ptr[0]) / dtm, vy = (ev.clientY - ptr[1]) / dtm;
        const a = clamp01(dtm / 0.1);
        pv = [pv[0] + (vx - pv[0]) * a, pv[1] + (vy - pv[1]) * a];
      }
      ptr = [ev.clientX, ev.clientY];
      ptrLast = e;
    };
    const key = (ev) => { if ((ev.code === "Space" || ev.key === " " || ev.key === "Enter") && phase === "lead") { ev.preventDefault(); slipped(); } };
    window.addEventListener("pointerdown", pdown, true);
    window.addEventListener("pointermove", pmove, true);
    window.addEventListener("keydown", key);
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => {
      window.removeEventListener("pointerdown", pdown, true);
      window.removeEventListener("pointermove", pmove, true);
      window.removeEventListener("keydown", key);
      document.documentElement.dataset.riteTap = "";
    });

    /* ---------- frame */
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt; pe += dt;
      ctx.addTime(dt);
      startle = Math.max(0, startle - dt * 1.6);
      // the light breathes very slowly (never blinks: nothing here flickers)
      const breathe = 0.86 + 0.14 * Math.sin(e * 1.4);
      if (phase === "open") {
        k = Math.min(0.55, k + dt * 0.25);
        leadStep(dt * 0.35);
      } else if (phase === "lead") {
        k = Math.min(1, k + dt * 0.6);
        leadStep(dt);
        followSec += dt;
        if (e - lastSlip > 14 && e - lastLively > 14 && pace < 1.25 && pe > 16) {
          lastLively = e;
          pace = Math.min(1.25, pace * 1.06);
          if (pace > 1.02) hint(T.livelier, 2);
        }
        const L = T.leadSub;
        const li = Math.min(L.length - 1, Math.floor((pe / plan.lead) * L.length));
        if (li !== line) { line = li; surface(ui.sub, fill(L[li])); }
        if (!tapHinted && pe > 8) { tapHinted = true; hint(T.tapHint, 6); }
        ui.center.style.opacity = pe > 6 ? "0.55" : "1";
        if (pe > plan.lead) startYou();
      } else if (phase === "you") {
        k = 1;
        const inSwap = hand === 0 && pe > plan.hand && pe <= plan.hand + plan.swap;
        if (hand === 0 && pe > plan.hand) swapHand();
        if (mode === "arc") arcStep(inSwap ? 0 : dt);
        else dragStep(dt);
        const handT = hand === 0 ? pe : pe - plan.hand - plan.swap;
        if (!inSwap && handT >= 0) {
          const L = mode === "arc" ? (hand ? T.arcB : T.arcA) : coarse ? (hand ? T.dragB : T.dragA) : (hand ? T.mouseB : T.mouseA);
          const li = Math.min(L.length - 1, Math.floor((handT / plan.hand) * L.length));
          const key2 = hand * 10 + li;
          if (key2 !== line) { line = key2; surface(ui.sub, fill(L[li])); }
        }
        ui.center.style.opacity = handT > 6 && handT < plan.hand ? "0.6" : "1";
        if (pe > plan.hand * 2 + plan.swap) startExit();
      } else if (phase === "exit") {
        exitStep(dt);
      }
      if (ui.hint.dataset.t && e > hintUntil && phase !== "exit" && phase !== "open" && ui.hint.dataset.t !== T.tapHint) surface(ui.hint, "");
      if (ui.hint.dataset.t === T.tapHint && e > hintUntil) surface(ui.hint, "");
      // the water calms while the eyes work: small waves keep the reflection readable
      W.set("chop", lerp(Math.min(chop0, 0.45), 0.18, phase === "open" ? 0.3 : 1));
      const kk = k * breathe * (1 - startle * 0.35);
      placeLight(kk);
      drawLight(kk);
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".ot-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", chop0);
      W.params.floraFlies = 1;
      W.set("fly", [0, 1.1, 6, 0]);
      W.params.flyCol = [0.75, 0.95, 1.0];
      AMB.duck(0.3);
      ctx.restoreWeather();
    }
    function end(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed));
    }

    // a debug hook for checks (no UI): jump the story, fake a slip or the hand
    window.__otsl = {
      phase: () => phase, mode: () => mode, pace: () => pace, slips: () => slips, pos: () => ({ ...pos }), dirs: () => dirs,
      skip: (p) => ({ lead: startLead, you: startYou, exit: startExit })[p](),
      slip: slipped,
      setMode: (m) => { mode = m; theta = null; },
    };
    offs.push(() => { delete window.__otsl; });

    openRite();
    return { destroy: cleanup };
  });
})();
