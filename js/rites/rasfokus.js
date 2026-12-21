/* Rite: «Расфокус» (catalog: rasfokus) — «Блики расплываются».
 * A soft gaze through a uniform field: look, notice what appears, do not hold on to anything (ganzfeld-like viewing).
 *   open    — a few lines from the water, one stop-line, one stone «look». On a phone: «or lay the phone face down and look at
 *             your own wall or sky — I'll call you with a vibration».
 *   enter   — the eye lets go of sharpness: the whole place goes out of focus the way a real eye does, and every glint of
 *             the sun (moon, lights on the far shore) on the water opens into a soft round disc of light (defocus blur).
 *             The phone drives it: the stiller the hand, the deeper the defocus; a jolt brings sharpness back.
 *   observe — the field is almost uniform: discs drift very slowly, the water is glass, faint stationary patches sit at the
 *             edges. What appears is noticed and not chased. A touch anywhere (blind) = «my gaze stuck to something»:
 *             the world sharpens for a moment and lets go again. Patches at the edges may vanish from sight — that is the
 *             eye itself (Troxler fading), the words say so.
 *             Face down: the screen goes dark, the person looks at a real background; phase changes come as soft taps.
 *   exit    — one breath, the discs gather back into points, one light in the centre sharpens, two soft blinks, «look at one
 *             thing near you until it is sharp», what changed; time in the soft field; one stone.
 * Exit runs once. Journal on the device: dsm_rasf_v1. */
(function () {
  "use strict";
  const ID = "rasfokus";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  /* ---------- words (ru/en first-class; the rest hand-written; unknown → en) */
  const TX = {
    ru: {
      title: "Расфокус",
      open: ["Пять минут. Смотреть — и ни за что не держаться.", "Обопри локти: чем спокойнее телефон, тем мягче взгляд.", "Блики на воде расплывутся. Это и есть расфокус."],
      openShort: ["Мягкий взгляд сквозь воду. Ни за что не держаться."],
      openDown: "Можно и без экрана: положи телефон экраном вниз и смотри на стену или небо. Позову вибрацией.",
      safety: "Резь в глазах, головная боль или образы не отпускают — выходи и проморгайся.",
      begin: "Смотреть", done: "Готово",
      enter: "Сквозь", enterSub: ["смотри не на воду — сквозь неё", "блики расплываются сами", "центр и края — одинаково", "ни одна точка не главная"],
      jolt: "дрогнул — резкость вернулась. Отпусти снова",
      observe: "Поле",
      obs: ["что появляется — свет, пятна, лёгкое движение", "отмечай и не гонись", "мысли идут — взгляд остаётся на всём поле", "пятно у края пропало? это глаз, не экран", "не ищи образ ярче — просто смотри", "выдох чуть длиннее вдоха"],
      tapHint: "взгляд прилип к чему-то — коснись воды и отпусти",
      caught: "отпустил",
      down: "Телефон лежит. Смотри на свой фон — позову.",
      out: "Собери взгляд", outSub: "вдох… и медленный выдох", gather: "одна точка в центре — до резкости", blink: "проморгайся",
      look: "посмотри на один предмет рядом, пока он не станет резким", what: "что изменилось: глаза, пространство, границы тела?",
      resSub: "в мягком поле", resDown: (m) => `из них ${m} — без экрана`,
      resCaught: (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "раз" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "раза" : "раз"} заметил, что взгляд прилип, — и отпустил`,
      resNone: "взгляд держался мягко",
      last: (s) => `в прошлый раз — ${s}`,
    },
    en: {
      title: "Soft gaze",
      open: ["Five minutes. To look — and hold on to nothing.", "Rest your elbows: the stiller the phone, the softer the gaze.", "The glints on the water will blur. That is the soft gaze."],
      openShort: ["A soft gaze through the water. Hold on to nothing."],
      openDown: "Or without the screen: lay the phone face down and look at a wall or the sky. I'll call you with a vibration.",
      safety: "Eyes stinging, a headache, or images that won't let go — stop and blink.",
      begin: "Look", done: "Done",
      enter: "Through", enterSub: ["look not at the water — through it", "the glints blur by themselves", "the centre and the edges — the same", "no point is the main one"],
      jolt: "it moved — sharpness came back. Let go again",
      observe: "Field",
      obs: ["whatever appears — light, patches, a faint movement", "notice it, don't chase it", "thoughts come — the gaze stays with the whole field", "a patch at the edge vanished? that's the eye, not the screen", "don't look for a brighter image — just look", "the out-breath a little longer than the in-breath"],
      tapHint: "the gaze stuck to something — touch the water and let go",
      caught: "let go",
      down: "The phone is down. Look at your own background — I'll call you.",
      out: "Gather the gaze", outSub: "breathe in… and slowly out", gather: "one point in the centre — until it's sharp", blink: "blink",
      look: "look at one thing near you until it becomes sharp", what: "what changed: the eyes, the space, the edges of the body?",
      resSub: "in the soft field", resDown: (m) => `${m} of it without the screen`,
      resCaught: (n) => `${n} ${n === 1 ? "time" : "times"} you noticed the gaze stuck — and let go`,
      resNone: "the gaze stayed soft",
      last: (s) => `last time — ${s}`,
    },
    uk: {
      title: "Розфокус",
      open: ["П'ять хвилин. Дивитися — і ні за що не триматися.", "Обіпри лікті: що спокійніший телефон, то м'якший погляд.", "Відблиски на воді розпливуться. Це і є розфокус."],
      openShort: ["М'який погляд крізь воду. Ні за що не триматися."],
      openDown: "Можна й без екрана: поклади телефон екраном донизу й дивись на стіну чи небо. Покличу вібрацією.",
      safety: "Різь в очах, головний біль чи образи не відпускають — виходь і поморгай.",
      begin: "Дивитися", done: "Готово",
      enter: "Крізь", enterSub: ["дивись не на воду — крізь неї", "відблиски розпливаються самі", "центр і краї — однаково", "жодна точка не головна"],
      jolt: "здригнувся — різкість повернулась. Відпусти знову",
      observe: "Поле",
      obs: ["що з'являється — світло, плями, легкий рух", "помічай і не женись", "думки йдуть — погляд лишається на всьому полі", "пляма біля краю зникла? це око, не екран", "не шукай образ яскравіший — просто дивись", "видих трохи довший за вдих"],
      tapHint: "погляд прилип до чогось — торкнись води й відпусти",
      caught: "відпустив",
      down: "Телефон лежить. Дивись на свій фон — покличу.",
      out: "Збери погляд", outSub: "вдих… і повільний видих", gather: "одна точка в центрі — до різкості", blink: "поморгай",
      look: "подивись на один предмет поруч, доки він не стане різким", what: "що змінилося: очі, простір, межі тіла?",
      resSub: "у м'якому полі", resDown: (m) => `з них ${m} — без екрана`,
      resCaught: (n) => `${n} раз(и) помітив, що погляд прилип, — і відпустив`,
      resNone: "погляд тримався м'яко",
      last: (s) => `минулого разу — ${s}`,
    },
    es: {
      title: "Mirada suave",
      open: ["Cinco minutos. Mirar — sin aferrarse a nada.", "Apoya los codos: cuanto más quieto el teléfono, más suave la mirada.", "Los destellos del agua se desenfocarán. Eso es la mirada suave."],
      openShort: ["Una mirada suave a través del agua. Sin aferrarse a nada."],
      openDown: "O sin pantalla: deja el teléfono boca abajo y mira una pared o el cielo. Te llamaré con una vibración.",
      safety: "Si te pican los ojos, te duele la cabeza o las imágenes no se van — para y parpadea.",
      begin: "Mirar", done: "Listo",
      enter: "A través", enterSub: ["no mires el agua — mira a través de ella", "los destellos se desenfocan solos", "el centro y los bordes — igual", "ningún punto es el principal"],
      jolt: "se movió — volvió la nitidez. Suelta otra vez",
      observe: "Campo",
      obs: ["lo que aparezca — luz, manchas, un leve movimiento", "nótalo, no lo persigas", "llegan pensamientos — la mirada sigue en todo el campo", "¿desapareció una mancha del borde? es el ojo, no la pantalla", "no busques una imagen más brillante — solo mira", "la exhalación un poco más larga que la inhalación"],
      tapHint: "la mirada se pegó a algo — toca el agua y suelta",
      caught: "suelto",
      down: "El teléfono está boca abajo. Mira tu propio fondo — te llamaré.",
      out: "Recoge la mirada", outSub: "inhala… y exhala despacio", gather: "un punto en el centro — hasta que esté nítido", blink: "parpadea",
      look: "mira una cosa cerca de ti hasta que se vea nítida", what: "¿qué cambió: los ojos, el espacio, los límites del cuerpo?",
      resSub: "en el campo suave", resDown: (m) => `${m} de ello sin pantalla`,
      resCaught: (n) => `${n} ${n === 1 ? "vez" : "veces"} notaste que la mirada se pegó — y la soltaste`,
      resNone: "la mirada se mantuvo suave",
      last: (s) => `la última vez — ${s}`,
    },
    fr: {
      title: "Regard flou",
      open: ["Cinq minutes. Regarder — sans s'accrocher à rien.", "Appuie tes coudes : plus le téléphone est immobile, plus le regard est doux.", "Les reflets sur l'eau vont se flouter. C'est cela, le regard flou."],
      openShort: ["Un regard doux à travers l'eau. Ne s'accrocher à rien."],
      openDown: "Ou sans écran : pose le téléphone face contre la table et regarde un mur ou le ciel. Je t'appellerai par une vibration.",
      safety: "Yeux qui piquent, mal de tête, ou des images qui ne partent pas — arrête et cligne des yeux.",
      begin: "Regarder", done: "Fini",
      enter: "À travers", enterSub: ["ne regarde pas l'eau — regarde à travers", "les reflets se floutent d'eux-mêmes", "le centre et les bords — pareils", "aucun point n'est le principal"],
      jolt: "ça a bougé — la netteté est revenue. Relâche à nouveau",
      observe: "Champ",
      obs: ["ce qui apparaît — lumière, taches, un léger mouvement", "remarque-le, ne le poursuis pas", "les pensées viennent — le regard reste sur tout le champ", "une tache au bord a disparu ? c'est l'œil, pas l'écran", "ne cherche pas une image plus vive — regarde simplement", "l'expiration un peu plus longue que l'inspiration"],
      tapHint: "le regard s'est collé à quelque chose — touche l'eau et relâche",
      caught: "relâché",
      down: "Le téléphone est posé. Regarde ton propre fond — je t'appellerai.",
      out: "Rassemble le regard", outSub: "inspire… et expire lentement", gather: "un point au centre — jusqu'à ce qu'il soit net", blink: "cligne des yeux",
      look: "regarde une chose près de toi jusqu'à ce qu'elle soit nette", what: "qu'est-ce qui a changé : les yeux, l'espace, les limites du corps ?",
      resSub: "dans le champ doux", resDown: (m) => `dont ${m} sans écran`,
      resCaught: (n) => `${n} fois tu as remarqué que le regard s'était collé — et tu as relâché`,
      resNone: "le regard est resté doux",
      last: (s) => `la dernière fois — ${s}`,
    },
    de: {
      title: "Weicher Blick",
      open: ["Fünf Minuten. Schauen — und an nichts festhalten.", "Stütz die Ellbogen auf: je ruhiger das Handy, desto weicher der Blick.", "Die Lichtfunken auf dem Wasser verschwimmen. Das ist der weiche Blick."],
      openShort: ["Ein weicher Blick durch das Wasser. An nichts festhalten."],
      openDown: "Oder ohne Bildschirm: leg das Handy mit dem Display nach unten und schau auf eine Wand oder den Himmel. Ich rufe dich mit einer Vibration.",
      safety: "Brennende Augen, Kopfweh oder Bilder, die nicht loslassen — aufhören und blinzeln.",
      begin: "Schauen", done: "Fertig",
      enter: "Hindurch", enterSub: ["schau nicht aufs Wasser — hindurch", "die Funken verschwimmen von selbst", "Mitte und Ränder — gleich", "kein Punkt ist der wichtigste"],
      jolt: "es hat gewackelt — die Schärfe ist zurück. Wieder loslassen",
      observe: "Feld",
      obs: ["was auftaucht — Licht, Flecken, eine leichte Bewegung", "bemerken, nicht verfolgen", "Gedanken kommen — der Blick bleibt beim ganzen Feld", "ein Fleck am Rand ist verschwunden? das ist das Auge, nicht der Bildschirm", "such kein helleres Bild — schau einfach", "die Ausatmung etwas länger als die Einatmung"],
      tapHint: "der Blick ist an etwas hängen geblieben — tippe aufs Wasser und lass los",
      caught: "losgelassen",
      down: "Das Handy liegt. Schau auf deinen eigenen Hintergrund — ich rufe dich.",
      out: "Sammle den Blick", outSub: "einatmen… und langsam aus", gather: "ein Punkt in der Mitte — bis er scharf ist", blink: "blinzeln",
      look: "schau auf einen Gegenstand in deiner Nähe, bis er scharf wird", what: "was hat sich verändert: die Augen, der Raum, die Grenzen des Körpers?",
      resSub: "im weichen Feld", resDown: (m) => `davon ${m} ohne Bildschirm`,
      resCaught: (n) => `${n}-mal bemerkt, dass der Blick hängen blieb — und losgelassen`,
      resNone: "der Blick blieb weich",
      last: (s) => `letztes Mal — ${s}`,
    },
    th: {
      title: "มองแบบไม่โฟกัส",
      open: ["ห้านาที มอง และไม่ยึดอะไรไว้", "วางข้อศอกไว้ โทรศัพท์ยิ่งนิ่ง สายตายิ่งนุ่ม", "ประกายบนน้ำจะพร่าเลือน นั่นคือการมองแบบไม่โฟกัส"],
      openShort: ["มองผ่านน้ำอย่างนุ่มนวล ไม่ยึดอะไรไว้"],
      openDown: "หรือไม่ต้องใช้จอ คว่ำโทรศัพท์ลงแล้วมองผนังหรือท้องฟ้า จะเรียกด้วยการสั่น",
      safety: "แสบตา ปวดหัว หรือภาพไม่ยอมหายไป ให้หยุดแล้วกะพริบตา",
      begin: "มอง", done: "เสร็จ",
      enter: "มองผ่าน", enterSub: ["อย่ามองที่น้ำ มองผ่านมันไป", "ประกายพร่าเลือนไปเอง", "ตรงกลางและขอบ เท่ากัน", "ไม่มีจุดไหนสำคัญกว่า"],
      jolt: "ขยับแล้ว ความคมกลับมา ปล่อยอีกครั้ง",
      observe: "สนามภาพ",
      obs: ["อะไรปรากฏขึ้น แสง จุด การเคลื่อนไหวเบาๆ", "สังเกต แต่อย่าไล่ตาม", "ความคิดมา สายตายังอยู่กับทั้งสนามภาพ", "จุดที่ขอบหายไป? นั่นคือตา ไม่ใช่จอ", "อย่าหาภาพที่สว่างกว่า แค่มอง", "หายใจออกยาวกว่าหายใจเข้าเล็กน้อย"],
      tapHint: "สายตาไปติดกับอะไรบางอย่าง แตะน้ำแล้วปล่อย",
      caught: "ปล่อยแล้ว",
      down: "โทรศัพท์คว่ำอยู่ มองฉากของคุณเอง จะเรียกเมื่อถึงเวลา",
      out: "รวบสายตา", outSub: "หายใจเข้า… และหายใจออกช้าๆ", gather: "จุดเดียวตรงกลาง จนคมชัด", blink: "กะพริบตา",
      look: "มองสิ่งของใกล้ตัวหนึ่งชิ้น จนมันคมชัด", what: "อะไรเปลี่ยนไป ตา พื้นที่ ขอบเขตของร่างกาย?",
      resSub: "ในสนามภาพนุ่มนวล", resDown: (m) => `ในนั้น ${m} ไม่ได้ใช้จอ`,
      resCaught: (n) => `${n} ครั้งที่สังเกตว่าสายตาติด แล้วปล่อย`,
      resNone: "สายตานุ่มนวลตลอด",
      last: (s) => `ครั้งก่อน — ${s}`,
    },
    vi: {
      title: "Mắt thả lỏng",
      open: ["Năm phút. Nhìn — và không bám vào gì cả.", "Tì khuỷu tay: điện thoại càng yên, ánh nhìn càng mềm.", "Những đốm sáng trên mặt nước sẽ nhòe đi. Đó chính là thả lỏng mắt."],
      openShort: ["Ánh nhìn mềm xuyên qua mặt nước. Không bám vào gì."],
      openDown: "Hoặc không cần màn hình: úp điện thoại xuống và nhìn bức tường hay bầu trời. Mình sẽ gọi bằng rung.",
      safety: "Mắt cay, đau đầu hoặc hình ảnh không chịu tan — dừng lại và chớp mắt.",
      begin: "Nhìn", done: "Xong",
      enter: "Xuyên qua", enterSub: ["đừng nhìn vào nước — nhìn xuyên qua nó", "những đốm sáng tự nhòe đi", "giữa và rìa — như nhau", "không điểm nào là chính"],
      jolt: "rung rồi — độ nét quay lại. Buông lần nữa",
      observe: "Trường nhìn",
      obs: ["điều gì hiện ra — ánh sáng, vệt, chuyển động nhẹ", "ghi nhận, đừng đuổi theo", "suy nghĩ đến — ánh nhìn vẫn ở cả trường nhìn", "vệt ở rìa biến mất? đó là mắt, không phải màn hình", "đừng tìm hình ảnh rõ hơn — chỉ nhìn thôi", "thở ra dài hơn hít vào một chút"],
      tapHint: "ánh nhìn dính vào thứ gì đó — chạm vào nước và buông",
      caught: "đã buông",
      down: "Điện thoại đang úp. Nhìn nền của bạn — mình sẽ gọi.",
      out: "Gom ánh nhìn", outSub: "hít vào… và thở ra chậm", gather: "một điểm ở giữa — đến khi rõ nét", blink: "chớp mắt",
      look: "nhìn một vật gần bạn cho đến khi nó rõ nét", what: "điều gì đã thay đổi: đôi mắt, không gian, ranh giới cơ thể?",
      resSub: "trong trường nhìn mềm", resDown: (m) => `trong đó ${m} không cần màn hình`,
      resCaught: (n) => `${n} lần nhận ra ánh nhìn bị dính — và buông ra`,
      resNone: "ánh nhìn vẫn mềm",
      last: (s) => `lần trước — ${s}`,
    },
  };
  const I = window.DSMi18n;
  if (I && I.extend) Object.keys(TX).forEach((l) => I.extend(l, { [`rite.${ID}`]: TX[l].title }));

  const CSS = `
  .rf-blur, .rf-veil, .rf-light, .rf-lid, .rf-dark { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; }
  .rf-blur { z-index: 1; }
  .rf-veil { z-index: 1; }
  .rf-light { z-index: 2; }
  .rf-lid { z-index: 5; opacity: 0; background: linear-gradient(180deg, rgba(4,6,9,.97) 0%, rgba(4,6,9,.97) 46%, rgba(4,6,9,0) 50%, rgba(4,6,9,.97) 54%, rgba(4,6,9,.97) 100%); }
  .rf-dark { z-index: 6; background: #000; opacity: 0; transition: opacity 1.4s ease; }
  .rf-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 3; padding: 0 22px; transition: opacity 1.6s ease; }
  .rf-word { font-family: var(--serif); font-size: clamp(40px, 12vw, 64px); font-weight: 400; letter-spacing: .01em; line-height: 1.05; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .rf-sub { margin-top: 10px; font-size: 16px; line-height: 1.35; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .rf-hint { margin-top: 8px; font-size: 13.5px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .rf-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .rf-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .rf-line.safe { font-family: inherit; font-size: 13px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.62)); }
  .rite-rasf .rf-top { position: relative; z-index: 7; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-rasf .rf-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .rite-rasf .rf-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; gap: 14px; align-items: flex-end; pointer-events: none; }
  .rite-rasf .rf-foot > * { pointer-events: auto; }`;

  /* ---------- the light on the water: glints that open into discs when the eye lets go of focus.
   * A real eye out of focus turns every small bright point into a soft round blur circle whose size grows with the
   * defocus and whose brightness spreads over its area — that is what is drawn, nothing more. */
  function Light(cv, W) {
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
    const day = () => (W.daylight ? W.daylight() : 0.6);
    const night0 = day() < 0.3;
    const rnd = (() => { let s = 1337 + Math.floor(Date.now() / 86400000); return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
    const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 1.15;
    // glints on the path of the sun (moon at night): depth v (0 = horizon, 1 = near), lateral offset, twinkle
    const glints = [];
    const nG = night0 ? 26 : 44;
    for (let i = 0; i < nG; i++) glints.push({ v: Math.pow(rnd(), 1.35), off: gauss(), ph: rnd() * 6.28, sp: 0.6 + rnd() * 1.6, s: 0.7 + rnd() * 0.6, b: 0.55 + rnd() * 0.45, wph: rnd() * 6.28 });
    // lights on the far shore (dusk and night): warm, steady, at the horizon
    const shore = [];
    if (day() < 0.6) {
      const n = 6 + Math.floor(rnd() * 5);
      for (let i = 0; i < n; i++) shore.push({ x: 0.06 + rnd() * 0.88, dy: -1 - rnd() * 3, s: 0.8 + rnd() * 0.5, b: 0.5 + rnd() * 0.5, warm: rnd(), ph: rnd() * 6.28 });
    }
    // stationary soft patches at the edges (only in the open field) — to fade from sight when the gaze is steady
    const patches = [{ x: 0.1, y: 0.34, r: 0.3, c: [255, 214, 176] }, { x: 0.9, y: 0.58, r: 0.26, c: [176, 206, 255] }, { x: 0.18, y: 0.84, r: 0.22, c: [214, 236, 210] }];
    let tm = 0;

    const pathX = () => {
      const fu = W._frameU;
      const dir = fu ? (day() > 0.3 ? fu.sun : fu.moon) : null;
      if (dir && dir[2] > 0.05) {
        const p = W.worldToScreen ? W.worldToScreen(dir[0] * 1000, (W.params.camH || 1.5) + Math.max(dir[1], 0.02) * 1000, dir[2] * 1000) : null;
        if (p && isFinite(p[0])) return clamp(p[0], w * 0.18, w * 0.82);
      }
      return w * 0.5;
    };

    function disc(x, y, r, a, col) {
      if (a <= 0.004 || r <= 0) return;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      if (r < 3) {
        gr.addColorStop(0, `rgba(${col},${a})`);
        gr.addColorStop(1, `rgba(${col},0)`);
      } else {
        // a blur circle: flat-ish body, a slightly brighter rim, a soft edge
        gr.addColorStop(0, `rgba(${col},${a * 0.62})`);
        gr.addColorStop(0.7, `rgba(${col},${a * 0.72})`);
        gr.addColorStop(0.88, `rgba(${col},${a * 0.9})`);
        gr.addColorStop(1, `rgba(${col},0)`);
      }
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }

    /** D: defocus 0..1, still: 0..1 (how glassy the water is), vis: overall visibility, field: edge patches 0..1 */
    function step(dt, D, still, vis, field) {
      tm += dt * lerp(1, 0.22, still);
      g.clearRect(0, 0, w, h);
      if (vis <= 0.01) return;
      const dk = day();
      const hy = W.horizonY();
      const m = Math.min(w, h);
      const R = clamp(m * 0.075, 18, 54);
      const eD = ease(D);
      if (field > 0.01) {
        g.globalCompositeOperation = "source-over";
        for (const p of patches) {
          const r = p.r * m * 1.1;
          const a = field * vis * (dk > 0.4 ? 0.09 : 0.06);
          const gr = g.createRadialGradient(p.x * w, p.y * h, 0, p.x * w, p.y * h, r);
          gr.addColorStop(0, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${a})`);
          gr.addColorStop(1, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},0)`);
          g.fillStyle = gr;
          g.fillRect(p.x * w - r, p.y * h - r, r * 2, r * 2);
        }
      }
      g.globalCompositeOperation = "lighter";
      const px = pathX();
      const gCol = dk > 0.3 ? "255,243,222" : "214,226,255";
      const gGain = dk > 0.3 ? 0.9 : 0.55;
      for (const q of glints) {
        const y = hy + 3 + Math.pow(q.v, 1.5) * (h - hy - 3);
        if (y > h + R) continue;
        const x = px + (q.off + 0.12 * Math.sin(q.wph + tm * 0.05)) * (0.025 + 0.2 * q.v) * w;
        const tw = Math.pow(0.5 + 0.5 * Math.sin(q.ph + tm * q.sp * 3), lerp(7, 2, eD));
        const I = q.b * (0.2 + 0.8 * tw) * gGain * vis;
        const near = 0.55 + 0.9 * q.v; // nearer water blurs into bigger circles
        const r = lerp(1.1 + q.v * 1.3, R * q.s * near, eD);
        // brightness spreads over the area, but the eye still sees the disc (the floor keeps it visible)
        const a = I * lerp(1, 0.2 + 0.2 / (1 + r * 0.02), eD);
        disc(x, y, r, Math.min(0.95, a), gCol);
      }
      for (const s of shore) {
        const x = s.x * w, y = hy + s.dy;
        const fl = 0.85 + 0.15 * Math.sin(s.ph + tm * 0.7);
        const col = s.warm > 0.3 ? "255,196,128" : "236,228,210";
        const r = lerp(1.4, R * 0.8 * s.s, eD);
        disc(x, y, r, Math.min(0.9, s.b * fl * vis * (1 - dk * 0.6) * lerp(1, 0.34, eD)), col);
        // its reflection: a short column on the water, blurring into a taller disc
        disc(x, y + 6 + eD * R * 0.4, lerp(1.2, R * 0.55 * s.s, eD), Math.min(0.6, s.b * 0.45 * vis * (1 - dk * 0.6) * lerp(1, 0.3, eD)), col);
      }
      g.globalCompositeOperation = "source-over";
    }
    return { step, destroy() { removeEventListener("resize", fit); g.clearRect(0, 0, w, h); } };
  }

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_rasf_v1", []);
    const cfg = Object.assign({ seen: false }, ls.get("dsm_rasf_cfg", {}));
    const inProgram = Boolean(ctx.stepSec);
    const phone = matchMedia && matchMedia("(pointer: coarse)").matches;
    // the original: 1 min entering + 3 min observing + 1 min exit = 300 s; a program step scales it
    const plan = (() => {
      const total = Math.max(90, ctx.stepSec || 300);
      const exit = clamp(total * 0.2, 30, 60);
      const enter = clamp(total * 0.2, 25, 60);
      return { enter, observe: total - enter - exit - (inProgram ? 2 : 0), exit };
    })();
    let alive = true, ended = false, phase = "open", e = 0, pe = 0;
    let D = 0, vis = 0, still = 0, field = 0, dip = 0, line = -1, caught = 0, jolts = 0, lastTap = -9, lastJolt = -9;
    let softSec = 0, downSec = 0, down = false, downT = 0, upT = 0, exitWait = 0, exitGo = false, tapHinted = false;
    let lastO = null, rate = 0, steady = 1;
    const offs = [];
    const chop0 = W.params.chopT != null ? W.params.chopT : W.params.chop;
    const mist0 = W.params.mistT != null ? W.params.mistT : W.params.mist;

    if (!document.getElementById("rasf-css")) {
      const st = document.createElement("style");
      st.id = "rasf-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-rasf");
    scr.insertAdjacentHTML("beforeend", `
      <div class="rf-top layer">
        <div class="rf-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="rf-center"><div class="rf-word"></div><div class="rf-sub"></div><div class="rf-hint"></div></div>
      <div class="rf-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { word: $(".rf-word"), sub: $(".rf-sub"), hint: $(".rf-hint"), center: $(".rf-center"), foot: $(".rf-foot") };
    $(".rite-x").addEventListener("click", () => end(false));

    const blur = document.createElement("div");
    blur.className = "rf-blur";
    const veil = document.createElement("div");
    veil.className = "rf-veil";
    const lightCv = document.createElement("canvas");
    lightCv.className = "rf-light";
    const lid = document.createElement("div");
    lid.className = "rf-lid";
    const dark = document.createElement("div");
    dark.className = "rf-dark";
    [blur, veil, lightCv, lid, dark].forEach((el) => document.body.appendChild(el));
    const light = Light(lightCv, W);
    offs.push(() => { light.destroy(); [blur, veil, lightCv, lid, dark].forEach((el) => el.remove()); });

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const day = () => (W.daylight ? W.daylight() : 0.6);
    const placeCenter = () => { ui.center.style.top = `${Math.max(64, Math.min(innerHeight * 0.16, W.horizonY() - 190))}px`; };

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
    function rise(text, o = {}) {
      const el = document.createElement("div");
      el.className = `rf-line ${o.cls || ""}`;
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
      const el = ctx.stoneEl({ seed: o.seed || 930 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStones = () => { ui.foot.innerHTML = ""; };

    /* ---------- the eye out of focus: real blur of the whole place + a milky evenness (the field becomes uniform) */
    let lastBlur = -1, lastVeil = "";
    function paintFocus(k) {
      const m = Math.min(innerWidth, innerHeight);
      const maxB = clamp(m * 0.046, 12, 28);
      const b = Math.round(ease(k) * maxB * 2) / 2;
      if (b !== lastBlur) {
        lastBlur = b;
        blur.style.backdropFilter = blur.style.webkitBackdropFilter = b <= 0 ? "none" : `blur(${b}px)`;
      }
      const dk = day();
      const c = dk > 0.4 ? [Math.round(lerp(120, 206, dk)), Math.round(lerp(132, 214, dk)), Math.round(lerp(146, 222, dk))] : [14, 20, 30];
      const a = (ease(k) * (dk > 0.4 ? 0.26 : 0.32)).toFixed(3);
      const bg = a < 0.005 ? "none" : `rgba(${c[0]},${c[1]},${c[2]},${a})`;
      if (bg !== lastVeil) { lastVeil = bg; veil.style.background = bg; }
    }

    /* ---------- the one light in the centre for gathering the gaze at the end */
    const LIGHT = [0, 0.32, 30];
    function showLight(k) {
      W.set("fly", [LIGHT[0], LIGHT[1], LIGHT[2], k]);
      W.params.flyCol = [1, 0.84, 0.6];
      W.set("orb", [LIGHT[0], LIGHT[1], LIGHT[2], 0.14]);
      W.set("orbCol", [1, 0.8, 0.55, k * (0.5 + (1 - day()) * 0.8)]);
    }

    /* ---------- how still the phone is, and whether it lies face down */
    function readSensors(dt) {
      if (!SN || !SN.hasMotion) { steady = 1; return; }
      const o = [SN.roll || 0, SN.pitch || 0, SN.heading != null ? (SN.heading * Math.PI) / 180 : 0];
      if (lastO) {
        let dh = o[2] - lastO[2];
        if (dh > Math.PI) dh -= 2 * Math.PI; else if (dh < -Math.PI) dh += 2 * Math.PI;
        const v = (Math.abs(o[0] - lastO[0]) + Math.abs(o[1] - lastO[1]) + Math.abs(dh)) / Math.max(dt, 0.008);
        rate = rate * 0.88 + v * 0.12;
      }
      lastO = o;
      steady = 1 - clamp01((rate - 0.07) / 0.45);
      // the back camera looking at the ceiling = the screen faces the table
      const el = SN.elev || 0;
      if (el > 1.15) { downT += dt; upT = 0; } else if (el < 0.85) { upT += dt; downT = 0; }
    }

    function setDown(v) {
      if (down === v) return;
      down = v;
      dark.style.opacity = v ? "1" : "0";
      if (v) {
        SN.haptic("medium");
        if (soundOn()) AC.playCue(196, 0.9, 0.018);
        surface(ui.hint, T.down);
      } else {
        SN.haptic("soft");
        if (ui.hint.dataset.t === T.down) surface(ui.hint, "");
        if (phase === "exit") exitGo = true;
      }
    }
    // soft call while the phone lies face down: a phase changed
    function call(n) {
      if (!down) return;
      for (let i = 0; i < n; i++) later(i * 0.7, () => { SN.haptic("medium"); if (soundOn()) AC.playCue(i ? 330 : 262, 0.8, 0.02); });
    }

    /* ---------- flow */
    let openEls = [];
    function openRite() {
      placeCenter();
      W.set("chop", Math.min(chop0, 0.5));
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
      let tN = 0.3 + lines.length * every;
      if (phone && !inProgram) { later(tN, () => put(T.openDown, { cls: "small", ripple: false })); tN += every; }
      later(tN, () => put(T.safety, { cls: "safe", ripple: false }));
      later(Math.min(tN + 0.6, inProgram ? 2.4 : 99), () => {
        stone(T.begin, () => {
          clearStones();
          cfg.seen = true;
          ls.set("dsm_rasf_cfg", cfg);
          try { if (SN && SN.enable) SN.enable(); } catch (_) {}
          openEls.forEach((el, i) => setTimeout(() => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove()), i * 110));
          openEls = [];
          later(0.8, startEnter);
        }, { mineral: "jade" });
      });
      if (soundOn() && AC.playBreath) later(0.6, () => AC.playBreath({ inhale: false, dur: 4.5, level: 0.3, warmth: 0.6 }));
    }

    function startEnter() {
      phase = "enter"; pe = 0; line = -1;
      clearStones();
      openEls.forEach((el) => el.remove());
      openEls = [];
      AMB.duck(0.4);
      placeCenter();
      surface(ui.word, T.enter);
      if (soundOn() && AC.playBreath) AC.playBreath({ inhale: false, dur: 6, level: 0.26, warmth: 0.55 });
      SN.haptic("soft");
    }

    function startObserve() {
      if (phase === "observe") return;
      phase = "observe"; pe = 0; line = -1;
      call(1);
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive || phase !== "observe") return;
        placeCenter();
        line = -1;
        surface(ui.word, T.observe);
      });
      SN.haptic("light");
    }

    function startExit() {
      if (phase === "exit") return;
      phase = "exit"; pe = 0; exitWait = 0;
      exitGo = !down;
      call(2);
      blowAll([ui.word, ui.sub, ui.hint]).then(() => { if (alive) ui.center.style.opacity = "1"; });
    }
    // the exit runs on the screen; while the phone lies face down it waits (and calls again), then goes on anyway
    let ex = -1;
    function exitStep(dt) {
      if (!exitGo) {
        exitWait += dt;
        if (exitWait > 9 && exitWait - dt <= 9) call(2);
        if (exitWait > 22) { exitGo = true; setDown(false); }
        return;
      }
      ex += dt;
      if (ex < 0) ex = 0;
      const E = plan.exit;
      const at = (s) => ex >= s && ex - dt < s;
      if (at(0)) {
        placeCenter();
        surface(ui.word, T.out);
        later(0.6, () => surface(ui.sub, T.outSub));
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 4, level: 0.34 }); later(4.2, () => AC.playBreath({ inhale: false, dur: 6, level: 0.32 })); }
        SN.breathPulse && SN.breathPulse("in", 4);
      }
      const tGather = Math.min(10, E * 0.22), tBlink = E * 0.5, tLook = E * 0.62, tRes = Math.max(tLook + 6, E - 9);
      if (at(tGather)) { surface(ui.sub, T.gather); showLight(1); SN.haptic("soft"); }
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
      if (at(tLook)) { showLight(0); surface(ui.sub, T.look); later(Math.min(5, (tRes - tLook) * 0.6), () => surface(ui.hint, T.what)); }
      if (at(tRes)) finale();
      // the discs gather back into points
      if (ex >= tGather) D = Math.max(0, D - dt / Math.max(4, tBlink - tGather));
    }

    function finale() {
      const prev = history.length ? history[history.length - 1] : null;
      const soft = Math.round(softSec);
      history.push({ at: Date.now(), soft, caught, jolts, down: Math.round(downSec), sec: Math.round(e) });
      ls.set("dsm_rasf_v1", history.slice(-30));
      if (ctx.track) ctx.track("rasfokus_done", { soft, caught, jolts, down: Math.round(downSec) });
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive) return;
        surface(ui.word, mmss(soft));
        surface(ui.sub, downSec >= 20 ? `${T.resSub} · ${T.resDown(mmss(downSec))}` : T.resSub);
        later(0.8, () => surface(ui.hint, caught > 0 ? T.resCaught(caught) : T.resNone));
        if (prev && prev.soft) later(3.2, () => surface(ui.hint, T.last(mmss(prev.soft))));
        later(1.2, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
      });
    }

    /* ---------- «my gaze stuck» — a touch anywhere (blind): sharpness flickers back, then lets go again */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".rf-top, .rf-foot, .stone, button, a, input");
    function stuck() {
      if (phase !== "enter" && phase !== "observe") return;
      if (e - lastTap < 0.8) return;
      lastTap = e;
      caught++;
      dip = 1;
      const wp = W.screenToWater(innerWidth / 2, W.horizonY() + innerHeight * 0.2);
      if (wp) W.ripple(wp[0], wp[1], 0.35);
      if (soundOn() && AC.playStone) AC.playStone({ size: 0.45, ring: 0.7, soft: 1, gain: 0.018 });
      SN.haptic("soft");
      surface(ui.hint, T.caught);
      later(2.6, () => { if (ui.hint.dataset.t === T.caught) surface(ui.hint, ""); });
    }
    const pdown = (ev) => { if (!alive || skip(ev)) return; stuck(); };
    const key = (ev) => { if ((ev.code === "Space" || ev.key === " " || ev.key === "Enter") && (phase === "enter" || phase === "observe")) { ev.preventDefault(); stuck(); } };
    window.addEventListener("pointerdown", pdown, true);
    window.addEventListener("keydown", key);
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => {
      window.removeEventListener("pointerdown", pdown, true);
      window.removeEventListener("keydown", key);
      document.documentElement.dataset.riteTap = "";
    });

    /* ---------- frame */
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt; pe += dt;
      ctx.addTime(dt);
      readSensors(dt);
      if (phase === "enter" || phase === "observe") {
        if (!down && downT > 1.0) setDown(true);
        else if (down && upT > 0.4) setDown(false);
      } else if (phase === "exit" && down && upT > 0.4) setDown(false);
      if (down) downSec += dt;
      const moving = SN && SN.hasMotion && steady < 0.25 && !down;
      if (phase === "open") {
        vis = Math.min(0.5, vis + dt * 0.3);
      } else if (phase === "enter") {
        vis = Math.min(1, vis + dt * 0.5);
        // the stiller the hand, the faster the eye lets go of sharpness; a jolt brings it back
        if (down) D = Math.min(1, D + dt / plan.enter * 1.4);
        else if (moving) {
          D = Math.max(0, D - dt * 0.5);
          if (e - lastJolt > 4 && D < 0.8) { lastJolt = e; jolts++; surface(ui.hint, T.jolt); }
        } else D = Math.min(1, D + (dt / plan.enter) * (0.45 + 0.85 * steady));
        if (ui.hint.dataset.t === T.jolt && e - lastJolt > 3.5) surface(ui.hint, "");
        const L = T.enterSub;
        const li = Math.min(L.length - 1, Math.floor((pe / plan.enter) * L.length));
        if (li !== line) { line = li; surface(ui.sub, L[li]); }
        if (pe > plan.enter) startObserve();
      } else if (phase === "observe") {
        vis = 1;
        field = Math.min(1, field + dt / 8);
        if (down) D = 1;
        else if (moving) {
          D = Math.max(0, D - dt * 0.6);
          if (e - lastJolt > 4 && D < 0.75) { lastJolt = e; jolts++; surface(ui.hint, T.jolt); }
        } else D = Math.min(1, D + dt * 0.12 * (0.4 + 0.6 * steady));
        if (ui.hint.dataset.t === T.jolt && e - lastJolt > 3.5) surface(ui.hint, "");
        const L = T.obs;
        const li = Math.min(L.length - 1, Math.floor((pe / plan.observe) * L.length));
        if (li !== line) { line = li; surface(ui.sub, L[li]); }
        if (!tapHinted && pe > 9 && !down) { tapHinted = true; surface(ui.hint, T.tapHint); later(7, () => { if (ui.hint.dataset.t === T.tapHint) surface(ui.hint, ""); }); }
        // the words step back so the field can be even
        ui.center.style.opacity = pe > 7 ? "0.45" : "1";
        if (pe > plan.observe) startExit();
      } else if (phase === "exit") {
        field = Math.max(0, field - dt / 3);
        exitStep(dt);
      }
      if ((phase === "enter" || phase === "observe") && (down || D > 0.6)) softSec += dt;
      dip = Math.max(0, dip - dt / 2.8);
      const Dv = D * (1 - 0.7 * ease(dip));
      still = clamp01(Math.max(Dv, phase === "exit" ? 0.6 : 0));
      W.set("chop", lerp(Math.min(chop0, 0.5), 0.1, still));
      W.set("mist", lerp(mist0, Math.max(mist0, 0.4), Dv));
      AMB.duck(lerp(0.3, 0.42, Dv));
      paintFocus(Dv);
      light.step(dt, Dv, still, vis, field);
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".rf-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", chop0);
      W.set("mist", mist0);
      W.set("fly", [0, 1.1, 6, 0]);
      W.set("orb", [0, 1.15, 8.5, 0.35]);
      W.set("tint", [1, 1, 1, 0]);
      W.set("orbCol", [1, 0.86, 0.66, 0]);
      AMB.duck(0.3);
      ctx.restoreWeather();
    }
    function end(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed));
    }

    // a debug hook for checks (no UI): jump the story, fake the face-down phone
    window.__rasf = {
      phase: () => phase, D: () => D, caught: () => caught, soft: () => softSec,
      skip: (p) => ({ enter: startEnter, observe: startObserve, exit: startExit })[p](),
      down: (v) => { downT = v ? 2 : 0; upT = v ? 0 : 1; },
      setD: (v) => { D = v; },
    };
    offs.push(() => { delete window.__rasf; });

    openRite();
    return { destroy: cleanup };
  });
})();
