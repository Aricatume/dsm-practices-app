/* Rite: «Перекрёстные шаги» (catalog: perekryostnye-shagi) — «Брод к костру».
 * Cross-crawl: a slow march on the spot, right elbow to the left knee, left elbow to the right knee; then, behind
 * the back, the heel to the opposite palm. The hands are busy, so the phone cannot be held: it goes into a trouser
 * pocket and feels the leg it rides on. A thigh is a lever: when that knee comes up, the pocket turns from upright
 * towards horizontal and gravity inside the phone swings by 40–80°. That swing is one step of the pocket leg; the
 * landing jolt between two swings is the other leg. So the phone counts the pairs, hears the rhythm and knows how
 * high the pocket knee rose — honestly, without guessing what it cannot know (it cannot see the other knee's height).
 *
 * The place: a ford of wet stepping stones runs from your feet across the shallow water to a small fire on the far
 * shore. Every step lights the next stone — your steps carry a warm light away over the water, left, right, left —
 * and you hear a foot set down on a wet stone, panned to its side. When the light reaches the fire, it flares and a
 * new crossing starts at your feet. Behind the back (phase 2) the light walks back to you, stone by stone.
 * An even, slow tempo calms the water; racing makes it choppy and one line asks to slow down.
 * Phases are told by stone knocks, because nobody looks at a phone in a pocket: two knocks = heel to palm behind,
 * three = stop. No pocket (dress, leggings) or no sensor (desktop): put the phone down and the water leads the pace
 * by itself — the same light walks the ford in a slow rhythm and you step with its sound.
 * No windows: lines rise out of the water and are carried off by the wind; one stone to start, one to finish. */
(function () {
  "use strict";
  const ID = "perekryostnye-shagi";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const GUIDE = 1.15; // s per step when the water leads: a slow march (~52 steps a minute), precision over speed
  const N = 22; // stones in one crossing

  /* ---------- words (ru/en first-class; the rest short and hand-written; unknown → en) */
  function plRu(n, a, b, c) { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; }
  const TX = {
    ru: {
      open: ["Встань там, где можно шагать и махать руками.", "Телефон — в карман брюк. Он почувствует, как поднимается колено.", "Нет кармана — положи телефон рядом: шаг поведёт вода.", "Правый локоть — к левому колену, левый — к правому. Медленно.", "Два удара камня — пятка к ладони сзади. Три — остановись."],
      openShort: ["Телефон в карман. Локоть к другому колену, медленно.", "Два удара — пятка к ладони сзади. Три — стоп."],
      safe: "Кружится голова или боль в колене — остановись и держись за стену.",
      begin: "Пойти", done: "Готово",
      stand: "Встань", standSub: "Стопы на ширине плеч, колени мягкие", standHint: "убери телефон в карман — и один медленный выдох",
      heard: "телефон в кармане — слышу ногу", flat: "телефон лежит — шаг ведёт вода",
      p1: "Локоть к колену", p1h: ["правый локоть — к левому колену", "теперь левый — к правому", "считай пары: раз, два, три…", "одинаково ли выходят правая и левая сторона?", "спина прямая, темп медленный и ровный", "касание либо есть, либо нет — следи за ним"],
      p2: "Пятка к ладони", p2h: ["сзади: правая пятка — к левой ладони", "левая пятка — к правой ладони", "не гони — шаг за шагом", "равновесие подводит — встань боком к стене"],
      slow: "медленнее — точность важнее скорости", lost: "сбился — замедлись и начни спокойно: правый локоть к левому колену",
      stop: "Остановись", stopSub: "Стопы на ширине плеч, руки опущены", stopHint: "вдох носом… выдох ртом", ask: "Как сейчас дышится? Что чувствуется в теле?",
      pairs: (n) => plRu(n, "пара шагов", "пары шагов", "пар шагов"), count: (n) => `пар: ${n}`,
      rhythm: (cv) => (cv < 0.12 ? "ритм ровный" : cv < 0.24 ? "ритм почти ровный" : "ритм плыл — это нормально"),
      tempo: (m) => `${m} пар в минуту`,
      knee: (a) => `колено со стороны телефона — около ${a}°`,
      crossings: (n) => `${n} ${plRu(n, "переход", "перехода", "переходов")} брода`,
      led: "шли за водой — телефон не считал шаги",
      last: (n) => `в прошлый раз — ${n}`,
      after: "Лёгкая бодрость и собранность — это и есть результат.",
    },
    en: {
      open: ["Stand where you can step and swing your arms.", "Phone into a trouser pocket. It will feel your knee rise.", "No pocket? Put the phone down nearby: the water will lead the pace.", "Right elbow to the left knee, left elbow to the right. Slowly.", "Two stone knocks — heel to palm behind you. Three — stop."],
      openShort: ["Phone in the pocket. Elbow to the opposite knee, slowly.", "Two knocks — heel to palm behind. Three — stop."],
      safe: "Dizzy or knee pain — stop and hold on to a wall.",
      begin: "Go", done: "Done",
      stand: "Stand", standSub: "Feet shoulder-width apart, knees soft", standHint: "phone into your pocket — and one slow breath out",
      heard: "phone in the pocket — I can feel the leg", flat: "phone is resting — the water leads the pace",
      p1: "Elbow to knee", p1h: ["right elbow to the left knee", "now the left to the right", "count the pairs: one, two, three…", "do the right and left side feel the same?", "back straight, tempo slow and even", "the touch is there or it isn't — watch it"],
      p2: "Heel to palm", p2h: ["behind you: right heel to the left palm", "left heel to the right palm", "don't rush — step by step", "balance wobbles? stand sideways to a wall"],
      slow: "slower — precision over speed", lost: "lost it? slow down and start calmly: right elbow to the left knee",
      stop: "Stop", stopSub: "Feet shoulder-width apart, arms down", stopHint: "in through the nose… out through the mouth", ask: "How does the breath feel now? What do you notice in the body?",
      pairs: (n) => (n === 1 ? "pair of steps" : "pairs of steps"), count: (n) => `pairs: ${n}`,
      rhythm: (cv) => (cv < 0.12 ? "an even rhythm" : cv < 0.24 ? "an almost even rhythm" : "the rhythm drifted — that's fine"),
      tempo: (m) => `${m} pairs a minute`,
      knee: (a) => `knee on the phone's side — about ${a}°`,
      crossings: (n) => `${n} ${n === 1 ? "crossing" : "crossings"} of the ford`,
      led: "you followed the water — the phone did not count steps",
      last: (n) => `last time — ${n}`,
      after: "A little alertness and focus — that is the result.",
    },
    uk: {
      open: ["Стань там, де можна крокувати й махати руками.", "Телефон — у кишеню штанів. Він відчує, як піднімається коліно.", "Немає кишені — поклади телефон поруч: крок поведе вода.", "Правий лікоть — до лівого коліна, лівий — до правого. Повільно.", "Два удари каменя — п'ята до долоні позаду. Три — зупинись."],
      openShort: ["Телефон у кишеню. Лікоть до іншого коліна, повільно.", "Два удари — п'ята до долоні позаду. Три — стоп."],
      safe: "Паморочиться голова чи болить коліно — зупинись і тримайся за стіну.",
      begin: "Піти", done: "Готово",
      stand: "Стань", standSub: "Стопи на ширині плечей, коліна м'які", standHint: "поклади телефон у кишеню — і один повільний видих",
      heard: "телефон у кишені — чую ногу", flat: "телефон лежить — крок веде вода",
      p1: "Лікоть до коліна", p1h: ["правий лікоть — до лівого коліна", "тепер лівий — до правого", "рахуй пари: раз, два, три…", "чи однаково виходять права й ліва сторона?", "спина пряма, темп повільний"],
      p2: "П'ята до долоні", p2h: ["позаду: права п'ята — до лівої долоні", "ліва п'ята — до правої долоні", "не жени — крок за кроком", "рівновага підводить — стань боком до стіни"],
      slow: "повільніше — точність важливіша за швидкість", lost: "збився — сповільнись і почни спокійно",
      stop: "Зупинись", stopSub: "Стопи на ширині плечей, руки опущені", stopHint: "вдих носом… видих ротом", ask: "Як зараз дихається? Що відчувається в тілі?",
      pairs: () => "пар кроків", count: (n) => `пар: ${n}`,
      rhythm: (cv) => (cv < 0.12 ? "ритм рівний" : cv < 0.24 ? "ритм майже рівний" : "ритм плив — це нормально"),
      tempo: (m) => `${m} пар за хвилину`, knee: (a) => `коліно з боку телефона — близько ${a}°`, crossings: (n) => `переходів броду: ${n}`,
      led: "йшли за водою — телефон не рахував кроки", last: (n) => `минулого разу — ${n}`, after: "Легка бадьорість і зібраність — це і є результат.",
    },
    es: {
      open: ["Ponte donde puedas dar pasos y mover los brazos.", "El teléfono, al bolsillo del pantalón. Sentirá cómo sube la rodilla.", "¿Sin bolsillo? Deja el teléfono cerca: el agua marcará el paso.", "Codo derecho a la rodilla izquierda, izquierdo a la derecha. Despacio.", "Dos golpes de piedra: talón a la palma por detrás. Tres: para."],
      openShort: ["Teléfono al bolsillo. Codo a la rodilla contraria, despacio.", "Dos golpes: talón a la palma detrás. Tres: para."],
      safe: "Mareo o dolor de rodilla: para y apóyate en una pared.",
      begin: "Andar", done: "Listo",
      stand: "De pie", standSub: "Pies al ancho de los hombros, rodillas sueltas", standHint: "teléfono al bolsillo y una exhalación lenta",
      heard: "teléfono en el bolsillo: siento la pierna", flat: "el teléfono reposa: el agua marca el paso",
      p1: "Codo a rodilla", p1h: ["codo derecho a la rodilla izquierda", "ahora el izquierdo a la derecha", "cuenta los pares: uno, dos, tres…", "¿salen igual el lado derecho y el izquierdo?", "espalda recta, ritmo lento y parejo"],
      p2: "Talón a palma", p2h: ["por detrás: talón derecho a la palma izquierda", "talón izquierdo a la palma derecha", "sin prisa, paso a paso", "¿pierdes el equilibrio? ponte de lado junto a una pared"],
      slow: "más despacio: precisión antes que velocidad", lost: "¿te perdiste? baja el ritmo y empieza con calma",
      stop: "Para", stopSub: "Pies al ancho de los hombros, brazos abajo", stopHint: "inhala por la nariz… exhala por la boca", ask: "¿Cómo respiras ahora? ¿Qué notas en el cuerpo?",
      pairs: () => "pares de pasos", count: (n) => `pares: ${n}`,
      rhythm: (cv) => (cv < 0.12 ? "ritmo parejo" : cv < 0.24 ? "ritmo casi parejo" : "el ritmo varió — está bien"),
      tempo: (m) => `${m} pares por minuto`, knee: (a) => `rodilla del lado del teléfono: unos ${a}°`, crossings: (n) => `cruces del vado: ${n}`,
      led: "seguiste al agua: el teléfono no contó pasos", last: (n) => `la última vez — ${n}`, after: "Un poco más despierto y centrado: ese es el resultado.",
    },
    fr: {
      open: ["Mets-toi là où tu peux marcher et balancer les bras.", "Le téléphone dans une poche de pantalon. Il sentira ton genou monter.", "Pas de poche ? Pose le téléphone à côté : l'eau donnera le pas.", "Coude droit vers le genou gauche, coude gauche vers le droit. Lentement.", "Deux coups de pierre : talon vers la paume derrière. Trois : arrête."],
      openShort: ["Téléphone en poche. Coude vers le genou opposé, lentement.", "Deux coups : talon vers la paume derrière. Trois : stop."],
      safe: "Vertige ou douleur au genou : arrête et tiens-toi à un mur.",
      begin: "Marcher", done: "Terminé",
      stand: "Debout", standSub: "Pieds à largeur d'épaules, genoux souples", standHint: "le téléphone en poche — et une expiration lente",
      heard: "téléphone en poche — je sens la jambe", flat: "le téléphone est posé — l'eau donne le pas",
      p1: "Coude au genou", p1h: ["coude droit vers le genou gauche", "maintenant le gauche vers le droit", "compte les paires : un, deux, trois…", "les côtés droit et gauche se ressemblent-ils ?", "dos droit, rythme lent et régulier"],
      p2: "Talon à la paume", p2h: ["derrière : talon droit vers la paume gauche", "talon gauche vers la paume droite", "sans te presser, pas à pas", "l'équilibre vacille ? mets-toi de profil contre un mur"],
      slow: "plus lentement — la précision avant la vitesse", lost: "perdu ? ralentis et reprends calmement",
      stop: "Arrête", stopSub: "Pieds à largeur d'épaules, bras relâchés", stopHint: "inspire par le nez… expire par la bouche", ask: "Comment respires-tu maintenant ? Que sens-tu dans le corps ?",
      pairs: () => "paires de pas", count: (n) => `paires : ${n}`,
      rhythm: (cv) => (cv < 0.12 ? "rythme régulier" : cv < 0.24 ? "rythme presque régulier" : "le rythme a flotté — c'est normal"),
      tempo: (m) => `${m} paires par minute`, knee: (a) => `genou du côté du téléphone : environ ${a}°`, crossings: (n) => `traversées du gué : ${n}`,
      led: "tu as suivi l'eau — le téléphone n'a pas compté les pas", last: (n) => `la dernière fois — ${n}`, after: "Un peu d'éveil et de concentration — c'est ça, le résultat.",
    },
    de: {
      open: ["Stell dich dorthin, wo du gehen und die Arme schwingen kannst.", "Handy in die Hosentasche. Es spürt, wie dein Knie steigt.", "Keine Tasche? Leg das Handy hin: das Wasser gibt den Takt.", "Rechter Ellbogen zum linken Knie, linker zum rechten. Langsam.", "Zwei Steinschläge — Ferse zur Handfläche hinten. Drei — halt."],
      openShort: ["Handy in die Tasche. Ellbogen zum anderen Knie, langsam.", "Zwei Schläge — Ferse zur Hand hinten. Drei — halt."],
      safe: "Schwindel oder Knieschmerz — hör auf und halt dich an einer Wand fest.",
      begin: "Losgehen", done: "Fertig",
      stand: "Steh", standSub: "Füße schulterbreit, Knie weich", standHint: "Handy in die Tasche — und einmal langsam ausatmen",
      heard: "Handy in der Tasche — ich spüre das Bein", flat: "das Handy liegt — das Wasser gibt den Takt",
      p1: "Ellbogen zum Knie", p1h: ["rechter Ellbogen zum linken Knie", "jetzt der linke zum rechten", "zähl die Paare: eins, zwei, drei…", "fühlen sich rechte und linke Seite gleich an?", "Rücken gerade, Tempo langsam und gleichmäßig"],
      p2: "Ferse zur Hand", p2h: ["hinten: rechte Ferse zur linken Hand", "linke Ferse zur rechten Hand", "nicht hetzen — Schritt für Schritt", "Gleichgewicht wackelt? stell dich seitlich an eine Wand"],
      slow: "langsamer — Genauigkeit vor Tempo", lost: "aus dem Takt? langsamer werden und ruhig neu beginnen",
      stop: "Halt", stopSub: "Füße schulterbreit, Arme locker", stopHint: "durch die Nase ein… durch den Mund aus", ask: "Wie atmet es sich jetzt? Was spürst du im Körper?",
      pairs: () => "Schrittpaare", count: (n) => `Paare: ${n}`,
      rhythm: (cv) => (cv < 0.12 ? "gleichmäßiger Rhythmus" : cv < 0.24 ? "fast gleichmäßig" : "der Rhythmus schwankte — das ist in Ordnung"),
      tempo: (m) => `${m} Paare pro Minute`, knee: (a) => `Knie auf der Handyseite — etwa ${a}°`, crossings: (n) => `Furt überquert: ${n}`,
      led: "du bist dem Wasser gefolgt — das Handy hat nicht gezählt", last: (n) => `letztes Mal — ${n}`, after: "Etwas wacher und gesammelter — das ist das Ergebnis.",
    },
    th: {
      open: ["ยืนในที่ที่ก้าวเท้าและแกว่งแขนได้สบาย", "ใส่โทรศัพท์ในกระเป๋ากางเกง มันจะรู้สึกได้เมื่อเข่ายกขึ้น", "ไม่มีกระเป๋า? วางโทรศัพท์ไว้ใกล้ๆ น้ำจะนำจังหวะ", "ศอกขวาแตะเข่าซ้าย ศอกซ้ายแตะเข่าขวา ช้าๆ", "หินเคาะสองครั้ง — ส้นเท้าแตะฝ่ามือด้านหลัง สามครั้ง — หยุด"],
      openShort: ["ใส่โทรศัพท์ในกระเป๋า ศอกแตะเข่าตรงข้าม ช้าๆ", "เคาะสองครั้ง — ส้นเท้าแตะมือด้านหลัง สามครั้ง — หยุด"],
      safe: "เวียนหัวหรือปวดเข่า — หยุดและจับผนังไว้",
      begin: "เดิน", done: "เสร็จ",
      stand: "ยืน", standSub: "เท้ากว้างเท่าไหล่ เข่าผ่อน", standHint: "ใส่โทรศัพท์ในกระเป๋า แล้วหายใจออกช้าๆ หนึ่งครั้ง",
      heard: "โทรศัพท์อยู่ในกระเป๋า — รู้สึกถึงขาแล้ว", flat: "โทรศัพท์วางอยู่ — น้ำนำจังหวะ",
      p1: "ศอกแตะเข่า", p1h: ["ศอกขวาแตะเข่าซ้าย", "ต่อไปศอกซ้ายแตะเข่าขวา", "นับเป็นคู่: หนึ่ง สอง สาม…", "ซ้ายกับขวาทำได้เท่ากันไหม?", "หลังตรง จังหวะช้าและสม่ำเสมอ"],
      p2: "ส้นเท้าแตะฝ่ามือ", p2h: ["ด้านหลัง: ส้นเท้าขวาแตะฝ่ามือซ้าย", "ส้นเท้าซ้ายแตะฝ่ามือขวา", "ไม่ต้องรีบ ทีละก้าว", "ทรงตัวไม่อยู่? ยืนข้างผนัง"],
      slow: "ช้าลง ความแม่นยำสำคัญกว่าความเร็ว", lost: "หลงจังหวะ? ช้าลงแล้วเริ่มใหม่อย่างสงบ",
      stop: "หยุด", stopSub: "เท้ากว้างเท่าไหล่ ปล่อยแขนลง", stopHint: "หายใจเข้าทางจมูก… ออกทางปาก", ask: "ตอนนี้หายใจเป็นอย่างไร? รู้สึกอะไรในร่างกาย?",
      pairs: () => "คู่ก้าว", count: (n) => `คู่: ${n}`,
      rhythm: (cv) => (cv < 0.12 ? "จังหวะสม่ำเสมอ" : cv < 0.24 ? "จังหวะเกือบสม่ำเสมอ" : "จังหวะแกว่งบ้าง ไม่เป็นไร"),
      tempo: (m) => `${m} คู่ต่อนาที`, knee: (a) => `เข่าข้างโทรศัพท์ — ประมาณ ${a}°`, crossings: (n) => `ข้ามท่าน้ำ ${n} รอบ`,
      led: "เดินตามน้ำ — โทรศัพท์ไม่ได้นับก้าว", last: (n) => `ครั้งก่อน — ${n}`, after: "ตื่นตัวและรวมใจขึ้นเล็กน้อย — นั่นคือผลลัพธ์",
    },
    vi: {
      open: ["Đứng ở chỗ có thể bước và vung tay thoải mái.", "Cho điện thoại vào túi quần. Nó sẽ cảm nhận đầu gối nâng lên.", "Không có túi? Đặt điện thoại gần đó: mặt nước sẽ dẫn nhịp.", "Khuỷu phải chạm gối trái, khuỷu trái chạm gối phải. Chậm thôi.", "Hai tiếng gõ đá — gót chạm lòng bàn tay phía sau. Ba tiếng — dừng."],
      openShort: ["Điện thoại vào túi. Khuỷu chạm gối đối diện, chậm thôi.", "Hai tiếng gõ — gót chạm tay phía sau. Ba — dừng."],
      safe: "Chóng mặt hay đau gối — dừng lại và vịn vào tường.",
      begin: "Bước", done: "Xong",
      stand: "Đứng", standSub: "Hai bàn chân rộng bằng vai, gối mềm", standHint: "cho điện thoại vào túi — và một hơi thở ra chậm",
      heard: "điện thoại trong túi — đã cảm nhận được chân", flat: "điện thoại đang nằm — mặt nước dẫn nhịp",
      p1: "Khuỷu chạm gối", p1h: ["khuỷu phải chạm gối trái", "giờ khuỷu trái chạm gối phải", "đếm theo cặp: một, hai, ba…", "bên phải và bên trái có giống nhau không?", "lưng thẳng, nhịp chậm và đều"],
      p2: "Gót chạm tay", p2h: ["phía sau: gót phải chạm lòng tay trái", "gót trái chạm lòng tay phải", "đừng vội — từng bước một", "mất thăng bằng? đứng nghiêng cạnh tường"],
      slow: "chậm lại — chính xác hơn nhanh", lost: "lạc nhịp? chậm lại và bắt đầu thong thả",
      stop: "Dừng", stopSub: "Hai bàn chân rộng bằng vai, buông tay", stopHint: "hít vào bằng mũi… thở ra bằng miệng", ask: "Giờ hơi thở thế nào? Cơ thể cảm thấy gì?",
      pairs: () => "cặp bước", count: (n) => `cặp: ${n}`,
      rhythm: (cv) => (cv < 0.12 ? "nhịp đều" : cv < 0.24 ? "nhịp gần đều" : "nhịp hơi trôi — không sao"),
      tempo: (m) => `${m} cặp mỗi phút`, knee: (a) => `gối bên điện thoại — khoảng ${a}°`, crossings: (n) => `qua chỗ cạn ${n} lần`,
      led: "bạn bước theo mặt nước — điện thoại không đếm bước", last: (n) => `lần trước — ${n}`, after: "Tỉnh táo và tập trung hơn một chút — đó là kết quả.",
    },
  };

  const CSS = `
  .rite-xs .xs-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-xs .xs-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .xs-world { position: fixed; inset: 0; pointer-events: none; z-index: 1; overflow: hidden; }
  .xs-st { position: absolute; left: 0; top: 0; width: 0; height: 0; will-change: transform, opacity; opacity: 0; }
  .xs-st img { position: absolute; display: block; }
  .xs-st .xs-refl { opacity: .26; filter: blur(1.2px) brightness(.8);
    -webkit-mask-image: linear-gradient(to top, rgba(0,0,0,.9), transparent 78%); mask-image: linear-gradient(to top, rgba(0,0,0,.9), transparent 78%); }
  .xs-st .xs-sh { position: absolute; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,14,22,.4), rgba(0,14,22,.12) 62%, transparent); }
  .xs-st .xs-wet { position: absolute; border-radius: 50%; filter: blur(.7px); border-top: 1px solid rgba(255,255,255,.22); }
  .xs-lamp, .xs-lamp-r { position: absolute; left: 0; top: 0; width: 100px; height: 100px; margin: -50px 0 0 -50px; border-radius: 50%; pointer-events: none; opacity: 0; will-change: transform, opacity; mix-blend-mode: screen; }
  .xs-lamp { background: radial-gradient(closest-side, rgba(255,250,232,1) 0, rgba(255,226,170,.95) 9%, rgba(255,186,110,.45) 24%, rgba(255,150,80,.16) 48%, transparent 72%); }
  .xs-lamp-r { border-radius: 50% / 50%; background: radial-gradient(closest-side, rgba(255,214,150,.55), rgba(255,170,100,.18) 45%, transparent 75%); filter: blur(2px); }
  .xs-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 2; padding: 0 22px; }
  .xs-word { font-family: var(--serif); font-size: clamp(34px, 10vw, 52px); font-weight: 400; line-height: 1.08; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .xs-sub { margin-top: 8px; font-size: 15.5px; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; text-wrap: balance; }
  .xs-hint { margin-top: 6px; font-size: 14px; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; text-wrap: balance; }
  .xs-count { margin-top: 18px; font-size: 13px; letter-spacing: .2em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.2em; font-variant-numeric: tabular-nums; }
  .xs-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); text-wrap: balance; }
  .xs-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .xs-line.safe { font-family: inherit; font-size: 13px; color: var(--ink-faint, rgba(244,248,251,.6)); }
  .rite-xs .xs-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; pointer-events: none; }
  .rite-xs .xs-foot > * { pointer-events: auto; }
  @media (max-height: 720px) { .xs-line { font-size: 17px; line-height: 1.28; } .xs-line.small { font-size: 13.5px; } .xs-line.safe { font-size: 12px; } }`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_cross_v1", []);
    const seen = ls.get("dsm_cross_seen", false);
    const inProgram = Boolean(ctx.stepSec);
    // the catalog: entry 20 · elbow to knee 90 · heel to palm 45 · exit 25 (= 180); a program step stretches 2:1
    const total = ctx.stepSec ? clamp(ctx.stepSec, 100, 600) : 180;
    const ENTER = 20, EXIT = 25;
    const P1 = (total - ENTER - EXIT) * (2 / 3), P2 = (total - ENTER - EXIT) / 3;
    const P = W.params;
    const orig = { chop: P.chopT != null ? P.chopT : P.chop, wind: P.windT != null ? P.windT : P.wind };
    const calmTo = { chop: Math.min(orig.chop, 0.14), wind: Math.min(orig.wind, 0.07) };
    const busy = { chop: Math.max(0.6, orig.chop), wind: Math.max(0.25, orig.wind) };

    let alive = true, ended = false, phase = "open", e = 0, phE = 0;
    let calm = 0.15, hintAt = 0, hintIdx = 0, slowShown = -99, lostShown = -99;
    // the light on the ford: `at` = the stone it stands on (0 = at your feet, N-1 = the last before the fire)
    let at = -1, dir = 1, crossings = 0;
    // steps: the phone's own (pocket) and the ones the water leads
    let pairs = 0, guidedSteps = 0, sensedSteps = 0, lastSensed = -99, guideAcc = 0, guideSide = 0;
    const cycles = []; // seconds between two lifts of the pocket knee (= one pair)
    const peaks = []; // how far the pocket thigh swung (degrees ≈ knee height)
    let fastN = 0;
    const offs = [];

    if (!document.getElementById("xs-css")) {
      const st = document.createElement("style");
      st.id = "xs-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-xs");
    scr.insertAdjacentHTML("beforeend", `
      <div class="xs-world"></div>
      <div class="xs-top layer">
        <div class="xs-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="xs-center"><div class="xs-word"></div><div class="xs-sub"></div><div class="xs-hint"></div><div class="xs-count"></div></div>
      <div class="xs-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { world: $(".xs-world"), word: $(".xs-word"), sub: $(".xs-sub"), hint: $(".xs-hint"), count: $(".xs-count"), center: $(".xs-center"), foot: $(".xs-foot") };
    $(".rite-x").addEventListener("click", () => end(false));

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const haptic = (kind) => { if (window.DSMTouch) window.DSMTouch.buzz(kind); else SN.haptic(kind); };
    const sunLight = () => { const s = W._sun; return [s && s.dir[0] > 0.02 ? 0.45 : -0.45, -0.6, 0.66]; };
    const placeCenter = () => { ui.center.style.top = `${Math.max(62, W.horizonY() - (innerHeight < 700 ? 196 : 220))}px`; };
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
      el.className = `xs-line ${o.cls || ""}`;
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
    const clearStone = () => { ui.foot.innerHTML = ""; };

    /* ---------- the far shore: a small fire low over the water, where the ford leads */
    const FIRE_Z = 27;
    W.set("orb", [0, 0.3, FIRE_Z, 0.22]);
    W.set("orbCol", [1, 0.62, 0.34, 0.5]);
    let fireFlare = 0;

    /* ---------- the ford: wet stepping stones in the shallows, zig-zag left/right from your feet to the fire */
    const ford = [];
    let zNear = 3.6, stride = 1;
    function layout() {
      const a = W.screenToWater(innerWidth / 2, innerHeight * (innerHeight < 720 ? 0.86 : 0.84));
      zNear = a ? clamp(a[1], 2.4, 6) : 3.6;
      stride = (FIRE_Z - 2.2 - zNear) / (N - 1);
      ford.forEach((s, i) => {
        const u = i / (N - 1);
        // the zig-zag narrows with distance a little less than perspective would, so far stones still read as two lines
        s.x = (i % 2 ? 1 : -1) * (0.34 + 0.05 * (hash(i) - 0.5)) * lerp(1, 0.7, u) + Math.sin(i * 0.37) * 0.25 * u;
        s.z = zNear + i * stride * lerp(1, 1.02, u);
      });
    }
    const MIN = ["basalt", "slate", "river", "basalt", "quartz", "slate", "river", "jade"];
    for (let i = 0; i < N; i++) {
      const el = document.createElement("div");
      el.className = "xs-st";
      ui.world.appendChild(el);
      ford.push({ el, i, x: 0, z: 5, seed: 6100 + i * 13, mineral: MIN[i % MIN.length], wb: 128 + Math.round(hash(i + 3) * 30), hb: 62 + Math.round(hash(i + 9) * 14), lit: 0, warm: 0, built: false, glow: null, img: null });
    }
    layout();
    function build(s) {
      if (s.built || !window.DSMStones) return;
      s.built = true;
      let url = null;
      try { url = window.DSMStones.renderStone({ seed: s.seed, w: s.wb, h: s.hb, mineral: s.mineral, wet: 0.6, flat: 0.8, dpr: Math.min(window.devicePixelRatio || 1, 2), light: sunLight() }); } catch (_) {}
      if (!url) return;
      const w = s.wb, h = s.hb, rot = ((s.seed % 7) - 3) * 1.4;
      s.el.innerHTML = `
        <div class="xs-sh" style="left:${-w * 0.62}px;top:${-h * 0.2}px;width:${w * 1.24}px;height:${h * 0.62}px"></div>
        <img class="xs-refl" alt="" src="${url}" style="width:${w}px;height:${h}px;left:${-w / 2}px;top:${h * 0.16}px;transform:scaleY(-1) rotate(${-rot}deg)">
        <img class="xs-a" alt="" src="${url}" style="width:${w}px;height:${h}px;left:${-w / 2}px;bottom:${-h * 0.22}px;transform:rotate(${rot}deg)">
        <div class="xs-wet" style="left:${-w * 0.52}px;top:${-h * 0.08}px;width:${w * 1.04}px;height:${h * 0.34}px"></div>`;
      s.img = s.el.querySelector(".xs-a");
    }
    /* ---------- the light your steps carry: a small warm flame hovering over the stone it stands on */
    const lampEl = document.createElement("div"); lampEl.className = "xs-lamp";
    const lampR = document.createElement("div"); lampR.className = "xs-lamp-r";
    ui.world.appendChild(lampR); ui.world.appendChild(lampEl);
    const lamp = { x: 0, z: 3, a: 0, on: false, flick: 0 };
    function drawLamp(dt) {
      if (at < 0) return;
      const s = ford[at];
      const k = 1 - Math.exp(-dt * 7);
      lamp.x += (s.x - lamp.x) * k;
      lamp.z += (s.z - lamp.z) * k;
      lamp.a += ((lamp.on ? 1 : 0) - lamp.a) * (1 - Math.exp(-dt * 3));
      lamp.flick = 0.9 + 0.06 * Math.sin(e * 13.1) + 0.04 * Math.sin(e * 23.7 + 1.3);
      const hop = Math.max(0, Math.hypot(s.x - lamp.x, s.z - lamp.z) / Math.max(0.3, stride)); // mid-hop it lifts a little
      const p = W.waterToScreen(lamp.x, 0.16 + Math.min(0.2, hop * 0.12), lamp.z);
      const q = W.waterToScreen(lamp.x, -0.05, lamp.z);
      if (!p || !q) { lampEl.style.opacity = lampR.style.opacity = "0"; return; }
      const px = (0.95 / lamp.z) * P.focal * innerHeight;
      const sc = (px / 100) * lamp.flick;
      const fade = clamp(1.3 - lamp.z / FIRE_Z, 0.35, 1);
      lampEl.style.opacity = (lamp.a * fade).toFixed(3);
      lampEl.style.transform = `translate3d(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
      lampR.style.opacity = (lamp.a * fade * 0.8).toFixed(3);
      lampR.style.transform = `translate3d(${q[0].toFixed(1)}px, ${(q[1] + px * 0.18).toFixed(1)}px, 0) scale(${(sc * 0.55).toFixed(3)}, ${(sc * 1.15).toFixed(3)})`;
    }
    // stones surface one by one at the start, near → far
    let shownUpTo = -1, shownT = 0;
    function drawFord(dt) {
      const H = innerHeight;
      for (const s of ford) {
        s.lit = Math.max(0, s.lit - dt * 0.55);
        s.warm = Math.max(0, s.warm - dt * 0.09);
        if (s.i > shownUpTo) { s.el.style.opacity = "0"; continue; }
        if (!s.built) build(s);
        const p = W.waterToScreen(s.x, 0, s.z);
        if (!p || p[1] < W.horizonY() + 1) { s.el.style.opacity = "0"; continue; }
        // real size: a stepping stone ~0.44 m across, seen from eye height
        const px = (0.44 / s.z) * P.focal * H;
        const k = px / s.wb;
        const age = clamp((shownT - s.i * 0.09) / 0.9, 0, 1);
        const fogA = clamp(1.25 - s.z / (FIRE_Z * 0.95), 0.25, 1);
        s.el.style.opacity = (ease(age) * fogA).toFixed(3);
        s.el.style.transform = `translate3d(${p[0].toFixed(1)}px, ${(p[1] + (1 - ease(age)) * 6).toFixed(1)}px, 0) scale(${k.toFixed(3)})`;
        // the stone the light stands on is warm on top; the trodden ones keep a little warmth for a few steps
        const glowA = Math.min(1, s.lit * 0.9 + s.warm * 0.35);
        if (s.img) s.img.style.filter = glowA > 0.02 ? `sepia(${(glowA * 0.45).toFixed(3)}) saturate(${(1 + glowA * 0.5).toFixed(3)}) brightness(${(1 + glowA * 0.22).toFixed(3)}) drop-shadow(0 0 ${(glowA * 14).toFixed(1)}px rgba(255,190,120,${(glowA * 0.6).toFixed(3)}))` : "";
        if (k < 0.55) s.el.style.filter = `blur(${((0.55 - k) * 1.1).toFixed(2)}px)`;
      }
    }

    /* ---------- a foot set down on a wet stone: a soft body, a small splash, a bubble or two, panned to its side */
    let noiseBuf = null;
    function stepSound(side, level = 1, behind = false) {
      if (!soundOn() || !AC.getContext) return;
      let c;
      try { c = AC.getContext(); } catch (_) { return; }
      if (!c || c.state !== "running" || typeof c.createBiquadFilter !== "function") return;
      try {
        if (!noiseBuf) {
          noiseBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.6), c.sampleRate);
          const d = noiseBuf.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        const now = c.currentTime + 0.004;
        const out = c.createGain();
        out.gain.value = 0.5 * level;
        let dest = c.destination;
        if (c.createStereoPanner) { const pn = c.createStereoPanner(); pn.pan.value = clamp(side * 0.42, -1, 1); pn.connect(dest); dest = pn; }
        const lp = c.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = behind ? 1800 : 4200; // behind you the splash is duller
        out.connect(lp); lp.connect(dest);
        const env = (g, a, peak, d) => { g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now + a); g.gain.exponentialRampToValueAtTime(0.0001, now + a + d); };
        // the body: weight landing (built from harmonics so a phone speaker can carry it)
        [[1, 0.32], [2, 0.22], [3, 0.1]].forEach(([h, a]) => {
          const o = c.createOscillator(); const g = c.createGain();
          o.type = "sine";
          o.frequency.setValueAtTime((118 + Math.random() * 10) * h, now);
          o.frequency.exponentialRampToValueAtTime(70 * h, now + 0.09);
          env(g, 0.004, a, 0.1 / Math.sqrt(h));
          o.connect(g); g.connect(out); o.start(now); o.stop(now + 0.16);
        });
        // the splash: water pushed out from under the sole
        const sp = c.createBufferSource(); sp.buffer = noiseBuf;
        const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 900 + Math.random() * 400; bp.Q.value = 0.7;
        const sg = c.createGain(); env(sg, 0.012, 0.26, 0.2 + Math.random() * 0.08);
        sp.connect(bp); bp.connect(sg); sg.connect(out); sp.start(now, Math.random() * 0.3); sp.stop(now + 0.4);
        const hs = c.createBufferSource(); hs.buffer = noiseBuf;
        const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 3200;
        const hg = c.createGain(); env(hg, 0.02, 0.05, 0.12);
        hs.connect(hp); hp.connect(hg); hg.connect(out); hs.start(now + 0.01, Math.random() * 0.3); hs.stop(now + 0.25);
        // drops falling back: two small rising "plips"
        [0.07 + Math.random() * 0.05, 0.16 + Math.random() * 0.08].forEach((dt, i) => {
          const o = c.createOscillator(); const g = c.createGain();
          const f0 = 900 + Math.random() * 500 + i * 200, t0 = now + dt;
          o.frequency.setValueAtTime(f0, t0);
          o.frequency.exponentialRampToValueAtTime(f0 * 1.8, t0 + 0.05);
          g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.035 * (i ? 0.6 : 1), t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.07);
          o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.1);
        });
      } catch (_) {}
    }
    function knocks(n) {
      for (let i = 0; i < n; i++) later(i * 0.42, () => {
        if (soundOn() && AC.playStone) AC.playStone({ size: 0.35, ring: 0.6, gain: 0.09 });
        haptic("medium");
      });
    }

    /* ---------- one step: the light moves to the next stone of the ford */
    function step(source, side) {
      if (phase !== "p1" && phase !== "p2") return;
      if (source === "guide") guidedSteps++;
      else sensedSteps++;
      let next = at + dir;
      if (dir > 0 && next >= N) {
        // the light reaches the fire: it flares; a new crossing starts at your feet
        crossings++;
        fireFlare = 1;
        if (soundOn()) AC.playCue(262, 0.9, 0.018);
        ford.forEach((s) => { s.warm *= 0.3; });
        next = 0;
        // the light goes into the fire; a new one is lit at your feet
        lamp.a = 0; lamp.x = ford[0].x; lamp.z = ford[0].z;
      }
      if (dir < 0 && next < 0) {
        // the light came home to your feet: it sinks here, and the fire sends the next one back over the ford
        crossings++;
        next = N - 1;
        lamp.a = 0; lamp.x = ford[N - 1].x; lamp.z = ford[N - 1].z;
        fireFlare = 0.6;
      }
      at = next;
      if (!lamp.on) { lamp.on = true; lamp.x = ford[at].x; lamp.z = ford[at].z; }
      const s = ford[at];
      s.lit = 1;
      s.warm = Math.min(1, s.warm + 0.6);
      const sd = side != null ? side : (at % 2 ? 1 : -1);
      W.ripple(s.x, s.z, lerp(0.85, 0.35, at / N));
      later(0.16, () => W.ripple(s.x + sd * 0.05, s.z + 0.04, 0.22));
      stepSound(sd, source === "guide" ? (sensedSteps ? 0.45 : 0.8) : 1, phase === "p2");
      if (source !== "guide") haptic("light");
    }

    /* ---------- the phone in the pocket feels the thigh ---------- */
    // gravity in the phone's frame, smoothed; its swing from the standing direction g0 = the thigh's angle
    let gLP = null, g0 = null, theta = 0, lift = null, landAt = -9, lastImpact = -9, lastPocket = -9, otherDone = true, otherTimer = null;
    let varE = 1, stillFor = 0, lastEv = 0, flat = false, flatFor = 0, sensorAt = -99, heardShown = false, flatShown = false;
    const sNow = () => performance.now() / 1000;
    function feed(x, y, z) {
      if (!alive || x == null || !isFinite(x)) return;
      const now = sNow();
      const dt = clamp(now - (lastEv || now), 0.004, 0.1);
      lastEv = now;
      sensorAt = now;
      if (!gLP) gLP = [x, y, z];
      const k = 1 - Math.exp(-dt / 0.09);
      gLP[0] += (x - gLP[0]) * k; gLP[1] += (y - gLP[1]) * k; gLP[2] += (z - gLP[2]) * k;
      const gm = Math.hypot(gLP[0], gLP[1], gLP[2]) || 1;
      const n = [gLP[0] / gm, gLP[1] / gm, gLP[2] / gm];
      const imp = Math.abs(Math.hypot(x, y, z) - 9.81);
      varE += (imp * imp - varE) * (1 - Math.exp(-dt / 0.4));
      stillFor = varE < 0.25 ? stillFor + dt : 0;
      flat = Math.abs(n[2]) > 0.86;
      flatFor = flat && varE < 0.4 ? flatFor + dt : 0;
      // standing still with the phone upright in the pocket: that is "straight leg"
      if (!flat && stillFor > 0.7 && !lift) {
        if (!g0) g0 = n.slice();
        else if (stillFor > 1.5) { for (let i = 0; i < 3; i++) g0[i] += (n[i] - g0[i]) * 0.02; const m = Math.hypot(g0[0], g0[1], g0[2]); g0 = g0.map((v) => v / m); }
      }
      if (!g0) return;
      theta = Math.acos(clamp(n[0] * g0[0] + n[1] * g0[1] + n[2] * g0[2], -1, 1)) * 57.2958;
      // behind the back the thigh swings much less than with the knee up: lower thresholds
      const up = phase === "p2" ? 12 : 24, dn = phase === "p2" ? 6 : 11;
      if (!lift && theta > up) lift = { t: now, peak: theta };
      else if (lift) {
        if (theta > lift.peak) lift.peak = theta;
        if (theta < dn) {
          const d = now - lift.t;
          if (d > 0.15 && d < 3) pocketStep(now, lift.peak);
          lift = null;
          landAt = now;
        } else if (now - lift.t > 4) lift = null; // not a step: the person bent down, sat, took the phone out
      }
      // the other leg: its landing is a jolt that arrives while the pocket leg stands
      if (!otherDone && !lift && imp > 2.4 && now - landAt > 0.28 && now - lastImpact > 0.3) {
        lastImpact = now;
        otherDone = true;
        if (otherTimer) { clearTimeout(otherTimer); otherTimer = null; }
        step("sensor");
      }
    }
    function pocketStep(now, peak) {
      if (phase !== "p1" && phase !== "p2") return;
      const cyc = now - lastPocket;
      lastPocket = now;
      lastSensed = e;
      pairs++;
      if (phase === "p1" && peak < 120) peaks.push(peak);
      if (cyc > 0.8 && cyc < 5) {
        cycles.push(cyc);
        // a pair faster than 1.2 s is the card's "speed over precision"
        if (cyc < 1.2) fastN++; else fastN = Math.max(0, fastN - 1);
        if (fastN >= 3 && e - slowShown > 16) { slowShown = e; fastN = 0; surface(ui.hint, T.slow); hintAt = 0; }
        calmByRhythm();
      }
      // if the other leg's jolt did not come through, its step still happened: place it on the beat
      if (!otherDone && otherTimer == null) step("sensor");
      otherDone = false;
      if (otherTimer) clearTimeout(otherTimer);
      otherTimer = null;
      step("sensor");
      if (cyc > 0.8 && cyc < 5) {
        const id = setTimeout(() => { otherTimer = null; if (alive && !otherDone) { otherDone = true; step("sensor"); } }, cyc * 0.5 * 1000 + 120);
        otherTimer = id;
        offs.push(() => clearTimeout(id));
      }
      ui.count.textContent = T.count(pairs);
    }
    const sensed = () => e - lastSensed < 3.2;
    function cvOf(arr) {
      const a = arr.slice(-12);
      if (a.length < 3) return 0.5;
      const m = a.reduce((x, y) => x + y, 0) / a.length;
      const v = a.reduce((x, y) => x + (y - m) * (y - m), 0) / a.length;
      return Math.sqrt(v) / m;
    }
    function calmByRhythm() {
      const cv = cvOf(cycles);
      const steady = clamp(1 - (cv - 0.08) / 0.3, 0, 1);
      calm = clamp(calm + 0.05 * steady - 0.04 * (1 - steady) - (fastN >= 2 ? 0.03 : 0), 0, 1);
    }
    const onMotion = (ev) => { const a = ev.accelerationIncludingGravity; if (a && a.x != null) feed(a.x, a.y, a.z); };
    window.addEventListener("devicemotion", onMotion);
    offs.push(() => window.removeEventListener("devicemotion", onMotion));
    const tg = window.Telegram && window.Telegram.WebApp;
    try {
      if (tg && tg.initData && tg.Accelerometer && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0")) {
        tg.Accelerometer.start({ refresh_rate: 60 }, () => {});
        const th = () => feed(tg.Accelerometer.x, tg.Accelerometer.y, tg.Accelerometer.z);
        tg.onEvent("accelerometerChanged", th);
        offs.push(() => { try { tg.offEvent("accelerometerChanged", th); tg.Accelerometer.stop(); } catch (_) {} });
      }
    } catch (_) {}
    let motionAsked = false;
    function askMotion() {
      if (motionAsked) return;
      motionAsked = true;
      try {
        const DME = window.DeviceMotionEvent;
        if (DME && typeof DME.requestPermission === "function") DME.requestPermission().catch(() => {});
      } catch (_) {}
    }
    // a test hook: a synthetic accelerometer for the recorded demo and the automated pass
    window.__dsmCross = { feed, state: () => ({ phase, pairs, sensedSteps, guidedSteps, at, crossings, theta, g0: Boolean(g0), cycles: cycles.length, peaks: peaks.slice(-4) }) };
    offs.push(() => { if (window.__dsmCross && window.__dsmCross.feed === feed) delete window.__dsmCross; });

    /* ---------- a finger on the water = one step, only when the phone is not counting (desktop, phone on a table) */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".xs-top, .xs-foot, .stone, button, a, input");
    const down = (ev) => {
      if (!alive || skip(ev) || (phase !== "p1" && phase !== "p2") || sNow() - sensorAt < 1) return;
      lastSensed = e - 2.2; // the water pauses its own lead for a moment
      step("touch");
    };
    window.addEventListener("pointerdown", down, true);
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => { window.removeEventListener("pointerdown", down, true); document.documentElement.dataset.riteTap = ""; });

    /* ---------- flow */
    function openRite() {
      placeCenter();
      AMB.duck(0.4);
      const lines = !seen && !inProgram ? T.open : T.openShort;
      const every = 2.5;
      let y = Math.max(76, Math.min(innerHeight * 0.13, W.horizonY() - 220));
      const els = [];
      let started = false;
      const all = lines.map((l, i) => ({ l, cls: i === 0 ? "" : "small" })).concat([{ l: T.safe, cls: "safe" }]);
      all.forEach((it, i) => later(0.3 + i * every, () => {
        if (started) return;
        const el = rise(it.l, { y, cls: it.cls });
        els.push(el);
        y += el.getBoundingClientRect().height + (innerHeight < 720 ? 7 : 12);
      }));
      later(Math.min(all.length * every - 0.8, 3.4), () => {
        stone(T.begin, () => {
          started = true;
          clearStone();
          askMotion();
          ls.set("dsm_cross_seen", true);
          els.forEach((el, i) => setTimeout(() => blow(el), i * 110));
          // the ford comes up out of the water, near → far, as the lines are carried off
          later(0.5, () => { shownUpTo = N - 1; shownT = 0; });
          later(0.9, enter);
        }, { mineral: "jade" });
      });
    }
    function enter() {
      phase = "enter";
      phE = 0;
      AMB.duck(0.25);
      placeCenter();
      surface(ui.word, T.stand);
      later(0.5, () => surface(ui.sub, T.standSub));
      later(1.2, () => surface(ui.hint, T.standHint));
      if (soundOn() && AC.playBreath) later(3, () => AC.playBreath({ inhale: false, dur: 5, level: 0.35, warmth: 0.6 }));
      if (ctx.track) ctx.track("cross_start", { sec: Math.round(total) });
    }
    function toP1() {
      phase = "p1";
      phE = 0; hintIdx = 0; hintAt = 0; guideAcc = GUIDE * 0.6;
      knocks(1);
      surface(ui.word, T.p1);
      surface(ui.sub, T.p1h[0]);
      surface(ui.hint, "");
      ui.count.textContent = "";
    }
    function toP2() {
      phase = "p2";
      phE = 0; hintIdx = 0; hintAt = 0; guideAcc = 0;
      lift = null;
      dir = -1; // behind the back the light walks home over the ford
      if (at < 2) at = Math.min(N - 1, Math.max(at, 0) + 8);
      knocks(2);
      surface(ui.word, T.p2);
      surface(ui.sub, T.p2h[0]);
      surface(ui.hint, "");
    }
    function toExit() {
      phase = "exit";
      phE = 0;
      lamp.on = false; // the light settles into the water
      knocks(3);
      calm = Math.max(calm, 0.7);
      surface(ui.word, T.stop);
      surface(ui.sub, T.stopSub);
      surface(ui.hint, T.stopHint);
      ui.count.textContent = "";
      later(2.2, () => {
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 4, level: 0.4 }); later(4.3, () => AC.playBreath({ inhale: false, dur: 5.5, level: 0.38 })); }
        if (SN.breathPulse) SN.breathPulse("in", 4);
      });
      later(11, () => surface(ui.hint, T.ask));
    }
    function result() {
      phase = "result";
      const cv = cvOf(cycles);
      const counted = pairs >= 4;
      const mins = (P1 + P2) / 60;
      const tempo = counted ? Math.round(pairs / mins) : 0;
      const knee = peaks.length >= 4 ? Math.round(peaks.slice().sort((a, b) => a - b)[Math.floor(peaks.length / 2)]) : 0;
      const prev = history.length ? history[history.length - 1] : null;
      history.push({ at: Date.now(), pairs, cv: Math.round(cv * 100) / 100, knee, crossings, sensor: counted, sec: Math.round(total) });
      ls.set("dsm_cross_v1", history.slice(-30));
      if (ctx.track) ctx.track("cross_done", { pairs, cv: Math.round(cv * 100) / 100, knee, crossings, sensor: counted ? 1 : 0 });
      if (counted) {
        surface(ui.word, String(pairs));
        surface(ui.sub, `${T.pairs(pairs)} · ${T.rhythm(cv)}`);
        surface(ui.hint, [knee ? T.knee(knee) : "", prev && prev.sensor ? T.last(prev.pairs) : ""].filter(Boolean).join(" · "));
      } else {
        surface(ui.word, crossings ? T.crossings(crossings) : T.stop);
        surface(ui.sub, T.led);
        surface(ui.hint, T.after);
      }
      if (counted) later(2.4, () => { ui.count.textContent = T.tempo(tempo); });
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
      phE += dt;
      shownT += dt;
      ctx.addTime(dt);
      const live = sNow() - sensorAt < 1;
      if (phase === "enter") {
        if (live && g0 && !flat && !heardShown) { heardShown = true; surface(ui.hint, T.heard); haptic("soft"); if (soundOn() && AC.playStone) AC.playStone({ size: 0.6, ring: 0.2, gain: 0.05 }); }
        if (live && flatFor > 1.2 && !flatShown) { flatShown = true; surface(ui.hint, T.flat); }
        if (phE >= ENTER) toP1();
      } else if (phase === "p1" || phase === "p2") {
        // when the phone is not counting, the water leads: the light walks the ford in a slow rhythm
        if (!sensed()) {
          guideAcc += dt;
          if (guideAcc >= GUIDE) { guideAcc -= GUIDE; guideSide = guideSide > 0 ? -1 : 1; step("guide", guideSide); }
        } else guideAcc = 0;
        // the card's lines, one at a time
        hintAt += dt;
        const lines = phase === "p1" ? T.p1h : T.p2h;
        if (hintAt > 13) { hintAt = 0; hintIdx = (hintIdx + 1) % lines.length; surface(ui.sub, lines[hintIdx]); if (ui.hint.dataset.t) surface(ui.hint, ""); }
        // the phone had been counting and then nothing: lost the sequence
        if (sensedSteps > 6 && e - lastSensed > 6 && e - lastSensed < 7 && e - lostShown > 20 && sNow() - sensorAt < 1) { lostShown = e; surface(ui.hint, T.lost); hintAt = -6; }
        if (!sensed()) calm = Math.min(1, calm + dt * 0.006);
        if (phase === "p1" && phE >= P1) toP2();
        else if (phase === "p2" && phE >= P2) toExit();
      } else if (phase === "exit" && phE >= EXIT) result();
      fireFlare = Math.max(0, fireFlare - dt * 0.35);
      drawFord(dt);
      drawLamp(dt);
      applyT -= dt;
      if (applyT <= 0) {
        applyT = 0.25;
        const c = phase === "open" ? 0.15 : calm;
        W.set("chop", lerp(busy.chop, calmTo.chop, c));
        W.set("wind", lerp(busy.wind, calmTo.wind, c));
        W.set("orb", [0, 0.3, FIRE_Z, 0.22 + fireFlare * 0.16 + calm * 0.04]);
        W.set("orbCol", [1, lerp(0.62, 0.74, fireFlare), lerp(0.34, 0.5, fireFlare), 0.5 + fireFlare * 0.35 + calm * 0.1]);
      }
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));
    const onResize = () => { layout(); placeCenter(); };
    addEventListener("resize", onResize);
    offs.push(() => removeEventListener("resize", onResize));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".xs-line").forEach((el) => el.remove());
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
