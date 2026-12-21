/* Rite: «5-4-3-2-1: заземление через пять чувств» (catalog: 5-4-3-2-1) — «Шторм стихает».
 * Grounding (CBT for trauma, DBT distress tolerance): attention is pulled out of the inner alarm loop by naming
 * what the senses actually receive, counting down 5 → 1. The scene makes the inner storm literal and lets each
 * sense bring the place back, so the screen needs almost no looking:
 *   enter  — the water is rough, mist hides the far shore, the wind is up (the inner storm); feet on the floor, one breath;
 *   see 5  — every thing seen and named is a touch anywhere on the water: a small light comes alive on the water,
 *            near to far, and the mist thins by a fifth (seeing clearly = the fog lifts);
 *   touch 4 — every skin sensation sets a smooth wet stone into the shallows where the finger is: heavy, quiet tick;
 *            the waves flatten with each stone (weight and pressure anchor);
 *   hear 3 — the nature soundscape goes almost silent so the real room is heard; every sound sends an echo ring
 *            across the water, near / middle / far; the wind drops;
 *   smell 2 — a slow inhale through the nose (soft breath sound) and a water lily opens on the water;
 *   taste 1 — one drop falls into the water and the lake becomes a mirror.
 *   exit   — «I see, feel, hear — all of this is here»; one slow breath; one stone «done»; the end runs once.
 * Empty channels are a result too: after a while a quiet «next» stone appears, and later the scene moves on by itself
 * (eyes-closed friendly). Touch counts on contact, so it works blind; Space/Enter on a laptop.
 * Journal on the device: dsm_g5_v1 (counts per sense, seconds). */
(function () {
  "use strict";
  const ID = "5-4-3-2-1";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };

  /* ---------- words: ru and en in full; others hand-written and short; unknown → en */
  const TX = {
    ru: {
      open: ["Когда уносит внутрь, обратно возвращают чувства.", "Пять, четыре, три, два, одно — от глаз до языка.", "Нашёл — назови про себя с деталью и коснись воды. Можно не глядя."],
      openShort: ["Нашёл — назови с деталью и коснись воды."],
      begin: "Начать", next: "Дальше", done: "Готово",
      feet: "Стопы на пол.", feetSub: "Давление и тепло опоры под подошвами.", breath: "Один обычный вдох… и выдох.",
      s: {
        see: { w: "вижу", sub: "пять вещей вокруг — от близкого к дальнему", hint: "форму, цвет, свет и тень", ex: ["не «лампа», а «белая лампа с тёплым светом»", "рукав, край стола, окно, дерево, небо"] },
        touch: { w: "чувствую кожей", sub: "четыре ощущения", hint: "тепло или прохлада, давление, вес", ex: ["ткань на коленях, воздух на лице", "потри ладони — отметь тепло"] },
        hear: { w: "слышу", sub: "три звука: ближний, средний, дальний", hint: "природа стихнет — слушай вокруг", ex: ["своё дыхание, гул, машина за окном", "не ищи важных — отмечай то, что уже звучит"] },
        smell: { w: "чую", sub: "два запаха", hint: "вдохни носом, медленно", ex: ["воздух в комнате, кофе, мыло", "поднеси запястье к носу и вдохни у кожи"] },
        taste: { w: "вкус", sub: "одно ощущение во рту", hint: "коснись воды — упадёт капля", ex: ["остаток кофе, сухость, прохлада вдоха", "проведи языком по нёбу"] },
      },
      enough: "сколько нашлось — столько и есть", empty: "пустой канал — тоже результат",
      out1: "Я вижу, чувствую, слышу.", out2: "Всё это — здесь и сейчас.", outBreath: "медленный вдох носом… длинный выдох ртом",
      here: "здесь", took: (s) => `вернулся за ${fmtRu(s)}`,
    },
    en: {
      open: ["When you get carried inward, the senses bring you back.", "Five, four, three, two, one — from the eyes to the tongue.", "Found one? Name it to yourself with a detail and touch the water. No need to look."],
      openShort: ["Found one? Name it with a detail and touch the water."],
      begin: "Begin", next: "Next", done: "Done",
      feet: "Feet on the floor.", feetSub: "The pressure and warmth of the ground under your soles.", breath: "One ordinary breath in… and out.",
      s: {
        see: { w: "I see", sub: "five things around you — near to far", hint: "shape, colour, light and shadow", ex: ["not “a lamp” but “a white lamp with warm light”", "a sleeve, the table edge, a window, a tree, the sky"] },
        touch: { w: "I feel", sub: "four sensations on the skin", hint: "warm or cool, pressure, weight", ex: ["fabric on your knees, air on your face", "rub your palms — notice the warmth"] },
        hear: { w: "I hear", sub: "three sounds: near, middle, far", hint: "nature goes quiet — listen around you", ex: ["your breath, a hum, a car outside", "don't look for important ones — note what already sounds"] },
        smell: { w: "I smell", sub: "two smells", hint: "breathe in through the nose, slowly", ex: ["the air in the room, coffee, soap", "bring your wrist to your nose and breathe in at the skin"] },
        taste: { w: "I taste", sub: "one sensation in the mouth", hint: "touch the water — a drop will fall", ex: ["the last of the coffee, dryness, the cool of the inhale", "run your tongue along the palate"] },
      },
      enough: "what was found is enough", empty: "an empty channel is a result too",
      out1: "I see, I feel, I hear.", out2: "All of this is here and now.", outBreath: "slow breath in through the nose… long breath out through the mouth",
      here: "here", took: (s) => `back in ${fmtEn(s)}`,
    },
    uk: {
      open: ["Коли відносить усередину, назад повертають чуття.", "П'ять, чотири, три, два, одне — від очей до язика.", "Знайшов — назви подумки з деталлю й торкнися води. Можна не дивлячись."],
      openShort: ["Знайшов — назви з деталлю й торкнися води."],
      begin: "Почати", next: "Далі", done: "Готово",
      feet: "Стопи на підлогу.", feetSub: "Тиск і тепло опори під підошвами.", breath: "Один звичайний вдих… і видих.",
      s: {
        see: { w: "бачу", sub: "п'ять речей довкола — від близького до далекого", hint: "форму, колір, світло й тінь", ex: ["не «лампа», а «біла лампа з теплим світлом»", "рукав, край столу, вікно, дерево, небо"] },
        touch: { w: "відчуваю шкірою", sub: "чотири відчуття", hint: "тепло чи прохолода, тиск, вага", ex: ["тканина на колінах, повітря на обличчі", "потри долоні — відзнач тепло"] },
        hear: { w: "чую", sub: "три звуки: близький, середній, далекий", hint: "природа стихне — слухай довкола", ex: ["свій подих, гул, машина за вікном", "не шукай важливих — відзначай те, що вже звучить"] },
        smell: { w: "запах", sub: "два запахи", hint: "вдихни носом, повільно", ex: ["повітря в кімнаті, кава, мило", "піднеси зап'ясток до носа"] },
        taste: { w: "смак", sub: "одне відчуття в роті", hint: "торкнися води — впаде крапля", ex: ["залишок кави, сухість, прохолода вдиху", "проведи язиком по піднебінню"] },
      },
      enough: "скільки знайшлося — стільки й є", empty: "порожній канал — теж результат",
      out1: "Я бачу, відчуваю, чую.", out2: "Усе це — тут і зараз.", outBreath: "повільний вдих носом… довгий видих ротом",
      here: "тут", took: (s) => `повернувся за ${fmtRu(s)}`,
    },
    es: {
      open: ["Cuando te arrastra hacia dentro, los sentidos te traen de vuelta.", "Cinco, cuatro, tres, dos, uno — de los ojos a la lengua.", "¿Lo encontraste? Nómbralo por dentro con un detalle y toca el agua. Sin mirar."],
      openShort: ["¿Lo encontraste? Nómbralo con un detalle y toca el agua."],
      begin: "Empezar", next: "Siguiente", done: "Listo",
      feet: "Los pies en el suelo.", feetSub: "La presión y el calor del suelo bajo las plantas.", breath: "Una respiración normal… y suelta.",
      s: {
        see: { w: "veo", sub: "cinco cosas alrededor — de cerca a lejos", hint: "forma, color, luz y sombra", ex: ["no «una lámpara», sino «una lámpara blanca de luz cálida»", "la manga, el borde de la mesa, la ventana, un árbol, el cielo"] },
        touch: { w: "siento", sub: "cuatro sensaciones en la piel", hint: "calor o frescor, presión, peso", ex: ["la tela en las rodillas, el aire en la cara", "frota las palmas — nota el calor"] },
        hear: { w: "oigo", sub: "tres sonidos: cerca, medio, lejos", hint: "la naturaleza calla — escucha alrededor", ex: ["tu respiración, un zumbido, un coche fuera", "no busques sonidos importantes — nota lo que ya suena"] },
        smell: { w: "huelo", sub: "dos olores", hint: "inhala por la nariz, despacio", ex: ["el aire de la habitación, café, jabón", "acerca la muñeca a la nariz"] },
        taste: { w: "saboreo", sub: "una sensación en la boca", hint: "toca el agua — caerá una gota", ex: ["un resto de café, sequedad, el frescor del aire", "pasa la lengua por el paladar"] },
      },
      enough: "lo encontrado basta", empty: "un canal vacío también es un resultado",
      out1: "Veo, siento, oigo.", out2: "Todo esto está aquí y ahora.", outBreath: "inhala lento por la nariz… exhala largo por la boca",
      here: "aquí", took: (s) => `de vuelta en ${fmtEn(s)}`,
    },
    fr: {
      open: ["Quand tu es emporté vers l'intérieur, les sens te ramènent.", "Cinq, quatre, trois, deux, un — des yeux à la langue.", "Trouvé ? Nomme-le en toi avec un détail et touche l'eau. Sans regarder."],
      openShort: ["Trouvé ? Nomme-le avec un détail et touche l'eau."],
      begin: "Commencer", next: "Suivant", done: "Terminé",
      feet: "Les pieds au sol.", feetSub: "La pression et la chaleur du sol sous les plantes.", breath: "Une respiration ordinaire… et relâche.",
      s: {
        see: { w: "je vois", sub: "cinq choses autour — du proche au lointain", hint: "forme, couleur, lumière et ombre", ex: ["pas « une lampe », mais « une lampe blanche à la lumière chaude »", "la manche, le bord de la table, la fenêtre, un arbre, le ciel"] },
        touch: { w: "je sens", sub: "quatre sensations sur la peau", hint: "chaud ou frais, pression, poids", ex: ["le tissu sur les genoux, l'air sur le visage", "frotte tes paumes — note la chaleur"] },
        hear: { w: "j'entends", sub: "trois sons : proche, moyen, lointain", hint: "la nature se tait — écoute autour", ex: ["ton souffle, un bourdonnement, une voiture dehors", "ne cherche pas les sons importants — note ce qui sonne déjà"] },
        smell: { w: "je sens l'odeur", sub: "deux odeurs", hint: "inspire par le nez, lentement", ex: ["l'air de la pièce, le café, le savon", "porte ton poignet au nez"] },
        taste: { w: "je goûte", sub: "une sensation dans la bouche", hint: "touche l'eau — une goutte tombera", ex: ["un reste de café, la sécheresse, la fraîcheur de l'air", "passe la langue sur le palais"] },
      },
      enough: "ce qui est trouvé suffit", empty: "un canal vide est aussi un résultat",
      out1: "Je vois, je sens, j'entends.", out2: "Tout cela est ici et maintenant.", outBreath: "inspire lentement par le nez… expire longuement par la bouche",
      here: "ici", took: (s) => `revenu en ${fmtEn(s)}`,
    },
    de: {
      open: ["Wenn es dich nach innen zieht, holen dich die Sinne zurück.", "Fünf, vier, drei, zwei, eins — von den Augen bis zur Zunge.", "Gefunden? Benenne es innerlich mit einem Detail und berühre das Wasser. Ohne hinzusehen."],
      openShort: ["Gefunden? Mit Detail benennen und das Wasser berühren."],
      begin: "Beginnen", next: "Weiter", done: "Fertig",
      feet: "Füße auf den Boden.", feetSub: "Druck und Wärme des Bodens unter den Sohlen.", breath: "Ein gewöhnlicher Atemzug… und aus.",
      s: {
        see: { w: "ich sehe", sub: "fünf Dinge um dich — von nah nach fern", hint: "Form, Farbe, Licht und Schatten", ex: ["nicht „eine Lampe“, sondern „eine weiße Lampe mit warmem Licht“", "der Ärmel, die Tischkante, ein Fenster, ein Baum, der Himmel"] },
        touch: { w: "ich spüre", sub: "vier Empfindungen auf der Haut", hint: "warm oder kühl, Druck, Gewicht", ex: ["Stoff auf den Knien, Luft im Gesicht", "reib die Handflächen — spür die Wärme"] },
        hear: { w: "ich höre", sub: "drei Geräusche: nah, mittel, fern", hint: "die Natur wird still — hör um dich", ex: ["dein Atem, ein Summen, ein Auto draußen", "such nichts Wichtiges — bemerke, was schon klingt"] },
        smell: { w: "ich rieche", sub: "zwei Gerüche", hint: "langsam durch die Nase einatmen", ex: ["die Luft im Raum, Kaffee, Seife", "halt dein Handgelenk an die Nase"] },
        taste: { w: "ich schmecke", sub: "eine Empfindung im Mund", hint: "berühre das Wasser — ein Tropfen fällt", ex: ["ein Rest Kaffee, Trockenheit, die Kühle des Atems", "fahr mit der Zunge über den Gaumen"] },
      },
      enough: "was gefunden ist, genügt", empty: "ein leerer Kanal ist auch ein Ergebnis",
      out1: "Ich sehe, ich spüre, ich höre.", out2: "All das ist hier und jetzt.", outBreath: "langsam durch die Nase ein… lang durch den Mund aus",
      here: "hier", took: (s) => `zurück in ${fmtEn(s)}`,
    },
    th: {
      open: ["เมื่อใจถูกพัดเข้าไปข้างใน ประสาทสัมผัสพาเรากลับมา", "ห้า สี่ สาม สอง หนึ่ง — จากตาถึงลิ้น", "เจอแล้ว เรียกชื่อในใจพร้อมรายละเอียด แล้วแตะน้ำ ไม่ต้องมอง"],
      openShort: ["เจอแล้ว เรียกชื่อพร้อมรายละเอียด แล้วแตะน้ำ"],
      begin: "เริ่ม", next: "ต่อไป", done: "เสร็จ",
      feet: "วางเท้าบนพื้น", feetSub: "แรงกดและความอุ่นของพื้นใต้ฝ่าเท้า", breath: "หายใจเข้าธรรมดาหนึ่งครั้ง… และออก",
      s: {
        see: { w: "เห็น", sub: "ห้าสิ่งรอบตัว จากใกล้ไปไกล", hint: "รูปทรง สี แสงและเงา", ex: ["ไม่ใช่ «โคมไฟ» แต่ «โคมไฟสีขาวแสงอุ่น»", "แขนเสื้อ ขอบโต๊ะ หน้าต่าง ต้นไม้ ท้องฟ้า"] },
        touch: { w: "รู้สึกที่ผิว", sub: "สี่ความรู้สึก", hint: "อุ่นหรือเย็น แรงกด น้ำหนัก", ex: ["ผ้าบนเข่า ลมบนใบหน้า", "ถูฝ่ามือ สังเกตความอุ่น"] },
        hear: { w: "ได้ยิน", sub: "สามเสียง: ใกล้ กลาง ไกล", hint: "ธรรมชาติเงียบลง ฟังรอบตัว", ex: ["ลมหายใจตัวเอง เสียงหึ่ง รถข้างนอก", "ไม่ต้องหาเสียงสำคัญ แค่สังเกตเสียงที่มีอยู่"] },
        smell: { w: "ได้กลิ่น", sub: "สองกลิ่น", hint: "หายใจเข้าทางจมูกช้าๆ", ex: ["อากาศในห้อง กาแฟ สบู่", "ยกข้อมือขึ้นมาดม"] },
        taste: { w: "รส", sub: "หนึ่งความรู้สึกในปาก", hint: "แตะน้ำ หยดน้ำจะตกลงมา", ex: ["รสกาแฟที่เหลือ ความแห้ง ความเย็นของลมหายใจ", "ใช้ลิ้นแตะเพดานปาก"] },
      },
      enough: "เจอเท่าไรก็พอแล้ว", empty: "ช่องที่ว่างก็เป็นผลลัพธ์เช่นกัน",
      out1: "ฉันเห็น รู้สึก ได้ยิน", out2: "ทั้งหมดนี้อยู่ที่นี่ ตอนนี้", outBreath: "หายใจเข้าช้าๆ ทางจมูก… หายใจออกยาวทางปาก",
      here: "ที่นี่", took: (s) => `กลับมาใน ${fmtEn(s)}`,
    },
    vi: {
      open: ["Khi bị cuốn vào bên trong, các giác quan đưa bạn trở lại.", "Năm, bốn, ba, hai, một — từ mắt đến lưỡi.", "Tìm thấy — gọi tên trong đầu kèm một chi tiết và chạm vào nước. Không cần nhìn."],
      openShort: ["Tìm thấy — gọi tên kèm chi tiết và chạm vào nước."],
      begin: "Bắt đầu", next: "Tiếp", done: "Xong",
      feet: "Đặt bàn chân xuống sàn.", feetSub: "Lực ép và hơi ấm của mặt sàn dưới lòng bàn chân.", breath: "Một hơi thở bình thường… và thở ra.",
      s: {
        see: { w: "thấy", sub: "năm thứ quanh bạn — từ gần đến xa", hint: "hình dáng, màu, ánh sáng và bóng", ex: ["không phải «cái đèn» mà là «chiếc đèn trắng ánh vàng ấm»", "tay áo, mép bàn, cửa sổ, cái cây, bầu trời"] },
        touch: { w: "cảm nhận", sub: "bốn cảm giác trên da", hint: "ấm hay mát, lực ép, sức nặng", ex: ["vải trên đầu gối, không khí trên mặt", "xoa hai lòng bàn tay — để ý hơi ấm"] },
        hear: { w: "nghe", sub: "ba âm thanh: gần, vừa, xa", hint: "thiên nhiên lặng đi — hãy nghe xung quanh", ex: ["hơi thở của bạn, tiếng ù, xe ngoài cửa", "đừng tìm âm thanh quan trọng — chỉ ghi nhận cái đang có"] },
        smell: { w: "ngửi", sub: "hai mùi", hint: "hít vào bằng mũi, thật chậm", ex: ["không khí trong phòng, cà phê, xà phòng", "đưa cổ tay lên mũi"] },
        taste: { w: "vị", sub: "một cảm giác trong miệng", hint: "chạm vào nước — một giọt sẽ rơi", ex: ["vị cà phê còn lại, khô, mát của hơi thở", "lướt lưỡi trên vòm miệng"] },
      },
      enough: "tìm được bao nhiêu là đủ", empty: "kênh trống cũng là một kết quả",
      out1: "Tôi thấy, cảm nhận, nghe.", out2: "Tất cả ở đây và lúc này.", outBreath: "hít chậm bằng mũi… thở ra dài bằng miệng",
      here: "ở đây", took: (s) => `trở lại sau ${fmtEn(s)}`,
    },
  };
  function fmtRu(s) { const m = Math.floor(s / 60), r = Math.round(s % 60); return m ? `${m} мин ${r} с` : `${r} с`; }
  function fmtEn(s) { const m = Math.floor(s / 60), r = Math.round(s % 60); return m ? `${m}:${String(r).padStart(2, "0")}` : `${r}s`; }

  /* ---------- the five senses: how many, how long they naturally take (catalog phases), what they leave */
  const SENSES = [
    { key: "see", n: 5, w: 45 },
    { key: "touch", n: 4, w: 40 },
    { key: "hear", n: 3, w: 40, hush: true },
    { key: "smell", n: 2, w: 20 },
    { key: "taste", n: 1, w: 15 },
  ];

  const CSS = `
  .g5-world { position: absolute; inset: 0; pointer-events: none; z-index: 1; overflow: hidden; }
  .g5-obj { position: absolute; left: 0; top: 0; width: 0; height: 0; will-change: transform; }
  .g5-light .core { position: absolute; left: -6px; top: -13px; width: 12px; height: 12px; border-radius: 50%;
    background: radial-gradient(circle, #fffaf0 0 22%, #ffd38a 42%, rgba(255,170,80,.0) 72%);
    box-shadow: 0 0 14px 5px rgba(255,186,104,.5), 0 0 46px 18px rgba(255,160,80,.16); animation: g5flick 2.6s ease-in-out infinite; }
  .g5-light .halo { position: absolute; left: -40px; top: -44px; width: 80px; height: 64px; border-radius: 50%;
    background: radial-gradient(closest-side, rgba(255,196,120,.16), transparent); mix-blend-mode: screen; }
  .g5-light .streak { position: absolute; left: -3px; top: 0; width: 6px; height: 52px; border-radius: 3px;
    background: linear-gradient(to bottom, rgba(255,206,140,.62), rgba(255,180,110,.18) 55%, transparent);
    filter: blur(1.6px); transform-origin: 50% 0; animation: g5streak 1.9s ease-in-out infinite; mix-blend-mode: screen; }
  .g5-light .float { position: absolute; left: -7px; top: -4px; width: 14px; height: 5px; border-radius: 50%; background: rgba(20,24,26,.55); filter: blur(.6px); }
  @keyframes g5flick { 0%,100% { opacity: 1; transform: scale(1); } 37% { opacity: .82; transform: scale(.94); } 61% { opacity: .95; transform: scale(1.04); } }
  @keyframes g5streak { 0%,100% { transform: scaleX(1) skewX(0deg); } 50% { transform: scaleX(1.5) skewX(4deg); } }
  .g5-stone img { position: absolute; left: 0; bottom: 0; display: block; }
  .g5-stone .refl { position: absolute; left: 0; top: 0; width: 0; height: 0; opacity: .3; filter: blur(1.3px) brightness(.78); }
  .g5-stone .refl img { position: absolute; display: block; transform: scaleY(-1);
    -webkit-mask-image: linear-gradient(to top, rgba(0,0,0,.9), transparent 75%); mask-image: linear-gradient(to top, rgba(0,0,0,.9), transparent 75%); }
  .g5-stone .wet { position: absolute; border-radius: 50%; border-top: 1px solid rgba(255,255,255,.24); filter: blur(.5px); }
  .g5-ring { position: absolute; border-radius: 50%; border: 1.4px solid rgba(255,255,255,.55); box-shadow: 0 0 8px rgba(255,255,255,.15); pointer-events: none; }
  .g5-lily canvas { position: absolute; display: block; }
  .g5-drop { position: fixed; left: 0; top: 0; width: 12px; height: 17px; margin: -17px 0 0 -6px; z-index: 3; pointer-events: none;
    border-radius: 50% 50% 50% 50% / 62% 62% 38% 38%;
    background: radial-gradient(ellipse at 38% 64%, rgba(255,255,255,.95) 0 9%, rgba(210,232,246,.55) 24%, rgba(130,170,196,.34) 58%, rgba(255,255,255,.75) 82%, rgba(255,255,255,.2));
    box-shadow: inset -1px -2px 3px rgba(0,30,50,.35), 0 1px 3px rgba(0,0,0,.2); }
  .g5-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 2; padding: 0 22px; }
  .g5-num { font-family: var(--serif); font-size: clamp(54px, 17vw, 84px); line-height: 1; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1em; font-weight: 300; }
  .g5-word { font-family: var(--serif); font-size: clamp(26px, 8vw, 38px); line-height: 1.1; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.15em; }
  .g5-sub { margin-top: 8px; font-size: 15px; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .g5-hint { margin-top: 6px; font-size: 13.5px; color: var(--ink-faint, rgba(244,248,251,.62)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .g5-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .g5-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .rite-g5 .g5-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-g5 .g5-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .rite-g5 .g5-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; pointer-events: none; }
  .rite-g5 .g5-foot > * { pointer-events: auto; }
  @media (prefers-reduced-motion: reduce) { .g5-light .core, .g5-light .streak { animation: none; } }`;

  /* ---------- a water lily drawn petal by petal; `u` 0 = bud, 1 = open */
  function drawLily(cv, u, seed) {
    const g = cv.getContext("2d");
    const dpr = cv._dpr, Wc = cv.width / dpr, Hc = cv.height / dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, Wc, Hc);
    const cx = Wc / 2, cy = Hc * 0.7;
    const sq = 0.34; // perspective squash of the water plane
    // the pad: dark glossy leaf with its notch, a thin bright rim where it meets the light
    const pr = Wc * 0.42, rot = (seed % 7) * 0.4;
    g.save();
    g.translate(cx, cy + 3);
    g.scale(1, sq);
    const notch = 0.22;
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, pr, rot + notch, rot + Math.PI * 2 - notch);
    g.closePath();
    const pg = g.createRadialGradient(-pr * 0.2, -pr * 0.3, pr * 0.1, 0, 0, pr);
    pg.addColorStop(0, "rgba(70,104,52,.95)");
    pg.addColorStop(0.7, "rgba(38,66,34,.95)");
    pg.addColorStop(1, "rgba(24,44,26,.95)");
    g.fillStyle = pg;
    g.fill();
    g.lineWidth = 1.2;
    g.strokeStyle = "rgba(170,200,140,.28)";
    g.stroke();
    g.strokeStyle = "rgba(20,36,20,.4)";
    g.lineWidth = 0.6;
    for (let i = 0; i < 9; i++) { const a = rot + notch + (i / 8) * (Math.PI * 2 - 2 * notch); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * pr * 0.9, Math.sin(a) * pr * 0.9); g.stroke(); }
    g.restore();
    // petals: two rings; each petal is lifted from upright (bud) towards the water as the flower opens
    const rings = [{ n: 11, L: Wc * 0.27, wd: 0.36, tilt: lerp(0.18, 1.18, u), tone: 0, off: 0 }, { n: 8, L: Wc * 0.21, wd: 0.42, tilt: lerp(0.1, 0.78, u), tone: 1, off: 0.5 }];
    const petals = [];
    rings.forEach((r) => {
      for (let i = 0; i < r.n; i++) {
        const a = ((i + r.off) / r.n) * Math.PI * 2 + seed * 0.37;
        const st = Math.sin(r.tilt), ct = Math.cos(r.tilt);
        const tip = [Math.cos(a) * r.L * st, -r.L * ct * 0.95 + Math.sin(a) * r.L * st * sq];
        petals.push({ a, tip, r, depth: Math.sin(a) * st });
      }
    });
    petals.sort((p, q) => p.depth - q.depth);
    for (const p of petals) {
      const { tip, r } = p;
      const len = Math.hypot(tip[0], tip[1]) || 1;
      const nx = -tip[1] / len, ny = tip[0] / len;
      const w = r.L * r.wd * (0.75 + 0.25 * Math.abs(Math.cos(p.a)));
      const front = p.depth > 0;
      g.beginPath();
      g.moveTo(cx, cy);
      g.quadraticCurveTo(cx + tip[0] * 0.55 + nx * w, cy + tip[1] * 0.55 + ny * w, cx + tip[0], cy + tip[1]);
      g.quadraticCurveTo(cx + tip[0] * 0.55 - nx * w, cy + tip[1] * 0.55 - ny * w, cx, cy);
      const lg = g.createLinearGradient(cx, cy, cx + tip[0], cy + tip[1]);
      const lit = front ? 1 : 0.78;
      lg.addColorStop(0, `rgba(${Math.round(236 * lit)},${Math.round(226 * lit)},${Math.round(196 * lit)},.98)`);
      lg.addColorStop(0.55, `rgba(${Math.round(250 * lit)},${Math.round(246 * lit)},${Math.round(240 * lit)},.98)`);
      lg.addColorStop(1, r.tone ? `rgba(${Math.round(250 * lit)},${Math.round(214 * lit)},${Math.round(222 * lit)},.98)` : `rgba(${Math.round(246 * lit)},${Math.round(206 * lit)},${Math.round(216 * lit)},.98)`);
      g.fillStyle = lg;
      g.fill();
      g.strokeStyle = "rgba(120,90,90,.18)";
      g.lineWidth = 0.5;
      g.stroke();
    }
    // the heart: golden stamens, visible once it opens
    if (u > 0.25) {
      const k = clamp((u - 0.25) / 0.6, 0, 1);
      g.globalAlpha = k;
      const sg = g.createRadialGradient(cx, cy - 3, 0, cx, cy - 3, Wc * 0.07);
      sg.addColorStop(0, "rgba(255,226,120,1)");
      sg.addColorStop(1, "rgba(220,160,50,.0)");
      g.fillStyle = sg;
      g.beginPath();
      g.ellipse(cx, cy - 3, Wc * 0.08, Wc * 0.05, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(240,190,60,.95)";
      for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * Wc * 0.045, cy - 4 + Math.sin(a) * Wc * 0.02 - 2, 0.9, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1;
    }
  }

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_g5_v1", []);
    const seen = ls.get("dsm_g5_seen", false);
    const inProgram = Boolean(ctx.stepSec);
    const budget = ctx.stepSec || 185;
    // the five windows share what is left after the entry and the exit, in the catalog's proportions
    const avail = Math.max(60, budget - (inProgram ? 22 : 32));
    const wsum = SENSES.reduce((a, s) => a + s.w, 0);
    const windows = SENSES.map((s) => Math.max(10, (s.w / wsum) * avail));
    let alive = true, ended = false, phase = "open", si = -1, found = 0, senseE = 0, idleE = 0, e = 0, graceT = 0;
    let exampleN = 0, nextShown = false;
    const counts = [];
    const offs = [];
    const P = W.params;
    const orig = { chop: P.chopT != null ? P.chopT : P.chop, mist: P.mistT != null ? P.mistT : P.mist, wind: P.windT != null ? P.windT : P.wind };
    // the inner storm, then what each sense gives back (u: 0 → 1 across the practice)
    const storm = { chop: Math.max(1.25, orig.chop), mist: Math.max(0.62, orig.mist), wind: Math.max(0.65, orig.wind) };
    const world = { chop: storm.chop, mist: storm.mist, wind: storm.wind, dim: 0.08, warm: 0 };
    const target = { ...world };

    if (!document.getElementById("g5-css")) {
      const st = document.createElement("style");
      st.id = "g5-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-g5");
    scr.insertAdjacentHTML("beforeend", `
      <div class="g5-world"></div>
      <div class="g5-top layer">
        <div class="g5-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="g5-center"><div class="g5-num"></div><div class="g5-word"></div><div class="g5-sub"></div><div class="g5-hint"></div></div>
      <div class="g5-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { world: $(".g5-world"), num: $(".g5-num"), word: $(".g5-word"), sub: $(".g5-sub"), hint: $(".g5-hint"), center: $(".g5-center"), foot: $(".g5-foot") };
    $(".rite-x").addEventListener("click", () => end(false));

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const haptic = (k) => { if (window.DSMTouch) window.DSMTouch.buzz(k); else SN.haptic(k); };
    const sunLight = () => { const s = W._sun; return [s && s.dir[0] > 0.02 ? 0.45 : -0.45, -0.6, 0.66]; };
    const placeCenter = () => { ui.center.style.top = `${Math.max(62, W.horizonY() - (innerHeight < 700 ? 196 : 214))}px`; };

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
      el.className = `g5-line ${o.cls || ""}`;
      el.textContent = text;
      const hy = W.horizonY();
      el.style.top = `${o.y != null ? o.y : clamp(hy + 26, innerHeight * 0.3, innerHeight * 0.55)}px`;
      document.body.appendChild(el);
      const wp = W.screenToWater(innerWidth / 2, Math.max(hy + 40, innerHeight * 0.5));
      if (wp && o.ripple !== false) W.ripple(wp[0], wp[1], 0.5);
      if (el.animate) el.animate([{ opacity: 0, transform: "translateY(22px)", filter: "blur(6px)" }, { opacity: 1, transform: "translateY(0)", filter: "blur(0)" }], { duration: 1100, easing: "cubic-bezier(.2,.7,.2,1)" });
      const kill = setTimeout(() => blow(el), (o.life || 5) * 1000);
      offs.push(() => { clearTimeout(kill); el.remove(); });
      return el;
    }
    const blow = (el) => { if (window.DSMWind) window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()); else el.remove(); };
    function stone(label, fn, o = {}) {
      const el = ctx.stoneEl({ seed: o.seed || 540 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStone = () => { ui.foot.innerHTML = ""; };

    /* ---------- things anchored to the water, so they sway and recede with the world */
    const objs = [];
    const frontY = () => innerHeight * (innerHeight < 700 ? 0.8 : 0.78);
    function anchor(el, sx, sy, o = {}) {
      const hy = W.horizonY();
      const wp = W.screenToWater(sx, Math.max(sy, hy + 4));
      if (!wp) return null;
      const near = W.screenToWater(innerWidth / 2, frontY()) || wp;
      el.classList.add("g5-obj");
      ui.world.appendChild(el);
      const ob = { el, x: wp[0], z: wp[1], z0: near[1], lift: o.lift || 0, min: o.min || 0.12, blur: o.blur !== false };
      objs.push(ob);
      placeObj(ob);
      return ob;
    }
    function placeObj(ob) {
      const s = W.waterToScreen(ob.x, ob.lift, ob.z);
      if (!s) { ob.el.style.opacity = "0"; return; }
      const k = clamp(ob.z0 / ob.z, ob.min, 1.5);
      ob.el.style.opacity = "";
      ob.el.style.transform = `translate3d(${s[0].toFixed(1)}px, ${s[1].toFixed(1)}px, 0) scale(${k.toFixed(3)})`;
      if (ob.blur) ob.el.style.filter = k < 0.55 ? `blur(${((0.55 - k) * 1.1).toFixed(2)}px)` : "";
    }
    // depth for the n-th of m: near (0) → far (1), between the front of the water and the horizon
    const depthY = (f) => { const hy = W.horizonY(); return hy + (frontY() - hy) * Math.pow(1 - f, 1.6) + 3; };
    const jx = (x, n) => clamp(x + (((n * 7919) % 11) - 5) * innerWidth * 0.022, innerWidth * 0.12, innerWidth * 0.88);

    /* see: a small light comes alive on the water, the next one farther away */
    function addLight(x, n) {
      const el = document.createElement("div");
      el.className = "g5-light";
      el.innerHTML = '<div class="in"><div class="halo"></div><div class="streak"></div><div class="float"></div><div class="core"></div></div>';
      const ob = anchor(el, jx(x, n), depthY(n / 4.6), { min: 0.34, blur: false });
      if (!ob) return;
      const inn = el.querySelector(".in");
      const day = W.daylight ? W.daylight() : 0.5;
      inn.style.opacity = String(lerp(1, 0.8, day));
      if (inn.animate) inn.animate([{ opacity: 0, filter: "blur(4px)" }, { opacity: lerp(1, 0.8, day), filter: "blur(0)" }], { duration: 1400, easing: "ease-out" });
      W.ripple(ob.x, ob.z, 0.35);
    }
    /* touch: a smooth wet stone set into the shallows where the finger is */
    const STONE_MIN = ["river", "basalt", "granite", "slate"];
    function addStone(x, y, n) {
      const hy = W.horizonY();
      const sy = clamp(y, hy + (frontY() - hy) * 0.42, frontY() + 24);
      const spec = { seed: 4200 + n * 53 + Math.round(x), w: 74 - n * 4, h: 34 - n, mineral: STONE_MIN[n % 4], wet: 0.55, flat: 0.5, dpr: Math.min(window.devicePixelRatio || 1, 2), light: sunLight() };
      const url = window.DSMStones.renderStone(spec);
      const el = document.createElement("div");
      el.className = "g5-stone";
      el.innerHTML = `<div class="refl"><img alt="" src="${url}" style="left:${-spec.w / 2}px;top:${spec.h * 0.2}px;width:${spec.w}px;height:${spec.h * 0.8}px"></div>
        <img class="body" alt="" src="${url}" style="left:${-spec.w / 2}px;bottom:${-spec.h * 0.25}px;width:${spec.w}px;height:${spec.h}px">
        <div class="wet" style="left:${-spec.w * 0.52}px;top:${-3}px;width:${spec.w * 1.04}px;height:7px"></div>`;
      const ob = anchor(el, clamp(x, innerWidth * 0.14, innerWidth * 0.86), sy, { min: 0.3 });
      if (!ob) return;
      const body = el.querySelector(".body");
      if (body.animate) {
        body.animate([
          { transform: "translateY(-46px) rotate(-4deg)", opacity: 0 },
          { transform: "translateY(-18px) rotate(-2deg)", opacity: 1, offset: 0.45 },
          { transform: "translateY(2px) rotate(1.2deg)", offset: 0.75 },
          { transform: "translateY(0) rotate(0deg)" },
        ], { duration: 640, easing: "cubic-bezier(.45,0,.75,1)" });
      }
      later(0.46, () => {
        if (soundOn() && AC.playStone) AC.playStone({ size: clamp(0.85 - n * 0.12, 0, 1), ring: 0.18, soft: 0.25, gain: 0.075 });
        haptic(n % 2 ? "medium" : "heavy");
        W.ripple(ob.x, ob.z, 0.7);
      });
    }
    /* hear: an echo ring crosses the water — near, middle, far */
    function addEcho(x, n) {
      const y = depthY([0.12, 0.45, 0.82][n] != null ? [0.12, 0.45, 0.82][n] : 0.5);
      const hold = document.createElement("div");
      const ob = anchor(hold, jx(x, n + 3), y, { min: 0.12 });
      if (!ob) return;
      [0, 0.55, 1.1].forEach((d, i) => later(d, () => {
        W.ripple(ob.x, ob.z, 1.2 - i * 0.3);
        const r = document.createElement("div");
        r.className = "g5-ring";
        const base = 30;
        r.style.cssText = `left:${-base}px;top:${-base * 0.3}px;width:${base * 2}px;height:${base * 0.6}px`;
        hold.appendChild(r);
        if (r.animate) {
          const a = r.animate([{ transform: "scale(.2)", opacity: 0.9 }, { transform: "scale(5.5)", opacity: 0 }], { duration: 3600 - i * 400, easing: "cubic-bezier(.15,.6,.3,1)" });
          a.onfinish = () => r.remove();
        } else later(3, () => r.remove());
      }));
      haptic("soft");
    }
    /* smell: a lily opens on the water while the breath comes in through the nose */
    function addLily(x, n) {
      const el = document.createElement("div");
      el.className = "g5-lily";
      const cv = document.createElement("canvas");
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = 128, ch = 92;
      cv._dpr = dpr;
      cv.width = cw * dpr; cv.height = ch * dpr;
      cv.style.cssText = `width:${cw}px;height:${ch}px;left:${-cw / 2}px;top:${-ch * 0.72}px`;
      el.appendChild(cv);
      const ob = anchor(el, clamp(x < innerWidth / 2 ? innerWidth * (n ? 0.66 : 0.32) : innerWidth * (n ? 0.34 : 0.68), innerWidth * 0.2, innerWidth * 0.8), depthY(n ? 0.55 : 0.36), { min: 0.3 });
      if (!ob) return;
      const seed = 3 + n * 5;
      drawLily(cv, 0, seed);
      if (cv.animate) cv.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 900, easing: "ease-out" });
      const t0 = performance.now(), dur = 3200;
      const grow = () => {
        if (!alive) return;
        const u = clamp((performance.now() - t0) / dur, 0, 1);
        drawLily(cv, ease(u), seed);
        if (u < 1) requestAnimationFrame(grow);
      };
      requestAnimationFrame(grow);
      W.ripple(ob.x, ob.z, 0.4);
      if (soundOn() && AC.playBreath) AC.playBreath({ inhale: true, dur: 3, level: 0.34, warmth: 0.5 });
      SN.breathPulse && SN.breathPulse("in", 3);
      haptic("soft");
    }
    /* taste: one drop falls, the lake answers once and goes still */
    function addDrop(x) {
      const hy = W.horizonY();
      const sx = clamp(x, innerWidth * 0.3, innerWidth * 0.7), sy = depthY(0.22);
      const d = document.createElement("div");
      d.className = "g5-drop";
      document.body.appendChild(d);
      offs.push(() => d.remove());
      const fall = 900;
      if (d.animate) {
        d.animate([{ transform: `translate(${sx}px, ${hy - 220}px) scale(.7)`, opacity: 0 }, { transform: `translate(${sx}px, ${hy - 160}px) scale(.85)`, opacity: 1, offset: 0.18 },
          { transform: `translate(${sx}px, ${sy}px) scale(1, 1.15)`, opacity: 1 }], { duration: fall, easing: "cubic-bezier(.5,0,1,.6)", fill: "forwards" });
      }
      later(fall / 1000, () => {
        d.remove();
        const hold = document.createElement("div");
        const ob = anchor(hold, sx, sy, { min: 0.2 });
        if (window.DSMTouch) window.DSMTouch.tap("water", { size: 0.55, level: 1.2, haptic: "medium" });
        else haptic("medium");
        if (!ob) return;
        [0, 0.7, 1.5, 2.4].forEach((dd, i) => later(dd, () => {
          W.ripple(ob.x, ob.z, 1.6 - i * 0.35);
          const r = document.createElement("div");
          r.className = "g5-ring";
          r.style.cssText = "left:-24px;top:-7px;width:48px;height:14px";
          hold.appendChild(r);
          if (r.animate) r.animate([{ transform: "scale(.25)", opacity: 0.85 }, { transform: "scale(7)", opacity: 0 }], { duration: 4200, easing: "cubic-bezier(.15,.6,.3,1)" }).onfinish = () => r.remove();
        }));
      });
    }

    /* ---------- what the world gives back as each sense closes */
    function giveBack() {
      const done = (k) => counts[k] != null;
      const part = (k) => (si === k ? found / SENSES[k].n : done(k) ? 1 : 0);
      target.mist = lerp(storm.mist, Math.min(orig.mist, 0.12), part(0));
      target.chop = lerp(storm.chop, 0.42, part(1));
      target.wind = lerp(storm.wind, 0.06, Math.max(part(2), si === 2 ? 0.6 : 0));
      target.warm = part(3);
      if (part(4) > 0) { target.chop = 0.035; target.wind = 0.02; }
      target.dim = lerp(0.08, 0, part(0));
    }

    /* ---------- flow */
    function openRite() {
      placeCenter();
      AMB.duck(0.25);
      const lines = !seen && !inProgram ? T.open : T.openShort;
      const every = 2.6;
      const y0 = Math.max(78, Math.min(innerHeight * 0.17, W.horizonY() - 130));
      let y = y0;
      const els = [];
      lines.forEach((l, i) => later(0.3 + i * every, () => {
        const el = rise(l, { life: 600, y, cls: i === 0 ? "" : "small" });
        els.push(el);
        y += el.getBoundingClientRect().height + 14;
      }));
      later(Math.min(lines.length * every - 0.6, 3.6), () => {
        stone(T.begin, () => {
          clearStone();
          ls.set("dsm_g5_seen", true);
          els.forEach((el, i) => setTimeout(() => blow(el), i * 120));
          later(0.9, feet);
        }, { mineral: "jade" });
      });
    }
    function feet() {
      phase = "feet";
      placeCenter();
      surface(ui.word, T.feet);
      later(0.6, () => surface(ui.sub, T.feetSub));
      haptic("heavy");
      later(3.6, () => {
        surface(ui.hint, T.breath);
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 3.2, level: 0.36 }); later(3.4, () => AC.playBreath({ inhale: false, dur: 4.2, level: 0.34 })); }
        SN.breathPulse && SN.breathPulse("in", 3.2);
      });
      later(inProgram ? 8 : 10.5, () => clearWords(() => startSense(0)));
    }
    function clearWords(then) {
      const els = [ui.num, ui.word, ui.sub, ui.hint].filter((el) => el.textContent);
      const go = () => { [ui.num, ui.word, ui.sub, ui.hint].forEach((el) => { el.textContent = ""; el.dataset.t = ""; }); if (alive) then(); };
      if (window.DSMWind && els.length) Promise.all(els.map((el) => window.DSMWind.blowAway(el, { dir: 1 }))).then(() => later(0.2, go));
      else later(0.6, go);
    }
    function startSense(i) {
      si = i; found = 0; senseE = 0; idleE = 0; graceT = 0; exampleN = 0; nextShown = false;
      phase = "sense";
      const S = SENSES[i], L = T.s[S.key];
      placeCenter();
      surface(ui.num, String(S.n));
      later(0.35, () => surface(ui.word, L.w));
      later(0.8, () => surface(ui.sub, L.sub));
      later(1.3, () => surface(ui.hint, L.hint));
      if (soundOn()) AC.playCue([392, 349, 330, 294, 262][i], 0.6, 0.024);
      haptic("light");
      AMB.duck(S.hush ? 0.93 : 0.4);
      giveBack();
    }
    function find(x, y) {
      if (phase !== "sense" || graceT > 0) return;
      const S = SENSES[si];
      if (found >= S.n) return;
      idleE = 0;
      const n = found;
      found++;
      if (S.key === "see") { addLight(x, n); if (soundOn()) AC.playCue(880 + n * 60, 0.35, 0.008); haptic("light"); }
      else if (S.key === "touch") addStone(x, y, n);
      else if (S.key === "hear") addEcho(x, n);
      else if (S.key === "smell") addLily(x, n);
      else addDrop(x);
      giveBack();
      if (found === S.n) graceT = S.key === "taste" ? 4.2 : S.key === "smell" ? 3 : 1.8;
    }
    function closeSense() {
      if (phase !== "sense") return;
      phase = "turn";
      clearStone();
      counts[si] = found;
      if (found === SENSES[si].n) SN.haptic("success");
      giveBack();
      clearWords(() => { if (si + 1 < SENSES.length) startSense(si + 1); else closing(); });
    }
    function offerNext() {
      if (nextShown) return;
      nextShown = true;
      surface(ui.hint, found ? T.enough : T.empty);
      stone(T.next, () => closeSense(), { mineral: "slate", w: 120, h: 70, cls: "small", fs: 14 });
    }
    function closing() {
      phase = "exit";
      si = 5;
      AMB.duck(0.5);
      target.chop = 0.03; target.wind = 0.02;
      placeCenter();
      surface(ui.word, T.out1);
      later(1.4, () => surface(ui.sub, T.out2));
      later(4.2, () => {
        surface(ui.hint, T.outBreath);
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 4, level: 0.4 }); later(4.2, () => AC.playBreath({ inhale: false, dur: 6, level: 0.38 })); }
        SN.breathPulse && SN.breathPulse("in", 4);
      });
      later(inProgram ? 12 : 14.5, () => {
        const sec = Math.round(e);
        history.push({ at: Date.now(), counts: counts.slice(), sec });
        ls.set("dsm_g5_v1", history.slice(-30));
        if (ctx.track) ctx.track("g5_done", { counts: counts.join(","), sec });
        clearWords(() => {
          surface(ui.word, T.here);
          later(0.5, () => surface(ui.sub, counts.map((c) => (c == null ? 0 : c)).join(" · ")));
          later(1.1, () => surface(ui.hint, T.took(sec)));
          later(1.6, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
        });
      });
    }

    /* ---------- touch anywhere on the water = one thing found (works without looking) */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".g5-top, .g5-foot, .stone, button, a, input");
    const down = (ev) => {
      if (!alive || phase !== "sense" || skip(ev)) return;
      find(ev.clientX, ev.clientY);
    };
    const key = (ev) => {
      if ((ev.code === "Space" || ev.key === " " || ev.key === "Enter") && phase === "sense") {
        ev.preventDefault();
        find(innerWidth * (0.3 + Math.random() * 0.4), innerHeight * 0.72);
      }
    };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key);
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("keydown", key);
      document.documentElement.dataset.riteTap = "";
    });

    /* ---------- frame: the storm settles, things stay on the water, windows wait */
    W.set("chop", world.chop); W.set("mist", world.mist); W.set("wind", world.wind);
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt;
      ctx.addTime(dt);
      const k = 1 - Math.exp(-dt / 1.6);
      for (const key of Object.keys(world)) world[key] += (target[key] - world[key]) * k;
      W.set("chop", world.chop);
      W.set("mist", world.mist);
      W.set("wind", world.wind);
      if (document.documentElement.dataset.blackout !== "true") W.set("dim", world.dim);
      W.set("tint", [1 + 0.06 * world.warm, 1 + 0.01 * world.warm, 1 - 0.05 * world.warm, 0.03 + 0.07 * world.warm]);
      for (const ob of objs) placeObj(ob);
      if (phase === "sense") {
        senseE += dt;
        idleE += dt;
        if (graceT > 0) { graceT -= dt; if (graceT <= 0) closeSense(); return; }
        const L = T.s[SENSES[si].key];
        const win = windows[si];
        if (exampleN < 2 && idleE > Math.min(9, win * 0.32) * (exampleN + 1) && !nextShown) {
          surface(ui.hint, `«${L.ex[exampleN]}»`);
          exampleN++;
        }
        if (!nextShown && senseE > win) offerNext();
        // eyes closed and nothing more comes: move on by itself
        if (nextShown && idleE > win * 0.55 + 8 && senseE > win + 8) closeSense();
      }
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".g5-line, .g5-drop").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", orig.chop); W.set("mist", orig.mist); W.set("wind", orig.wind);
      W.set("dim", 0); W.set("tint", [1, 1, 1, 0]);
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
