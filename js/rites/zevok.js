/* Rite: the yawn (catalog: zevok) — «Небо потягивается» / "The sky stretches".
 * The real light of the day, a quiet lake. A yawn is the deepest breath the body makes by itself:
 * a long inhale with the mouth wide, a stretch, then the let-go. Here the sky yawns with you:
 *   the inhale — your view lifts towards the sky and widens (pitch up, a shorter focal length), as if the head
 *                tips back and the chest opens; the water draws in and goes still;
 *   the let-go — the view sinks back slowly, a long swell rings out across the lake.
 * The sky yawns first (Provine: yawning is contagious, even from a yawn you only see or hear) — one slow
 * stretch of the whole view with a soft breath sound. Then it's your turn:
 *   microphone — yawn aloud: the sound of your yawn is what stretches the sky (the mic is not used while the
 *                app makes a sound of its own, so it never yawns at itself);
 *   finger     — hold a finger on the water while the inhale stretches, lift it for the let-go.
 * Each yawn is measured by its length. One that runs clearly longer than your first, deliberate one ("the fake
 * became real": the inhale went deeper by itself) leaves a few tears on the glass of the screen — they slide down
 * and dry, as tears do. No score; at the end only: how many, the longest, how many went by themselves.
 * Haptics: soft ticks while the stretch grows, one soft knock at the let-go (Telegram, Android).
 * Texts: all 15 interface languages. */
(function () {
  "use strict";
  const ID = "zevok";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const PITCH0 = 0.12, PITCH1 = -0.1, FOCAL0 = 1.45, FOCAL1 = 1.12; // the view at rest / at the top of a yawn

  const TX = {
    ru: {
      kicker: "дыхание · сброс", title: "Зевок", sub: "небо потягивается", scroll: "листай вниз",
      v1: "Сядь или встань. Ослабь ворот, если что-то давит на шею.",
      v2: "Зевок — самый глубокий вдох, который тело делает само: рот шире, вдох тянется, плечи поднимаются, потом всё отпускает.",
      v3: "Небо зевнёт первым. Потом ты: зевай вслух — небо потянется вместе с тобой. Без микрофона держи палец на воде, пока тянется вдох, и отпусти на выдохе.",
      v4: "Сначала зевок будет «ненастоящим». Заметь момент, когда вдох пойдёт сам — глубже, чем ты просил.",
      safe: "Больно в челюсти или висках — не раскрывай рот силой: рот меньше, оставь только потягивание. Оно работает само.",
      tap: "Коснись выделенного слова, чтобы его поменять.",
      micLead: "микрофон", mic_on: "слушает", mic_off: "выключен",
      last: "в прошлый раз: {when} · {n}",
      noise: "Насколько неспокойна вода внутри сейчас?", ready: "Когда будешь готов — коснись камня.", start: "Начать",
      enter1: "сядь или встань, плечи свободны", enter2: "два обычных вдоха-выдоха",
      sky: "смотри — небо зевает первым", your: "теперь ты: открой рот шире и потяни вдох",
      howMic: "зевай вслух — небо потянется за тобой", howTouch: "держи палец на воде, пока тянется вдох, — отпусти на выдохе",
      micNo: "микрофон молчит — держи палец на воде",
      stretch: "плечи вверх, спина чуть выгибается", again: "ещё раз — два-три раза", fake: "заметь, когда подделка станет настоящей",
      wave1: "дай зевку пройти целиком: вдох — потягивание — выдох", wave2: "плечи, шея, лицо, веки — что отпускается?",
      wave3: "не сжимай челюсть — пусть идут подряд, сколько захотят", boost: "не идёт — просто потянись, руки вверх", tears: "слёзы — это норма",
      real: "этот пошёл сам", inhale: "вдох", exhale: "выдох",
      exit1: "два-три обычных вдоха", exit2: "лицо, плечи, ясность в голове?", honest: "вдох шёл сам — или ты его тянул?",
      after1: "небо снова спокойно", sum: "{n} · самый длинный {s} с", sumReal: "сами пошли: {k}", none: "зевок не пришёл — потягивание тоже работает", done: "готово",
      today: "сегодня, {t}", yesterday: "вчера, {t}",
    },
    en: {
      kicker: "breath · release", title: "Yawn", sub: "the sky stretches", scroll: "scroll down",
      v1: "Sit or stand. Loosen your collar if anything presses on the neck.",
      v2: "A yawn is the deepest breath the body makes by itself: the mouth opens wide, the inhale stretches, the shoulders rise — then everything lets go.",
      v3: "The sky yawns first. Then you: yawn aloud and the sky stretches with you. Without the microphone, hold a finger on the water while the inhale stretches and lift it to let go.",
      v4: "At first the yawn will be \"fake\". Notice the moment the inhale takes over by itself — deeper than you asked for.",
      safe: "Pain in the jaw or temples — don't force the mouth open: open it less and keep just the stretch. It works on its own.",
      tap: "Touch a highlighted word to change it.",
      micLead: "microphone", mic_on: "listening", mic_off: "off",
      last: "last time: {when} · {n}",
      noise: "How restless is the water inside right now?", ready: "When you're ready, touch the stone.", start: "Begin",
      enter1: "sit or stand, shoulders free", enter2: "two ordinary breaths",
      sky: "look — the sky yawns first", your: "now you: open the mouth wide and draw the breath in",
      howMic: "yawn aloud — the sky will stretch with you", howTouch: "hold a finger on the water while the inhale stretches — lift it to let go",
      micNo: "the microphone is silent — hold a finger on the water",
      stretch: "shoulders up, the back arches a little", again: "again — two or three times", fake: "notice when the fake one turns real",
      wave1: "let the yawn go all the way: inhale — stretch — let go", wave2: "shoulders, neck, face, eyelids — what lets go?",
      wave3: "don't clench the jaw — let them come one after another", boost: "not coming? just stretch, arms up", tears: "tears are normal",
      real: "that one came by itself", inhale: "in", exhale: "out",
      exit1: "two or three ordinary breaths", exit2: "face, shoulders, a clearer head?", honest: "did the inhale come by itself — or did you pull it?",
      after1: "the sky is calm again", sum: "{n} · the longest {s} s", sumReal: "came by themselves: {k}", none: "no yawn came — the stretch works too", done: "done",
      today: "today, {t}", yesterday: "yesterday, {t}",
    },
    uk: {
      kicker: "дихання · скидання", title: "Позіхання", sub: "небо потягується", scroll: "гортай униз",
      v1: "Сядь або встань. Послаб комір, якщо щось тисне на шию.",
      v2: "Позіх — найглибший вдих, який тіло робить саме: рот ширше, вдих тягнеться, плечі піднімаються, потім усе відпускає.",
      v3: "Небо позіхне першим. Потім ти: позіхай уголос — небо потягнеться разом із тобою. Без мікрофона тримай палець на воді, поки тягнеться вдих, і відпусти на видиху.",
      v4: "Спершу позіх буде «несправжнім». Поміть мить, коли вдих піде сам — глибше, ніж ти просив.",
      safe: "Болить щелепа чи скроні — не розкривай рот силою: рот менше, лиши тільки потягування. Воно працює саме.",
      tap: "Торкнися виділеного слова, щоб його змінити.",
      micLead: "мікрофон", mic_on: "слухає", mic_off: "вимкнено",
      last: "минулого разу: {when} · {n}",
      noise: "Наскільки неспокійна вода всередині зараз?", ready: "Коли будеш готовий — торкнися каменя.", start: "Почати",
      enter1: "сядь або встань, плечі вільні", enter2: "два звичайні вдихи-видихи",
      sky: "дивись — небо позіхає першим", your: "тепер ти: відкрий рот ширше й потягни вдих",
      howMic: "позіхай уголос — небо потягнеться за тобою", howTouch: "тримай палець на воді, поки тягнеться вдих, — відпусти на видиху",
      micNo: "мікрофон мовчить — тримай палець на воді",
      stretch: "плечі вгору, спина трохи вигинається", again: "ще раз — два-три рази", fake: "поміть, коли підробка стане справжньою",
      wave1: "дай позіху пройти цілком: вдих — потягування — видих", wave2: "плечі, шия, обличчя, повіки — що відпускає?",
      wave3: "не стискай щелепу — хай ідуть підряд, скільки захочуть", boost: "не йде — просто потягнись, руки вгору", tears: "сльози — це норма",
      real: "цей пішов сам", inhale: "вдих", exhale: "видих",
      exit1: "два-три звичайні вдихи", exit2: "обличчя, плечі, ясність у голові?", honest: "вдих ішов сам — чи ти його тягнув?",
      after1: "небо знову спокійне", sum: "{n} · найдовший {s} с", sumReal: "самі пішли: {k}", none: "позіх не прийшов — потягування теж працює", done: "готово",
      today: "сьогодні, {t}", yesterday: "учора, {t}",
    },
    es: {
      kicker: "respiración · soltar", title: "Bostezo", sub: "el cielo se despereza", scroll: "desliza hacia abajo",
      v1: "Siéntate o ponte de pie. Afloja el cuello de la ropa si algo aprieta.",
      v2: "El bostezo es la inhalación más profunda que el cuerpo hace solo: la boca se abre, la inhalación se estira, los hombros suben — y luego todo se suelta.",
      v3: "El cielo bosteza primero. Luego tú: bosteza en voz alta y el cielo se estirará contigo. Sin micrófono, deja un dedo en el agua mientras se estira la inhalación y levántalo al soltar.",
      v4: "Al principio el bostezo será «falso». Nota el momento en que la inhalación sigue sola, más honda de lo que pediste.",
      safe: "Si duele la mandíbula o las sienes, no fuerces la boca: ábrela menos y quédate solo con el estiramiento. Funciona por sí solo.",
      tap: "Toca una palabra resaltada para cambiarla.",
      micLead: "micrófono", mic_on: "escucha", mic_off: "apagado",
      last: "la última vez: {when} · {n}",
      noise: "¿Qué tan inquieta está el agua por dentro ahora?", ready: "Cuando estés listo, toca la piedra.", start: "Empezar",
      enter1: "siéntate o de pie, hombros libres", enter2: "dos respiraciones normales",
      sky: "mira — el cielo bosteza primero", your: "ahora tú: abre bien la boca y estira la inhalación",
      howMic: "bosteza en voz alta — el cielo se estirará contigo", howTouch: "deja un dedo en el agua mientras se estira la inhalación — levántalo al soltar",
      micNo: "el micrófono calla — deja un dedo en el agua",
      stretch: "hombros arriba, la espalda se arquea un poco", again: "otra vez — dos o tres veces", fake: "nota cuándo el falso se vuelve real",
      wave1: "deja pasar el bostezo entero: inhala — estírate — suelta", wave2: "hombros, cuello, cara, párpados — ¿qué se suelta?",
      wave3: "no aprietes la mandíbula — que vengan seguidos, los que quieran", boost: "¿no viene? solo estírate, brazos arriba", tears: "las lágrimas son normales",
      real: "este vino solo", inhale: "inhala", exhale: "suelta",
      exit1: "dos o tres respiraciones normales", exit2: "¿cara, hombros, la cabeza más clara?", honest: "¿la inhalación vino sola o la estiraste tú?",
      after1: "el cielo vuelve a estar en calma", sum: "{n} · el más largo {s} s", sumReal: "vinieron solos: {k}", none: "no vino el bostezo — el estiramiento también funciona", done: "listo",
      today: "hoy, {t}", yesterday: "ayer, {t}",
    },
    fr: {
      kicker: "souffle · relâcher", title: "Bâillement", sub: "le ciel s'étire", scroll: "fais défiler",
      v1: "Assieds-toi ou reste debout. Desserre le col si quelque chose serre le cou.",
      v2: "Le bâillement est l'inspiration la plus profonde que le corps fait de lui-même : la bouche s'ouvre, l'inspiration s'étire, les épaules montent — puis tout se relâche.",
      v3: "Le ciel bâille d'abord. Puis toi : bâille à voix haute et le ciel s'étire avec toi. Sans micro, garde un doigt sur l'eau pendant que l'inspiration s'étire et lève-le pour relâcher.",
      v4: "Au début, le bâillement sera « faux ». Remarque l'instant où l'inspiration part toute seule — plus profonde que demandé.",
      safe: "Douleur à la mâchoire ou aux tempes : n'ouvre pas la bouche de force, ouvre moins et garde seulement l'étirement. Il agit seul.",
      tap: "Touche un mot souligné pour le changer.",
      micLead: "micro", mic_on: "écoute", mic_off: "coupé",
      last: "la dernière fois : {when} · {n}",
      noise: "À quel point l'eau intérieure est-elle agitée maintenant ?", ready: "Quand tu es prêt, touche la pierre.", start: "Commencer",
      enter1: "assis ou debout, épaules libres", enter2: "deux respirations ordinaires",
      sky: "regarde — le ciel bâille d'abord", your: "à toi : ouvre grand la bouche et étire l'inspiration",
      howMic: "bâille à voix haute — le ciel s'étirera avec toi", howTouch: "garde un doigt sur l'eau pendant que l'inspiration s'étire — lève-le pour relâcher",
      micNo: "le micro se tait — garde un doigt sur l'eau",
      stretch: "épaules en haut, le dos se cambre un peu", again: "encore — deux ou trois fois", fake: "remarque quand le faux devient vrai",
      wave1: "laisse le bâillement aller au bout : inspire — étire — relâche", wave2: "épaules, nuque, visage, paupières — qu'est-ce qui lâche ?",
      wave3: "ne serre pas la mâchoire — laisse-les venir à la suite", boost: "ça ne vient pas ? étire-toi, bras en l'air", tears: "les larmes, c'est normal",
      real: "celui-là est venu seul", inhale: "inspire", exhale: "relâche",
      exit1: "deux ou trois respirations ordinaires", exit2: "visage, épaules, tête plus claire ?", honest: "l'inspiration est-elle venue seule — ou l'as-tu tirée ?",
      after1: "le ciel est de nouveau calme", sum: "{n} · le plus long {s} s", sumReal: "venus seuls : {k}", none: "pas de bâillement — l'étirement agit aussi", done: "terminé",
      today: "aujourd'hui, {t}", yesterday: "hier, {t}",
    },
    de: {
      kicker: "Atem · loslassen", title: "Gähnen", sub: "der Himmel räkelt sich", scroll: "nach unten scrollen",
      v1: "Setz dich oder steh. Lockere den Kragen, wenn etwas am Hals drückt.",
      v2: "Gähnen ist der tiefste Atemzug, den der Körper von selbst macht: der Mund weit, das Einatmen dehnt sich, die Schultern heben sich — dann lässt alles los.",
      v3: "Der Himmel gähnt zuerst. Dann du: gähne hörbar, und der Himmel streckt sich mit dir. Ohne Mikrofon halte einen Finger auf dem Wasser, solange sich das Einatmen dehnt, und heb ihn zum Loslassen.",
      v4: "Zuerst ist das Gähnen „unecht“. Bemerke den Moment, in dem der Atem von selbst weitergeht — tiefer, als du wolltest.",
      safe: "Schmerz in Kiefer oder Schläfen — den Mund nicht mit Kraft öffnen: weniger weit, nur das Strecken. Es wirkt von selbst.",
      tap: "Tippe ein hervorgehobenes Wort an, um es zu ändern.",
      micLead: "Mikrofon", mic_on: "hört zu", mic_off: "aus",
      last: "letztes Mal: {when} · {n}",
      noise: "Wie unruhig ist das Wasser innen gerade?", ready: "Wenn du bereit bist, berühre den Stein.", start: "Beginnen",
      enter1: "sitz oder steh, Schultern frei", enter2: "zwei gewöhnliche Atemzüge",
      sky: "schau — der Himmel gähnt zuerst", your: "jetzt du: Mund weit auf und den Atem ziehen",
      howMic: "gähne hörbar — der Himmel streckt sich mit dir", howTouch: "halte einen Finger auf dem Wasser, solange das Einatmen sich dehnt — heb ihn zum Loslassen",
      micNo: "das Mikrofon schweigt — halte einen Finger auf dem Wasser",
      stretch: "Schultern hoch, der Rücken wölbt sich leicht", again: "noch einmal — zwei-, dreimal", fake: "bemerke, wann das unechte echt wird",
      wave1: "lass das Gähnen ganz durchgehen: ein — strecken — los", wave2: "Schultern, Nacken, Gesicht, Lider — was lässt los?",
      wave3: "beiß nicht zusammen — lass sie nacheinander kommen", boost: "kommt keins? streck dich einfach, Arme hoch", tears: "Tränen sind normal",
      real: "das kam von selbst", inhale: "ein", exhale: "los",
      exit1: "zwei, drei gewöhnliche Atemzüge", exit2: "Gesicht, Schultern, ein klarerer Kopf?", honest: "kam der Atem von selbst — oder hast du ihn gezogen?",
      after1: "der Himmel ist wieder still", sum: "{n} · das längste {s} s", sumReal: "von selbst: {k}", none: "kein Gähnen kam — das Strecken wirkt auch", done: "fertig",
      today: "heute, {t}", yesterday: "gestern, {t}",
    },
    it: {
      kicker: "respiro · lasciare", title: "Sbadiglio", sub: "il cielo si stiracchia", scroll: "scorri giù",
      v1: "Siediti o stai in piedi. Allenta il colletto se qualcosa stringe il collo.",
      v2: "Lo sbadiglio è il respiro più profondo che il corpo fa da sé: la bocca si apre, l'inspirazione si allunga, le spalle salgono — poi tutto si scioglie.",
      v3: "Il cielo sbadiglia per primo. Poi tu: sbadiglia ad alta voce e il cielo si stirerà con te. Senza microfono tieni un dito sull'acqua mentre l'inspirazione si allunga e sollevalo per lasciare.",
      v4: "All'inizio lo sbadiglio sarà «finto». Nota il momento in cui il respiro va da solo, più profondo di quanto chiedevi.",
      safe: "Dolore alla mascella o alle tempie — non forzare la bocca: aprila meno e tieni solo lo stiramento. Funziona da sé.",
      tap: "Tocca una parola evidenziata per cambiarla.",
      micLead: "microfono", mic_on: "ascolta", mic_off: "spento",
      last: "l'ultima volta: {when} · {n}",
      noise: "Quanto è inquieta l'acqua dentro adesso?", ready: "Quando sei pronto, tocca la pietra.", start: "Inizia",
      enter1: "seduto o in piedi, spalle libere", enter2: "due respiri normali",
      sky: "guarda — il cielo sbadiglia per primo", your: "ora tu: apri bene la bocca e allunga l'inspirazione",
      howMic: "sbadiglia ad alta voce — il cielo si stirerà con te", howTouch: "tieni un dito sull'acqua mentre l'inspirazione si allunga — sollevalo per lasciare",
      micNo: "il microfono tace — tieni un dito sull'acqua",
      stretch: "spalle su, la schiena si inarca un po'", again: "ancora — due o tre volte", fake: "nota quando il finto diventa vero",
      wave1: "lascia passare lo sbadiglio fino in fondo: inspira — stirati — lascia", wave2: "spalle, collo, viso, palpebre — cosa si scioglie?",
      wave3: "non serrare la mascella — lasciali venire uno dopo l'altro", boost: "non arriva? stirati, braccia in alto", tears: "le lacrime sono normali",
      real: "questo è venuto da solo", inhale: "inspira", exhale: "lascia",
      exit1: "due o tre respiri normali", exit2: "viso, spalle, testa più chiara?", honest: "l'inspirazione è venuta da sola — o l'hai tirata tu?",
      after1: "il cielo è di nuovo calmo", sum: "{n} · il più lungo {s} s", sumReal: "venuti da soli: {k}", none: "lo sbadiglio non è venuto — anche lo stiramento funziona", done: "fatto",
      today: "oggi, {t}", yesterday: "ieri, {t}",
    },
    pt: {
      kicker: "respiração · soltar", title: "Bocejo", sub: "o céu se espreguiça", scroll: "role para baixo",
      v1: "Sente-se ou fique de pé. Afrouxe a gola se algo aperta o pescoço.",
      v2: "O bocejo é a inspiração mais profunda que o corpo faz sozinho: a boca abre, a inspiração se alonga, os ombros sobem — e depois tudo se solta.",
      v3: "O céu boceja primeiro. Depois você: boceje em voz alta e o céu se espreguiça com você. Sem microfone, mantenha um dedo na água enquanto a inspiração se alonga e levante-o para soltar.",
      v4: "No começo o bocejo será «falso». Note o momento em que a inspiração segue sozinha, mais funda do que você pediu.",
      safe: "Dor na mandíbula ou nas têmporas — não force a boca: abra menos e fique só com o alongamento. Ele funciona sozinho.",
      tap: "Toque numa palavra destacada para mudá-la.",
      micLead: "microfone", mic_on: "ouvindo", mic_off: "desligado",
      last: "da última vez: {when} · {n}",
      noise: "Quão inquieta está a água por dentro agora?", ready: "Quando estiver pronto, toque na pedra.", start: "Começar",
      enter1: "sentado ou de pé, ombros livres", enter2: "duas respirações comuns",
      sky: "olhe — o céu boceja primeiro", your: "agora você: abra bem a boca e puxe a inspiração",
      howMic: "boceje em voz alta — o céu se espreguiça com você", howTouch: "mantenha um dedo na água enquanto a inspiração se alonga — levante para soltar",
      micNo: "o microfone está calado — mantenha um dedo na água",
      stretch: "ombros para cima, as costas arqueiam um pouco", again: "de novo — duas ou três vezes", fake: "note quando o falso fica verdadeiro",
      wave1: "deixe o bocejo passar inteiro: inspira — alonga — solta", wave2: "ombros, pescoço, rosto, pálpebras — o que se solta?",
      wave3: "não trave a mandíbula — deixe virem um atrás do outro", boost: "não vem? só se espreguice, braços para cima", tears: "lágrimas são normais",
      real: "este veio sozinho", inhale: "inspira", exhale: "solta",
      exit1: "duas ou três respirações comuns", exit2: "rosto, ombros, cabeça mais clara?", honest: "a inspiração veio sozinha — ou você a puxou?",
      after1: "o céu está calmo de novo", sum: "{n} · o mais longo {s} s", sumReal: "vieram sozinhos: {k}", none: "o bocejo não veio — o alongamento também funciona", done: "pronto",
      today: "hoje, {t}", yesterday: "ontem, {t}",
    },
    tr: {
      kicker: "nefes · bırakma", title: "Esneme", sub: "gökyüzü geriniyor", scroll: "aşağı kaydır",
      v1: "Otur ya da ayakta dur. Boynunu sıkan bir şey varsa yakanı gevşet.",
      v2: "Esneme, bedenin kendiliğinden yaptığı en derin nefestir: ağız açılır, nefes uzar, omuzlar kalkar — sonra her şey bırakır.",
      v3: "Önce gökyüzü esner. Sonra sen: sesli esne, gökyüzü seninle gerinsin. Mikrofon yoksa nefes uzarken parmağını suda tut, bırakırken kaldır.",
      v4: "İlk esneme «sahte» olacak. Nefesin kendiliğinden, istediğinden derin aktığı anı fark et.",
      safe: "Çenede ya da şakaklarda ağrı varsa ağzını zorla açma: daha az aç, sadece gerinmeyi bırak. O da kendi başına işe yarar.",
      tap: "Değiştirmek için vurgulu kelimeye dokun.",
      micLead: "mikrofon", mic_on: "dinliyor", mic_off: "kapalı",
      last: "geçen sefer: {when} · {n}",
      noise: "İçindeki su şu an ne kadar huzursuz?", ready: "Hazır olduğunda taşa dokun.", start: "Başla",
      enter1: "otur ya da dur, omuzlar serbest", enter2: "iki sıradan nefes",
      sky: "bak — önce gökyüzü esniyor", your: "şimdi sen: ağzını geniş aç ve nefesi çek",
      howMic: "sesli esne — gökyüzü seninle gerinecek", howTouch: "nefes uzarken parmağını suda tut — bırakırken kaldır",
      micNo: "mikrofon sessiz — parmağını suda tut",
      stretch: "omuzlar yukarı, sırt hafifçe kavislenir", again: "bir daha — iki üç kez", fake: "sahtenin ne zaman gerçeğe döndüğünü fark et",
      wave1: "esnemeyi sonuna dek bırak: nefes — gerinme — bırak", wave2: "omuzlar, boyun, yüz, göz kapakları — ne gevşiyor?",
      wave3: "çeneni sıkma — art arda gelsinler", boost: "gelmiyor mu? sadece gerin, kollar yukarı", tears: "gözyaşı normaldir",
      real: "bu kendiliğinden geldi", inhale: "al", exhale: "bırak",
      exit1: "iki üç sıradan nefes", exit2: "yüz, omuzlar, daha berrak bir baş?", honest: "nefes kendiliğinden mi geldi — yoksa sen mi çektin?",
      after1: "gökyüzü yine sakin", sum: "{n} · en uzunu {s} sn", sumReal: "kendiliğinden: {k}", none: "esneme gelmedi — gerinme de işe yarar", done: "tamam",
      today: "bugün, {t}", yesterday: "dün, {t}",
    },
    th: {
      kicker: "ลมหายใจ · ปล่อย", title: "หาว", sub: "ฟ้าบิดขี้เกียจ", scroll: "เลื่อนลง",
      v1: "นั่งหรือยืนก็ได้ คลายคอเสื้อหากมีอะไรรัดคอ",
      v2: "การหาวคือลมหายใจเข้าที่ลึกที่สุดที่ร่างกายทำเอง ปากอ้ากว้าง ลมเข้ายืดยาว ไหล่ยกขึ้น แล้วทุกอย่างก็ปล่อย",
      v3: "ฟ้าจะหาวก่อน แล้วถึงคุณ หาวออกเสียง ฟ้าจะยืดไปกับคุณ ถ้าไม่ใช้ไมโครโฟน วางนิ้วบนน้ำขณะลมเข้ายืดยาว แล้วยกนิ้วเมื่อปล่อย",
      v4: "ตอนแรกการหาวจะ «ไม่จริง» สังเกตช่วงที่ลมหายใจไปเอง ลึกกว่าที่คุณตั้งใจ",
      safe: "ถ้าปวดขากรรไกรหรือขมับ อย่าฝืนอ้าปาก อ้าน้อยลงและบิดตัวอย่างเดียว ก็ได้ผลเหมือนกัน",
      tap: "แตะคำที่เน้นเพื่อเปลี่ยน",
      micLead: "ไมโครโฟน", mic_on: "กำลังฟัง", mic_off: "ปิด",
      last: "ครั้งก่อน: {when} · {n}",
      noise: "ตอนนี้น้ำข้างในกระเพื่อมแค่ไหน?", ready: "เมื่อพร้อม แตะก้อนหิน", start: "เริ่ม",
      enter1: "นั่งหรือยืน ไหล่สบาย", enter2: "หายใจปกติสองครั้ง",
      sky: "ดูสิ — ฟ้าหาวก่อน", your: "ตาคุณแล้ว: อ้าปากกว้างแล้วดึงลมเข้า",
      howMic: "หาวออกเสียง — ฟ้าจะยืดตามคุณ", howTouch: "วางนิ้วบนน้ำขณะลมเข้ายืด — ยกนิ้วเมื่อปล่อย",
      micNo: "ไมโครโฟนเงียบ — วางนิ้วบนน้ำแทน",
      stretch: "ยกไหล่ หลังแอ่นเล็กน้อย", again: "อีกครั้ง — สองสามรอบ", fake: "สังเกตเมื่อการหาวปลอมกลายเป็นจริง",
      wave1: "ให้การหาวผ่านไปจนสุด: เข้า — ยืด — ปล่อย", wave2: "ไหล่ คอ ใบหน้า เปลือกตา — อะไรคลายลง?",
      wave3: "อย่ากัดฟัน — ปล่อยให้มาต่อกันเท่าที่อยากมา", boost: "ไม่มา? แค่บิดตัว ยกแขนขึ้น", tears: "น้ำตาไหลเป็นเรื่องปกติ",
      real: "ครั้งนี้มาเอง", inhale: "เข้า", exhale: "ปล่อย",
      exit1: "หายใจปกติสองสามครั้ง", exit2: "ใบหน้า ไหล่ หัวโล่งขึ้นไหม?", honest: "ลมเข้ามาเอง — หรือคุณดึงมัน?",
      after1: "ฟ้าสงบอีกครั้ง", sum: "{n} · ยาวสุด {s} วินาที", sumReal: "มาเอง: {k}", none: "ไม่หาว — การบิดตัวก็ได้ผล", done: "เสร็จ",
      today: "วันนี้ {t}", yesterday: "เมื่อวาน {t}",
    },
    vi: {
      kicker: "hơi thở · buông", title: "Ngáp", sub: "bầu trời vươn vai", scroll: "cuộn xuống",
      v1: "Ngồi hoặc đứng. Nới cổ áo nếu có gì chặn cổ.",
      v2: "Ngáp là hơi hít sâu nhất cơ thể tự làm: miệng mở rộng, hơi hít kéo dài, vai nâng lên — rồi mọi thứ buông ra.",
      v3: "Bầu trời ngáp trước. Rồi đến bạn: ngáp thành tiếng, bầu trời sẽ vươn cùng bạn. Không có micro thì đặt ngón tay lên nước khi hơi hít kéo dài, nhấc lên khi buông.",
      v4: "Lúc đầu cái ngáp sẽ là «giả». Nhận ra khoảnh khắc hơi hít tự đi tiếp — sâu hơn bạn muốn.",
      safe: "Đau hàm hoặc thái dương — đừng cố há miệng: há ít hơn, chỉ giữ động tác vươn vai. Nó tự có tác dụng.",
      tap: "Chạm vào từ được tô sáng để đổi.",
      micLead: "micro", mic_on: "đang nghe", mic_off: "tắt",
      last: "lần trước: {when} · {n}",
      noise: "Lúc này nước bên trong xao động đến đâu?", ready: "Khi sẵn sàng, hãy chạm vào hòn đá.", start: "Bắt đầu",
      enter1: "ngồi hoặc đứng, vai thả lỏng", enter2: "hai hơi thở bình thường",
      sky: "nhìn kìa — bầu trời ngáp trước", your: "giờ đến bạn: há rộng miệng và kéo hơi hít",
      howMic: "ngáp thành tiếng — bầu trời sẽ vươn theo bạn", howTouch: "đặt ngón tay lên nước khi hơi hít kéo dài — nhấc lên khi buông",
      micNo: "micro im lặng — đặt ngón tay lên nước",
      stretch: "vai lên, lưng hơi ưỡn", again: "lần nữa — hai ba lần", fake: "nhận ra lúc cái giả thành thật",
      wave1: "để cái ngáp đi trọn: hít — vươn — buông", wave2: "vai, cổ, mặt, mí mắt — cái gì buông ra?",
      wave3: "đừng nghiến hàm — để chúng đến liên tiếp", boost: "không đến? chỉ vươn vai, giơ tay lên", tears: "chảy nước mắt là bình thường",
      real: "cái này tự đến", inhale: "hít", exhale: "buông",
      exit1: "hai ba hơi thở bình thường", exit2: "mặt, vai, đầu óc sáng hơn?", honest: "hơi hít tự đến — hay bạn kéo nó?",
      after1: "bầu trời lại yên", sum: "{n} · dài nhất {s} giây", sumReal: "tự đến: {k}", none: "không ngáp được — vươn vai cũng có tác dụng", done: "xong",
      today: "hôm nay, {t}", yesterday: "hôm qua, {t}",
    },
    id: {
      kicker: "napas · melepas", title: "Menguap", sub: "langit menggeliat", scroll: "gulir ke bawah",
      v1: "Duduk atau berdiri. Longgarkan kerah jika ada yang menekan leher.",
      v2: "Menguap adalah tarikan napas terdalam yang dibuat tubuh sendiri: mulut terbuka lebar, napas memanjang, bahu naik — lalu semuanya lepas.",
      v3: "Langit menguap lebih dulu. Lalu kamu: menguaplah bersuara dan langit menggeliat bersamamu. Tanpa mikrofon, tahan jari di air selama napas memanjang dan angkat saat melepas.",
      v4: "Awalnya menguap terasa «palsu». Perhatikan saat napas berjalan sendiri — lebih dalam dari yang kamu minta.",
      safe: "Nyeri di rahang atau pelipis — jangan paksa membuka mulut: buka lebih sedikit, cukup menggeliat. Itu bekerja sendiri.",
      tap: "Sentuh kata yang disorot untuk menggantinya.",
      micLead: "mikrofon", mic_on: "mendengar", mic_off: "mati",
      last: "terakhir kali: {when} · {n}",
      noise: "Seberapa gelisah air di dalam sekarang?", ready: "Saat siap, sentuh batunya.", start: "Mulai",
      enter1: "duduk atau berdiri, bahu bebas", enter2: "dua napas biasa",
      sky: "lihat — langit menguap lebih dulu", your: "sekarang kamu: buka mulut lebar dan tarik napas",
      howMic: "menguaplah bersuara — langit menggeliat bersamamu", howTouch: "tahan jari di air selama napas memanjang — angkat saat melepas",
      micNo: "mikrofon diam — tahan jari di air",
      stretch: "bahu naik, punggung sedikit melengkung", again: "lagi — dua atau tiga kali", fake: "perhatikan saat yang palsu menjadi nyata",
      wave1: "biarkan menguap sampai tuntas: tarik — menggeliat — lepas", wave2: "bahu, leher, wajah, kelopak mata — apa yang melepas?",
      wave3: "jangan kunci rahang — biarkan datang berturut-turut", boost: "tidak datang? menggeliat saja, tangan ke atas", tears: "air mata itu wajar",
      real: "yang ini datang sendiri", inhale: "tarik", exhale: "lepas",
      exit1: "dua atau tiga napas biasa", exit2: "wajah, bahu, kepala lebih jernih?", honest: "napas datang sendiri — atau kamu yang menariknya?",
      after1: "langit kembali tenang", sum: "{n} · terpanjang {s} dtk", sumReal: "datang sendiri: {k}", none: "tidak menguap — menggeliat juga bekerja", done: "selesai",
      today: "hari ini, {t}", yesterday: "kemarin, {t}",
    },
    zh: {
      kicker: "呼吸 · 释放", title: "打哈欠", sub: "天空伸了个懒腰", scroll: "向下滑动",
      v1: "坐着或站着都可以。如果领口压着脖子，松开它。",
      v2: "哈欠是身体自己做出的最深的吸气：嘴张大，吸气被拉长，肩膀抬起——然后一切松开。",
      v3: "天空先打哈欠。然后轮到你：出声打哈欠，天空会和你一起舒展。不用麦克风时，吸气拉长时把手指按在水面上，松开时抬起。",
      v4: "一开始哈欠会是「假的」。留意吸气自己接管的那一刻——比你想要的更深。",
      safe: "下巴或太阳穴疼——不要硬张嘴：张小一点，只做伸展。伸展本身就有效。",
      tap: "点一下高亮的词来更改。",
      micLead: "麦克风", mic_on: "在听", mic_off: "关闭",
      last: "上次：{when} · {n}",
      noise: "此刻内心的水有多不平静？", ready: "准备好了，就触碰石头。", start: "开始",
      enter1: "坐或站，肩膀放松", enter2: "两次平常的呼吸",
      sky: "看——天空先打哈欠", your: "轮到你：张大嘴，拉长吸气",
      howMic: "出声打哈欠——天空会随你舒展", howTouch: "吸气拉长时手指按在水面——松开时抬起",
      micNo: "麦克风没有声音——把手指按在水面上",
      stretch: "肩膀上提，背微微后弓", again: "再来——两三次", fake: "留意假哈欠何时变成真的",
      wave1: "让哈欠走完全程：吸气——伸展——松开", wave2: "肩、颈、脸、眼皮——什么松开了？",
      wave3: "别咬紧牙——让它们一个接一个来", boost: "不来？就伸个懒腰，手臂向上", tears: "流泪是正常的",
      real: "这个是自己来的", inhale: "吸", exhale: "松",
      exit1: "两三次平常的呼吸", exit2: "脸、肩膀、头脑更清楚了吗？", honest: "吸气是自己来的——还是你拉出来的？",
      after1: "天空又平静了", sum: "{n} · 最长 {s} 秒", sumReal: "自己来的：{k}", none: "哈欠没来——伸展也有效", done: "完成",
      today: "今天 {t}", yesterday: "昨天 {t}",
    },
    ja: {
      kicker: "呼吸 · ゆるめる", title: "あくび", sub: "空がのびをする", scroll: "下へスクロール",
      v1: "座っても立ってもいい。首が苦しければ襟をゆるめて。",
      v2: "あくびは体が自分でする一番深い吸気。口が大きく開き、吸う息がのび、肩が上がり、そしてすべてがほどける。",
      v3: "まず空があくびをする。次はあなた。声を出してあくびをすれば、空も一緒にのびる。マイクなしなら、吸う息がのびる間は水に指を置き、ゆるめるときに離して。",
      v4: "最初のあくびは「にせもの」。吸う息が自分から、思ったより深く続く瞬間に気づいて。",
      safe: "あごやこめかみが痛むなら、無理に口を開けないで。小さく開けて、のびだけにする。それだけでも効く。",
      tap: "強調された言葉に触れると変えられます。",
      micLead: "マイク", mic_on: "聴いている", mic_off: "オフ",
      last: "前回：{when} · {n}",
      noise: "いま内側の水はどれくらい波立っている？", ready: "準備ができたら、石に触れて。", start: "はじめる",
      enter1: "座るか立つ、肩は自由に", enter2: "ふつうの呼吸を二回",
      sky: "見て——空が先にあくびをする", your: "あなたの番：口を大きく開けて息を吸いこむ",
      howMic: "声を出してあくびを——空も一緒にのびる", howTouch: "吸う息がのびる間は水に指を——ゆるめるとき離す",
      micNo: "マイクが静か——水に指を置いて",
      stretch: "肩を上げ、背中を少し反らす", again: "もう一度——二、三回", fake: "にせものが本物になる瞬間に気づいて",
      wave1: "あくびを最後まで通す：吸う——のびる——ゆるめる", wave2: "肩、首、顔、まぶた——何がゆるむ？",
      wave3: "あごを噛みしめないで——続けて来るままに", boost: "来ない？ただのびをして、腕を上へ", tears: "涙が出るのは自然なこと",
      real: "いまのは自然に来た", inhale: "吸う", exhale: "ゆるめる",
      exit1: "ふつうの呼吸を二、三回", exit2: "顔、肩、頭はすっきりした？", honest: "息は自分から来た？それとも引っぱった？",
      after1: "空はまた静か", sum: "{n} · いちばん長い {s} 秒", sumReal: "自然に来た：{k}", none: "あくびは来なかった——のびも効いている", done: "完了",
      today: "今日 {t}", yesterday: "昨日 {t}",
    },
    ko: {
      kicker: "호흡 · 내려놓기", title: "하품", sub: "하늘이 기지개를 켠다", scroll: "아래로 스크롤",
      v1: "앉거나 서세요. 목을 누르는 게 있으면 옷깃을 풀어요.",
      v2: "하품은 몸이 스스로 하는 가장 깊은 들숨이에요. 입이 크게 열리고, 들숨이 길어지고, 어깨가 올라가고 — 그리고 모두 풀려요.",
      v3: "하늘이 먼저 하품해요. 그다음 당신: 소리 내어 하품하면 하늘도 함께 기지개를 켜요. 마이크 없이 하려면 들숨이 길어지는 동안 물 위에 손가락을 대고, 내려놓을 때 떼세요.",
      v4: "처음 하품은 「가짜」일 거예요. 들숨이 저절로, 바란 것보다 깊이 이어지는 순간을 알아차려요.",
      safe: "턱이나 관자놀이가 아프면 억지로 입을 벌리지 마세요. 조금만 벌리고 기지개만 켜요. 그것만으로도 효과가 있어요.",
      tap: "강조된 단어를 눌러 바꾸세요.",
      micLead: "마이크", mic_on: "듣는 중", mic_off: "꺼짐",
      last: "지난번: {when} · {n}",
      noise: "지금 안의 물은 얼마나 출렁이나요?", ready: "준비되면 돌을 만지세요.", start: "시작",
      enter1: "앉거나 서서, 어깨는 편하게", enter2: "평소 호흡 두 번",
      sky: "보세요 — 하늘이 먼저 하품해요", your: "이제 당신: 입을 크게 벌리고 숨을 들이켜요",
      howMic: "소리 내어 하품해요 — 하늘이 함께 늘어나요", howTouch: "들숨이 길어지는 동안 물에 손가락을 — 내려놓을 때 떼요",
      micNo: "마이크가 조용해요 — 물 위에 손가락을 대세요",
      stretch: "어깨는 위로, 등은 살짝 젖혀요", again: "한 번 더 — 두세 번", fake: "가짜가 진짜가 되는 순간을 알아차려요",
      wave1: "하품이 끝까지 지나가게: 들숨 — 기지개 — 내려놓기", wave2: "어깨, 목, 얼굴, 눈꺼풀 — 무엇이 풀리나요?",
      wave3: "턱을 꽉 물지 말고 — 이어서 오게 두세요", boost: "안 와요? 그냥 기지개, 팔을 위로", tears: "눈물은 자연스러워요",
      real: "이번 건 저절로 왔어요", inhale: "들숨", exhale: "내려놓기",
      exit1: "평소 호흡 두세 번", exit2: "얼굴, 어깨, 머리가 맑아졌나요?", honest: "들숨이 저절로 왔나요 — 아니면 당겼나요?",
      after1: "하늘이 다시 고요해요", sum: "{n} · 가장 긴 것 {s}초", sumReal: "저절로 온 것: {k}", none: "하품이 오지 않았어요 — 기지개도 효과가 있어요", done: "완료",
      today: "오늘 {t}", yesterday: "어제 {t}",
    },
  };

  const yawnsWord = (lang, n) => {
    const slav = (one, few, many) => { const m10 = n % 10, m100 = n % 100; return `${n} ${m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many}`; };
    if (lang === "ru") return slav("зевок", "зевка", "зевков");
    if (lang === "uk") return slav("позіх", "позіхи", "позіхів");
    const w = {
      en: ["yawn", "yawns"], es: ["bostezo", "bostezos"], fr: ["bâillement", "bâillements"], de: ["Gähnen", "Gähnen"],
      it: ["sbadiglio", "sbadigli"], pt: ["bocejo", "bocejos"], tr: ["esneme", "esneme"], th: ["ครั้งที่หาว", "ครั้งที่หาว"],
      vi: ["cái ngáp", "cái ngáp"], id: ["kuap", "kuap"], zh: ["个哈欠", "个哈欠"], ja: ["回のあくび", "回のあくび"], ko: ["번의 하품", "번의 하품"],
    }[lang] || ["yawn", "yawns"];
    const tight = ["zh", "ja", "ko", "th"].includes(lang);
    return `${n}${tight ? "" : " "}${n === 1 ? w[0] : w[1]}`;
  };
  const num = (lang, v) => { try { return v.toLocaleString(lang, { maximumFractionDigits: 1, minimumFractionDigits: 1 }); } catch (_) { return v.toFixed(1); } };

  /* ---------------- the microphone: how loud your yawn is (the room's own noise is learned and subtracted) */
  async function openMic() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (_) { return null; }
    const AC2 = window.AudioContext || window.webkitAudioContext;
    const ac = new AC2();
    try { await ac.resume(); } catch (_) {}
    const an = ac.createAnalyser();
    an.fftSize = 1024;
    ac.createMediaStreamSource(stream).connect(an);
    const buf = new Float32Array(an.fftSize);
    const M = { level: 0, floor: 0.004, heard: false, peak: 0 };
    let calib = 0;
    M.read = () => {
      an.getFloatTimeDomainData(buf);
      let rms = 0;
      for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
      rms = Math.sqrt(rms / buf.length);
      if (calib < 40) { M.floor = calib === 0 ? rms : M.floor * 0.9 + rms * 0.1; calib++; }
      else if (rms < M.floor * 1.6) M.floor = M.floor * 0.995 + rms * 0.005;
      const lv = clamp01((rms - M.floor * 1.8) / 0.05);
      M.level = M.level * 0.7 + lv * 0.3;
      if (M.level > 0.06) M.heard = true;
      return M;
    };
    M.stop = () => { try { stream.getTracks().forEach((tr) => tr.stop()); } catch (_) {} try { ac.close(); } catch (_) {} };
    return M;
  }

  /* ---------------- tears on the glass of the screen: a few liquid lenses that slide down and dry */
  function Tears(cv) {
    const g = cv.getContext("2d");
    const drops = [];
    let w = 0, h = 0;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = innerWidth; h = innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    addEventListener("resize", fit);
    return {
      // tears come where the eyes would be looking from: upper third, a little to the sides
      well(n = 2) {
        for (let i = 0; i < n; i++) {
          const side = i % 2 ? 1 : -1;
          const x = w / 2 + side * (w * (0.16 + Math.random() * 0.14)), y = h * (0.18 + Math.random() * 0.2);
          const r0 = 6.5 + Math.random() * 3;
          drops.push({ x, y, r: 0.8, r0, grow: 1, vy: 0, stick: 2.5 + Math.random() * 2.5, trail: [], wob: Math.random() * 6.28 });
        }
      },
      step(dt) {
        g.clearRect(0, 0, w, h);
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          if (d.grow) { d.r += dt * d.r0 * 0.9; if (d.r >= d.r0) { d.r = d.r0; d.grow = 0; } }
          else {
            d.stick -= dt;
            // a drop holds, then gives way and runs down, slowing as it leaves water behind
            if (d.stick < 0) d.vy = Math.min(24, d.vy + dt * 14 * (d.r / d.r0)); else d.vy *= Math.exp(-dt * 3);
            d.wob += dt * 2;
            d.x += Math.sin(d.wob) * dt * 1.2;
            d.y += d.vy * dt;
            d.r -= dt * (0.08 + d.vy * 0.006);
            if (d.vy > 4 && (!d.trail.length || Math.hypot(d.trail[d.trail.length - 1][0] - d.x, d.trail[d.trail.length - 1][1] - d.y) > 7)) d.trail.push([d.x, d.y, d.r * 0.32, 1]);
          }
          for (let k = d.trail.length - 1; k >= 0; k--) {
            const tr = d.trail[k];
            tr[3] -= dt * 0.22;
            if (tr[3] <= 0) { d.trail.splice(k, 1); continue; }
            g.fillStyle = `rgba(235,242,250,${0.12 * tr[3]})`;
            g.beginPath(); g.arc(tr[0], tr[1], Math.max(0.5, tr[2]), 0, Math.PI * 2); g.fill();
          }
          if (!d.grow && (d.r < 0.5 || d.y > h + 10)) { if (!d.trail.length) drops.splice(i, 1); continue; }
          const a = clamp01(d.r / d.r0 * 1.3);
          const r = d.r * (1 - Math.min(0.18, d.vy / 120)), ry = d.r * (1 + Math.min(0.45, d.vy / 50));
          // a liquid lens: it inverts the bright sky — dark rim below, a bright point above-left
          g.fillStyle = `rgba(18,28,40,${0.2 * a})`;
          g.beginPath(); g.ellipse(d.x, d.y + ry * 0.24, r, ry, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = `rgba(236,243,250,${0.16 * a})`;
          g.beginPath(); g.ellipse(d.x, d.y, r * 0.86, ry * 0.86, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = `rgba(255,255,255,${0.62 * a})`;
          g.beginPath(); g.arc(d.x - r * 0.3, d.y - ry * 0.36, Math.max(0.5, r * 0.22), 0, Math.PI * 2); g.fill();
        }
      },
      count: () => drops.length,
      destroy() { removeEventListener("resize", fit); g.clearRect(0, 0, w, h); },
    };
  }

  const STYLE = `
.rite-zv .zv-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-zv .zv-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-zv .zv-foot { position: relative; z-index: 4; }
.zv-tears { position: fixed; inset: 0; z-index: 3; pointer-events: none; }
.zv-say { position: fixed; left: 0; right: 0; z-index: 2; pointer-events: none; text-align: center; padding: 0 24px; }
.zv-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); }
.zv-word .s-a { font-size: clamp(30px, 9vw, 40px); letter-spacing: .05em; white-space: nowrap; }
.zv-line .s-a { font-size: clamp(17px, 4.9vw, 22px); text-wrap: balance; max-width: 560px; margin: 0 auto; }
.zv-hint { position: fixed; left: 0; right: 0; bottom: calc(112px + env(safe-area-inset-bottom)); z-index: 2; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.35), var(--shadow-text); transition: opacity 1s; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const D = TX[lang] || TX.en;
    const tx = (k, vars) => String(D[k] != null ? D[k] : (TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!document.getElementById("zv-style")) {
      const st = document.createElement("style");
      st.id = "zv-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_zv_v1", []);
    const last = history[history.length - 1];
    const hasMic = Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    const cfg = Object.assign({ mic: hasMic }, ls.get("dsm_zv_cfg", {}));
    if (!hasMic) cfg.mic = false;
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_zv_demo", 0)) || 0; // recording aid: seconds for the whole session

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, hiddenAt = 0, base = null;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    // the stretch of the sky: 0 at rest, 1 at the top of a yawn
    let S = 0, sTop = 0, guide = null, guideNext = 0, quietSince = 0, tickNext = 0;
    // you
    let mic = null, micGate = 0, fingerDown = false, pid = null, active = false, offFor = 0, seg = 0, segLv = 0;
    let mode = "none", firstLen = 0, micSaid = false;
    const yawns = []; // { len, real }
    let lineAt = {};

    scr.classList.add("rite", "rite-zv");
    scr.insertAdjacentHTML("beforeend", `
      <div class="zv-top layer">
        <div class="zv-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer zv-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".zv-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html, tag = "div") => { const el = document.createElement(tag); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const word = mk("zv-say zv-word", `<div class="s-a"></div>`);
    const line = mk("zv-say zv-line", `<div class="s-a"></div>`);
    const hint = mk("zv-hint");
    const tearCv = mk("zv-tears", "", "canvas");
    const tears = Tears(tearCv);

    function place() {
      const hy = W.horizonY();
      const wy = clamp(hy - 170, 70, window.innerHeight * 0.36);
      word.style.top = `${wy}px`;
      line.style.top = `${Math.max(wy + 62, Math.min(hy - 70, wy + 140))}px`;
    }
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

    /* ---------------- the opening: the practice rises out of the lake (as in the other breath stories) */
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    function optWord() {
      return `<button type="button" class="wv-opt" data-k="mic"><span>${esc(tx(cfg.mic ? "mic_on" : "mic_off"))}</span></button>`;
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
        ${hasMic ? v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p><p>${esc(tx("micLead"))} ${optWord()}</p>`) : ""}
        ${last ? v("", `<p class="wv-quiet">${esc(tx("last", { when: whenText(last.ts), n: yawnsWord(lang, last.yawns || 0) }))}</p>`) : ""}
        ${v("wv-noise", `<p>${esc(typo(tx("noise")))}</p><div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        cfg.mic = !cfg.mic;
        ls.set("dsm_zv_cfg", cfg);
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
      const go = ctx.stoneEl({ seed: 1911, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- timing (catalog: in 15 s · call 30 s · the wave 1 min · out 15 s), fitted to the step */
    function makePlan() {
      const total = Math.max(60, demo || ctx.stepSec || 120);
      const k = total / 120;
      return { total, enter: 15 * k, call: 30 * k, wave: 60 * k, exit: 15 * k };
    }

    /* ---------------- flow */
    async function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      document.documentElement.dataset.riteTap = "1";
      AMB.duck(0.5);
      const P = W.params;
      const pick = (k, d) => (P[k + "T"] != null ? P[k + "T"] : P[k] != null ? P[k] : d);
      base = { chop: clamp(pick("chop", 0.5), 0.2, 1.3), wind: clamp(pick("wind", 0.3), 0.1, 1), mist: clamp(pick("mist", 0.1), 0, 0.6), pitch: pick("pitch", PITCH0), focal: pick("focal", FOCAL0) };
      ctx.track("zv_start", { mic: cfg.mic ? 1 : 0, program: inProgram ? 1 : 0 });
      if (cfg.mic) { mic = await openMic(); if (!alive) { if (mic) mic.stop(); return; } }
      if (mic) mode = "mic";
      setTimeout(() => { if (alive) toEnter(); }, 900);
    }
    function setPhase(p) { phase = p; e = 0; }
    function toEnter() {
      setPhase("enter");
      place();
      say(tx("enter1"));
      later(plan.enter * 0.45, () => phase === "enter" && say(tx("enter2")));
    }
    // the sky's own yawn: a long stretch up and a slow let-go, with the soft breath sound. The mic is gated meanwhile.
    function skyYawn(big) {
      const up = big ? 4.2 : 3.4, hold = 0.9, down = big ? 5.2 : 4.4;
      guide = { t: 0, up, hold, down, amp: big ? 0.95 : 0.7 };
      micGate = up + hold + down + 0.8;
      if (ctx.soundOn() && AC && AC.playBreath) {
        AC.playBreath({ inhale: true, dur: up + hold * 0.6, level: big ? 0.4 : 0.3, warmth: 0.68, fill: 0.95 });
        later(up + hold, () => AC.playBreath({ inhale: false, dur: down, level: big ? 0.38 : 0.28, warmth: 0.74, fill: 0.9 }));
      }
    }
    function toCall() {
      setPhase("call");
      say(tx("sky"));
      skyYawn(true);
      later(10.5 * Math.min(1, plan.call / 30), () => { if (phase !== "call") return; say(tx("your")); setHint(tx(mode === "mic" ? "howMic" : "howTouch"), 9); });
      later(plan.call * 0.62, () => phase === "call" && say(tx("stretch"), 7));
      later(plan.call * 0.85, () => phase === "call" && say(tx(yawns.length >= 1 ? "fake" : "again"), 7));
      guideNext = 18;
    }
    function toWave() {
      setPhase("wave");
      lineAt = {};
      say(tx("wave1"), 8);
    }
    function waveLines() {
      const u = e / plan.wave;
      const once = (k, at, sec) => { if (!lineAt[k] && u >= at && !active && S < 0.25) { lineAt[k] = 1; say(tx(k), sec || 7); return true; } return false; };
      if (once("wave2", 0.25)) return;
      if (once("wave3", 0.5)) return;
      if (yawns.length < 2) once("boost", 0.66);
    }
    function toExit() {
      setPhase("exit");
      surface(word, "");
      setHint("");
      say(tx("exit1"));
      later(plan.exit * 0.4, () => phase === "exit" && say(tx("exit2")));
      later(plan.exit * 0.78, () => phase === "exit" && say(tx("honest")));
    }
    function toAfter() {
      setPhase("after");
      if (mic) { mic.stop(); mic = null; }
      const n = yawns.length, real = yawns.filter((y) => y.real).length;
      const longest = yawns.reduce((m, y) => Math.max(m, y.len), 0);
      say(tx("after1"));
      later(4.5, () => phase === "after" && say(n ? tx("sum", { n: yawnsWord(lang, n), s: num(lang, longest) }) : tx("none")));
      if (n && real) later(10, () => phase === "after" && say(tx("sumReal", { k: real })));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), yawns: n, real, longest: +longest.toFixed(1), mode, program: inProgram ? 1 : 0 });
      ls.set("dsm_zv_v1", history.slice(-60));
      ctx.track("zv_done", { yawns: n, real, longest: Math.round(longest * 10) / 10, mode });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 1912, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- a yawn of yours: begins when the sound (or the finger) begins, ends at the let-go */
    function yawnStart() {
      seg = 0; segLv = 0;
      surface(word, tx("inhale"));
      tickNext = 0.4;
      if (hint.dataset.t === tx("howMic") || hint.dataset.t === tx("howTouch")) setHint("");
    }
    function yawnEnd() {
      const len = seg;
      surface(word, len > 1.2 ? tx("exhale") : "");
      later(3.2, () => { if (!active && word.dataset.t === tx("exhale")) surface(word, ""); });
      if (len < 1.5 || !["call", "wave"].includes(phase)) return;
      SN.haptic("soft");
      // the let-go rings out over the lake as a long swell
      W.ripple(0, 7.5, 0.5 + 0.5 * sTop);
      later(0.7, () => W.ripple(-1.6, 9.5, 0.4 * sTop));
      later(1.3, () => W.ripple(1.8, 11, 0.35 * sTop));
      if (!firstLen) firstLen = len;
      const real = yawns.length > 0 && len >= Math.max(3.2, firstLen * 1.25);
      yawns.push({ len, real });
      ui.round.textContent = yawnsWord(lang, yawns.length);
      if (real || len >= 4.5) {
        later(0.8, () => tears.well(1 + (Math.random() < 0.6 ? 1 : 0) + (len > 6 ? 1 : 0)));
        if (real) later(2.2, () => setHint(tx("real"), 5));
        if (!lineAt.tears) { lineAt.tears = 1; later(5, () => (phase === "wave" || phase === "call") && say(tx("tears"), 6)); }
      }
    }
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".zv-top, .zv-foot, .stone, button, a, input, .whm-verses");
    const onDown = (ev) => {
      if (!alive || pid != null || skip(ev)) return;
      if (!["call", "wave"].includes(phase)) return;
      pid = ev.pointerId;
      fingerDown = true;
      if (mode !== "mic") mode = "touch";
      const wp = W.screenToWater(ev.clientX, Math.max(ev.clientY, W.horizonY() + 14));
      if (wp) W.ripple(wp[0], wp[1], 0.3);
      if (window.DSMTouch) { try { window.DSMTouch.tap("water"); } catch (_) {} }
    };
    const onUp = (ev) => {
      if (ev.pointerId !== pid) return;
      pid = null;
      fingerDown = false;
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    const onResize = () => place();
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
      place();
      tears.step(dt);

      // you: the yawn's sound, or the finger
      micGate = Math.max(0, micGate - dt);
      const lv = mic ? mic.read().level : 0;
      const listening = ["call", "wave"].includes(phase);
      let on = false;
      if (listening) {
        if (fingerDown) on = true;
        else if (mic && micGate <= 0) {
          if (active) on = lv > 0.03 || offFor < 0.7; // a yawn breaks for a moment and goes on: it's still one yawn
          else on = lv > 0.07;
        }
        if (mic && !micSaid && phase === "wave" && e > 10 && !mic.heard && yawns.length === 0) { micSaid = true; setHint(tx("micNo"), 8); }
      }
      if (on && !fingerDown && lv <= 0.03) offFor += dt; else offFor = 0;
      if (on && !active) { active = true; yawnStart(); }
      else if (!on && active) { active = false; yawnEnd(); }
      if (active) {
        seg += dt;
        segLv = Math.max(segLv, lv);
        // a trailing quiet gap is already part of the let-go: the stretch grows only while you sound or hold
        if (fingerDown || lv >= 0.03) S = Math.min(1, S + dt * (0.18 + (fingerDown ? 0.12 : lv * 0.5)));
        sTop = S;
        // the stretch in the hand: ticks get closer as it grows
        tickNext -= dt;
        if (tickNext <= 0) { SN.haptic(S > 0.6 ? "light" : "soft"); tickNext = lerp(0.9, 0.35, S); }
        quietSince = clock;
      }

      // the sky's own yawn (the contagious one, and a guide again when nothing has happened for a while)
      let G = 0;
      if (guide) {
        guide.t += dt;
        const g = guide, t = g.t;
        G = t < g.up ? ease(t / g.up) : t < g.up + g.hold ? 1 : 1 - ease((t - g.up - g.hold) / g.down);
        G *= g.amp;
        if (t > g.up + g.hold + 0.2 && !g.rang2) { g.rang2 = 1; W.ripple(0, 7.5, 0.7); later(0.8, () => W.ripple(-1.4, 10, 0.45)); }
        if (t > g.up + g.hold + g.down) guide = null;
      } else if (listening && !active && S < 0.05 && clock - quietSince > guideNext && phase !== "exit") {
        quietSince = clock;
        guideNext = 16;
        skyYawn(false);
      }

      // the let-go: the sky sinks back slowly, slower than it rose
      if (!active) S = Math.max(0, S - dt * (S > 0.4 ? 0.26 : 0.18));
      const X = Math.max(ease(S), G);
      const k = reduce ? 0.45 : 1;
      W.snap("pitch", lerp(base.pitch, PITCH1, X * k));
      W.snap("focal", lerp(base.focal, FOCAL1, X * k));
      // the light of the day warms a little at the top of the stretch
      W.snap("tint", [1, 0.95, 0.86, 0.12 * X]);

      // the place calms over the session; the real day stays
      const prog = phase === "enter" ? 0 : phase === "call" ? 0.25 * (e / plan.call) : phase === "wave" ? 0.25 + 0.6 * (e / plan.wave) : 1;
      const calm = ease(Math.min(1, prog + yawns.length * 0.06));
      W.set("chop", lerp(base.chop, 0.08, calm) * (1 - 0.5 * X));
      W.set("wind", lerp(base.wind, 0.05, calm));
      W.set("mist", lerp(base.mist, Math.min(base.mist, 0.05), calm));
      W.set("rain", 0); W.set("snow", 0);
      AMB.duck(0.5 + prog * 0.2);

      if (phase === "enter") {
        if (e >= plan.enter) toCall();
      } else if (phase === "call") {
        if (e >= plan.call && !active) toWave();
      } else if (phase === "wave") {
        waveLines();
        if ((e >= plan.wave && !active && S < 0.3) || e >= plan.wave + 10) { if (active) { active = false; yawnEnd(); } guide = null; toExit(); }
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
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.dataset.riteTap = "";
      if (mic) mic.stop();
      tears.destroy();
      [word, line, hint, tearCv].forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("pitch", base ? base.pitch : PITCH0);
      W.set("focal", base ? base.focal : FOCAL0);
      W.set("tint", [1, 1, 1, 0]);
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }
    renderSetup();
    // test hooks: step through the story and yawn without a microphone
    return {
      destroy: cleanup,
      _debug: () => ({ phase, e, S, sTop, active, seg, mode, yawns: yawns.slice(), guide: Boolean(guide), tears: tears.count(), plan }),
      _tears: (n) => tears.well(n || 2),
      _hold: (on) => { fingerDown = Boolean(on); if (on && mode !== "mic") mode = "touch"; },
    };
  });
})();
