/* Rite: shaking — «Вытряхни дождь и замри» (catalog: tryaska).
 * The phone in your hand feels you shake, and the sky answers: the harder you shake, the harder it rains.
 *   entry      — stand, knees soft; a few drops
 *   build-up   — hands → elbows, shoulders → legs: the rain gathers with you
 *   whole body — a downpour; shake long and hard and thunder rolls far away
 *   freeze     — "как будто выключили": the rain stops at once, the lake turns to glass, drops on the
 *                screen stop and dry; the app counts the seconds of your stillness and warm light rises
 * Accelerometer (web devicemotion or Telegram Accelerometer) drives everything. Without it (phone put
 * down, desktop) the rain follows the practice by itself and a finger can whip it up on the water.
 * No windows: lines rise out of the water and dissolve; the only controls are stones. Exit runs once. */
(function () {
  "use strict";
  const ID = "tryaska";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const fmt = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const LENS = [2, 4];

  /* ---------------- words (all interface languages; missing keys fall back to English) */
  const WORDS = {
    ru: {
      "rite.tryaska": "Тряска", "try.kicker": "Живой сюжет · тело", "try.vs.sub": "Вытряхни дождь — и замри.",
      "try.vs.how": "Встань, колени мягкие. Телефон свободно в ладони: как ты трясёшься, так и идёт дождь.",
      "try.vs.build": "Сначала кисти, потом локти, плечи, ноги — и всё тело. Дождь крепнет вместе с тобой.",
      "try.vs.freeze": "Потом — замри. Вода станет стеклом, а тело договорит само: гул, тепло, пульс.",
      "try.vs.down": "Боишься выронить — положи телефон рядом. Дождь пойдёт за тобой сам.",
      "try.vs.space": "Вокруг — метр свободного места. Без каблуков, лучше босиком.",
      "try.vs.stop": "Резкая боль в суставах, головокружение или тошнота — остановись. Травмы, беременность, недавние операции — сначала к врачу.",
      "try.o.len": "{n} мин", "try.o.lead": "Длительность", "try.start": "Встряхнуться",
      "try.w.stand": "Встань", "try.h.stand": "Колени мягкие, стопы на ширине таза. Один обычный вдох и выдох.",
      "try.w.hands": "Кисти", "try.h.hands": "Стряхивай воду с рук",
      "try.w.arms": "Локти, плечи", "try.h.arms": "Пусть тряска растёт вверх по рукам",
      "try.w.legs": "Ноги", "try.h.legs": "Мелко и мягко, через колени",
      "try.w.all": "Всё тело",
      "try.h.all1": "Руки, ноги, таз, голова: волна от стоп до макушки",
      "try.h.all2": "Щёки и губы болтаются. Выдох любой, хоть со звуком",
      "try.h.all3": "Где вибрация не проходит? Просто заметь",
      "try.h.all4": "Сбился или рассмеялся — продолжай",
      "try.w.freeze": "Замри", "try.h.freeze1": "Как будто выключили. Дыши как дышится",
      "try.h.freeze2": "Слушай тело: гул, покалывание, тепло, пульс", "try.h.freeze3": "Что изменилось с начала?",
      "try.still": "тишина {t}", "try.down": "телефон лежит — дождь идёт за тобой",
      "try.after": "Вода улеглась", "try.afterHint": "Если просто потрясло и стало легче — это и есть результат.",
      "try.done": "Готово",
    },
    en: {
      "rite.tryaska": "Shaking", "try.kicker": "Living story · body", "try.vs.sub": "Shake the rain out — then freeze.",
      "try.vs.how": "Stand, knees soft. Hold the phone loosely in your palm: the way you shake is the way it rains.",
      "try.vs.build": "First the hands, then elbows, shoulders, legs — then the whole body. The rain grows with you.",
      "try.vs.freeze": "Then freeze. The water turns to glass, and the body finishes on its own: hum, warmth, pulse.",
      "try.vs.down": "Afraid to drop it? Put the phone down nearby. The rain will follow you by itself.",
      "try.vs.space": "A metre of free space around you. No heels, barefoot is best.",
      "try.vs.stop": "Sharp joint pain, dizziness or nausea — stop. Injuries, pregnancy, recent surgery — ask a doctor first.",
      "try.o.len": "{n} min", "try.o.lead": "Length", "try.start": "Shake it off",
      "try.w.stand": "Stand", "try.h.stand": "Knees soft, feet hip-width apart. One ordinary breath in and out.",
      "try.w.hands": "Hands", "try.h.hands": "Shake the water off your hands",
      "try.w.arms": "Elbows, shoulders", "try.h.arms": "Let the shaking climb up your arms",
      "try.w.legs": "Legs", "try.h.legs": "Small and soft, through the knees",
      "try.w.all": "Whole body",
      "try.h.all1": "Arms, legs, hips, head: a wave from feet to crown",
      "try.h.all2": "Cheeks and lips loose. Any exhale, even with a sound",
      "try.h.all3": "Where does the vibration not pass? Just notice",
      "try.h.all4": "Lost the rhythm or laughed — keep going",
      "try.w.freeze": "Freeze", "try.h.freeze1": "As if switched off. Breathe as it breathes",
      "try.h.freeze2": "Listen to the body: hum, tingling, warmth, pulse", "try.h.freeze3": "What changed since the start?",
      "try.still": "stillness {t}", "try.down": "phone is resting — the rain follows you",
      "try.after": "The water has settled", "try.afterHint": "If it simply shook and got lighter — that is the result.",
      "try.done": "Done",
    },
    uk: {
      "rite.tryaska": "Трусіння", "try.kicker": "Живий сюжет · тіло", "try.vs.sub": "Витруси дощ — і завмри.",
      "try.vs.how": "Встань, коліна м'які. Телефон вільно в долоні: як ти трусишся, так і йде дощ.",
      "try.vs.build": "Спершу кисті, потім лікті, плечі, ноги — і все тіло. Дощ міцніє разом з тобою.",
      "try.vs.freeze": "Потім — завмри. Вода стане склом, а тіло договорить саме: гул, тепло, пульс.",
      "try.vs.down": "Боїшся впустити — поклади телефон поруч. Дощ піде за тобою сам.",
      "try.vs.space": "Довкола — метр вільного місця. Без підборів, краще босоніж.",
      "try.vs.stop": "Різкий біль у суглобах, запаморочення чи нудота — зупинись. Травми, вагітність, нещодавні операції — спершу до лікаря.",
      "try.o.len": "{n} хв", "try.o.lead": "Тривалість", "try.start": "Струсити",
      "try.w.stand": "Встань", "try.h.stand": "Коліна м'які, стопи на ширині таза. Один звичайний вдих і видих.",
      "try.w.hands": "Кисті", "try.h.hands": "Струшуй воду з рук",
      "try.w.arms": "Лікті, плечі", "try.h.arms": "Хай трусіння росте вгору по руках",
      "try.w.legs": "Ноги", "try.h.legs": "Дрібно й м'яко, через коліна",
      "try.w.all": "Усе тіло",
      "try.h.all1": "Руки, ноги, таз, голова: хвиля від стоп до маківки",
      "try.h.all2": "Щоки й губи теліпаються. Видих будь-який, хоч зі звуком",
      "try.h.all3": "Де вібрація не проходить? Просто поміть",
      "try.h.all4": "Збився чи засміявся — продовжуй",
      "try.w.freeze": "Завмри", "try.h.freeze1": "Наче вимкнули. Дихай як дихається",
      "try.h.freeze2": "Слухай тіло: гул, поколювання, тепло, пульс", "try.h.freeze3": "Що змінилося від початку?",
      "try.still": "тиша {t}", "try.down": "телефон лежить — дощ іде за тобою",
      "try.after": "Вода вляглася", "try.afterHint": "Якщо просто потрусило і стало легше — це і є результат.",
      "try.done": "Готово",
    },
    es: {
      "rite.tryaska": "Sacudida", "try.kicker": "Historia viva · cuerpo", "try.vs.sub": "Sacude la lluvia — y quédate quieto.",
      "try.vs.how": "De pie, rodillas sueltas. El teléfono suelto en la palma: como te sacudes, así llueve.",
      "try.vs.build": "Primero las manos, luego codos, hombros, piernas — y todo el cuerpo. La lluvia crece contigo.",
      "try.vs.freeze": "Después, quieto. El agua se vuelve cristal y el cuerpo termina solo: zumbido, calor, pulso.",
      "try.vs.down": "¿Miedo a que se caiga? Deja el teléfono cerca. La lluvia te seguirá sola.",
      "try.vs.space": "Un metro libre a tu alrededor. Sin tacones, mejor descalzo.",
      "try.vs.stop": "Dolor agudo en las articulaciones, mareo o náuseas — para. Lesiones, embarazo, cirugía reciente — consulta antes a un médico.",
      "try.o.len": "{n} min", "try.o.lead": "Duración", "try.start": "Sacudirse",
      "try.w.stand": "De pie", "try.h.stand": "Rodillas sueltas, pies al ancho de la cadera. Una respiración normal.",
      "try.w.hands": "Manos", "try.h.hands": "Sacude el agua de las manos",
      "try.w.arms": "Codos, hombros", "try.h.arms": "Deja que la sacudida suba por los brazos",
      "try.w.legs": "Piernas", "try.h.legs": "Pequeño y suave, desde las rodillas",
      "try.w.all": "Todo el cuerpo",
      "try.h.all1": "Brazos, piernas, pelvis, cabeza: una ola de los pies a la coronilla",
      "try.h.all2": "Mejillas y labios sueltos. Cualquier exhalación, incluso con sonido",
      "try.h.all3": "¿Dónde no pasa la vibración? Solo nótalo",
      "try.h.all4": "Si pierdes el ritmo o te ríes, sigue",
      "try.w.freeze": "Quieto", "try.h.freeze1": "Como si te apagaran. Respira como salga",
      "try.h.freeze2": "Escucha el cuerpo: zumbido, hormigueo, calor, pulso", "try.h.freeze3": "¿Qué cambió desde el principio?",
      "try.still": "quietud {t}", "try.down": "el teléfono reposa — la lluvia te sigue",
      "try.after": "El agua se ha calmado", "try.afterHint": "Si solo te sacudiste y te sientes más ligero — ese es el resultado.",
      "try.done": "Listo",
    },
    fr: {
      "rite.tryaska": "Secouement", "try.kicker": "Histoire vivante · corps", "try.vs.sub": "Secoue la pluie — puis fige-toi.",
      "try.vs.how": "Debout, genoux souples. Le téléphone posé librement dans la paume : comme tu secoues, ainsi il pleut.",
      "try.vs.build": "D'abord les mains, puis coudes, épaules, jambes — puis tout le corps. La pluie grandit avec toi.",
      "try.vs.freeze": "Puis fige-toi. L'eau devient verre, et le corps achève seul : bourdonnement, chaleur, pouls.",
      "try.vs.down": "Peur de le laisser tomber ? Pose le téléphone à côté. La pluie te suivra d'elle-même.",
      "try.vs.space": "Un mètre d'espace libre autour de toi. Sans talons, pieds nus c'est mieux.",
      "try.vs.stop": "Douleur vive aux articulations, vertige ou nausée — arrête. Blessures, grossesse, opération récente — demande d'abord à un médecin.",
      "try.o.len": "{n} min", "try.o.lead": "Durée", "try.start": "Se secouer",
      "try.w.stand": "Debout", "try.h.stand": "Genoux souples, pieds à largeur de bassin. Une respiration ordinaire.",
      "try.w.hands": "Mains", "try.h.hands": "Secoue l'eau de tes mains",
      "try.w.arms": "Coudes, épaules", "try.h.arms": "Laisse la secousse monter le long des bras",
      "try.w.legs": "Jambes", "try.h.legs": "Petit et doux, par les genoux",
      "try.w.all": "Tout le corps",
      "try.h.all1": "Bras, jambes, bassin, tête : une vague des pieds au sommet du crâne",
      "try.h.all2": "Joues et lèvres relâchées. N'importe quelle expiration, même sonore",
      "try.h.all3": "Où la vibration ne passe-t-elle pas ? Remarque-le simplement",
      "try.h.all4": "Perdu le rythme ou ri — continue",
      "try.w.freeze": "Fige-toi", "try.h.freeze1": "Comme éteint. Respire comme ça respire",
      "try.h.freeze2": "Écoute le corps : bourdonnement, picotements, chaleur, pouls", "try.h.freeze3": "Qu'est-ce qui a changé depuis le début ?",
      "try.still": "immobilité {t}", "try.down": "le téléphone est posé — la pluie te suit",
      "try.after": "L'eau s'est apaisée", "try.afterHint": "Si ça a simplement secoué et que c'est plus léger — c'est ça, le résultat.",
      "try.done": "Fini",
    },
    de: {
      "rite.tryaska": "Schütteln", "try.kicker": "Lebendige Geschichte · Körper", "try.vs.sub": "Schüttle den Regen ab — dann erstarre.",
      "try.vs.how": "Steh, Knie weich. Das Handy locker in der Handfläche: so wie du schüttelst, so regnet es.",
      "try.vs.build": "Erst die Hände, dann Ellbogen, Schultern, Beine — dann der ganze Körper. Der Regen wächst mit dir.",
      "try.vs.freeze": "Dann erstarre. Das Wasser wird zu Glas, und der Körper spricht allein zu Ende: Summen, Wärme, Puls.",
      "try.vs.down": "Angst, es fallen zu lassen? Leg das Handy neben dich. Der Regen folgt dir von selbst.",
      "try.vs.space": "Ein Meter freier Raum um dich. Keine Absätze, am besten barfuß.",
      "try.vs.stop": "Stechender Gelenkschmerz, Schwindel oder Übelkeit — hör auf. Verletzungen, Schwangerschaft, kürzliche Operation — erst ärztlich abklären.",
      "try.o.len": "{n} Min", "try.o.lead": "Dauer", "try.start": "Abschütteln",
      "try.w.stand": "Steh", "try.h.stand": "Knie weich, Füße hüftbreit. Ein gewöhnlicher Atemzug.",
      "try.w.hands": "Hände", "try.h.hands": "Schüttle das Wasser von den Händen",
      "try.w.arms": "Ellbogen, Schultern", "try.h.arms": "Lass das Schütteln die Arme hinaufwachsen",
      "try.w.legs": "Beine", "try.h.legs": "Klein und weich, über die Knie",
      "try.w.all": "Ganzer Körper",
      "try.h.all1": "Arme, Beine, Becken, Kopf: eine Welle von den Füßen bis zum Scheitel",
      "try.h.all2": "Wangen und Lippen locker. Jedes Ausatmen, auch mit Ton",
      "try.h.all3": "Wo geht die Vibration nicht durch? Bemerke es nur",
      "try.h.all4": "Aus dem Takt oder gelacht — mach weiter",
      "try.w.freeze": "Erstarre", "try.h.freeze1": "Wie ausgeschaltet. Atme, wie es atmet",
      "try.h.freeze2": "Hör in den Körper: Summen, Kribbeln, Wärme, Puls", "try.h.freeze3": "Was hat sich seit dem Anfang verändert?",
      "try.still": "Stille {t}", "try.down": "das Handy liegt — der Regen folgt dir",
      "try.after": "Das Wasser hat sich gelegt", "try.afterHint": "Wenn es einfach geschüttelt hat und leichter wurde — das ist das Ergebnis.",
      "try.done": "Fertig",
    },
    it: {
      "rite.tryaska": "Scuotimento", "try.kicker": "Storia viva · corpo", "try.vs.sub": "Scuoti via la pioggia — poi fermati.",
      "try.vs.how": "In piedi, ginocchia morbide. Il telefono libero nel palmo: come ti scuoti, così piove.",
      "try.vs.build": "Prima le mani, poi gomiti, spalle, gambe — poi tutto il corpo. La pioggia cresce con te.",
      "try.vs.freeze": "Poi fermati. L'acqua diventa vetro e il corpo finisce da solo: ronzio, calore, battito.",
      "try.vs.down": "Paura di farlo cadere? Appoggia il telefono vicino. La pioggia ti seguirà da sola.",
      "try.vs.space": "Un metro di spazio libero intorno. Niente tacchi, meglio scalzi.",
      "try.vs.stop": "Dolore acuto alle articolazioni, vertigini o nausea — fermati. Traumi, gravidanza, interventi recenti — prima chiedi al medico.",
      "try.o.len": "{n} min", "try.o.lead": "Durata", "try.start": "Scuotersi",
      "try.w.stand": "In piedi", "try.h.stand": "Ginocchia morbide, piedi alla larghezza del bacino. Un respiro normale.",
      "try.w.hands": "Mani", "try.h.hands": "Scuoti l'acqua dalle mani",
      "try.w.arms": "Gomiti, spalle", "try.h.arms": "Lascia che il tremito salga lungo le braccia",
      "try.w.legs": "Gambe", "try.h.legs": "Piccolo e morbido, dalle ginocchia",
      "try.w.all": "Tutto il corpo",
      "try.h.all1": "Braccia, gambe, bacino, testa: un'onda dai piedi alla sommità",
      "try.h.all2": "Guance e labbra sciolte. Qualsiasi espirazione, anche con un suono",
      "try.h.all3": "Dove la vibrazione non passa? Notalo e basta",
      "try.h.all4": "Perso il ritmo o riso — continua",
      "try.w.freeze": "Fermo", "try.h.freeze1": "Come spento. Respira come viene",
      "try.h.freeze2": "Ascolta il corpo: ronzio, formicolio, calore, battito", "try.h.freeze3": "Cosa è cambiato dall'inizio?",
      "try.still": "quiete {t}", "try.down": "il telefono è appoggiato — la pioggia ti segue",
      "try.after": "L'acqua si è calmata", "try.afterHint": "Se ti sei solo scosso e ti senti più leggero — è questo il risultato.",
      "try.done": "Fatto",
    },
    pt: {
      "rite.tryaska": "Sacudir", "try.kicker": "História viva · corpo", "try.vs.sub": "Sacuda a chuva — e congele.",
      "try.vs.how": "Em pé, joelhos soltos. O telefone solto na palma: do jeito que você sacode, assim chove.",
      "try.vs.build": "Primeiro as mãos, depois cotovelos, ombros, pernas — e o corpo todo. A chuva cresce com você.",
      "try.vs.freeze": "Depois, congele. A água vira vidro e o corpo termina sozinho: zumbido, calor, pulso.",
      "try.vs.down": "Medo de derrubar? Deixe o telefone por perto. A chuva vai seguir você sozinha.",
      "try.vs.space": "Um metro de espaço livre ao redor. Sem salto, descalço é melhor.",
      "try.vs.stop": "Dor aguda nas articulações, tontura ou náusea — pare. Lesões, gravidez, cirurgia recente — consulte um médico antes.",
      "try.o.len": "{n} min", "try.o.lead": "Duração", "try.start": "Sacudir",
      "try.w.stand": "Em pé", "try.h.stand": "Joelhos soltos, pés na largura do quadril. Uma respiração comum.",
      "try.w.hands": "Mãos", "try.h.hands": "Sacuda a água das mãos",
      "try.w.arms": "Cotovelos, ombros", "try.h.arms": "Deixe a sacudida subir pelos braços",
      "try.w.legs": "Pernas", "try.h.legs": "Pequeno e suave, pelos joelhos",
      "try.w.all": "Corpo todo",
      "try.h.all1": "Braços, pernas, quadril, cabeça: uma onda dos pés ao topo da cabeça",
      "try.h.all2": "Bochechas e lábios soltos. Qualquer expiração, até com som",
      "try.h.all3": "Onde a vibração não passa? Apenas perceba",
      "try.h.all4": "Perdeu o ritmo ou riu — continue",
      "try.w.freeze": "Congele", "try.h.freeze1": "Como se desligasse. Respire como vier",
      "try.h.freeze2": "Escute o corpo: zumbido, formigamento, calor, pulso", "try.h.freeze3": "O que mudou desde o início?",
      "try.still": "quietude {t}", "try.down": "o telefone está parado — a chuva segue você",
      "try.after": "A água assentou", "try.afterHint": "Se só sacudiu e ficou mais leve — esse é o resultado.",
      "try.done": "Pronto",
    },
    tr: {
      "rite.tryaska": "Silkinme", "try.kicker": "Canlı hikâye · beden", "try.vs.sub": "Yağmuru silkele — sonra donup kal.",
      "try.vs.how": "Ayağa kalk, dizler yumuşak. Telefon avucunda serbest: nasıl silkinirsen yağmur öyle yağar.",
      "try.vs.build": "Önce eller, sonra dirsekler, omuzlar, bacaklar — sonra tüm beden. Yağmur seninle büyür.",
      "try.vs.freeze": "Sonra don. Su cama döner, beden gerisini kendi söyler: uğultu, sıcaklık, nabız.",
      "try.vs.down": "Düşürmekten mi korkuyorsun? Telefonu yanına bırak. Yağmur seni kendiliğinden izler.",
      "try.vs.space": "Etrafında bir metre boş alan. Topuksuz, en iyisi çıplak ayak.",
      "try.vs.stop": "Eklemlerde keskin ağrı, baş dönmesi ya da bulantı — dur. Yaralanma, gebelik, yakın zamanda ameliyat — önce doktora danış.",
      "try.o.len": "{n} dk", "try.o.lead": "Süre", "try.start": "Silkin",
      "try.w.stand": "Kalk", "try.h.stand": "Dizler yumuşak, ayaklar kalça genişliğinde. Sıradan bir nefes al ver.",
      "try.w.hands": "Eller", "try.h.hands": "Ellerindeki suyu silkele",
      "try.w.arms": "Dirsekler, omuzlar", "try.h.arms": "Titreme kollarından yukarı yükselsin",
      "try.w.legs": "Bacaklar", "try.h.legs": "Küçük ve yumuşak, dizlerden",
      "try.w.all": "Tüm beden",
      "try.h.all1": "Kollar, bacaklar, kalça, baş: ayaklardan tepeye bir dalga",
      "try.h.all2": "Yanaklar ve dudaklar gevşek. Her nefes verme olur, sesli bile",
      "try.h.all3": "Titreşim nereden geçmiyor? Sadece fark et",
      "try.h.all4": "Ritmi kaçırdın ya da güldün — devam et",
      "try.w.freeze": "Don", "try.h.freeze1": "Sanki kapatıldı. Nasıl geliyorsa öyle nefes al",
      "try.h.freeze2": "Bedeni dinle: uğultu, karıncalanma, sıcaklık, nabız", "try.h.freeze3": "Başından beri ne değişti?",
      "try.still": "durgunluk {t}", "try.down": "telefon duruyor — yağmur seni izliyor",
      "try.after": "Su duruldu", "try.afterHint": "Sadece silkindin ve hafifledinse — sonuç bu.",
      "try.done": "Tamam",
    },
    th: {
      "rite.tryaska": "การเขย่าตัว", "try.kicker": "เรื่องเล่ามีชีวิต · ร่างกาย", "try.vs.sub": "สะบัดฝนออกไป แล้วหยุดนิ่ง",
      "try.vs.how": "ยืนขึ้น เข่านุ่ม ถือโทรศัพท์หลวม ๆ ในฝ่ามือ เขย่าแรงแค่ไหน ฝนก็ตกแค่นั้น",
      "try.vs.build": "เริ่มที่มือ แล้วศอก ไหล่ ขา จนทั้งตัว ฝนจะหนักขึ้นไปพร้อมกับคุณ",
      "try.vs.freeze": "แล้วหยุดนิ่ง น้ำจะกลายเป็นกระจก และร่างกายจะพูดต่อเอง: เสียงหึ่ง ความอุ่น ชีพจร",
      "try.vs.down": "กลัวทำหล่น? วางโทรศัพท์ไว้ใกล้ ๆ ฝนจะตามคุณไปเอง",
      "try.vs.space": "เว้นที่ว่างรอบตัวหนึ่งเมตร ไม่ใส่ส้นสูง เท้าเปล่าดีที่สุด",
      "try.vs.stop": "ปวดข้อแปลบ เวียนหัว หรือคลื่นไส้ ให้หยุด บาดเจ็บ ตั้งครรภ์ หรือเพิ่งผ่าตัด ปรึกษาแพทย์ก่อน",
      "try.o.len": "{n} นาที", "try.o.lead": "ความยาว", "try.start": "สะบัดออก",
      "try.w.stand": "ยืน", "try.h.stand": "เข่านุ่ม เท้ากว้างเท่าสะโพก หายใจเข้าออกตามปกติหนึ่งครั้ง",
      "try.w.hands": "มือ", "try.h.hands": "สะบัดน้ำออกจากมือ",
      "try.w.arms": "ศอก ไหล่", "try.h.arms": "ให้การสั่นไต่ขึ้นตามแขน",
      "try.w.legs": "ขา", "try.h.legs": "เบา ๆ ถี่ ๆ ผ่านหัวเข่า",
      "try.w.all": "ทั้งตัว",
      "try.h.all1": "แขน ขา สะโพก ศีรษะ: คลื่นจากเท้าถึงกระหม่อม",
      "try.h.all2": "แก้มและริมฝีปากหลวม ๆ หายใจออกแบบไหนก็ได้ มีเสียงก็ได้",
      "try.h.all3": "ตรงไหนที่การสั่นผ่านไม่ได้? แค่สังเกต",
      "try.h.all4": "หลุดจังหวะหรือหัวเราะ ก็ทำต่อ",
      "try.w.freeze": "หยุดนิ่ง", "try.h.freeze1": "เหมือนถูกปิดสวิตช์ หายใจตามที่มันเป็น",
      "try.h.freeze2": "ฟังร่างกาย: เสียงหึ่ง ซ่า ๆ ความอุ่น ชีพจร", "try.h.freeze3": "อะไรเปลี่ยนไปจากตอนเริ่ม?",
      "try.still": "ความนิ่ง {t}", "try.down": "โทรศัพท์วางอยู่ ฝนตามคุณไป",
      "try.after": "น้ำสงบลงแล้ว", "try.afterHint": "ถ้าแค่ได้สั่นแล้วรู้สึกเบาขึ้น นั่นแหละคือผลลัพธ์",
      "try.done": "เสร็จ",
    },
    vi: {
      "rite.tryaska": "Rung lắc", "try.kicker": "Câu chuyện sống · cơ thể", "try.vs.sub": "Rũ mưa đi — rồi đứng yên.",
      "try.vs.how": "Đứng dậy, đầu gối mềm. Cầm điện thoại lỏng trong lòng bàn tay: bạn rung thế nào, trời mưa thế ấy.",
      "try.vs.build": "Trước là bàn tay, rồi khuỷu tay, vai, chân — rồi cả cơ thể. Mưa lớn dần cùng bạn.",
      "try.vs.freeze": "Rồi đứng yên. Mặt nước hoá thành kính, và cơ thể tự nói nốt: ù ù, ấm, mạch đập.",
      "try.vs.down": "Sợ làm rơi? Đặt điện thoại gần bên. Mưa sẽ tự theo bạn.",
      "try.vs.space": "Một mét trống quanh bạn. Không đi giày cao gót, tốt nhất là chân trần.",
      "try.vs.stop": "Đau nhói ở khớp, chóng mặt hay buồn nôn — dừng lại. Chấn thương, mang thai, mới phẫu thuật — hỏi bác sĩ trước.",
      "try.o.len": "{n} phút", "try.o.lead": "Thời lượng", "try.start": "Rũ đi",
      "try.w.stand": "Đứng", "try.h.stand": "Đầu gối mềm, hai bàn chân rộng bằng hông. Một hơi thở bình thường.",
      "try.w.hands": "Bàn tay", "try.h.hands": "Vẩy nước khỏi tay",
      "try.w.arms": "Khuỷu tay, vai", "try.h.arms": "Để cơn rung lan dần lên cánh tay",
      "try.w.legs": "Chân", "try.h.legs": "Nhỏ và mềm, qua đầu gối",
      "try.w.all": "Cả cơ thể",
      "try.h.all1": "Tay, chân, hông, đầu: một làn sóng từ bàn chân lên đỉnh đầu",
      "try.h.all2": "Má và môi thả lỏng. Thở ra kiểu gì cũng được, kể cả có tiếng",
      "try.h.all3": "Chỗ nào rung không đi qua? Chỉ cần nhận ra",
      "try.h.all4": "Lạc nhịp hay bật cười — cứ tiếp tục",
      "try.w.freeze": "Đứng yên", "try.h.freeze1": "Như bị tắt đi. Thở theo cách nó thở",
      "try.h.freeze2": "Lắng nghe cơ thể: ù ù, tê râm ran, ấm, mạch đập", "try.h.freeze3": "Điều gì đã thay đổi so với lúc đầu?",
      "try.still": "tĩnh lặng {t}", "try.down": "điện thoại đang nằm yên — mưa theo bạn",
      "try.after": "Mặt nước đã lặng", "try.afterHint": "Nếu chỉ rung một chút và thấy nhẹ hơn — đó chính là kết quả.",
      "try.done": "Xong",
    },
    id: {
      "rite.tryaska": "Menggoyang tubuh", "try.kicker": "Kisah hidup · tubuh", "try.vs.sub": "Kibaskan hujan — lalu diam.",
      "try.vs.how": "Berdiri, lutut lentur. Pegang ponsel longgar di telapak: seperti kamu bergoyang, begitulah hujan turun.",
      "try.vs.build": "Mula-mula tangan, lalu siku, bahu, kaki — lalu seluruh tubuh. Hujan menguat bersamamu.",
      "try.vs.freeze": "Lalu diam. Air menjadi kaca, dan tubuh menyelesaikan sendiri: dengung, hangat, denyut.",
      "try.vs.down": "Takut menjatuhkannya? Letakkan ponsel di dekatmu. Hujan akan mengikutimu sendiri.",
      "try.vs.space": "Satu meter ruang kosong di sekitarmu. Tanpa hak tinggi, lebih baik tanpa alas kaki.",
      "try.vs.stop": "Nyeri tajam di sendi, pusing atau mual — berhenti. Cedera, kehamilan, operasi baru-baru ini — tanyakan dokter dulu.",
      "try.o.len": "{n} mnt", "try.o.lead": "Durasi", "try.start": "Kibaskan",
      "try.w.stand": "Berdiri", "try.h.stand": "Lutut lentur, kaki selebar panggul. Satu tarikan napas biasa.",
      "try.w.hands": "Tangan", "try.h.hands": "Kibaskan air dari tanganmu",
      "try.w.arms": "Siku, bahu", "try.h.arms": "Biarkan getaran naik di sepanjang lengan",
      "try.w.legs": "Kaki", "try.h.legs": "Kecil dan lembut, lewat lutut",
      "try.w.all": "Seluruh tubuh",
      "try.h.all1": "Lengan, kaki, panggul, kepala: gelombang dari kaki ke ubun-ubun",
      "try.h.all2": "Pipi dan bibir lemas. Embuskan napas apa saja, bahkan bersuara",
      "try.h.all3": "Di mana getaran tidak lewat? Cukup sadari",
      "try.h.all4": "Hilang ritme atau tertawa — lanjutkan",
      "try.w.freeze": "Diam", "try.h.freeze1": "Seperti dimatikan. Bernapaslah apa adanya",
      "try.h.freeze2": "Dengarkan tubuh: dengung, kesemutan, hangat, denyut", "try.h.freeze3": "Apa yang berubah sejak awal?",
      "try.still": "hening {t}", "try.down": "ponsel diletakkan — hujan mengikutimu",
      "try.after": "Airnya sudah tenang", "try.afterHint": "Jika hanya bergoyang lalu terasa lebih ringan — itulah hasilnya.",
      "try.done": "Selesai",
    },
    zh: {
      "rite.tryaska": "抖动", "try.kicker": "活的故事 · 身体", "try.vs.sub": "把雨抖落——然后定住。",
      "try.vs.how": "站起来，膝盖放松。手机松松地放在掌心：你怎么抖，雨就怎么下。",
      "try.vs.build": "先是手，再是手肘、肩膀、双腿——然后全身。雨随着你越下越大。",
      "try.vs.freeze": "然后定住。水面变成玻璃，身体会自己说完：嗡鸣、温热、脉搏。",
      "try.vs.down": "怕手机掉？把它放在身边。雨会自己跟着你。",
      "try.vs.space": "周围留出一米空地。不穿高跟鞋，最好赤脚。",
      "try.vs.stop": "关节剧痛、头晕或恶心——停下。有伤、怀孕、近期手术——先问医生。",
      "try.o.len": "{n} 分钟", "try.o.lead": "时长", "try.start": "抖一抖",
      "try.w.stand": "站立", "try.h.stand": "膝盖放松，双脚与髋同宽。正常地呼吸一次。",
      "try.w.hands": "双手", "try.h.hands": "像甩掉手上的水",
      "try.w.arms": "手肘、肩膀", "try.h.arms": "让抖动沿手臂往上长",
      "try.w.legs": "双腿", "try.h.legs": "小而轻，从膝盖带动",
      "try.w.all": "全身",
      "try.h.all1": "手臂、腿、骨盆、头：一道波从脚底到头顶",
      "try.h.all2": "脸颊和嘴唇松垂。怎么呼气都行，出声也可以",
      "try.h.all3": "哪里振动过不去？只是留意",
      "try.h.all4": "乱了节奏或笑出来——继续",
      "try.w.freeze": "定住", "try.h.freeze1": "像被关掉一样。呼吸顺其自然",
      "try.h.freeze2": "倾听身体：嗡鸣、刺麻、温热、脉搏", "try.h.freeze3": "和开始时比，什么变了？",
      "try.still": "静止 {t}", "try.down": "手机放着——雨跟着你",
      "try.after": "水静下来了", "try.afterHint": "只是抖了抖、觉得轻了些——这就是结果。",
      "try.done": "完成",
    },
    ja: {
      "rite.tryaska": "シェイキング", "try.kicker": "生きた物語 · からだ", "try.vs.sub": "雨をふるい落として——止まる。",
      "try.vs.how": "立って、膝はやわらかく。スマホは手のひらにゆるく。あなたが揺れるとおりに雨が降る。",
      "try.vs.build": "まず手、次にひじ、肩、脚——そして全身。雨はあなたと一緒に強くなる。",
      "try.vs.freeze": "そして止まる。水面はガラスになり、からだが残りを語る：うなり、ぬくもり、脈。",
      "try.vs.down": "落としそうなら、スマホはそばに置いて。雨はひとりでについてくる。",
      "try.vs.space": "まわりに1メートルの空き。ヒールなし、はだしがいちばん。",
      "try.vs.stop": "関節の鋭い痛み、めまい、吐き気——やめる。けが、妊娠、最近の手術——まず医師に相談。",
      "try.o.len": "{n} 分", "try.o.lead": "長さ", "try.start": "ふるい落とす",
      "try.w.stand": "立つ", "try.h.stand": "膝はやわらかく、足は腰幅。ふつうの呼吸をひとつ。",
      "try.w.hands": "手", "try.h.hands": "手の水を振り払うように",
      "try.w.arms": "ひじ、肩", "try.h.arms": "揺れを腕に沿って上へ広げる",
      "try.w.legs": "脚", "try.h.legs": "小さくやわらかく、膝から",
      "try.w.all": "全身",
      "try.h.all1": "腕、脚、骨盤、頭：足から頭頂への波",
      "try.h.all2": "頬と唇はゆるく。吐く息はどんなでも、声が出てもいい",
      "try.h.all3": "振動が通らないのはどこ？ ただ気づく",
      "try.h.all4": "リズムが崩れても、笑っても——続けて",
      "try.w.freeze": "止まる", "try.h.freeze1": "スイッチが切れたように。呼吸はそのままに",
      "try.h.freeze2": "からだを聴く：うなり、ぴりぴり、ぬくもり、脈", "try.h.freeze3": "はじめと比べて何が変わった？",
      "try.still": "静止 {t}", "try.down": "スマホは置いたまま——雨がついてくる",
      "try.after": "水が落ち着いた", "try.afterHint": "ただ揺れて、軽くなったなら——それが結果。",
      "try.done": "終わる",
    },
    ko: {
      "rite.tryaska": "흔들기", "try.kicker": "살아 있는 이야기 · 몸", "try.vs.sub": "비를 털어내고 — 멈춘다.",
      "try.vs.how": "서서 무릎은 부드럽게. 휴대폰은 손바닥에 느슨하게. 흔드는 만큼 비가 내린다.",
      "try.vs.build": "먼저 손, 그다음 팔꿈치, 어깨, 다리 — 그리고 온몸. 비가 너와 함께 굵어진다.",
      "try.vs.freeze": "그리고 멈춘다. 물은 유리가 되고, 몸이 나머지를 말한다: 웅웅거림, 따뜻함, 맥박.",
      "try.vs.down": "떨어뜨릴까 걱정되면 휴대폰을 옆에 두자. 비가 알아서 따라온다.",
      "try.vs.space": "주변에 1미터의 빈 공간. 굽 없는 신발, 맨발이 가장 좋다.",
      "try.vs.stop": "관절의 날카로운 통증, 어지러움, 메스꺼움 — 멈추기. 부상, 임신, 최근 수술 — 먼저 의사와 상의.",
      "try.o.len": "{n}분", "try.o.lead": "길이", "try.start": "털어내기",
      "try.w.stand": "서기", "try.h.stand": "무릎은 부드럽게, 발은 골반 너비. 평소처럼 한 번 숨 쉬기.",
      "try.w.hands": "손", "try.h.hands": "손에 묻은 물을 털듯이",
      "try.w.arms": "팔꿈치, 어깨", "try.h.arms": "떨림이 팔을 타고 올라가게",
      "try.w.legs": "다리", "try.h.legs": "작고 부드럽게, 무릎으로",
      "try.w.all": "온몸",
      "try.h.all1": "팔, 다리, 골반, 머리: 발끝에서 정수리까지 하나의 물결",
      "try.h.all2": "볼과 입술은 느슨하게. 어떤 날숨이든, 소리가 나도 괜찮다",
      "try.h.all3": "떨림이 지나가지 않는 곳은? 그저 알아차리기",
      "try.h.all4": "박자를 놓치거나 웃음이 나도 — 계속",
      "try.w.freeze": "멈춤", "try.h.freeze1": "스위치가 꺼진 듯이. 숨은 쉬어지는 대로",
      "try.h.freeze2": "몸을 듣기: 웅웅거림, 저릿함, 따뜻함, 맥박", "try.h.freeze3": "처음과 비교해 무엇이 달라졌나?",
      "try.still": "고요 {t}", "try.down": "휴대폰은 놓여 있고 — 비가 너를 따라온다",
      "try.after": "물이 가라앉았다", "try.afterHint": "그저 흔들고 가벼워졌다면 — 그게 결과다.",
      "try.done": "완료",
    },
  };
  const I = window.DSMi18n;
  if (I && I.extend) Object.keys(WORDS).forEach((l) => I.extend(l, WORDS[l]));

  /* ---------------- glass: real drops on the screen that slide down and jerk with the phone */
  function Glass(cv) {
    const g = cv.getContext("2d");
    const drops = [];
    let w = 0, h = 0, dpr = 1, frozen = 0;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = innerWidth; h = innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    addEventListener("resize", fit);
    return {
      add(n, big = 1) {
        for (let i = 0; i < n && drops.length < 90; i++) {
          const r = (1.6 + Math.random() * 3.6) * big;
          drops.push({ x: Math.random() * w, y: Math.random() * h * 0.92, r, vy: 0, stick: 0.4 + Math.random() * 1.6, life: 1, trail: [] });
        }
      },
      jolt(k) { for (const d of drops) { d.x += (Math.random() - 0.5) * k * 6; if (d.r > 2.4) d.vy += k * (20 + Math.random() * 40); } },
      freeze(on) { frozen = on ? 1 : 0; },
      step(dt) {
        g.clearRect(0, 0, w, h);
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          if (frozen) { d.vy *= Math.exp(-dt * 8); d.life -= dt * (0.08 + 0.12 / d.r); d.r *= 1 - dt * 0.03; }
          else {
            // big drops overcome the glass and run; small ones cling until another joins them
            d.stick -= dt;
            if (d.r > 2.6 && d.stick < 0) d.vy = Math.min(260, d.vy + dt * (90 + d.r * 30));
            else d.vy *= Math.exp(-dt * 3);
            d.life -= dt * 0.012;
          }
          const dy = d.vy * dt;
          if (dy > 0.4) { d.trail.push([d.x, d.y, d.r * 0.42]); if (d.trail.length > 26) d.trail.shift(); d.x += (Math.random() - 0.5) * 0.6; d.r -= dy * 0.0035; }
          d.y += dy;
          if (d.y > h + 10 || d.life <= 0 || d.r < 0.6) { drops.splice(i, 1); continue; }
          // merge with a neighbour it touches
          for (let j = 0; j < i; j++) { const o = drops[j]; if (Math.abs(o.x - d.x) < o.r + d.r && Math.abs(o.y - d.y) < o.r + d.r) { o.r = Math.min(7, Math.hypot(o.r, d.r)); o.vy = Math.max(o.vy, d.vy); d.life = 0; break; } }
          const a = clamp01(d.life) * 0.9;
          // trail: a thin wet line where it ran
          if (d.trail.length > 1) {
            g.strokeStyle = `rgba(210,225,240,${0.07 * a})`;
            g.lineCap = "round";
            g.beginPath();
            g.moveTo(d.trail[0][0], d.trail[0][1]);
            for (const p of d.trail) { g.lineWidth = p[2]; g.lineTo(p[0], p[1]); }
            g.stroke();
          }
          // the drop: a lens — dark rim below (it inverts the bright sky), a bright highlight above-left
          const r = d.r, ry = r * (1 + Math.min(0.35, d.vy / 400));
          g.fillStyle = `rgba(20,30,40,${0.20 * a})`;
          g.beginPath(); g.ellipse(d.x, d.y + ry * 0.2, r, ry, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = `rgba(235,242,250,${0.16 * a})`;
          g.beginPath(); g.ellipse(d.x, d.y, r * 0.86, ry * 0.86, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = `rgba(255,255,255,${0.55 * a})`;
          g.beginPath(); g.arc(d.x - r * 0.32, d.y - ry * 0.38, Math.max(0.5, r * 0.24), 0, Math.PI * 2); g.fill();
        }
      },
      count: () => drops.length,
      destroy() { removeEventListener("resize", fit); },
    };
  }

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const V = window.DSMVoice;
    const cfg = Object.assign({ min: 2 }, ls.get("dsm_try_cfg", {}));
    const history = ls.get("dsm_try_v1", []);
    let alive = true, phase = "setup", e = 0, clock = 0, starting = false, ended = false;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    let plan = [], step = -1, hintAt = 0, hintIdx = 0;
    // energy: sensor (phone in hand), touch (finger on the water), script (phone resting / no sensor)
    let eSensor = 0, eTouch = 0, eWorld = 0, sensorLast = -9, lin = 0, grav = null, peakCool = 0;
    let quietFor = 0, scriptW = 0, rainV = 0, chopV = 0.3, still = 0, moving = 0, thunders = 0, thunderCool = 0, highFor = 0, shook = 0, rippleCool = 0;
    let downHint = false;

    scr.classList.add("rite", "rite-whm", "rite-try");
    if (!document.getElementById("try-style")) {
      document.head.insertAdjacentHTML("beforeend", `<style id="try-style">
        .rite-try .rite-center { top: 20%; }
        .rite-try .rite-word { font-family: var(--serif); font-size: clamp(34px, 10vw, 52px); line-height: 1.1; margin-top: 0; letter-spacing: .01em; }
        .rite-try .rite-hint { font-size: clamp(16px, 4.4vw, 19px); max-width: 19em; margin-top: 14px; }
        .rite-try .try-still { margin-top: 22px; font-size: 13px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); min-height: 1.2em; font-variant-numeric: tabular-nums; transition: opacity .8s; }
        .try-glass { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 2; }
      </style>`);
    }
    const glassCv = document.createElement("canvas");
    glassCv.className = "try-glass";
    document.body.appendChild(glassCv);
    const glass = Glass(glassCv);

    scr.insertAdjacentHTML("beforeend", `
      <div class="whm-top layer">
        <div class="whm-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="rite-center" style="opacity:0">
        <div class="rite-word"></div>
        <div class="rite-hint"></div>
        <div class="try-still"></div>
        <div class="rite-rings"></div>
      </div>
      <div class="run-foot layer whm-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { word: $(".rite-word"), hint: $(".rite-hint"), still: $(".try-still"), rings: $(".rite-rings"), top: $(".whm-round"), ctl: $(".ctl"), center: $(".rite-center"), verses: $(".whm-verses") };
    $(".rite-x").addEventListener("click", () => leave(false));

    /* ---------------- words rise out of the water and evaporate */
    function surface(el, text) {
      if (el.textContent === text) return;
      if (!el.textContent || !el.animate) { el.textContent = text; if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 700, easing: "cubic-bezier(.2,.7,.2,1)" }); return; }
      const out = el.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-12px) scale(1.03)", filter: "blur(5px)" }], { duration: 320, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => {
        if (!alive) return;
        el.textContent = text;
        out.cancel();
        if (text) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 650, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
    }
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    const goodVoice = () => Boolean(V && V.good && V.good(ctx.lang));
    const bowl = (f, d, g) => { if (ctx.soundOn() && AC && AC.playCue) AC.playCue(f, d, g); };
    const say = (txt) => { if (goodVoice()) V.say(txt, ctx.lang, { force: true, rate: 0.9, pitch: 0.95, volume: 0.85 }); };

    /* ---------------- the opening: lines out of the water, the length, the 0–10, one stone */
    const optWord = () => `<button type="button" class="wv-opt" data-k="min"><span>${esc(t("try.o.len", { n: cfg.min }))}</span></button>`;
    if (!document.getElementById("whm-wave-svg")) {
      document.body.insertAdjacentHTML("beforeend", `<svg id="whm-wave-svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="whm-wave" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence id="whm-wave-t" type="fractalNoise" baseFrequency="0.008 0.06" numOctaves="1" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    }
    let verseEls = [], rose = new WeakSet(), autoRise = null, userTouched = false;
    function renderVerses() {
      const v = (cls, html) => `<div class="wv ${cls}">${html}</div>`;
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || t("try.kicker")))}</div><h1>${esc(typo(t("rite." + ID)))}</h1><p class="wv-sub">${esc(typo(t("try.vs.sub")))}</p><p class="wv-scrollhint">${esc(typo(t("whm.vs.scroll")))}<i>↓</i></p>`)}
        ${v("", `<p>${esc(typo(t("try.vs.how")))}</p>`)}
        ${v("", `<p>${esc(typo(t("try.vs.build")))}</p>`)}
        ${v("", `<p>${esc(typo(t("try.vs.freeze")))}</p>`)}
        ${v("", `<p class="wv-quiet">${esc(typo(t("try.vs.down")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(t("try.vs.space")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(t("try.vs.stop")))}</p>`)}
        ${ctx.stepSec ? "" : v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(t("whm.o.tapHint")))}</p><p>${esc(t("try.o.lead"))} ${optWord()}</p>`)}
        ${v("wv-noise", `<p>${esc(typo(t("whm.vs.noise")))}</p><div class="wv-scale"></div>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        cfg.min = LENS[(LENS.indexOf(cfg.min) + 1) % LENS.length];
        ls.set("dsm_try_cfg", cfg);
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
        if (r.bottom < 0 || r.top > innerHeight) return;
        el.animate([{ opacity: el.style.opacity || 1, transform: el.style.transform || "none", filter: el.style.filter || "none" },
          { opacity: 0, transform: "translate3d(0,-40px,0)", filter: "blur(8px)", letterSpacing: ".16em" }],
          { duration: 1100, delay: i * 40, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
      });
      setTimeout(() => { ui.verses.remove(); verseEls = []; }, 1400);
    }

    /* ---------------- the phone feels you shake: linear acceleration without gravity */
    let motionAsked = false;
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
      // gravity is what stays; everything else is you
      grav[0] += (x - grav[0]) * 0.08; grav[1] += (y - grav[1]) * 0.08; grav[2] += (z - grav[2]) * 0.08;
      const m = Math.hypot(x - grav[0], y - grav[1], z - grav[2]);
      lin = lin * 0.7 + m * 0.3;
      sensorLast = clock;
      const target = clamp((lin - 0.35) / 7, 0, 1.4);
      eSensor += (target - eSensor) * (target > eSensor ? 0.22 : 0.035);
      // a jerk = a fling: drops on the glass jump, a ring opens on the water
      if (m > 6 && peakCool <= 0 && (phase === "warm" || phase === "whole" || phase === "enter")) {
        peakCool = 0.14;
        shook++;
        glass.jolt(clamp(m / 14, 0.3, 1.4));
        if (rippleCool <= 0) { rippleCool = 0.18; W.ripple((Math.random() - 0.5) * 5, 3.5 + Math.random() * 6, 0.5 + clamp(m / 20, 0, 1)); }
      }
    }
    const onMotion = (ev) => { const a = ev.accelerationIncludingGravity || ev.acceleration; if (a && a.x != null) feed(a.x, a.y, a.z); };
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
    const sensorLive = () => clock - sensorLast < 1;

    /* ---------------- a finger on the water whips the rain up too (desktop, phone lying down) */
    let tp = null;
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".whm-top, .whm-foot, .stone, button, a, input, .whm-verses");
    const onDown = (ev) => { if (!alive || phase === "setup" || skip(ev)) return; tp = { x: ev.clientX, y: ev.clientY, id: ev.pointerId }; if (phase === "freeze") stir(ev.clientX, ev.clientY, 0.5); };
    const onMove = (ev) => {
      if (!tp || ev.pointerId !== tp.id) return;
      const d = Math.hypot(ev.clientX - tp.x, ev.clientY - tp.y);
      tp.x = ev.clientX; tp.y = ev.clientY;
      eTouch = Math.min(1.1, eTouch + d / 900);
      if (d > 14 && rippleCool <= 0 && phase !== "freeze") { rippleCool = 0.12; const wp = W.screenToWater(ev.clientX, Math.max(ev.clientY, W.horizonY() + 14)); if (wp) W.ripple(wp[0], wp[1], 0.4 + eTouch * 0.6); if (d > 40) glass.jolt(0.4); }
    };
    const onUp = (ev) => { if (tp && ev.pointerId === tp.id) tp = null; };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    // in the stillness any movement is one ring on the glass of the lake — never a reproach
    function stir(x, y, amp) {
      const wp = x != null ? W.screenToWater(x, Math.max(y, W.horizonY() + 14)) : null;
      W.ripple(wp ? wp[0] : 0, wp ? wp[1] : 7, amp);
    }

    /* ---------------- the story's plan: phases fitted into the time there is */
    function makePlan() {
      const total = ctx.stepSec ? clamp(ctx.stepSec, 60, 900) : cfg.min === 4 ? 240 : 135;
      const enter = total >= 120 ? 15 : 10;
      const k = (total - enter) / 120;
      const P = [
        { ph: "enter", w: "try.w.stand", h: ["try.h.stand"], sec: enter },
        { ph: "warm", w: "try.w.hands", h: ["try.h.hands"], sec: 10 * k },
        { ph: "warm", w: "try.w.arms", h: ["try.h.arms"], sec: 10 * k },
        { ph: "warm", w: "try.w.legs", h: ["try.h.legs"], sec: 10 * k },
        { ph: "whole", w: "try.w.all", h: ["try.h.all1", "try.h.all2", "try.h.all3", "try.h.all4"], sec: 60 * k },
        { ph: "freeze", w: "try.w.freeze", h: ["try.h.freeze1", "try.h.freeze2", "try.h.freeze3"], sec: 30 * k },
      ];
      let at = 0;
      P.forEach((p) => { p.start = at; at += p.sec; });
      return { steps: P, total };
    }
    let P = null, run = 0;
    function enterStep(i) {
      step = i;
      const s = P.steps[i];
      const was = phase;
      phase = s.ph;
      hintIdx = 0; hintAt = 0;
      surface(ui.word, t(s.w));
      surface(ui.hint, t(s.h[0]));
      if (phase === "freeze" && was !== "freeze") return toFreeze();
      if (phase === "whole" && was !== "whole") { bowl(330, 0.5, 0.03); SN.haptic("medium"); say(t(s.w)); return; }
      if (phase === "warm") { bowl(392 + i * 20, 0.35, 0.024); SN.haptic("light"); say(t(s.w)); }
    }

    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      askMotion();
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      AMB.duck(0);
      P = makePlan();
      run = 0;
      ctx.track("try_start", { min: P.total });
      setTimeout(() => {
        if (!alive) return;
        ui.center.style.opacity = "1";
        bowl(392, 0.5, 0.03);
        glass.add(3, 0.8);
        enterStep(0);
      }, 900);
    }

    function toFreeze() {
      // "как будто выключили": the rain stops now, not in a second
      SN.haptic("heavy");
      setTimeout(() => alive && SN.haptic("medium"), 140);
      bowl(262, 1.1, 0.04);
      say(t("try.w.freeze"));
      rainV = 0;
      W.snap("rain", 0);
      W.set("wind", 0); W.set("mist", 0.06);
      W.params.storm = 0;
      AMB.setWeather({ rain: 0, wind: 0.04 });
      AMB.duck(0.35);
      glass.freeze(true);
      still = 0; moving = 0;
    }

    function toAfter() {
      phase = "after";
      AMB.duck(0.25);
      surface(ui.word, t("try.after"));
      surface(ui.hint, t("try.afterHint"));
      ui.still.style.opacity = "1";
      ui.still.textContent = t("try.still", { t: fmt(still) });
      bowl(330, 1, 0.034);
      history.push({ ts: Date.now(), sec: Math.round(P.total), still: Math.round(still), shakes: shook, sensor: sensorLast > 0 });
      ls.set("dsm_try_v1", history.slice(-40));
      ctx.track("try_done", { still: Math.round(still), sensor: sensorLast > 0 ? 1 : 0 });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 623, w: 150, h: 88, mineral: "jade", label: ctx.doneLabel || t("try.done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- per-frame nature */
    let ambT = 0;
    const frame = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      clock += dt;
      glass.step(dt);
      if (phase === "setup") { styleVerses(dt); W.set("chop", 0.15); return; }
      if (!P || phase === "after") {
        if (phase === "after") { e += dt; W.set("chop", 0.04); }
        return;
      }
      ctx.addTime(dt);
      run += dt;
      e += dt;
      peakCool -= dt; rippleCool -= dt; thunderCool -= dt;
      eTouch *= Math.exp(-dt * 1.6);
      if (!sensorLive()) eSensor *= Math.exp(-dt * 2);
      // which step are we in
      let i = step;
      while (i + 1 < P.steps.length && run >= P.steps[i + 1].start) i++;
      if (i !== step) enterStep(i);
      if (run >= P.total) { toAfter(); return; }
      const s = P.steps[step];
      const u = clamp01((run - s.start) / s.sec);
      // rotate the hints inside a long step
      if (s.h.length > 1) {
        const k = Math.min(s.h.length - 1, Math.floor(u * s.h.length));
        if (k !== hintIdx) { hintIdx = k; surface(ui.hint, t(s.h[k])); }
      }
      ui.top.textContent = fmt(P.total - run);

      if (phase === "freeze") {
        // stillness: the glass of the lake, warm light rising as the seconds gather
        const moved = sensorLive() ? lin > 0.6 : tp != null;
        if (moved) { moving += dt; if (moving > 0.25 && rippleCool <= 0) { rippleCool = 1.2; stir(null, null, 0.35); } }
        else { moving = 0; still += dt; }
        ui.still.textContent = t("try.still", { t: fmt(still) });
        const warm = clamp01(still / 25);
        chopV += (0.01 - chopV) * (1 - Math.exp(-dt * 2.2));
        W.snap("chop", chopV);
        W.set("tint", [1.1, 1.0, 0.86, 0.04 + warm * 0.16]);
        if (Math.floor(still) % 10 === 9 && Math.floor(still - dt) % 10 === 8) SN.haptic("soft");
        return;
      }

      // the shaking: who drives the rain?
      const live = sensorLive();
      if (phase !== "enter" && (!live || eSensor < 0.04) && eTouch < 0.05) quietFor += dt; else quietFor = Math.max(0, quietFor - dt * 2);
      const scripted = !live || quietFor > 4;
      scriptW += ((scripted ? 1 : 0) - scriptW) * (1 - Math.exp(-dt * 0.8));
      if (scripted && !downHint && phase !== "enter" && live) { downHint = true; ui.still.style.opacity = "1"; surface(ui.still, t("try.down")); }
      if (!scripted && downHint) { downHint = false; surface(ui.still, ""); }
      // the script: a rain that grows through the build-up and breathes through the whole body
      const total0 = P.steps[1].start, wholeS = P.steps[4].start;
      let script = 0;
      if (phase === "enter") script = 0.05;
      else if (phase === "warm") script = 0.15 + 0.5 * clamp01((run - total0) / (wholeS - total0));
      else script = 0.85 + 0.12 * Math.sin((run - wholeS) * 0.9) + 0.08 * Math.sin((run - wholeS) * 2.3);
      const target = Math.max(eSensor, eTouch, script * scriptW * 0.9);
      eWorld += (target - eWorld) * (1 - Math.exp(-dt * (target > eWorld ? 4 : 1.2)));
      const E = clamp01(eWorld);
      rainV = phase === "enter" ? E * 0.4 : E;
      W.snap("rain", rainV * 0.95);
      chopV = 0.25 + E * 1.7;
      W.set("chop", chopV);
      W.set("wind", 0.25 + E * 0.65);
      W.set("mist", 0.1 + E * 0.2);
      W.set("tint", [0.9, 0.95, 1.06, 0.06 + E * 0.22]);
      // drops hit the glass of the screen in proportion to the rain
      if (Math.random() < E * dt * 14) glass.add(1 + Math.floor(E * 2), 0.7 + E * 0.6);
      // scripted rain still needs its rings on the water
      if (scriptW > 0.5 && rippleCool <= 0 && Math.random() < E * dt * 3) { rippleCool = 0.25; W.ripple((Math.random() - 0.5) * 5, 3.5 + Math.random() * 6, 0.4 + E * 0.6); }
      // a long, strong whole-body shake: thunder rolls far away (twice at most)
      if (phase === "whole" && E > 0.78) highFor += dt; else highFor = Math.max(0, highFor - dt);
      if (phase === "whole" && highFor > 5 && thunders < 2 && thunderCool <= 0 && run - wholeS > 6) {
        thunders++; thunderCool = 20; highFor = 0;
        W.params.flash = 0.9; W.params.flashX = (Math.random() - 0.5) * 1.4;
        setTimeout(() => { if (alive) W.params.flash = Math.max(W.params.flash, 0.5); }, 110);
        const delay = 1.6 + Math.random() * 2.4;
        if (AMB.thunder) setTimeout(() => alive && AMB.thunder(0.35), delay * 1000);
      }
      ambT -= dt;
      if (ambT <= 0) { ambT = 0.25; AMB.setWeather({ rain: E * 0.9, wind: 0.2 + E * 0.5 }); }
    };
    W.onFrame(frame);

    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      window.removeEventListener("devicemotion", onMotion);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      try { if (tgAcc) { tg.offEvent("accelerometerChanged", tgAcc); tg.Accelerometer.stop(); } } catch (_) {}
      glass.destroy();
      glassCv.remove();
      if (V) V.cancel();
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.params.flash = 0;
      W.set("tint", [1, 1, 1, 0]);
      W.set("orbCol", [1, 0.86, 0.66, 0]);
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
    const go = ctx.stoneEl({ seed: 621, w: 190, h: 92, mineral: "jade", label: t("try.start"), cls: "main", fs: 16 });
    ui.ctl.appendChild(go);
    // iOS asks for motion access only inside the touch itself, so ask on the very first contact
    go.addEventListener("pointerup", askMotion, { once: true });
    go.addEventListener("touchend", askMotion, { once: true });
    ctx.liveStone(go, begin, { delay: 1.6 });
    return { destroy: cleanup };
  });
})();
