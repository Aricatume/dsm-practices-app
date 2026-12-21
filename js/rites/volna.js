/* Rite: the breath wave (catalog: dyhanie-volna) — «Свет поднимается по телу» / "Light rising through the body".
 * The real light of the day, a quiet lake. Close in front of you, a fine vertical thread of light stands out of the
 * water up into the air — that thread is your body: where it leaves the water is the bottom (the low belly, later the
 * tailbone), where it ends in the air is the top (the throat, later the crown). Four faint points mark the stations.
 * One small warm light on the thread is your attention:
 *   inhale — the light climbs the thread from the water to the top, station by station;
 *   exhale — it slides back down and touches the water: a ring goes out.
 * One wave = one breath. The person leads it, never a metronome (the catalog: follow your own breath, don't hurry):
 *   slide  — a finger on the water slides up on the inhale, down on the exhale; the light follows the finger;
 *   hold   — or just hold the finger still: held = the light rises at your own last pace, lifted = it sinks;
 *   none   — without touch the light goes by itself at a slow, slowing pace, and you follow it.
 * With eyes closed the phone knocks softly at each station (Telegram, Android), so the body can be felt, not watched.
 * Where the wave stumbles — the finger stalls mid-way, or the wave breaks and starts again — a small amber knot stays
 * on the thread at that height. Not an error: the catalog's own instruction is to notice where it stumbles.
 * Phases (catalog, fitted to the step): in 30 s · front 2 min (low belly → belly → chest → throat, warm light) ·
 * spine 2 min (tailbone → low back → shoulder blades → crown, cooler silver light) · out 30 s.
 * At the end, measured facts only: how many waves, the average wave in front and along the back, whether the wave
 * got slower towards the end, where it stumbled most. Plus the honest question: in the body, or only on the screen?
 * Sound: only the approved soft formant breath (AC.playBreath) at each turn of the wave, quiet. No voice.
 * Distinct from the other breath stories: coherent = a light bobbing on the swell at a set rate; here = a light
 * climbing the body, at your pace, with stations and knots. Texts: all 15 interface languages. */
(function () {
  "use strict";
  const ID = "dyhanie-volna";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const Z = 6.2, Y0 = 0.05; // the thread stands this far out on the water; it leaves the water at Y0
  const WARM = [1, 0.85, 0.62], COOL = [0.78, 0.88, 1];

  const TX = {
    ru: {
      kicker: "дыхание · тело", title: "Волна дыхания", sub: "свет поднимается по телу", scroll: "листай вниз",
      v1: "Сядь с опорой спины или ляг на спину. Ступни на полу или ноги вытянуты, руки лежат свободно.",
      v2: "Дыхание идёт по телу волной: вдох снизу вверх, выдох сверху вниз. Внимание идёт вместе с ним — это движение внимания и есть практика.",
      v3: "Огонёк над водой — твоё внимание. Палец на воду — веди его вверх на вдохе, вниз на выдохе. Или просто держи палец: держишь — свет поднимается, отпустил — опускается. Не касаешься — свет идёт сам, иди за ним.",
      v4: "Сначала волна спереди, потом по позвоночнику. Где она спотыкается — не пробивай, проходи медленнее. С закрытыми глазами телефон отметит каждую точку лёгким толчком.",
      safe: "Кружится голова или давит в груди — перестань вести волну и дыши как дышится. Не задерживай дыхание и не дыши насильно глубоко.",
      tap: "Коснись выделенного слова, чтобы его поменять.",
      eyesLead: "глаза", eyes_open: "открыты", eyes_closed: "закрыты",
      last: "в прошлый раз: {when} · {n}",
      noise: "Насколько неспокойна вода внутри сейчас?", ready: "Когда будешь готов — коснись камня.", start: "Начать",
      enter1: "сядь или ляг, плечи свободны", enter2: "два обычных вдоха-выдоха — ничего не меняя", enter3: "где дыхание ощущается сейчас?",
      front: "волна спереди: низ — живот — грудь — горло", spine: "теперь по спине: копчик — поясница — лопатки — макушка",
      howTouch: "палец на воду — веди свет вверх на вдохе, вниз на выдохе", self: "свет идёт сам — веди за ним внимание",
      g_slow: "одна волна — один вдох и выдох; не торопись", g_break: "волна порвалась — начни снова снизу, это не ошибка",
      g_where: "где волна идёт легко, а где спотыкается?", g_compare: "сравни со спереди: какая волна легче?",
      g_knot: "зажато — не пробивай, проходи медленнее", boost: "образа нет — просто живот: поднимается, опускается",
      inhale: "вдох", exhale: "выдох",
      exit1: "отпусти волну — тело целиком, одним полем", exit2: "один глубокий вдох, медленный выдох", exit3: "открой глаза",
      honest: "волна шла в теле — или только по экрану?",
      after1: "волна улеглась", sumFS: "спереди {a} с · по спине {b} с", slower: "к концу медленнее: {a} → {b} с",
      knots: "спотыкалась: {z}", smooth: "шла без запинок", done: "готово",
      today: "сегодня, {t}", yesterday: "вчера, {t}",
      zf: ["низ", "живот", "грудь", "горло"], zs: ["копчик", "поясница", "лопатки", "макушка"],
    },
    en: {
      kicker: "breath · body", title: "Breath wave", sub: "light rising through the body", scroll: "scroll down",
      v1: "Sit with your back supported or lie on your back. Feet on the floor or legs stretched out, arms resting loosely.",
      v2: "The breath moves through the body like a wave: the inhale from bottom to top, the exhale from top to bottom. Attention travels with it — that movement of attention is the practice.",
      v3: "The light above the water is your attention. Put a finger on the water and lead it up on the inhale, down on the exhale. Or just hold the finger: while you hold, the light rises; lift it and the light sinks. Don't touch — the light goes by itself; follow it.",
      v4: "First the wave along the front, then along the spine. Where it stumbles, don't push through — just pass more slowly. With eyes closed the phone marks each point with a light tap.",
      safe: "Dizzy or pressure in the chest — stop leading the wave and breathe as you breathe. Don't hold the breath and don't force it deep.",
      tap: "Touch a highlighted word to change it.",
      eyesLead: "eyes", eyes_open: "open", eyes_closed: "closed",
      last: "last time: {when} · {n}",
      noise: "How restless is the water inside right now?", ready: "When you're ready, touch the stone.", start: "Begin",
      enter1: "sit or lie down, shoulders free", enter2: "two ordinary breaths — change nothing", enter3: "where do you feel the breath right now?",
      front: "the wave along the front: low belly — belly — chest — throat", spine: "now along the back: tailbone — low back — shoulder blades — crown",
      howTouch: "finger on the water — lead the light up on the inhale, down on the exhale", self: "the light goes by itself — let your attention follow it",
      g_slow: "one wave — one inhale and exhale; no hurry", g_break: "the wave broke — start again from the bottom, it's not a mistake",
      g_where: "where does the wave flow easily, and where does it stumble?", g_compare: "compare with the front: which wave is easier?",
      g_knot: "tight here — don't push through, pass more slowly", boost: "no image? just the belly: rising, falling",
      inhale: "in", exhale: "out",
      exit1: "let the wave go — the whole body, one field", exit2: "one deep inhale, a slow exhale", exit3: "open your eyes",
      honest: "did the wave move in the body — or only on the screen?",
      after1: "the wave has settled", sumFS: "front {a} s · back {b} s", slower: "slower by the end: {a} → {b} s",
      knots: "it stumbled at: {z}", smooth: "it flowed without stumbling", done: "done",
      today: "today, {t}", yesterday: "yesterday, {t}",
      zf: ["low belly", "belly", "chest", "throat"], zs: ["tailbone", "low back", "shoulder blades", "crown"],
    },
    uk: {
      kicker: "дихання · тіло", title: "Хвиля дихання", sub: "світло піднімається тілом", scroll: "гортай униз",
      v1: "Сядь з опорою для спини або ляж на спину. Стопи на підлозі або ноги витягнуті, руки лежать вільно.",
      v2: "Дихання йде тілом хвилею: вдих знизу вгору, видих згори вниз. Увага йде разом із ним — цей рух уваги і є практика.",
      v3: "Вогник над водою — твоя увага. Палець на воду — веди його вгору на вдиху, вниз на видиху. Або просто тримай палець: тримаєш — світло піднімається, відпустив — опускається. Не торкаєшся — світло йде саме, йди за ним.",
      v4: "Спершу хвиля спереду, потім уздовж хребта. Де вона спотикається — не пробивай, проходь повільніше. Із заплющеними очима телефон позначить кожну точку легким поштовхом.",
      safe: "Паморочиться голова чи тисне в грудях — перестань вести хвилю й дихай, як дихається. Не затримуй дихання й не дихай силою глибоко.",
      tap: "Торкнися виділеного слова, щоб його змінити.",
      eyesLead: "очі", eyes_open: "розплющені", eyes_closed: "заплющені",
      last: "минулого разу: {when} · {n}",
      noise: "Наскільки неспокійна вода всередині зараз?", ready: "Коли будеш готовий — торкнися каменя.", start: "Почати",
      enter1: "сядь або ляж, плечі вільні", enter2: "два звичайні вдихи-видихи — нічого не змінюючи", enter3: "де дихання відчувається зараз?",
      front: "хвиля спереду: низ — живіт — груди — горло", spine: "тепер по спині: куприк — поперек — лопатки — тім'я",
      howTouch: "палець на воду — веди світло вгору на вдиху, вниз на видиху", self: "світло йде саме — веди за ним увагу",
      g_slow: "одна хвиля — один вдих і видих; не поспішай", g_break: "хвиля обірвалася — почни знову знизу, це не помилка",
      g_where: "де хвиля йде легко, а де спотикається?", g_compare: "порівняй зі спереду: яка хвиля легша?",
      g_knot: "затиснуто — не пробивай, проходь повільніше", boost: "образу немає — просто живіт: піднімається, опускається",
      inhale: "вдих", exhale: "видих",
      exit1: "відпусти хвилю — тіло цілком, одним полем", exit2: "один глибокий вдих, повільний видих", exit3: "розплющ очі",
      honest: "хвиля йшла в тілі — чи тільки по екрану?",
      after1: "хвиля вляглася", sumFS: "спереду {a} с · по спині {b} с", slower: "під кінець повільніше: {a} → {b} с",
      knots: "спотикалася: {z}", smooth: "йшла без запинок", done: "готово",
      today: "сьогодні, {t}", yesterday: "учора, {t}",
      zf: ["низ", "живіт", "груди", "горло"], zs: ["куприк", "поперек", "лопатки", "тім'я"],
    },
    es: {
      kicker: "respiración · cuerpo", title: "Ola de respiración", sub: "la luz sube por el cuerpo", scroll: "desliza hacia abajo",
      v1: "Siéntate con la espalda apoyada o túmbate boca arriba. Pies en el suelo o piernas estiradas, brazos sueltos.",
      v2: "La respiración recorre el cuerpo como una ola: la inhalación de abajo arriba, la exhalación de arriba abajo. La atención viaja con ella: ese movimiento de la atención es la práctica.",
      v3: "La luz sobre el agua es tu atención. Pon un dedo en el agua y llévala hacia arriba al inhalar, hacia abajo al exhalar. O solo mantén el dedo: mientras lo mantienes, la luz sube; levántalo y baja. Si no tocas, la luz va sola; síguela.",
      v4: "Primero la ola por delante, luego por la columna. Donde tropiece, no la fuerces: pasa más despacio. Con los ojos cerrados, el teléfono marca cada punto con un toque suave.",
      safe: "Si te mareas o sientes presión en el pecho, deja de guiar la ola y respira como salga. No retengas el aire ni respires hondo a la fuerza.",
      tap: "Toca una palabra resaltada para cambiarla.",
      eyesLead: "ojos", eyes_open: "abiertos", eyes_closed: "cerrados",
      last: "la última vez: {when} · {n}",
      noise: "¿Qué tan inquieta está el agua por dentro ahora?", ready: "Cuando estés listo, toca la piedra.", start: "Empezar",
      enter1: "siéntate o túmbate, hombros libres", enter2: "dos respiraciones normales, sin cambiar nada", enter3: "¿dónde sientes la respiración ahora?",
      front: "la ola por delante: bajo vientre — vientre — pecho — garganta", spine: "ahora por la espalda: coxis — lumbares — omóplatos — coronilla",
      howTouch: "dedo en el agua: sube la luz al inhalar, bájala al exhalar", self: "la luz va sola: deja que tu atención la siga",
      g_slow: "una ola, una inhalación y una exhalación; sin prisa", g_break: "la ola se cortó: empieza otra vez desde abajo, no es un error",
      g_where: "¿dónde fluye fácil la ola y dónde tropieza?", g_compare: "compara con la de delante: ¿cuál es más fácil?",
      g_knot: "aquí hay tensión: no la fuerces, pasa más despacio", boost: "¿no hay imagen? solo el vientre: sube, baja",
      inhale: "inhala", exhale: "exhala",
      exit1: "suelta la ola: todo el cuerpo, un solo campo", exit2: "una inhalación profunda, una exhalación lenta", exit3: "abre los ojos",
      honest: "¿la ola fue por el cuerpo o solo por la pantalla?",
      after1: "la ola se ha calmado", sumFS: "delante {a} s · espalda {b} s", slower: "más lenta al final: {a} → {b} s",
      knots: "tropezó en: {z}", smooth: "fluyó sin tropiezos", done: "listo",
      today: "hoy, {t}", yesterday: "ayer, {t}",
      zf: ["bajo vientre", "vientre", "pecho", "garganta"], zs: ["coxis", "lumbares", "omóplatos", "coronilla"],
    },
    fr: {
      kicker: "souffle · corps", title: "Vague de respiration", sub: "la lumière monte dans le corps", scroll: "fais défiler",
      v1: "Assieds-toi le dos soutenu ou allonge-toi sur le dos. Pieds au sol ou jambes allongées, bras posés librement.",
      v2: "Le souffle parcourt le corps comme une vague : l'inspiration de bas en haut, l'expiration de haut en bas. L'attention voyage avec lui — ce mouvement de l'attention, c'est la pratique.",
      v3: "La lumière au-dessus de l'eau, c'est ton attention. Pose un doigt sur l'eau et mène-la vers le haut à l'inspiration, vers le bas à l'expiration. Ou garde simplement le doigt : tant que tu tiens, la lumière monte ; lâche, elle redescend. Sans toucher, la lumière va seule ; suis-la.",
      v4: "D'abord la vague devant, puis le long de la colonne. Là où elle trébuche, ne force pas — passe plus lentement. Les yeux fermés, le téléphone marque chaque point d'une petite tape.",
      safe: "Vertige ou pression dans la poitrine : arrête de mener la vague et respire comme ça vient. Ne retiens pas le souffle et ne respire pas profondément de force.",
      tap: "Touche un mot souligné pour le changer.",
      eyesLead: "yeux", eyes_open: "ouverts", eyes_closed: "fermés",
      last: "la dernière fois : {when} · {n}",
      noise: "À quel point l'eau intérieure est-elle agitée maintenant ?", ready: "Quand tu es prêt, touche la pierre.", start: "Commencer",
      enter1: "assis ou allongé, épaules libres", enter2: "deux respirations ordinaires, sans rien changer", enter3: "où sens-tu le souffle en ce moment ?",
      front: "la vague devant : bas-ventre — ventre — poitrine — gorge", spine: "maintenant le dos : coccyx — reins — omoplates — sommet du crâne",
      howTouch: "doigt sur l'eau : monte la lumière à l'inspiration, descends-la à l'expiration", self: "la lumière va seule — laisse ton attention la suivre",
      g_slow: "une vague, une inspiration et une expiration ; sans hâte", g_break: "la vague s'est rompue : repars d'en bas, ce n'est pas une erreur",
      g_where: "où la vague passe-t-elle facilement, où trébuche-t-elle ?", g_compare: "compare avec l'avant : quelle vague est plus facile ?",
      g_knot: "c'est serré ici : ne force pas, passe plus lentement", boost: "pas d'image ? juste le ventre : il monte, il descend",
      inhale: "inspire", exhale: "expire",
      exit1: "lâche la vague : tout le corps, un seul champ", exit2: "une inspiration profonde, une expiration lente", exit3: "ouvre les yeux",
      honest: "la vague passait-elle dans le corps — ou seulement sur l'écran ?",
      after1: "la vague s'est apaisée", sumFS: "devant {a} s · dos {b} s", slower: "plus lente à la fin : {a} → {b} s",
      knots: "elle a trébuché : {z}", smooth: "elle a coulé sans heurt", done: "terminé",
      today: "aujourd'hui, {t}", yesterday: "hier, {t}",
      zf: ["bas-ventre", "ventre", "poitrine", "gorge"], zs: ["coccyx", "reins", "omoplates", "sommet du crâne"],
    },
    de: {
      kicker: "Atem · Körper", title: "Atemwelle", sub: "Licht steigt durch den Körper", scroll: "nach unten scrollen",
      v1: "Setz dich mit gestütztem Rücken oder leg dich auf den Rücken. Füße am Boden oder Beine ausgestreckt, Arme liegen locker.",
      v2: "Der Atem zieht wie eine Welle durch den Körper: das Einatmen von unten nach oben, das Ausatmen von oben nach unten. Die Aufmerksamkeit wandert mit — diese Bewegung der Aufmerksamkeit ist die Übung.",
      v3: "Das Licht über dem Wasser ist deine Aufmerksamkeit. Leg einen Finger aufs Wasser und führe es beim Einatmen nach oben, beim Ausatmen nach unten. Oder halte den Finger einfach: solange du hältst, steigt das Licht; lässt du los, sinkt es. Ohne Berührung geht das Licht von selbst; folge ihm.",
      v4: "Zuerst die Welle vorne, dann entlang der Wirbelsäule. Wo sie stockt, nicht durchdrücken — langsamer durchgehen. Mit geschlossenen Augen markiert das Handy jeden Punkt mit einem leichten Tippen.",
      safe: "Schwindel oder Druck in der Brust — hör auf, die Welle zu führen, und atme, wie es atmet. Den Atem nicht anhalten und nicht gewaltsam tief atmen.",
      tap: "Tippe ein hervorgehobenes Wort an, um es zu ändern.",
      eyesLead: "Augen", eyes_open: "offen", eyes_closed: "geschlossen",
      last: "letztes Mal: {when} · {n}",
      noise: "Wie unruhig ist das Wasser innen gerade?", ready: "Wenn du bereit bist, berühre den Stein.", start: "Beginnen",
      enter1: "setz oder leg dich, Schultern frei", enter2: "zwei gewöhnliche Atemzüge — nichts ändern", enter3: "wo spürst du den Atem gerade?",
      front: "die Welle vorne: Unterbauch — Bauch — Brust — Kehle", spine: "jetzt den Rücken: Steißbein — Kreuz — Schulterblätter — Scheitel",
      howTouch: "Finger aufs Wasser — führe das Licht beim Einatmen hoch, beim Ausatmen runter", self: "das Licht geht von selbst — lass die Aufmerksamkeit folgen",
      g_slow: "eine Welle — ein Ein- und Ausatmen; keine Eile", g_break: "die Welle ist abgerissen — fang unten neu an, das ist kein Fehler",
      g_where: "wo fließt die Welle leicht, wo stockt sie?", g_compare: "vergleich mit vorne: welche Welle ist leichter?",
      g_knot: "hier ist es eng — nicht durchdrücken, langsamer durchgehen", boost: "kein Bild? nur der Bauch: hebt sich, senkt sich",
      inhale: "ein", exhale: "aus",
      exit1: "lass die Welle los — der ganze Körper, ein Feld", exit2: "ein tiefer Atemzug, langsam aus", exit3: "öffne die Augen",
      honest: "lief die Welle im Körper — oder nur auf dem Bildschirm?",
      after1: "die Welle hat sich gelegt", sumFS: "vorne {a} s · Rücken {b} s", slower: "zum Ende langsamer: {a} → {b} s",
      knots: "gestockt bei: {z}", smooth: "ohne Stocken geflossen", done: "fertig",
      today: "heute, {t}", yesterday: "gestern, {t}",
      zf: ["Unterbauch", "Bauch", "Brust", "Kehle"], zs: ["Steißbein", "Kreuz", "Schulterblätter", "Scheitel"],
    },
    it: {
      kicker: "respiro · corpo", title: "Onda del respiro", sub: "la luce sale nel corpo", scroll: "scorri giù",
      v1: "Siediti con la schiena appoggiata o sdraiati sulla schiena. Piedi a terra o gambe distese, braccia libere.",
      v2: "Il respiro attraversa il corpo come un'onda: l'inspirazione dal basso verso l'alto, l'espirazione dall'alto verso il basso. L'attenzione viaggia con lui: questo movimento dell'attenzione è la pratica.",
      v3: "La luce sopra l'acqua è la tua attenzione. Metti un dito sull'acqua e portala su inspirando, giù espirando. Oppure tieni solo il dito: finché tieni, la luce sale; lo sollevi e scende. Se non tocchi, la luce va da sola; seguila.",
      v4: "Prima l'onda davanti, poi lungo la colonna. Dove inciampa, non forzare: passa più lentamente. A occhi chiusi il telefono segna ogni punto con un leggero tocco.",
      safe: "Giramento di testa o pressione al petto: smetti di guidare l'onda e respira come viene. Non trattenere il respiro e non respirare a fondo per forza.",
      tap: "Tocca una parola evidenziata per cambiarla.",
      eyesLead: "occhi", eyes_open: "aperti", eyes_closed: "chiusi",
      last: "l'ultima volta: {when} · {n}",
      noise: "Quanto è inquieta l'acqua dentro adesso?", ready: "Quando sei pronto, tocca la pietra.", start: "Inizia",
      enter1: "seduto o sdraiato, spalle libere", enter2: "due respiri normali, senza cambiare nulla", enter3: "dove senti il respiro adesso?",
      front: "l'onda davanti: basso ventre — pancia — petto — gola", spine: "ora lungo la schiena: coccige — lombari — scapole — sommità del capo",
      howTouch: "dito sull'acqua: porta la luce su inspirando, giù espirando", self: "la luce va da sola: lascia che l'attenzione la segua",
      g_slow: "un'onda, un'inspirazione e un'espirazione; senza fretta", g_break: "l'onda si è spezzata: ricomincia dal basso, non è un errore",
      g_where: "dove l'onda scorre facile e dove inciampa?", g_compare: "confronta con davanti: quale onda è più facile?",
      g_knot: "qui è teso: non forzare, passa più lentamente", boost: "nessuna immagine? solo la pancia: sale, scende",
      inhale: "inspira", exhale: "espira",
      exit1: "lascia l'onda: tutto il corpo, un solo campo", exit2: "un'inspirazione profonda, un'espirazione lenta", exit3: "apri gli occhi",
      honest: "l'onda andava nel corpo, o solo sullo schermo?",
      after1: "l'onda si è placata", sumFS: "davanti {a} s · schiena {b} s", slower: "più lenta alla fine: {a} → {b} s",
      knots: "ha inciampato: {z}", smooth: "è scorsa senza inciampi", done: "fatto",
      today: "oggi, {t}", yesterday: "ieri, {t}",
      zf: ["basso ventre", "pancia", "petto", "gola"], zs: ["coccige", "lombari", "scapole", "sommità del capo"],
    },
    pt: {
      kicker: "respiração · corpo", title: "Onda da respiração", sub: "a luz sobe pelo corpo", scroll: "role para baixo",
      v1: "Sente-se com as costas apoiadas ou deite-se de costas. Pés no chão ou pernas esticadas, braços soltos.",
      v2: "A respiração percorre o corpo como uma onda: a inspiração de baixo para cima, a expiração de cima para baixo. A atenção viaja com ela — esse movimento da atenção é a prática.",
      v3: "A luz sobre a água é a sua atenção. Ponha um dedo na água e leve-a para cima ao inspirar, para baixo ao expirar. Ou apenas segure o dedo: enquanto segura, a luz sobe; solte e ela desce. Sem tocar, a luz vai sozinha; siga-a.",
      v4: "Primeiro a onda pela frente, depois pela coluna. Onde ela tropeça, não force: passe mais devagar. De olhos fechados, o telefone marca cada ponto com um toque leve.",
      safe: "Tontura ou pressão no peito: pare de guiar a onda e respire como vier. Não prenda a respiração nem respire fundo à força.",
      tap: "Toque numa palavra destacada para mudá-la.",
      eyesLead: "olhos", eyes_open: "abertos", eyes_closed: "fechados",
      last: "da última vez: {when} · {n}",
      noise: "Quão inquieta está a água por dentro agora?", ready: "Quando estiver pronto, toque na pedra.", start: "Começar",
      enter1: "sentado ou deitado, ombros livres", enter2: "duas respirações comuns, sem mudar nada", enter3: "onde você sente a respiração agora?",
      front: "a onda pela frente: baixo ventre — barriga — peito — garganta", spine: "agora pelas costas: cóccix — lombar — omoplatas — topo da cabeça",
      howTouch: "dedo na água: suba a luz ao inspirar, desça ao expirar", self: "a luz vai sozinha — deixe a atenção segui-la",
      g_slow: "uma onda, uma inspiração e uma expiração; sem pressa", g_break: "a onda se rompeu: recomece de baixo, não é um erro",
      g_where: "onde a onda flui fácil e onde tropeça?", g_compare: "compare com a frente: qual onda é mais fácil?",
      g_knot: "está tenso aqui: não force, passe mais devagar", boost: "sem imagem? só a barriga: sobe, desce",
      inhale: "inspira", exhale: "expira",
      exit1: "solte a onda: o corpo inteiro, um só campo", exit2: "uma inspiração profunda, uma expiração lenta", exit3: "abra os olhos",
      honest: "a onda passou pelo corpo — ou só pela tela?",
      after1: "a onda se acalmou", sumFS: "frente {a} s · costas {b} s", slower: "mais lenta no fim: {a} → {b} s",
      knots: "tropeçou em: {z}", smooth: "fluiu sem tropeços", done: "pronto",
      today: "hoje, {t}", yesterday: "ontem, {t}",
      zf: ["baixo ventre", "barriga", "peito", "garganta"], zs: ["cóccix", "lombar", "omoplatas", "topo da cabeça"],
    },
    tr: {
      kicker: "nefes · beden", title: "Nefes dalgası", sub: "ışık bedende yükseliyor", scroll: "aşağı kaydır",
      v1: "Sırtın destekli otur ya da sırtüstü uzan. Ayaklar yerde ya da bacaklar uzanmış, kollar serbest.",
      v2: "Nefes bedende bir dalga gibi ilerler: nefes alırken aşağıdan yukarı, verirken yukarıdan aşağı. Dikkat onunla birlikte yol alır — dikkatin bu hareketi pratiğin kendisidir.",
      v3: "Suyun üstündeki ışık senin dikkatin. Parmağını suya koy ve nefes alırken yukarı, verirken aşağı götür. Ya da sadece parmağını tut: tuttukça ışık yükselir, kaldırınca iner. Dokunmazsan ışık kendi gider; onu izle.",
      v4: "Önce önden dalga, sonra omurga boyunca. Takıldığı yerde zorlama — daha yavaş geç. Gözler kapalıyken telefon her noktayı hafif bir dokunuşla işaretler.",
      safe: "Baş dönmesi ya da göğüste baskı varsa dalgayı yönetmeyi bırak, nasıl geliyorsa öyle nefes al. Nefesini tutma, zorla derin nefes alma.",
      tap: "Değiştirmek için vurgulu kelimeye dokun.",
      eyesLead: "gözler", eyes_open: "açık", eyes_closed: "kapalı",
      last: "geçen sefer: {when} · {n}",
      noise: "İçindeki su şu an ne kadar huzursuz?", ready: "Hazır olduğunda taşa dokun.", start: "Başla",
      enter1: "otur ya da uzan, omuzlar serbest", enter2: "iki sıradan nefes — hiçbir şeyi değiştirmeden", enter3: "nefesi şu an nerede hissediyorsun?",
      front: "önden dalga: alt karın — karın — göğüs — boğaz", spine: "şimdi sırt boyunca: kuyruk sokumu — bel — kürek kemikleri — tepe",
      howTouch: "parmak suya — nefes alırken ışığı yukarı, verirken aşağı götür", self: "ışık kendi gidiyor — dikkatin onu izlesin",
      g_slow: "bir dalga — bir alış ve veriş; acele yok", g_break: "dalga koptu — aşağıdan yeniden başla, bu hata değil",
      g_where: "dalga nerede kolay akıyor, nerede takılıyor?", g_compare: "önle karşılaştır: hangi dalga daha kolay?",
      g_knot: "burası sıkı — zorlama, daha yavaş geç", boost: "imge yok mu? sadece karın: kalkıyor, iniyor",
      inhale: "al", exhale: "ver",
      exit1: "dalgayı bırak — tüm beden, tek bir alan", exit2: "bir derin nefes, yavaş bir veriş", exit3: "gözlerini aç",
      honest: "dalga bedende mi gitti — yoksa sadece ekranda mı?",
      after1: "dalga duruldu", sumFS: "ön {a} sn · sırt {b} sn", slower: "sona doğru daha yavaş: {a} → {b} sn",
      knots: "takıldığı yer: {z}", smooth: "takılmadan aktı", done: "tamam",
      today: "bugün, {t}", yesterday: "dün, {t}",
      zf: ["alt karın", "karın", "göğüs", "boğaz"], zs: ["kuyruk sokumu", "bel", "kürek kemikleri", "tepe"],
    },
    th: {
      kicker: "ลมหายใจ · ร่างกาย", title: "คลื่นลมหายใจ", sub: "แสงไล่ขึ้นไปตามร่างกาย", scroll: "เลื่อนลง",
      v1: "นั่งพิงหลังหรือนอนหงาย เท้าวางบนพื้นหรือเหยียดขา แขนวางสบาย",
      v2: "ลมหายใจเคลื่อนผ่านร่างกายเป็นคลื่น หายใจเข้าจากล่างขึ้นบน หายใจออกจากบนลงล่าง ความใส่ใจเคลื่อนไปด้วย การเคลื่อนของความใส่ใจนี้แหละคือการฝึก",
      v3: "แสงเหนือน้ำคือความใส่ใจของคุณ วางนิ้วบนน้ำแล้วพาแสงขึ้นเมื่อหายใจเข้า ลงเมื่อหายใจออก หรือแค่แตะค้างไว้ ค้างไว้แสงจะลอยขึ้น ยกนิ้วแสงจะลง ถ้าไม่แตะ แสงจะไปเอง ตามมันไป",
      v4: "เริ่มจากคลื่นด้านหน้า แล้วไปตามกระดูกสันหลัง ตรงไหนสะดุด อย่าฝืน ค่อย ๆ ผ่านช้าลง เมื่อหลับตา โทรศัพท์จะสั่นเบา ๆ บอกทุกจุด",
      safe: "ถ้าเวียนหัวหรือแน่นหน้าอก หยุดพาคลื่นแล้วหายใจตามสบาย อย่ากลั้นหายใจและอย่าฝืนหายใจลึก",
      tap: "แตะคำที่เน้นเพื่อเปลี่ยน",
      eyesLead: "ตา", eyes_open: "ลืม", eyes_closed: "หลับ",
      last: "ครั้งก่อน: {when} · {n}",
      noise: "ตอนนี้น้ำข้างในกระเพื่อมแค่ไหน?", ready: "เมื่อพร้อม แตะก้อนหิน", start: "เริ่ม",
      enter1: "นั่งหรือนอน ไหล่สบาย", enter2: "หายใจปกติสองครั้ง ไม่ต้องเปลี่ยนอะไร", enter3: "ตอนนี้รู้สึกลมหายใจตรงไหน?",
      front: "คลื่นด้านหน้า: ท้องน้อย — ท้อง — อก — คอ", spine: "ต่อไปตามหลัง: ก้นกบ — เอว — สะบัก — กระหม่อม",
      howTouch: "นิ้วบนน้ำ — พาแสงขึ้นเมื่อหายใจเข้า ลงเมื่อหายใจออก", self: "แสงไปเอง — ให้ความใส่ใจตามไป",
      g_slow: "หนึ่งคลื่น = เข้าหนึ่งครั้ง ออกหนึ่งครั้ง ไม่ต้องรีบ", g_break: "คลื่นขาด — เริ่มใหม่จากข้างล่าง ไม่ใช่ความผิด",
      g_where: "คลื่นไหลง่ายตรงไหน สะดุดตรงไหน?", g_compare: "เทียบกับด้านหน้า: คลื่นไหนง่ายกว่า?",
      g_knot: "ตรงนี้ตึง — อย่าฝืน ผ่านช้าลง", boost: "นึกภาพไม่ออก? แค่ท้อง: พองขึ้น ยุบลง",
      inhale: "เข้า", exhale: "ออก",
      exit1: "ปล่อยคลื่น — ทั้งร่างกายเป็นผืนเดียว", exit2: "หายใจเข้าลึกหนึ่งครั้ง ออกช้า ๆ", exit3: "ลืมตา",
      honest: "คลื่นไปในร่างกาย — หรือแค่บนจอ?",
      after1: "คลื่นสงบแล้ว", sumFS: "ด้านหน้า {a} วินาที · หลัง {b} วินาที", slower: "ช้าลงตอนท้าย: {a} → {b} วินาที",
      knots: "สะดุดที่: {z}", smooth: "ไหลไม่สะดุด", done: "เสร็จ",
      today: "วันนี้ {t}", yesterday: "เมื่อวาน {t}",
      zf: ["ท้องน้อย", "ท้อง", "อก", "คอ"], zs: ["ก้นกบ", "เอว", "สะบัก", "กระหม่อม"],
    },
    vi: {
      kicker: "hơi thở · cơ thể", title: "Sóng hơi thở", sub: "ánh sáng dâng lên theo cơ thể", scroll: "cuộn xuống",
      v1: "Ngồi tựa lưng hoặc nằm ngửa. Bàn chân chạm sàn hoặc duỗi chân, tay đặt thả lỏng.",
      v2: "Hơi thở đi qua cơ thể như một con sóng: hít vào từ dưới lên, thở ra từ trên xuống. Sự chú ý đi cùng nó — chính chuyển động của sự chú ý là bài tập.",
      v3: "Đốm sáng trên mặt nước là sự chú ý của bạn. Đặt ngón tay lên nước, đưa nó lên khi hít vào, xuống khi thở ra. Hoặc chỉ giữ ngón tay: giữ thì ánh sáng dâng lên, nhấc ra thì nó hạ xuống. Không chạm — ánh sáng tự đi; hãy theo nó.",
      v4: "Trước là sóng phía trước, sau là dọc cột sống. Chỗ nào sóng vấp, đừng cố đẩy — đi qua chậm hơn. Khi nhắm mắt, điện thoại sẽ chạm nhẹ đánh dấu từng điểm.",
      safe: "Chóng mặt hoặc tức ngực — ngừng dẫn sóng và thở tự nhiên. Đừng nín thở và đừng cố thở sâu.",
      tap: "Chạm vào từ được tô sáng để đổi.",
      eyesLead: "mắt", eyes_open: "mở", eyes_closed: "nhắm",
      last: "lần trước: {when} · {n}",
      noise: "Lúc này nước bên trong xao động đến đâu?", ready: "Khi sẵn sàng, hãy chạm vào hòn đá.", start: "Bắt đầu",
      enter1: "ngồi hoặc nằm, vai thả lỏng", enter2: "hai hơi thở bình thường — không thay đổi gì", enter3: "lúc này bạn cảm thấy hơi thở ở đâu?",
      front: "sóng phía trước: bụng dưới — bụng — ngực — cổ họng", spine: "giờ dọc lưng: xương cụt — thắt lưng — bả vai — đỉnh đầu",
      howTouch: "ngón tay trên nước — đưa ánh sáng lên khi hít, xuống khi thở ra", self: "ánh sáng tự đi — để sự chú ý theo nó",
      g_slow: "một con sóng — một lần hít và thở; đừng vội", g_break: "sóng bị đứt — bắt đầu lại từ dưới, không phải lỗi",
      g_where: "sóng trôi dễ ở đâu, vấp ở đâu?", g_compare: "so với phía trước: sóng nào dễ hơn?",
      g_knot: "chỗ này căng — đừng đẩy, đi qua chậm hơn", boost: "không hình dung được? chỉ cái bụng: phồng lên, xẹp xuống",
      inhale: "hít", exhale: "thở ra",
      exit1: "buông sóng — cả cơ thể, một trường duy nhất", exit2: "một hơi hít sâu, thở ra chậm", exit3: "mở mắt",
      honest: "sóng đi trong cơ thể — hay chỉ trên màn hình?",
      after1: "con sóng đã lắng", sumFS: "phía trước {a} giây · lưng {b} giây", slower: "chậm hơn về cuối: {a} → {b} giây",
      knots: "vấp ở: {z}", smooth: "trôi không vấp", done: "xong",
      today: "hôm nay, {t}", yesterday: "hôm qua, {t}",
      zf: ["bụng dưới", "bụng", "ngực", "cổ họng"], zs: ["xương cụt", "thắt lưng", "bả vai", "đỉnh đầu"],
    },
    id: {
      kicker: "napas · tubuh", title: "Gelombang napas", sub: "cahaya naik menyusuri tubuh", scroll: "gulir ke bawah",
      v1: "Duduk dengan punggung bersandar atau berbaring telentang. Kaki di lantai atau diluruskan, lengan rileks.",
      v2: "Napas bergerak di tubuh seperti gelombang: tarikan dari bawah ke atas, embusan dari atas ke bawah. Perhatian ikut bersamanya — gerak perhatian itulah latihannya.",
      v3: "Cahaya di atas air adalah perhatianmu. Taruh jari di air dan bawa cahaya naik saat menarik napas, turun saat mengembuskan. Atau tahan saja jarimu: selama ditahan, cahaya naik; angkat, cahaya turun. Tanpa sentuhan, cahaya berjalan sendiri; ikuti.",
      v4: "Mula-mula gelombang di depan, lalu sepanjang tulang belakang. Di mana tersandung, jangan dipaksa — lewati lebih pelan. Dengan mata terpejam, ponsel menandai tiap titik dengan ketukan ringan.",
      safe: "Pusing atau dada terasa tertekan — berhenti menuntun gelombang dan bernapaslah biasa. Jangan menahan napas dan jangan memaksa napas dalam.",
      tap: "Sentuh kata yang disorot untuk menggantinya.",
      eyesLead: "mata", eyes_open: "terbuka", eyes_closed: "terpejam",
      last: "terakhir kali: {when} · {n}",
      noise: "Seberapa gelisah air di dalam sekarang?", ready: "Saat siap, sentuh batunya.", start: "Mulai",
      enter1: "duduk atau berbaring, bahu bebas", enter2: "dua napas biasa — tanpa mengubah apa pun", enter3: "di mana napas terasa sekarang?",
      front: "gelombang di depan: perut bawah — perut — dada — tenggorokan", spine: "sekarang di punggung: tulang ekor — pinggang — tulang belikat — ubun-ubun",
      howTouch: "jari di air — bawa cahaya naik saat tarik napas, turun saat embus", self: "cahaya berjalan sendiri — biarkan perhatianmu mengikuti",
      g_slow: "satu gelombang — satu tarikan dan embusan; tak perlu buru-buru", g_break: "gelombang putus — mulai lagi dari bawah, itu bukan kesalahan",
      g_where: "di mana gelombang mengalir mudah, di mana tersandung?", g_compare: "bandingkan dengan depan: gelombang mana lebih mudah?",
      g_knot: "di sini tegang — jangan dipaksa, lewati lebih pelan", boost: "tak ada gambaran? cukup perut: naik, turun",
      inhale: "tarik", exhale: "embus",
      exit1: "lepaskan gelombang — seluruh tubuh, satu bidang", exit2: "satu tarikan dalam, embusan pelan", exit3: "buka mata",
      honest: "gelombang berjalan di tubuh — atau hanya di layar?",
      after1: "gelombang telah reda", sumFS: "depan {a} dtk · punggung {b} dtk", slower: "lebih pelan di akhir: {a} → {b} dtk",
      knots: "tersandung di: {z}", smooth: "mengalir tanpa tersandung", done: "selesai",
      today: "hari ini, {t}", yesterday: "kemarin, {t}",
      zf: ["perut bawah", "perut", "dada", "tenggorokan"], zs: ["tulang ekor", "pinggang", "tulang belikat", "ubun-ubun"],
    },
    zh: {
      kicker: "呼吸 · 身体", title: "呼吸之波", sub: "光沿着身体升起", scroll: "向下滑动",
      v1: "靠背坐好，或仰面躺下。双脚踩地或双腿伸直，手臂放松。",
      v2: "呼吸像波浪一样穿过身体：吸气自下而上，呼气自上而下。注意力随之移动——注意力的这份移动本身就是练习。",
      v3: "水面上的光就是你的注意力。手指放到水面上，吸气时把它引上去，呼气时引下来。或者只是按住：按着，光就升起；松开，光就落下。不触碰时，光会自己走；跟着它。",
      v4: "先是身前的波，再沿着脊柱。哪里卡住，别硬推——走得慢一点。闭眼时，手机会在每个点轻轻一震。",
      safe: "头晕或胸口发紧——停止引导波浪，自然呼吸。不要屏气，也不要强行深呼吸。",
      tap: "点一下高亮的词来更改。",
      eyesLead: "眼睛", eyes_open: "睁开", eyes_closed: "闭上",
      last: "上次：{when} · {n}",
      noise: "此刻内心的水有多不平静？", ready: "准备好了，就触碰石头。", start: "开始",
      enter1: "坐或躺，肩膀放松", enter2: "两次平常的呼吸——什么都不改变", enter3: "此刻你在哪里感觉到呼吸？",
      front: "身前的波：小腹——腹部——胸口——喉咙", spine: "现在沿着背：尾骨——腰——肩胛——头顶",
      howTouch: "手指放在水面——吸气把光引上去，呼气引下来", self: "光自己在走——让注意力跟着它",
      g_slow: "一道波，一次吸一次呼；不着急", g_break: "波断了——从下面重新开始，这不是错",
      g_where: "波在哪里流得顺，在哪里卡住？", g_compare: "和身前比：哪道波更轻松？",
      g_knot: "这里紧——别硬推，慢一点经过", boost: "没有画面？只感觉腹部：起，落",
      inhale: "吸", exhale: "呼",
      exit1: "放下波浪——整个身体，一片场", exit2: "一次深吸，慢慢呼出", exit3: "睁开眼睛",
      honest: "波在身体里走——还是只在屏幕上？",
      after1: "波平息了", sumFS: "身前 {a} 秒 · 背后 {b} 秒", slower: "到最后更慢：{a} → {b} 秒",
      knots: "卡在：{z}", smooth: "一路顺畅", done: "完成",
      today: "今天 {t}", yesterday: "昨天 {t}",
      zf: ["小腹", "腹部", "胸口", "喉咙"], zs: ["尾骨", "腰", "肩胛", "头顶"],
    },
    ja: {
      kicker: "呼吸 · からだ", title: "呼吸の波", sub: "光がからだを昇っていく", scroll: "下へスクロール",
      v1: "背もたれのある椅子に座るか、仰向けに横になる。足は床に、または脚を伸ばし、腕は楽に置く。",
      v2: "呼吸は波のようにからだを通る。吸う息は下から上へ、吐く息は上から下へ。注意も一緒に動く——その注意の動きこそが練習。",
      v3: "水の上の光はあなたの注意。指を水に置き、吸う息で上へ、吐く息で下へ導く。または指を置いておくだけでもいい。置いている間は光が昇り、離すと下りる。触れなければ光はひとりでに進む。ついていって。",
      v4: "まず前側の波、次に背骨に沿って。つかえるところは押し通さず、ゆっくり通る。目を閉じていると、電話が各点で軽く震えて知らせる。",
      safe: "めまいや胸の圧迫感があれば、波を導くのをやめて自然に呼吸して。息を止めたり、無理に深く吸ったりしないで。",
      tap: "強調された言葉に触れると変えられます。",
      eyesLead: "目", eyes_open: "開けて", eyes_closed: "閉じて",
      last: "前回：{when} · {n}",
      noise: "いま内側の水はどれくらい波立っている？", ready: "準備ができたら、石に触れて。", start: "はじめる",
      enter1: "座るか横になる、肩は楽に", enter2: "ふつうの呼吸を二回——何も変えずに", enter3: "いま呼吸をどこで感じる？",
      front: "前側の波：下腹——おなか——胸——のど", spine: "次は背中：尾骨——腰——肩甲骨——頭頂",
      howTouch: "指を水に——吸う息で光を上へ、吐く息で下へ", self: "光はひとりでに進む——注意をついていかせて",
      g_slow: "ひとつの波に、ひと吸いとひと吐き。急がずに", g_break: "波が途切れた——下からまた始めて。失敗じゃない",
      g_where: "波はどこで楽に流れ、どこでつかえる？", g_compare: "前側と比べて：どちらの波が楽？",
      g_knot: "ここは固い——押し通さず、ゆっくり通る", boost: "イメージが湧かない？おなかだけ：ふくらむ、しぼむ",
      inhale: "吸う", exhale: "吐く",
      exit1: "波を手放す——からだ全体を、ひとつの場として", exit2: "深く一度吸って、ゆっくり吐く", exit3: "目を開けて",
      honest: "波はからだの中を通った？それとも画面の上だけ？",
      after1: "波が静まった", sumFS: "前 {a} 秒 · 背中 {b} 秒", slower: "終わりに向けてゆっくりに：{a} → {b} 秒",
      knots: "つかえたところ：{z}", smooth: "つかえずに流れた", done: "完了",
      today: "今日 {t}", yesterday: "昨日 {t}",
      zf: ["下腹", "おなか", "胸", "のど"], zs: ["尾骨", "腰", "肩甲骨", "頭頂"],
    },
    ko: {
      kicker: "호흡 · 몸", title: "호흡의 물결", sub: "빛이 몸을 따라 올라간다", scroll: "아래로 스크롤",
      v1: "등을 기대고 앉거나 등을 대고 누워요. 발은 바닥에 두거나 다리를 뻗고, 팔은 편하게.",
      v2: "호흡은 물결처럼 몸을 지나가요. 들숨은 아래에서 위로, 날숨은 위에서 아래로. 주의도 함께 움직여요 — 그 주의의 움직임이 바로 연습이에요.",
      v3: "물 위의 빛은 당신의 주의예요. 손가락을 물에 대고 들숨에 위로, 날숨에 아래로 이끌어요. 아니면 그냥 대고 있어도 돼요. 대고 있으면 빛이 오르고, 떼면 내려가요. 손대지 않으면 빛이 스스로 가요. 따라가세요.",
      v4: "먼저 앞쪽 물결, 그다음 척추를 따라. 걸리는 곳은 밀어붙이지 말고 더 천천히 지나가요. 눈을 감으면 휴대폰이 각 지점을 가볍게 진동으로 알려줘요.",
      safe: "어지럽거나 가슴이 답답하면 물결 이끌기를 멈추고 편하게 숨 쉬세요. 숨을 참거나 억지로 깊게 쉬지 마세요.",
      tap: "강조된 단어를 눌러 바꾸세요.",
      eyesLead: "눈", eyes_open: "뜨고", eyes_closed: "감고",
      last: "지난번: {when} · {n}",
      noise: "지금 안의 물은 얼마나 출렁이나요?", ready: "준비되면 돌을 만지세요.", start: "시작",
      enter1: "앉거나 누워서, 어깨는 편하게", enter2: "평소 호흡 두 번 — 아무것도 바꾸지 말고", enter3: "지금 호흡이 어디에서 느껴지나요?",
      front: "앞쪽 물결: 아랫배 — 배 — 가슴 — 목", spine: "이제 등을 따라: 꼬리뼈 — 허리 — 견갑골 — 정수리",
      howTouch: "손가락을 물에 — 들숨에 빛을 위로, 날숨에 아래로", self: "빛이 스스로 가요 — 주의가 따라가게 두세요",
      g_slow: "물결 하나 = 들숨 한 번, 날숨 한 번; 서두르지 말고", g_break: "물결이 끊겼어요 — 아래에서 다시 시작해요, 실수가 아니에요",
      g_where: "물결은 어디서 쉽게 흐르고, 어디서 걸리나요?", g_compare: "앞쪽과 비교해요: 어느 물결이 더 쉬운가요?",
      g_knot: "여기는 뻣뻣해요 — 밀지 말고 더 천천히", boost: "이미지가 없나요? 배만: 오르고, 내려가고",
      inhale: "들숨", exhale: "날숨",
      exit1: "물결을 놓아요 — 몸 전체를 하나의 장으로", exit2: "깊은 들숨 한 번, 느린 날숨", exit3: "눈을 뜨세요",
      honest: "물결은 몸 안에서 갔나요 — 아니면 화면 위에서만?",
      after1: "물결이 가라앉았어요", sumFS: "앞 {a}초 · 등 {b}초", slower: "끝으로 갈수록 느리게: {a} → {b}초",
      knots: "걸린 곳: {z}", smooth: "걸림 없이 흘렀어요", done: "완료",
      today: "오늘 {t}", yesterday: "어제 {t}",
      zf: ["아랫배", "배", "가슴", "목"], zs: ["꼬리뼈", "허리", "견갑골", "정수리"],
    },
  };

  const wavesWord = (lang, n) => {
    const slav = (one, few, many) => { const m10 = n % 10, m100 = n % 100; return `${n} ${m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many}`; };
    if (lang === "ru") return slav("волна", "волны", "волн");
    if (lang === "uk") return slav("хвиля", "хвилі", "хвиль");
    const w = {
      en: ["wave", "waves"], es: ["ola", "olas"], fr: ["vague", "vagues"], de: ["Welle", "Wellen"],
      it: ["onda", "onde"], pt: ["onda", "ondas"], tr: ["dalga", "dalga"], th: [" ระลอก", " ระลอก"],
      vi: ["đợt sóng", "đợt sóng"], id: ["gelombang", "gelombang"], zh: ["道波", "道波"], ja: ["回の波", "回の波"], ko: ["번의 물결", "번의 물결"],
    }[lang] || ["wave", "waves"];
    const tight = ["zh", "ja", "ko", "th"].includes(lang);
    return `${n}${tight ? "" : " "}${n === 1 ? w[0] : w[1]}`;
  };
  const num = (lang, v) => { try { return v.toLocaleString(lang, { maximumFractionDigits: 1, minimumFractionDigits: 1 }); } catch (_) { return v.toFixed(1); } };

  const STYLE = `
.rite-vl .vl-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-vl .vl-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-vl .vl-foot { position: relative; z-index: 4; }
.vl-cv { position: fixed; inset: 0; z-index: 1; pointer-events: none; }
.vl-say { position: fixed; left: 0; right: 0; z-index: 2; pointer-events: none; text-align: center; padding: 0 24px; }
.vl-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); font-size: clamp(17px, 4.9vw, 22px); text-wrap: balance; max-width: 560px; margin: 0 auto; }
.vl-word { position: fixed; z-index: 2; pointer-events: none; font-family: var(--serif); font-style: italic; font-size: clamp(18px, 5vw, 22px);
  letter-spacing: .06em; color: var(--ink); text-shadow: var(--shadow-text); white-space: nowrap; transform: translateY(-50%); transition: opacity .9s; }
.vl-hint { position: fixed; left: 0; right: 0; bottom: calc(112px + env(safe-area-inset-bottom)); z-index: 2; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.35), var(--shadow-text); transition: opacity 1s; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const D = TX[lang] || TX.en;
    const tx = (k, vars) => String(D[k] != null ? D[k] : (TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));
    const zones = (ph) => (D[ph === "spine" ? "zs" : "zf"] || TX.en[ph === "spine" ? "zs" : "zf"]);
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!document.getElementById("vl-style")) {
      const st = document.createElement("style");
      st.id = "vl-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_vl_v1", []);
    const last = history[history.length - 1];
    const cfg = Object.assign({ eyes: false }, ls.get("dsm_vl_cfg", {}));
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_vl_demo", 0)) || 0; // recording aid: seconds for the whole session

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, base = null, hiddenAt = 0;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    // the light on the thread: 0 = at the water, 1 = at the top
    let L = 0, Lt = 0, Lprev = 0, vel = 0, dir = "down", hi = 0, lo = 0, Y1 = 2.3;
    let vis = 0, wake = 0, cool = 0, glow = 0.5, stall = 0, bottomRang = true;
    const st = [0, 0, 0, 0]; // station glow
    // you
    let pid = null, fingerDown = false, slid = false, y0 = 0, L0 = 0, lastInput = -99, relAt = -99, relL = 0, relRising = false;
    let mode = "none"; // none | hold | slide (what the person used most recently)
    // the guide (when nobody leads)
    let gOn = false, gT = 0, gUp = 4.5, gDown = 6, gPause = 0.8;
    // waves
    let wave = null; // { start, peak, peakT, user, stalled, ph }
    const waves = []; // { dur, up, ph, user }
    const knots = { front: [], spine: [] };
    let lineAt = {}, hintSaid = {};

    scr.classList.add("rite", "rite-vl");
    scr.insertAdjacentHTML("beforeend", `
      <div class="vl-top layer">
        <div class="vl-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer vl-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".vl-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html, tag = "div") => { const el = document.createElement(tag); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const cv = mk("vl-cv", "", "canvas");
    const line = mk("vl-say", `<div class="s-a"></div>`);
    const word = mk("vl-word");
    const hint = mk("vl-hint");
    const g = cv.getContext("2d");
    let cw = 0, ch = 0;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cw = innerWidth; ch = innerHeight;
      cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    let ink = [244, 248, 251], inkAt = -9;
    const readInk = () => {
      const v = (getComputedStyle(scr).getPropertyValue("--ink") || "").trim();
      const m = /^#([0-9a-f]{6})$/i.exec(v);
      if (m) ink = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
    };
    const inkA = (a) => `rgba(${ink[0]},${ink[1]},${ink[2]},${a.toFixed(3)})`;
    const serif = (getComputedStyle(document.documentElement).getPropertyValue("--serif") || "Georgia, serif").trim();

    function surface(el, text) {
      const a = el.querySelector(".s-a");
      text = text || "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      const show = () => {
        a.textContent = text;
        if (text && a.animate) a.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 1100, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
      if (!a.textContent || !a.animate) { show(); return; }
      const out = a.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-14px) scale(1.03)", filter: "blur(6px)" }], { duration: 620, easing: "ease-in", fill: "forwards" });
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
    function setWord(text) {
      if (word.dataset.t === text) return;
      word.dataset.t = text;
      word.style.opacity = "0";
      setTimeout(() => { if (!alive || word.dataset.t !== text) return; word.textContent = text; word.style.opacity = text ? "0.85" : "0"; }, word.textContent ? 450 : 0);
    }

    /* ---------------- sound: only the soft breath, at the turns of the wave */
    function breath(inhale, dur) {
      if (!(ctx.soundOn() && AC && AC.playBreath)) return;
      dur = clamp(dur, 2.5, 10);
      AC.playBreath(inhale ? { inhale: true, dur, level: 0.2, warmth: 0.62, fill: 0.9 } : { inhale: false, dur, level: 0.22, warmth: 0.66, even: true, fill: 0.92 });
    }

    /* ---------------- the opening: the practice rises out of the lake (as in the other breath stories) */
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    function optWord() {
      return `<button type="button" class="wv-opt" data-k="eyes"><span>${esc(tx(cfg.eyes ? "eyes_closed" : "eyes_open"))}</span></button>`;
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
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx("sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${!inProgram ? v("", `<p>${esc(typo(tx("v1")))}</p>`) : ""}
        ${v("", `<p>${esc(typo(tx("v2")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v3")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v4")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(tx("safe")))}</p>`)}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p><p>${esc(tx("eyesLead"))} ${optWord()}</p>`)}
        ${last ? v("", `<p class="wv-quiet">${esc(tx("last", { when: whenText(last.ts), n: wavesWord(lang, last.waves || 0) }))}</p>`) : ""}
        ${v("wv-noise", `<p>${esc(typo(tx("noise")))}</p><div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        cfg.eyes = !cfg.eyes;
        ls.set("dsm_vl_cfg", cfg);
        SN.haptic("select");
        const tmp = document.createElement("div");
        tmp.innerHTML = optWord();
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
      const go = ctx.stoneEl({ seed: 2011, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- timing (catalog: in 30 s · front 2 min · spine 2 min · out 30 s), fitted to the step */
    function makePlan() {
      const total = Math.max(60, demo || ctx.stepSec || 300);
      const k = total / 300;
      return { total, enter: 30 * k, front: 120 * k, spine: 120 * k, exit: 30 * k };
    }

    /* ---------------- flow */
    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      if (cfg.eyes) ctx.setEyes(true);
      document.documentElement.dataset.riteTap = "1";
      AMB.duck(0.45);
      const P = W.params;
      const pick = (k, d) => (P[k + "T"] != null ? P[k + "T"] : P[k] != null ? P[k] : d);
      base = { chop: clamp(pick("chop", 0.5), 0.2, 1.3), wind: clamp(pick("wind", 0.3), 0.1, 1), mist: clamp(pick("mist", 0.1), 0, 0.6) };
      ctx.track("vl_start", { eyes: cfg.eyes ? 1 : 0, program: inProgram ? 1 : 0 });
      setTimeout(() => { if (alive) toEnter(); }, 900);
    }
    function setPhase(p) { phase = p; e = 0; lineAt = {}; }
    function toEnter() {
      setPhase("enter");
      say(tx("enter1"));
      later(plan.enter * 0.36, () => phase === "enter" && say(tx("enter2")));
      later(plan.enter * 0.7, () => phase === "enter" && say(tx("enter3")));
    }
    function toWave(p) {
      setPhase(p);
      say(tx(p), 10);
      if (p === "front") {
        gOn = true; gT = 0;
        later(5, () => { if (phase === "front" && mode === "none" && !hintSaid.touch) { hintSaid.touch = 1; setHint(tx("howTouch"), 10); } });
      } else if (!userLed()) { gOn = true; gT = 0; }
      for (let i = 0; i < 4; i++) st[i] = 1; // the stations light up once with their new names
      SN.haptic("light");
    }
    function waveLines() {
      const u = e / (phase === "front" ? plan.front : plan.spine);
      const quiet = L < 0.2 && dir === "down";
      const once = (k, at, sec) => { if (!lineAt[k] && u >= at && quiet) { lineAt[k] = 1; say(tx(k), sec || 8); return true; } return false; };
      if (phase === "front") {
        if (once("g_slow", 0.18)) return;
        if (once("g_where", 0.42)) return;
        if (!waves.some((w) => w.user)) once("boost", 0.68);
        else if (knots.front.length >= 2) once("g_knot", 0.68);
      } else {
        if (once("g_compare", 0.3)) return;
        if (knots.spine.length >= 1) once("g_knot", 0.55);
        else once("g_slow", 0.6);
      }
      if (!userLed() && !hintSaid.self && e > 24 && phase === "front") { hintSaid.self = 1; setHint(tx("self"), 8); }
    }
    function toExit() {
      setPhase("exit");
      gOn = false;
      setWord("");
      setHint("");
      say(tx("exit1"));
      later(plan.exit * 0.35, () => { if (phase !== "exit") return; say(tx("exit2")); breath(true, 4.2); later(4.6, () => breath(false, 6.5)); });
      later(plan.exit * 0.72, () => phase === "exit" && say(tx("honest")));
      later(plan.exit * 0.88, () => { if (phase === "exit" && document.documentElement.dataset.blackout === "true") ctx.setEyes(false); });
    }
    const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
    function topKnot() {
      const counts = {};
      ["front", "spine"].forEach((ph) => knots[ph].forEach((k) => { const z = zones(ph)[Math.round(k * 3)]; counts[z] = (counts[z] || 0) + 1; }));
      let best = null, n = 0;
      Object.keys(counts).forEach((z) => { if (counts[z] > n) { n = counts[z]; best = z; } });
      return n >= 2 ? best : null;
    }
    function toAfter() {
      setPhase("after");
      if (document.documentElement.dataset.blackout === "true") ctx.setEyes(false);
      const own = waves.filter((w) => w.user);
      const f = avg(own.filter((w) => w.ph === "front").map((w) => w.dur));
      const s = avg(own.filter((w) => w.ph === "spine").map((w) => w.dur));
      const n = waves.length;
      say(tx("after1"));
      let sum = wavesWord(lang, n);
      if (f && s) sum += ` · ${tx("sumFS", { a: num(lang, f), b: num(lang, s) })}`;
      later(4.5, () => phase === "after" && say(sum));
      const facts = [];
      if (own.length >= 6) {
        const a = avg(own.slice(0, 3).map((w) => w.dur)), b = avg(own.slice(-3).map((w) => w.dur));
        if (b > a * 1.1) facts.push(tx("slower", { a: num(lang, a), b: num(lang, b) }));
      }
      const kz = topKnot();
      if (kz) facts.push(tx("knots", { z: kz }));
      else if (own.length >= 4 && !knots.front.length && !knots.spine.length) facts.push(tx("smooth"));
      facts.forEach((fx, i) => later(10 + i * 5.5, () => phase === "after" && say(fx)));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), waves: n, own: own.length, f: f ? +f.toFixed(1) : null, s: s ? +s.toFixed(1) : null,
        knots: knots.front.length + knots.spine.length, where: kz, mode, eyes: cfg.eyes ? 1 : 0, program: inProgram ? 1 : 0 });
      ls.set("dsm_vl_v1", history.slice(-60));
      ctx.track("vl_done", { waves: n, own: own.length, knots: knots.front.length + knots.spine.length, mode });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 2012, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- you: a finger on the water */
    const userLed = () => fingerDown || clock - lastInput < 12;
    const ownAvg = (k, d) => { const a = waves.filter((w) => w.user).slice(-4).map((w) => w[k]); return a.length ? clamp(avg(a), 2.2, 12) : d; };
    function addKnot(at) {
      const ph = phase === "spine" ? "spine" : "front";
      if (at < 0.08 || at > 0.94) return;
      knots[ph].push(at);
      SN.haptic("soft");
    }
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".vl-top, .vl-foot, .stone, button, a, input, .whm-verses");
    const onDown = (ev) => {
      if (!alive || pid != null || skip(ev)) return;
      if (!["front", "spine"].includes(phase)) return;
      pid = ev.pointerId;
      fingerDown = true; slid = false;
      y0 = ev.clientY; L0 = L; Lt = L;
      lastInput = clock;
      gOn = false;
      if (mode === "none") mode = "hold";
      if (hint.dataset.t === tx("howTouch") || hint.dataset.t === tx("self")) setHint("");
      // let go mid-climb and touched again at once: the wave broke there
      if (relRising && clock - relAt < 1.5 && relL > 0.15 && relL < 0.85) addKnot(relL);
      relRising = false;
      if (window.DSMTouch) { try { window.DSMTouch.tap("water"); } catch (_) {} }
    };
    const onMove = (ev) => {
      if (ev.pointerId !== pid) return;
      const dy = y0 - ev.clientY;
      if (!slid && Math.abs(dy) > 16) { slid = true; mode = "slide"; }
      if (slid) { Lt = clamp01(L0 + dy / Math.max(120, pathPx * 0.9)); lastInput = clock; }
    };
    const onUp = (ev) => {
      if (ev.pointerId !== pid) return;
      pid = null;
      fingerDown = false;
      relAt = clock; relL = L; relRising = dir === "up";
      lastInput = clock;
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    const onResize = () => fit();
    window.addEventListener("resize", onResize);
    const onVis = () => {
      if (document.hidden) { hiddenAt = Date.now(); if (AC && AC.stopBreathGlide) AC.stopBreathGlide(); return; }
      if (!hiddenAt) return;
      hiddenAt = 0;
      pid = null; fingerDown = false;
    };
    document.addEventListener("visibilitychange", onVis);

    const timers = [];
    function later(sec, fn) { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); timers.push(id); return id; }

    /* ---------------- the turns of the wave */
    function onRise() {
      const user = userLed();
      // a new climb from the water closes the previous wave; a climb from mid-way means it broke and started again
      if (wave && wave.peak > 0.55 && lo < 0.25) {
        const dur = clock - wave.start;
        if (dur > 2 && dur < 40) waves.push({ dur, up: wave.peakT - wave.start, ph: wave.ph, user: wave.user });
        ui.round.textContent = wavesWord(lang, waves.length);
      } else if (wave && wave.user && lo >= 0.25 && lo < 0.85) {
        addKnot(lo);
      }
      if (!wave || lo < 0.25) wave = { start: clock, peak: L, peakT: clock, user, stalled: false, ph: phase };
      if (["front", "spine"].includes(phase)) {
        setWord(tx("inhale"));
        breath(true, user ? ownAvg("up", 4.5) : gUp);
      }
      bottomRang = false;
    }
    function onFall() {
      if (!["front", "spine"].includes(phase)) return;
      if (hi > 0.5) {
        setWord(tx("exhale"));
        const user = userLed();
        const d = user ? clamp(ownAvg("dur", 10.5) - ownAvg("up", 4.5), 3, 10) : gDown;
        breath(false, d);
      } else if (wave && wave.user && hi > 0.18) {
        // the wave turned back before it reached the chest: it broke there
        addKnot(hi);
        if (!lineAt.g_break) { lineAt.g_break = 1; say(tx("g_break"), 7); }
      }
    }

    /* ---------------- drawing the thread, its stations and knots */
    let pathPx = 300;
    function yAt(u) { const p = W.waterToScreen(0, lerp(Y0, Y1, u), Z); return p ? p[1] : ch * (0.66 - 0.5 * u); }
    function fitTop() {
      // the top of the thread stands well above the horizon, below the header
      const hy = W.horizonY();
      const want = Math.max(ch * 0.17, Math.min(hy - ch * 0.16, hy - 70));
      let a = 0.6, b = 8;
      for (let i = 0; i < 22; i++) {
        const m = (a + b) / 2;
        const p = W.waterToScreen(0, m, Z);
        if (!p) { b = m; continue; }
        if (p[1] > want) a = m; else b = m;
      }
      Y1 = lerp(Y1, (a + b) / 2, 0.2);
    }
    function draw() {
      g.clearRect(0, 0, cw, ch);
      if (vis < 0.01) return;
      const pb = W.waterToScreen(0, Y0, Z), pt = W.waterToScreen(0, Y1, Z);
      if (!pb || !pt) return;
      const x = pb[0], yb = pb[1], yt = pt[1];
      pathPx = Math.max(60, yb - yt);
      const c = [lerp(WARM[0], COOL[0], cool), lerp(WARM[1], COOL[1], cool), lerp(WARM[2], COOL[2], cool)].map((v) => Math.round(v * 255));
      const rgb = (a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
      const yo = yAt(L);
      // the thread: hair-thin, a little brighter where the attention has just been
      g.lineCap = "round";
      if (clock - inkAt > 1) { inkAt = clock; readInk(); }
      g.strokeStyle = inkA(0.2 * vis);
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, yb); g.lineTo(x, yt); g.stroke();
      const trail = 70 + 50 * Math.min(1, Math.abs(vel) * 2);
      const y2 = vel >= 0 ? Math.min(yb, yo + trail) : Math.max(yt, yo - trail);
      const gr = g.createLinearGradient(x, yo, x, y2);
      gr.addColorStop(0, rgb(0.55 * vis * glow));
      gr.addColorStop(1, rgb(0));
      g.strokeStyle = gr;
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, yo); g.lineTo(x, y2); g.stroke();
      // stations
      const names = zones(phase === "spine" || cool > 0.5 ? "spine" : "front");
      const fresh = phase === "enter" ? 1 : waves.filter((w) => w.ph === phase).length < 3 ? 1 : 0.4;
      g.font = `italic ${Math.round(clamp(cw * 0.034, 12, 15))}px ${serif}`;
      g.textBaseline = "middle";
      for (let i = 0; i < 4; i++) {
        const sy = yAt(i / 3), s = st[i];
        g.fillStyle = inkA(0.35 * vis * (1 - s));
        g.beginPath(); g.arc(x, sy, 2, 0, Math.PI * 2); g.fill();
        g.fillStyle = rgb(0.9 * s * vis);
        g.beginPath(); g.arc(x, sy, 2 + 2.2 * s, 0, Math.PI * 2); g.fill();
        if (s > 0.05) {
          const rg = g.createRadialGradient(x, sy, 0, x, sy, 16 + 8 * s);
          rg.addColorStop(0, rgb(0.22 * s * vis)); rg.addColorStop(1, rgb(0));
          g.fillStyle = rg; g.beginPath(); g.arc(x, sy, 16 + 8 * s, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = inkA(Math.min(0.92, 0.5 * fresh + 0.5 * s) * vis);
        g.textAlign = "left";
        g.fillText(names[i], x + 16, sy + (i === 0 ? -9 : 0));
      }
      // knots: where the wave stumbled, a small amber bead stays on the thread
      const ks = knots[phase === "spine" ? "spine" : "front"];
      for (let i = 0; i < ks.length; i++) {
        const ky = yAt(ks[i]);
        let near = 0;
        for (let j = 0; j < ks.length; j++) if (Math.abs(ks[j] - ks[i]) < 0.07) near++;
        g.fillStyle = `rgba(232,164,92,${(0.5 * vis).toFixed(3)})`;
        g.beginPath(); g.arc(x - 1 + ((i * 7) % 5) - 2, ky, 1.8 + Math.min(3, near * 0.7), 0, Math.PI * 2); g.fill();
      }
      // the word sits beside the light, on the other side from the names
      word.style.right = `${Math.round(cw - x + 22)}px`;
      word.style.top = `${Math.round(yo)}px`;
      line.style.top = `${Math.round(Math.min(ch - 200, yb + 30))}px`;
    }

    /* ---------------- per-frame nature */
    const P = W.params;
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.1, dt0);
      clock += dt;
      if (phase === "setup") { styleVerses(dt); return; }
      if (!plan || !base) return;
      e += dt;
      if (phase !== "after") ctx.addTime(dt);
      fitTop();
      const leading = ["front", "spine"].includes(phase);

      // who leads: the finger, or (after a while without it) the light itself
      if (leading && !userLed() && !gOn && L < 0.08) { gOn = true; gT = 0; }
      if (gOn && leading) {
        const ph = phase === "front" ? e / plan.front : 1;
        gUp = 4.5 + 0.9 * clamp01(ph * 0.5 + (phase === "spine" ? 0.5 * e / plan.spine + 0.5 : 0));
        gDown = 6 + 1.3 * clamp01(ph * 0.5 + (phase === "spine" ? 0.5 * e / plan.spine + 0.5 : 0));
        gT += dt;
        const cyc = gUp + 0.35 + gDown + gPause;
        if (gT >= cyc) gT -= cyc;
        Lt = gT < gUp ? ease(gT / gUp) : gT < gUp + 0.35 ? 1 : gT < gUp + 0.35 + gDown ? 1 - ease((gT - gUp - 0.35) / gDown) : 0;
      } else if (fingerDown && !slid) {
        Lt = Math.min(1, Lt + dt / ownAvg("up", 4.5)); // held: the light climbs at your own last pace
      } else if (!fingerDown) {
        Lt = Math.max(0, Lt - dt / (leading ? clamp(ownAvg("dur", 10.5) - ownAvg("up", 4.5), 3, 10) : 5)); // lifted: it sinks
      }
      Lprev = L;
      L += (Lt - L) * (1 - Math.exp(-dt / (slid ? 0.15 : 0.1)));
      vel = lerp(vel, (L - Lprev) / Math.max(dt, 1e-3), 1 - Math.exp(-dt / 0.2));

      // the turns (with a little hysteresis, so a trembling finger is not a new wave)
      if (dir === "down") {
        lo = Math.min(lo, L);
        if (L > lo + 0.035 && vel > 0.02) { dir = "up"; hi = L; onRise(); }
      } else {
        hi = Math.max(hi, L);
        if (wave && L > wave.peak) { wave.peak = L; wave.peakT = clock; }
        if (L < hi - 0.045) { dir = "down"; lo = L; onFall(); }
      }
      // a finger that stops mid-climb for a moment: the wave stumbles there
      if (fingerDown && slid && dir === "up" && L > 0.1 && L < 0.9 && Math.abs(vel) < 0.03) {
        stall += dt;
        if (stall > 0.7 && wave && !wave.stalled) { wave.stalled = true; addKnot(L); }
      } else stall = 0;
      // stations: a soft knock as the light passes each one
      for (let i = 1; i < 4; i++) {
        const s = i / 3 - (i === 3 ? 0.03 : 0);
        if ((Lprev < s && L >= s) || (Lprev >= s && L < s)) { st[i] = 1; if (leading) SN.haptic(i === 3 && L >= s ? "light" : "soft"); }
      }
      if (L < 0.02 && !bottomRang) { bottomRang = true; st[0] = 1; W.ripple(0, Z, 0.5); if (leading) SN.haptic("soft"); }
      for (let i = 0; i < 4; i++) st[i] = Math.max(0, st[i] - dt * 0.7);
      if (leading && dir === "down" && L < 0.05 && word.dataset.t === tx("exhale")) setWord("");

      // the light and its thread
      const showThread = phase === "enter" ? clamp01(e / (plan.enter * 0.6)) : phase === "exit" ? 1 - clamp01(e / (plan.exit * 0.8)) : phase === "after" ? 0 : 1;
      vis = lerp(vis, showThread, 1 - Math.exp(-dt / 0.6));
      wake = lerp(wake, phase === "after" ? 0.35 : 1, 1 - Math.exp(-dt / 1.2));
      cool = lerp(cool, phase === "spine" || (phase === "exit" && cool > 0.5) ? 1 : 0, 1 - Math.exp(-dt / 2.5));
      glow = lerp(glow, 0.6 + 0.4 * L, dt * 2);
      if (phase === "enter") Lt = 0.03 + 0.03 * (0.5 - 0.5 * Math.cos(clock * 0.9));
      if (phase === "exit" || phase === "after") Lt = 0;
      const col = [lerp(WARM[0], COOL[0], cool), lerp(WARM[1], COOL[1], cool), lerp(WARM[2], COOL[2], cool)];
      W.snap("orb", [0, lerp(Y0, Y1, L) + 0.02, Z, 0.085 + 0.02 * L]);
      W.snap("orbCol", [col[0], col[1], col[2], wake * (0.5 + 0.35 * L)]);
      P.orbGlint = wake * (0.45 + 0.45 * L);
      draw();

      // the place calms over the session; the real day stays
      const prog = phase === "enter" ? 0 : phase === "front" ? 0.45 * (e / plan.front) : phase === "spine" ? 0.45 + 0.45 * (e / plan.spine) : 1;
      const calm = ease(Math.min(1, prog * 1.1));
      W.set("chop", lerp(base.chop, 0.07, calm) * (reduce ? 1 : 1 - 0.25 * L));
      W.set("wind", lerp(base.wind, 0.04, calm));
      W.set("mist", lerp(base.mist, Math.min(base.mist, 0.05), calm));
      W.set("rain", 0); W.set("snow", 0);
      AMB.duck(0.45 + prog * 0.25);

      if (phase === "enter") {
        if (e >= plan.enter) toWave("front");
      } else if (phase === "front") {
        waveLines();
        if ((e >= plan.front && L < 0.08 && !fingerDown) || e >= plan.front + 14) toWave("spine");
      } else if (phase === "spine") {
        waveLines();
        if ((e >= plan.spine && L < 0.08 && !fingerDown) || e >= plan.spine + 14) { if (wave && wave.peak > 0.55) onRise(); toExit(); }
      } else if (phase === "exit") {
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
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.dataset.riteTap = "";
      [cv, line, word, hint].forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.snap("orbCol", [1, 0.86, 0.66, 0]);
      P.orbGlint = 0;
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }
    renderSetup();
    // test hooks: step through the story and lead the wave without a finger
    return {
      destroy: cleanup,
      _debug: () => ({ phase, e, L, Lt, dir, mode, gOn, waves: waves.slice(), knots: JSON.parse(JSON.stringify(knots)), plan, Y1 }),
      _hold: (on) => { fingerDown = Boolean(on); slid = false; lastInput = clock; if (on) { gOn = false; mode = "hold"; } else { relAt = clock; relL = L; relRising = dir === "up"; } },
      _slide: (to) => { fingerDown = true; slid = true; mode = "slide"; gOn = false; lastInput = clock; Lt = clamp01(to); },
      _knot: (at) => addKnot(at),
    };
  });
})();
