/* Rite: grounding through the feet — «Стопы на мелководье» (catalog: zazemlenie-stopy).
 * You stand barefoot in shallow water and look down: your two footprints lie on the lake bed in front of you.
 *   soles     — the points where the foot meets the floor light up one by one under the water (heel, outer edge,
 *               ball, toes); a touch = «I feel it here», the point flares and the water answers; then: which foot
 *               is heavier (touch its side), the floor's temperature, where the pressure is dense (touch those points)
 *   weight    — the phone held at the chest feels the body sway (gravity shifts a few degrees): the warm light of your
 *               weight really travels over the footprints — forward to the balls, back to the heels, to the edges;
 *               the loaded points glow and press rings into the water; the axes are learned from your own first
 *               lean, so it works however the phone is held. No sensor — the light sways by itself, a finger can lead it
 *   vertical  — a thread of light rises from between the feet: feet → knees → pelvis → chest → crown; one slow breath;
 *               the lake becomes a mirror
 * All the while thin roots of warm light grow from the footprints into the lake bed, faster when you stand still.
 * The opening and the end ask one thing by touch: «where are you now — in the head (the sky) or in the body (the water)».
 * Eyes closed: sound and vibration lead, a touch anywhere works. No windows; the exit runs exactly once. */
(function () {
  "use strict";
  const ID = "zazemlenie-stopy";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };

  /* ---------------- the foot: points of contact in foot space (u: 0 heel … 1 toes; s: −1 inner … +1 outer) */
  const PTS = [
    { k: "heel", u: 0.11, s: 0.02, r: 0.3, el: 1.15 },
    { k: "edge", u: 0.42, s: 0.62, r: 0.17, el: 1.9 },
    { k: "edge", u: 0.58, s: 0.66, r: 0.15, el: 1.6 },
    { k: "ball", u: 0.73, s: -0.42, r: 0.25, el: 1 },
    { k: "ball", u: 0.72, s: 0.34, r: 0.21, el: 1 },
    { k: "toes", u: 0.93, s: -0.5, r: 0.14, el: 1.15 },
    { k: "toes", u: 0.915, s: -0.12, r: 0.095, el: 1 },
    { k: "toes", u: 0.89, s: 0.16, r: 0.085, el: 1 },
    { k: "toes", u: 0.855, s: 0.42, r: 0.08, el: 1 },
    { k: "toes", u: 0.81, s: 0.64, r: 0.075, el: 1 },
  ];
  const SOLE = ["heel", "edge", "ball", "toes"];
  const BODY = ["feet", "knees", "pelvis", "chest", "crown"];

  /* ---------------- words (ru/en first-class; every interface language; missing keys fall back to English) */
  const WORDS = {
    ru: {
      "rite.zazemlenie-stopy": "Заземление через стопы", "feet.kicker": "Живой сюжет · тело",
      "feet.vs.sub": "Стой на мелководье. Почувствуй, где ты касаешься земли.",
      "feet.vs.how": "Встань босиком или в тонкой обуви, ноги на ширине таза, колени мягкие. Можно сидя — стопы всей поверхностью на полу.",
      "feet.vs.soles": "Под водой — твои следы. Точки опоры загораются по очереди: пятка, край, подушечка, пальцы. Почувствовал — коснись воды.",
      "feet.vs.sway": "Потом прижми телефон к груди и медленно качнись: свет твоего веса пойдёт по следам туда, куда ты наклоняешься.",
      "feet.vs.eyes": "Глаза можно закрыть: ведут звук и вибрация, касание работает в любом месте экрана.",
      "feet.vs.stop": "Закружилась голова — остановись в центре, открой глаза, посмотри на пол. Проблемы с равновесием — делай сидя, без качаний.",
      "feet.start": "Встать в воду",
      "feet.q.where": "Где ты сейчас?", "feet.q.head": "в голове", "feet.q.body": "в теле", "feet.q.tap": "коснись неба или воды",
      "feet.w.enter": "Стопы на полу", "feet.h.enter1": "Ноги на ширине таза, колени мягкие", "feet.h.enter2": "Два обычных выдоха",
      "feet.g.heel": "Пятка", "feet.h.heel": "где пятка касается пола",
      "feet.g.edge": "Внешний край", "feet.h.edge": "край стопы — от пятки к мизинцу",
      "feet.g.ball": "Подушечка", "feet.h.ball": "широкая часть под пальцами",
      "feet.g.toes": "Пальцы", "feet.h.toes": "каждый палец отдельно",
      "feet.p.feel": "почувствовал — коснись воды", "feet.p.felt": "есть",
      "feet.g.heavy": "Какая стопа тяжелее?", "feet.h.heavy": "коснись её стороны", "feet.p.left": "левая", "feet.p.right": "правая", "feet.p.even": "поровну",
      "feet.g.temp": "Пол под стопой", "feet.h.temp": "холодный, тёплый или никакой — просто отметь",
      "feet.g.press": "Где давление плотное?", "feet.h.press": "коснись этих точек; где едва — оставь",
      "feet.g.chest": "Телефон к груди", "feet.h.chest": "постой ровно — я почувствую твой центр", "feet.h.nochest": "вес поведу сам; можно вести пальцем",
      "feet.g.fwd": "Качнись вперёд", "feet.h.fwd": "вес уходит на подушечки",
      "feet.g.back": "Назад", "feet.h.back": "вес на пятках",
      "feet.g.left": "Влево", "feet.h.left": "вес на внешний край левой",
      "feet.g.right": "Вправо", "feet.h.right": "вес на внешний край правой",
      "feet.g.center": "В центр", "feet.h.center": "поровну на обеих стопах", "feet.p.found": "центр",
      "feet.p.sensor": "свет идёт за твоим телом", "feet.p.gentle": "медленно, без рывков",
      "feet.b.feet": "Стопы", "feet.b.knees": "Колени", "feet.b.pelvis": "Таз", "feet.b.chest": "Грудь", "feet.b.crown": "Макушка",
      "feet.h.vert": "вертикаль — снизу вверх",
      "feet.g.cog": "Где центр тяжести?", "feet.h.cog": "спереди, сзади, по центру — как есть",
      "feet.w.in": "Обычный вдох…", "feet.w.out": "…медленный выдох", "feet.h.open": "открой глаза",
      "feet.w.after": "Стопы. Опора. Здесь.", "feet.h.after": "Стопы ощущаются чуть детальнее? Небольшой тихий сдвиг — это и есть результат.",
      "feet.s.was": "в начале — {a}", "feet.s.now": "сейчас — {b}", "feet.s.heavy": "тяжелее была {f}",
      "feet.done": "Готово",
    },
    en: {
      "rite.zazemlenie-stopy": "Grounding through the feet", "feet.kicker": "Living story · body",
      "feet.vs.sub": "Stand in the shallows. Feel where you touch the ground.",
      "feet.vs.how": "Stand barefoot or in thin shoes, feet hip-width apart, knees soft. Or sit — whole soles on the floor.",
      "feet.vs.soles": "Under the water are your footprints. The points of support light up in turn: heel, edge, ball, toes. Felt it — touch the water.",
      "feet.vs.sway": "Then hold the phone to your chest and sway slowly: the light of your weight follows you over the footprints.",
      "feet.vs.eyes": "You can close your eyes: sound and vibration lead, a touch works anywhere on the screen.",
      "feet.vs.stop": "Dizzy — stop in the centre, open your eyes, look at the floor. Balance problems — do it seated, without swaying.",
      "feet.start": "Step into the water",
      "feet.q.where": "Where are you now?", "feet.q.head": "in the head", "feet.q.body": "in the body", "feet.q.tap": "touch the sky or the water",
      "feet.w.enter": "Feet on the floor", "feet.h.enter1": "Feet hip-width apart, knees soft", "feet.h.enter2": "Two ordinary out-breaths",
      "feet.g.heel": "Heel", "feet.h.heel": "where the heel meets the floor",
      "feet.g.edge": "Outer edge", "feet.h.edge": "the edge of the foot — heel to little toe",
      "feet.g.ball": "Ball", "feet.h.ball": "the wide part under the toes",
      "feet.g.toes": "Toes", "feet.h.toes": "each toe on its own",
      "feet.p.feel": "felt it — touch the water", "feet.p.felt": "here",
      "feet.g.heavy": "Which foot is heavier?", "feet.h.heavy": "touch its side", "feet.p.left": "left", "feet.p.right": "right", "feet.p.even": "even",
      "feet.g.temp": "The floor under you", "feet.h.temp": "cold, warm or neutral — just notice",
      "feet.g.press": "Where is the pressure dense?", "feet.h.press": "touch those points; leave the faint ones",
      "feet.g.chest": "Phone to your chest", "feet.h.chest": "stand still — I'll find your centre", "feet.h.nochest": "I'll lead the weight; a finger can lead it too",
      "feet.g.fwd": "Sway forward", "feet.h.fwd": "the weight goes to the balls",
      "feet.g.back": "Back", "feet.h.back": "weight on the heels",
      "feet.g.left": "Left", "feet.h.left": "weight on the left outer edge",
      "feet.g.right": "Right", "feet.h.right": "weight on the right outer edge",
      "feet.g.center": "To the centre", "feet.h.center": "even on both feet", "feet.p.found": "centre",
      "feet.p.sensor": "the light follows your body", "feet.p.gentle": "slowly, no jerks",
      "feet.b.feet": "Feet", "feet.b.knees": "Knees", "feet.b.pelvis": "Pelvis", "feet.b.chest": "Chest", "feet.b.crown": "Crown",
      "feet.h.vert": "the vertical — from the ground up",
      "feet.g.cog": "Where is your centre of gravity?", "feet.h.cog": "front, back, middle — as it is",
      "feet.w.in": "An ordinary breath in…", "feet.w.out": "…a slow breath out", "feet.h.open": "open your eyes",
      "feet.w.after": "Feet. Ground. Here.", "feet.h.after": "Do the feet feel a little more detailed? A small quiet shift is the result.",
      "feet.s.was": "at the start — {a}", "feet.s.now": "now — {b}", "feet.s.heavy": "heavier: {f}",
      "feet.done": "Done",
    },
    uk: {
      "rite.zazemlenie-stopy": "Заземлення через стопи", "feet.kicker": "Живий сюжет · тіло",
      "feet.vs.sub": "Стій на мілководді. Відчуй, де ти торкаєшся землі.",
      "feet.vs.how": "Стань босоніж або в тонкому взутті, ноги на ширині таза, коліна м'які. Можна сидячи — стопи всією поверхнею на підлозі.",
      "feet.vs.soles": "Під водою — твої сліди. Точки опори спалахують по черзі: п'ята, край, подушечка, пальці. Відчув — торкнись води.",
      "feet.vs.sway": "Потім притисни телефон до грудей і повільно похитнись: світло твоєї ваги піде слідами туди, куди ти нахиляєшся.",
      "feet.vs.eyes": "Очі можна заплющити: ведуть звук і вібрація, дотик працює будь-де на екрані.",
      "feet.vs.stop": "Запаморочилось — зупинись у центрі, розплющ очі, подивись на підлогу. Проблеми з рівновагою — сидячи, без хитань.",
      "feet.start": "Стати у воду",
      "feet.q.where": "Де ти зараз?", "feet.q.head": "у голові", "feet.q.body": "у тілі", "feet.q.tap": "торкнись неба або води",
      "feet.w.enter": "Стопи на підлозі", "feet.h.enter1": "Ноги на ширині таза, коліна м'які", "feet.h.enter2": "Два звичайні видихи",
      "feet.g.heel": "П'ята", "feet.h.heel": "де п'ята торкається підлоги",
      "feet.g.edge": "Зовнішній край", "feet.h.edge": "край стопи — від п'яти до мізинця",
      "feet.g.ball": "Подушечка", "feet.h.ball": "широка частина під пальцями",
      "feet.g.toes": "Пальці", "feet.h.toes": "кожен палець окремо",
      "feet.p.feel": "відчув — торкнись води", "feet.p.felt": "є",
      "feet.g.heavy": "Яка стопа важча?", "feet.h.heavy": "торкнись її боку", "feet.p.left": "ліва", "feet.p.right": "права", "feet.p.even": "порівну",
      "feet.g.temp": "Підлога під стопою", "feet.h.temp": "холодна, тепла чи ніяка — просто помітъ",
      "feet.g.press": "Де тиск щільний?", "feet.h.press": "торкнись цих точок; де ледь — залиш",
      "feet.g.chest": "Телефон до грудей", "feet.h.chest": "постій рівно — я відчую твій центр", "feet.h.nochest": "вагу поведу сам; можна вести пальцем",
      "feet.g.fwd": "Похитнись уперед", "feet.h.fwd": "вага йде на подушечки",
      "feet.g.back": "Назад", "feet.h.back": "вага на п'ятах",
      "feet.g.left": "Вліво", "feet.h.left": "вага на зовнішній край лівої",
      "feet.g.right": "Вправо", "feet.h.right": "вага на зовнішній край правої",
      "feet.g.center": "У центр", "feet.h.center": "порівну на обох стопах", "feet.p.found": "центр",
      "feet.p.sensor": "світло йде за твоїм тілом", "feet.p.gentle": "повільно, без ривків",
      "feet.b.feet": "Стопи", "feet.b.knees": "Коліна", "feet.b.pelvis": "Таз", "feet.b.chest": "Груди", "feet.b.crown": "Тім'я",
      "feet.h.vert": "вертикаль — знизу вгору",
      "feet.g.cog": "Де центр ваги?", "feet.h.cog": "спереду, ззаду, по центру — як є",
      "feet.w.in": "Звичайний вдих…", "feet.w.out": "…повільний видих", "feet.h.open": "розплющ очі",
      "feet.w.after": "Стопи. Опора. Тут.", "feet.h.after": "Стопи відчуваються трохи детальніше? Невеликий тихий зсув — це і є результат.",
      "feet.s.was": "на початку — {a}", "feet.s.now": "зараз — {b}", "feet.s.heavy": "важча була {f}",
      "feet.done": "Готово",
    },
    es: {
      "rite.zazemlenie-stopy": "Enraizar por los pies", "feet.kicker": "Historia viva · cuerpo",
      "feet.vs.sub": "De pie en la orilla. Siente dónde tocas el suelo.",
      "feet.vs.how": "De pie, descalzo o con calzado fino, pies a la anchura de la cadera, rodillas blandas. O sentado, con toda la planta en el suelo.",
      "feet.vs.soles": "Bajo el agua están tus huellas. Los puntos de apoyo se encienden por turnos: talón, borde, almohadilla, dedos. Lo sientes — toca el agua.",
      "feet.vs.sway": "Luego lleva el móvil al pecho y balancéate despacio: la luz de tu peso te sigue por las huellas.",
      "feet.vs.eyes": "Puedes cerrar los ojos: guían el sonido y la vibración; el toque funciona en cualquier parte.",
      "feet.vs.stop": "Si te mareas — para en el centro, abre los ojos, mira el suelo. Problemas de equilibrio — hazlo sentado, sin balanceo.",
      "feet.start": "Entrar en el agua",
      "feet.q.where": "¿Dónde estás ahora?", "feet.q.head": "en la cabeza", "feet.q.body": "en el cuerpo", "feet.q.tap": "toca el cielo o el agua",
      "feet.w.enter": "Pies en el suelo", "feet.h.enter1": "Pies a la anchura de la cadera, rodillas blandas", "feet.h.enter2": "Dos exhalaciones normales",
      "feet.g.heel": "Talón", "feet.h.heel": "donde el talón toca el suelo",
      "feet.g.edge": "Borde externo", "feet.h.edge": "el borde del pie — del talón al meñique",
      "feet.g.ball": "Almohadilla", "feet.h.ball": "la parte ancha bajo los dedos",
      "feet.g.toes": "Dedos", "feet.h.toes": "cada dedo por separado",
      "feet.p.feel": "lo sientes — toca el agua", "feet.p.felt": "aquí",
      "feet.g.heavy": "¿Qué pie pesa más?", "feet.h.heavy": "toca su lado", "feet.p.left": "el izquierdo", "feet.p.right": "el derecho", "feet.p.even": "igual",
      "feet.g.temp": "El suelo bajo el pie", "feet.h.temp": "frío, tibio o neutro — solo nótalo",
      "feet.g.press": "¿Dónde la presión es densa?", "feet.h.press": "toca esos puntos; deja los débiles",
      "feet.g.chest": "El móvil al pecho", "feet.h.chest": "quieto un momento — encuentro tu centro", "feet.h.nochest": "yo llevo el peso; un dedo también puede",
      "feet.g.fwd": "Balancéate adelante", "feet.h.fwd": "el peso va a las almohadillas",
      "feet.g.back": "Atrás", "feet.h.back": "peso en los talones",
      "feet.g.left": "A la izquierda", "feet.h.left": "peso en el borde externo izquierdo",
      "feet.g.right": "A la derecha", "feet.h.right": "peso en el borde externo derecho",
      "feet.g.center": "Al centro", "feet.h.center": "igual en ambos pies", "feet.p.found": "centro",
      "feet.p.sensor": "la luz sigue a tu cuerpo", "feet.p.gentle": "despacio, sin tirones",
      "feet.b.feet": "Pies", "feet.b.knees": "Rodillas", "feet.b.pelvis": "Pelvis", "feet.b.chest": "Pecho", "feet.b.crown": "Coronilla",
      "feet.h.vert": "la vertical — de abajo arriba",
      "feet.g.cog": "¿Dónde está tu centro de gravedad?", "feet.h.cog": "delante, detrás, en medio — tal como es",
      "feet.w.in": "Una inhalación normal…", "feet.w.out": "…una exhalación lenta", "feet.h.open": "abre los ojos",
      "feet.w.after": "Pies. Suelo. Aquí.", "feet.h.after": "¿Sientes los pies un poco más detallados? Un cambio pequeño y tranquilo es el resultado.",
      "feet.s.was": "al inicio — {a}", "feet.s.now": "ahora — {b}", "feet.s.heavy": "pesaba más {f}",
      "feet.done": "Listo",
    },
    fr: {
      "rite.zazemlenie-stopy": "S'ancrer par les pieds", "feet.kicker": "Récit vivant · corps",
      "feet.vs.sub": "Debout dans l'eau peu profonde. Sens où tu touches le sol.",
      "feet.vs.how": "Debout, pieds nus ou en chaussures fines, pieds à largeur de hanches, genoux souples. Ou assis, plantes entières au sol.",
      "feet.vs.soles": "Sous l'eau, tes empreintes. Les points d'appui s'allument tour à tour : talon, bord, avant-pied, orteils. Tu le sens — touche l'eau.",
      "feet.vs.sway": "Puis tiens le téléphone contre la poitrine et balance-toi lentement : la lumière de ton poids te suit sur les empreintes.",
      "feet.vs.eyes": "Tu peux fermer les yeux : le son et la vibration guident, un toucher marche partout.",
      "feet.vs.stop": "Vertige — arrête-toi au centre, ouvre les yeux, regarde le sol. Troubles de l'équilibre — assis, sans balancement.",
      "feet.start": "Entrer dans l'eau",
      "feet.q.where": "Où es-tu maintenant ?", "feet.q.head": "dans la tête", "feet.q.body": "dans le corps", "feet.q.tap": "touche le ciel ou l'eau",
      "feet.w.enter": "Pieds au sol", "feet.h.enter1": "Pieds à largeur de hanches, genoux souples", "feet.h.enter2": "Deux expirations ordinaires",
      "feet.g.heel": "Talon", "feet.h.heel": "là où le talon touche le sol",
      "feet.g.edge": "Bord externe", "feet.h.edge": "le bord du pied — du talon au petit orteil",
      "feet.g.ball": "Avant-pied", "feet.h.ball": "la partie large sous les orteils",
      "feet.g.toes": "Orteils", "feet.h.toes": "chaque orteil séparément",
      "feet.p.feel": "tu le sens — touche l'eau", "feet.p.felt": "là",
      "feet.g.heavy": "Quel pied est plus lourd ?", "feet.h.heavy": "touche son côté", "feet.p.left": "le gauche", "feet.p.right": "le droit", "feet.p.even": "égal",
      "feet.g.temp": "Le sol sous le pied", "feet.h.temp": "froid, tiède ou neutre — remarque seulement",
      "feet.g.press": "Où la pression est-elle dense ?", "feet.h.press": "touche ces points ; laisse les faibles",
      "feet.g.chest": "Téléphone contre la poitrine", "feet.h.chest": "reste immobile — je trouve ton centre", "feet.h.nochest": "je guide le poids ; un doigt peut aussi",
      "feet.g.fwd": "Balance-toi en avant", "feet.h.fwd": "le poids va vers l'avant-pied",
      "feet.g.back": "En arrière", "feet.h.back": "le poids sur les talons",
      "feet.g.left": "À gauche", "feet.h.left": "le poids sur le bord externe gauche",
      "feet.g.right": "À droite", "feet.h.right": "le poids sur le bord externe droit",
      "feet.g.center": "Au centre", "feet.h.center": "égal sur les deux pieds", "feet.p.found": "centre",
      "feet.p.sensor": "la lumière suit ton corps", "feet.p.gentle": "lentement, sans à-coups",
      "feet.b.feet": "Pieds", "feet.b.knees": "Genoux", "feet.b.pelvis": "Bassin", "feet.b.chest": "Poitrine", "feet.b.crown": "Sommet du crâne",
      "feet.h.vert": "la verticale — de bas en haut",
      "feet.g.cog": "Où est ton centre de gravité ?", "feet.h.cog": "devant, derrière, au milieu — tel quel",
      "feet.w.in": "Une inspiration ordinaire…", "feet.w.out": "…une expiration lente", "feet.h.open": "ouvre les yeux",
      "feet.w.after": "Pieds. Sol. Ici.", "feet.h.after": "Les pieds sont-ils un peu plus détaillés ? Un petit changement tranquille, c'est le résultat.",
      "feet.s.was": "au début — {a}", "feet.s.now": "maintenant — {b}", "feet.s.heavy": "plus lourd : {f}",
      "feet.done": "Terminé",
    },
    de: {
      "rite.zazemlenie-stopy": "Erdung über die Füße", "feet.kicker": "Lebendige Geschichte · Körper",
      "feet.vs.sub": "Steh im flachen Wasser. Spür, wo du den Boden berührst.",
      "feet.vs.how": "Steh barfuß oder in dünnen Schuhen, Füße hüftbreit, Knie weich. Oder sitz — ganze Sohlen am Boden.",
      "feet.vs.soles": "Unter dem Wasser liegen deine Fußabdrücke. Die Stützpunkte leuchten nacheinander auf: Ferse, Rand, Ballen, Zehen. Gespürt — berühr das Wasser.",
      "feet.vs.sway": "Dann halte das Handy an die Brust und schwanke langsam: das Licht deines Gewichts folgt dir über die Abdrücke.",
      "feet.vs.eyes": "Du kannst die Augen schließen: Klang und Vibration führen, Berühren geht überall.",
      "feet.vs.stop": "Schwindel — bleib in der Mitte stehen, öffne die Augen, schau auf den Boden. Gleichgewichtsprobleme — im Sitzen, ohne Schwanken.",
      "feet.start": "Ins Wasser treten",
      "feet.q.where": "Wo bist du gerade?", "feet.q.head": "im Kopf", "feet.q.body": "im Körper", "feet.q.tap": "berühr den Himmel oder das Wasser",
      "feet.w.enter": "Füße am Boden", "feet.h.enter1": "Füße hüftbreit, Knie weich", "feet.h.enter2": "Zwei gewöhnliche Ausatmungen",
      "feet.g.heel": "Ferse", "feet.h.heel": "wo die Ferse den Boden berührt",
      "feet.g.edge": "Außenrand", "feet.h.edge": "der Fußrand — von der Ferse zum kleinen Zeh",
      "feet.g.ball": "Ballen", "feet.h.ball": "der breite Teil unter den Zehen",
      "feet.g.toes": "Zehen", "feet.h.toes": "jeden Zeh einzeln",
      "feet.p.feel": "gespürt — berühr das Wasser", "feet.p.felt": "da",
      "feet.g.heavy": "Welcher Fuß ist schwerer?", "feet.h.heavy": "berühr seine Seite", "feet.p.left": "der linke", "feet.p.right": "der rechte", "feet.p.even": "gleich",
      "feet.g.temp": "Der Boden unter dir", "feet.h.temp": "kalt, warm oder neutral — nur bemerken",
      "feet.g.press": "Wo ist der Druck dicht?", "feet.h.press": "berühr diese Punkte; lass die schwachen",
      "feet.g.chest": "Handy an die Brust", "feet.h.chest": "steh still — ich finde deine Mitte", "feet.h.nochest": "ich führe das Gewicht; ein Finger kann es auch",
      "feet.g.fwd": "Nach vorn schwanken", "feet.h.fwd": "das Gewicht geht auf die Ballen",
      "feet.g.back": "Zurück", "feet.h.back": "Gewicht auf den Fersen",
      "feet.g.left": "Nach links", "feet.h.left": "Gewicht auf dem linken Außenrand",
      "feet.g.right": "Nach rechts", "feet.h.right": "Gewicht auf dem rechten Außenrand",
      "feet.g.center": "In die Mitte", "feet.h.center": "gleich auf beiden Füßen", "feet.p.found": "Mitte",
      "feet.p.sensor": "das Licht folgt deinem Körper", "feet.p.gentle": "langsam, ohne Ruck",
      "feet.b.feet": "Füße", "feet.b.knees": "Knie", "feet.b.pelvis": "Becken", "feet.b.chest": "Brust", "feet.b.crown": "Scheitel",
      "feet.h.vert": "die Senkrechte — von unten nach oben",
      "feet.g.cog": "Wo ist dein Schwerpunkt?", "feet.h.cog": "vorn, hinten, mittig — wie es ist",
      "feet.w.in": "Ein gewöhnlicher Atemzug ein…", "feet.w.out": "…langsam aus", "feet.h.open": "öffne die Augen",
      "feet.w.after": "Füße. Boden. Hier.", "feet.h.after": "Fühlen sich die Füße etwas genauer an? Eine kleine, leise Veränderung ist das Ergebnis.",
      "feet.s.was": "am Anfang — {a}", "feet.s.now": "jetzt — {b}", "feet.s.heavy": "schwerer: {f}",
      "feet.done": "Fertig",
    },
    it: {
      "rite.zazemlenie-stopy": "Radicarsi attraverso i piedi", "feet.kicker": "Storia viva · corpo",
      "feet.vs.sub": "In piedi nell'acqua bassa. Senti dove tocchi la terra.",
      "feet.vs.how": "In piedi scalzo o con scarpe sottili, piedi alla larghezza del bacino, ginocchia morbide. Oppure seduto, piante intere a terra.",
      "feet.vs.soles": "Sott'acqua ci sono le tue impronte. I punti d'appoggio si accendono a turno: tallone, bordo, avampiede, dita. Lo senti — tocca l'acqua.",
      "feet.vs.sway": "Poi tieni il telefono al petto e oscilla piano: la luce del tuo peso ti segue sulle impronte.",
      "feet.vs.eyes": "Puoi chiudere gli occhi: guidano suono e vibrazione, il tocco funziona ovunque.",
      "feet.vs.stop": "Capogiro — fermati al centro, apri gli occhi, guarda il pavimento. Problemi di equilibrio — da seduto, senza oscillare.",
      "feet.start": "Entrare nell'acqua",
      "feet.q.where": "Dove sei adesso?", "feet.q.head": "nella testa", "feet.q.body": "nel corpo", "feet.q.tap": "tocca il cielo o l'acqua",
      "feet.w.enter": "Piedi a terra", "feet.h.enter1": "Piedi alla larghezza del bacino, ginocchia morbide", "feet.h.enter2": "Due espirazioni normali",
      "feet.g.heel": "Tallone", "feet.h.heel": "dove il tallone tocca il pavimento",
      "feet.g.edge": "Bordo esterno", "feet.h.edge": "il bordo del piede — dal tallone al mignolo",
      "feet.g.ball": "Avampiede", "feet.h.ball": "la parte larga sotto le dita",
      "feet.g.toes": "Dita", "feet.h.toes": "ogni dito per sé",
      "feet.p.feel": "lo senti — tocca l'acqua", "feet.p.felt": "qui",
      "feet.g.heavy": "Quale piede pesa di più?", "feet.h.heavy": "tocca il suo lato", "feet.p.left": "il sinistro", "feet.p.right": "il destro", "feet.p.even": "uguale",
      "feet.g.temp": "Il pavimento sotto il piede", "feet.h.temp": "freddo, tiepido o neutro — notalo e basta",
      "feet.g.press": "Dove la pressione è densa?", "feet.h.press": "tocca quei punti; lascia quelli deboli",
      "feet.g.chest": "Telefono al petto", "feet.h.chest": "resta fermo — trovo il tuo centro", "feet.h.nochest": "guido io il peso; anche un dito può farlo",
      "feet.g.fwd": "Oscilla in avanti", "feet.h.fwd": "il peso va all'avampiede",
      "feet.g.back": "Indietro", "feet.h.back": "peso sui talloni",
      "feet.g.left": "A sinistra", "feet.h.left": "peso sul bordo esterno sinistro",
      "feet.g.right": "A destra", "feet.h.right": "peso sul bordo esterno destro",
      "feet.g.center": "Al centro", "feet.h.center": "uguale su entrambi i piedi", "feet.p.found": "centro",
      "feet.p.sensor": "la luce segue il tuo corpo", "feet.p.gentle": "piano, senza scatti",
      "feet.b.feet": "Piedi", "feet.b.knees": "Ginocchia", "feet.b.pelvis": "Bacino", "feet.b.chest": "Petto", "feet.b.crown": "Sommità del capo",
      "feet.h.vert": "la verticale — dal basso in alto",
      "feet.g.cog": "Dov'è il tuo baricentro?", "feet.h.cog": "davanti, dietro, al centro — com'è",
      "feet.w.in": "Un'inspirazione normale…", "feet.w.out": "…un'espirazione lenta", "feet.h.open": "apri gli occhi",
      "feet.w.after": "Piedi. Terra. Qui.", "feet.h.after": "I piedi si sentono un po' più nitidi? Un piccolo cambiamento quieto è il risultato.",
      "feet.s.was": "all'inizio — {a}", "feet.s.now": "ora — {b}", "feet.s.heavy": "pesava di più {f}",
      "feet.done": "Fatto",
    },
    pt: {
      "rite.zazemlenie-stopy": "Enraizar pelos pés", "feet.kicker": "História viva · corpo",
      "feet.vs.sub": "De pé na água rasa. Sente onde tocas o chão.",
      "feet.vs.how": "De pé, descalço ou com calçado fino, pés à largura da anca, joelhos soltos. Ou sentado, plantas inteiras no chão.",
      "feet.vs.soles": "Debaixo de água estão as tuas pegadas. Os pontos de apoio acendem-se à vez: calcanhar, borda, almofada, dedos. Sentiste — toca na água.",
      "feet.vs.sway": "Depois leva o telemóvel ao peito e balança devagar: a luz do teu peso segue-te pelas pegadas.",
      "feet.vs.eyes": "Podes fechar os olhos: o som e a vibração guiam, o toque funciona em qualquer lado.",
      "feet.vs.stop": "Tontura — pára no centro, abre os olhos, olha para o chão. Problemas de equilíbrio — sentado, sem balançar.",
      "feet.start": "Entrar na água",
      "feet.q.where": "Onde estás agora?", "feet.q.head": "na cabeça", "feet.q.body": "no corpo", "feet.q.tap": "toca no céu ou na água",
      "feet.w.enter": "Pés no chão", "feet.h.enter1": "Pés à largura da anca, joelhos soltos", "feet.h.enter2": "Duas expirações normais",
      "feet.g.heel": "Calcanhar", "feet.h.heel": "onde o calcanhar toca o chão",
      "feet.g.edge": "Borda externa", "feet.h.edge": "a borda do pé — do calcanhar ao dedo mínimo",
      "feet.g.ball": "Almofada", "feet.h.ball": "a parte larga sob os dedos",
      "feet.g.toes": "Dedos", "feet.h.toes": "cada dedo por si",
      "feet.p.feel": "sentiste — toca na água", "feet.p.felt": "aqui",
      "feet.g.heavy": "Qual pé pesa mais?", "feet.h.heavy": "toca no lado dele", "feet.p.left": "o esquerdo", "feet.p.right": "o direito", "feet.p.even": "igual",
      "feet.g.temp": "O chão sob o pé", "feet.h.temp": "frio, morno ou neutro — só repara",
      "feet.g.press": "Onde a pressão é densa?", "feet.h.press": "toca nesses pontos; deixa os fracos",
      "feet.g.chest": "Telemóvel ao peito", "feet.h.chest": "fica quieto — encontro o teu centro", "feet.h.nochest": "eu levo o peso; um dedo também pode",
      "feet.g.fwd": "Balança para a frente", "feet.h.fwd": "o peso vai para as almofadas",
      "feet.g.back": "Para trás", "feet.h.back": "peso nos calcanhares",
      "feet.g.left": "Para a esquerda", "feet.h.left": "peso na borda externa esquerda",
      "feet.g.right": "Para a direita", "feet.h.right": "peso na borda externa direita",
      "feet.g.center": "Ao centro", "feet.h.center": "igual nos dois pés", "feet.p.found": "centro",
      "feet.p.sensor": "a luz segue o teu corpo", "feet.p.gentle": "devagar, sem solavancos",
      "feet.b.feet": "Pés", "feet.b.knees": "Joelhos", "feet.b.pelvis": "Bacia", "feet.b.chest": "Peito", "feet.b.crown": "Topo da cabeça",
      "feet.h.vert": "a vertical — de baixo para cima",
      "feet.g.cog": "Onde está o teu centro de gravidade?", "feet.h.cog": "à frente, atrás, ao meio — como está",
      "feet.w.in": "Uma inspiração normal…", "feet.w.out": "…uma expiração lenta", "feet.h.open": "abre os olhos",
      "feet.w.after": "Pés. Chão. Aqui.", "feet.h.after": "Os pés sentem-se um pouco mais nítidos? Uma pequena mudança tranquila é o resultado.",
      "feet.s.was": "no início — {a}", "feet.s.now": "agora — {b}", "feet.s.heavy": "pesava mais {f}",
      "feet.done": "Feito",
    },
    tr: {
      "rite.zazemlenie-stopy": "Ayaklardan topraklanma", "feet.kicker": "Canlı hikâye · beden",
      "feet.vs.sub": "Sığ suda dur. Yere nerede dokunduğunu hisset.",
      "feet.vs.how": "Çıplak ayak ya da ince ayakkabıyla dur, ayaklar kalça genişliğinde, dizler yumuşak. Ya da otur — tabanlar tamamen yerde.",
      "feet.vs.soles": "Suyun altında ayak izlerin var. Temas noktaları sırayla yanar: topuk, dış kenar, tabanın ön yastığı, parmaklar. Hissettin — suya dokun.",
      "feet.vs.sway": "Sonra telefonu göğsüne tut ve yavaşça salın: ağırlığının ışığı izlerin üzerinde seni izler.",
      "feet.vs.eyes": "Gözlerini kapatabilirsin: ses ve titreşim yol gösterir, dokunuş ekranın her yerinde çalışır.",
      "feet.vs.stop": "Başın dönerse — ortada dur, gözlerini aç, yere bak. Denge sorunu varsa — oturarak, salınmadan yap.",
      "feet.start": "Suya gir",
      "feet.q.where": "Şu an neredesin?", "feet.q.head": "kafanda", "feet.q.body": "bedeninde", "feet.q.tap": "gökyüzüne ya da suya dokun",
      "feet.w.enter": "Ayaklar yerde", "feet.h.enter1": "Ayaklar kalça genişliğinde, dizler yumuşak", "feet.h.enter2": "İki sıradan nefes verme",
      "feet.g.heel": "Topuk", "feet.h.heel": "topuğun yere değdiği yer",
      "feet.g.edge": "Dış kenar", "feet.h.edge": "ayağın kenarı — topuktan serçe parmağa",
      "feet.g.ball": "Ön taban", "feet.h.ball": "parmakların altındaki geniş kısım",
      "feet.g.toes": "Parmaklar", "feet.h.toes": "her parmak ayrı ayrı",
      "feet.p.feel": "hissettin — suya dokun", "feet.p.felt": "burada",
      "feet.g.heavy": "Hangi ayak daha ağır?", "feet.h.heavy": "onun tarafına dokun", "feet.p.left": "sol", "feet.p.right": "sağ", "feet.p.even": "eşit",
      "feet.g.temp": "Ayağın altındaki zemin", "feet.h.temp": "soğuk, ılık ya da nötr — sadece fark et",
      "feet.g.press": "Baskı nerede yoğun?", "feet.h.press": "o noktalara dokun; zayıfları bırak",
      "feet.g.chest": "Telefon göğse", "feet.h.chest": "kıpırdamadan dur — merkezini bulayım", "feet.h.nochest": "ağırlığı ben götürürüm; parmakla da olur",
      "feet.g.fwd": "Öne salın", "feet.h.fwd": "ağırlık ön tabana gider",
      "feet.g.back": "Geriye", "feet.h.back": "ağırlık topuklarda",
      "feet.g.left": "Sola", "feet.h.left": "ağırlık solun dış kenarında",
      "feet.g.right": "Sağa", "feet.h.right": "ağırlık sağın dış kenarında",
      "feet.g.center": "Ortaya", "feet.h.center": "iki ayakta eşit", "feet.p.found": "merkez",
      "feet.p.sensor": "ışık bedenini izliyor", "feet.p.gentle": "yavaşça, sarsmadan",
      "feet.b.feet": "Ayaklar", "feet.b.knees": "Dizler", "feet.b.pelvis": "Leğen", "feet.b.chest": "Göğüs", "feet.b.crown": "Tepe",
      "feet.h.vert": "dikey — aşağıdan yukarı",
      "feet.g.cog": "Ağırlık merkezin nerede?", "feet.h.cog": "önde, arkada, ortada — olduğu gibi",
      "feet.w.in": "Sıradan bir nefes al…", "feet.w.out": "…yavaşça ver", "feet.h.open": "gözlerini aç",
      "feet.w.after": "Ayaklar. Zemin. Burada.", "feet.h.after": "Ayaklar biraz daha net mi? Küçük, sessiz bir değişim — sonuç budur.",
      "feet.s.was": "başta — {a}", "feet.s.now": "şimdi — {b}", "feet.s.heavy": "daha ağır: {f}",
      "feet.done": "Tamam",
    },
    th: {
      "rite.zazemlenie-stopy": "ยึดโยงผ่านฝ่าเท้า", "feet.kicker": "เรื่องราวที่มีชีวิต · กาย",
      "feet.vs.sub": "ยืนในน้ำตื้น รู้สึกว่าตรงไหนที่เท้าแตะพื้น",
      "feet.vs.how": "ยืนเท้าเปล่าหรือรองเท้าบาง เท้ากว้างเท่าสะโพก เข่าผ่อน หรือนั่ง ฝ่าเท้าแนบพื้นทั้งฝ่า",
      "feet.vs.soles": "ใต้น้ำคือรอยเท้าของคุณ จุดสัมผัสจะสว่างทีละจุด: ส้นเท้า ขอบเท้า ฝ่าเท้าส่วนหน้า นิ้วเท้า รู้สึกแล้ว — แตะน้ำ",
      "feet.vs.sway": "จากนั้นถือโทรศัพท์แนบอก แล้วโยกตัวช้าๆ แสงของน้ำหนักจะตามคุณไปบนรอยเท้า",
      "feet.vs.eyes": "หลับตาได้: เสียงและการสั่นนำทาง แตะตรงไหนของจอก็ได้",
      "feet.vs.stop": "ถ้าเวียนหัว — หยุดที่กลาง ลืมตา มองพื้น ถ้ามีปัญหาการทรงตัว — ทำแบบนั่ง ไม่ต้องโยก",
      "feet.start": "ก้าวลงน้ำ",
      "feet.q.where": "ตอนนี้คุณอยู่ที่ไหน", "feet.q.head": "ในหัว", "feet.q.body": "ในกาย", "feet.q.tap": "แตะฟ้าหรือแตะน้ำ",
      "feet.w.enter": "เท้าบนพื้น", "feet.h.enter1": "เท้ากว้างเท่าสะโพก เข่าผ่อน", "feet.h.enter2": "หายใจออกธรรมดาสองครั้ง",
      "feet.g.heel": "ส้นเท้า", "feet.h.heel": "ตรงที่ส้นเท้าแตะพื้น",
      "feet.g.edge": "ขอบเท้าด้านนอก", "feet.h.edge": "ขอบเท้า — จากส้นถึงนิ้วก้อย",
      "feet.g.ball": "ฝ่าเท้าส่วนหน้า", "feet.h.ball": "ส่วนกว้างใต้นิ้วเท้า",
      "feet.g.toes": "นิ้วเท้า", "feet.h.toes": "ทีละนิ้ว",
      "feet.p.feel": "รู้สึกแล้ว — แตะน้ำ", "feet.p.felt": "ตรงนี้",
      "feet.g.heavy": "เท้าไหนหนักกว่า", "feet.h.heavy": "แตะด้านของมัน", "feet.p.left": "ซ้าย", "feet.p.right": "ขวา", "feet.p.even": "เท่ากัน",
      "feet.g.temp": "พื้นใต้เท้า", "feet.h.temp": "เย็น อุ่น หรือเฉยๆ — แค่สังเกต",
      "feet.g.press": "แรงกดหนาแน่นตรงไหน", "feet.h.press": "แตะจุดเหล่านั้น จุดที่แผ่วเบาปล่อยไว้",
      "feet.g.chest": "โทรศัพท์แนบอก", "feet.h.chest": "ยืนนิ่ง — จะหาจุดศูนย์กลางของคุณ", "feet.h.nochest": "จะพาน้ำหนักไปเอง ใช้นิ้วนำก็ได้",
      "feet.g.fwd": "โยกไปข้างหน้า", "feet.h.fwd": "น้ำหนักไปที่ฝ่าเท้าส่วนหน้า",
      "feet.g.back": "ไปข้างหลัง", "feet.h.back": "น้ำหนักที่ส้นเท้า",
      "feet.g.left": "ไปทางซ้าย", "feet.h.left": "น้ำหนักที่ขอบนอกเท้าซ้าย",
      "feet.g.right": "ไปทางขวา", "feet.h.right": "น้ำหนักที่ขอบนอกเท้าขวา",
      "feet.g.center": "กลับกลาง", "feet.h.center": "เท่ากันทั้งสองเท้า", "feet.p.found": "กลาง",
      "feet.p.sensor": "แสงตามร่างกายคุณ", "feet.p.gentle": "ช้าๆ ไม่กระตุก",
      "feet.b.feet": "เท้า", "feet.b.knees": "เข่า", "feet.b.pelvis": "เชิงกราน", "feet.b.chest": "อก", "feet.b.crown": "กระหม่อม",
      "feet.h.vert": "แนวตั้ง — จากล่างขึ้นบน",
      "feet.g.cog": "จุดศูนย์ถ่วงอยู่ตรงไหน", "feet.h.cog": "หน้า หลัง หรือกลาง — ตามที่เป็น",
      "feet.w.in": "หายใจเข้าธรรมดา…", "feet.w.out": "…หายใจออกช้าๆ", "feet.h.open": "ลืมตา",
      "feet.w.after": "เท้า พื้น ที่นี่", "feet.h.after": "รู้สึกถึงเท้าชัดขึ้นอีกนิดไหม การเปลี่ยนเล็กๆ เงียบๆ คือผลลัพธ์",
      "feet.s.was": "ตอนเริ่ม — {a}", "feet.s.now": "ตอนนี้ — {b}", "feet.s.heavy": "หนักกว่า: {f}",
      "feet.done": "เสร็จ",
    },
    vi: {
      "rite.zazemlenie-stopy": "Tiếp đất qua bàn chân", "feet.kicker": "Câu chuyện sống · cơ thể",
      "feet.vs.sub": "Đứng giữa nước nông. Cảm nhận chỗ chân chạm đất.",
      "feet.vs.how": "Đứng chân trần hoặc giày mỏng, hai chân rộng bằng hông, gối mềm. Hoặc ngồi — cả lòng bàn chân trên sàn.",
      "feet.vs.soles": "Dưới nước là dấu chân của bạn. Các điểm tựa lần lượt sáng lên: gót, mép ngoài, đệm bàn chân, ngón chân. Cảm thấy rồi — chạm vào nước.",
      "feet.vs.sway": "Rồi áp điện thoại vào ngực và đung đưa chậm: ánh sáng sức nặng của bạn đi theo bạn trên dấu chân.",
      "feet.vs.eyes": "Có thể nhắm mắt: âm thanh và rung dẫn đường, chạm ở đâu trên màn hình cũng được.",
      "feet.vs.stop": "Chóng mặt — dừng ở giữa, mở mắt, nhìn xuống sàn. Có vấn đề thăng bằng — ngồi, không đung đưa.",
      "feet.start": "Bước xuống nước",
      "feet.q.where": "Bây giờ bạn ở đâu?", "feet.q.head": "trong đầu", "feet.q.body": "trong cơ thể", "feet.q.tap": "chạm bầu trời hoặc mặt nước",
      "feet.w.enter": "Bàn chân trên sàn", "feet.h.enter1": "Hai chân rộng bằng hông, gối mềm", "feet.h.enter2": "Hai hơi thở ra bình thường",
      "feet.g.heel": "Gót chân", "feet.h.heel": "chỗ gót chạm sàn",
      "feet.g.edge": "Mép ngoài", "feet.h.edge": "mép bàn chân — từ gót đến ngón út",
      "feet.g.ball": "Đệm bàn chân", "feet.h.ball": "phần rộng dưới các ngón",
      "feet.g.toes": "Ngón chân", "feet.h.toes": "từng ngón một",
      "feet.p.feel": "cảm thấy rồi — chạm vào nước", "feet.p.felt": "đây",
      "feet.g.heavy": "Chân nào nặng hơn?", "feet.h.heavy": "chạm vào bên đó", "feet.p.left": "trái", "feet.p.right": "phải", "feet.p.even": "bằng nhau",
      "feet.g.temp": "Sàn dưới chân", "feet.h.temp": "lạnh, ấm hay trung tính — chỉ cần nhận biết",
      "feet.g.press": "Áp lực đậm ở đâu?", "feet.h.press": "chạm vào những điểm đó; điểm mờ thì để yên",
      "feet.g.chest": "Điện thoại áp ngực", "feet.h.chest": "đứng yên — mình sẽ tìm tâm của bạn", "feet.h.nochest": "mình sẽ dẫn sức nặng; ngón tay cũng dẫn được",
      "feet.g.fwd": "Đung đưa về trước", "feet.h.fwd": "sức nặng dồn về đệm bàn chân",
      "feet.g.back": "Về sau", "feet.h.back": "sức nặng trên gót",
      "feet.g.left": "Sang trái", "feet.h.left": "sức nặng ở mép ngoài chân trái",
      "feet.g.right": "Sang phải", "feet.h.right": "sức nặng ở mép ngoài chân phải",
      "feet.g.center": "Về giữa", "feet.h.center": "đều trên cả hai chân", "feet.p.found": "tâm",
      "feet.p.sensor": "ánh sáng theo cơ thể bạn", "feet.p.gentle": "chậm, không giật",
      "feet.b.feet": "Bàn chân", "feet.b.knees": "Đầu gối", "feet.b.pelvis": "Xương chậu", "feet.b.chest": "Ngực", "feet.b.crown": "Đỉnh đầu",
      "feet.h.vert": "trục dọc — từ dưới lên",
      "feet.g.cog": "Trọng tâm của bạn ở đâu?", "feet.h.cog": "trước, sau, giữa — như nó là",
      "feet.w.in": "Hít vào bình thường…", "feet.w.out": "…thở ra thật chậm", "feet.h.open": "mở mắt",
      "feet.w.after": "Bàn chân. Mặt đất. Ở đây.", "feet.h.after": "Bàn chân rõ hơn một chút chứ? Một thay đổi nhỏ, lặng lẽ — đó là kết quả.",
      "feet.s.was": "lúc đầu — {a}", "feet.s.now": "bây giờ — {b}", "feet.s.heavy": "nặng hơn: {f}",
      "feet.done": "Xong",
    },
    id: {
      "rite.zazemlenie-stopy": "Membumi lewat telapak kaki", "feet.kicker": "Kisah hidup · tubuh",
      "feet.vs.sub": "Berdiri di air dangkal. Rasakan di mana kakimu menyentuh tanah.",
      "feet.vs.how": "Berdiri tanpa alas kaki atau sepatu tipis, kaki selebar pinggul, lutut lembut. Atau duduk — seluruh telapak di lantai.",
      "feet.vs.soles": "Di bawah air ada jejak kakimu. Titik tumpu menyala bergantian: tumit, tepi, bantalan, jari. Terasa — sentuh air.",
      "feet.vs.sway": "Lalu dekap ponsel di dada dan bergoyang pelan: cahaya beratmu mengikutimu di atas jejak.",
      "feet.vs.eyes": "Boleh pejamkan mata: suara dan getaran memandu, sentuhan berfungsi di mana saja.",
      "feet.vs.stop": "Pusing — berhenti di tengah, buka mata, lihat lantai. Masalah keseimbangan — lakukan sambil duduk, tanpa bergoyang.",
      "feet.start": "Masuk ke air",
      "feet.q.where": "Di mana kamu sekarang?", "feet.q.head": "di kepala", "feet.q.body": "di tubuh", "feet.q.tap": "sentuh langit atau air",
      "feet.w.enter": "Kaki di lantai", "feet.h.enter1": "Kaki selebar pinggul, lutut lembut", "feet.h.enter2": "Dua embusan napas biasa",
      "feet.g.heel": "Tumit", "feet.h.heel": "tempat tumit menyentuh lantai",
      "feet.g.edge": "Tepi luar", "feet.h.edge": "tepi kaki — dari tumit ke kelingking",
      "feet.g.ball": "Bantalan", "feet.h.ball": "bagian lebar di bawah jari",
      "feet.g.toes": "Jari kaki", "feet.h.toes": "satu per satu",
      "feet.p.feel": "terasa — sentuh air", "feet.p.felt": "di sini",
      "feet.g.heavy": "Kaki mana lebih berat?", "feet.h.heavy": "sentuh sisinya", "feet.p.left": "kiri", "feet.p.right": "kanan", "feet.p.even": "sama",
      "feet.g.temp": "Lantai di bawah kaki", "feet.h.temp": "dingin, hangat, atau netral — cukup sadari",
      "feet.g.press": "Di mana tekanan padat?", "feet.h.press": "sentuh titik-titik itu; biarkan yang samar",
      "feet.g.chest": "Ponsel ke dada", "feet.h.chest": "diam sebentar — aku cari pusatmu", "feet.h.nochest": "aku bawa beratnya; jari juga bisa",
      "feet.g.fwd": "Goyang ke depan", "feet.h.fwd": "berat pindah ke bantalan",
      "feet.g.back": "Ke belakang", "feet.h.back": "berat di tumit",
      "feet.g.left": "Ke kiri", "feet.h.left": "berat di tepi luar kiri",
      "feet.g.right": "Ke kanan", "feet.h.right": "berat di tepi luar kanan",
      "feet.g.center": "Ke tengah", "feet.h.center": "rata di kedua kaki", "feet.p.found": "tengah",
      "feet.p.sensor": "cahaya mengikuti tubuhmu", "feet.p.gentle": "pelan, tanpa sentakan",
      "feet.b.feet": "Kaki", "feet.b.knees": "Lutut", "feet.b.pelvis": "Panggul", "feet.b.chest": "Dada", "feet.b.crown": "Ubun-ubun",
      "feet.h.vert": "garis tegak — dari bawah ke atas",
      "feet.g.cog": "Di mana pusat beratmu?", "feet.h.cog": "depan, belakang, tengah — apa adanya",
      "feet.w.in": "Tarik napas biasa…", "feet.w.out": "…embuskan pelan", "feet.h.open": "buka mata",
      "feet.w.after": "Kaki. Tanah. Di sini.", "feet.h.after": "Kaki terasa sedikit lebih jelas? Pergeseran kecil yang tenang — itulah hasilnya.",
      "feet.s.was": "di awal — {a}", "feet.s.now": "sekarang — {b}", "feet.s.heavy": "lebih berat: {f}",
      "feet.done": "Selesai",
    },
    zh: {
      "rite.zazemlenie-stopy": "通过双脚扎根", "feet.kicker": "活的故事 · 身体",
      "feet.vs.sub": "站在浅水里。感受你在哪里触到大地。",
      "feet.vs.how": "赤脚或穿薄鞋站立，双脚与髋同宽，膝盖放松。也可以坐着，整个脚掌踩在地上。",
      "feet.vs.soles": "水下是你的脚印。支撑点依次亮起：脚跟、外缘、前脚掌、脚趾。感觉到了——就碰一下水面。",
      "feet.vs.sway": "然后把手机贴在胸前，慢慢摇摆：你重量的光会跟着你在脚印上移动。",
      "feet.vs.eyes": "可以闭上眼睛：声音和振动引导，屏幕任何地方都能触碰。",
      "feet.vs.stop": "头晕——停在中间，睁眼，看地面。平衡有问题——坐着做，不摇摆。",
      "feet.start": "走进水里",
      "feet.q.where": "你现在在哪里？", "feet.q.head": "在头脑里", "feet.q.body": "在身体里", "feet.q.tap": "触碰天空或水面",
      "feet.w.enter": "双脚着地", "feet.h.enter1": "双脚与髋同宽，膝盖放松", "feet.h.enter2": "两次普通的呼气",
      "feet.g.heel": "脚跟", "feet.h.heel": "脚跟接触地面的地方",
      "feet.g.edge": "外缘", "feet.h.edge": "脚的边缘——从脚跟到小脚趾",
      "feet.g.ball": "前脚掌", "feet.h.ball": "脚趾下宽的部分",
      "feet.g.toes": "脚趾", "feet.h.toes": "一个一个地",
      "feet.p.feel": "感觉到了——碰一下水面", "feet.p.felt": "这里",
      "feet.g.heavy": "哪只脚更重？", "feet.h.heavy": "碰它那一侧", "feet.p.left": "左脚", "feet.p.right": "右脚", "feet.p.even": "一样",
      "feet.g.temp": "脚下的地面", "feet.h.temp": "冷、暖或无感——只是留意",
      "feet.g.press": "哪里压力密实？", "feet.h.press": "碰那些点；微弱的留着",
      "feet.g.chest": "手机贴胸", "feet.h.chest": "站稳——我来找你的中心", "feet.h.nochest": "我来带动重量；也可以用手指",
      "feet.g.fwd": "向前摇", "feet.h.fwd": "重量移到前脚掌",
      "feet.g.back": "向后", "feet.h.back": "重量在脚跟",
      "feet.g.left": "向左", "feet.h.left": "重量在左脚外缘",
      "feet.g.right": "向右", "feet.h.right": "重量在右脚外缘",
      "feet.g.center": "回到中间", "feet.h.center": "两脚均匀", "feet.p.found": "中心",
      "feet.p.sensor": "光跟随你的身体", "feet.p.gentle": "慢慢地，不要猛动",
      "feet.b.feet": "双脚", "feet.b.knees": "膝盖", "feet.b.pelvis": "骨盆", "feet.b.chest": "胸口", "feet.b.crown": "头顶",
      "feet.h.vert": "垂直线——自下而上",
      "feet.g.cog": "你的重心在哪里？", "feet.h.cog": "前、后、中——如实",
      "feet.w.in": "普通地吸气…", "feet.w.out": "…慢慢呼气", "feet.h.open": "睁开眼睛",
      "feet.w.after": "双脚。大地。此地。", "feet.h.after": "双脚的感觉清晰了一点吗？微小安静的变化就是结果。",
      "feet.s.was": "开始时——{a}", "feet.s.now": "现在——{b}", "feet.s.heavy": "更重：{f}",
      "feet.done": "完成",
    },
    ja: {
      "rite.zazemlenie-stopy": "足裏のグラウンディング", "feet.kicker": "生きた物語 · からだ",
      "feet.vs.sub": "浅瀬に立つ。どこで地面に触れているかを感じる。",
      "feet.vs.how": "裸足か薄い靴で立ち、足は腰幅、膝はゆるめる。座っても良い——足裏全体を床に。",
      "feet.vs.soles": "水の下にあなたの足跡。支点が順に灯る：かかと、外側の縁、母趾球、指。感じたら——水に触れて。",
      "feet.vs.sway": "次に電話を胸に当て、ゆっくり揺れる：あなたの重さの光が足跡の上をついてくる。",
      "feet.vs.eyes": "目を閉じても大丈夫：音と振動が導き、画面のどこに触れても反応する。",
      "feet.vs.stop": "めまいがしたら——中央で止まり、目を開けて床を見る。バランスに不安があれば——座って、揺れずに。",
      "feet.start": "水に入る",
      "feet.q.where": "いま、どこにいる？", "feet.q.head": "頭の中", "feet.q.body": "からだの中", "feet.q.tap": "空か水に触れて",
      "feet.w.enter": "足を床に", "feet.h.enter1": "足は腰幅、膝はゆるめて", "feet.h.enter2": "ふつうの吐く息を二回",
      "feet.g.heel": "かかと", "feet.h.heel": "かかとが床に触れているところ",
      "feet.g.edge": "外側の縁", "feet.h.edge": "足の縁——かかとから小指まで",
      "feet.g.ball": "母趾球", "feet.h.ball": "指の付け根の広いところ",
      "feet.g.toes": "足の指", "feet.h.toes": "一本ずつ",
      "feet.p.feel": "感じたら——水に触れて", "feet.p.felt": "ここ",
      "feet.g.heavy": "どちらの足が重い？", "feet.h.heavy": "その側に触れて", "feet.p.left": "左", "feet.p.right": "右", "feet.p.even": "同じ",
      "feet.g.temp": "足の下の床", "feet.h.temp": "冷たい、温かい、どちらでもない——ただ気づく",
      "feet.g.press": "圧が濃いのはどこ？", "feet.h.press": "その点に触れて。かすかな点はそのまま",
      "feet.g.chest": "電話を胸に", "feet.h.chest": "じっと立って——中心を見つけます", "feet.h.nochest": "重さはこちらで導きます。指で導いても良い",
      "feet.g.fwd": "前へ揺れる", "feet.h.fwd": "重さが母趾球へ",
      "feet.g.back": "後ろへ", "feet.h.back": "重さはかかとに",
      "feet.g.left": "左へ", "feet.h.left": "重さは左足の外側の縁に",
      "feet.g.right": "右へ", "feet.h.right": "重さは右足の外側の縁に",
      "feet.g.center": "中央へ", "feet.h.center": "両足に均等に", "feet.p.found": "中心",
      "feet.p.sensor": "光があなたのからだについていく", "feet.p.gentle": "ゆっくり、急がずに",
      "feet.b.feet": "足", "feet.b.knees": "膝", "feet.b.pelvis": "骨盤", "feet.b.chest": "胸", "feet.b.crown": "頭頂",
      "feet.h.vert": "垂直——下から上へ",
      "feet.g.cog": "重心はどこ？", "feet.h.cog": "前、後ろ、中央——そのままに",
      "feet.w.in": "ふつうに吸って…", "feet.w.out": "…ゆっくり吐く", "feet.h.open": "目を開けて",
      "feet.w.after": "足。地面。ここ。", "feet.h.after": "足が少しはっきり感じられる？小さく静かな変化、それが結果。",
      "feet.s.was": "はじめ——{a}", "feet.s.now": "いま——{b}", "feet.s.heavy": "重かったのは{f}",
      "feet.done": "完了",
    },
    ko: {
      "rite.zazemlenie-stopy": "발로 땅에 닿기", "feet.kicker": "살아 있는 이야기 · 몸",
      "feet.vs.sub": "얕은 물에 선다. 어디가 땅에 닿는지 느낀다.",
      "feet.vs.how": "맨발이나 얇은 신발로 서서, 발은 골반 너비, 무릎은 부드럽게. 앉아도 된다 — 발바닥 전체를 바닥에.",
      "feet.vs.soles": "물 아래에 당신의 발자국이 있다. 닿는 점이 차례로 밝아진다: 뒤꿈치, 바깥 가장자리, 앞꿈치, 발가락. 느꼈다면 — 물을 만져.",
      "feet.vs.sway": "그다음 휴대폰을 가슴에 대고 천천히 흔들어: 무게의 빛이 발자국 위로 당신을 따라간다.",
      "feet.vs.eyes": "눈을 감아도 된다: 소리와 진동이 이끌고, 화면 어디를 만져도 된다.",
      "feet.vs.stop": "어지러우면 — 가운데서 멈추고, 눈을 뜨고, 바닥을 봐. 균형이 불안하면 — 앉아서, 흔들지 말고.",
      "feet.start": "물에 들어가기",
      "feet.q.where": "지금 어디에 있어?", "feet.q.head": "머릿속", "feet.q.body": "몸 안", "feet.q.tap": "하늘이나 물을 만져",
      "feet.w.enter": "발은 바닥에", "feet.h.enter1": "발은 골반 너비, 무릎은 부드럽게", "feet.h.enter2": "평범한 날숨 두 번",
      "feet.g.heel": "뒤꿈치", "feet.h.heel": "뒤꿈치가 바닥에 닿는 곳",
      "feet.g.edge": "바깥 가장자리", "feet.h.edge": "발 가장자리 — 뒤꿈치에서 새끼발가락까지",
      "feet.g.ball": "앞꿈치", "feet.h.ball": "발가락 아래 넓은 부분",
      "feet.g.toes": "발가락", "feet.h.toes": "하나씩",
      "feet.p.feel": "느꼈다면 — 물을 만져", "feet.p.felt": "여기",
      "feet.g.heavy": "어느 발이 더 무거워?", "feet.h.heavy": "그쪽을 만져", "feet.p.left": "왼발", "feet.p.right": "오른발", "feet.p.even": "같음",
      "feet.g.temp": "발밑의 바닥", "feet.h.temp": "차가운지, 따뜻한지, 무덤덤한지 — 그냥 알아차려",
      "feet.g.press": "압력이 짙은 곳은?", "feet.h.press": "그 점들을 만져; 희미한 곳은 두고",
      "feet.g.chest": "휴대폰을 가슴에", "feet.h.chest": "가만히 서 — 중심을 찾을게", "feet.h.nochest": "무게는 내가 이끌게; 손가락으로 이끌어도 돼",
      "feet.g.fwd": "앞으로 흔들어", "feet.h.fwd": "무게가 앞꿈치로",
      "feet.g.back": "뒤로", "feet.h.back": "무게는 뒤꿈치에",
      "feet.g.left": "왼쪽으로", "feet.h.left": "무게는 왼발 바깥 가장자리에",
      "feet.g.right": "오른쪽으로", "feet.h.right": "무게는 오른발 바깥 가장자리에",
      "feet.g.center": "가운데로", "feet.h.center": "두 발에 고르게", "feet.p.found": "중심",
      "feet.p.sensor": "빛이 몸을 따라간다", "feet.p.gentle": "천천히, 급하지 않게",
      "feet.b.feet": "발", "feet.b.knees": "무릎", "feet.b.pelvis": "골반", "feet.b.chest": "가슴", "feet.b.crown": "정수리",
      "feet.h.vert": "수직 — 아래에서 위로",
      "feet.g.cog": "무게중심은 어디?", "feet.h.cog": "앞, 뒤, 가운데 — 있는 그대로",
      "feet.w.in": "평범하게 들이쉬고…", "feet.w.out": "…천천히 내쉬어", "feet.h.open": "눈을 떠",
      "feet.w.after": "발. 땅. 여기.", "feet.h.after": "발이 조금 더 또렷하게 느껴져? 작고 조용한 변화가 결과야.",
      "feet.s.was": "처음엔 — {a}", "feet.s.now": "지금은 — {b}", "feet.s.heavy": "더 무거웠던 쪽: {f}",
      "feet.done": "완료",
    },
  };
  const I = window.DSMi18n;
  if (I && I.extend) Object.keys(WORDS).forEach((l) => I.extend(l, WORDS[l]));

  const CSS = `
  .rite-feet .rite-center { top: 13%; }
  .rite-feet .rite-word { font-family: var(--serif); font-size: clamp(32px, 9.4vw, 50px); line-height: 1.1; margin-top: 0; letter-spacing: .01em; }
  .rite-feet .rite-hint { font-size: clamp(16px, 4.4vw, 19px); max-width: 19em; margin-top: 12px; }
  .rite-feet .feet-sub { margin-top: 10px; font-size: 13px; letter-spacing: .14em; text-transform: lowercase; color: var(--ink-faint); text-shadow: var(--shadow-text); min-height: 1.3em; }
  .feet-cv { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
  .feet-cv.glow { mix-blend-mode: screen; }
  .feet-ask { position: fixed; left: 50%; transform: translateX(-50%); z-index: 2; pointer-events: none; font-family: var(--serif); font-size: clamp(19px, 5.4vw, 24px);
    color: var(--ink); text-shadow: var(--shadow-text); letter-spacing: .02em; white-space: nowrap; transition: opacity 1.2s, filter 1.2s, transform 1.2s; }
  .feet-ask.off { opacity: 0 !important; filter: blur(6px) !important; }
  .feet-ask.pick { transform: translateX(-50%) scale(1.08); }
  .feet-ask.fade { opacity: .28; filter: blur(2px); }
  .feet-ask .u { position: absolute; left: 0; right: 0; top: 100%; transform: scaleY(-1); opacity: .2; filter: blur(1.4px); -webkit-mask-image: linear-gradient(to top, rgba(0,0,0,.9), transparent 75%); mask-image: linear-gradient(to top, rgba(0,0,0,.9), transparent 75%); }
  .feet-sum { margin-top: 14px; font-size: 13.5px; letter-spacing: .06em; color: var(--ink-faint); text-shadow: var(--shadow-text); line-height: 1.6; }`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const V = window.DSMVoice;
    const TT = window.DSMTouch;
    const history = ls.get("dsm_feet_v1", []);
    const demo = Number(ls.get("dsm_feet_demo", 0)) || 0; // recording aid: total seconds of the story
    let alive = true, ended = false, phase = "setup", clock = 0, e = 0, starting = false;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    let plan = null, step = null, stepI = -1, stepT = 0, before = null, after = null, heavier = null;
    let colH = 0, chopBase = 0.6, warmth = 0, still = 0.5, roots = 0, column = 0, mirror = 0, fade = 1;
    const felt = {};       // point kind → touches
    const marked = new Set(); // point indices (per foot) touched as «dense»
    const cop = { x: 0, y: 0, tx: 0, ty: 0 }; // centre of pressure: x −1 left … +1 right, y −1 heels … +1 balls
    let drag = null, dragT = 0;

    if (!document.getElementById("feet-css")) {
      const st = document.createElement("style");
      st.id = "feet-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-whm", "rite-feet");
    scr.insertAdjacentHTML("beforeend", `
      <div class="whm-top layer">
        <div class="whm-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="rite-center" style="opacity:0">
        <div class="rite-word"></div>
        <div class="rite-hint"></div>
        <div class="feet-sub"></div>
        <div class="feet-sum"></div>
      </div>
      <div class="run-foot layer whm-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { word: $(".rite-word"), hint: $(".rite-hint"), sub: $(".feet-sub"), sum: $(".feet-sum"), top: $(".whm-round"), ctl: $(".ctl"), center: $(".rite-center"), verses: $(".whm-verses") };
    $(".rite-x").addEventListener("click", () => leave(false));

    /* two layers over the water: the wet dents of the footprints (normal) and the light under the water (screen) */
    const shadeCv = document.createElement("canvas");
    shadeCv.className = "feet-cv";
    const glowCv = document.createElement("canvas");
    glowCv.className = "feet-cv glow";
    document.body.appendChild(shadeCv);
    document.body.appendChild(glowCv);
    const sx = shadeCv.getContext("2d"), gx = glowCv.getContext("2d");
    let dpr = 1, cw = 0, ch = 0;
    function fit() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = innerWidth; ch = innerHeight;
      [shadeCv, glowCv].forEach((c) => { c.width = Math.round(cw * dpr); c.height = Math.round(ch * dpr); });
      layout();
    }
    // two answers to «where are you now»: one hangs in the sky, one lies on the water
    const askHead = document.createElement("div"), askBody = document.createElement("div");
    askHead.className = "feet-ask off"; askBody.className = "feet-ask off";
    document.body.appendChild(askHead); document.body.appendChild(askBody);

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
    const stoneTap = (mass, haptic) => { if (TT && TT.tap) TT.tap("stone", { mass, size: mass, level: 0.8, haptic, silent: !soundOn() }); else SN.haptic(haptic || "light"); };
    const waterTap = (size, haptic) => { if (TT && TT.tap) TT.tap("water", { size, level: 0.6, haptic, silent: !soundOn() }); else SN.haptic(haptic || "soft"); };

    /* ---------------- the opening: lines out of the water (as in Wim Hof), the 0–10, one stone */
    if (!document.getElementById("whm-wave-svg")) {
      document.body.insertAdjacentHTML("beforeend", `<svg id="whm-wave-svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="whm-wave" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence id="whm-wave-t" type="fractalNoise" baseFrequency="0.008 0.06" numOctaves="1" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    }
    let verseEls = [], rose = new WeakSet(), autoRise = null, userTouched = false;
    function renderVerses() {
      const v = (cls, html) => `<div class="wv ${cls}">${html}</div>`;
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || t("feet.kicker")))}</div><h1>${esc(typo(t("rite." + ID)))}</h1><p class="wv-sub">${esc(typo(t("feet.vs.sub")))}</p><p class="wv-scrollhint">${esc(typo(t("whm.vs.scroll")))}<i>↓</i></p>`)}
        ${v("", `<p>${esc(typo(t("feet.vs.how")))}</p>`)}
        ${v("", `<p>${esc(typo(t("feet.vs.soles")))}</p>`)}
        ${v("", `<p>${esc(typo(t("feet.vs.sway")))}</p>`)}
        ${v("", `<p class="wv-quiet">${esc(typo(t("feet.vs.eyes")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(t("feet.vs.stop")))}</p>`)}
        ${v("wv-noise", `<p>${esc(typo(t("whm.vs.noise")))}</p><div class="wv-scale"></div>`)}`;
      ui.verses.querySelectorAll(".wv").forEach((box) => {
        const a = document.createElement("div");
        a.className = "wv-a";
        while (box.firstChild) a.appendChild(box.firstChild);
        box.appendChild(a);
        const u = document.createElement("div");
        u.className = "wv-u";
        u.setAttribute("aria-hidden", "true");
        a.childNodes.forEach((n) => { if (n.nodeType === 1 && !n.classList.contains("wv-scale")) u.appendChild(n.cloneNode(true)); });
        box.appendChild(u);
      });
      const noise = ui.verses.querySelector(".wv-scale");
      if (ctx.waterScale) ctx.waterScale(noise, noiseVal, (val) => { noiseVal = val; });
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

    /* ---------------- the footprints on the lake bed: you look down at your own feet in the shallows */
    const feet = []; // [{side, pts:[{x,z,r,el,k,s,u}], outline:[[x,z]...]}]
    let rootSet = [];
    function layout() {
      feet.length = 0;
      const H = ch || innerHeight, Wd = cw || innerWidth;
      const hy = W.horizonY();
      const yHeel = Math.max(hy + 70, H * 0.865), yToe = Math.max(hy + 46, H * 0.735);
      const c0 = W.screenToWater(Wd / 2, yHeel), c1 = W.screenToWater(Wd / 2, yToe);
      if (!c0 || !c1) return;
      const L = Math.abs(c1[1] - c0[1]);
      const span = Math.min(Wd, H * 0.62);
      const e0 = W.screenToWater(Wd / 2 + span * 0.17, yHeel);
      const half = e0 ? Math.abs(e0[0] - c0[0]) : L * 0.5;
      const fw = Math.min(L * 0.48, half * 1.05); // foot width
      for (const side of [-1, 1]) {
        const ox = c0[0] + side * half, oz = c0[1];
        const toe = side * -0.06; // feet turn out a little
        const at = (u, s) => {
          // s: −1 inner … +1 outer → lateral world offset; the foot is a bit narrower at the heel
          const w = fw * (0.36 + 0.14 * Math.sin(Math.PI * clamp01(u * 1.1)) + 0.12 * u);
          const lx = s * w * side;
          const lz = u * L;
          return [ox + lx + lz * toe, oz + lz];
        };
        const pts = PTS.map((p, i) => { const q = at(p.u, p.s); return { i, k: p.k, s: p.s, u: p.u, x: q[0], z: q[1], r: p.r * fw, el: p.el, lit: 0, flare: 0, load: 0, mark: 0 }; });
        const outline = [];
        for (let a = 0; a <= 28; a++) { const u = a / 28; outline.push(at(u * 0.97 + 0.02, 1.05)); }
        for (let a = 28; a >= 0; a--) { const u = a / 28; outline.push(at(u * 0.97 + 0.02, -1.05 + 0.25 * Math.max(0, 0.6 - Math.abs(u - 0.55)))); }
        feet.push({ side, pts, outline, ox, oz, L, fw, at });
      }
      growRoots();
    }
    // roots: thin warm threads from the heel and the ball, branching out into the bed, away from you
    function growRoots() {
      let seed = 1337;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      rootSet = [];
      for (const f of feet) {
        const starts = [f.pts[0], f.pts[3], f.pts[4], f.pts[1]];
        starts.forEach((p, si) => {
          const n = si === 0 ? 2 : 1;
          for (let j = 0; j < n; j++) {
            const ang = (f.side * (0.25 + rnd() * 0.9)) * (si === 0 ? (j - 1) * 0.9 + 0.6 * f.side : 1) + (rnd() - 0.5) * 0.6;
            branch(p.x, p.z, ang, f.L * (1.1 + rnd() * 0.9), 0, rnd, 0.06 + si * 0.05 + j * 0.04);
          }
        });
      }
      function branch(x, z, ang, len, depth, rnd, delay) {
        const seg = [];
        const steps = 16;
        let a = ang;
        for (let i = 0; i <= steps; i++) {
          seg.push([x, z]);
          a += (rnd() - 0.5) * 0.55 + Math.sin(i * 0.9 + depth) * 0.04;
          const d = len / steps;
          x += Math.sin(a) * d; z += Math.cos(a) * d * 1.25; // mostly away from you, toward the deep
        }
        rootSet.push({ seg, depth, delay, w: depth === 0 ? 1 : depth === 1 ? 0.6 : 0.35 });
        if (depth < 2) {
          const k = depth === 0 ? 2 : rnd() < 0.5 ? 1 : 0;
          for (let b = 0; b < k; b++) {
            const at = 4 + Math.floor(rnd() * 9);
            const p = seg[at];
            branch(p[0], p[1], a + (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.6), len * (0.45 + rnd() * 0.25), depth + 1, rnd, delay + (at / steps) * 0.5);
          }
        }
      }
    }
    function proj(x, z) { return W.waterToScreen(x, 0, z); }

    /* ---------------- pressure: how much each point carries, from the centre of pressure */
    function loads() {
      const lr = clamp(cop.x, -1, 1), fb = clamp(cop.y, -1, 1);
      const heavyBias = heavier === "L" ? -0.12 : heavier === "R" ? 0.12 : 0;
      for (const f of feet) {
        const footShare = clamp01(0.5 + 0.5 * (lr + heavyBias) * f.side * 1.15);
        for (const p of f.pts) {
          const along = p.u < 0.3 ? (1 - fb) * 0.5 : p.u > 0.65 ? (1 + fb) * 0.5 : 0.5 + (p.u - 0.5) * fb;
          const lateral = clamp01(0.55 + 0.55 * lr * f.side * p.s);
          p.load = clamp01(footShare * 2 * along * (0.5 + lateral) * 0.9);
        }
      }
    }

    /* ---------------- the plan: steps fitted into the time there is */
    const motionLikely = () => Boolean((window.DeviceMotionEvent && ("ontouchstart" in window || navigator.maxTouchPoints > 0)) || (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.Accelerometer));
    function makePlan() {
      const total = demo || (ctx.stepSec ? clamp(ctx.stepSec, 120, 420) : 180);
      const S = [
        { ph: "enter", key: "enter", w: 20 },
        { ph: "soles", key: "heel", w: 9 }, { ph: "soles", key: "edge", w: 9 }, { ph: "soles", key: "ball", w: 9 }, { ph: "soles", key: "toes", w: 9 },
        { ph: "soles", key: "heavy", w: 9 }, { ph: "soles", key: "temp", w: 7 }, { ph: "soles", key: "press", w: 10 },
        { ph: "sway", key: "chest", w: 8 }, { ph: "sway", key: "fwd", w: 11 }, { ph: "sway", key: "back", w: 11 },
        { ph: "sway", key: "left", w: 10 }, { ph: "sway", key: "right", w: 10 }, { ph: "sway", key: "center", w: 10 },
        { ph: "vert", key: "rise", w: 16 }, { ph: "vert", key: "cog", w: 7 }, { ph: "vert", key: "breath", w: 13 },
      ];
      const sum = S.reduce((a, s) => a + s.w, 0);
      let at = 0;
      S.forEach((s) => { s.sec = (s.w / sum) * total; s.start = at; at += s.sec; });
      return { total, steps: S };
    }

    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      askMotion();
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      AMB.duck(0.3);
      plan = makePlan();
      chopBase = Math.min(0.55, W.params.chopT != null ? W.params.chopT : 0.55);
      ctx.track("feet_start", { sec: Math.round(plan.total) });
      setTimeout(() => {
        if (!alive) return;
        ui.center.style.opacity = "1";
        phase = "run"; e = 0;
        nextStep();
        waterTap(0.6, "soft");
        bowl(196, 1.2, 0.026);
      }, 900);
    }

    function nextStep() {
      stepI++;
      if (stepI >= plan.steps.length) return toAfter();
      step = plan.steps[stepI]; stepT = 0;
      const k = step.key;
      surface(ui.sub, "");
      const soleN = SOLE.indexOf(k);
      if (k === "enter") {
        ui.top.textContent = "";
        surface(ui.word, t("feet.q.where"));
        surface(ui.hint, t("feet.q.tap"));
        showAsk(true);
      } else if (soleN >= 0) {
        if (soleN === 0) showAsk(false);
        ui.top.textContent = `${soleN + 1} · 4`;
        surface(ui.word, t(`feet.g.${k}`));
        surface(ui.hint, t(`feet.h.${k}`));
        if (soleN === 0) surface(ui.sub, t("feet.p.feel"));
        lightKind(k);
        say(t(`feet.g.${k}`));
      } else if (k === "heavy") {
        ui.top.textContent = "";
        surface(ui.word, t("feet.g.heavy"));
        surface(ui.hint, t("feet.h.heavy"));
        stoneTap(0.5, "medium");
      } else if (k === "temp") {
        surface(ui.word, t("feet.g.temp"));
        surface(ui.hint, t("feet.h.temp"));
      } else if (k === "press") {
        surface(ui.word, t("feet.g.press"));
        surface(ui.hint, t("feet.h.press"));
      } else if (k === "chest") {
        sensorOn = Boolean(M.ok);
        surface(ui.word, sensorOn ? t("feet.g.chest") : t("feet.g.center"));
        surface(ui.hint, sensorOn ? t("feet.h.chest") : t("feet.h.nochest"));
        calib = { n: 0, g: [0, 0, 0] };
        bowl(262, 0.9, 0.02);
      } else if (["fwd", "back", "left", "right", "center"].includes(k)) {
        surface(ui.word, t(`feet.g.${k}`));
        surface(ui.hint, t(`feet.h.${k}`));
        if (k === "fwd") surface(ui.sub, sensorOn && g0 ? t("feet.p.sensor") : t("feet.p.gentle"));
        reached = false;
        if (k === "center") { found = false; }
        say(t(`feet.g.${k}`));
        waterTap(0.35, "soft");
      } else if (k === "rise") {
        ui.top.textContent = "";
        surface(ui.word, t("feet.b.feet"));
        surface(ui.hint, t("feet.h.vert"));
        bodyI = 0;
        bowl(196, 1.4, 0.024);
      } else if (k === "cog") {
        surface(ui.word, t("feet.g.cog"));
        surface(ui.hint, t("feet.h.cog"));
      } else if (k === "breath") {
        surface(ui.word, t("feet.w.in"));
        surface(ui.hint, "");
        breath(true, 4, 0.42);
        breathOut = false;
      }
    }
    function lightKind(k) {
      for (const f of feet) f.pts.forEach((p, j) => { if (p.k === k) setTimeout(() => { if (!alive) return; p.flare = 1; W.ripple(p.x, p.z, 0.3); }, (f.side > 0 ? 160 : 0) + j * 40); });
      const kk = SOLE.indexOf(k);
      bowl(392 * Math.pow(2, kk / 6), 0.9, 0.016);
      stoneTap(0.35 + kk * 0.1, "soft");
    }

    function showAsk(on) {
      const hy = W.horizonY();
      if (on) {
        askHead.innerHTML = `${esc(t("feet.q.head"))}`;
        askBody.innerHTML = `${esc(t("feet.q.body"))}<span class="u" aria-hidden="true">${esc(t("feet.q.body"))}</span>`;
        askHead.style.top = `${clamp(hy - innerHeight * 0.07, innerHeight * 0.26, innerHeight * 0.5)}px`;
        askBody.style.top = `${Math.min(innerHeight * 0.6, hy + innerHeight * 0.12)}px`;
        askHead.className = "feet-ask"; askBody.className = "feet-ask";
      } else {
        askHead.classList.add("off"); askBody.classList.add("off");
      }
    }
    function answer(where) {
      const el = where === "head" ? askHead : askBody, other = where === "head" ? askBody : askHead;
      el.classList.add("pick"); other.classList.add("fade");
      setTimeout(() => { if (alive) showAsk(false); }, phase === "after" ? 700 : 1500);
      if (phase === "after") {
        after = where;
        setTimeout(() => { if (alive) summary(); }, 1300);
        save();
      } else before = where;
      SN.haptic("select");
      bowl(where === "body" ? 262 : 392, 0.8, 0.018);
    }

    function toAfter() {
      if (phase === "after") return;
      phase = "after"; e = 0; step = null;
      AMB.duck(0.2);
      ui.top.textContent = "";
      surface(ui.word, t("feet.w.after"));
      surface(ui.hint, t("feet.h.after"));
      surface(ui.sub, "");
      bowl(196, 1.6, 0.03);
      ctx.track("feet_done", { sensor: Boolean(g0), felt: Object.keys(felt).length, marked: marked.size });
      setTimeout(() => {
        if (!alive) return;
        surface(ui.hint, t("feet.q.tap"));
        surface(ui.word, t("feet.q.where"));
        showAsk(true);
        askOpen = true;
      }, 5200);
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 655, w: 150, h: 86, mineral: "jade", label: ctx.doneLabel || t("feet.done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
      save();
    }
    let askOpen = false, saved = null;
    function summary() {
      const word = (w) => t(w === "head" ? "feet.q.head" : "feet.q.body");
      const lines = [];
      if (before) lines.push(t("feet.s.was", { a: word(before) }));
      if (after) lines.push(t("feet.s.now", { b: word(after) }));
      if (heavier) lines.push(t("feet.s.heavy", { f: t(heavier === "L" ? "feet.p.left" : heavier === "R" ? "feet.p.right" : "feet.p.even") }));
      ui.sum.innerHTML = lines.map((l) => esc(l)).join("<br>");
      surface(ui.word, t("feet.w.after"));
      surface(ui.hint, "");
    }
    function save() {
      const rec = { ts: saved ? saved.ts : Date.now(), sec: Math.round(plan ? plan.total : 0), before, after, heavier, felt: Object.keys(felt).length, marked: marked.size, sensor: Boolean(g0) };
      if (saved) history[history.length - 1] = rec; else history.push(rec);
      saved = rec;
      ls.set("dsm_feet_v1", history.slice(-40));
    }

    /* ---------------- the finger: an answer, «I feel it», the heavier side, the dense points, leading the weight */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".whm-top, .whm-foot, .stone, button, a, input, .whm-verses");
    let pid = null;
    const onDown = (ev) => {
      if (!alive || skip(ev) || pid != null || phase === "setup") return;
      pid = ev.pointerId;
      const x = ev.clientX, y = ev.clientY, hy = W.horizonY();
      const wp = W.screenToWater(x, Math.max(y, hy + 14));
      if ((step && step.key === "enter" && !before) || (phase === "after" && askOpen && !after)) {
        const mid = (askHead.getBoundingClientRect().bottom + askBody.getBoundingClientRect().top) / 2;
        const where = y < Math.max(hy, mid) ? "head" : "body";
        answer(where);
        if (where === "body" && wp) W.ripple(wp[0], wp[1], 0.6);
        if (phase === "after") askOpen = false;
        return;
      }
      if (wp) W.ripple(wp[0], wp[1], 0.35);
      if (!step) return;
      const k = step.key;
      if (SOLE.includes(k)) {
        felt[k] = (felt[k] || 0) + 1;
        for (const f of feet) f.pts.forEach((p) => { if (p.k === k) { p.flare = 1.4; p.lit = Math.min(1.3, p.lit + 0.25); W.ripple(p.x, p.z, 0.45); } });
        stoneTap(0.45, "light");
        if (felt[k] === 1) surface(ui.sub, t("feet.p.felt"));
      } else if (k === "heavy") {
        heavier = x < innerWidth * 0.42 ? "L" : x > innerWidth * 0.58 ? "R" : "E";
        surface(ui.sub, t(heavier === "L" ? "feet.p.left" : heavier === "R" ? "feet.p.right" : "feet.p.even"));
        for (const f of feet) if ((heavier === "L" && f.side < 0) || (heavier === "R" && f.side > 0) || heavier === "E") f.pts.forEach((p) => { p.flare = 1; W.ripple(p.x, p.z, 0.5); });
        stoneTap(0.85, "heavy");
      } else if (k === "press") {
        // the nearest point of contact (on screen) becomes «dense»
        let best = null, bd = 1e9;
        for (const f of feet) for (const p of f.pts) {
          const q = proj(p.x, p.z);
          if (!q) continue;
          const d = Math.hypot(q[0] - x, q[1] - y);
          if (d < bd) { bd = d; best = { f, p }; }
        }
        if (best && bd < Math.max(70, innerWidth * 0.16)) {
          const id = `${best.f.side}:${best.p.i}`;
          marked.add(id);
          best.p.mark = 1; best.p.flare = 1.5;
          W.ripple(best.p.x, best.p.z, 0.7);
          stoneTap(0.7, "medium");
        }
      } else if (step.ph === "sway") {
        drag = { x, y, x0: cop.x, y0: cop.y };
        dragT = 1.5;
      }
    };
    const onMove = (ev) => {
      if (ev.pointerId !== pid || !drag) return;
      const s = Math.min(innerWidth, innerHeight) * 0.32;
      cop.tx = clamp(drag.x0 + (ev.clientX - drag.x) / s, -1, 1);
      cop.ty = clamp(drag.y0 - (ev.clientY - drag.y) / s, -1, 1);
      dragT = 1.5;
    };
    const onUp = (ev) => { if (ev.pointerId !== pid) return; pid = null; drag = null; };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    document.documentElement.dataset.riteTap = "1";

    /* ---------------- the body sways, the phone at the chest feels gravity turn by a few degrees.
     * The axes are learned from the person's own first lean forward and to the side, so it works whatever way
     * the phone is held (and whatever sign convention the platform uses). */
    let motionAsked = false, sensorOn = false, calib = null, g0 = null, fAx = null, lAx = null, fBest = 0, lBest = 0;
    let reached = false, found = false, bodyI = 0, breathOut = false;
    const M = { ok: false, g: null, d: [0, 0, 0], jitter: 0 };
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
      const n = Math.hypot(x, y, z);
      if (n < 4 || n > 16) return; // a bump or a fall, not a lean
      const v = [x / n, y / n, z / n];
      if (!M.g) M.g = v.slice();
      const k = 0.07;
      const prev = M.g.slice();
      for (let i = 0; i < 3; i++) M.g[i] += (v[i] - M.g[i]) * k;
      M.jitter = M.jitter * 0.95 + Math.hypot(M.g[0] - prev[0], M.g[1] - prev[1], M.g[2] - prev[2]) * 20 * 0.05;
      M.ok = true;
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
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const norm = (a) => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
    const FULL = 0.085; // ≈ 5° of lean at the chest = the weight fully on the balls / heels / an edge
    function sensorCop() {
      if (!g0 || !M.g) return null;
      const d = [M.g[0] - g0[0], M.g[1] - g0[1], M.g[2] - g0[2]];
      const k = step ? step.key : "";
      const mag = Math.hypot(d[0], d[1], d[2]);
      // learn: the first clear lean during «forward» is forward; during «left»/«right», the part across it is sideways
      if (k === "fwd" && mag > 0.03 && mag > fBest) { fBest = mag; fAx = norm(d); }
      if ((k === "left" || k === "right") && fAx) {
        const p = dot(d, fAx);
        const r = [d[0] - p * fAx[0], d[1] - p * fAx[1], d[2] - p * fAx[2]];
        const m = Math.hypot(r[0], r[1], r[2]);
        if (m > 0.03 && m > lBest) { lBest = m; const n = norm(r); lAx = k === "left" ? n : [-n[0], -n[1], -n[2]]; }
      }
      return { y: fAx ? clamp(dot(d, fAx) / FULL, -1.2, 1.2) : null, x: lAx ? clamp(-dot(d, lAx) / FULL, -1.2, 1.2) : null };
    }
    // where the guidance would put the weight at this moment (a slow, natural sway)
    function guideCop(k, u) {
      const s = ease(clamp01(u * 1.6)) * (1 - 0.35 * ease(clamp01((u - 0.7) / 0.3)));
      if (k === "fwd") return [0, 0.85 * s];
      if (k === "back") return [0, -0.85 * s];
      if (k === "left") return [-0.85 * s, 0];
      if (k === "right") return [0.85 * s, 0];
      return [0, 0];
    }

    let paused = false;
    const onVis = () => { paused = document.hidden; };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", fit);

    /* ---------------- per-frame nature */
    let tickT = 0, rippleT = 0;
    const frame = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      clock += dt;
      if (phase === "setup") { styleVerses(dt); W.set("chop", 0.3); draw(dt); return; }
      if (paused) return;
      if (phase !== "after") ctx.addTime(dt);
      e += dt;
      if (step) { stepT += dt; if (stepT >= step.sec) { nextStep(); } }
      const k = step ? step.key : "";
      const u = step ? clamp01(stepT / step.sec) : 1;

      // stillness of the phone grows the roots; the roots also grow with the practice itself
      const quiet = M.ok ? clamp01(1 - M.jitter * 1.5) : 0.6;
      still += (quiet - still) * (1 - Math.exp(-dt * 0.8));
      if (phase === "run" && step && step.ph !== "enter") roots = Math.min(1, roots + dt / (plan.total * 0.85) * (0.6 + 0.8 * still));

      // the centre of pressure: the body (sensor), the finger, or the guidance
      if (k === "chest" && M.g) {
        if (stepT > step.sec * 0.35) { calib.n++; for (let i = 0; i < 3; i++) calib.g[i] += M.g[i]; }
        if (stepT + dt >= step.sec && calib.n > 5) { g0 = norm(calib.g); SN.haptic("select"); }
      }
      let tx = 0, ty = 0;
      if (step && step.ph === "sway") {
        const gc = guideCop(k, u);
        tx = gc[0]; ty = gc[1];
        const sc = sensorCop();
        if (sc) { if (sc.y != null) ty = sc.y; if (sc.x != null) tx = sc.x; else if (k === "fwd" || k === "back") tx = 0; }
      } else if (step && step.ph === "vert") {
        const sc = sensorCop();
        if (sc && sc.y != null) { ty = sc.y * 0.8; tx = sc.x != null ? sc.x * 0.8 : 0; }
      }
      if (dragT > 0) { dragT -= dt; tx = cop.tx; ty = cop.ty; } else { cop.tx = tx; cop.ty = ty; }
      cop.x += (tx - cop.x) * (1 - Math.exp(-dt * 3));
      cop.y += (ty - cop.y) * (1 - Math.exp(-dt * 3));
      loads();

      if (step && step.ph === "sway") {
        const off = Math.hypot(cop.x, cop.y);
        // the weight presses: ticks at the loaded points, firmer the further you lean
        tickT -= dt;
        if (tickT <= 0 && k !== "chest") {
          tickT = lerp(0.9, 0.4, clamp01(off));
          SN.haptic(off < 0.3 ? "soft" : off < 0.7 ? "light" : "medium");
        }
        rippleT -= dt;
        if (rippleT <= 0 && off > 0.25) {
          rippleT = 1.1;
          for (const f of feet) for (const p of f.pts) if (p.load > 0.75) W.ripple(p.x, p.z, 0.18 + 0.25 * p.load);
        }
        if (!reached && off > 0.7 && k !== "center" && k !== "chest") { reached = true; stoneTap(0.9, "heavy"); bowl(147, 1.1, 0.018); }
        if (k === "center" && !found && u > 0.25 && off < 0.15) { found = true; surface(ui.sub, t("feet.p.found")); bowl(262, 1.4, 0.022); SN.haptic("success"); }
      }

      if (k === "rise") {
        column = Math.max(column, ease(u));
        const bi = Math.min(BODY.length - 1, Math.floor(u * BODY.length * 1.05));
        if (bi > bodyI) { bodyI = bi; surface(ui.word, t(`feet.b.${BODY[bi]}`)); bowl(196 * Math.pow(2, bi / 5), 1.2, 0.016); SN.haptic("soft"); }
      }
      if (k === "breath") {
        if (!breathOut && u > 0.3) { breathOut = true; surface(ui.word, t("feet.w.out")); breath(false, 7, 0.46); }
        if (u > 0.85 && ui.hint.dataset.t !== t("feet.h.open")) surface(ui.hint, t("feet.h.open"));
        mirror = Math.max(mirror, ease(u));
      }
      if (phase === "after") { column = Math.max(0.35, column - dt * 0.12); mirror = 1; roots = Math.max(roots, 0.9); }

      // the lake: calmer as attention moves into the feet, a mirror at the end; warm light where the feet stand
      const calm = phase === "after" ? 1 : clamp01(e / plan.total);
      W.set("chop", lerp(chopBase, 0.04, Math.max(calm * 0.8, mirror)));
      W.set("wind", lerp(0.22, 0.02, Math.max(calm, mirror)));
      warmth += ((step && step.ph !== "enter") || phase === "after" ? 1 : 0.3) * dt * 0.4;
      warmth = Math.min(1, warmth);
      const cool = k === "temp" ? 0.6 : 0;
      W.set("tint", cool ? [0.94, 0.98, 1.05, 0.06] : [1.08, 1.0, 0.9, 0.04 + 0.06 * warmth]);
      if (feet.length) {
        const f0 = feet[0];
        W.set("band", [f0.oz + f0.L * 0.5, f0.L * (0.9 + column), 0.18 + 0.25 * warmth + 0.3 * column, 0]);
        W.set("bandX", [0, f0.fw * 4 + column * 2, 1, 0]);
      }
      draw(dt);
    };

    /* ---------------- drawing: dents of the footprints, light of the contact points, roots, the vertical */
    function ellipseAt(c, x, z, r, el) {
      const q = proj(x, z);
      if (!q) return null;
      const qx = proj(x + r, z), qz = proj(x, z + r * el);
      if (!qx || !qz) return null;
      return { x: q[0], y: q[1], rx: Math.max(1, Math.abs(qx[0] - q[0])), ry: Math.max(0.6, Math.abs(qz[1] - q[1])) };
    }
    function blob(c, E, rgb, a, grow = 1) {
      c.save();
      c.translate(E.x, E.y);
      c.scale(E.rx * grow, E.ry * grow);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, `rgba(${rgb},${a})`);
      g.addColorStop(0.45, `rgba(${rgb},${a * 0.45})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    function draw(dt) {
      if (!feet.length) { if (W.horizonY() > 0) layout(); if (!feet.length) return; }
      sx.setTransform(dpr, 0, 0, dpr, 0, 0); gx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sx.clearRect(0, 0, cw, ch); gx.clearRect(0, 0, cw, ch);
      const show = phase === "setup" ? 0.0 : clamp01(e / 3);
      if (phase === "setup" && !starting) return;
      fade = show;
      const wob = (z) => Math.sin(clock * 1.3 + z * 7) * 0.8; // refraction wobble under the water
      // 1 — the wet dents in the sand, seen through the water
      for (const f of feet) {
        sx.save();
        sx.beginPath();
        f.outline.forEach((pt, i) => { const q = proj(pt[0], pt[1]); if (!q) return; if (i) sx.lineTo(q[0] + wob(pt[1]), q[1]); else sx.moveTo(q[0] + wob(pt[1]), q[1]); });
        sx.closePath();
        sx.filter = "blur(7px)";
        sx.fillStyle = `rgba(4,14,20,${(0.11 * fade).toFixed(3)})`;
        sx.fill();
        sx.filter = "none";
        sx.restore();
        for (const p of f.pts) {
          const E = ellipseAt(sx, p.x, p.z, p.r * 1.05, p.el);
          if (E) { E.x += wob(p.z); blob(sx, E, "2,10,16", 0.3 * fade, 1.15); }
        }
      }
      // 2 — the light of contact: what attention has found, brighter where the weight lies
      gx.globalCompositeOperation = "lighter";
      const sway = step && (step.ph === "sway" || step.ph === "vert") || phase === "after";
      for (const f of feet) for (const p of f.pts) {
        p.flare = Math.max(0, p.flare - dt * 0.7);
        const attended = step && SOLE.indexOf(step.key) >= SOLE.indexOf(p.k) && SOLE.indexOf(step.key) >= 0;
        const target = (phase === "after" || sway || (step && step.ph === "soles" && !SOLE.includes(step.key))) ? 0.55 : attended ? 0.55 : 0;
        p.lit += (target + (felt[p.k] ? 0.12 : 0) - p.lit) * (1 - Math.exp(-dt * 1.4));
        const ld = sway ? p.load : 0.5;
        const a = clamp01((p.lit * (0.35 + 0.9 * ld) + p.flare * 0.6 + p.mark * 0.25) * fade);
        if (a < 0.01) continue;
        const E = ellipseAt(gx, p.x, p.z, p.r, p.el);
        if (!E) continue;
        E.x += wob(p.z);
        const hot = clamp01(ld * 1.1 + p.flare * 0.4);
        blob(gx, E, `${255},${Math.round(lerp(150, 214, hot))},${Math.round(lerp(80, 160, hot))}`, a * 0.5, 2.1 + p.flare * 0.7);
        blob(gx, E, "255,236,200", a * (0.4 + 0.5 * hot), 0.9);
      }
      // 3 — roots: warm threads into the bed, wavering with the water
      if (roots > 0.001) {
        gx.lineCap = "round";
        for (const R of rootSet) {
          const g = clamp01((roots - R.delay) / (1 - R.delay * 0.6));
          if (g <= 0) continue;
          const n = Math.max(2, Math.floor(R.seg.length * g));
          gx.beginPath();
          for (let i = 0; i < n; i++) {
            const pt = R.seg[i];
            const q = proj(pt[0], pt[1]);
            if (!q) continue;
            const x = q[0] + wob(pt[1]) * 1.4;
            if (i) gx.lineTo(x, q[1]); else gx.moveTo(x, q[1]);
          }
          const a = (0.045 + 0.06 * still) * fade * (0.6 + 0.4 * column);
          gx.strokeStyle = `rgba(255,178,104,${(a * R.w).toFixed(3)})`;
          gx.lineWidth = 5 * R.w;
          gx.stroke();
          gx.strokeStyle = `rgba(255,222,170,${(a * 2.4 * R.w).toFixed(3)})`;
          gx.lineWidth = 0.9 * R.w + 0.3;
          gx.stroke();
          // the growing tip glints
          if (g < 1) {
            const tip = R.seg[n - 1], q = proj(tip[0], tip[1]);
            if (q) blob(gx, { x: q[0], y: q[1], rx: 4 * R.w + 2, ry: 2.4 * R.w + 1.2 }, "255,230,190", 0.5 * fade, 1);
          }
        }
      }
      // 4 — the centre of pressure: a soft warm pool where your weight is
      if (sway && feet.length === 2) {
        const a0 = feet[0], a1 = feet[1];
        const mx = lerp(a0.ox, a1.ox, 0.5 + 0.5 * clamp(cop.x, -1.1, 1.1));
        const mz = a0.oz + a0.L * (0.45 + 0.35 * clamp(cop.y, -1.1, 1.1));
        const E = ellipseAt(gx, mx, mz, a0.fw * 0.9, 1);
        if (E) blob(gx, E, "255,196,130", 0.22 * fade, 1.4);
      }
      // 5 — the vertical: a thread of light from between the feet up through the body into the sky
      if (column > 0.001 && feet.length === 2) {
        const q = proj((feet[0].ox + feet[1].ox) / 2, feet[0].oz + feet[0].L * 0.45);
        if (q) {
          colH = Math.max(colH, column);
          const top = lerp(q[1], ch * 0.06, colH);
          const ca = fade * clamp01(column * 1.5);
          const gr = gx.createLinearGradient(0, q[1], 0, top);
          gr.addColorStop(0, `rgba(255,214,160,${0.5 * ca})`);
          gr.addColorStop(0.6, `rgba(255,236,210,${0.22 * ca})`);
          gr.addColorStop(1, "rgba(255,240,220,0)");
          gx.fillStyle = gr;
          const sway2 = Math.sin(clock * 0.6) * 1.2 + cop.x * 6;
          gx.beginPath();
          gx.moveTo(q[0] - 9, q[1]); gx.lineTo(q[0] + 9, q[1]); gx.lineTo(q[0] + sway2 + 1.5, top); gx.lineTo(q[0] + sway2 - 1.5, top); gx.closePath();
          gx.fill();
          gx.fillRect(q[0] - 0.8 + sway2 * 0.5, top, 1.6, q[1] - top);
          blob(gx, { x: q[0], y: q[1], rx: 26, ry: 9 }, "255,214,160", 0.35 * ca, 1);
        }
      }
      gx.globalCompositeOperation = "source-over";
    }
    W.onFrame(frame);

    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("devicemotion", onMotion);
      window.removeEventListener("resize", fit);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.dataset.riteTap = "";
      try { if (tgAcc) { tg.offEvent("accelerometerChanged", tgAcc); tg.Accelerometer.stop(); } } catch (_) {}
      shadeCv.remove(); glowCv.remove(); askHead.remove(); askBody.remove();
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
      if (phase === "after") save();
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }

    /* ---------------- the start */
    fit();
    mountVerses();
    const go = ctx.stoneEl({ seed: 654, w: 190, h: 92, mineral: "jade", label: t("feet.start"), cls: "main", fs: 16 });
    ui.ctl.appendChild(go);
    // iOS asks for motion access only inside the touch itself, so ask on the very first contact
    go.addEventListener("pointerup", askMotion, { once: true });
    go.addEventListener("touchend", askMotion, { once: true });
    ctx.liveStone(go, begin, { delay: 1.6 });
    window.__dsmFeet = { get phase() { return phase; }, get step() { return step && step.key; }, cop, M, get roots() { return roots; },
      lean(x, y, z) { feed(x, y, z); } };
    return { destroy: cleanup };
  });
})();
