/* Rite: «Ленивые восьмёрки» (catalog: lenivye-vosmyorki) — «Восьмёрка над водой».
 * The original: the thumb at arm's length draws a lying eight at eye level, the eyes stay on the nail, the head is still;
 * right hand, left hand, then the eyes alone. Honestly on a phone: the phone in the outstretched hand IS the thumb.
 *   open   — a few lines from the water, a stop-line, one stone «draw».
 *   hand   — the light (a firefly at dusk and night, a sunlit dew bead on a gossamer thread by day) sits where the phone
 *            points. The world stays where it is (compass/gyroscope turn it), so moving the arm in a lying eight leaves
 *            the eight in the air over the lake: a long-exposure trail of light (by day a silk thread) with its broken
 *            reflection on the water. A faint dotted eight shows the way for the first loops, then lets go.
 *            The light keeps up only with a pursuit-friendly speed (the eye would fall behind too); a jerk startles it.
 *            Each pass through the crossing — a soft tick on the water. A loop counts only if it has height (an arc
 *            from side to side is not an eight). Jerks are noted where they happen: at the crossing or at the loop's
 *            edge — the two places the original asks to notice. The phone held still for a while → the light shows the
 *            way by itself (small eight), and gives the lead back as soon as the hand moves.
 *            Without a gyroscope (laptop, no permission): the light is led by the mouse or a finger.
 *   swap   — stone sound, «switch hands»; the left hand's trail is a different colour.
 *   eyes   — the light sinks into the water; the eights hang faintly and fade; «draw the eight with the eyes alone in the
 *            space in front of you»; a blind touch at each pass through the crossing = a ring under it.
 *            «steps? without a target the eye moves in jumps — that's how it is built».
 *   exit   — close the eyes for a couple of seconds, blink, look far, one breath; both eights come back faint over the
 *            water; the result (eights per hand, which went smoother, where the jerks were); one stone.
 * Exit runs once. Journal on the device: dsm_lv_v1. */
(function () {
  "use strict";
  const ID = "lenivye-vosmyorki";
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
  const ruTimes = (n) => (n % 10 === 1 && n % 100 !== 11 ? "раз" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "раза" : "раз");

  /* ---------- words */
  const TX = {
    ru: {
      title: "Ленивые восьмёрки",
      open: ["Три минуты. Огонёк — это твой большой палец.", "Рука рисует лежачую восьмёрку, глаза идут за огоньком. Голова стоит.", "Медленно. Сила и скорость не нужны."],
      openShort: ["Рука рисует ∞, глаза — за огоньком. Голова стоит."],
      safety: "Головокружение, тошнота, резь в глазах — опусти руку и смотри на неподвижную точку.",
      begin: "Рисовать", done: "Готово",
      hands: ["Правая рука", "Левая рука"],
      arcA: ["вытяни правую руку с телефоном — на уровне глаз", "рисуй телефоном лежачую восьмёрку: вверх-влево, вниз через центр, вверх-вправо", "глаза — за огоньком, двигаются только глаза", "медленно, дыхание свободное", "где взгляд соскакивает — на перекрестье или на краях?"],
      arcB: ["теперь левая рука — вытяни её", "та же восьмёрка, так же медленно", "какая сторона плавнее?", "плечи и челюсть мягкие"],
      dragA: ["веди огонёк пальцем — лежачей восьмёркой", "глаза — за огоньком, голова стоит", "медленно, через центр", "где взгляд соскакивает — на перекрестье или на краях?"],
      dragB: ["теперь левой рукой", "та же восьмёрка, так же медленно", "какая сторона плавнее?"],
      mouseA: ["веди огонёк мышью — лежачей восьмёркой", "глаза — за огоньком, голова стоит", "медленно, через центр", "где взгляд соскакивает — на перекрестье или на краях?"],
      mouseB: ["теперь левой рукой, если получится", "та же восьмёрка, так же медленно", "какая сторона плавнее?"],
      swap: "смени руку",
      show: "смотри — вот так", flat: "петля, а не дуга — вверх и вниз",
      fast: "быстро — огонёк отстаёт, глаза тоже", jerk: "рывок — мягче",
      eyes: "Одними глазами",
      eyesSub: ["опусти руку", "нарисуй восьмёрку одним взглядом — перед собой, 3–4 раза", "проходишь перекрестье — коснись экрана", "насколько плавно без огонька?"],
      steps: "ступеньки? без огонька глаз идёт скачками — так он устроен",
      close: "закрой глаза на пару секунд", blink: "поморгай", far: "посмотри вдаль", breath: "вдох… и мягкий выдох",
      resSub: (r, l) => `восьмёрок: правой ${r} · левой ${l}`,
      resNone: "огонёк вёл взгляд",
      smooth: { r: "правая шла ровнее", l: "левая шла ровнее", e: "обе руки — одинаково ровно" },
      where: { c: "рывки — чаще на перекрестье", e: "рывки — чаще на краях петли", n: "ни одного рывка" },
      eyesN: (n) => `глазами — ${n} ${ruTimes(n)} через центр`,
      last: (r, l) => `в прошлый раз: правой ${r}, левой ${l}`,
    },
    en: {
      title: "Lazy eights",
      open: ["Three minutes. The light is your thumb.", "The hand draws a lying eight, the eyes go with the light. The head stays still.", "Slowly. No strength, no speed."],
      openShort: ["The hand draws ∞, the eyes follow the light. The head stays still."],
      safety: "Dizziness, nausea, stinging eyes — lower the arm and look at a still point.",
      begin: "Draw", done: "Done",
      hands: ["Right hand", "Left hand"],
      arcA: ["stretch out your right arm with the phone — at eye level", "draw a lying eight with the phone: up-left, down through the middle, up-right", "eyes on the light — only the eyes move", "slowly, breathing free", "where does the gaze slip — at the crossing or at the edges?"],
      arcB: ["now the left arm — stretch it out", "the same eight, just as slowly", "which side is smoother?", "shoulders and jaw soft"],
      dragA: ["lead the light with a finger — a lying eight", "eyes on the light, the head still", "slowly, through the middle", "where does the gaze slip — at the crossing or at the edges?"],
      dragB: ["now with the left hand", "the same eight, just as slowly", "which side is smoother?"],
      mouseA: ["lead the light with the mouse — a lying eight", "eyes on the light, the head still", "slowly, through the middle", "where does the gaze slip — at the crossing or at the edges?"],
      mouseB: ["now with the left hand, if you can", "the same eight, just as slowly", "which side is smoother?"],
      swap: "switch hands",
      show: "look — like this", flat: "a loop, not an arc — up and down",
      fast: "too fast — the light falls behind, and so do the eyes", jerk: "a jerk — softer",
      eyes: "Eyes alone",
      eyesSub: ["lower your arm", "draw the eight with your gaze alone — in front of you, 3–4 times", "passing the crossing — touch the screen", "how smooth is it without the light?"],
      steps: "steps? without a target the eye moves in jumps — that's how it is built",
      close: "close your eyes for a couple of seconds", blink: "blink", far: "look into the distance", breath: "breathe in… and softly out",
      resSub: (r, l) => `eights: right ${r} · left ${l}`,
      resNone: "the light led the gaze",
      smooth: { r: "the right hand went smoother", l: "the left hand went smoother", e: "both hands — equally smooth" },
      where: { c: "jerks — mostly at the crossing", e: "jerks — mostly at the loop's edge", n: "not a single jerk" },
      eyesN: (n) => `with the eyes — ${n} ${n === 1 ? "pass" : "passes"} through the middle`,
      last: (r, l) => `last time: right ${r}, left ${l}`,
    },
    uk: {
      title: "Ліниві вісімки",
      open: ["Три хвилини. Вогник — це твій великий палець.", "Рука малює лежачу вісімку, очі йдуть за вогником. Голова стоїть.", "Повільно. Сила й швидкість не потрібні."],
      openShort: ["Рука малює ∞, очі — за вогником. Голова стоїть."],
      safety: "Запаморочення, нудота, різь в очах — опусти руку й дивись на нерухому точку.",
      begin: "Малювати", done: "Готово",
      hands: ["Права рука", "Ліва рука"],
      arcA: ["витягни праву руку з телефоном — на рівні очей", "малюй телефоном лежачу вісімку: вгору-вліво, вниз через центр, вгору-вправо", "очі — за вогником, рухаються лише очі", "повільно, дихання вільне", "де погляд зіскакує — на перехресті чи на краях?"],
      arcB: ["тепер ліва рука — витягни її", "та сама вісімка, так само повільно", "який бік плавніший?", "плечі й щелепа м'які"],
      dragA: ["веди вогник пальцем — лежачою вісімкою", "очі — за вогником, голова стоїть", "повільно, через центр", "де погляд зіскакує — на перехресті чи на краях?"],
      dragB: ["тепер лівою рукою", "та сама вісімка, так само повільно", "який бік плавніший?"],
      mouseA: ["веди вогник мишею — лежачою вісімкою", "очі — за вогником, голова стоїть", "повільно, через центр", "де погляд зіскакує — на перехресті чи на краях?"],
      mouseB: ["тепер лівою рукою, якщо вийде", "та сама вісімка, так само повільно", "який бік плавніший?"],
      swap: "зміни руку",
      show: "дивись — ось так", flat: "петля, а не дуга — вгору й вниз",
      fast: "швидко — вогник відстає, очі теж", jerk: "ривок — м'якше",
      eyes: "Лише очима",
      eyesSub: ["опусти руку", "намалюй вісімку самим поглядом — перед собою, 3–4 рази", "проходиш перехрестя — торкнись екрана", "наскільки плавно без вогника?"],
      steps: "сходинки? без вогника око йде стрибками — так воно влаштоване",
      close: "заплющ очі на пару секунд", blink: "поморгай", far: "подивись удалину", breath: "вдих… і м'який видих",
      resSub: (r, l) => `вісімок: правою ${r} · лівою ${l}`,
      resNone: "вогник вів погляд",
      smooth: { r: "права йшла рівніше", l: "ліва йшла рівніше", e: "обидві руки — однаково рівно" },
      where: { c: "ривки — частіше на перехресті", e: "ривки — частіше на краях петлі", n: "жодного ривка" },
      eyesN: (n) => `очима — ${n} раз(и) через центр`,
      last: (r, l) => `минулого разу: правою ${r}, лівою ${l}`,
    },
    es: {
      title: "Ochos perezosos",
      open: ["Tres minutos. La luz es tu pulgar.", "La mano dibuja un ocho tumbado, los ojos van con la luz. La cabeza quieta.", "Despacio. Sin fuerza, sin prisa."],
      openShort: ["La mano dibuja ∞, los ojos siguen la luz. La cabeza quieta."],
      safety: "Mareo, náusea, escozor en los ojos — baja el brazo y mira un punto quieto.",
      begin: "Dibujar", done: "Listo",
      hands: ["Mano derecha", "Mano izquierda"],
      arcA: ["estira el brazo derecho con el teléfono — a la altura de los ojos", "dibuja con el teléfono un ocho tumbado: arriba-izquierda, abajo por el centro, arriba-derecha", "los ojos en la luz — solo se mueven los ojos", "despacio, respiración libre", "¿dónde se escapa la mirada: en el cruce o en los bordes?"],
      arcB: ["ahora el brazo izquierdo — estíralo", "el mismo ocho, igual de despacio", "¿qué lado va más suave?", "hombros y mandíbula sueltos"],
      dragA: ["lleva la luz con un dedo — un ocho tumbado", "los ojos en la luz, la cabeza quieta", "despacio, por el centro", "¿dónde se escapa la mirada: en el cruce o en los bordes?"],
      dragB: ["ahora con la mano izquierda", "el mismo ocho, igual de despacio", "¿qué lado va más suave?"],
      mouseA: ["lleva la luz con el ratón — un ocho tumbado", "los ojos en la luz, la cabeza quieta", "despacio, por el centro", "¿dónde se escapa la mirada: en el cruce o en los bordes?"],
      mouseB: ["ahora con la mano izquierda, si puedes", "el mismo ocho, igual de despacio", "¿qué lado va más suave?"],
      swap: "cambia de mano",
      show: "mira — así", flat: "un lazo, no un arco — arriba y abajo",
      fast: "muy rápido — la luz se queda atrás, y los ojos también", jerk: "un tirón — más suave",
      eyes: "Solo los ojos",
      eyesSub: ["baja el brazo", "dibuja el ocho solo con la mirada — delante de ti, 3–4 veces", "al pasar por el cruce — toca la pantalla", "¿qué tan suave va sin la luz?"],
      steps: "¿a saltos? sin objetivo el ojo se mueve a saltos — así está hecho",
      close: "cierra los ojos un par de segundos", blink: "parpadea", far: "mira a lo lejos", breath: "inhala… y exhala suave",
      resSub: (r, l) => `ochos: derecha ${r} · izquierda ${l}`,
      resNone: "la luz llevó la mirada",
      smooth: { r: "la derecha fue más suave", l: "la izquierda fue más suave", e: "ambas manos — igual de suaves" },
      where: { c: "tirones — sobre todo en el cruce", e: "tirones — sobre todo en el borde del lazo", n: "ni un solo tirón" },
      eyesN: (n) => `con los ojos — ${n} ${n === 1 ? "paso" : "pasos"} por el centro`,
      last: (r, l) => `la última vez: derecha ${r}, izquierda ${l}`,
    },
    fr: {
      title: "Huit paresseux",
      open: ["Trois minutes. La lumière, c'est ton pouce.", "La main dessine un huit couché, les yeux suivent la lumière. La tête reste immobile.", "Lentement. Ni force ni vitesse."],
      openShort: ["La main dessine ∞, les yeux suivent la lumière. La tête immobile."],
      safety: "Vertige, nausée, yeux qui piquent — baisse le bras et regarde un point immobile.",
      begin: "Dessiner", done: "Fini",
      hands: ["Main droite", "Main gauche"],
      arcA: ["tends le bras droit avec le téléphone — à hauteur des yeux", "dessine avec le téléphone un huit couché : en haut à gauche, en bas par le centre, en haut à droite", "les yeux sur la lumière — seuls les yeux bougent", "lentement, la respiration libre", "où le regard décroche-t-il — au croisement ou aux bords ?"],
      arcB: ["maintenant le bras gauche — tends-le", "le même huit, aussi lentement", "quel côté est plus fluide ?", "épaules et mâchoire détendues"],
      dragA: ["mène la lumière du doigt — un huit couché", "les yeux sur la lumière, la tête immobile", "lentement, par le centre", "où le regard décroche-t-il — au croisement ou aux bords ?"],
      dragB: ["maintenant de la main gauche", "le même huit, aussi lentement", "quel côté est plus fluide ?"],
      mouseA: ["mène la lumière avec la souris — un huit couché", "les yeux sur la lumière, la tête immobile", "lentement, par le centre", "où le regard décroche-t-il — au croisement ou aux bords ?"],
      mouseB: ["maintenant de la main gauche, si tu peux", "le même huit, aussi lentement", "quel côté est plus fluide ?"],
      swap: "change de main",
      show: "regarde — comme ça", flat: "une boucle, pas un arc — en haut et en bas",
      fast: "trop vite — la lumière traîne, les yeux aussi", jerk: "un à-coup — plus doux",
      eyes: "Les yeux seuls",
      eyesSub: ["baisse le bras", "dessine le huit du regard seul — devant toi, 3–4 fois", "au passage du croisement — touche l'écran", "est-ce fluide sans la lumière ?"],
      steps: "par sauts ? sans cible l'œil avance par sauts — il est fait ainsi",
      close: "ferme les yeux quelques secondes", blink: "cligne des yeux", far: "regarde au loin", breath: "inspire… et expire doucement",
      resSub: (r, l) => `huit : droite ${r} · gauche ${l}`,
      resNone: "la lumière a guidé le regard",
      smooth: { r: "la droite était plus fluide", l: "la gauche était plus fluide", e: "les deux mains — aussi fluides" },
      where: { c: "à-coups — surtout au croisement", e: "à-coups — surtout au bord de la boucle", n: "pas un seul à-coup" },
      eyesN: (n) => `avec les yeux — ${n} passage(s) par le centre`,
      last: (r, l) => `la dernière fois : droite ${r}, gauche ${l}`,
    },
    de: {
      title: "Liegende Achten",
      open: ["Drei Minuten. Das Licht ist dein Daumen.", "Die Hand zeichnet eine liegende Acht, die Augen gehen mit dem Licht. Der Kopf bleibt still.", "Langsam. Keine Kraft, kein Tempo."],
      openShort: ["Die Hand zeichnet ∞, die Augen folgen dem Licht. Der Kopf bleibt still."],
      safety: "Schwindel, Übelkeit, brennende Augen — Arm senken und auf einen festen Punkt schauen.",
      begin: "Zeichnen", done: "Fertig",
      hands: ["Rechte Hand", "Linke Hand"],
      arcA: ["streck den rechten Arm mit dem Handy aus — auf Augenhöhe", "zeichne mit dem Handy eine liegende Acht: hoch-links, runter durch die Mitte, hoch-rechts", "die Augen beim Licht — nur die Augen bewegen sich", "langsam, der Atem frei", "wo rutscht der Blick ab — an der Kreuzung oder an den Rändern?"],
      arcB: ["jetzt der linke Arm — streck ihn aus", "dieselbe Acht, genauso langsam", "welche Seite geht weicher?", "Schultern und Kiefer weich"],
      dragA: ["führe das Licht mit dem Finger — eine liegende Acht", "die Augen beim Licht, der Kopf still", "langsam, durch die Mitte", "wo rutscht der Blick ab — an der Kreuzung oder an den Rändern?"],
      dragB: ["jetzt mit der linken Hand", "dieselbe Acht, genauso langsam", "welche Seite geht weicher?"],
      mouseA: ["führe das Licht mit der Maus — eine liegende Acht", "die Augen beim Licht, der Kopf still", "langsam, durch die Mitte", "wo rutscht der Blick ab — an der Kreuzung oder an den Rändern?"],
      mouseB: ["jetzt mit der linken Hand, wenn es geht", "dieselbe Acht, genauso langsam", "welche Seite geht weicher?"],
      swap: "Hand wechseln",
      show: "schau — so", flat: "eine Schleife, kein Bogen — hoch und runter",
      fast: "zu schnell — das Licht bleibt zurück, die Augen auch", jerk: "ein Ruck — weicher",
      eyes: "Nur die Augen",
      eyesSub: ["senk den Arm", "zeichne die Acht nur mit dem Blick — vor dir, 3–4 Mal", "an der Kreuzung — tippe auf den Bildschirm", "wie weich geht es ohne Licht?"],
      steps: "Sprünge? Ohne Ziel springt das Auge — so ist es gebaut",
      close: "schließ die Augen für ein paar Sekunden", blink: "blinzeln", far: "schau in die Ferne", breath: "einatmen… und weich aus",
      resSub: (r, l) => `Achten: rechts ${r} · links ${l}`,
      resNone: "das Licht führte den Blick",
      smooth: { r: "die rechte ging weicher", l: "die linke ging weicher", e: "beide Hände — gleich weich" },
      where: { c: "Rucke — meist an der Kreuzung", e: "Rucke — meist am Rand der Schleife", n: "kein einziger Ruck" },
      eyesN: (n) => `mit den Augen — ${n}-mal durch die Mitte`,
      last: (r, l) => `letztes Mal: rechts ${r}, links ${l}`,
    },
    th: {
      title: "เลขแปดนอน",
      open: ["สามนาที แสงนี้คือนิ้วโป้งของคุณ", "มือวาดเลขแปดนอน ตามองตามแสง ศีรษะนิ่ง", "ช้าๆ ไม่ต้องใช้แรง ไม่ต้องเร็ว"],
      openShort: ["มือวาด ∞ ตามองตามแสง ศีรษะนิ่ง"],
      safety: "เวียนหัว คลื่นไส้ แสบตา ให้ลดแขนลงแล้วมองจุดที่นิ่ง",
      begin: "วาด", done: "เสร็จ",
      hands: ["มือขวา", "มือซ้าย"],
      arcA: ["ยื่นแขนขวาถือโทรศัพท์ ระดับสายตา", "ใช้โทรศัพท์วาดเลขแปดนอน: ขึ้นซ้าย ลงผ่านกลาง ขึ้นขวา", "ตาอยู่กับแสง ขยับแค่ตา", "ช้าๆ หายใจตามสบาย", "สายตาหลุดตรงไหน ตรงจุดตัดหรือที่ขอบ"],
      arcB: ["ตอนนี้แขนซ้าย ยื่นออกไป", "เลขแปดเดิม ช้าเท่าเดิม", "ข้างไหนลื่นกว่า", "ไหล่และกรามผ่อนคลาย"],
      dragA: ["ใช้นิ้วนำแสง เป็นเลขแปดนอน", "ตาอยู่กับแสง ศีรษะนิ่ง", "ช้าๆ ผ่านตรงกลาง", "สายตาหลุดตรงไหน ตรงจุดตัดหรือที่ขอบ"],
      dragB: ["ตอนนี้ใช้มือซ้าย", "เลขแปดเดิม ช้าเท่าเดิม", "ข้างไหนลื่นกว่า"],
      mouseA: ["ใช้เมาส์นำแสง เป็นเลขแปดนอน", "ตาอยู่กับแสง ศีรษะนิ่ง", "ช้าๆ ผ่านตรงกลาง", "สายตาหลุดตรงไหน ตรงจุดตัดหรือที่ขอบ"],
      mouseB: ["ตอนนี้ใช้มือซ้าย ถ้าทำได้", "เลขแปดเดิม ช้าเท่าเดิม", "ข้างไหนลื่นกว่า"],
      swap: "เปลี่ยนมือ",
      show: "ดูนะ แบบนี้", flat: "เป็นห่วง ไม่ใช่โค้ง ขึ้นและลง",
      fast: "เร็วไป แสงตามไม่ทัน ตาก็เช่นกัน", jerk: "กระตุก นุ่มลงหน่อย",
      eyes: "ใช้แค่ตา",
      eyesSub: ["ลดแขนลง", "วาดเลขแปดด้วยสายตาอย่างเดียว ตรงหน้า 3–4 รอบ", "ผ่านจุดตัด แตะหน้าจอ", "ไม่มีแสงแล้วลื่นแค่ไหน"],
      steps: "เป็นจังหวะกระโดด? ไม่มีเป้า ตาจะเคลื่อนเป็นช่วงๆ เป็นธรรมชาติของตา",
      close: "หลับตาสักสองสามวินาที", blink: "กะพริบตา", far: "มองไปไกลๆ", breath: "หายใจเข้า… แล้วหายใจออกเบาๆ",
      resSub: (r, l) => `เลขแปด: ขวา ${r} · ซ้าย ${l}`,
      resNone: "แสงนำสายตา",
      smooth: { r: "มือขวาลื่นกว่า", l: "มือซ้ายลื่นกว่า", e: "สองมือ ลื่นเท่ากัน" },
      where: { c: "กระตุกบ่อยที่จุดตัด", e: "กระตุกบ่อยที่ขอบห่วง", n: "ไม่กระตุกเลย" },
      eyesN: (n) => `ด้วยตา ผ่านกลาง ${n} ครั้ง`,
      last: (r, l) => `ครั้งก่อน: ขวา ${r} ซ้าย ${l}`,
    },
    vi: {
      title: "Số tám lười",
      open: ["Ba phút. Ánh sáng là ngón cái của bạn.", "Tay vẽ số tám nằm, mắt đi theo ánh sáng. Đầu giữ yên.", "Chậm thôi. Không cần sức, không cần nhanh."],
      openShort: ["Tay vẽ ∞, mắt theo ánh sáng. Đầu giữ yên."],
      safety: "Chóng mặt, buồn nôn, cay mắt — hạ tay xuống và nhìn một điểm đứng yên.",
      begin: "Vẽ", done: "Xong",
      hands: ["Tay phải", "Tay trái"],
      arcA: ["duỗi tay phải cầm điện thoại — ngang tầm mắt", "dùng điện thoại vẽ số tám nằm: lên-trái, xuống qua giữa, lên-phải", "mắt theo ánh sáng — chỉ mắt chuyển động", "chậm, thở tự nhiên", "ánh nhìn trượt ở đâu — chỗ giao nhau hay ở rìa?"],
      arcB: ["giờ tay trái — duỗi ra", "cùng số tám, chậm như vậy", "bên nào mượt hơn?", "vai và hàm thả lỏng"],
      dragA: ["dẫn ánh sáng bằng ngón tay — số tám nằm", "mắt theo ánh sáng, đầu giữ yên", "chậm, qua chính giữa", "ánh nhìn trượt ở đâu — chỗ giao nhau hay ở rìa?"],
      dragB: ["giờ bằng tay trái", "cùng số tám, chậm như vậy", "bên nào mượt hơn?"],
      mouseA: ["dẫn ánh sáng bằng chuột — số tám nằm", "mắt theo ánh sáng, đầu giữ yên", "chậm, qua chính giữa", "ánh nhìn trượt ở đâu — chỗ giao nhau hay ở rìa?"],
      mouseB: ["giờ bằng tay trái, nếu được", "cùng số tám, chậm như vậy", "bên nào mượt hơn?"],
      swap: "đổi tay",
      show: "nhìn này — như vậy", flat: "một vòng, không phải cung — lên và xuống",
      fast: "nhanh quá — ánh sáng tụt lại, mắt cũng vậy", jerk: "giật rồi — mềm hơn",
      eyes: "Chỉ bằng mắt",
      eyesSub: ["hạ tay xuống", "vẽ số tám chỉ bằng ánh nhìn — trước mặt, 3–4 lần", "qua chỗ giao nhau — chạm màn hình", "không có ánh sáng thì mượt đến đâu?"],
      steps: "từng bước nhảy? không có mục tiêu, mắt đi từng bước — mắt vốn như vậy",
      close: "nhắm mắt vài giây", blink: "chớp mắt", far: "nhìn ra xa", breath: "hít vào… và thở ra nhẹ",
      resSub: (r, l) => `số tám: phải ${r} · trái ${l}`,
      resNone: "ánh sáng đã dẫn ánh nhìn",
      smooth: { r: "tay phải mượt hơn", l: "tay trái mượt hơn", e: "hai tay — mượt như nhau" },
      where: { c: "giật — thường ở chỗ giao nhau", e: "giật — thường ở rìa vòng", n: "không giật lần nào" },
      eyesN: (n) => `bằng mắt — ${n} lần qua giữa`,
      last: (r, l) => `lần trước: phải ${r}, trái ${l}`,
    },
  };
  const I = window.DSMi18n;
  if (I && I.extend) Object.keys(TX).forEach((l) => I.extend(l, { [`rite.${ID}`]: TX[l].title }));

  const CSS = `
  .lv-cv, .lv-lid { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; }
  .lv-cv { z-index: 2; }
  .lv-lid { z-index: 5; opacity: 0; background: linear-gradient(180deg, rgba(4,6,9,.97) 0%, rgba(4,6,9,.97) 46%, rgba(4,6,9,0) 50%, rgba(4,6,9,.97) 54%, rgba(4,6,9,.97) 100%); }
  .lv-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 3; padding: 0 22px; transition: opacity 1.6s ease; }
  .lv-word { font-family: var(--serif); font-size: clamp(36px, 11vw, 60px); font-weight: 400; letter-spacing: .01em; line-height: 1.05; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .lv-sub { margin-top: 10px; font-size: 16px; line-height: 1.35; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .lv-hint { margin-top: 8px; font-size: 13.5px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .lv-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .lv-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .lv-line.safe { font-family: inherit; font-size: 13px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.62)); }
  .rite-lv .lv-top { position: relative; z-index: 7; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-lv .lv-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .rite-lv .lv-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; gap: 14px; align-items: flex-end; pointer-events: none; }
  .rite-lv .lv-foot > * { pointer-events: auto; }`;

  /* ---------- the lying eight (lemniscate of Bernoulli): x ∈ [−1, 1], y ∈ [−0.354, 0.354].
   * φ = 0 at the right edge; the curve goes up-left through the centre first, as the original describes. */
  const eight = (phi) => {
    const s = Math.sin(phi), c = Math.cos(phi), d = 1 + s * s;
    return [c / d, (s * c) / d];
  };

  /* ---------- what is drawn over the world: the trail (long exposure of the light / a sunlit silk thread) with its
   * broken reflection on the water, the faint dotted guide, the crossing glints and the light itself. */
  function Painter(cv) {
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
    const NB = 7; // alpha buckets: one stroke per bucket keeps a few thousand points cheap
    const COL = {
      night: [[255, 206, 120], [188, 250, 120]], // right hand: amber; left hand: firefly green
      day: [[255, 251, 238], [236, 248, 255]],
    };
    function trail(P, o) {
      // P: [{sx, sy, rx, ry, a, h, br}] already projected; a = 0..1 alpha; br = break before this point
      const day = o.day;
      for (const refl of [true, false]) {
        for (let hand = 0; hand < 2; hand++) {
          const paths = Array.from({ length: NB }, () => new Path2D());
          const used = new Array(NB).fill(false);
          let prev = null;
          for (const p of P) {
            if (p.h !== hand) { prev = null; continue; }
            const x = refl ? p.rx : p.sx, y = refl ? p.ry : p.sy;
            if (x == null || p.br || (refl && !(p.ry > o.hy + 1))) { prev = null; if (x != null && !p.br && !(refl && !(p.ry > o.hy + 1))) prev = [x, y]; continue; }
            if (prev) {
              const b = Math.min(NB - 1, Math.floor(p.a * NB));
              if (p.a > 0.01) {
                const wob = refl ? 1.8 * Math.sin(y * 0.11 + o.time * 2.4) : 0;
                paths[b].moveTo(prev[0] + (refl ? 1.8 * Math.sin(prev[1] * 0.11 + o.time * 2.4) : 0), prev[1]);
                paths[b].lineTo(x + wob, y);
                used[b] = true;
              }
            }
            prev = [x, y];
          }
          const [r, gg, bb] = (day ? COL.day : COL.night)[hand];
          for (let b = 0; b < NB; b++) {
            if (!used[b]) continue;
            const a = ((b + 0.5) / NB) * o.k * (refl ? (day ? 0.22 : 0.38) : 1);
            if (day) {
              g.globalCompositeOperation = "source-over";
              g.strokeStyle = `rgba(28,34,30,${0.2 * a})`;
              g.lineWidth = refl ? 1.6 : 2.6;
              g.stroke(paths[b]);
              g.strokeStyle = `rgba(${r},${gg},${bb},${0.85 * a})`;
              g.lineWidth = refl ? 0.8 : 1.15;
              g.stroke(paths[b]);
            } else {
              g.globalCompositeOperation = "lighter";
              g.strokeStyle = `rgba(${r},${gg},${bb},${0.12 * a})`;
              g.lineWidth = refl ? 4 : 7;
              g.stroke(paths[b]);
              g.strokeStyle = `rgba(${r},${gg},${bb},${0.32 * a})`;
              g.lineWidth = refl ? 1.8 : 2.6;
              g.stroke(paths[b]);
              g.strokeStyle = `rgba(255,252,230,${0.75 * a})`;
              g.lineWidth = refl ? 0.7 : 1.1;
              g.stroke(paths[b]);
            }
          }
        }
      }
      // by day: dew beads on the thread catching the sun now and then
      if (day && o.k > 0.05) {
        g.globalCompositeOperation = "lighter";
        for (let i = 0; i < P.length; i += 23) {
          const p = P[i];
          if (p.sx == null || p.a < 0.08) continue;
          const tw = Math.max(0, Math.sin(o.time * 1.7 + i * 1.37));
          const a = tw * tw * tw * p.a * o.k * 0.8;
          if (a < 0.03) continue;
          const gr = g.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, 5);
          gr.addColorStop(0, `rgba(255,252,236,${a})`);
          gr.addColorStop(1, "rgba(255,252,236,0)");
          g.fillStyle = gr;
          g.fillRect(p.sx - 5, p.sy - 5, 10, 10);
        }
      }
      g.globalCompositeOperation = "source-over";
    }
    function guide(G, o) {
      if (o.k <= 0.01) return;
      g.globalCompositeOperation = o.day ? "source-over" : "lighter";
      for (const p of G) {
        if (!p) continue;
        const a = o.k * (0.55 + 0.45 * Math.sin(o.time * 0.9 + p[2] * 3));
        if (o.day) {
          g.fillStyle = `rgba(30,36,32,${0.12 * a})`;
          g.beginPath(); g.arc(p[0], p[1] + 0.6, 1.9, 0, Math.PI * 2); g.fill();
          g.fillStyle = `rgba(255,253,244,${0.55 * a})`;
          g.beginPath(); g.arc(p[0], p[1], 1.3, 0, Math.PI * 2); g.fill();
        } else {
          g.fillStyle = `rgba(220,240,210,${0.3 * a})`;
          g.beginPath(); g.arc(p[0], p[1], 1.2, 0, Math.PI * 2); g.fill();
        }
      }
      g.globalCompositeOperation = "source-over";
    }
    function glints(F, time) {
      g.globalCompositeOperation = "lighter";
      for (const f of F) {
        const u = clamp01((time - f.t) / 1.6);
        if (u >= 1 || !f.p) continue;
        const a = (1 - u) * (1 - u) * 0.7;
        const R = 6 + 26 * ease(u);
        const gr = g.createRadialGradient(f.p[0], f.p[1], 0, f.p[0], f.p[1], R);
        gr.addColorStop(0, `rgba(255,250,224,${a})`);
        gr.addColorStop(0.35, `rgba(255,240,200,${a * 0.25})`);
        gr.addColorStop(1, "rgba(255,240,200,0)");
        g.fillStyle = gr;
        g.fillRect(f.p[0] - R, f.p[1] - R, R * 2, R * 2);
      }
      g.globalCompositeOperation = "source-over";
    }
    /** the light: p screen, r reflection screen (or null), s scale, k brightness, day, hand, shiver */
    function light(p, r, s, k, day, hand, shiver, hy, time) {
      if (!p || k <= 0.01) return;
      const jx = shiver * Math.sin(time * 47) * 2.2, jy = shiver * Math.cos(time * 39) * 1.6;
      const x = p[0] + jx, y = p[1] + jy;
      g.globalCompositeOperation = "lighter";
      if (!day) {
        const c = hand ? [190, 250, 120] : [255, 210, 130];
        const R = clamp(44 * s, 18, 90);
        let gr = g.createRadialGradient(x, y, 0, x, y, R);
        gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${0.55 * k})`);
        gr.addColorStop(0.1, `rgba(${c[0]},${c[1]},${c[2]},${0.28 * k})`);
        gr.addColorStop(0.35, `rgba(${c[0]},${c[1]},${c[2]},${0.08 * k})`);
        gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
        g.fillStyle = gr;
        g.fillRect(x - R, y - R, R * 2, R * 2);
        gr = g.createRadialGradient(x, y, 0, x, y, clamp(3.4 * s, 1.8, 6));
        gr.addColorStop(0, `rgba(255,255,236,${0.95 * k})`);
        gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
        g.fillStyle = gr;
        g.fillRect(x - 8, y - 8, 16, 16);
        if (r && r[1] > hy) {
          const L = clamp(16 * s, 6, 40);
          for (let j = -2; j <= 2; j++) {
            const yy = r[1] + j * L * 0.32;
            const a = 0.3 * k * (1 - Math.abs(j) * 0.26);
            const ww = clamp(5 * s, 2.5, 12) * (1 - Math.abs(j) * 0.18);
            const g2 = g.createRadialGradient(r[0], yy, 0, r[0], yy, ww * 2.2);
            g2.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a})`);
            g2.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
            g.fillStyle = g2;
            g.fillRect(r[0] - ww * 2.2, yy - ww * 2.2, ww * 4.4, ww * 4.4);
          }
        }
      } else {
        // a dew bead on the thread with the sun in it: a small bright core, a soft bloom, two thin rays slowly turning
        const R = clamp(18 * s, 9, 34);
        let gr = g.createRadialGradient(x, y, 0, x, y, R);
        gr.addColorStop(0, `rgba(255,252,236,${0.75 * k})`);
        gr.addColorStop(0.25, `rgba(255,246,220,${0.22 * k})`);
        gr.addColorStop(1, "rgba(255,246,220,0)");
        g.fillStyle = gr;
        g.fillRect(x - R, y - R, R * 2, R * 2);
        g.globalCompositeOperation = "source-over";
        g.fillStyle = `rgba(40,46,40,${0.25 * k})`;
        g.beginPath(); g.arc(x, y + 0.8, clamp(2.6 * s, 1.8, 4.4), 0, Math.PI * 2); g.fill();
        g.fillStyle = `rgba(255,255,250,${0.95 * k})`;
        g.beginPath(); g.arc(x, y, clamp(2.2 * s, 1.5, 3.8), 0, Math.PI * 2); g.fill();
        g.globalCompositeOperation = "lighter";
        const rot = time * 0.25;
        for (let i = 0; i < 2; i++) {
          const an = rot + i * Math.PI / 2;
          const L = R * 1.3;
          const lg = g.createLinearGradient(x - Math.cos(an) * L, y - Math.sin(an) * L, x + Math.cos(an) * L, y + Math.sin(an) * L);
          lg.addColorStop(0, "rgba(255,250,230,0)");
          lg.addColorStop(0.5, `rgba(255,250,230,${0.45 * k})`);
          lg.addColorStop(1, "rgba(255,250,230,0)");
          g.strokeStyle = lg;
          g.lineWidth = 0.9;
          g.beginPath();
          g.moveTo(x - Math.cos(an) * L, y - Math.sin(an) * L);
          g.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L);
          g.stroke();
        }
        if (r && r[1] > hy) {
          const g2 = g.createRadialGradient(r[0], r[1], 0, r[0], r[1], R * 0.7);
          g2.addColorStop(0, `rgba(255,252,240,${0.16 * k})`);
          g2.addColorStop(1, "rgba(255,252,240,0)");
          g.fillStyle = g2;
          g.fillRect(r[0] - R, r[1] - R, R * 2, R * 2);
        }
      }
      g.globalCompositeOperation = "source-over";
    }
    return { clear: () => g.clearRect(0, 0, w, h), trail, guide, glints, light, destroy() { removeEventListener("resize", fit); g.clearRect(0, 0, w, h); } };
  }

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_lv_v1", []);
    const cfg = Object.assign({ seen: false }, ls.get("dsm_lv_cfg", {}));
    const inProgram = Boolean(ctx.stepSec);
    const coarse = matchMedia && matchMedia("(pointer: coarse)").matches;
    const day = (W.daylight ? W.daylight() : 0.6) > 0.32; // by day a dew bead on a silk thread, at dusk and night a light
    // the original: 20 s posture + 60 s right + 60 s left + 30 s eyes + 10 s exit = 180 s; a program step scales it
    const plan = (() => {
      const total = Math.max(120, ctx.stepSec || 180);
      const exit = clamp(total * 0.12, 16, 26);
      const eyes = clamp(total * 0.17, 22, 50);
      const swap = 4;
      const hand = (total - exit - eyes - swap - (inProgram ? 2 : 0)) / 2;
      return { hand, swap, eyes, exit };
    })();
    const D = 10; // the eight hangs this far over the water (m): far enough for its reflection to be seen
    let alive = true, ended = false, phase = "open", e = 0, pe = 0, line = -1;
    let mode = "drag"; // arc: phone in hand (gyroscope) | drag: finger / mouse
    let hand = 0;
    let k = 0, startle = 0, hintUntil = 0;
    const offs = [];
    const chop0 = W.params.chopT != null ? W.params.chopT : W.params.chop;
    const pitch0 = W.params.pitchT != null ? W.params.pitchT : 0.12;
    // the light's direction in the world (az clockwise like the yaw, el up), and where the eight is centred
    const L = { az: 0, el: 0.05 };
    const gc = { az: 0, el: 0.05 };
    let A = 22 * DEG; // the eight's half-width (angle)
    // the trail: world points
    const pts = [];
    let trailFloor = 0.24, trailK = 1, guideK = 0;
    const flashes = [];
    // the hand: smoothed angular velocity (deg/s) and acceleration, from the raw sensor (or the pointer)
    let caught = false;
    let hv = [0, 0], ha = 0, lastRaw = null, stillSec = 0, demo = false, demoPhi = 0, movedOnce = false, jerkCool = 0;
    const H = [0, 1].map(() => ({ mov: 0, bad: 0, loops: 0, cross: 0, jc: 0, je: 0, fast: 0 }));
    let side = 0, loopLo = 0, loopHi = 0, flatHinted = false;
    let eyesTaps = 0, lastEyesTap = -9;
    // drag
    let ptr = null, ptrLast = -9;

    if (!document.getElementById("lv-css")) {
      const st = document.createElement("style");
      st.id = "lv-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-lv");
    scr.insertAdjacentHTML("beforeend", `
      <div class="lv-top layer">
        <div class="lv-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="lv-center"><div class="lv-word"></div><div class="lv-sub"></div><div class="lv-hint"></div></div>
      <div class="lv-foot"></div>`);
    const $ = (q) => scr.querySelector(q);
    const ui = { word: $(".lv-word"), sub: $(".lv-sub"), hint: $(".lv-hint"), center: $(".lv-center"), foot: $(".lv-foot") };
    $(".rite-x").addEventListener("click", () => end(false));
    const cv = document.createElement("canvas");
    cv.className = "lv-cv";
    const lid = document.createElement("div");
    lid.className = "lv-lid";
    [cv, lid].forEach((el) => document.body.appendChild(el));
    const paint = Painter(cv);
    offs.push(() => { paint.destroy(); [cv, lid].forEach((el) => el.remove()); });

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const placeCenter = () => { ui.center.style.top = `${Math.max(64, Math.min(innerHeight * 0.12, W.horizonY() - 220))}px`; };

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
    function hint(text, sec) { surface(ui.hint, text); hintUntil = e + (sec || 3.2); }
    function rise(text, o = {}) {
      const el = document.createElement("div");
      el.className = `lv-line ${o.cls || ""}`;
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
      const el = ctx.stoneEl({ seed: o.seed || 880 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStones = () => { ui.foot.innerHTML = ""; };

    /* ---------- geometry: directions ↔ world ↔ screen */
    const F = () => W.params.focal || 1.45;
    // where the phone points: the centre of the view (yaw turns the world, the view's pitch tilts it)
    const viewDir = () => ({ az: W._yaw || 0, el: -(W.params.pitch + W.params.devPitch) });
    function dirToWorld(az, el, d = D) {
      const ce = Math.cos(el);
      return [Math.sin(az) * ce * d, Math.max(0.1, W.params.camH + Math.sin(el) * d), Math.cos(az) * ce * d];
    }
    // where the phone really points: the view's yaw, and its tilt without the scene's clamp — raise the arm past what
    // the view shows and the light rises on the screen instead of sticking to its centre
    const phoneDir = () => (SN && SN.hasMotion ? { az: W._yaw || 0, el: SN.pitch - W.params.pitch } : viewDir());
    // a screen point → the direction through it (camera ray, then turned by the yaw)
    function screenDir(sx, sy) {
      const Hh = innerHeight;
      let ux = (sx - innerWidth / 2) / Hh, uy = (Hh / 2 - sy) / Hh;
      const tl = W.params.tilt + W.params.devTilt, ct = Math.cos(tl), st = Math.sin(tl);
      [ux, uy] = [ct * ux - st * uy, st * ux + ct * uy];
      const p = W.params.pitch + W.params.devPitch, cp = Math.cos(p), sp = Math.sin(p);
      const f = F();
      const rx = ux, ry = -sp * f + cp * uy, rz = cp * f + sp * uy;
      return { az: Math.atan2(rx, rz) + (W._yaw || 0), el: Math.atan2(ry, Math.hypot(rx, rz)) };
    }
    const toScreen = (p) => W.worldToScreen(p[0], p[1], p[2]);
    // how far the light lags behind its target (deg)
    const lagDeg = () => {
      const tg = mode === "arc" ? phoneDir() : ptr ? screenDir(ptr[0], ptr[1]) : L;
      return Math.hypot(wrap(tg.az - L.az) * Math.cos(L.el), tg.el - L.el) / DEG;
    };
    const eightDir = (phi, amp) => { const q = eight(phi); return { az: gc.az + q[0] * amp, el: gc.el + q[1] * amp }; };

    /* ---------- the light chases its target no faster than an eye can follow */
    function chase(tgt, dt, vmax) {
      const dAz = wrap(tgt.az - L.az) * Math.cos(L.el), dEl = tgt.el - L.el;
      const dd = Math.hypot(dAz, dEl);
      if (dd < 1e-6) return;
      const m = Math.min(1, (vmax * dt) / dd, 1 - Math.exp(-dt * 14));
      L.az = wrap(L.az + (dAz * m) / Math.max(0.2, Math.cos(L.el)));
      L.el = clamp(L.el + dEl * m, Math.asin((0.15 - W.params.camH) / D), 0.75);
    }

    /* ---------- the hand: speed, jerks, loops, crossings */
    function judgeHand(dt, v, a, fastV, jerkA) {
      jerkCool -= dt;
      const sp = Math.hypot(v[0], v[1]);
      const Hh = H[hand];
      if (sp > 4) {
        Hh.mov += dt;
        if (sp > fastV) { Hh.bad += dt * 0.5; Hh.fast += dt; if (e > hintUntil) hint(T.fast, 2.6); }
        if (a > jerkA && jerkCool <= 0) {
          jerkCool = 1.2; Hh.bad += 1; startle = 1;
          const ra = Math.abs(wrap(L.az - gc.az));
          if (ra < A * 0.3) Hh.jc++; else Hh.je++;
          SN.haptic("select");
          if (e > hintUntil) hint(T.jerk, 2.2);
        }
      }
      stillSec = sp < 3 ? stillSec + dt : 0;
      if (sp > 6) { movedOnce = true; if (demo) demo = false; }
      // the trail starts once the light has caught up with the hand (no line from where it waited)
      if (movedOnce && !caught && lagDeg() < 2.5) caught = true;
    }
    function trackLoops() {
      if (demo) return;
      const ra = wrap(L.az - gc.az);
      const hy = A * 0.12;
      loopLo = Math.min(loopLo, L.el); loopHi = Math.max(loopHi, L.el);
      const s = ra > hy ? 1 : ra < -hy ? -1 : 0;
      if (s === 0 || s === side) return;
      if (side !== 0) {
        // through the crossing: a soft tick on the water under it
        const Hh = H[hand];
        Hh.cross++;
        const tall = loopHi - loopLo > A * 0.354 * 0.45;
        if (tall) Hh.loops++;
        else if (!flatHinted && Hh.cross >= 3 && Hh.loops === 0) { flatHinted = true; hint(T.flat, 3.4); }
        const c = dirToWorld(gc.az, gc.el);
        const cam = W.worldToCam(c[0], c[2]);
        W.ripple(cam[0], cam[1], 0.28);
        if (soundOn() && AC.playStone) AC.playStone({ size: 0.1, ring: 0.85, soft: 0.8, gain: 0.008 });
        SN.haptic("soft");
        if (Hh.loops >= 2 && guideK > 0.2 && phase === "hand") guideTarget = 0.12;
      }
      side = s; loopLo = loopHi = L.el;
    }
    let guideTarget = 0;

    function addPoint() {
      if (demo || !caught) return;
      const p = dirToWorld(L.az, L.el);
      const q = pts[pts.length - 1];
      if (q && q.h === hand && Math.hypot(p[0] - q.x, p[1] - q.y, p[2] - q.z) < 0.02) return;
      pts.push({ x: p[0], y: p[1], z: p[2], t: e, h: hand, br: !q || q.h !== hand || Math.hypot(p[0] - q.x, p[1] - q.y, p[2] - q.z) > 0.9 });
      if (pts.length > 5200) pts.splice(0, pts.length - 5200);
    }

    function handStep(dt) {
      if (mode === "arc") {
        // raw orientation (not the smoothed view) for the hand's own motion
        const raw = SN.heading != null ? [SN.heading, (SN.elev || 0) / DEG] : null;
        if (raw && lastRaw) {
          const v = [(((raw[0] - lastRaw[0] + 540) % 360) - 180) / Math.max(dt, 0.008), (raw[1] - lastRaw[1]) / Math.max(dt, 0.008)];
          const prev = hv;
          const u = clamp01(dt / 0.12);
          hv = [hv[0] + (v[0] - hv[0]) * u, hv[1] + (v[1] - hv[1]) * u];
          const aa = Math.hypot(hv[0] - prev[0], hv[1] - prev[1]) / Math.max(dt, 0.008);
          ha = ha + (aa - ha) * clamp01(dt / 0.1);
        }
        if (raw) lastRaw = raw;
        judgeHand(dt, hv, ha, 42, 300);
        if (!demo) chase(phoneDir(), dt, 34 * DEG);
        // the centre of the eight settles where the hand actually draws
        if (!demo && movedOnce) {
          const u = clamp01(dt / 8);
          gc.az = wrap(gc.az + wrap(L.az - gc.az) * u);
          gc.el = gc.el + (L.el - gc.el) * u;
        }
      } else {
        if (ptr && e - ptrLast < 1.6) {
          const tgt = screenDir(ptr[0], ptr[1]);
          chase(tgt, dt, 30 * DEG);
          // the hand's speed in «degrees» of a laptop screen at arm's length: 1 screen-height ≈ 25°
          const degPx = 25 / innerHeight;
          judgeHand(dt, [pv[0] * degPx, pv[1] * degPx], pa * degPx, 44, 420);
        } else {
          judgeHand(dt, [0, 0], 0, 44, 420);
        }
      }
      // held still for a while: the light shows the way by itself, a small eight around where you are
      const handT = hand === 0 ? pe : pe - plan.hand - plan.swap;
      if (!demo && stillSec > (movedOnce ? 6 : 3.5) && handT > 2) {
        demo = true; caught = false;
        hint(T.show, 3);
        // start the walk at the point of the eight nearest to the light
        let best = 0, bd = 9;
        const amp = mode === "arc" ? 9 * DEG : A;
        for (let i = 0; i < 48; i++) { const q = eightDir((i / 48) * 2 * Math.PI, amp); const d = Math.hypot(wrap(q.az - L.az), q.el - L.el); if (d < bd) { bd = d; best = (i / 48) * 2 * Math.PI; } }
        demoPhi = best;
      }
      if (demo) {
        const amp = mode === "arc" ? 9 * DEG : A;
        demoPhi += dt * 0.62; // ≈ one eight in 10 s
        if (mode === "arc") { const vd = viewDir(); gc.az = wrap(gc.az + wrap(vd.az - gc.az) * clamp01(dt * 2)); gc.el += (vd.el - gc.el) * clamp01(dt * 2); }
        chase(eightDir(demoPhi, amp), dt, 40 * DEG);
      }
      trackLoops();
      addPoint();
    }

    /* ---------- flow */
    let openEls = [];
    function openRite() {
      placeCenter();
      W.params.floraFlies = 0.3;
      W.set("chop", Math.min(chop0, 0.45));
      const lines = !cfg.seen && !inProgram ? T.open : T.openShort;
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
          ls.set("dsm_lv_cfg", cfg);
          try { if (SN && SN.enable) SN.enable(); } catch (_) {}
          openEls.forEach((el, i) => setTimeout(() => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove()), i * 110));
          openEls = [];
          later(0.8, () => startHand(0));
        }, { mineral: "jade" });
      });
      // the light already waits over the water, faint
      const d0 = screenDir(innerWidth / 2, guideY());
      L.az = d0.az; L.el = d0.el; gc.az = d0.az; gc.el = d0.el;
      if (soundOn() && AC.playBreath) later(0.6, () => AC.playBreath({ inhale: false, dur: 4.5, level: 0.28, warmth: 0.6 }));
    }
    // in drag mode the eight is drawn above the water, a little under the words
    const guideY = () => clamp(W.horizonY() + innerHeight * 0.02, innerHeight * 0.36, innerHeight * 0.5);
    function fitDragEight() {
      const c = screenDir(innerWidth / 2, guideY());
      gc.az = c.az; gc.el = c.el;
      const hw = Math.min(innerWidth * 0.4, innerHeight * 0.42);
      const edge = screenDir(innerWidth / 2 + hw, guideY());
      A = Math.abs(wrap(edge.az - c.az));
    }
    function startHand(n) {
      if (phase === "hand" && hand === n) return;
      const first = phase !== "hand";
      phase = "hand"; hand = n; line = -1; side = 0; demo = false; stillSec = 0; movedOnce = false; caught = false; flatHinted = false;
      hv = [0, 0]; ha = 0; lastRaw = null;
      if (first) {
        pe = 0;
        mode = SN && SN.hasYaw && W._yaw != null && coarse ? "arc" : "drag";
        AMB.duck(0.36);
        // an outstretched arm at eye level points the phone at the horizon: tilt the view so the water stays in it
        if (mode === "arc") W.set("pitch", pitch0 + 0.3);
        SN.haptic("light");
      }
      later(first ? 0.9 : 0.1, () => {
        if (mode === "arc") { const v = viewDir(); gc.az = v.az; gc.el = clamp(v.el, 0.02, 0.6); A = 22 * DEG; }
        else fitDragEight();
        guideK = 0; guideTarget = 0.85;
      });
      placeCenter();
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive || phase !== "hand") return;
        line = -1;
        surface(ui.word, T.hands[hand]);
      });
    }
    function swapHand() {
      SN.haptic("medium");
      if (soundOn() && AC.playStone) AC.playStone({ size: 0.4, ring: 0.6, soft: 1, gain: 0.016 });
      startHand(1);
      later(1.3, () => { if (phase === "hand" && pe < plan.hand + plan.swap) surface(ui.sub, T.swap); });
    }
    let sinkFrom = null;
    function startEyes() {
      if (phase === "eyes") return;
      phase = "eyes"; pe = 0; line = -1;
      sinkFrom = { ...L };
      guideTarget = 0;
      W.set("pitch", pitch0);
      SN.haptic("soft");
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive || phase !== "eyes") return;
        placeCenter();
        surface(ui.word, T.eyes);
      });
    }
    function eyesTap() {
      if (phase !== "eyes" || e - lastEyesTap < 0.7) return;
      lastEyesTap = e;
      eyesTaps++;
      const c = dirToWorld(gc.az, gc.el);
      const cam = W.worldToCam(c[0], c[2]);
      W.ripple(cam[0], cam[1], 0.4);
      flashes.push({ t: e, w: c });
      if (soundOn() && AC.playStone) AC.playStone({ size: 0.16, ring: 0.9, soft: 0.8, gain: 0.011 });
      SN.haptic("soft");
    }
    function startExit() {
      if (phase === "exit") return;
      phase = "exit"; pe = 0;
      SN.haptic("soft");
      blowAll([ui.word, ui.sub, ui.hint]).then(() => { if (alive) ui.center.style.opacity = "1"; });
    }
    let ex = -1;
    function exitStep(dt) {
      ex += dt;
      if (ex < 0) ex = 0;
      const E = plan.exit;
      const at = (sec) => ex >= sec && ex - dt < sec;
      if (at(0.6)) { placeCenter(); surface(ui.sub, T.close); }
      if (at(1.8) && lid.animate) {
        lid.animate([{ opacity: 0 }, { opacity: 0.94, offset: 0.12 }, { opacity: 0.94, offset: 0.86 }, { opacity: 0 }], { duration: 3200, easing: "ease-in-out" });
        later(3.1, () => SN.haptic("soft"));
      }
      const tBlink = Math.max(5.6, E * 0.36), tFar = Math.max(8, E * 0.52), tRes = Math.max(tFar + 6, E - 5);
      if (at(tBlink)) {
        surface(ui.sub, T.blink);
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
    function smoothVerdict() {
      const [r, l] = H;
      if (r.mov < 4 || l.mov < 4) return null;
      const br = r.bad / r.mov, bl = l.bad / l.mov;
      if (Math.abs(br - bl) < 0.04 + 0.25 * Math.max(br, bl)) return "e";
      return br < bl ? "r" : "l";
    }
    function whereVerdict() {
      const jc = H[0].jc + H[1].jc, je = H[0].je + H[1].je;
      if (jc + je === 0) return H[0].mov + H[1].mov > 8 ? "n" : null;
      if (jc === je) return null;
      return jc > je ? "c" : "e";
    }
    let finaleShown = false;
    function finale() {
      if (finaleShown) return;
      finaleShown = true;
      const prev = history.length ? history[history.length - 1] : null;
      const r = Math.floor(H[0].loops / 2), l = Math.floor(H[1].loops / 2);
      const sv = smoothVerdict(), wv = whereVerdict();
      history.push({ at: Date.now(), r, l, eyes: eyesTaps, jc: H[0].jc + H[1].jc, je: H[0].je + H[1].je, smooth: sv, mode });
      ls.set("dsm_lv_v1", history.slice(-30));
      if (ctx.track) ctx.track("vosmyorki_done", { r, l, eyes: eyesTaps, mode, smooth: sv || "" });
      // both eights come back, faint, over the water: what the hands drew
      trailFloor = 0.34;
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive) return;
        surface(ui.word, r + l > 0 ? `∞ × ${r + l}` : "∞");
        surface(ui.sub, r + l > 0 ? T.resSub(r, l) : T.resNone);
        const lines = [];
        if (sv) lines.push(T.smooth[sv]);
        if (wv) lines.push(T.where[wv]);
        if (eyesTaps > 0) lines.push(T.eyesN(eyesTaps));
        if (prev && prev.r != null) lines.push(T.last(prev.r, prev.l));
        lines.forEach((s, i) => later(0.8 + i * 3, () => surface(ui.hint, s)));
        later(1.2, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
      });
    }

    /* ---------- touch: in drag mode it leads the light; in the eyes phase a blind touch marks the crossing */
    const skipEl = (ev) => ev.target && ev.target.closest && ev.target.closest(".lv-top, .lv-foot, .stone, button, a, input");
    let pv = [0, 0], pa = 0, lastMove = 0;
    const pdown = (ev) => {
      if (!alive || skipEl(ev)) return;
      if (phase === "eyes") { eyesTap(); return; }
      if (phase === "hand" && mode === "drag") { ptr = [ev.clientX, ev.clientY]; ptrLast = e; pv = [0, 0]; pa = 0; lastMove = performance.now() / 1000; }
    };
    const pmove = (ev) => {
      if (!alive || phase !== "hand" || mode !== "drag") return;
      if (ev.pointerType !== "mouse" && !(ev.buttons & 1) && ev.pressure === 0) return;
      const now = performance.now() / 1000;
      const dtm = Math.max(0.008, now - (lastMove || now - 0.016));
      lastMove = now;
      if (ptr) {
        const vx = (ev.clientX - ptr[0]) / dtm, vy = (ev.clientY - ptr[1]) / dtm;
        const u = clamp01(dtm / 0.1);
        const prev = pv;
        pv = [pv[0] + (vx - pv[0]) * u, pv[1] + (vy - pv[1]) * u];
        const aa = Math.hypot(pv[0] - prev[0], pv[1] - prev[1]) / dtm;
        pa = pa + (aa - pa) * clamp01(dtm / 0.1);
      }
      ptr = [ev.clientX, ev.clientY];
      ptrLast = e;
    };
    const key = (ev) => { if ((ev.code === "Space" || ev.key === " " || ev.key === "Enter") && phase === "eyes") { ev.preventDefault(); eyesTap(); } };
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
    function render() {
      paint.clear();
      const hy = W.horizonY();
      // guide: a faint dotted eight
      if (guideK > 0.01) {
        const G = [];
        for (let i = 0; i < 72; i++) {
          const phi = (i / 72) * 2 * Math.PI;
          const d = eightDir(phi, A);
          const s = toScreen(dirToWorld(d.az, d.el));
          G.push(s ? [s[0], s[1], phi] : null);
        }
        paint.guide(G, { k: guideK, day, time: e });
      }
      // trail
      if (pts.length > 1 && trailK > 0.01) {
        const P = new Array(pts.length);
        for (let i = 0; i < pts.length; i++) {
          const q = pts[i];
          const s = toScreen([q.x, q.y, q.z]);
          const r = W.worldToScreen(q.x, -q.y, q.z);
          const age = e - q.t;
          const a = trailFloor + (1 - trailFloor) * Math.exp(-age / 5);
          P[i] = { sx: s ? s[0] : null, sy: s ? s[1] : null, rx: r ? r[0] : null, ry: r ? r[1] : null, a: clamp01(a), h: q.h, br: q.br };
        }
        paint.trail(P, { k: trailK, day, hy, time: e });
      }
      if (flashes.length) {
        paint.glints(flashes.map((f) => ({ t: f.t, p: toScreen(f.w) })), e);
        while (flashes.length && e - flashes[0].t > 2) flashes.shift();
      }
      // the light
      const p = dirToWorld(L.az, L.el);
      const sp = toScreen(p), rp = W.worldToScreen(p[0], -p[1], p[2]);
      const breathe = 0.88 + 0.12 * Math.sin(e * 1.4);
      const kk = k * breathe * (1 - startle * 0.3);
      paint.light(sp, rp, 1.1, kk, day, hand, startle, hy, e);
      // its light on the water (the world's own emissive point)
      const cam = W.worldToCam(p[0], p[2]);
      W.params.flyCol = day ? [1, 0.97, 0.88] : hand ? [0.72, 1, 0.42] : [1, 0.82, 0.5];
      W.snap("fly", [cam[0], p[1], cam[1], kk * (day ? 0.2 : 0.85)]);
    }
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt; pe += dt;
      ctx.addTime(dt);
      startle = Math.max(0, startle - dt * 1.6);
      guideK += (guideTarget - guideK) * clamp01(dt * 0.8);
      if (phase === "open") {
        k = Math.min(0.55, k + dt * 0.25);
        // waiting: it drifts very slowly along a small eight
        demoPhi += dt * 0.35;
        const d0 = screenDir(innerWidth / 2, guideY());
        gc.az = d0.az; gc.el = d0.el;
        chase(eightDir(demoPhi, 6 * DEG), dt, 20 * DEG);
      } else if (phase === "hand") {
        k = Math.min(1, k + dt * 0.6);
        const handT = hand === 0 ? pe : pe - plan.hand - plan.swap;
        if (hand === 0 && pe > plan.hand) swapHand();
        const inSwap = hand === 1 && handT < 0;
        if (!inSwap) handStep(dt);
        else stillSec = 0;
        if (!inSwap && handT >= 0) {
          const Ls = mode === "arc" ? (hand ? T.arcB : T.arcA) : coarse ? (hand ? T.dragB : T.dragA) : (hand ? T.mouseB : T.mouseA);
          const li = Math.min(Ls.length - 1, Math.floor((handT / plan.hand) * Ls.length));
          const k2 = hand * 10 + li;
          if (k2 !== line) { line = k2; surface(ui.sub, Ls[li]); }
        }
        ui.center.style.opacity = handT > 7 && handT < plan.hand - 1 ? "0.6" : "1";
        if (pe > plan.hand * 2 + plan.swap) startEyes();
      } else if (phase === "eyes") {
        // the light sinks into the water at the crossing; the eights hang faintly and fade
        const u = clamp01(pe / 4);
        const tgt = { az: gc.az, el: lerp(sinkFrom.el, -0.02, ease(u)) };
        L.az = wrap(sinkFrom.az + wrap(gc.az - sinkFrom.az) * ease(u)); L.el = tgt.el;
        if (pe >= 4 && pe - dt < 4) { const c = dirToWorld(gc.az, 0); const cam = W.worldToCam(c[0], c[2]); W.ripple(cam[0], cam[1], 0.55); if (soundOn() && AC.playStone) AC.playStone({ size: 0.22, ring: 0.8, soft: 1, gain: 0.012 }); }
        k = Math.max(0, 1 - Math.max(0, pe - 3) / 1.5);
        trailFloor = lerp(0.24, 0.07, clamp01(pe / plan.eyes));
        const Ls = T.eyesSub;
        const li = Math.min(Ls.length - 1, Math.floor((pe / (plan.eyes * 0.72)) * Ls.length));
        if (li !== line) { line = li; surface(ui.sub, Ls[li]); }
        const tSteps = plan.eyes * 0.74;
        if (pe >= tSteps && pe - dt < tSteps) hint(T.steps, plan.eyes - tSteps);
        if (pe > plan.eyes) startExit();
      } else if (phase === "exit") {
        k = 0;
        if (finaleShown) trailFloor = Math.min(0.34, trailFloor + dt * 0.05);
        exitStep(dt);
      }
      if (ui.hint.dataset.t && e > hintUntil && phase !== "exit" && phase !== "open") surface(ui.hint, "");
      W.set("chop", lerp(Math.min(chop0, 0.45), 0.16, phase === "open" ? 0.3 : 1));
      render();
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".lv-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", chop0);
      W.set("pitch", pitch0);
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
    // a debug hook for checks (no UI)
    window.__lv = {
      phase: () => phase, mode: () => mode, hands: () => H, L: () => ({ ...L }), gc: () => ({ ...gc }), A: () => A, pts: () => pts.length,
      skip: (p) => ({ hand: () => startHand(0), left: () => { pe = plan.hand + plan.swap; startHand(1); }, eyes: startEyes, exit: startExit })[p](),
      tap: eyesTap,
      setMode: (m) => { mode = m; },
    };
    offs.push(() => { delete window.__lv; });
    openRite();
    return { destroy: cleanup };
  });
})();
