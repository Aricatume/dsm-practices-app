/* Rite: coherent breathing (catalog: kogerentnoe-dyhanie) — «Огонёк на зыби» / "A light on the swell".
 * Evening or morning, the real light of the day, a quiet lake. Out on the water there is one warm light.
 *   inhale — the light rises from the water, slowly, 5–6 seconds; the whole view lifts a little with it,
 *            as if a long swell is passing under you
 *   exhale — it sinks back just as slowly and touches the water: a ring goes out from where it touched
 *   no pauses — at the top it turns straight into the exhale, at the water straight into the next inhale
 * ~5.5 breaths a minute (≈0.1 Hz — the rate where breath and heartbeat swing together; the person picks 5 / 5.5 / 6).
 * Your breath has its own light — a small cool firefly:
 *   in the hand — hold a finger on the water while you breathe in, lift it to breathe out; the firefly follows;
 *   on the chest — the phone lies on the chest, screen up; its accelerometer feels the chest rise and fall
 *                  (gravity shifts between the axes by a few hundredths of g) and the firefly is that movement.
 * When your rhythm and the light's are the same, the two lights become one: the warm light gets a white core and
 * a clean path of glints on the water. Out of step, they simply drift apart — no score, no words of blame.
 * Exhales that keep coming up short (catalog: "if the exhale is shorter, take a count off") make the rhythm a step
 * faster by itself. Haptics: soft ticks quickening up the inhale and thinning down the exhale (Telegram, Android).
 * Sound: only the approved soft formant breath (AC.playBreath), quieter than the room. No voice.
 * Distinct from the other breath stories: 4-7-8 = night and glass, box = four stones, sigh = mist,
 * long exhale = surf on sand; here = one light rising and sinking, two rhythms becoming one.
 * Texts: ru/en in full, uk/es/fr/de/th/vi hand-written; others fall back to English. */
(function () {
  "use strict";
  const ID = "kogerentnoe-dyhanie";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const RATES = [5.5, 6, 5];
  const FASTER = [4.5, 5, 5.5, 6, 6.5]; // the rate steps up along this when exhales keep coming up short
  const Z = 7.6, Y0 = 0.14, Y1 = 1.24; // the light: distance, at the water, at the top (camera frame)

  const TX = {
    ru: {
      kicker: "дыхание · ровный ритм", title: "Когерентное дыхание", sub: "огонёк на зыби", scroll: "листай вниз",
      v1: "Сядь прямо, плечи мягкие. Дыши носом.",
      v2: "Над водой огонёк. Он поднимается — вдох. Опускается и касается воды — выдох. Вдох и выдох одинаковые, по 5–6 секунд, без пауз.",
      v3: "Держи палец на воде, пока вдыхаешь, отпусти на выдох — рядом появится твой светлячок. Когда вы в одном ритме, два огонька становятся одним.",
      v4: "Или положи телефон на грудь экраном вверх и откинься — он сам почувствует, как поднимается грудь.",
      safe: "Дыши неглубоко, ничего не задерживай. Закружится голова — ритм быстрее; не хватает воздуха — вдохни глубже, не терпи. При болезнях сердца спроси врача.",
      tap: "Коснись выделенного слова, чтобы его поменять.",
      rateLead: "ритм", rate: "{n} в минуту", phoneLead: "телефон", phone_hand: "в руке", phone_chest: "на груди",
      eyesLead: "глаза", eyes_open: "открыты", eyes_closed: "закрыты",
      last: "в прошлый раз: {when} · {n} · {r} в минуту",
      noise: "Насколько неспокойна вода внутри сейчас?", ready: "Когда будешь готов — коснись камня.", start: "Начать",
      enter1: "сядь прямо, плечи мягкие", enter2: "выдохни один раз до конца", enter3: "огонёк просыпается над водой",
      chest1: "положи телефон на грудь экраном вверх и откинься", chestOk: "телефон чувствует твоё дыхание", chestNo: "датчик молчит — веди пальцем по воде",
      inhale: "вдох", exhale: "выдох",
      g_in: "огонёк поднимается — вдох носом", g_out: "опускается к воде — выдох",
      touch: "держи палец на воде, пока вдыхаешь, — твой светлячок пойдёт за тобой",
      stream: "ровной струёй, без пауз", shallow: "неглубоко — воздуха меньше, чем обычно", turn: "выдох начинается сразу, как кончился вдох",
      back: "сбился — просто вернись к огоньку, это не ошибка", palms: "ладони — тепло? тяжесть? пульс?", quiet: "мысли притихли?",
      lad: "два огонька в одном ритме", faster: "ритм чуть быстрее · {n} в минуту", resume: "вернись к огоньку с нового вдоха",
      free1: "отпусти ритм — дыши как обычно", free2: "чем обычное дыхание отличается от ровного?", free3: "открой глаза",
      after1: "огонёк остаётся у воды", sum: "{n} · {r} в минуту", sumLad: "в ладу ≈ {p}% времени", sumYou: "твой ритм ≈ {r} в минуту", done: "готово",
      today: "сегодня, {t}", yesterday: "вчера, {t}",
    },
    en: {
      kicker: "breath · an even rhythm", title: "Coherent breathing", sub: "a light on the swell", scroll: "scroll down",
      v1: "Sit upright, shoulders soft. Breathe through the nose.",
      v2: "There is a light above the water. It rises — breathe in. It sinks and touches the water — breathe out. In and out the same length, 5–6 seconds each, no pauses.",
      v3: "Keep a finger on the water while you breathe in, lift it to breathe out — your own firefly appears beside it. When you share one rhythm, the two lights become one.",
      v4: "Or lay the phone on your chest, screen up, and lean back — it will feel your chest rise by itself.",
      safe: "Breathe lightly, hold nothing. Dizzy — make the rhythm faster; short of air — breathe deeper, don't push through. With heart conditions, ask your doctor.",
      tap: "Touch a highlighted word to change it.",
      rateLead: "rhythm", rate: "{n} a minute", phoneLead: "phone", phone_hand: "in the hand", phone_chest: "on the chest",
      eyesLead: "eyes", eyes_open: "open", eyes_closed: "closed",
      last: "last time: {when} · {n} · {r} a minute",
      noise: "How restless is the water inside right now?", ready: "When you're ready, touch the stone.", start: "Begin",
      enter1: "sit upright, shoulders soft", enter2: "breathe out once, all the way", enter3: "the light wakes above the water",
      chest1: "lay the phone on your chest, screen up, and lean back", chestOk: "the phone feels your breath", chestNo: "the sensor is silent — lead with a finger on the water",
      inhale: "in", exhale: "out",
      g_in: "the light rises — breathe in through the nose", g_out: "it sinks to the water — breathe out",
      touch: "keep a finger on the water while you breathe in — your firefly will follow you",
      stream: "an even stream, no pauses", shallow: "lightly — less air than usual", turn: "the exhale starts as soon as the inhale ends",
      back: "lost the rhythm? just come back to the light, it's not a mistake", palms: "palms — warmth? heaviness? a pulse?", quiet: "have the thoughts gone quiet?",
      lad: "two lights in one rhythm", faster: "a little faster · {n} a minute", resume: "come back to the light with a new breath",
      free1: "let the rhythm go — breathe as usual", free2: "how is ordinary breathing different from the even one?", free3: "open your eyes",
      after1: "the light stays by the water", sum: "{n} · {r} a minute", sumLad: "in step ≈ {p}% of the time", sumYou: "your rhythm ≈ {r} a minute", done: "done",
      today: "today, {t}", yesterday: "yesterday, {t}",
    },
    uk: {
      kicker: "дихання · рівний ритм", title: "Когерентне дихання", sub: "вогник на хвилях", scroll: "гортай униз",
      v1: "Сядь рівно, плечі м'які. Дихай носом.",
      v2: "Над водою вогник. Він піднімається — вдих. Опускається й торкається води — видих. Вдих і видих однакові, по 5–6 секунд, без пауз.",
      v3: "Тримай палець на воді, поки вдихаєш, відпусти на видих — поруч з'явиться твій світлячок. Коли ви в одному ритмі, два вогники стають одним.",
      v4: "Або поклади телефон на груди екраном угору й відкинься — він сам відчує, як піднімаються груди.",
      safe: "Дихай неглибоко, нічого не затримуй. Запаморочиться голова — ритм швидше; бракує повітря — вдихни глибше. При хворобах серця спитай лікаря.",
      tap: "Торкнися виділеного слова, щоб його змінити.",
      rateLead: "ритм", rate: "{n} за хвилину", phoneLead: "телефон", phone_hand: "у руці", phone_chest: "на грудях",
      eyesLead: "очі", eyes_open: "розплющені", eyes_closed: "заплющені",
      last: "минулого разу: {when} · {n} · {r} за хвилину",
      noise: "Наскільки неспокійна вода всередині зараз?", ready: "Коли будеш готовий — торкнися каменя.", start: "Почати",
      enter1: "сядь рівно, плечі м'які", enter2: "видихни один раз до кінця", enter3: "вогник прокидається над водою",
      chest1: "поклади телефон на груди екраном угору й відкинься", chestOk: "телефон відчуває твоє дихання", chestNo: "датчик мовчить — веди пальцем по воді",
      inhale: "вдих", exhale: "видих",
      g_in: "вогник піднімається — вдих носом", g_out: "опускається до води — видих",
      touch: "тримай палець на воді, поки вдихаєш, — твій світлячок піде за тобою",
      stream: "рівним струменем, без пауз", shallow: "неглибоко — повітря менше, ніж звичайно", turn: "видих починається одразу, як скінчився вдих",
      back: "збився — просто повернись до вогника, це не помилка", palms: "долоні — тепло? важкість? пульс?", quiet: "думки притихли?",
      lad: "два вогники в одному ритмі", faster: "ритм трохи швидше · {n} за хвилину", resume: "повернись до вогника з нового вдиху",
      free1: "відпусти ритм — дихай як звичайно", free2: "чим звичайне дихання відрізняється від рівного?", free3: "розплющ очі",
      after1: "вогник лишається біля води", sum: "{n} · {r} за хвилину", sumLad: "в ладу ≈ {p}% часу", sumYou: "твій ритм ≈ {r} за хвилину", done: "готово",
      today: "сьогодні, {t}", yesterday: "учора, {t}",
    },
    es: {
      kicker: "respiración · ritmo parejo", title: "Respiración coherente", sub: "una luz sobre el oleaje", scroll: "desliza hacia abajo",
      v1: "Siéntate erguido, hombros sueltos. Respira por la nariz.",
      v2: "Sobre el agua hay una luz. Sube — inhala. Baja y toca el agua — exhala. Inhalar y exhalar igual de largo, 5–6 segundos, sin pausas.",
      v3: "Deja un dedo en el agua mientras inhalas y levántalo al exhalar: aparece tu propia luciérnaga. Cuando compartís un ritmo, las dos luces se vuelven una.",
      v4: "O pon el teléfono sobre el pecho, pantalla arriba, y recuéstate: notará solo cómo sube el pecho.",
      safe: "Respira suave, no retengas nada. Si te mareas, ritmo más rápido; si falta aire, inhala más hondo. Con problemas de corazón, consulta a tu médico.",
      tap: "Toca una palabra resaltada para cambiarla.",
      rateLead: "ritmo", rate: "{n} por minuto", phoneLead: "teléfono", phone_hand: "en la mano", phone_chest: "sobre el pecho",
      eyesLead: "ojos", eyes_open: "abiertos", eyes_closed: "cerrados",
      last: "la última vez: {when} · {n} · {r} por minuto",
      noise: "¿Qué tan inquieta está el agua por dentro ahora?", ready: "Cuando estés listo, toca la piedra.", start: "Empezar",
      enter1: "siéntate erguido, hombros sueltos", enter2: "exhala una vez, hasta el final", enter3: "la luz despierta sobre el agua",
      chest1: "pon el teléfono sobre el pecho, pantalla arriba, y recuéstate", chestOk: "el teléfono siente tu respiración", chestNo: "el sensor calla — guía con un dedo en el agua",
      inhale: "inhala", exhale: "exhala",
      g_in: "la luz sube — inhala por la nariz", g_out: "baja hacia el agua — exhala",
      touch: "deja un dedo en el agua mientras inhalas — tu luciérnaga te seguirá",
      stream: "un chorro parejo, sin pausas", shallow: "suave — menos aire de lo habitual", turn: "la exhalación empieza en cuanto termina la inhalación",
      back: "¿perdiste el ritmo? vuelve a la luz, no es un error", palms: "las palmas — ¿calor? ¿peso? ¿pulso?", quiet: "¿se han calmado los pensamientos?",
      lad: "dos luces en un mismo ritmo", faster: "un poco más rápido · {n} por minuto", resume: "vuelve a la luz con una nueva inhalación",
      free1: "suelta el ritmo — respira como siempre", free2: "¿en qué se diferencia la respiración normal de la pareja?", free3: "abre los ojos",
      after1: "la luz se queda junto al agua", sum: "{n} · {r} por minuto", sumLad: "en sintonía ≈ {p}% del tiempo", sumYou: "tu ritmo ≈ {r} por minuto", done: "listo",
      today: "hoy, {t}", yesterday: "ayer, {t}",
    },
    fr: {
      kicker: "souffle · rythme régulier", title: "Cohérence cardiaque", sub: "une lumière sur la houle", scroll: "fais défiler",
      v1: "Assieds-toi droit, épaules souples. Respire par le nez.",
      v2: "Au-dessus de l'eau, une lumière. Elle monte — inspire. Elle descend et touche l'eau — expire. Inspiration et expiration égales, 5–6 secondes, sans pause.",
      v3: "Garde un doigt sur l'eau pendant l'inspiration, lève-le pour expirer : ta propre luciole apparaît. Quand vous partagez un rythme, les deux lumières n'en font qu'une.",
      v4: "Ou pose le téléphone sur ta poitrine, écran vers le haut, et allonge-toi : il sentira seul ta poitrine se soulever.",
      safe: "Respire légèrement, ne retiens rien. Tête qui tourne — rythme plus rapide ; manque d'air — inspire plus profond. En cas de maladie cardiaque, demande à ton médecin.",
      tap: "Touche un mot souligné pour le changer.",
      rateLead: "rythme", rate: "{n} par minute", phoneLead: "téléphone", phone_hand: "en main", phone_chest: "sur la poitrine",
      eyesLead: "yeux", eyes_open: "ouverts", eyes_closed: "fermés",
      last: "la dernière fois : {when} · {n} · {r} par minute",
      noise: "À quel point l'eau intérieure est-elle agitée maintenant ?", ready: "Quand tu es prêt, touche la pierre.", start: "Commencer",
      enter1: "assieds-toi droit, épaules souples", enter2: "expire une fois, jusqu'au bout", enter3: "la lumière s'éveille au-dessus de l'eau",
      chest1: "pose le téléphone sur ta poitrine, écran vers le haut, et allonge-toi", chestOk: "le téléphone sent ton souffle", chestNo: "le capteur se tait — guide avec un doigt sur l'eau",
      inhale: "inspire", exhale: "expire",
      g_in: "la lumière monte — inspire par le nez", g_out: "elle descend vers l'eau — expire",
      touch: "garde un doigt sur l'eau pendant l'inspiration — ta luciole te suivra",
      stream: "un filet régulier, sans pause", shallow: "léger — moins d'air que d'habitude", turn: "l'expiration commence dès que l'inspiration finit",
      back: "perdu le rythme ? reviens à la lumière, ce n'est pas une faute", palms: "les paumes — chaleur ? lourdeur ? pouls ?", quiet: "les pensées se sont-elles tues ?",
      lad: "deux lumières, un seul rythme", faster: "un peu plus vite · {n} par minute", resume: "reviens à la lumière avec une nouvelle inspiration",
      free1: "lâche le rythme — respire normalement", free2: "en quoi le souffle ordinaire diffère-t-il du souffle régulier ?", free3: "ouvre les yeux",
      after1: "la lumière reste près de l'eau", sum: "{n} · {r} par minute", sumLad: "en accord ≈ {p} % du temps", sumYou: "ton rythme ≈ {r} par minute", done: "terminé",
      today: "aujourd'hui, {t}", yesterday: "hier, {t}",
    },
    de: {
      kicker: "Atem · gleichmäßiger Rhythmus", title: "Kohärentes Atmen", sub: "ein Licht auf der Dünung", scroll: "nach unten scrollen",
      v1: "Sitz aufrecht, Schultern weich. Atme durch die Nase.",
      v2: "Über dem Wasser ist ein Licht. Es steigt — einatmen. Es sinkt und berührt das Wasser — ausatmen. Ein und aus gleich lang, je 5–6 Sekunden, ohne Pausen.",
      v3: "Halte beim Einatmen einen Finger auf dem Wasser, heb ihn zum Ausatmen — dein eigenes Glühwürmchen erscheint. Habt ihr einen Rhythmus, werden die zwei Lichter eins.",
      v4: "Oder leg das Handy mit dem Bildschirm nach oben auf die Brust und lehn dich zurück — es spürt selbst, wie sich die Brust hebt.",
      safe: "Atme leicht, halte nichts an. Schwindel — schnellerer Rhythmus; Lufthunger — tiefer einatmen, nicht durchhalten. Bei Herzerkrankungen frag deinen Arzt.",
      tap: "Tippe ein hervorgehobenes Wort an, um es zu ändern.",
      rateLead: "Rhythmus", rate: "{n} pro Minute", phoneLead: "Handy", phone_hand: "in der Hand", phone_chest: "auf der Brust",
      eyesLead: "Augen", eyes_open: "offen", eyes_closed: "geschlossen",
      last: "letztes Mal: {when} · {n} · {r} pro Minute",
      noise: "Wie unruhig ist das Wasser innen gerade?", ready: "Wenn du bereit bist, berühre den Stein.", start: "Beginnen",
      enter1: "sitz aufrecht, Schultern weich", enter2: "atme einmal ganz aus", enter3: "das Licht erwacht über dem Wasser",
      chest1: "leg das Handy mit dem Bildschirm nach oben auf die Brust und lehn dich zurück", chestOk: "das Handy spürt deinen Atem", chestNo: "der Sensor schweigt — führe mit dem Finger auf dem Wasser",
      inhale: "ein", exhale: "aus",
      g_in: "das Licht steigt — durch die Nase einatmen", g_out: "es sinkt zum Wasser — ausatmen",
      touch: "halte beim Einatmen einen Finger auf dem Wasser — dein Glühwürmchen folgt dir",
      stream: "ein gleichmäßiger Strom, ohne Pausen", shallow: "leicht — weniger Luft als sonst", turn: "das Ausatmen beginnt, sobald das Einatmen endet",
      back: "aus dem Takt? komm einfach zum Licht zurück, das ist kein Fehler", palms: "die Handflächen — Wärme? Schwere? Puls?", quiet: "sind die Gedanken still geworden?",
      lad: "zwei Lichter in einem Rhythmus", faster: "etwas schneller · {n} pro Minute", resume: "komm mit einem neuen Atemzug zum Licht zurück",
      free1: "lass den Rhythmus los — atme wie sonst", free2: "wie unterscheidet sich der normale Atem vom gleichmäßigen?", free3: "öffne die Augen",
      after1: "das Licht bleibt am Wasser", sum: "{n} · {r} pro Minute", sumLad: "im Einklang ≈ {p} % der Zeit", sumYou: "dein Rhythmus ≈ {r} pro Minute", done: "fertig",
      today: "heute, {t}", yesterday: "gestern, {t}",
    },
    th: {
      kicker: "ลมหายใจ · จังหวะสม่ำเสมอ", title: "การหายใจแบบโคฮีเรนต์", sub: "แสงบนคลื่นยาว", scroll: "เลื่อนลง",
      v1: "นั่งตัวตรง ไหล่ผ่อนคลาย หายใจทางจมูก",
      v2: "เหนือน้ำมีแสงดวงหนึ่ง มันลอยขึ้น — หายใจเข้า มันลดลงแตะน้ำ — หายใจออก เข้าและออกยาวเท่ากัน ราว 5–6 วินาที ไม่มีหยุด",
      v3: "วางนิ้วบนน้ำขณะหายใจเข้า ยกนิ้วเมื่อหายใจออก — หิ่งห้อยของคุณจะปรากฏข้างๆ เมื่อจังหวะตรงกัน แสงสองดวงจะรวมเป็นหนึ่ง",
      v4: "หรือวางโทรศัพท์บนอก หน้าจอหงายขึ้น แล้วเอนหลัง — มันจะรับรู้การขยับของอกเอง",
      safe: "หายใจเบาๆ ไม่กลั้นอะไร เวียนหัว — เร่งจังหวะขึ้น ขาดอากาศ — หายใจให้ลึกขึ้น อย่าฝืน หากมีโรคหัวใจ ปรึกษาแพทย์",
      tap: "แตะคำที่เน้นเพื่อเปลี่ยน",
      rateLead: "จังหวะ", rate: "{n} ครั้งต่อนาที", phoneLead: "โทรศัพท์", phone_hand: "ในมือ", phone_chest: "บนอก",
      eyesLead: "ตา", eyes_open: "ลืม", eyes_closed: "หลับ",
      last: "ครั้งก่อน: {when} · {n} · {r} ครั้งต่อนาที",
      noise: "ตอนนี้น้ำข้างในกระเพื่อมแค่ไหน?", ready: "เมื่อพร้อม แตะก้อนหิน", start: "เริ่ม",
      enter1: "นั่งตัวตรง ไหล่ผ่อนคลาย", enter2: "หายใจออกให้สุดหนึ่งครั้ง", enter3: "แสงตื่นขึ้นเหนือน้ำ",
      chest1: "วางโทรศัพท์บนอก หน้าจอหงาย แล้วเอนหลัง", chestOk: "โทรศัพท์รับรู้ลมหายใจของคุณ", chestNo: "เซ็นเซอร์เงียบ — ใช้นิ้วนำบนน้ำแทน",
      inhale: "เข้า", exhale: "ออก",
      g_in: "แสงลอยขึ้น — หายใจเข้าทางจมูก", g_out: "ลดลงสู่น้ำ — หายใจออก",
      touch: "วางนิ้วบนน้ำขณะหายใจเข้า — หิ่งห้อยของคุณจะตามไป",
      stream: "ลมสม่ำเสมอ ไม่มีหยุด", shallow: "เบาๆ — อากาศน้อยกว่าปกติ", turn: "หายใจออกทันทีที่หายใจเข้าจบ",
      back: "หลุดจังหวะ? กลับมาที่แสง ไม่ใช่ความผิด", palms: "ฝ่ามือ — อุ่น? หนัก? ชีพจร?", quiet: "ความคิดเงียบลงไหม?",
      lad: "แสงสองดวงในจังหวะเดียว", faster: "เร็วขึ้นเล็กน้อย · {n} ครั้งต่อนาที", resume: "กลับมาที่แสงด้วยลมหายใจใหม่",
      free1: "ปล่อยจังหวะ — หายใจตามปกติ", free2: "ลมหายใจปกติต่างจากลมหายใจสม่ำเสมออย่างไร?", free3: "ลืมตา",
      after1: "แสงยังอยู่ริมน้ำ", sum: "{n} · {r} ครั้งต่อนาที", sumLad: "จังหวะตรงกัน ≈ {p}% ของเวลา", sumYou: "จังหวะของคุณ ≈ {r} ครั้งต่อนาที", done: "เสร็จ",
      today: "วันนี้ {t}", yesterday: "เมื่อวาน {t}",
    },
    vi: {
      kicker: "hơi thở · nhịp đều", title: "Thở nhịp nhàng (coherent)", sub: "ánh đèn trên sóng lừng", scroll: "cuộn xuống",
      v1: "Ngồi thẳng, vai thả lỏng. Thở bằng mũi.",
      v2: "Trên mặt nước có một ánh đèn. Nó bay lên — hít vào. Nó hạ xuống chạm nước — thở ra. Hít và thở dài bằng nhau, 5–6 giây, không ngừng.",
      v3: "Đặt ngón tay lên mặt nước khi hít vào, nhấc lên khi thở ra — đom đóm của bạn sẽ hiện bên cạnh. Khi cùng một nhịp, hai ánh sáng hòa làm một.",
      v4: "Hoặc đặt điện thoại lên ngực, màn hình ngửa lên, rồi ngả lưng — nó tự cảm nhận ngực bạn nâng lên.",
      safe: "Thở nhẹ, không nín. Chóng mặt — nhịp nhanh hơn; thiếu khí — hít sâu hơn, đừng cố. Nếu có bệnh tim, hãy hỏi bác sĩ.",
      tap: "Chạm vào từ được tô sáng để đổi.",
      rateLead: "nhịp", rate: "{n} lần mỗi phút", phoneLead: "điện thoại", phone_hand: "trong tay", phone_chest: "trên ngực",
      eyesLead: "mắt", eyes_open: "mở", eyes_closed: "nhắm",
      last: "lần trước: {when} · {n} · {r} lần mỗi phút",
      noise: "Lúc này nước bên trong xao động đến đâu?", ready: "Khi sẵn sàng, hãy chạm vào hòn đá.", start: "Bắt đầu",
      enter1: "ngồi thẳng, vai thả lỏng", enter2: "thở ra một lần thật hết", enter3: "ánh đèn thức dậy trên mặt nước",
      chest1: "đặt điện thoại lên ngực, màn hình ngửa, rồi ngả lưng", chestOk: "điện thoại cảm nhận hơi thở của bạn", chestNo: "cảm biến im lặng — dẫn bằng ngón tay trên nước",
      inhale: "hít vào", exhale: "thở ra",
      g_in: "ánh đèn bay lên — hít vào bằng mũi", g_out: "hạ xuống mặt nước — thở ra",
      touch: "đặt ngón tay lên nước khi hít vào — đom đóm của bạn sẽ theo bạn",
      stream: "một dòng đều, không ngừng", shallow: "nhẹ thôi — ít khí hơn bình thường", turn: "thở ra ngay khi hít vào kết thúc",
      back: "lạc nhịp? cứ quay về với ánh đèn, không phải lỗi", palms: "lòng bàn tay — ấm? nặng? mạch đập?", quiet: "suy nghĩ đã lắng chưa?",
      lad: "hai ánh sáng chung một nhịp", faster: "nhanh hơn chút · {n} lần mỗi phút", resume: "quay về ánh đèn với hơi hít mới",
      free1: "buông nhịp — thở như thường", free2: "hơi thở thường khác hơi thở đều thế nào?", free3: "mở mắt ra",
      after1: "ánh đèn ở lại bên mặt nước", sum: "{n} · {r} lần mỗi phút", sumLad: "cùng nhịp ≈ {p}% thời gian", sumYou: "nhịp của bạn ≈ {r} lần mỗi phút", done: "xong",
      today: "hôm nay, {t}", yesterday: "hôm qua, {t}",
    },
  };

  const breathsWord = (lang, n) => {
    const slav = (one, few, many) => { const m10 = n % 10, m100 = n % 100; return `${n} ${m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many}`; };
    if (lang === "ru") return slav("вдох", "вдоха", "вдохов");
    if (lang === "uk") return slav("вдих", "вдихи", "вдихів");
    const w = { en: ["breath", "breaths"], es: ["respiración", "respiraciones"], fr: ["respiration", "respirations"], de: ["Atemzug", "Atemzüge"], th: ["ลมหายใจ", "ลมหายใจ"], vi: ["hơi thở", "hơi thở"], it: ["respiro", "respiri"], pt: ["respiração", "respirações"], tr: ["nefes", "nefes"], id: ["napas", "napas"], zh: ["次呼吸", "次呼吸"], ja: ["呼吸", "呼吸"], ko: ["번의 호흡", "번의 호흡"] }[lang] || ["breath", "breaths"];
    return `${n} ${n === 1 ? w[0] : w[1]}`;
  };
  const num = (lang, v) => { try { return v.toLocaleString(lang, { maximumFractionDigits: 1, minimumFractionDigits: v % 1 ? 1 : 0 }); } catch (_) { return String(v); } };

  /* ---------------- the chest: the phone lying on it tilts by a few hundredths of g with each breath.
   * Low-pass each axis, remove the slow drift, follow the axis that moves most. The signal is kept continuous
   * (not just turning points): it is correlated with the light's own rhythm to tell how much the two agree. */
  function chestSensor() {
    const C = { ok: false, n: 0, sig: 0, std: 0, still: false, offs: [] };
    let lp = null, base = null, last = null, jerk = 0, ax = 0;
    const vr = [0, 0, 0];
    C.feed = (x, y, z) => {
      if (x == null || !isFinite(x)) return;
      const a = [x, y, z];
      if (!lp) { lp = a.slice(); base = a.slice(); }
      if (last) jerk = jerk * 0.95 + Math.hypot(x - last[0], y - last[1], z - last[2]) * 0.05;
      last = a;
      for (let i = 0; i < 3; i++) {
        lp[i] += (a[i] - lp[i]) * 0.08;
        base[i] += (lp[i] - base[i]) * 0.0016; // ~10 s at 60 Hz: slower than a breath, faster than a slide
        const d = lp[i] - base[i];
        vr[i] = vr[i] * 0.997 + d * d * 0.003;
      }
      for (let i = 0; i < 3; i++) if (vr[i] > vr[ax] * 1.6) ax = i; // hysteresis: no flicker between axes
      C.sig = lp[ax] - base[ax];
      C.std = Math.sqrt(vr[ax]);
      C.still = jerk < 0.22; // a hand holding the phone shakes far more than a breathing chest
      C.n++;
      C.ok = C.n > 30;
    };
    C.start = () => {
      const h = (ev) => { const g = ev.accelerationIncludingGravity; if (g && g.x != null) C.feed(g.x, g.y, g.z); };
      window.addEventListener("devicemotion", h);
      C.offs.push(() => window.removeEventListener("devicemotion", h));
      const tg = window.Telegram && window.Telegram.WebApp;
      try {
        if (tg && tg.initData && tg.Accelerometer && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0")) {
          tg.Accelerometer.start({ refresh_rate: 60 }, () => {});
          const th = () => C.feed(tg.Accelerometer.x * 9.81, tg.Accelerometer.y * 9.81, tg.Accelerometer.z * 9.81);
          tg.onEvent("accelerometerChanged", th);
          C.offs.push(() => { try { tg.offEvent("accelerometerChanged", th); tg.Accelerometer.stop(); } catch (_) {} });
        }
      } catch (_) {}
    };
    C.stop = () => { C.offs.splice(0).forEach((f) => { try { f(); } catch (_) {} }); };
    return C;
  }
  function askMotion() {
    try {
      const DME = window.DeviceMotionEvent;
      if (DME && typeof DME.requestPermission === "function") DME.requestPermission().catch(() => {});
    } catch (_) {}
  }

  const STYLE = `
.rite-kg .kg-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-kg .kg-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-kg .kg-foot { position: relative; z-index: 4; }
.kg-say { position: fixed; left: 0; right: 0; z-index: 2; pointer-events: none; text-align: center; padding: 0 24px; }
.kg-say .s-a, .kg-say .s-u { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); white-space: nowrap; }
.kg-say .s-u { position: absolute; left: 0; right: 0; opacity: .3; transform: scaleY(-1); filter: url(#kv-wave) blur(1px); text-shadow: none;
  color: color-mix(in srgb, var(--ink) 55%, #2f6f86);
  -webkit-mask-image: linear-gradient(to top, transparent 0, #000 70%); mask-image: linear-gradient(to top, transparent 0, #000 70%); }
.kg-word .s-a, .kg-word .s-u { font-size: clamp(30px, 9vw, 40px); letter-spacing: .05em; font-weight: 400; }
.kg-line .s-a, .kg-line .s-u { font-size: clamp(17px, 4.9vw, 22px); white-space: normal; text-wrap: balance; }
.kg-line .s-u, .kg-word .s-u { display: none; }
.kg-hint { position: fixed; left: 0; right: 0; bottom: calc(112px + env(safe-area-inset-bottom)); z-index: 2; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.35), var(--shadow-text); transition: opacity 1s; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const D = window.DSMi18n.riteText(ID, TX, lang);
    const tx = (k, vars) => String(D[k] != null ? D[k] : (TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!document.getElementById("kg-style")) {
      const st = document.createElement("style");
      st.id = "kg-style";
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

    const history = ls.get("dsm_kg_v1", []);
    const last = history[history.length - 1];
    const cfg = Object.assign({ rate: 5.5, phone: "hand", eyes: false }, ls.get("dsm_kg_cfg", {}));
    if (!RATES.includes(cfg.rate)) cfg.rate = 5.5;
    if (!["hand", "chest"].includes(cfg.phone)) cfg.phone = "hand";
    const CYCLE = { rate: RATES, phone: ["hand", "chest"], eyes: [false, true] };
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_kg_demo", 0)) || 0; // recording aid: seconds for the whole session

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, flowT = 0, lineAt = {}, hiddenAt = 0, base = null;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    // the guide: a phase accumulator, so a rate change never makes the light jump
    let rate = cfg.rate, gPh = 0, gOn = false, gAmp = 0, G = 0, cycles = 0, half = "in", tickNext = 0;
    // you: the firefly
    let mode = "none", fingerDown = false, pid = null, downAt = 0, upAt = 0, L = 0, lastInput = -99, fly = 0;
    let sync = 0, ladSaid = false, touchSaid = false, shortRow = 0, inLadT = 0, measuredT = 0;
    const presses = [];
    let chest = null, chestSaid = false, chestCheckAt = 0, chestSign = 1;
    const buf = []; let bufT = 0, corrT = 0; // chest signal vs the guide, sampled at 10 Hz
    let orbY = Y0, glow = 0, core = 0, touchedAt = -9;

    scr.classList.add("rite", "rite-kg");
    scr.insertAdjacentHTML("beforeend", `
      <div class="kg-top layer">
        <div class="kg-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer kg-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".kg-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html) => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const word = mk("kg-say kg-word", `<div class="s-a"></div><div class="s-u" aria-hidden="true"></div>`);
    const line = mk("kg-say kg-line", `<div class="s-a"></div><div class="s-u" aria-hidden="true"></div>`);
    const hint = mk("kg-hint");

    // words stand in the sky; the light lives below the horizon, so the sky is free for them
    function place() {
      const hy = W.horizonY();
      const wy = clamp(hy - 150, 76, window.innerHeight * 0.4);
      word.style.top = `${wy}px`;
      word.querySelector(".s-u").style.top = `${hy - wy + 2}px`;
      const ly = Math.max(wy + 64, hy - 58);
      line.style.top = `${ly}px`;
    }
    function surface(el, text) {
      const a = el.querySelector(".s-a"), u = el.querySelector(".s-u");
      text = text || "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      const show = () => {
        a.textContent = text; u.textContent = text;
        if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 1100, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
      if (!a.textContent || !el.animate) { show(); return; }
      const out = el.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-14px) scale(1.03)", filter: "blur(6px)" }], { duration: 620, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => { if (!alive) return; out.cancel(); show(); };
    }
    function setHint(text, sec) {
      if (hint.dataset.t === (text || "")) return;
      hint.dataset.t = text || "";
      hint.style.opacity = "0";
      setTimeout(() => { if (!alive) return; hint.textContent = text || ""; hint.style.opacity = text ? "1" : "0"; }, hint.textContent ? 700 : 0);
      if (text && sec) later(sec, () => hint.dataset.t === text && setHint(""));
    }
    function say(text, sec) {
      surface(line, text);
      if (sec) later(sec, () => { if (line.dataset.t === text) surface(line, ""); });
    }

    /* ---------------- sound: only the soft breath, following the light */
    function breath(inhale, dur) {
      if (!(ctx.soundOn() && AC && AC.playBreath)) return;
      AC.playBreath(inhale ? { inhale: true, dur, level: 0.22, warmth: 0.6, fill: 0.9 } : { inhale: false, dur, level: 0.24, warmth: 0.62, even: true, fill: 0.92 });
    }

    /* ---------------- the opening: the technique rises out of the lake (as in the other breath stories) */
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    function optWord(key) {
      const v = cfg[key];
      const label = key === "rate" ? tx("rate", { n: num(lang, v) }) : key === "phone" ? tx(`phone_${v}`) : tx(v ? "eyes_closed" : "eyes_open");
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
        ${v("", `<p>${esc(typo(tx("v4")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(tx("safe")))}</p>`)}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${esc(tx("rateLead"))} ${optWord("rate")} · ${esc(tx("phoneLead"))} ${optWord("phone")} · ${esc(tx("eyesLead"))} ${optWord("eyes")}</p>`)}
        ${last ? v("", `<p class="wv-quiet">${esc(tx("last", { when: whenText(last.ts), n: breathsWord(lang, last.breaths || 0), r: num(lang, last.rate || 5.5) }))}</p>`) : ""}
        ${v("wv-noise", `<p>${esc(typo(tx("noise")))}</p><div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        if (k === "phone" && cfg.phone === "chest") askMotion(); // iOS asks inside a real tap
        ls.set("dsm_kg_cfg", cfg);
        SN.haptic("select");
        const tmp = document.createElement("div");
        tmp.innerHTML = optWord(k);
        b.innerHTML = tmp.firstChild.innerHTML;
        syncUnder(b.closest(".wv"));
        if (b.animate) b.animate([{ opacity: 0.2, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 420 });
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
      const go = ctx.stoneEl({ seed: 1811, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- timing (catalog: in 30 s · rhythm 2 min · even flow 2 min · out 30 s), fitted to the step */
    function makePlan() {
      const total = demo || ctx.stepSec || 300;
      const k = total / 300;
      const enter = total <= 200 ? Math.max(12, 20 * k) : 30 * Math.min(1, k);
      const exit = total <= 200 ? Math.max(12, 20 * k) : 30 * Math.min(1, k);
      const flow = Math.max(demo ? 20 : 60, total - enter - exit);
      return { total, enter, exit, flow };
    }

    /* ---------------- flow */
    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      rate = cfg.rate;
      if (cfg.eyes) ctx.setEyes(true);
      document.documentElement.dataset.riteTap = "1";
      AMB.duck(0.45);
      const P = W.params;
      const pick = (k, d) => (P[k + "T"] != null ? P[k + "T"] : P[k] != null ? P[k] : d);
      base = { chop: clamp(pick("chop", 0.5), 0.2, 1.3), wind: clamp(pick("wind", 0.3), 0.1, 1), mist: clamp(pick("mist", 0.1), 0, 0.6), camH: pick("camH", 1.5) };
      W.params.flyCol = [0.72, 0.94, 1.0];
      if (cfg.phone === "chest") {
        askMotion();
        chest = chestSensor();
        chest.start();
        mode = "chest";
      }
      ctx.track("kg_start", { rate: cfg.rate, phone: cfg.phone, eyes: cfg.eyes ? 1 : 0, program: inProgram ? 1 : 0 });
      setTimeout(() => { if (alive) toEnter(); }, 900);
    }
    function setPhase(p) { phase = p; e = 0; }
    function toEnter() {
      setPhase("enter");
      place();
      say(tx(mode === "chest" ? "chest1" : "enter1"));
      later(plan.enter * 0.36, () => phase === "enter" && say(tx("enter2")));
      later(plan.enter * 0.68, () => phase === "enter" && say(tx("enter3")));
    }
    const halfDur = () => 30 / rate; // seconds of one half (inhale or exhale)
    function toFlow() {
      setPhase("flow");
      gOn = true; gPh = 0; half = "in";
      say("");
      onHalf("in");
    }
    // the light turns: at the water (→ inhale) or at the top (→ exhale)
    function onHalf(h) {
      half = h;
      const d = halfDur();
      if (h === "in") {
        if (phase === "flow") { cycles++; ui.round.textContent = `${breathsWord(lang, cycles)} · ${tx("rate", { n: num(lang, rate) })}`; }
        surface(word, tx("inhale"));
        if (cycles <= 2 && phase === "flow") say(tx("g_in"));
        breath(true, d * 0.96);
        SN.haptic("soft");
        tickNext = 0.9;
      } else {
        surface(word, tx("exhale"));
        if (cycles <= 2 && phase === "flow") say(tx("g_out"));
        else if (line.dataset.t === tx("g_in") || line.dataset.t === tx("g_out")) say("");
        breath(false, d * 0.98);
        SN.haptic("light");
        tickNext = 0.35;
      }
      if (phase === "flow") guidance();
    }
    function guidance() {
      const u = flowT / plan.flow;
      const once = (k, at, sec) => { if (!lineAt[k] && u >= at) { lineAt[k] = 1; say(tx(k), sec || halfDur() * 1.8); return true; } return false; };
      if (cycles === 3 && mode === "none" && !touchSaid && !inProgram) { touchSaid = true; setHint(tx("touch"), 10); return; }
      if (cycles <= 2) return;
      if (once("stream", 0.08)) return;
      if (once("shallow", 0.2)) return;
      if (once("turn", 0.34)) return;
      if (once("back", 0.52)) return;
      if (once("palms", 0.68)) return;
      once("quiet", 0.84);
    }
    function toRelease() {
      setPhase("release");
      gOn = false;
      surface(word, "");
      ui.round.textContent = "";
      setHint("");
      say(tx("free1"));
      later(plan.exit * 0.36, () => phase === "release" && say(tx("free2")));
      later(plan.exit * 0.72, () => { if (phase !== "release") return; say(tx("free3")); if (document.documentElement.dataset.blackout === "true") ctx.setEyes(false); });
    }
    const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
    function toAfter() {
      setPhase("after");
      const pct = measuredT > 20 ? Math.round((inLadT / measuredT) * 100) : null;
      let you = null;
      if (presses.length >= 4) { const iv = presses.slice(1).map((x, i) => x - presses[i]).filter((d) => d > 4 && d < 30); if (iv.length >= 3) you = 60 / avg(iv.slice(-8)); }
      say(tx("after1"));
      later(5, () => phase === "after" && say(tx("sum", { n: breathsWord(lang, cycles), r: num(lang, rate) })));
      const own = pct != null ? tx("sumLad", { p: pct }) : you ? tx("sumYou", { r: num(lang, Math.round(you * 10) / 10) }) : "";
      if (own) later(11, () => phase === "after" && say(own));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), breaths: cycles, rate, phone: mode, lad: pct, you: you ? +you.toFixed(1) : null, program: inProgram ? 1 : 0 });
      ls.set("dsm_kg_v1", history.slice(-60));
      ctx.track("kg_done", { breaths: cycles, rate, mode, lad: pct == null ? -1 : pct });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 1812, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- you: the finger (held = inhale, lifted = exhale) */
    // how far a moment is from the light's nearest turn of a kind (seconds, signed)
    function offsetTo(kind) {
      const C = 60 / rate, t = gPh * C; // seconds into the current cycle
      const at = kind === "in" ? 0 : C / 2;
      let d = t - at;
      if (d > C / 2) d -= C;
      if (d < -C / 2) d += C;
      return d;
    }
    function score(d) {
      const s = Math.exp(-Math.pow(d / 1.1, 2));
      sync = lerp(sync, s, 0.35);
    }
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".kg-top, .kg-foot, .stone, button, a, input, .whm-verses");
    const onDown = (ev) => {
      if (!alive || pid != null || skip(ev)) return;
      if (!["enter", "flow", "release"].includes(phase)) return;
      pid = ev.pointerId;
      fingerDown = true;
      if (mode !== "chest" || !(chest && chest.ok && chest.still)) mode = "touch";
      lastInput = clock;
      const wp = W.screenToWater(ev.clientX, Math.max(ev.clientY, W.horizonY() + 14));
      if (wp) W.ripple(wp[0], wp[1], 0.3);
      if (window.DSMTouch) { try { window.DSMTouch.tap("water"); } catch (_) {} }
      if (hint.dataset.t === tx("touch")) setHint("");
      if (phase === "flow" && gOn) {
        score(offsetTo("in"));
        // the exhale that just ended (release → press): short ones in a row make the rhythm a step faster
        if (upAt > 0) {
          const ex = clock - upAt;
          if (ex < halfDur() * 0.72 && ex > 0.8) shortRow++; else shortRow = 0;
          if (shortRow >= 3) faster();
        }
        presses.push(clock);
      }
      downAt = clock;
    };
    const onUp = (ev) => {
      if (ev.pointerId !== pid) return;
      pid = null;
      fingerDown = false;
      lastInput = clock;
      upAt = clock;
      if (phase === "flow" && gOn) score(offsetTo("ex"));
    };
    function faster() {
      shortRow = 0;
      const i = FASTER.indexOf(rate);
      if (i < 0 || i >= FASTER.length - 1) return;
      rate = FASTER[i + 1];
      setHint(tx("faster", { n: num(lang, rate) }), 6);
      ctx.track("kg_faster", { rate });
    }
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    const onResize = () => place();
    window.addEventListener("resize", onResize);

    // folded away or the screen locked: the breath sound stops; back again, the light simply carries on
    const onVis = () => {
      if (document.hidden) { hiddenAt = Date.now(); if (AC && AC.stopBreathGlide) AC.stopBreathGlide(); return; }
      if (!hiddenAt) return;
      const away = (Date.now() - hiddenAt) / 1000;
      hiddenAt = 0;
      if (away > 1.5 && phase === "flow") { pid = null; fingerDown = false; setHint(tx("resume"), 4); }
    };
    document.addEventListener("visibilitychange", onVis);

    const timers = [];
    function later(sec, fn) { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); timers.push(id); return id; }

    /* ---------------- the chest signal against the light's rhythm (Pearson r, best lag 0…1.5 s) */
    function chestCorr() {
      if (buf.length < 80) return null;
      const n = buf.length;
      let best = 0, bestR = 0;
      for (let lag = 0; lag <= 15; lag += 3) {
        let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, m = 0;
        for (let i = lag; i < n; i++) {
          const x = buf[i][0], y = buf[i - lag][1];
          sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; m++;
        }
        const vx = sxx - (sx * sx) / m, vy = syy - (sy * sy) / m;
        if (vx <= 1e-12 || vy <= 1e-9) continue;
        const r = (sxy - (sx * sy) / m) / Math.sqrt(vx * vy);
        if (Math.abs(r) > Math.abs(bestR)) { bestR = r; best = lag; }
      }
      return { r: bestR, lag: best / 10 };
    }

    /* ---------------- per-frame nature */
    const P = W.params;
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.1, dt0);
      clock += dt;
      if (waveT && Math.floor(clock * 30) % 2 === 0) waveT.setAttribute("baseFrequency", `${(0.01 + Math.sin(clock * 0.7) * 0.002).toFixed(4)} ${(0.08 + Math.sin(clock * 1.1) * 0.015).toFixed(4)}`);
      word.querySelector(".s-u").style.transform = `scaleY(-1) translateX(${(Math.sin(clock * 1.2) * 2).toFixed(2)}px)`;
      if (phase === "setup") { styleVerses(dt); return; }
      if (!plan) return;
      e += dt;
      if (phase !== "after") ctx.addTime(dt);
      place();

      // the guide: phase 0…1 over a cycle; G = 0 at the water, 1 at the top (a smooth cosine, no corners)
      if (gOn) {
        const prev = gPh;
        gPh += dt * rate / 60;
        if (prev < 0.5 && gPh >= 0.5) onHalf("ex");
        if (gPh >= 1) { gPh -= 1; onHalf("in"); }
        gAmp = lerp(gAmp, 1, dt * 0.8);
        // the pulse in the hand: ticks quicken up the inhale, thin out down the exhale
        tickNext -= dt;
        if (tickNext <= 0) {
          const u = half === "in" ? gPh / 0.5 : (gPh - 0.5) / 0.5;
          SN.haptic(half === "in" && u > 0.6 ? "light" : "soft");
          tickNext = half === "in" ? lerp(0.9, 0.4, u) : lerp(0.4, 1.2, u);
          if ((half === "in" && u > 0.93) || (half === "ex" && u > 0.9)) tickNext = 9;
        }
      } else {
        gAmp = lerp(gAmp, 0, dt * (phase === "release" || phase === "after" ? 0.5 : 2));
      }
      const target = 0.5 - 0.5 * Math.cos(2 * Math.PI * gPh);
      G = gOn ? target * gAmp : G * (1 - dt * 0.5);
      // enter: the light wakes on the water and breathes very slightly
      const wake = phase === "enter" ? clamp01(e / (plan.enter * 0.75)) : 1;
      const restY = phase === "enter" ? Y0 + 0.05 * (0.5 - 0.5 * Math.cos(clock * 0.9)) : Y0;
      orbY = lerp(restY, Y1, G);
      // touching the water: a ring goes out
      if (gOn && G < 0.015 && clock - touchedAt > 3) { touchedAt = clock; W.ripple(0, Z, 0.55 + 0.25 * gAmp); }

      // you
      const C = halfDur();
      if (mode === "touch") {
        const tau = C / 2.4;
        L += ((fingerDown ? 1 : 0) - L) * (1 - Math.exp(-dt / tau));
      } else if (mode === "chest" && chest) {
        if (!chestSaid && e > 6 && (phase === "enter" || phase === "flow")) {
          if (chest.ok && chest.still) { chestSaid = true; setHint(tx("chestOk"), 5); }
          else if (e > 12 && !chest.ok) { chestSaid = true; setHint(tx("chestNo"), 7); mode = "none"; chest.stop(); chest = null; }
        }
        if (chest && chest.ok) {
          bufT += dt;
          if (bufT >= 0.1) {
            bufT = 0;
            buf.push([chest.sig, gOn ? target : 0.5]);
            if (buf.length > 200) buf.shift();
          }
          corrT += dt;
          if (corrT > 0.5 && gOn) {
            corrT = 0;
            const c = chestCorr();
            if (c && chest.still) { chestSign = c.r >= 0 ? 1 : -1; sync = lerp(sync, clamp01((Math.abs(c.r) - 0.25) / 0.6), 0.3); }
            else if (!chest.still) sync = lerp(sync, 0, 0.2);
          }
          const lv = chest.std > 1e-4 ? 0.5 + (chestSign * chest.sig) / (2.4 * chest.std) : 0.5;
          L = lerp(L, clamp01(lv), 1 - Math.exp(-dt / 0.5));
          if (chest.still) lastInput = clock;
        }
      }
      const active = mode !== "none" && clock - lastInput < Math.max(8, C * 2.4);
      if (!active && phase === "flow") sync = lerp(sync, 0, dt * 0.15);
      fly = lerp(fly, active && phase !== "after" ? 1 : 0, dt * 1.2);
      if (phase === "flow" && active) { measuredT += dt; if (sync > 0.62) inLadT += dt; }
      if (sync > 0.75 && !ladSaid && phase === "flow" && cycles > 3) { ladSaid = true; setHint(tx("lad"), 6); }

      // the lights: warm guide, cool firefly beside it; in step they become one with a white core
      glow = lerp(glow, phase === "after" ? 0.4 : 0.55 + 0.25 * G, dt * 1.5);
      core = lerp(core, fly * clamp01((sync - 0.45) / 0.4), dt * 0.9);
      const orbI = wake * glow * (1 + core * 0.45);
      const warm = [1, 0.84 + core * 0.1, 0.62 + core * 0.26];
      W.snap("orb", [0, orbY, Z, 0.11 + G * 0.02]);
      W.snap("orbCol", [warm[0], warm[1], warm[2], orbI]);
      P.orbGlint = wake * (0.55 + 0.5 * G + core * 0.8);
      const apart = 1 - clamp01((sync - 0.35) / 0.5);
      const fy = lerp(Y0, Y1, L);
      W.snap("fly", [0.18 + apart * 0.75, fy + 0.02, Z - 0.4, fly * (1.7 - core * 1.1)]);

      // the view lifts a little with the inhale, like a long swell passing under you
      if (!reduce) W.snap("camH", base.camH + (G - 0.5) * 0.07 * gAmp);
      // the place calms over the session; the real day stays
      const prog = phase === "flow" ? clamp01(flowT / plan.flow) : phase === "enter" ? 0 : 1;
      const calm = ease(Math.min(1, prog * 1.2 + core * 0.2));
      W.set("chop", lerp(base.chop, 0.06, calm));
      W.set("wind", lerp(base.wind, 0.04, calm));
      W.set("mist", lerp(base.mist, Math.min(base.mist, 0.05), calm));
      W.set("rain", 0); W.set("snow", 0);
      AMB.duck(0.45 + prog * 0.25);

      if (phase === "enter") {
        if (e >= plan.enter) toFlow();
      } else if (phase === "flow") {
        flowT += dt;
        // the flow ends when the light is back on the water (after a whole exhale)
        if (flowT >= plan.flow && half === "ex" && gPh > 0.97) toRelease();
        else if (flowT >= plan.flow + 60 / rate + 1) toRelease();
      } else if (phase === "release") {
        if (e >= plan.exit) { say(""); toAfter(); }
      }
    };
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.dataset.riteTap = "";
      if (chest) chest.stop();
      [word, line, hint].forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.snap("orbCol", [1, 0.86, 0.66, 0]);
      P.orbGlint = 0;
      W.snap("fly", [0, 1.1, 6, 0]);
      if (base) W.set("camH", base.camH);
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }
    renderSetup();
    // test hook: lets a recording step through the story and feed a chest signal without a phone
    return {
      destroy: cleanup,
      _debug: () => ({ phase, e, gPh, G, rate, cycles, flowT, plan, mode, L, sync, core, fly, inLadT, measuredT }),
      _chest: (x, y, z) => { if (!chest) { chest = chestSensor(); mode = "chest"; } chest.feed(x, y, z); },
    };
  });
})();
