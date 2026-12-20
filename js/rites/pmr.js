/* Rite: progressive muscle relaxation — «Камень в ладони» (catalog: progressivnaya-relaksaciya).
 * Jacobson's method as a place: the lake in front of you is your body lying down (as in the body scan:
 * the water at your feet on the screen is the head, the far water toward the horizon is the feet; right is right).
 * For each muscle group a river stone surfaces where that part of the body lies (two stones for the paired limbs).
 *   inhale + tense  = a finger held anywhere on the water: the stone is pressed into the water, it trembles
 *                     (as a contracted muscle does), the lake holds still and cools, the ticks quicken
 *   exhale + let go = the finger leaves: the stone drops under the water at once — a plop, rings, a long out-breath
 *   observe         = 20–30 s: warm light spreads where the stone sank, a warm glint stays there under the water
 * Ten groups (or six in the 5-minute version) leave a constellation of warmth in the shape of a lying body.
 * Eyes closed: the whole screen is the touch surface; sound and vibration lead. Not touching — the story leads
 * itself (the stone is pressed and dropped on the breath). No windows: lines rise out of the water; one stone to
 * begin and one to end; the exit runs exactly once. */
(function () {
  "use strict";
  const ID = "progressivnaya-relaksaciya";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const LENS = [8, 5];

  /* ---------------- muscle groups: where they lie on the lake (u: 0 head … 1 feet; s: lateral), how heavy the stone is */
  const G = {
    hands:     { u: 0.5,  s: 0.62, pair: true,  mass: 0.32, min: "granite" },
    forearms:  { u: 0.36, s: 0.56, pair: true,  mass: 0.42, min: "river" },
    shoulders: { u: 0.13, s: 0.36, pair: true,  mass: 0.6,  min: "slate" },
    face:      { u: 0.0,  s: 0,    pair: false, mass: 0.5,  min: "quartz" },
    neck:      { u: 0.07, s: 0,    pair: false, mass: 0.42, min: "sandstone" },
    belly:     { u: 0.34, s: 0,    pair: false, mass: 0.78, min: "basalt" },
    glutes:    { u: 0.52, s: 0,    pair: false, mass: 0.88, min: "river" },
    thighs:    { u: 0.66, s: 0.2,  pair: true,  mass: 0.82, min: "granite" },
    shins:     { u: 0.84, s: 0.19, pair: true,  mass: 0.6,  min: "slate" },
    feet:      { u: 0.98, s: 0.18, pair: true,  mass: 0.4,  min: "sandstone" },
    // merged groups of the 5-minute version
    arms:      { u: 0.42, s: 0.6,  pair: true,  mass: 0.5,  min: "river" },
    head:      { u: 0.03, s: 0,    pair: false, mass: 0.55, min: "quartz" },
    hips:      { u: 0.58, s: 0.12, pair: true,  mass: 0.9,  min: "granite" },
    legs:      { u: 0.9,  s: 0.19, pair: true,  mass: 0.6,  min: "slate" },
  };
  const PLAN = {
    8: ["hands", "forearms", "shoulders", "face", "neck", "belly", "glutes", "thighs", "shins", "feet"],
    5: ["arms", "shoulders", "head", "belly", "hips", "legs"],
  };

  /* ---------------- words (ru/en first-class; every interface language; missing keys fall back to English) */
  const WORDS = {
    ru: {
      "rite.progressivnaya-relaksaciya": "Прогрессивная релаксация", "pmr.kicker": "Живой сюжет · тело",
      "pmr.vs.sub": "Сожми — и отпусти в воду.",
      "pmr.vs.how": "Ляг или сядь с опорой. Из воды по очереди поднимаются камни: кисти, плечи, лицо, живот, ноги.",
      "pmr.vs.hold": "Вдох — напряги эти мышцы и держи палец на воде. Камень вдавливается и дрожит, вибрация нарастает. 5–7 секунд.",
      "pmr.vs.drop": "Выдох — разом отпусти и палец, и мышцы. Камень уходит под воду. Полминуты просто замечай: тепло, тяжесть, покалывание.",
      "pmr.vs.eyes": "Глаза можно закрыть: палец работает в любом месте экрана, ведут звук и вибрация. Не касаешься — поведу сам.",
      "pmr.vs.stop": "Напрягай примерно вполсилы. Острая или нарастающая боль — сразу отпусти; травмированную зону проходи только мысленно.",
      "pmr.o.lead": "Длительность", "pmr.o.len": "{n} мин", "pmr.start": "Взять камень",
      "pmr.w.enter": "Устройся", "pmr.h.enter1": "Ляг или сядь с опорой. Ладони вверх",
      "pmr.h.enter2": "Два обычных вдоха и выдоха", "pmr.h.enter3": "Где в теле уже есть зажим? Просто заметь",
      "pmr.p.hold": "вдох — напряги и держи палец", "pmr.p.hold2": "вдох — напряги",
      "pmr.p.release": "Отпусти", "pmr.p.out": "на выдохе — разом",
      "pmr.p.tap": "держи палец, пока мышцы напряжены", "pmr.p.auto": "не касаешься — веду сам, дыши со мной",
      "pmr.p.long": "хватит — отпусти на выдохе",
      "pmr.n.look": "просто смотри, без оценки", "pmr.n.cmp": "сравни с соседней зоной: где мягче?",
      "pmr.g.hands": "Кисти", "pmr.how.hands": "сожми кулаки", "pmr.note.hands": "тепло, покалывание, тяжесть в ладонях",
      "pmr.g.forearms": "Предплечья", "pmr.how.forearms": "согни запястья к себе, напряги предплечья", "pmr.note.forearms": "предплечья и кисти — тяжелее?",
      "pmr.g.shoulders": "Плечи", "pmr.how.shoulders": "подтяни плечи к ушам", "pmr.note.shoulders": "плечи опускаются ниже, чем были",
      "pmr.g.face": "Лицо", "pmr.how.face": "зажмурься и сморщи всё лицо", "pmr.note.face": "лоб, веки, щёки — что стало мягче",
      "pmr.g.neck": "Шея", "pmr.how.neck": "мягко прижми подбородок к груди", "pmr.note.neck": "горло и затылок",
      "pmr.g.belly": "Живот", "pmr.how.belly": "слегка втяни и напряги живот", "pmr.note.belly": "дыхание свободно ходит в животе",
      "pmr.g.glutes": "Ягодицы", "pmr.how.glutes": "сожми ягодицы", "pmr.note.glutes": "таз и поясница",
      "pmr.g.thighs": "Бёдра", "pmr.how.thighs": "напряги бёдра, не отрывая ноги от опоры", "pmr.note.thighs": "тяжесть ног",
      "pmr.g.shins": "Голени", "pmr.how.shins": "потяни носки на себя, напряги икры", "pmr.note.shins": "икры — тепло, тяжесть",
      "pmr.g.feet": "Стопы", "pmr.how.feet": "вытяни носки вперёд, напряги стопы", "pmr.note.feet": "стопы и пальцы",
      "pmr.g.arms": "Руки", "pmr.how.arms": "сожми кулаки и напряги предплечья", "pmr.note.arms": "тепло, тяжесть, покалывание в руках",
      "pmr.g.head": "Лицо и шея", "pmr.how.head": "зажмурься, подбородок к груди", "pmr.note.head": "лоб, веки, челюсть, затылок",
      "pmr.g.hips": "Таз и бёдра", "pmr.how.hips": "сожми ягодицы и бёдра", "pmr.note.hips": "таз, поясница, тяжесть ног",
      "pmr.g.legs": "Голени и стопы", "pmr.how.legs": "носки на себя, напряги икры и стопы", "pmr.note.legs": "икры, стопы, пальцы",
      "pmr.w.all": "Всё тело", "pmr.h.all1": "Сверху вниз: кисти, плечи, лицо, живот, ноги",
      "pmr.h.all2": "Где осталось напряжение? Доотдай его на выдохе",
      "pmr.w.in": "Глубокий вдох…", "pmr.w.outb": "…и медленный выдох", "pmr.w.lie": "Полежи ещё", "pmr.h.lie": "Открой глаза, когда захочется. Не спеши",
      "pmr.w.after": "Тяжелее и тише", "pmr.h.after": "Плечи ниже, чем в начале? Просто заметь — даже маленькая разница и есть результат.",
      "pmr.step": "{i} из {n}", "pmr.done": "Готово",
    },
    en: {
      "rite.progressivnaya-relaksaciya": "Progressive relaxation", "pmr.kicker": "Living story · body",
      "pmr.vs.sub": "Clench — and let it go into the water.",
      "pmr.vs.how": "Lie down or sit with support. Stones rise from the water one by one: hands, shoulders, face, belly, legs.",
      "pmr.vs.hold": "Breathe in — tense those muscles and keep a finger on the water. The stone is pressed down and trembles, the vibration grows. 5–7 seconds.",
      "pmr.vs.drop": "Breathe out — let go of the finger and the muscles at once. The stone sinks. For half a minute just notice: warmth, heaviness, tingling.",
      "pmr.vs.eyes": "You can close your eyes: a finger works anywhere on the screen, sound and vibration lead. Not touching — I'll lead.",
      "pmr.vs.stop": "Tense at about half strength. Sharp or growing pain — let go at once; go through an injured area only in your mind.",
      "pmr.o.lead": "Length", "pmr.o.len": "{n} min", "pmr.start": "Take a stone",
      "pmr.w.enter": "Settle in", "pmr.h.enter1": "Lie down or sit with support. Palms up",
      "pmr.h.enter2": "Two ordinary breaths in and out", "pmr.h.enter3": "Where is the body already holding? Just notice",
      "pmr.p.hold": "breathe in — tense and hold a finger down", "pmr.p.hold2": "breathe in — tense",
      "pmr.p.release": "Let go", "pmr.p.out": "on the out-breath — all at once",
      "pmr.p.tap": "keep the finger down while the muscles are tense", "pmr.p.auto": "not touching — I'll lead, breathe with me",
      "pmr.p.long": "enough — let go on the out-breath",
      "pmr.n.look": "just watch, no judging", "pmr.n.cmp": "compare with the area next to it: which is softer?",
      "pmr.g.hands": "Hands", "pmr.how.hands": "make fists", "pmr.note.hands": "warmth, tingling, heaviness in the palms",
      "pmr.g.forearms": "Forearms", "pmr.how.forearms": "bend the wrists in, tense the forearms", "pmr.note.forearms": "forearms and hands — heavier?",
      "pmr.g.shoulders": "Shoulders", "pmr.how.shoulders": "pull the shoulders up to the ears", "pmr.note.shoulders": "the shoulders settle lower than before",
      "pmr.g.face": "Face", "pmr.how.face": "squeeze the eyes shut, scrunch the whole face", "pmr.note.face": "forehead, eyelids, cheeks — what softened",
      "pmr.g.neck": "Neck", "pmr.how.neck": "gently press the chin to the chest", "pmr.note.neck": "throat and the back of the head",
      "pmr.g.belly": "Belly", "pmr.how.belly": "draw the belly in a little and tense it", "pmr.note.belly": "the breath moves freely in the belly",
      "pmr.g.glutes": "Glutes", "pmr.how.glutes": "squeeze the buttocks", "pmr.note.glutes": "pelvis and lower back",
      "pmr.g.thighs": "Thighs", "pmr.how.thighs": "tense the thighs, legs stay on the support", "pmr.note.thighs": "the weight of the legs",
      "pmr.g.shins": "Calves", "pmr.how.shins": "pull the toes toward you, tense the calves", "pmr.note.shins": "calves — warmth, weight",
      "pmr.g.feet": "Feet", "pmr.how.feet": "point the toes, tense the feet", "pmr.note.feet": "feet and toes",
      "pmr.g.arms": "Arms", "pmr.how.arms": "make fists and tense the forearms", "pmr.note.arms": "warmth, weight, tingling in the arms",
      "pmr.g.head": "Face and neck", "pmr.how.head": "squeeze the eyes, chin to the chest", "pmr.note.head": "forehead, eyelids, jaw, back of the head",
      "pmr.g.hips": "Hips and thighs", "pmr.how.hips": "squeeze the buttocks and thighs", "pmr.note.hips": "pelvis, lower back, heavy legs",
      "pmr.g.legs": "Calves and feet", "pmr.how.legs": "toes toward you, tense calves and feet", "pmr.note.legs": "calves, feet, toes",
      "pmr.w.all": "The whole body", "pmr.h.all1": "From the top down: hands, shoulders, face, belly, legs",
      "pmr.h.all2": "Where is tension left? Give it away on the out-breath",
      "pmr.w.in": "A deep breath in…", "pmr.w.outb": "…and a slow breath out", "pmr.w.lie": "Stay a little longer", "pmr.h.lie": "Open your eyes when you want to. No hurry",
      "pmr.w.after": "Heavier and quieter", "pmr.h.after": "Shoulders lower than at the start? Just notice — even a small difference is the result.",
      "pmr.step": "{i} of {n}", "pmr.done": "Done",
    },
    uk: {
      "rite.progressivnaya-relaksaciya": "Прогресивна релаксація", "pmr.kicker": "Живий сюжет · тіло",
      "pmr.vs.sub": "Стисни — і відпусти у воду.",
      "pmr.vs.how": "Ляж або сядь з опорою. З води по черзі піднімаються камені: кисті, плечі, обличчя, живіт, ноги.",
      "pmr.vs.hold": "Вдих — напруж ці м'язи й тримай палець на воді. Камінь вдавлюється і тремтить, вібрація наростає. 5–7 секунд.",
      "pmr.vs.drop": "Видих — разом відпусти і палець, і м'язи. Камінь іде під воду. Пів хвилини просто помічай: тепло, важкість, поколювання.",
      "pmr.vs.eyes": "Очі можна заплющити: палець працює будь-де на екрані, ведуть звук і вібрація. Не торкаєшся — поведу сам.",
      "pmr.vs.stop": "Напружуй приблизно впівсили. Гострий чи наростаючий біль — одразу відпусти; травмовану зону проходь лише подумки.",
      "pmr.o.lead": "Тривалість", "pmr.o.len": "{n} хв", "pmr.start": "Взяти камінь",
      "pmr.w.enter": "Влаштуйся", "pmr.h.enter1": "Ляж або сядь з опорою. Долоні вгору", "pmr.h.enter2": "Два звичайні вдихи й видихи", "pmr.h.enter3": "Де в тілі вже є затиск? Просто помітъ",
      "pmr.p.hold": "вдих — напруж і тримай палець", "pmr.p.hold2": "вдих — напруж", "pmr.p.release": "Відпусти", "pmr.p.out": "на видиху — разом",
      "pmr.p.tap": "тримай палець, поки м'язи напружені", "pmr.p.auto": "не торкаєшся — веду сам, дихай зі мною", "pmr.p.long": "досить — відпусти на видиху",
      "pmr.n.look": "просто дивись, без оцінки", "pmr.n.cmp": "порівняй із сусідньою зоною: де м'якше?",
      "pmr.g.hands": "Кисті", "pmr.how.hands": "стисни кулаки", "pmr.note.hands": "тепло, поколювання, важкість у долонях",
      "pmr.g.forearms": "Передпліччя", "pmr.how.forearms": "зігни зап'ястя до себе", "pmr.note.forearms": "передпліччя й кисті — важчі?",
      "pmr.g.shoulders": "Плечі", "pmr.how.shoulders": "підтягни плечі до вух", "pmr.note.shoulders": "плечі опускаються нижче, ніж були",
      "pmr.g.face": "Обличчя", "pmr.how.face": "зажмурся і зморщ усе обличчя", "pmr.note.face": "лоб, повіки, щоки — що стало м'якшим",
      "pmr.g.neck": "Шия", "pmr.how.neck": "м'яко притисни підборіддя до грудей", "pmr.note.neck": "горло й потилиця",
      "pmr.g.belly": "Живіт", "pmr.how.belly": "трохи втягни й напруж живіт", "pmr.note.belly": "дихання вільно ходить у животі",
      "pmr.g.glutes": "Сідниці", "pmr.how.glutes": "стисни сідниці", "pmr.note.glutes": "таз і поперек",
      "pmr.g.thighs": "Стегна", "pmr.how.thighs": "напруж стегна, не відриваючи ніг", "pmr.note.thighs": "важкість ніг",
      "pmr.g.shins": "Гомілки", "pmr.how.shins": "потягни носки на себе", "pmr.note.shins": "литки — тепло, вага",
      "pmr.g.feet": "Стопи", "pmr.how.feet": "витягни носки вперед", "pmr.note.feet": "стопи й пальці",
      "pmr.g.arms": "Руки", "pmr.how.arms": "стисни кулаки й напруж передпліччя", "pmr.note.arms": "тепло, вага, поколювання в руках",
      "pmr.g.head": "Обличчя і шия", "pmr.how.head": "зажмурся, підборіддя до грудей", "pmr.note.head": "лоб, повіки, щелепа, потилиця",
      "pmr.g.hips": "Таз і стегна", "pmr.how.hips": "стисни сідниці й стегна", "pmr.note.hips": "таз, поперек, важкі ноги",
      "pmr.g.legs": "Гомілки і стопи", "pmr.how.legs": "носки на себе, напруж литки й стопи", "pmr.note.legs": "литки, стопи, пальці",
      "pmr.w.all": "Усе тіло", "pmr.h.all1": "Згори вниз: кисті, плечі, обличчя, живіт, ноги", "pmr.h.all2": "Де лишилася напруга? Віддай її на видиху",
      "pmr.w.in": "Глибокий вдих…", "pmr.w.outb": "…і повільний видих", "pmr.w.lie": "Полеж ще", "pmr.h.lie": "Розплющ очі, коли захочеш. Не поспішай",
      "pmr.w.after": "Важче й тихіше", "pmr.h.after": "Плечі нижче, ніж на початку? Просто помітъ — навіть мала різниця і є результат.",
      "pmr.step": "{i} з {n}", "pmr.done": "Готово",
    },
    es: {
      "rite.progressivnaya-relaksaciya": "Relajación progresiva", "pmr.kicker": "Historia viva · cuerpo",
      "pmr.vs.sub": "Aprieta — y suéltalo en el agua.",
      "pmr.vs.how": "Túmbate o siéntate con apoyo. Del agua surgen piedras una a una: manos, hombros, cara, vientre, piernas.",
      "pmr.vs.hold": "Inhala — tensa esos músculos y deja un dedo en el agua. La piedra se hunde un poco y tiembla, la vibración crece. 5–7 segundos.",
      "pmr.vs.drop": "Exhala — suelta el dedo y los músculos de golpe. La piedra se hunde. Medio minuto, solo nota: calor, peso, hormigueo.",
      "pmr.vs.eyes": "Puedes cerrar los ojos: el dedo funciona en toda la pantalla, te guían el sonido y la vibración. Si no tocas, guío yo.",
      "pmr.vs.stop": "Tensa a media fuerza. Dolor agudo o creciente — suelta enseguida; una zona lesionada, solo con la mente.",
      "pmr.o.lead": "Duración", "pmr.o.len": "{n} min", "pmr.start": "Tomar la piedra",
      "pmr.w.enter": "Acomódate", "pmr.h.enter1": "Túmbate o siéntate con apoyo. Palmas arriba", "pmr.h.enter2": "Dos respiraciones normales", "pmr.h.enter3": "¿Dónde ya hay tensión? Solo nótalo",
      "pmr.p.hold": "inhala — tensa y mantén el dedo", "pmr.p.hold2": "inhala — tensa", "pmr.p.release": "Suelta", "pmr.p.out": "al exhalar — de golpe",
      "pmr.p.tap": "mantén el dedo mientras haya tensión", "pmr.p.auto": "no tocas — guío yo, respira conmigo", "pmr.p.long": "basta — suelta al exhalar",
      "pmr.n.look": "solo observa, sin juzgar", "pmr.n.cmp": "compara con la zona vecina: ¿cuál está más blanda?",
      "pmr.g.hands": "Manos", "pmr.how.hands": "cierra los puños", "pmr.note.hands": "calor, hormigueo, peso en las palmas",
      "pmr.g.forearms": "Antebrazos", "pmr.how.forearms": "dobla las muñecas hacia ti", "pmr.note.forearms": "antebrazos y manos — ¿más pesados?",
      "pmr.g.shoulders": "Hombros", "pmr.how.shoulders": "sube los hombros a las orejas", "pmr.note.shoulders": "los hombros bajan más que antes",
      "pmr.g.face": "Cara", "pmr.how.face": "aprieta los ojos, arruga toda la cara", "pmr.note.face": "frente, párpados, mejillas — qué se ablandó",
      "pmr.g.neck": "Cuello", "pmr.how.neck": "lleva suave el mentón al pecho", "pmr.note.neck": "garganta y nuca",
      "pmr.g.belly": "Vientre", "pmr.how.belly": "mete un poco el vientre y ténsalo", "pmr.note.belly": "la respiración se mueve libre en el vientre",
      "pmr.g.glutes": "Glúteos", "pmr.how.glutes": "aprieta los glúteos", "pmr.note.glutes": "pelvis y zona lumbar",
      "pmr.g.thighs": "Muslos", "pmr.how.thighs": "tensa los muslos sin levantar las piernas", "pmr.note.thighs": "el peso de las piernas",
      "pmr.g.shins": "Pantorrillas", "pmr.how.shins": "puntas de los pies hacia ti", "pmr.note.shins": "pantorrillas — calor, peso",
      "pmr.g.feet": "Pies", "pmr.how.feet": "estira las puntas, tensa los pies", "pmr.note.feet": "pies y dedos",
      "pmr.g.arms": "Brazos", "pmr.how.arms": "puños y antebrazos tensos", "pmr.note.arms": "calor, peso, hormigueo en los brazos",
      "pmr.g.head": "Cara y cuello", "pmr.how.head": "aprieta los ojos, mentón al pecho", "pmr.note.head": "frente, párpados, mandíbula, nuca",
      "pmr.g.hips": "Pelvis y muslos", "pmr.how.hips": "aprieta glúteos y muslos", "pmr.note.hips": "pelvis, lumbares, piernas pesadas",
      "pmr.g.legs": "Pantorrillas y pies", "pmr.how.legs": "puntas hacia ti, tensa pantorrillas y pies", "pmr.note.legs": "pantorrillas, pies, dedos",
      "pmr.w.all": "Todo el cuerpo", "pmr.h.all1": "De arriba abajo: manos, hombros, cara, vientre, piernas", "pmr.h.all2": "¿Queda tensión? Entrégala al exhalar",
      "pmr.w.in": "Inhala hondo…", "pmr.w.outb": "…y exhala despacio", "pmr.w.lie": "Quédate un poco más", "pmr.h.lie": "Abre los ojos cuando quieras. Sin prisa",
      "pmr.w.after": "Más pesado y más quieto", "pmr.h.after": "¿Hombros más bajos que al inicio? Solo nótalo — incluso una pequeña diferencia es el resultado.",
      "pmr.step": "{i} de {n}", "pmr.done": "Listo",
    },
    fr: {
      "rite.progressivnaya-relaksaciya": "Relaxation progressive", "pmr.kicker": "Histoire vivante · corps",
      "pmr.vs.sub": "Serre — et laisse aller dans l'eau.",
      "pmr.vs.how": "Allonge-toi ou assieds-toi avec un appui. Des pierres sortent de l'eau une à une : mains, épaules, visage, ventre, jambes.",
      "pmr.vs.hold": "Inspire — contracte ces muscles et garde un doigt sur l'eau. La pierre s'enfonce et tremble, la vibration monte. 5 à 7 secondes.",
      "pmr.vs.drop": "Expire — lâche le doigt et les muscles d'un coup. La pierre coule. Une demi-minute, remarque seulement : chaleur, lourdeur, picotements.",
      "pmr.vs.eyes": "Tu peux fermer les yeux : le doigt marche partout sur l'écran, le son et la vibration guident. Sans toucher — je guide.",
      "pmr.vs.stop": "Contracte à mi-force environ. Douleur vive ou qui monte — lâche aussitôt ; une zone blessée, seulement en pensée.",
      "pmr.o.lead": "Durée", "pmr.o.len": "{n} min", "pmr.start": "Prendre la pierre",
      "pmr.w.enter": "Installe-toi", "pmr.h.enter1": "Allongé ou assis avec appui. Paumes vers le haut", "pmr.h.enter2": "Deux respirations ordinaires", "pmr.h.enter3": "Où le corps se crispe-t-il déjà ? Remarque seulement",
      "pmr.p.hold": "inspire — contracte et garde le doigt", "pmr.p.hold2": "inspire — contracte", "pmr.p.release": "Lâche", "pmr.p.out": "à l'expiration — d'un coup",
      "pmr.p.tap": "garde le doigt tant que les muscles sont tendus", "pmr.p.auto": "sans toucher — je guide, respire avec moi", "pmr.p.long": "assez — lâche en expirant",
      "pmr.n.look": "regarde simplement, sans juger", "pmr.n.cmp": "compare avec la zone voisine : laquelle est plus souple ?",
      "pmr.g.hands": "Mains", "pmr.how.hands": "serre les poings", "pmr.note.hands": "chaleur, picotements, lourdeur dans les paumes",
      "pmr.g.forearms": "Avant-bras", "pmr.how.forearms": "plie les poignets vers toi", "pmr.note.forearms": "avant-bras et mains — plus lourds ?",
      "pmr.g.shoulders": "Épaules", "pmr.how.shoulders": "monte les épaules vers les oreilles", "pmr.note.shoulders": "les épaules descendent plus bas qu'avant",
      "pmr.g.face": "Visage", "pmr.how.face": "plisse les yeux et tout le visage", "pmr.note.face": "front, paupières, joues — ce qui s'est adouci",
      "pmr.g.neck": "Nuque", "pmr.how.neck": "presse doucement le menton vers la poitrine", "pmr.note.neck": "gorge et nuque",
      "pmr.g.belly": "Ventre", "pmr.how.belly": "rentre un peu le ventre et contracte-le", "pmr.note.belly": "le souffle circule librement dans le ventre",
      "pmr.g.glutes": "Fessiers", "pmr.how.glutes": "serre les fessiers", "pmr.note.glutes": "bassin et bas du dos",
      "pmr.g.thighs": "Cuisses", "pmr.how.thighs": "contracte les cuisses, jambes posées", "pmr.note.thighs": "le poids des jambes",
      "pmr.g.shins": "Mollets", "pmr.how.shins": "tire les orteils vers toi", "pmr.note.shins": "mollets — chaleur, poids",
      "pmr.g.feet": "Pieds", "pmr.how.feet": "pointe les orteils, contracte les pieds", "pmr.note.feet": "pieds et orteils",
      "pmr.g.arms": "Bras", "pmr.how.arms": "poings serrés, avant-bras tendus", "pmr.note.arms": "chaleur, poids, picotements dans les bras",
      "pmr.g.head": "Visage et nuque", "pmr.how.head": "plisse les yeux, menton vers la poitrine", "pmr.note.head": "front, paupières, mâchoire, nuque",
      "pmr.g.hips": "Bassin et cuisses", "pmr.how.hips": "serre fessiers et cuisses", "pmr.note.hips": "bassin, lombaires, jambes lourdes",
      "pmr.g.legs": "Mollets et pieds", "pmr.how.legs": "orteils vers toi, mollets et pieds tendus", "pmr.note.legs": "mollets, pieds, orteils",
      "pmr.w.all": "Tout le corps", "pmr.h.all1": "De haut en bas : mains, épaules, visage, ventre, jambes", "pmr.h.all2": "Reste-t-il de la tension ? Donne-la à l'expiration",
      "pmr.w.in": "Une inspiration profonde…", "pmr.w.outb": "…et une lente expiration", "pmr.w.lie": "Reste encore un peu", "pmr.h.lie": "Ouvre les yeux quand tu veux. Sans hâte",
      "pmr.w.after": "Plus lourd, plus calme", "pmr.h.after": "Épaules plus basses qu'au début ? Remarque-le — même une petite différence est le résultat.",
      "pmr.step": "{i} sur {n}", "pmr.done": "Terminé",
    },
    de: {
      "rite.progressivnaya-relaksaciya": "Progressive Muskelentspannung", "pmr.kicker": "Lebendige Geschichte · Körper",
      "pmr.vs.sub": "Anspannen — und ins Wasser loslassen.",
      "pmr.vs.how": "Leg dich hin oder sitz angelehnt. Steine tauchen nacheinander aus dem Wasser auf: Hände, Schultern, Gesicht, Bauch, Beine.",
      "pmr.vs.hold": "Einatmen — diese Muskeln anspannen und einen Finger auf dem Wasser halten. Der Stein wird hineingedrückt und zittert, die Vibration wächst. 5–7 Sekunden.",
      "pmr.vs.drop": "Ausatmen — Finger und Muskeln auf einmal loslassen. Der Stein sinkt. Eine halbe Minute nur bemerken: Wärme, Schwere, Kribbeln.",
      "pmr.vs.eyes": "Augen dürfen zu sein: der Finger wirkt überall auf dem Bildschirm, Klang und Vibration führen. Ohne Berührung führe ich.",
      "pmr.vs.stop": "Etwa mit halber Kraft anspannen. Scharfer oder zunehmender Schmerz — sofort loslassen; verletzte Stellen nur in Gedanken.",
      "pmr.o.lead": "Dauer", "pmr.o.len": "{n} Min", "pmr.start": "Stein nehmen",
      "pmr.w.enter": "Komm an", "pmr.h.enter1": "Liegend oder angelehnt sitzend. Handflächen nach oben", "pmr.h.enter2": "Zwei gewöhnliche Atemzüge", "pmr.h.enter3": "Wo hält der Körper schon fest? Nur bemerken",
      "pmr.p.hold": "einatmen — anspannen, Finger halten", "pmr.p.hold2": "einatmen — anspannen", "pmr.p.release": "Loslassen", "pmr.p.out": "beim Ausatmen — auf einmal",
      "pmr.p.tap": "Finger halten, solange die Muskeln gespannt sind", "pmr.p.auto": "keine Berührung — ich führe, atme mit", "pmr.p.long": "genug — beim Ausatmen loslassen",
      "pmr.n.look": "nur schauen, ohne Urteil", "pmr.n.cmp": "vergleiche mit der Nachbarzone: wo ist es weicher?",
      "pmr.g.hands": "Hände", "pmr.how.hands": "Fäuste ballen", "pmr.note.hands": "Wärme, Kribbeln, Schwere in den Handflächen",
      "pmr.g.forearms": "Unterarme", "pmr.how.forearms": "Handgelenke zu dir beugen", "pmr.note.forearms": "Unterarme und Hände — schwerer?",
      "pmr.g.shoulders": "Schultern", "pmr.how.shoulders": "Schultern zu den Ohren ziehen", "pmr.note.shoulders": "die Schultern sinken tiefer als vorher",
      "pmr.g.face": "Gesicht", "pmr.how.face": "Augen zukneifen, ganzes Gesicht zusammenziehen", "pmr.note.face": "Stirn, Lider, Wangen — was wurde weicher",
      "pmr.g.neck": "Nacken", "pmr.how.neck": "Kinn sanft zur Brust drücken", "pmr.note.neck": "Kehle und Hinterkopf",
      "pmr.g.belly": "Bauch", "pmr.how.belly": "Bauch leicht einziehen und anspannen", "pmr.note.belly": "der Atem geht frei im Bauch",
      "pmr.g.glutes": "Gesäß", "pmr.how.glutes": "Gesäß anspannen", "pmr.note.glutes": "Becken und unterer Rücken",
      "pmr.g.thighs": "Oberschenkel", "pmr.how.thighs": "Oberschenkel anspannen, Beine bleiben liegen", "pmr.note.thighs": "die Schwere der Beine",
      "pmr.g.shins": "Waden", "pmr.how.shins": "Zehen zu dir ziehen", "pmr.note.shins": "Waden — Wärme, Gewicht",
      "pmr.g.feet": "Füße", "pmr.how.feet": "Zehen strecken, Füße anspannen", "pmr.note.feet": "Füße und Zehen",
      "pmr.g.arms": "Arme", "pmr.how.arms": "Fäuste und Unterarme anspannen", "pmr.note.arms": "Wärme, Gewicht, Kribbeln in den Armen",
      "pmr.g.head": "Gesicht und Nacken", "pmr.how.head": "Augen zukneifen, Kinn zur Brust", "pmr.note.head": "Stirn, Lider, Kiefer, Hinterkopf",
      "pmr.g.hips": "Becken und Oberschenkel", "pmr.how.hips": "Gesäß und Oberschenkel anspannen", "pmr.note.hips": "Becken, Kreuz, schwere Beine",
      "pmr.g.legs": "Waden und Füße", "pmr.how.legs": "Zehen zu dir, Waden und Füße anspannen", "pmr.note.legs": "Waden, Füße, Zehen",
      "pmr.w.all": "Der ganze Körper", "pmr.h.all1": "Von oben nach unten: Hände, Schultern, Gesicht, Bauch, Beine", "pmr.h.all2": "Wo ist noch Spannung? Gib sie mit dem Ausatmen ab",
      "pmr.w.in": "Tief einatmen…", "pmr.w.outb": "…und langsam aus", "pmr.w.lie": "Bleib noch ein wenig", "pmr.h.lie": "Öffne die Augen, wann du willst. Ohne Eile",
      "pmr.w.after": "Schwerer und stiller", "pmr.h.after": "Schultern tiefer als am Anfang? Nur bemerken — auch ein kleiner Unterschied ist das Ergebnis.",
      "pmr.step": "{i} von {n}", "pmr.done": "Fertig",
    },
    it: {
      "rite.progressivnaya-relaksaciya": "Rilassamento progressivo", "pmr.kicker": "Storia viva · corpo",
      "pmr.vs.sub": "Stringi — e lascia andare nell'acqua.",
      "pmr.vs.how": "Sdraiati o siediti con un appoggio. Dall'acqua emergono pietre una alla volta: mani, spalle, viso, pancia, gambe.",
      "pmr.vs.hold": "Inspira — contrai quei muscoli e tieni un dito sull'acqua. La pietra si abbassa e trema, la vibrazione cresce. 5–7 secondi.",
      "pmr.vs.drop": "Espira — lascia di colpo il dito e i muscoli. La pietra affonda. Per mezzo minuto nota soltanto: calore, pesantezza, formicolio.",
      "pmr.vs.eyes": "Puoi chiudere gli occhi: il dito funziona ovunque sullo schermo, guidano suono e vibrazione. Se non tocchi, guido io.",
      "pmr.vs.stop": "Contrai a metà forza. Dolore acuto o crescente — lascia subito; una zona infortunata solo con la mente.",
      "pmr.o.lead": "Durata", "pmr.o.len": "{n} min", "pmr.start": "Prendi la pietra",
      "pmr.w.enter": "Sistemati", "pmr.h.enter1": "Sdraiato o seduto con appoggio. Palmi in su", "pmr.h.enter2": "Due respiri normali", "pmr.h.enter3": "Dove il corpo già trattiene? Nota soltanto",
      "pmr.p.hold": "inspira — contrai e tieni il dito", "pmr.p.hold2": "inspira — contrai", "pmr.p.release": "Lascia", "pmr.p.out": "espirando — tutto insieme",
      "pmr.p.tap": "tieni il dito finché i muscoli sono tesi", "pmr.p.auto": "non tocchi — guido io, respira con me", "pmr.p.long": "basta — lascia espirando",
      "pmr.n.look": "guarda soltanto, senza giudicare", "pmr.n.cmp": "confronta con la zona vicina: quale è più morbida?",
      "pmr.g.hands": "Mani", "pmr.how.hands": "stringi i pugni", "pmr.note.hands": "calore, formicolio, peso nei palmi",
      "pmr.g.forearms": "Avambracci", "pmr.how.forearms": "piega i polsi verso di te", "pmr.note.forearms": "avambracci e mani — più pesanti?",
      "pmr.g.shoulders": "Spalle", "pmr.how.shoulders": "porta le spalle alle orecchie", "pmr.note.shoulders": "le spalle scendono più in basso di prima",
      "pmr.g.face": "Viso", "pmr.how.face": "strizza gli occhi e tutto il viso", "pmr.note.face": "fronte, palpebre, guance — cosa si è ammorbidito",
      "pmr.g.neck": "Collo", "pmr.how.neck": "porta piano il mento al petto", "pmr.note.neck": "gola e nuca",
      "pmr.g.belly": "Pancia", "pmr.how.belly": "rientra un po' la pancia e contraila", "pmr.note.belly": "il respiro scorre libero nella pancia",
      "pmr.g.glutes": "Glutei", "pmr.how.glutes": "stringi i glutei", "pmr.note.glutes": "bacino e zona lombare",
      "pmr.g.thighs": "Cosce", "pmr.how.thighs": "contrai le cosce, gambe appoggiate", "pmr.note.thighs": "il peso delle gambe",
      "pmr.g.shins": "Polpacci", "pmr.how.shins": "punte dei piedi verso di te", "pmr.note.shins": "polpacci — calore, peso",
      "pmr.g.feet": "Piedi", "pmr.how.feet": "punte in avanti, contrai i piedi", "pmr.note.feet": "piedi e dita",
      "pmr.g.arms": "Braccia", "pmr.how.arms": "pugni e avambracci tesi", "pmr.note.arms": "calore, peso, formicolio nelle braccia",
      "pmr.g.head": "Viso e collo", "pmr.how.head": "strizza gli occhi, mento al petto", "pmr.note.head": "fronte, palpebre, mascella, nuca",
      "pmr.g.hips": "Bacino e cosce", "pmr.how.hips": "stringi glutei e cosce", "pmr.note.hips": "bacino, lombari, gambe pesanti",
      "pmr.g.legs": "Polpacci e piedi", "pmr.how.legs": "punte verso di te, polpacci e piedi tesi", "pmr.note.legs": "polpacci, piedi, dita",
      "pmr.w.all": "Tutto il corpo", "pmr.h.all1": "Dall'alto in basso: mani, spalle, viso, pancia, gambe", "pmr.h.all2": "Resta tensione? Lasciala andare espirando",
      "pmr.w.in": "Un respiro profondo…", "pmr.w.outb": "…e un'espirazione lenta", "pmr.w.lie": "Resta ancora un po'", "pmr.h.lie": "Apri gli occhi quando vuoi. Senza fretta",
      "pmr.w.after": "Più pesante, più quieto", "pmr.h.after": "Spalle più basse che all'inizio? Notalo — anche una piccola differenza è il risultato.",
      "pmr.step": "{i} di {n}", "pmr.done": "Fatto",
    },
    pt: {
      "rite.progressivnaya-relaksaciya": "Relaxamento progressivo", "pmr.kicker": "História viva · corpo",
      "pmr.vs.sub": "Aperte — e solte na água.",
      "pmr.vs.how": "Deite-se ou sente-se com apoio. Pedras sobem da água uma a uma: mãos, ombros, rosto, barriga, pernas.",
      "pmr.vs.hold": "Inspire — contraia esses músculos e mantenha um dedo na água. A pedra afunda um pouco e treme, a vibração cresce. 5–7 segundos.",
      "pmr.vs.drop": "Expire — solte o dedo e os músculos de uma vez. A pedra afunda. Por meio minuto apenas note: calor, peso, formigamento.",
      "pmr.vs.eyes": "Pode fechar os olhos: o dedo funciona em toda a tela, som e vibração guiam. Sem toque, eu guio.",
      "pmr.vs.stop": "Contraia com metade da força. Dor aguda ou crescente — solte na hora; uma área lesionada, só em pensamento.",
      "pmr.o.lead": "Duração", "pmr.o.len": "{n} min", "pmr.start": "Pegar a pedra",
      "pmr.w.enter": "Acomode-se", "pmr.h.enter1": "Deitado ou sentado com apoio. Palmas para cima", "pmr.h.enter2": "Duas respirações comuns", "pmr.h.enter3": "Onde o corpo já segura? Apenas note",
      "pmr.p.hold": "inspire — contraia e segure o dedo", "pmr.p.hold2": "inspire — contraia", "pmr.p.release": "Solte", "pmr.p.out": "ao expirar — de uma vez",
      "pmr.p.tap": "segure o dedo enquanto houver tensão", "pmr.p.auto": "sem toque — eu guio, respire comigo", "pmr.p.long": "chega — solte ao expirar",
      "pmr.n.look": "só observe, sem julgar", "pmr.n.cmp": "compare com a área ao lado: qual está mais macia?",
      "pmr.g.hands": "Mãos", "pmr.how.hands": "feche os punhos", "pmr.note.hands": "calor, formigamento, peso nas palmas",
      "pmr.g.forearms": "Antebraços", "pmr.how.forearms": "dobre os pulsos para você", "pmr.note.forearms": "antebraços e mãos — mais pesados?",
      "pmr.g.shoulders": "Ombros", "pmr.how.shoulders": "suba os ombros até as orelhas", "pmr.note.shoulders": "os ombros descem mais do que antes",
      "pmr.g.face": "Rosto", "pmr.how.face": "aperte os olhos e todo o rosto", "pmr.note.face": "testa, pálpebras, bochechas — o que amoleceu",
      "pmr.g.neck": "Pescoço", "pmr.how.neck": "leve o queixo ao peito, suave", "pmr.note.neck": "garganta e nuca",
      "pmr.g.belly": "Barriga", "pmr.how.belly": "encolha um pouco a barriga e contraia", "pmr.note.belly": "a respiração corre livre na barriga",
      "pmr.g.glutes": "Glúteos", "pmr.how.glutes": "aperte os glúteos", "pmr.note.glutes": "pelve e lombar",
      "pmr.g.thighs": "Coxas", "pmr.how.thighs": "contraia as coxas, pernas apoiadas", "pmr.note.thighs": "o peso das pernas",
      "pmr.g.shins": "Panturrilhas", "pmr.how.shins": "pontas dos pés para você", "pmr.note.shins": "panturrilhas — calor, peso",
      "pmr.g.feet": "Pés", "pmr.how.feet": "estique as pontas, contraia os pés", "pmr.note.feet": "pés e dedos",
      "pmr.g.arms": "Braços", "pmr.how.arms": "punhos e antebraços tensos", "pmr.note.arms": "calor, peso, formigamento nos braços",
      "pmr.g.head": "Rosto e pescoço", "pmr.how.head": "aperte os olhos, queixo ao peito", "pmr.note.head": "testa, pálpebras, mandíbula, nuca",
      "pmr.g.hips": "Pelve e coxas", "pmr.how.hips": "aperte glúteos e coxas", "pmr.note.hips": "pelve, lombar, pernas pesadas",
      "pmr.g.legs": "Panturrilhas e pés", "pmr.how.legs": "pontas para você, panturrilhas e pés tensos", "pmr.note.legs": "panturrilhas, pés, dedos",
      "pmr.w.all": "O corpo inteiro", "pmr.h.all1": "De cima para baixo: mãos, ombros, rosto, barriga, pernas", "pmr.h.all2": "Sobrou tensão? Entregue-a ao expirar",
      "pmr.w.in": "Inspire fundo…", "pmr.w.outb": "…e expire devagar", "pmr.w.lie": "Fique mais um pouco", "pmr.h.lie": "Abra os olhos quando quiser. Sem pressa",
      "pmr.w.after": "Mais pesado e mais quieto", "pmr.h.after": "Ombros mais baixos que no início? Apenas note — até uma pequena diferença é o resultado.",
      "pmr.step": "{i} de {n}", "pmr.done": "Pronto",
    },
    tr: {
      "rite.progressivnaya-relaksaciya": "Aşamalı gevşeme", "pmr.kicker": "Canlı hikâye · beden",
      "pmr.vs.sub": "Sık — ve suya bırak.",
      "pmr.vs.how": "Uzan ya da destekle otur. Sudan sırayla taşlar yükselir: eller, omuzlar, yüz, karın, bacaklar.",
      "pmr.vs.hold": "Nefes al — bu kasları ger ve parmağını suda tut. Taş suya bastırılır ve titrer, titreşim artar. 5–7 saniye.",
      "pmr.vs.drop": "Nefes ver — parmağı ve kasları bir anda bırak. Taş batar. Yarım dakika sadece fark et: sıcaklık, ağırlık, karıncalanma.",
      "pmr.vs.eyes": "Gözlerini kapatabilirsin: parmak ekranın her yerinde çalışır, ses ve titreşim yol gösterir. Dokunmazsan ben götürürüm.",
      "pmr.vs.stop": "Yarı güçle ger. Keskin ya da artan ağrı — hemen bırak; yaralı bölgeyi yalnızca zihninde geç.",
      "pmr.o.lead": "Süre", "pmr.o.len": "{n} dk", "pmr.start": "Taşı al",
      "pmr.w.enter": "Yerleş", "pmr.h.enter1": "Uzan ya da destekle otur. Avuçlar yukarı", "pmr.h.enter2": "İki sıradan nefes", "pmr.h.enter3": "Beden nerede zaten kasılı? Sadece fark et",
      "pmr.p.hold": "nefes al — ger ve parmağını tut", "pmr.p.hold2": "nefes al — ger", "pmr.p.release": "Bırak", "pmr.p.out": "nefes verirken — bir anda",
      "pmr.p.tap": "kaslar gerginken parmağını tut", "pmr.p.auto": "dokunmuyorsun — ben götürüyorum, benimle nefes al", "pmr.p.long": "yeter — nefes verirken bırak",
      "pmr.n.look": "sadece izle, yargılamadan", "pmr.n.cmp": "yan bölgeyle karşılaştır: hangisi daha yumuşak?",
      "pmr.g.hands": "Eller", "pmr.how.hands": "yumruk yap", "pmr.note.hands": "avuçlarda sıcaklık, karıncalanma, ağırlık",
      "pmr.g.forearms": "Ön kollar", "pmr.how.forearms": "bilekleri kendine doğru bük", "pmr.note.forearms": "ön kollar ve eller — daha ağır mı?",
      "pmr.g.shoulders": "Omuzlar", "pmr.how.shoulders": "omuzları kulaklara çek", "pmr.note.shoulders": "omuzlar öncekinden aşağı iner",
      "pmr.g.face": "Yüz", "pmr.how.face": "gözleri sık, tüm yüzü buruştur", "pmr.note.face": "alın, göz kapakları, yanaklar — ne yumuşadı",
      "pmr.g.neck": "Boyun", "pmr.how.neck": "çeneni hafifçe göğsüne bastır", "pmr.note.neck": "boğaz ve ense",
      "pmr.g.belly": "Karın", "pmr.how.belly": "karnı biraz içeri çek ve ger", "pmr.note.belly": "nefes karında serbestçe dolaşır",
      "pmr.g.glutes": "Kalça", "pmr.how.glutes": "kalçayı sık", "pmr.note.glutes": "leğen ve bel",
      "pmr.g.thighs": "Uyluklar", "pmr.how.thighs": "uylukları ger, bacaklar yerde", "pmr.note.thighs": "bacakların ağırlığı",
      "pmr.g.shins": "Baldırlar", "pmr.how.shins": "parmak uçlarını kendine çek", "pmr.note.shins": "baldırlar — sıcaklık, ağırlık",
      "pmr.g.feet": "Ayaklar", "pmr.how.feet": "parmakları ileri uzat, ayakları ger", "pmr.note.feet": "ayaklar ve parmaklar",
      "pmr.g.arms": "Kollar", "pmr.how.arms": "yumruk ve ön kollar gergin", "pmr.note.arms": "kollarda sıcaklık, ağırlık, karıncalanma",
      "pmr.g.head": "Yüz ve boyun", "pmr.how.head": "gözleri sık, çene göğse", "pmr.note.head": "alın, göz kapakları, çene, ense",
      "pmr.g.hips": "Leğen ve uyluklar", "pmr.how.hips": "kalça ve uylukları sık", "pmr.note.hips": "leğen, bel, ağır bacaklar",
      "pmr.g.legs": "Baldırlar ve ayaklar", "pmr.how.legs": "uçlar kendine, baldır ve ayakları ger", "pmr.note.legs": "baldırlar, ayaklar, parmaklar",
      "pmr.w.all": "Bütün beden", "pmr.h.all1": "Yukarıdan aşağı: eller, omuzlar, yüz, karın, bacaklar", "pmr.h.all2": "Gerginlik kaldı mı? Nefes verirken bırak",
      "pmr.w.in": "Derin bir nefes…", "pmr.w.outb": "…ve yavaşça ver", "pmr.w.lie": "Biraz daha kal", "pmr.h.lie": "Gözlerini istediğinde aç. Acele yok",
      "pmr.w.after": "Daha ağır, daha sessiz", "pmr.h.after": "Omuzlar baştakinden aşağıda mı? Sadece fark et — küçük bir fark bile sonuçtur.",
      "pmr.step": "{i} / {n}", "pmr.done": "Tamam",
    },
    th: {
      "rite.progressivnaya-relaksaciya": "ผ่อนคลายกล้ามเนื้อทีละส่วน", "pmr.kicker": "เรื่องที่มีชีวิต · ร่างกาย",
      "pmr.vs.sub": "เกร็ง — แล้วปล่อยลงน้ำ",
      "pmr.vs.how": "นอนหรือนั่งพิง ก้อนหินจะโผล่จากน้ำทีละก้อน: มือ ไหล่ ใบหน้า ท้อง ขา",
      "pmr.vs.hold": "หายใจเข้า — เกร็งกล้ามเนื้อส่วนนั้นและแตะนิ้วค้างไว้บนน้ำ หินจะจมลงเล็กน้อยและสั่น แรงสั่นค่อยๆ เพิ่ม 5–7 วินาที",
      "pmr.vs.drop": "หายใจออก — ปล่อยนิ้วและกล้ามเนื้อพร้อมกัน หินจมลงน้ำ ครึ่งนาทีแค่สังเกต: อุ่น หนัก ซ่าๆ",
      "pmr.vs.eyes": "หลับตาได้: นิ้วใช้ได้ทั่วจอ เสียงและการสั่นจะนำทาง ถ้าไม่แตะ ฉันจะนำเอง",
      "pmr.vs.stop": "เกร็งประมาณครึ่งแรง เจ็บแปลบหรือเจ็บมากขึ้น — ปล่อยทันที ส่วนที่บาดเจ็บให้ทำในใจเท่านั้น",
      "pmr.o.lead": "ความยาว", "pmr.o.len": "{n} นาที", "pmr.start": "หยิบหิน",
      "pmr.w.enter": "จัดท่าให้สบาย", "pmr.h.enter1": "นอนหรือนั่งพิง หงายฝ่ามือ", "pmr.h.enter2": "หายใจเข้าออกตามปกติสองครั้ง", "pmr.h.enter3": "ตรงไหนในร่างกายที่เกร็งอยู่แล้ว? แค่สังเกต",
      "pmr.p.hold": "หายใจเข้า — เกร็งและแตะนิ้วค้างไว้", "pmr.p.hold2": "หายใจเข้า — เกร็ง", "pmr.p.release": "ปล่อย", "pmr.p.out": "ตอนหายใจออก — ปล่อยทีเดียว",
      "pmr.p.tap": "แตะนิ้วค้างไว้ตลอดที่เกร็ง", "pmr.p.auto": "ไม่ได้แตะ — ฉันนำเอง หายใจไปด้วยกัน", "pmr.p.long": "พอแล้ว — ปล่อยตอนหายใจออก",
      "pmr.n.look": "แค่ดู ไม่ตัดสิน", "pmr.n.cmp": "เทียบกับส่วนข้างๆ: ตรงไหนนุ่มกว่า?",
      "pmr.g.hands": "มือ", "pmr.how.hands": "กำหมัด", "pmr.note.hands": "อุ่น ซ่า หนักที่ฝ่ามือ",
      "pmr.g.forearms": "แขนท่อนล่าง", "pmr.how.forearms": "งอข้อมือเข้าหาตัว", "pmr.note.forearms": "แขนและมือ — หนักขึ้นไหม?",
      "pmr.g.shoulders": "ไหล่", "pmr.how.shoulders": "ยกไหล่ขึ้นหาหู", "pmr.note.shoulders": "ไหล่ลดต่ำกว่าเดิม",
      "pmr.g.face": "ใบหน้า", "pmr.how.face": "หลับตาแน่นและย่นทั้งหน้า", "pmr.note.face": "หน้าผาก เปลือกตา แก้ม — อะไรนุ่มลง",
      "pmr.g.neck": "คอ", "pmr.how.neck": "กดคางลงหาอกเบาๆ", "pmr.note.neck": "ลำคอและท้ายทอย",
      "pmr.g.belly": "ท้อง", "pmr.how.belly": "แขม่วท้องเล็กน้อยและเกร็ง", "pmr.note.belly": "ลมหายใจเคลื่อนในท้องอย่างอิสระ",
      "pmr.g.glutes": "สะโพก", "pmr.how.glutes": "เกร็งก้น", "pmr.note.glutes": "เชิงกรานและหลังส่วนล่าง",
      "pmr.g.thighs": "ต้นขา", "pmr.how.thighs": "เกร็งต้นขา ขาวางอยู่กับที่", "pmr.note.thighs": "ความหนักของขา",
      "pmr.g.shins": "น่อง", "pmr.how.shins": "ดึงปลายเท้าเข้าหาตัว", "pmr.note.shins": "น่อง — อุ่น หนัก",
      "pmr.g.feet": "เท้า", "pmr.how.feet": "เหยียดปลายเท้า เกร็งเท้า", "pmr.note.feet": "เท้าและนิ้วเท้า",
      "pmr.g.arms": "แขน", "pmr.how.arms": "กำหมัดและเกร็งแขน", "pmr.note.arms": "อุ่น หนัก ซ่าที่แขน",
      "pmr.g.head": "ใบหน้าและคอ", "pmr.how.head": "หลับตาแน่น คางหาอก", "pmr.note.head": "หน้าผาก เปลือกตา กราม ท้ายทอย",
      "pmr.g.hips": "เชิงกรานและต้นขา", "pmr.how.hips": "เกร็งก้นและต้นขา", "pmr.note.hips": "เชิงกราน หลังล่าง ขาหนัก",
      "pmr.g.legs": "น่องและเท้า", "pmr.how.legs": "ปลายเท้าเข้าหาตัว เกร็งน่องและเท้า", "pmr.note.legs": "น่อง เท้า นิ้วเท้า",
      "pmr.w.all": "ทั้งร่างกาย", "pmr.h.all1": "จากบนลงล่าง: มือ ไหล่ ใบหน้า ท้อง ขา", "pmr.h.all2": "ยังเกร็งตรงไหน? ปล่อยไปกับลมหายใจออก",
      "pmr.w.in": "หายใจเข้าลึกๆ…", "pmr.w.outb": "…แล้วหายใจออกช้าๆ", "pmr.w.lie": "อยู่ต่ออีกสักพัก", "pmr.h.lie": "ลืมตาเมื่ออยากลืม ไม่ต้องรีบ",
      "pmr.w.after": "หนักขึ้นและเงียบลง", "pmr.h.after": "ไหล่ต่ำกว่าตอนเริ่มไหม? แค่สังเกต — ความต่างเล็กๆ ก็คือผลลัพธ์",
      "pmr.step": "{i} จาก {n}", "pmr.done": "เสร็จ",
    },
    vi: {
      "rite.progressivnaya-relaksaciya": "Thư giãn cơ tiến triển", "pmr.kicker": "Câu chuyện sống · cơ thể",
      "pmr.vs.sub": "Siết lại — rồi thả xuống nước.",
      "pmr.vs.how": "Nằm hoặc ngồi tựa. Từng viên đá lần lượt nổi lên từ mặt nước: bàn tay, vai, mặt, bụng, chân.",
      "pmr.vs.hold": "Hít vào — gồng nhóm cơ đó và giữ ngón tay trên mặt nước. Viên đá bị ấn xuống và run, rung tăng dần. 5–7 giây.",
      "pmr.vs.drop": "Thở ra — buông ngón tay và cơ cùng lúc. Viên đá chìm xuống. Nửa phút chỉ để ý: ấm, nặng, tê râm ran.",
      "pmr.vs.eyes": "Có thể nhắm mắt: ngón tay dùng được ở bất kỳ đâu trên màn hình, âm thanh và rung dẫn đường. Không chạm — mình sẽ dẫn.",
      "pmr.vs.stop": "Gồng khoảng nửa sức. Đau nhói hoặc đau tăng — buông ngay; vùng bị thương chỉ đi qua trong ý nghĩ.",
      "pmr.o.lead": "Thời lượng", "pmr.o.len": "{n} phút", "pmr.start": "Cầm viên đá",
      "pmr.w.enter": "Ổn định", "pmr.h.enter1": "Nằm hoặc ngồi tựa. Lòng bàn tay ngửa", "pmr.h.enter2": "Hai hơi thở bình thường", "pmr.h.enter3": "Chỗ nào trong cơ thể đang căng sẵn? Chỉ để ý",
      "pmr.p.hold": "hít vào — gồng và giữ ngón tay", "pmr.p.hold2": "hít vào — gồng", "pmr.p.release": "Buông", "pmr.p.out": "khi thở ra — buông một lần",
      "pmr.p.tap": "giữ ngón tay khi cơ còn gồng", "pmr.p.auto": "không chạm — mình dẫn, thở cùng mình", "pmr.p.long": "đủ rồi — buông khi thở ra",
      "pmr.n.look": "chỉ nhìn, không đánh giá", "pmr.n.cmp": "so với vùng bên cạnh: chỗ nào mềm hơn?",
      "pmr.g.hands": "Bàn tay", "pmr.how.hands": "nắm chặt tay", "pmr.note.hands": "ấm, râm ran, nặng ở lòng bàn tay",
      "pmr.g.forearms": "Cẳng tay", "pmr.how.forearms": "gập cổ tay vào trong", "pmr.note.forearms": "cẳng tay và bàn tay — nặng hơn?",
      "pmr.g.shoulders": "Vai", "pmr.how.shoulders": "kéo vai lên sát tai", "pmr.note.shoulders": "vai hạ thấp hơn lúc trước",
      "pmr.g.face": "Mặt", "pmr.how.face": "nhắm chặt mắt, nhăn cả mặt", "pmr.note.face": "trán, mí mắt, má — chỗ nào mềm ra",
      "pmr.g.neck": "Cổ", "pmr.how.neck": "nhẹ nhàng ép cằm vào ngực", "pmr.note.neck": "cổ họng và gáy",
      "pmr.g.belly": "Bụng", "pmr.how.belly": "hơi hóp bụng và gồng", "pmr.note.belly": "hơi thở đi lại tự do trong bụng",
      "pmr.g.glutes": "Mông", "pmr.how.glutes": "siết mông", "pmr.note.glutes": "xương chậu và thắt lưng",
      "pmr.g.thighs": "Đùi", "pmr.how.thighs": "gồng đùi, chân vẫn đặt yên", "pmr.note.thighs": "sức nặng của chân",
      "pmr.g.shins": "Bắp chân", "pmr.how.shins": "kéo mũi chân về phía mình", "pmr.note.shins": "bắp chân — ấm, nặng",
      "pmr.g.feet": "Bàn chân", "pmr.how.feet": "duỗi mũi chân, gồng bàn chân", "pmr.note.feet": "bàn chân và ngón chân",
      "pmr.g.arms": "Cánh tay", "pmr.how.arms": "nắm tay và gồng cẳng tay", "pmr.note.arms": "ấm, nặng, râm ran ở tay",
      "pmr.g.head": "Mặt và cổ", "pmr.how.head": "nhắm chặt mắt, cằm vào ngực", "pmr.note.head": "trán, mí mắt, hàm, gáy",
      "pmr.g.hips": "Hông và đùi", "pmr.how.hips": "siết mông và đùi", "pmr.note.hips": "chậu, thắt lưng, chân nặng",
      "pmr.g.legs": "Bắp chân và bàn chân", "pmr.how.legs": "mũi chân về phía mình, gồng bắp chân và bàn chân", "pmr.note.legs": "bắp chân, bàn chân, ngón chân",
      "pmr.w.all": "Toàn thân", "pmr.h.all1": "Từ trên xuống: tay, vai, mặt, bụng, chân", "pmr.h.all2": "Còn căng ở đâu? Thả nốt khi thở ra",
      "pmr.w.in": "Hít một hơi sâu…", "pmr.w.outb": "…và thở ra thật chậm", "pmr.w.lie": "Nằm thêm chút nữa", "pmr.h.lie": "Mở mắt khi bạn muốn. Không vội",
      "pmr.w.after": "Nặng hơn và tĩnh hơn", "pmr.h.after": "Vai thấp hơn lúc đầu? Chỉ để ý — khác biệt nhỏ cũng là kết quả.",
      "pmr.step": "{i} / {n}", "pmr.done": "Xong",
    },
    id: {
      "rite.progressivnaya-relaksaciya": "Relaksasi progresif", "pmr.kicker": "Kisah hidup · tubuh",
      "pmr.vs.sub": "Kencangkan — lalu lepaskan ke air.",
      "pmr.vs.how": "Berbaring atau duduk bersandar. Batu muncul dari air satu per satu: tangan, bahu, wajah, perut, kaki.",
      "pmr.vs.hold": "Tarik napas — tegangkan otot itu dan tahan jari di air. Batu tertekan dan bergetar, getaran makin kuat. 5–7 detik.",
      "pmr.vs.drop": "Buang napas — lepaskan jari dan otot sekaligus. Batu tenggelam. Setengah menit cukup perhatikan: hangat, berat, kesemutan.",
      "pmr.vs.eyes": "Mata boleh terpejam: jari bekerja di mana saja di layar, suara dan getaran memandu. Tanpa sentuhan, aku yang memandu.",
      "pmr.vs.stop": "Tegangkan kira-kira setengah tenaga. Nyeri tajam atau makin kuat — lepaskan segera; area cedera cukup dalam pikiran.",
      "pmr.o.lead": "Durasi", "pmr.o.len": "{n} mnt", "pmr.start": "Ambil batu",
      "pmr.w.enter": "Bersiap", "pmr.h.enter1": "Berbaring atau duduk bersandar. Telapak menghadap atas", "pmr.h.enter2": "Dua napas biasa", "pmr.h.enter3": "Di mana tubuh sudah menahan? Cukup perhatikan",
      "pmr.p.hold": "tarik napas — tegangkan dan tahan jari", "pmr.p.hold2": "tarik napas — tegangkan", "pmr.p.release": "Lepaskan", "pmr.p.out": "saat buang napas — sekaligus",
      "pmr.p.tap": "tahan jari selama otot tegang", "pmr.p.auto": "tanpa sentuhan — aku memandu, bernapaslah bersamaku", "pmr.p.long": "cukup — lepaskan saat buang napas",
      "pmr.n.look": "cukup lihat, tanpa menilai", "pmr.n.cmp": "bandingkan dengan area sebelahnya: mana yang lebih lembut?",
      "pmr.g.hands": "Tangan", "pmr.how.hands": "kepalkan tangan", "pmr.note.hands": "hangat, kesemutan, berat di telapak",
      "pmr.g.forearms": "Lengan bawah", "pmr.how.forearms": "tekuk pergelangan ke arahmu", "pmr.note.forearms": "lengan dan tangan — lebih berat?",
      "pmr.g.shoulders": "Bahu", "pmr.how.shoulders": "angkat bahu ke telinga", "pmr.note.shoulders": "bahu turun lebih rendah dari sebelumnya",
      "pmr.g.face": "Wajah", "pmr.how.face": "pejamkan mata kuat, kerutkan seluruh wajah", "pmr.note.face": "dahi, kelopak, pipi — apa yang melunak",
      "pmr.g.neck": "Leher", "pmr.how.neck": "tekan dagu ke dada dengan lembut", "pmr.note.neck": "tenggorokan dan tengkuk",
      "pmr.g.belly": "Perut", "pmr.how.belly": "kempiskan sedikit perut dan tegangkan", "pmr.note.belly": "napas bergerak bebas di perut",
      "pmr.g.glutes": "Bokong", "pmr.how.glutes": "kencangkan bokong", "pmr.note.glutes": "panggul dan pinggang",
      "pmr.g.thighs": "Paha", "pmr.how.thighs": "tegangkan paha, kaki tetap di alas", "pmr.note.thighs": "beratnya kaki",
      "pmr.g.shins": "Betis", "pmr.how.shins": "tarik ujung kaki ke arahmu", "pmr.note.shins": "betis — hangat, berat",
      "pmr.g.feet": "Telapak kaki", "pmr.how.feet": "luruskan ujung kaki, tegangkan kaki", "pmr.note.feet": "kaki dan jari kaki",
      "pmr.g.arms": "Lengan", "pmr.how.arms": "kepalkan dan tegangkan lengan bawah", "pmr.note.arms": "hangat, berat, kesemutan di lengan",
      "pmr.g.head": "Wajah dan leher", "pmr.how.head": "pejamkan mata kuat, dagu ke dada", "pmr.note.head": "dahi, kelopak, rahang, tengkuk",
      "pmr.g.hips": "Panggul dan paha", "pmr.how.hips": "kencangkan bokong dan paha", "pmr.note.hips": "panggul, pinggang, kaki berat",
      "pmr.g.legs": "Betis dan kaki", "pmr.how.legs": "ujung kaki ke arahmu, tegangkan betis dan kaki", "pmr.note.legs": "betis, kaki, jari kaki",
      "pmr.w.all": "Seluruh tubuh", "pmr.h.all1": "Dari atas ke bawah: tangan, bahu, wajah, perut, kaki", "pmr.h.all2": "Masih ada tegang? Lepaskan saat buang napas",
      "pmr.w.in": "Tarik napas dalam…", "pmr.w.outb": "…dan buang perlahan", "pmr.w.lie": "Tetap di sini sebentar", "pmr.h.lie": "Buka mata kapan saja kamu mau. Tak perlu terburu",
      "pmr.w.after": "Lebih berat, lebih tenang", "pmr.h.after": "Bahu lebih rendah dari awal? Cukup perhatikan — beda kecil pun adalah hasil.",
      "pmr.step": "{i} dari {n}", "pmr.done": "Selesai",
    },
    zh: {
      "rite.progressivnaya-relaksaciya": "渐进式放松", "pmr.kicker": "活的故事 · 身体",
      "pmr.vs.sub": "绷紧——然后放进水里。",
      "pmr.vs.how": "躺下或靠着坐好。石头一块块从水里浮起：手、肩、脸、腹部、腿。",
      "pmr.vs.hold": "吸气——绷紧这组肌肉，手指按住水面。石头被压下去并颤动，振动渐强。5–7 秒。",
      "pmr.vs.drop": "呼气——手指和肌肉一起松开。石头沉入水中。半分钟只是留意：温暖、沉重、微微发麻。",
      "pmr.vs.eyes": "可以闭上眼睛：手指在屏幕任何地方都有效，声音和振动引导你。不触碰，我来带。",
      "pmr.vs.stop": "用大约一半的力。出现尖锐或加重的疼痛——立刻放松；受伤的部位只在心里走过。",
      "pmr.o.lead": "时长", "pmr.o.len": "{n} 分钟", "pmr.start": "拿起石头",
      "pmr.w.enter": "安顿下来", "pmr.h.enter1": "躺下或靠着坐，掌心向上", "pmr.h.enter2": "两次平常的呼吸", "pmr.h.enter3": "身体哪里已经绷着？只是留意",
      "pmr.p.hold": "吸气——绷紧并按住", "pmr.p.hold2": "吸气——绷紧", "pmr.p.release": "放开", "pmr.p.out": "呼气时——一下放开",
      "pmr.p.tap": "肌肉绷紧时一直按住", "pmr.p.auto": "没有触碰——我来带，跟我呼吸", "pmr.p.long": "够了——呼气时放开",
      "pmr.n.look": "只是看，不评判", "pmr.n.cmp": "和旁边的部位比一比：哪里更柔软？",
      "pmr.g.hands": "手", "pmr.how.hands": "握紧拳头", "pmr.note.hands": "掌心温暖、发麻、沉重",
      "pmr.g.forearms": "前臂", "pmr.how.forearms": "手腕向内弯，绷紧前臂", "pmr.note.forearms": "前臂和手——更沉了吗？",
      "pmr.g.shoulders": "肩膀", "pmr.how.shoulders": "把肩膀耸向耳朵", "pmr.note.shoulders": "肩膀落得比之前更低",
      "pmr.g.face": "脸", "pmr.how.face": "紧闭双眼，皱起整张脸", "pmr.note.face": "额头、眼皮、脸颊——哪里变软了",
      "pmr.g.neck": "颈部", "pmr.how.neck": "下巴轻轻压向胸口", "pmr.note.neck": "喉咙和后脑",
      "pmr.g.belly": "腹部", "pmr.how.belly": "微微收腹并绷紧", "pmr.note.belly": "呼吸在腹部自由流动",
      "pmr.g.glutes": "臀部", "pmr.how.glutes": "夹紧臀部", "pmr.note.glutes": "骨盆和腰",
      "pmr.g.thighs": "大腿", "pmr.how.thighs": "绷紧大腿，腿不离开支撑", "pmr.note.thighs": "腿的重量",
      "pmr.g.shins": "小腿", "pmr.how.shins": "脚尖勾向自己", "pmr.note.shins": "小腿——温暖、沉重",
      "pmr.g.feet": "脚", "pmr.how.feet": "脚尖向前伸，绷紧双脚", "pmr.note.feet": "脚和脚趾",
      "pmr.g.arms": "手臂", "pmr.how.arms": "握拳并绷紧前臂", "pmr.note.arms": "手臂温暖、沉重、发麻",
      "pmr.g.head": "脸和颈", "pmr.how.head": "紧闭双眼，下巴贴胸", "pmr.note.head": "额头、眼皮、下颌、后脑",
      "pmr.g.hips": "骨盆和大腿", "pmr.how.hips": "夹紧臀部和大腿", "pmr.note.hips": "骨盆、腰、沉重的腿",
      "pmr.g.legs": "小腿和脚", "pmr.how.legs": "脚尖勾起，绷紧小腿和脚", "pmr.note.legs": "小腿、脚、脚趾",
      "pmr.w.all": "整个身体", "pmr.h.all1": "从上到下：手、肩、脸、腹、腿", "pmr.h.all2": "还有哪里紧？随呼气交出去",
      "pmr.w.in": "深深吸气…", "pmr.w.outb": "…慢慢呼气", "pmr.w.lie": "再躺一会儿", "pmr.h.lie": "想睁眼时再睁开，不急",
      "pmr.w.after": "更沉，更静", "pmr.h.after": "肩膀比开始时低了吗？只是留意——哪怕很小的差别也是结果。",
      "pmr.step": "{i} / {n}", "pmr.done": "完成",
    },
    ja: {
      "rite.progressivnaya-relaksaciya": "漸進的筋弛緩", "pmr.kicker": "生きた物語 · からだ",
      "pmr.vs.sub": "力を入れて——水へ手放す。",
      "pmr.vs.how": "横になるか、もたれて座る。水から石がひとつずつ浮かぶ：手、肩、顔、お腹、脚。",
      "pmr.vs.hold": "吸って——その筋肉に力を入れ、指を水に置いたまま。石は押し沈み、震え、振動が強まる。5〜7秒。",
      "pmr.vs.drop": "吐いて——指も筋肉も一度に離す。石は沈む。30秒ほど、ただ気づく：温かさ、重さ、じんわり。",
      "pmr.vs.eyes": "目を閉じてもいい：指は画面のどこでも効く。音と振動が導く。触れなければ、こちらで進める。",
      "pmr.vs.stop": "力は半分くらい。鋭い痛みや強まる痛み——すぐ離す。けがの部位は心の中だけで。",
      "pmr.o.lead": "長さ", "pmr.o.len": "{n}分", "pmr.start": "石を取る",
      "pmr.w.enter": "落ち着く", "pmr.h.enter1": "横になるか、もたれて座る。手のひらは上", "pmr.h.enter2": "ふつうの呼吸を二回", "pmr.h.enter3": "からだのどこがもう固い？ただ気づく",
      "pmr.p.hold": "吸って——力を入れ、指を置いたまま", "pmr.p.hold2": "吸って——力を入れる", "pmr.p.release": "離す", "pmr.p.out": "吐きながら——一度に",
      "pmr.p.tap": "力を入れている間、指を置いたまま", "pmr.p.auto": "触れなくていい——こちらで進める、一緒に呼吸を", "pmr.p.long": "もう十分——吐きながら離す",
      "pmr.n.look": "評価せず、ただ見る", "pmr.n.cmp": "隣の部位と比べて：どちらが柔らかい？",
      "pmr.g.hands": "手", "pmr.how.hands": "こぶしを握る", "pmr.note.hands": "手のひらの温かさ、じんわり、重さ",
      "pmr.g.forearms": "前腕", "pmr.how.forearms": "手首を内側へ曲げる", "pmr.note.forearms": "前腕と手——重くなった？",
      "pmr.g.shoulders": "肩", "pmr.how.shoulders": "肩を耳へ引き上げる", "pmr.note.shoulders": "肩が前より下がる",
      "pmr.g.face": "顔", "pmr.how.face": "目をぎゅっと閉じ、顔全体をしかめる", "pmr.note.face": "額、まぶた、頬——何がゆるんだ",
      "pmr.g.neck": "首", "pmr.how.neck": "あごをそっと胸へ", "pmr.note.neck": "のどと後頭部",
      "pmr.g.belly": "お腹", "pmr.how.belly": "お腹を少し引いて固める", "pmr.note.belly": "息がお腹を自由に動く",
      "pmr.g.glutes": "お尻", "pmr.how.glutes": "お尻を締める", "pmr.note.glutes": "骨盤と腰",
      "pmr.g.thighs": "太もも", "pmr.how.thighs": "脚は置いたまま太ももに力を", "pmr.note.thighs": "脚の重さ",
      "pmr.g.shins": "ふくらはぎ", "pmr.how.shins": "つま先を手前へ", "pmr.note.shins": "ふくらはぎ——温かさ、重さ",
      "pmr.g.feet": "足", "pmr.how.feet": "つま先を伸ばし足に力を", "pmr.note.feet": "足と足指",
      "pmr.g.arms": "腕", "pmr.how.arms": "こぶしと前腕に力を", "pmr.note.arms": "腕の温かさ、重さ、じんわり",
      "pmr.g.head": "顔と首", "pmr.how.head": "目をぎゅっと、あごを胸へ", "pmr.note.head": "額、まぶた、あご、後頭部",
      "pmr.g.hips": "骨盤と太もも", "pmr.how.hips": "お尻と太ももを締める", "pmr.note.hips": "骨盤、腰、重い脚",
      "pmr.g.legs": "ふくらはぎと足", "pmr.how.legs": "つま先を手前へ、ふくらはぎと足に力を", "pmr.note.legs": "ふくらはぎ、足、足指",
      "pmr.w.all": "からだ全体", "pmr.h.all1": "上から下へ：手、肩、顔、お腹、脚", "pmr.h.all2": "まだ固いところは？吐く息で手放す",
      "pmr.w.in": "深く吸って…", "pmr.w.outb": "…ゆっくり吐く", "pmr.w.lie": "もう少しこのまま", "pmr.h.lie": "目を開けたくなったら。急がずに",
      "pmr.w.after": "重く、静かに", "pmr.h.after": "肩は始めより下がった？ただ気づく——小さな違いも結果です。",
      "pmr.step": "{i} / {n}", "pmr.done": "完了",
    },
    ko: {
      "rite.progressivnaya-relaksaciya": "점진적 이완", "pmr.kicker": "살아 있는 이야기 · 몸",
      "pmr.vs.sub": "조이고 — 물에 놓아 주기.",
      "pmr.vs.how": "눕거나 기대어 앉는다. 물에서 돌이 하나씩 떠오른다: 손, 어깨, 얼굴, 배, 다리.",
      "pmr.vs.hold": "들이쉬며 — 그 근육에 힘을 주고 손가락을 물 위에 둔다. 돌이 눌려 들어가며 떨리고, 진동이 커진다. 5–7초.",
      "pmr.vs.drop": "내쉬며 — 손가락과 근육을 한 번에 놓는다. 돌이 가라앉는다. 30초 동안 그저 알아차린다: 따뜻함, 무게, 저릿함.",
      "pmr.vs.eyes": "눈을 감아도 된다: 손가락은 화면 어디서나 되고, 소리와 진동이 이끈다. 닿지 않으면 내가 이끈다.",
      "pmr.vs.stop": "절반 정도의 힘으로. 날카롭거나 커지는 통증 — 바로 놓는다. 다친 부위는 마음속으로만.",
      "pmr.o.lead": "길이", "pmr.o.len": "{n}분", "pmr.start": "돌 집기",
      "pmr.w.enter": "자리 잡기", "pmr.h.enter1": "눕거나 기대어 앉기. 손바닥은 위로", "pmr.h.enter2": "평소대로 두 번 숨쉬기", "pmr.h.enter3": "몸 어디가 이미 굳어 있나? 그저 알아차리기",
      "pmr.p.hold": "들이쉬며 — 힘주고 손가락 유지", "pmr.p.hold2": "들이쉬며 — 힘주기", "pmr.p.release": "놓기", "pmr.p.out": "내쉬며 — 한 번에",
      "pmr.p.tap": "근육에 힘이 들어간 동안 손가락 유지", "pmr.p.auto": "닿지 않아도 — 내가 이끈다, 함께 숨쉬기", "pmr.p.long": "충분해 — 내쉬며 놓기",
      "pmr.n.look": "판단 없이 그저 보기", "pmr.n.cmp": "옆 부위와 비교: 어디가 더 부드럽나?",
      "pmr.g.hands": "손", "pmr.how.hands": "주먹 쥐기", "pmr.note.hands": "손바닥의 따뜻함, 저릿함, 무게",
      "pmr.g.forearms": "아래팔", "pmr.how.forearms": "손목을 안쪽으로 굽히기", "pmr.note.forearms": "아래팔과 손 — 더 무거운가?",
      "pmr.g.shoulders": "어깨", "pmr.how.shoulders": "어깨를 귀 쪽으로 올리기", "pmr.note.shoulders": "어깨가 전보다 낮게 내려간다",
      "pmr.g.face": "얼굴", "pmr.how.face": "눈을 꽉 감고 얼굴 전체 찡그리기", "pmr.note.face": "이마, 눈꺼풀, 볼 — 무엇이 부드러워졌나",
      "pmr.g.neck": "목", "pmr.how.neck": "턱을 가슴 쪽으로 살짝 누르기", "pmr.note.neck": "목구멍과 뒷머리",
      "pmr.g.belly": "배", "pmr.how.belly": "배를 살짝 당겨 힘주기", "pmr.note.belly": "숨이 배에서 자유롭게 움직인다",
      "pmr.g.glutes": "엉덩이", "pmr.how.glutes": "엉덩이 조이기", "pmr.note.glutes": "골반과 허리",
      "pmr.g.thighs": "허벅지", "pmr.how.thighs": "다리는 둔 채 허벅지에 힘주기", "pmr.note.thighs": "다리의 무게",
      "pmr.g.shins": "종아리", "pmr.how.shins": "발끝을 몸 쪽으로 당기기", "pmr.note.shins": "종아리 — 따뜻함, 무게",
      "pmr.g.feet": "발", "pmr.how.feet": "발끝을 뻗고 발에 힘주기", "pmr.note.feet": "발과 발가락",
      "pmr.g.arms": "팔", "pmr.how.arms": "주먹 쥐고 아래팔에 힘주기", "pmr.note.arms": "팔의 따뜻함, 무게, 저릿함",
      "pmr.g.head": "얼굴과 목", "pmr.how.head": "눈 꽉, 턱은 가슴으로", "pmr.note.head": "이마, 눈꺼풀, 턱, 뒷머리",
      "pmr.g.hips": "골반과 허벅지", "pmr.how.hips": "엉덩이와 허벅지 조이기", "pmr.note.hips": "골반, 허리, 무거운 다리",
      "pmr.g.legs": "종아리와 발", "pmr.how.legs": "발끝은 몸 쪽, 종아리와 발에 힘", "pmr.note.legs": "종아리, 발, 발가락",
      "pmr.w.all": "온몸", "pmr.h.all1": "위에서 아래로: 손, 어깨, 얼굴, 배, 다리", "pmr.h.all2": "아직 긴장이 남았나? 내쉬며 내려놓기",
      "pmr.w.in": "깊게 들이쉬고…", "pmr.w.outb": "…천천히 내쉬기", "pmr.w.lie": "조금 더 머물기", "pmr.h.lie": "원할 때 눈을 뜨기. 서두르지 않기",
      "pmr.w.after": "더 무겁고 더 고요하게", "pmr.h.after": "어깨가 처음보다 낮아졌나? 그저 알아차리기 — 작은 차이도 결과다.",
      "pmr.step": "{i} / {n}", "pmr.done": "완료",
    },
  };
  const I = window.DSMi18n;
  if (I && I.extend) Object.keys(WORDS).forEach((l) => I.extend(l, WORDS[l]));

  const CSS = `
  .rite-pmr .rite-center { top: 15%; }
  .rite-pmr .rite-word { font-family: var(--serif); font-size: clamp(34px, 10vw, 52px); line-height: 1.1; margin-top: 0; letter-spacing: .01em; }
  .rite-pmr .rite-hint { font-size: clamp(16px, 4.4vw, 19px); max-width: 19em; margin-top: 12px; }
  .rite-pmr .pmr-sub { margin-top: 10px; font-size: 13px; letter-spacing: .14em; text-transform: lowercase; color: var(--ink-faint); text-shadow: var(--shadow-text); min-height: 1.3em; transition: opacity .8s; }
  .pmr-world { position: fixed; inset: 0; pointer-events: none; z-index: 1; overflow: hidden; }
  .pmr-st { position: absolute; left: 0; top: 0; width: 0; height: 0; will-change: transform; }
  .pmr-a, .pmr-b, .pmr-rf { position: absolute; overflow: hidden; }
  .pmr-a { bottom: 0; }
  .pmr-b, .pmr-rf { top: 0; }
  .pmr-a img, .pmr-b img, .pmr-rf img { position: absolute; left: 0; display: block; }
  .pmr-b { -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,.95), rgba(0,0,0,.35) 55%, transparent); mask-image: linear-gradient(to bottom, rgba(0,0,0,.95), rgba(0,0,0,.35) 55%, transparent); }
  .pmr-b img { filter: brightness(.46) saturate(.55) sepia(.25) hue-rotate(120deg) blur(.7px); opacity: .85; }
  .pmr-rf { opacity: .22; filter: blur(1.3px) brightness(.85); -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,.9), transparent 70%); mask-image: linear-gradient(to bottom, rgba(0,0,0,.9), transparent 70%); }
  .pmr-rf img { transform: scaleY(-1); }
  .pmr-men { position: absolute; top: -3px; height: 6px; border-radius: 50%; border-top: 1px solid rgba(255,255,255,.3); filter: blur(.5px); }
  .pmr-sh { position: absolute; top: -6px; height: 14px; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,12,20,.45), rgba(0,12,20,.12) 65%, transparent); }
  .pmr-glint { position: absolute; left: 0; top: 0; width: 0; height: 0; will-change: transform, opacity; }
  .pmr-glint::before { content: ""; position: absolute; left: calc(-34px * var(--k, 1)); top: calc(-11px * var(--k, 1)); width: calc(68px * var(--k, 1)); height: calc(22px * var(--k, 1)); border-radius: 50%;
    background: radial-gradient(closest-side, rgba(255,214,150,.85), rgba(255,170,90,.38) 45%, rgba(255,150,70,0) 100%); mix-blend-mode: screen; filter: blur(2px); opacity: var(--g, .7); }
  .pmr-glint::after { content: ""; position: absolute; left: calc(-3px * var(--k, 1)); top: calc(-2px * var(--k, 1)); width: calc(6px * var(--k, 1)); height: calc(4px * var(--k, 1)); border-radius: 50%; background: rgba(255,238,205,.95); filter: blur(.6px); opacity: var(--g, .7); }
  @media (prefers-reduced-motion: reduce) { .pmr-st { transition: none; } }`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const V = window.DSMVoice;
    const TT = window.DSMTouch;
    const cfg = Object.assign({ min: 8 }, ls.get("dsm_pmr_cfg", {}));
    if (!LENS.includes(cfg.min)) cfg.min = 8;
    const history = ls.get("dsm_pmr_v1", []);
    const demo = Number(ls.get("dsm_pmr_demo", 0)) || 0; // recording aid: seconds of observing per group
    let alive = true, ended = false, phase = "setup", clock = 0, e = 0, starting = false;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    let plan = null, gi = -1, sub = "", subT = 0, hintK = -1, autoMode = false, autoShown = false, tapShown = 0;
    let hold = null, needUp = false, tenseT = 0, tense = 0, nextTick = 0, releaseShown = false, longShown = false;
    let chopBase = 0.7, warm = 0, tremor = 0, holds = [], autos = 0;
    const stones = [];
    const glints = [];

    if (!document.getElementById("pmr-css")) {
      const st = document.createElement("style");
      st.id = "pmr-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-whm", "rite-pmr");
    scr.insertAdjacentHTML("beforeend", `
      <div class="whm-top layer">
        <div class="whm-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="rite-center" style="opacity:0">
        <div class="rite-word"></div>
        <div class="rite-hint"></div>
        <div class="pmr-sub"></div>
      </div>
      <div class="run-foot layer whm-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { word: $(".rite-word"), hint: $(".rite-hint"), sub: $(".pmr-sub"), top: $(".whm-round"), ctl: $(".ctl"), center: $(".rite-center"), verses: $(".whm-verses") };
    $(".rite-x").addEventListener("click", () => leave(false));
    const world = document.createElement("div");
    world.className = "pmr-world";
    document.body.appendChild(world);

    /* ---------------- words rise out of the water and evaporate */
    function surface(el, text) {
      text = text || "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      if (!el.textContent || !el.animate) { el.textContent = text; if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 800, easing: "cubic-bezier(.2,.7,.2,1)" }); return; }
      const out = el.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-12px) scale(1.03)", filter: "blur(5px)" }], { duration: 360, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => {
        if (!alive) return;
        el.textContent = el.dataset.t;
        out.cancel();
        if (el.dataset.t) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 700, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
    }
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    const goodVoice = () => Boolean(V && V.good && V.good(ctx.lang));
    const say = (txt) => { if (goodVoice()) V.say(txt, ctx.lang, { force: true, rate: 0.9, pitch: 0.95, volume: 0.85 }); };
    const soundOn = () => ctx.soundOn() && AC;
    const bowl = (f, d, g) => { if (soundOn() && AC.playCue) AC.playCue(f, d, g); };
    const breath = (inhale, dur, level = 0.4) => { if (soundOn() && AC.playBreath) AC.playBreath({ inhale, dur, level, warmth: 0.6 }); };

    /* ---------------- the opening: lines out of the water (as in Wim Hof), the length, the 0–10, one stone */
    const optWord = () => `<button type="button" class="wv-opt" data-k="min"><span>${esc(t("pmr.o.len", { n: cfg.min }))}</span></button>`;
    if (!document.getElementById("whm-wave-svg")) {
      document.body.insertAdjacentHTML("beforeend", `<svg id="whm-wave-svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="whm-wave" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence id="whm-wave-t" type="fractalNoise" baseFrequency="0.008 0.06" numOctaves="1" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    }
    let verseEls = [], rose = new WeakSet(), autoRise = null, userTouched = false;
    function renderVerses() {
      const v = (cls, html) => `<div class="wv ${cls}">${html}</div>`;
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || t("pmr.kicker")))}</div><h1>${esc(typo(t("rite." + ID)))}</h1><p class="wv-sub">${esc(typo(t("pmr.vs.sub")))}</p><p class="wv-scrollhint">${esc(typo(t("whm.vs.scroll")))}<i>↓</i></p>`)}
        ${v("", `<p>${esc(typo(t("pmr.vs.how")))}</p>`)}
        ${v("", `<p>${esc(typo(t("pmr.vs.hold")))}</p>`)}
        ${v("", `<p>${esc(typo(t("pmr.vs.drop")))}</p>`)}
        ${v("", `<p class="wv-quiet">${esc(typo(t("pmr.vs.eyes")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(t("pmr.vs.stop")))}</p>`)}
        ${ctx.stepSec ? "" : v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(t("whm.o.tapHint")))}</p><p>${esc(t("pmr.o.lead"))} ${optWord()}</p>`)}
        ${v("wv-noise", `<p>${esc(typo(t("whm.vs.noise")))}</p><div class="wv-scale"></div>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        cfg.min = LENS[(LENS.indexOf(cfg.min) + 1) % LENS.length];
        ls.set("dsm_pmr_cfg", cfg);
        SN.haptic("select");
        const tmp = document.createElement("div");
        tmp.innerHTML = optWord();
        b.innerHTML = tmp.firstChild.innerHTML;
        syncUnder(b.closest(".wv"));
        b.animate && b.animate([{ opacity: 0.2, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 420 });
      }));
      ui.verses.querySelectorAll(".wv").forEach((box) => {
        const a = document.createElement("div");
        a.className = "wv-a";
        while (box.firstChild) a.appendChild(box.firstChild);
        box.appendChild(a);
        syncUnder(box);
      });
      const noise = ui.verses.querySelector(".wv-scale");
      if (ctx.waterScale) ctx.waterScale(noise, noiseVal, (val) => { noiseVal = val; });
    }
    function syncUnder(box) {
      let u = box.querySelector(".wv-u");
      if (!u) { u = document.createElement("div"); u.className = "wv-u"; u.setAttribute("aria-hidden", "true"); box.appendChild(u); }
      const a = box.querySelector(".wv-a");
      u.innerHTML = "";
      a.childNodes.forEach((n) => { if (n.nodeType === 1 && !n.classList.contains("wv-scale")) u.appendChild(n.cloneNode(true)); });
      u.querySelectorAll("button").forEach((b) => b.setAttribute("tabindex", "-1"));
    }
    function mountVerses() {
      renderVerses();
      verseEls = Array.from(ui.verses.querySelectorAll(".wv"));
      ui.verses.scrollTop = 0;
      const stop = () => { userTouched = true; autoRise = null; };
      ["pointerdown", "wheel", "touchstart"].forEach((ev) => ui.verses.addEventListener(ev, stop, { passive: true }));
      const first = verseEls[0];
      autoRise = { from: 0, to: first ? Math.max(0, first.offsetTop - innerHeight * 0.34) : 0, t: 0, dur: 3.2 };
    }
    function styleVerses(dt) {
      if (!verseEls.length) return;
      if (autoRise && !userTouched) {
        autoRise.t += dt;
        ui.verses.scrollTop = autoRise.from + (autoRise.to - autoRise.from) * ease(autoRise.t / autoRise.dur);
        if (autoRise.t >= autoRise.dur) autoRise = null;
      }
      const vh = innerHeight, water = vh * 0.68, air = vh * 0.2;
      const wt = document.getElementById("whm-wave-t");
      if (wt && Math.floor(clock * 30) % 2 === 0) wt.setAttribute("baseFrequency", `${(0.008 + Math.sin(clock * 0.7) * 0.002).toFixed(4)} ${(0.06 + Math.sin(clock * 1.1) * 0.012).toFixed(4)}`);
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
        const cy = r.top + r.height * 0.5;
        const up = clamp01((air + r.height * 0.3 - cy) / (vh * 0.22));
        el.style.opacity = ((1 - deep * 0.9) * (1 - up)).toFixed(3);
        el.style.filter = up > 0.02 ? `blur(${(up * 6).toFixed(2)}px)` : "none";
        el.style.transform = up > 0.001 ? `translate3d(0, ${(-up * 18).toFixed(2)}px, 0) scale(${(1 + up * 0.04).toFixed(4)})` : "none";
        if (wl > r.height * 0.5 && !rose.has(el)) {
          rose.add(el);
          const wp = W.screenToWater(innerWidth * (0.35 + 0.3 * ((i * 0.37) % 1)), Math.max(water + 30, vh * 0.74));
          if (wp) W.ripple(wp[0], wp[1], 0.55);
        }
      }
    }
    function dissolveVerses() {
      verseEls.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight || !el.animate) return;
        el.animate([{ opacity: el.style.opacity || 1, transform: el.style.transform || "none", filter: el.style.filter || "none" },
          { opacity: 0, transform: "translate3d(0,-40px,0)", filter: "blur(8px)", letterSpacing: ".16em" }],
          { duration: 1100, delay: i * 40, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
      });
      setTimeout(() => { ui.verses.remove(); verseEls = []; }, 1400);
    }

    /* ---------------- the lake as the lying body: head at your feet on the screen, feet toward the horizon */
    function spot(u, s) {
      const H = innerHeight, Wd = innerWidth;
      const hy = W.horizonY();
      const near = H * 0.8, far = hy + (near - hy) * 0.3;
      const y = lerp(near, far, Math.pow(clamp01(u), 0.85));
      const c = W.screenToWater(Wd / 2, y);
      if (!c) return { x: 0, z: 6, y };
      const e2 = W.screenToWater(Wd / 2 + Math.min(Wd, H * 0.7) * 0.42, y);
      const half = e2 ? Math.abs(e2[0] - c[0]) : 1.5;
      return { x: c[0] + s * half, z: c[1], y };
    }
    const sunLight = () => { const s = W._sun; return [s && s.dir && s.dir[0] > 0.02 ? 0.45 : -0.45, -0.6, 0.66]; };

    /* ---------------- a river stone, half in the water: the dry top, the dim part under the surface, a reflection */
    function makeStone(gk, side, idx) {
      const g = G[gk];
      const p = spot(g.u, g.pair ? side * g.s : 0);
      const ref = spot(0, 0);
      const k = clamp(ref.z / Math.max(0.5, p.z), 0.42, 1.15);
      const scale = clamp(Math.min(innerWidth, innerHeight * 0.62) / 375, 0.85, 1.5);
      const w = Math.round((72 + g.mass * 84) * Math.pow(k, 0.75) * scale), h = Math.round(w * (0.5 + ((idx * 7 + side * 3 + 11) % 5) * 0.03));
      const seed = 5200 + idx * 31 + (side > 0 ? 7 : 0);
      const url = window.DSMStones && window.DSMStones.renderStone({ seed, w, h, mineral: g.min, wet: 0.55, flat: 0.42, sq: 2.05 + ((idx * 5 + side) % 4) * 0.12, dpr: Math.min(window.devicePixelRatio || 1, 2), light: sunLight() });
      const el = document.createElement("div");
      el.className = "pmr-st";
      const img = (cls) => `<div class="${cls}" style="left:${-w / 2}px;width:${w}px;height:${cls === "pmr-a" ? h : Math.round(h * 1.1)}px"><img alt="" src="${url || ""}" style="width:${w}px;height:${h}px"></div>`;
      el.innerHTML = `<div class="pmr-sh" style="left:${-w * 0.6}px;width:${w * 1.2}px"></div>${img("pmr-b")}${img("pmr-rf")}${img("pmr-a")}<div class="pmr-men" style="left:${-w * 0.46}px;width:${w * 0.92}px"></div>`;
      world.appendChild(el);
      const S = {
        el, w, h, x: p.x, z: p.z, side, gk,
        a: el.querySelector(".pmr-a img"), b: el.querySelector(".pmr-b img"), rf: el.querySelector(".pmr-rf img"), men: el.querySelector(".pmr-men"), sh: el.querySelector(".pmr-sh"),
        d: h * 1.15, dT: h * 0.24, tremX: 0, gone: false, sinkT: -1, rise: 0,
      };
      stones.push(S);
      setDepth(S);
      return S;
    }
    function setDepth(S) {
      const d = S.d, h = S.h;
      S.a.style.top = `${(d).toFixed(1)}px`;          // the dry part above the waterline
      S.b.style.top = `${(d - h).toFixed(1)}px`;      // what is under the water, seen through it
      S.rf.style.top = `${(-d).toFixed(1)}px`;        // the dry part mirrored in the water
      const tx = `translateX(${S.tremX.toFixed(2)}px)`;
      S.a.style.transform = tx;
      S.b.style.transform = `translateX(${(S.tremX * 0.6 + Math.sin(clock * 2.1 + S.x) * 0.8).toFixed(2)}px) scaleX(1.03)`;
      S.rf.style.transform = `scaleY(-1) ${tx}`;
      const dry = clamp01(1 - d / h);
      S.men.style.opacity = (dry > 0.02 ? 0.35 + tense * 0.5 : 0).toFixed(2);
      S.men.style.transform = `scaleX(${(0.96 - tense * 0.08).toFixed(3)})`;
      S.sh.style.opacity = (dry * (0.7 + tense * 0.3)).toFixed(2);
    }
    function placeStone(S) {
      const q = W.waterToScreen(S.x, 0, S.z);
      if (!q) { S.el.style.opacity = "0"; return; }
      S.el.style.opacity = "1";
      S.el.style.transform = `translate3d(${q[0].toFixed(1)}px, ${q[1].toFixed(1)}px, 0)`;
    }
    function glintAt(S) {
      const el = document.createElement("div");
      el.className = "pmr-glint";
      const ref = spot(0, 0);
      el.style.setProperty("--k", clamp(ref.z / Math.max(0.5, S.z), 0.4, 1.1).toFixed(3));
      world.insertBefore(el, world.firstChild);
      const G2 = { el, x: S.x, z: S.z, g: 0, gT: 0.75, ph: Math.random() * 6 };
      glints.push(G2);
      return G2;
    }
    function placeGlint(G2, dt) {
      G2.g += (G2.gT - G2.g) * (1 - Math.exp(-dt * 1.2));
      const q = W.waterToScreen(G2.x, 0, G2.z);
      if (!q) return;
      G2.el.style.transform = `translate3d(${q[0].toFixed(1)}px, ${(q[1] + 3).toFixed(1)}px, 0)`;
      G2.el.style.setProperty("--g", (G2.g * (0.88 + 0.12 * Math.sin(clock * 0.9 + G2.ph))).toFixed(3));
    }

    /* ---------------- sound of the stone: surfacing bubble, a held strain, the plop */
    let strain = null;
    function strainOn() {
      if (!soundOn() || strain || !AC.getContext) return;
      try {
        const c = AC.getContext();
        if (!c || c.state !== "running") return;
        const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
        const d = n.getChannelData(0);
        let b = 0;
        for (let i = 0; i < d.length; i++) { b = b * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = b * 6; } // a soft, dark rumble
        const src = c.createBufferSource(); src.buffer = n; src.loop = true;
        const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 320; bp.Q.value = 0.8;
        const g = c.createGain(); g.gain.value = 0.0001;
        src.connect(bp); bp.connect(g); g.connect(c.destination);
        src.start();
        strain = { c, src, bp, g };
      } catch (_) { strain = null; }
    }
    function strainSet(u) {
      if (!strain) return;
      const now = strain.c.currentTime;
      strain.g.gain.setTargetAtTime(0.0001 + u * u * 0.05, now, 0.15);
      strain.bp.frequency.setTargetAtTime(300 + u * 260, now, 0.3);
    }
    function strainOff() {
      if (!strain) return;
      const s = strain; strain = null;
      try { s.g.gain.cancelScheduledValues(s.c.currentTime); s.g.gain.setTargetAtTime(0.0001, s.c.currentTime, 0.04); s.src.stop(s.c.currentTime + 0.3); } catch (_) {}
    }
    const plop = (mass) => { if (TT && TT.tap) TT.tap("water", { size: clamp(0.55 + mass * 0.45, 0, 1), level: 1, haptic: "heavy", silent: !soundOn() }); else SN.haptic("heavy"); };

    /* ---------------- the plan: groups fitted into the time there is */
    function makePlan() {
      const total = ctx.stepSec ? clamp(ctx.stepSec, 150, 900) : cfg.min * 60;
      const keys = total >= 400 ? PLAN[8] : PLAN[5];
      const enter = total >= 400 ? 26 : 16;
      const exit = total >= 400 ? 44 : 32;
      const per = (total - enter - exit) / keys.length;
      const obs = demo || clamp(per - 11, 12, 34);
      return { total, keys, enter, exit, obs };
    }
    const stoneTone = (gk) => 520 * Math.pow(2, -1.3 * G[gk].u);

    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      askMotion();
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      AMB.duck(0.3);
      plan = makePlan();
      chopBase = Math.min(0.6, W.params.chopT != null ? W.params.chopT : 0.6);
      ctx.track("pmr_start", { min: Math.round(plan.total / 60), groups: plan.keys.length });
      setTimeout(() => {
        if (!alive) return;
        ui.center.style.opacity = "1";
        phase = "enter"; e = 0;
        surface(ui.word, t("pmr.w.enter"));
        surface(ui.hint, t("pmr.h.enter1"));
        bowl(330, 0.9, 0.028);
        say(t("pmr.w.enter"));
      }, 900);
    }

    /* ---------------- a group: a stone surfaces → you tense (hold) → you let go (it sinks) → you observe */
    function startGroup(i) {
      gi = i; sub = "rise"; subT = 0; hintK = -1; tenseT = 0; tense = 0; releaseShown = false; longShown = false;
      const gk = plan.keys[i];
      ui.top.textContent = t("pmr.step", { i: i + 1, n: plan.keys.length });
      surface(ui.word, t(`pmr.g.${gk}`));
      surface(ui.hint, t(`pmr.how.${gk}`));
      surface(ui.sub, "");
      const sides = G[gk].pair ? [-1, 1] : [0];
      const made = sides.map((s) => makeStone(gk, s, i));
      made.forEach((S, j) => {
        S.rise = 0.001 + j * 0.12;
        setTimeout(() => { if (alive) W.ripple(S.x, S.z, 0.35); }, j * 120);
      });
      if (TT && TT.tap) TT.tap("water", { size: 0.25, level: 0.5, haptic: "soft", silent: !soundOn() });
      bowl(stoneTone(gk), 0.7, 0.018);
      say(`${t(`pmr.g.${gk}`)}. ${t(`pmr.how.${gk}`)}`);
    }
    const cur = () => stones.filter((S) => S.gk === plan.keys[gi] && !S.gone);

    function startTense(by) {
      if (sub === "tense") { if (by === "touch") hold.by = "touch"; return; }
      sub = "tense"; subT = 0; tenseT = 0; nextTick = 0;
      hold = { by };
      if (by === "auto") autos++;
      surface(ui.sub, by === "auto" && !autoShown ? t("pmr.p.auto") : "");
      if (by === "auto") autoShown = true;
      breath(true, 3.2, 0.42);
      strainOn();
      SN.haptic("soft");
    }
    function cancelTense() {
      // a tap is not a tension: the stone comes back up, a hint, nothing lost
      sub = "wait"; subT = 0; hold = null; tense = 0;
      strainOff();
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide(0.2);
      if (tapShown < 2) { tapShown++; surface(ui.sub, t("pmr.p.tap")); }
      cur().forEach((S) => { S.dT = S.h * 0.24; });
    }
    function drop() {
      const gk = plan.keys[gi];
      holds.push(Math.round(tenseT * 10) / 10);
      sub = "drop"; subT = 0;
      if (hold && hold.by === "touch") autoMode = false;
      hold = null;
      strainOff();
      breath(false, 5.5, 0.48);
      SN.haptic("heavy");
      const list = cur();
      list.forEach((S, j) => { S.sinkT = 0; S.vy = 0; S.delay = j * 0.05; });
      setTimeout(() => { if (alive) plop(G[gk].mass); }, 230);
      setTimeout(() => { if (alive) SN.haptic("soft"); }, 520);
      setTimeout(() => {
        if (!alive) return;
        list.forEach((S) => { W.ripple(S.x, S.z, 1.25); glintAt(S); });
      }, 220);
      setTimeout(() => { if (alive) list.forEach((S) => W.ripple(S.x, S.z + 0.05, 0.6)); }, 700);
      setTimeout(() => { if (alive) list.forEach((S) => W.ripple(S.x, S.z - 0.05, 0.35)); }, 1350);
      warm = 1;
      chopBase = Math.max(0.05, chopBase * 0.8);
      surface(ui.word, t(`pmr.g.${gk}`));
      surface(ui.hint, t("pmr.p.out"));
      surface(ui.sub, "");
    }
    function toObserve() {
      sub = "obs"; subT = 0; hintK = -1;
    }

    function toAll() {
      phase = "all"; e = 0; gi = -1; sub = "";
      ui.top.textContent = "";
      surface(ui.word, t("pmr.w.all"));
      surface(ui.hint, t("pmr.h.all1"));
      surface(ui.sub, "");
      // the warmth walks the body once more, top to bottom: each glint brightens with its own low tone
      glints.forEach((G2, i) => setTimeout(() => {
        if (!alive) return;
        G2.g = 1.25; G2.gT = 0.95;
        W.ripple(G2.x, G2.z, 0.25);
        bowl(520 * Math.pow(2, -1.3 * (i / Math.max(1, glints.length - 1))), 1.6, 0.012);
      }, 600 + i * 520));
      say(t("pmr.w.all"));
    }
    function toAfter() {
      if (phase === "after") return;
      phase = "after"; e = 0;
      AMB.duck(0.2);
      surface(ui.word, t("pmr.w.after"));
      surface(ui.hint, t("pmr.h.after"));
      surface(ui.sub, "");
      bowl(262, 1.4, 0.03);
      history.push({ ts: Date.now(), sec: Math.round(plan.total), groups: plan.keys.length, holds, auto: autos });
      ls.set("dsm_pmr_v1", history.slice(-40));
      ctx.track("pmr_done", { groups: plan.keys.length, auto: autos });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 643, w: 150, h: 86, mineral: "jade", label: ctx.doneLabel || t("pmr.done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- the finger: down = tense, up = let go (anywhere on the water, eyes closed too) */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".whm-top, .whm-foot, .stone, button, a, input, .whm-verses");
    let pid = null;
    const onDown = (ev) => {
      if (!alive || skip(ev) || pid != null) return;
      if (phase === "group" && !needUp && (sub === "rise" || sub === "wait" || sub === "tense")) {
        pid = ev.pointerId;
        startTense("touch");
        return;
      }
      // touching the water at any other time is just touching the water
      if (phase !== "setup") {
        const wp = W.screenToWater(ev.clientX, Math.max(ev.clientY, W.horizonY() + 14));
        if (wp) W.ripple(wp[0], wp[1], 0.3);
      }
    };
    const onUp = (ev) => {
      if (needUp && pid == null) needUp = false;
      if (ev.pointerId !== pid) return;
      pid = null;
      needUp = false;
      if (phase !== "group" || sub !== "tense" || !hold || hold.by !== "touch") return;
      if (tenseT < 1.2) cancelTense();
      else drop();
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    document.documentElement.dataset.riteTap = "1";

    /* ---------------- the hand holding the phone: a contracted muscle trembles, the phone feels it */
    let motionAsked = false, grav = null, shake = 0;
    function askMotion() {
      if (motionAsked) return;
      motionAsked = true;
      try {
        const DME = window.DeviceMotionEvent;
        if (DME && typeof DME.requestPermission === "function") DME.requestPermission().catch(() => {});
      } catch (_) {}
    }
    function feed(x, y, z) {
      if (!alive || x == null) return;
      if (!grav) grav = [x, y, z];
      grav[0] += (x - grav[0]) * 0.1; grav[1] += (y - grav[1]) * 0.1; grav[2] += (z - grav[2]) * 0.1;
      const m = Math.hypot(x - grav[0], y - grav[1], z - grav[2]);
      shake = shake * 0.85 + clamp(m / 1.2, 0, 1) * 0.15;
    }
    const onMotion = (ev) => { const a = ev.accelerationIncludingGravity; if (a && a.x != null) feed(a.x, a.y, a.z); };
    window.addEventListener("devicemotion", onMotion);
    const tg = window.Telegram && window.Telegram.WebApp;
    let tgAcc = null;
    try {
      if (tg && tg.initData && tg.Accelerometer && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0")) {
        tg.Accelerometer.start({ refresh_rate: 60 }, () => {});
        tgAcc = () => feed(tg.Accelerometer.x, tg.Accelerometer.y, tg.Accelerometer.z);
        tg.onEvent("accelerometerChanged", tgAcc);
      }
    } catch (_) {}

    let paused = false;
    const onVis = () => {
      if (document.hidden) {
        paused = true;
        if (phase === "group" && sub === "tense") { pid = null; cancelTense(); surface(ui.sub, ""); }
        return;
      }
      paused = false;
    };
    document.addEventListener("visibilitychange", onVis);

    /* ---------------- per-frame nature */
    const frame = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      clock += dt;
      if (phase === "setup") { styleVerses(dt); W.set("chop", 0.25); return; }
      if (paused) return;
      if (phase !== "after") ctx.addTime(dt);
      e += dt;
      tremor += dt;
      glints.forEach((G2) => placeGlint(G2, dt));
      stones.forEach((S) => stepStone(S, dt));
      warm = Math.max(0, warm - dt / (plan ? Math.max(8, plan.obs * 0.8) : 10));

      if (phase === "enter") {
        const n = plan.enter;
        if (e > n * 0.3 && ui.hint.dataset.t === t("pmr.h.enter1")) { surface(ui.hint, t("pmr.h.enter2")); breath(true, 3.5, 0.3); setTimeout(() => alive && breath(false, 5, 0.3), 3800); }
        if (e > n * 0.72 && ui.hint.dataset.t === t("pmr.h.enter2")) surface(ui.hint, t("pmr.h.enter3"));
        W.set("chop", lerp(chopBase, chopBase * 0.85, clamp01(e / n)));
        if (e >= (demo ? 4 : n)) { phase = "group"; startGroup(0); }
        return;
      }

      if (phase === "group") {
        subT += dt;
        const gk = plan.keys[gi];
        if (sub === "rise") {
          if (subT > 1.6) { sub = "wait"; subT = 0; surface(ui.sub, autoMode ? "" : (gi === 0 || gi === 1 ? t("pmr.p.hold") : t("pmr.p.hold2"))); }
        } else if (sub === "wait") {
          // nobody touching: after a breath or two the story leads by itself (eyes closed, phone lying by you)
          const patience = autoMode ? 2.5 : gi === 0 ? 9 : 6;
          if (subT > patience) { autoMode = true; startTense("auto"); }
        } else if (sub === "tense") {
          tenseT += dt;
          tense = clamp01(tenseT / 6);
          strainSet(tense);
          // the ticks quicken like a heartbeat under effort
          nextTick -= dt;
          if (nextTick <= 0) {
            nextTick = lerp(0.7, 0.17, tense);
            SN.haptic(tense < 0.4 ? "soft" : tense < 0.8 ? "light" : "medium");
          }
          if (tenseT > 6 && !releaseShown) {
            releaseShown = true;
            surface(ui.word, t("pmr.p.release"));
            surface(ui.hint, t("pmr.p.out"));
            bowl(stoneTone(gk) * 1.5, 0.5, 0.02);
            SN.haptic("medium");
            say(t("pmr.p.release"));
          }
          if (hold && hold.by === "auto" && tenseT > 6.6) drop();
          else if (hold && hold.by === "touch" && tenseT > 10 && !longShown) { longShown = true; surface(ui.sub, t("pmr.p.long")); }
          else if (hold && hold.by === "touch" && tenseT > 13) { needUp = true; pid = null; drop(); }
        } else if (sub === "drop") {
          if (subT > 1.6) toObserve();
        } else if (sub === "obs") {
          // what to notice: this group's own sensations first, then just watching, then the comparison
          const keys = [`pmr.note.${gk}`, "pmr.n.look", "pmr.n.cmp"];
          const k = Math.min(keys.length - 1, Math.floor((subT / plan.obs) * keys.length));
          if (k !== hintK) { hintK = k; surface(ui.hint, t(keys[k])); if (k === 0) surface(ui.word, t(`pmr.g.${gk}`)); }
          if (subT >= plan.obs) {
            if (gi + 1 < plan.keys.length) startGroup(gi + 1);
            else toAll();
          }
        }
        // the lake: held still and cooled by the tension, warmed after the release, a little calmer every time
        const T = sub === "tense" ? tense : 0;
        W.set("chop", chopBase * (1 - 0.75 * T));
        W.set("wind", lerp(0.25, 0.02, T));
        if (T > 0) W.set("tint", [0.9, 0.95, 1.06, 0.05 + 0.13 * T]);
        else W.set("tint", [1.1, 1.0, 0.86, 0.04 + 0.14 * warm]);
        const S0 = cur()[0] || stones[stones.length - 1];
        if (S0 && (sub === "drop" || sub === "obs")) {
          const spread = clamp01(subT / Math.max(4, plan.obs * 0.6));
          W.set("band", [S0.z, 0.5 + spread * 1.6, 0.25 + 0.85 * warm, 0]);
          W.set("bandX", G[gk].pair ? [0, 0, 1, 0] : [S0.x, 0.5 + spread * 2.5, 1, 0]);
        } else W.set("band", [8, 1.2, 0, 0]);
        return;
      }

      if (phase === "all") {
        const n = plan.exit;
        W.set("chop", lerp(chopBase, 0.03, clamp01(e / 8)));
        W.set("wind", 0.04);
        const a = spot(0, 0), b = spot(1, 0);
        W.set("band", [lerp(a.z, b.z, 0.5), Math.abs(b.z - a.z) * 0.8, e < n * 0.7 ? 1.0 : 0.3, 0]);
        W.set("bandX", [0, 0, 1, 0]);
        W.set("tint", [1.1, 1.0, 0.86, 0.1]);
        const k1 = n * 0.3, k2 = n * 0.48, k3 = n * 0.68;
        if (e > k1 && ui.hint.dataset.t === t("pmr.h.all1")) surface(ui.hint, t("pmr.h.all2"));
        if (e > k2 && ui.word.dataset.t === t("pmr.w.all")) { surface(ui.word, t("pmr.w.in")); surface(ui.hint, ""); breath(true, 4, 0.45); }
        if (e > k2 + 4.2 && ui.word.dataset.t === t("pmr.w.in")) { surface(ui.word, t("pmr.w.outb")); breath(false, 7, 0.5); }
        if (e > k3 && ui.word.dataset.t === t("pmr.w.outb")) { surface(ui.word, t("pmr.w.lie")); surface(ui.hint, t("pmr.h.lie")); W.ripple(0, spot(0.5, 0).z, 0.4); }
        if (e >= (demo ? 14 : n)) toAfter();
        return;
      }

      if (phase === "after") {
        W.set("chop", 0.03);
        W.set("band", [8, 1.2, 0, 0]);
        W.set("tint", [1.1, 1.0, 0.86, 0.06]);
      }
    };
    function stepStone(S, dt) {
      if (S.gone) return;
      if (S.rise > 0) {
        // surfacing: water slides off the stone
        S.rise += dt / 1.5;
        S.d = lerp(S.h * 1.15, S.h * 0.24, ease(S.rise));
        if (S.rise >= 1) S.rise = 0;
      } else if (S.sinkT >= 0) {
        // the drop: falls under at once, then the water closes over it and it fades into the depth
        S.sinkT += dt;
        const u = Math.max(0, S.sinkT - (S.delay || 0));
        S.vy = (S.vy || 0) + dt * S.h * 7.5;
        S.d += S.vy * dt * (u > 0 ? 1 : 0);
        const deep = clamp01((S.d - S.h) / (S.h * 0.9));
        S.b.style.opacity = (0.85 * (1 - deep)).toFixed(3);
        S.tremX *= 0.8;
        if (deep >= 1) { S.gone = true; S.el.remove(); return; }
      } else {
        const pressed = S.gk === (plan && plan.keys[gi]) && sub === "tense";
        S.dT = S.h * (pressed ? 0.24 + 0.16 * tense : 0.24);
        S.d += (S.dT - S.d) * (1 - Math.exp(-dt * 6));
        // a contracted muscle trembles (physiological tremor, ~8–12 Hz); a real shaking hand adds to it
        const amp = pressed ? tense * (0.5 + 1.1 * tense) + shake * 2.2 : 0;
        S.tremX = amp * (Math.sin(tremor * 61 + S.side) * 0.6 + Math.sin(tremor * 47.3) * 0.4);
      }
      setDepth(S);
      placeStone(S);
    }
    W.onFrame(frame);

    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("devicemotion", onMotion);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.dataset.riteTap = "";
      try { if (tgAcc) { tg.offEvent("accelerometerChanged", tgAcc); tg.Accelerometer.stop(); } } catch (_) {}
      strainOff();
      world.remove();
      if (V && V.cancel) V.cancel();
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("tint", [1, 1, 1, 0]);
      W.set("band", [8, 1.2, 0, 0]);
      W.set("bandX", [0, 0, 0, 0]);
      W.set("wind", 0.3);
      W.set("chop", 0.6);
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }

    /* ---------------- the start */
    mountVerses();
    const go = ctx.stoneEl({ seed: 642, w: 190, h: 92, mineral: "jade", label: t("pmr.start"), cls: "main", fs: 16 });
    ui.ctl.appendChild(go);
    // iOS asks for motion access only inside the touch itself, so ask on the very first contact
    go.addEventListener("pointerup", askMotion, { once: true });
    go.addEventListener("touchend", askMotion, { once: true });
    ctx.liveStone(go, begin, { delay: 1.6 });
    window.__dsmPmr = { get phase() { return phase; }, get sub() { return sub; }, get gi() { return gi; } };
    return { destroy: cleanup };
  });
})();
