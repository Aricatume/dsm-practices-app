/* Rite: «Мягкая фиксация взгляда» (catalog: trataka) — «Свеча на воде».
 * A candle stands on a flat stone in the shallow water of the person's own place; the room goes dark around it.
 *   open    — a few lines from the water, the safety line (a candle yes, the sun never), one stone «light it».
 *             A spark finds the wick, the flame catches and grows.
 *   warm    — eye warm-up: an ember leaves the flame and draws the original's paths across the whole screen
 *             (left–right, up–down, two diagonals, a circle each way); the eyes follow, the head stays still.
 *             The phone is the judge of stillness: when it moves, the flame leans and the words ask for stillness.
 *   rounds  — three times: fixation on the flame (the screen IS the candle: looking at it at arm's length makes a real
 *             retinal afterimage) → a vibration and a low tone: «close your eyes» → the screen goes fully black (so no
 *             light reaches the lids) → the person holds the image between the brows; when it dissolves they touch the
 *             screen anywhere, blind. The imprint of the flame fades on the dark water in its after-image colours and the
 *             time it held surfaces. Without a touch the round goes on by itself after a while.
 *   soft    — open eyes, the gaze through the flame: everything goes soft (real blur), the flame, the shadows, the water.
 *   exit    — one breath, «snuff the candle»: a touch on the flame pinches it out, a ribbon of smoke rises.
 *             The finale: how long the image held in each round. Exit runs once. Journal: dsm_trat_v1. */
(function () {
  "use strict";
  const ID = "trataka";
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
      title: "Мягкая фиксация взгляда",
      open: ["Свеча на воде. Разогрев глаз, три раунда пламени, мягкий взгляд.", "Поставь телефон на уровне глаз, на вытянутую руку. Свет в комнате — потише.", "Экран и есть свеча: отпечаток пламени с закрытыми глазами будет настоящим."],
      openShort: ["Свеча на воде. Пламя — и его отпечаток с закрытыми глазами."],
      safety: "Свеча — да, солнце — никогда. Резь, боль или давление в глазах — стоп. При фоточувствительной эпилепсии эту практику не делают.",
      light: "Зажечь", done: "Готово",
      warm: "Разогрев", warmHint: "двигаются только глаза, голова неподвижна",
      seg: { lr: "влево — вправо", ud: "вверх — вниз", d1: "по диагонали", d2: "по другой диагонали", cw: "круг по часовой", ccw: "круг против часовой" },
      cycle: (i, n) => `круг ${i} из ${n}`,
      still: "телефон и голова неподвижны — ведут только глаза",
      fix: "Пламя", fixSub: ["смотри на пламя: форма, цвет, мерцание", "фитиль, синее основание, светлое ядро", "моргай, только если жжёт", "слёзы — это нормально", "ушёл в мысли — найди один признак: цвет или форму"],
      round: (i) => `раунд ${i} из 3`,
      tapFix: "взгляд ушёл с пламени — коснись и вернись", returned: "вернулся",
      close: "Закрой глаза", closeSub: "держи образ пламени между бровей", closeHint: "растает — коснись экрана, не открывая глаз",
      held: (s) => `образ держался ${s}`, openEyes: "Открой глаза",
      soft: "Сквозь пламя", softSub: ["пламя, тени, вода — всё сразу", "ни за что не цепляйся", "что осталось: образы, тепло, мысли?"],
      out: "Вдох… и медленный выдох", snuff: "Погаси свечу — коснись пламени",
      resSub: "столько держался образ с закрытыми глазами", resNone: "образ бледный и быстро тает — это и есть работа",
      last: (s) => `в прошлый раз — ${s}`,
    },
    en: {
      title: "Candle gazing",
      open: ["A candle on the water. Eye warm-up, three rounds with the flame, a soft gaze.", "Set the phone at eye level, at arm's length. Dim the light in the room.", "The screen is the candle: the imprint of the flame behind closed eyes will be real."],
      openShort: ["A candle on the water. The flame — and its imprint behind closed eyes."],
      safety: "A candle yes, the sun never. Stinging, pain or pressure in the eyes — stop. Not for photosensitive epilepsy.",
      light: "Light it", done: "Done",
      warm: "Warm-up", warmHint: "only the eyes move, the head stays still",
      seg: { lr: "left — right", ud: "up — down", d1: "diagonal", d2: "the other diagonal", cw: "a circle clockwise", ccw: "a circle anticlockwise" },
      cycle: (i, n) => `round ${i} of ${n}`,
      still: "phone and head still — only the eyes follow",
      fix: "Flame", fixSub: ["look at the flame: shape, colour, flicker", "the wick, the blue base, the bright core", "blink only if it stings", "tears are normal", "lost in thought — find one quality: colour or shape"],
      round: (i) => `round ${i} of 3`,
      tapFix: "the gaze left the flame — touch and come back", returned: "back",
      close: "Close your eyes", closeSub: "hold the image of the flame between the brows", closeHint: "when it dissolves — touch the screen, eyes closed",
      held: (s) => `the image held ${s}`, openEyes: "Open your eyes",
      soft: "Through the flame", softSub: ["the flame, the shadows, the water — all at once", "hold on to nothing", "what remains: images, warmth, thoughts?"],
      out: "Breathe in… and slowly out", snuff: "Snuff the candle — touch the flame",
      resSub: "how long the image held with closed eyes", resNone: "a pale image that melts fast — that is the work",
      last: (s) => `last time — ${s}`,
    },
    uk: {
      title: "М'яка фіксація погляду",
      open: ["Свічка на воді. Розминка очей, три раунди полум'я, м'який погляд.", "Постав телефон на рівні очей, на витягнуту руку. Світло в кімнаті — тихіше.", "Екран і є свічка: відбиток полум'я із заплющеними очима буде справжнім."],
      openShort: ["Свічка на воді. Полум'я — і його відбиток із заплющеними очима."],
      safety: "Свічка — так, сонце — ніколи. Різь, біль чи тиск в очах — стоп. При фоточутливій епілепсії цю практику не роблять.",
      light: "Запалити", done: "Готово",
      warm: "Розминка", warmHint: "рухаються тільки очі, голова нерухома",
      seg: { lr: "вліво — вправо", ud: "вгору — вниз", d1: "по діагоналі", d2: "по іншій діагоналі", cw: "коло за годинниковою", ccw: "коло проти годинникової" },
      cycle: (i, n) => `коло ${i} з ${n}`,
      still: "телефон і голова нерухомі — ведуть тільки очі",
      fix: "Полум'я", fixSub: ["дивись на полум'я: форма, колір, мерехтіння", "ґніт, синя основа, світле ядро", "моргай, лише якщо пече", "сльози — це нормально", "пішов у думки — знайди одну ознаку: колір чи форму"],
      round: (i) => `раунд ${i} з 3`,
      tapFix: "погляд пішов з полум'я — торкнись і повернись", returned: "повернувся",
      close: "Заплющ очі", closeSub: "тримай образ полум'я між бровами", closeHint: "розтане — торкнись екрана, не розплющуючи очей",
      held: (s) => `образ тримався ${s}`, openEyes: "Розплющ очі",
      soft: "Крізь полум'я", softSub: ["полум'я, тіні, вода — все одразу", "ні за що не чіпляйся", "що лишилося: образи, тепло, думки?"],
      out: "Вдих… і повільний видих", snuff: "Загаси свічку — торкнись полум'я",
      resSub: "стільки тримався образ із заплющеними очима", resNone: "образ блідий і швидко тане — це і є робота",
      last: (s) => `минулого разу — ${s}`,
    },
    es: {
      title: "Mirada a la vela",
      open: ["Una vela sobre el agua. Calentamiento de ojos, tres rondas con la llama, mirada suave.", "Pon el teléfono a la altura de los ojos, a un brazo de distancia. Baja la luz de la habitación.", "La pantalla es la vela: la huella de la llama con los ojos cerrados será real."],
      openShort: ["Una vela sobre el agua. La llama — y su huella con los ojos cerrados."],
      safety: "Una vela sí, el sol nunca. Escozor, dolor o presión en los ojos — para. No apta con epilepsia fotosensible.",
      light: "Encender", done: "Listo",
      warm: "Calentamiento", warmHint: "solo se mueven los ojos, la cabeza quieta",
      seg: { lr: "izquierda — derecha", ud: "arriba — abajo", d1: "en diagonal", d2: "en la otra diagonal", cw: "círculo horario", ccw: "círculo antihorario" },
      cycle: (i, n) => `vuelta ${i} de ${n}`,
      still: "teléfono y cabeza quietos — solo siguen los ojos",
      fix: "Llama", fixSub: ["mira la llama: forma, color, parpadeo", "la mecha, la base azul, el núcleo claro", "parpadea solo si escuece", "las lágrimas son normales", "te fuiste en pensamientos — busca un rasgo: color o forma"],
      round: (i) => `ronda ${i} de 3`,
      tapFix: "la mirada dejó la llama — toca y vuelve", returned: "de vuelta",
      close: "Cierra los ojos", closeSub: "sostén la imagen de la llama entre las cejas", closeHint: "cuando se disuelva — toca la pantalla, con los ojos cerrados",
      held: (s) => `la imagen duró ${s}`, openEyes: "Abre los ojos",
      soft: "A través de la llama", softSub: ["la llama, las sombras, el agua — todo a la vez", "no te aferres a nada", "¿qué queda: imágenes, calor, pensamientos?"],
      out: "Inhala… y exhala despacio", snuff: "Apaga la vela — toca la llama",
      resSub: "cuánto duró la imagen con los ojos cerrados", resNone: "una imagen pálida que se funde rápido — ese es el trabajo",
      last: (s) => `la última vez — ${s}`,
    },
    fr: {
      title: "Regard sur la bougie",
      open: ["Une bougie sur l'eau. Échauffement des yeux, trois tours avec la flamme, regard doux.", "Pose le téléphone à hauteur des yeux, à bout de bras. Baisse la lumière de la pièce.", "L'écran est la bougie : l'empreinte de la flamme, yeux fermés, sera réelle."],
      openShort: ["Une bougie sur l'eau. La flamme — et son empreinte, yeux fermés."],
      safety: "Une bougie oui, le soleil jamais. Picotement, douleur ou pression dans les yeux — stop. Pas en cas d'épilepsie photosensible.",
      light: "Allumer", done: "Fini",
      warm: "Échauffement", warmHint: "seuls les yeux bougent, la tête reste immobile",
      seg: { lr: "gauche — droite", ud: "haut — bas", d1: "en diagonale", d2: "l'autre diagonale", cw: "un cercle dans le sens horaire", ccw: "un cercle dans l'autre sens" },
      cycle: (i, n) => `tour ${i} sur ${n}`,
      still: "téléphone et tête immobiles — seuls les yeux suivent",
      fix: "Flamme", fixSub: ["regarde la flamme : forme, couleur, vacillement", "la mèche, la base bleue, le cœur clair", "cligne seulement si ça pique", "les larmes sont normales", "parti dans les pensées — trouve un trait : couleur ou forme"],
      round: (i) => `tour ${i} sur 3`,
      tapFix: "le regard a quitté la flamme — touche et reviens", returned: "revenu",
      close: "Ferme les yeux", closeSub: "garde l'image de la flamme entre les sourcils", closeHint: "quand elle se dissout — touche l'écran, yeux fermés",
      held: (s) => `l'image a tenu ${s}`, openEyes: "Ouvre les yeux",
      soft: "À travers la flamme", softSub: ["la flamme, les ombres, l'eau — tout à la fois", "ne t'accroche à rien", "que reste-t-il : images, chaleur, pensées ?"],
      out: "Inspire… et expire lentement", snuff: "Éteins la bougie — touche la flamme",
      resSub: "le temps que l'image a tenu, yeux fermés", resNone: "une image pâle qui fond vite — c'est cela, le travail",
      last: (s) => `la dernière fois — ${s}`,
    },
    de: {
      title: "Kerzenblick",
      open: ["Eine Kerze auf dem Wasser. Augen aufwärmen, drei Runden mit der Flamme, ein weicher Blick.", "Stell das Handy auf Augenhöhe, eine Armlänge entfernt. Mach das Licht im Raum leiser.", "Der Bildschirm ist die Kerze: der Abdruck der Flamme hinter geschlossenen Augen wird echt sein."],
      openShort: ["Eine Kerze auf dem Wasser. Die Flamme — und ihr Abdruck hinter geschlossenen Augen."],
      safety: "Eine Kerze ja, die Sonne nie. Brennen, Schmerz oder Druck in den Augen — stopp. Nicht bei fotosensitiver Epilepsie.",
      light: "Anzünden", done: "Fertig",
      warm: "Aufwärmen", warmHint: "nur die Augen bewegen sich, der Kopf bleibt still",
      seg: { lr: "links — rechts", ud: "hoch — runter", d1: "diagonal", d2: "die andere Diagonale", cw: "ein Kreis im Uhrzeigersinn", ccw: "ein Kreis gegen den Uhrzeigersinn" },
      cycle: (i, n) => `Runde ${i} von ${n}`,
      still: "Handy und Kopf still — nur die Augen folgen",
      fix: "Flamme", fixSub: ["schau in die Flamme: Form, Farbe, Flackern", "der Docht, die blaue Basis, der helle Kern", "blinzle nur, wenn es brennt", "Tränen sind normal", "in Gedanken abgeschweift — finde ein Merkmal: Farbe oder Form"],
      round: (i) => `Runde ${i} von 3`,
      tapFix: "der Blick hat die Flamme verlassen — tippe und komm zurück", returned: "zurück",
      close: "Schließ die Augen", closeSub: "halte das Bild der Flamme zwischen den Brauen", closeHint: "wenn es sich auflöst — tippe auf den Bildschirm, Augen zu",
      held: (s) => `das Bild hielt ${s}`, openEyes: "Öffne die Augen",
      soft: "Durch die Flamme", softSub: ["Flamme, Schatten, Wasser — alles zugleich", "halte an nichts fest", "was bleibt: Bilder, Wärme, Gedanken?"],
      out: "Einatmen… und langsam aus", snuff: "Lösch die Kerze — berühre die Flamme",
      resSub: "so lange hielt das Bild mit geschlossenen Augen", resNone: "ein blasses Bild, das schnell schmilzt — genau das ist die Arbeit",
      last: (s) => `letztes Mal — ${s}`,
    },
    th: {
      title: "จ้องเปลวเทียน",
      open: ["เทียนบนผิวน้ำ อุ่นสายตา สามรอบกับเปลวไฟ แล้วมองอย่างนุ่มนวล", "ตั้งโทรศัพท์ระดับสายตา ห่างหนึ่งช่วงแขน หรี่ไฟในห้องลง", "จอคือเทียน ภาพติดตาของเปลวไฟเมื่อหลับตาจะเป็นของจริง"],
      openShort: ["เทียนบนผิวน้ำ เปลวไฟ และรอยประทับของมันเมื่อหลับตา"],
      safety: "เทียนได้ ดวงอาทิตย์ไม่เด็ดขาด แสบ ปวด หรือตึงในตา ให้หยุด ไม่เหมาะกับผู้มีโรคลมชักที่ไวต่อแสง",
      light: "จุดเทียน", done: "เสร็จ",
      warm: "อุ่นสายตา", warmHint: "ขยับแค่ตา ศีรษะนิ่ง",
      seg: { lr: "ซ้าย — ขวา", ud: "ขึ้น — ลง", d1: "แนวทแยง", d2: "แนวทแยงอีกด้าน", cw: "วงกลมตามเข็มนาฬิกา", ccw: "วงกลมทวนเข็มนาฬิกา" },
      cycle: (i, n) => `รอบ ${i} จาก ${n}`,
      still: "โทรศัพท์และศีรษะนิ่ง ให้ตาเป็นผู้ตาม",
      fix: "เปลวไฟ", fixSub: ["มองเปลวไฟ รูปทรง สี การไหว", "ไส้เทียน ฐานสีน้ำเงิน แกนสว่าง", "กะพริบตาเมื่อแสบเท่านั้น", "น้ำตาไหลเป็นเรื่องปกติ", "หลุดไปกับความคิด หาลักษณะเดียว สีหรือรูปทรง"],
      round: (i) => `รอบ ${i} จาก 3`,
      tapFix: "สายตาหลุดจากเปลวไฟ แตะแล้วกลับมา", returned: "กลับมาแล้ว",
      close: "หลับตา", closeSub: "ประคองภาพเปลวไฟไว้ระหว่างคิ้ว", closeHint: "เมื่อภาพจางหาย แตะจอโดยไม่ลืมตา",
      held: (s) => `ภาพอยู่ได้ ${s}`, openEyes: "ลืมตา",
      soft: "มองทะลุเปลวไฟ", softSub: ["เปลวไฟ เงา ผิวน้ำ ทั้งหมดพร้อมกัน", "ไม่ยึดอะไรไว้", "อะไรยังอยู่ ภาพ ความอุ่น ความคิด?"],
      out: "หายใจเข้า… แล้วหายใจออกช้าๆ", snuff: "ดับเทียน แตะที่เปลวไฟ",
      resSub: "ภาพอยู่ได้นานเท่านี้เมื่อหลับตา", resNone: "ภาพจางและละลายเร็ว นั่นแหละคือการฝึก",
      last: (s) => `ครั้งก่อน — ${s}`,
    },
    vi: {
      title: "Nhìn ngọn nến",
      open: ["Ngọn nến trên mặt nước. Khởi động mắt, ba vòng với ngọn lửa, ánh nhìn mềm.", "Đặt điện thoại ngang tầm mắt, cách một sải tay. Giảm đèn trong phòng.", "Màn hình chính là ngọn nến: dấu ấn ngọn lửa khi nhắm mắt sẽ là thật."],
      openShort: ["Ngọn nến trên mặt nước. Ngọn lửa — và dấu ấn của nó khi nhắm mắt."],
      safety: "Nến thì được, mặt trời thì không bao giờ. Cay, đau hoặc căng trong mắt — dừng lại. Không dành cho người động kinh nhạy cảm ánh sáng.",
      light: "Thắp nến", done: "Xong",
      warm: "Khởi động", warmHint: "chỉ mắt chuyển động, đầu giữ yên",
      seg: { lr: "trái — phải", ud: "lên — xuống", d1: "theo đường chéo", d2: "đường chéo còn lại", cw: "vòng theo chiều kim đồng hồ", ccw: "vòng ngược chiều kim đồng hồ" },
      cycle: (i, n) => `vòng ${i} / ${n}`,
      still: "điện thoại và đầu giữ yên — chỉ mắt dõi theo",
      fix: "Ngọn lửa", fixSub: ["nhìn ngọn lửa: hình dáng, màu, sự lay động", "bấc nến, chân lửa xanh, lõi sáng", "chỉ chớp mắt khi cay", "chảy nước mắt là bình thường", "trôi theo suy nghĩ — tìm một nét: màu hoặc hình"],
      round: (i) => `vòng ${i} / 3`,
      tapFix: "ánh nhìn rời ngọn lửa — chạm và quay lại", returned: "đã quay lại",
      close: "Nhắm mắt", closeSub: "giữ hình ngọn lửa giữa hai chân mày", closeHint: "khi nó tan — chạm màn hình, vẫn nhắm mắt",
      held: (s) => `hình ảnh giữ được ${s}`, openEyes: "Mở mắt",
      soft: "Xuyên qua ngọn lửa", softSub: ["ngọn lửa, bóng tối, mặt nước — tất cả cùng lúc", "không bám vào gì", "còn lại gì: hình ảnh, hơi ấm, suy nghĩ?"],
      out: "Hít vào… và thở ra chậm", snuff: "Tắt nến — chạm vào ngọn lửa",
      resSub: "hình ảnh giữ được bấy lâu khi nhắm mắt", resNone: "hình nhạt và tan nhanh — đó chính là luyện tập",
      last: (s) => `lần trước — ${s}`,
    },
  };
  const I = window.DSMi18n;
  if (I && I.extend) Object.keys(TX).forEach((l) => I.extend(l, { [`rite.${ID}`]: TX[l].title }));

  const CSS = `
  .tr-night, .tr-cv, .tr-blur, .tr-black { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; }
  .tr-night { z-index: 1; }
  .tr-blur { z-index: 1; }
  .tr-cv { z-index: 2; transition: filter 2.4s ease; }
  .tr-black { z-index: 6; background: #000; opacity: 0; transition: opacity .7s ease; }
  .tr-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 3; padding: 0 22px; transition: opacity 1.6s ease; }
  .tr-word { font-family: var(--serif); font-size: clamp(38px, 11vw, 60px); font-weight: 400; letter-spacing: .01em; line-height: 1.05; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .tr-sub { margin-top: 10px; font-size: 16px; line-height: 1.35; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .tr-hint { margin-top: 8px; font-size: 13.5px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .tr-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .tr-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .tr-line.safe { font-family: inherit; font-size: 13px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.62)); }
  .rite-trat .tr-top { position: relative; z-index: 7; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-trat .tr-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .rite-trat .rite-x { transition: opacity 1s ease; }
  .rite-trat.eyes-closed .rite-x { opacity: .18; }
  .rite-trat .tr-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; gap: 14px; align-items: flex-end; pointer-events: none; }
  .rite-trat .tr-foot > * { pointer-events: auto; }`;

  /* ---------- the flame itself: a small fragment shader. A candle flame is a diffusion flame: a dark vapour zone right
   * above the wick, a thin blue base where the burning is clean, a bright yellow-white soot core and an orange envelope
   * that thins and breaks up at the tip. The column bends higher up and licks slowly; the tip tears in fine turbulence. */
  const FS = `
  precision mediump float;
  uniform vec2 uRes; uniform float uT, uSway, uLife, uFlick, uBright;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x), mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x), f.y); }
  float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*n(p); p*=2.03; a*=0.5; } return s; }
  void main(){
    vec2 uv = gl_FragCoord.xy/uRes;
    float asp = uRes.x/uRes.y;
    float H = 0.8*uLife*(1.0+uFlick);
    float y = (uv.y-0.09)/max(H,0.001);
    float x = (uv.x-0.5)*asp;
    float yy = clamp(y,0.0,1.0);
    float lick = fbm(vec2(uT*0.8, yy*1.5 - uT*1.25)) - 0.5;
    x -= uSway*yy*yy*0.2 + lick*0.07*yy*yy;
    x += (fbm(vec2(x*9.0, y*6.0 - uT*4.2)) - 0.5)*0.04*yy*yy*yy;
    float wd = 0.29*pow(yy+0.02,0.5)*pow(max(1.0-yy,0.0),0.92)*(0.9+0.1*uLife);
    float d = abs(x)/max(wd,0.0001);
    float bottom = smoothstep(-0.06, 0.07, y);
    float top = 1.0 - smoothstep(0.8, 1.0, y);
    float body = (1.0 - smoothstep(0.55, 1.0, d))*bottom*top;
    float core = (1.0 - smoothstep(0.15, 0.62, d))*smoothstep(0.07, 0.24, y)*(1.0 - smoothstep(0.42, 0.78, y));
    float darkz = (1.0 - smoothstep(0.0, 0.42, d))*(1.0 - smoothstep(0.03, 0.17, y))*smoothstep(-0.04,0.02,y);
    float blue = smoothstep(0.3, 0.75, d)*(1.0 - smoothstep(0.92, 1.3, d))*(1.0 - smoothstep(0.06, 0.3, y))*smoothstep(-0.07, 0.01, y);
    float aura = exp(-max(d-0.9,0.0)*2.6)*smoothstep(-0.05,0.1,y)*(1.0-smoothstep(0.7,1.05,y))*0.10;
    vec3 outer = mix(vec3(1.0,0.56,0.14), vec3(0.95,0.32,0.06), smoothstep(0.45, 1.0, y));
    vec3 col = outer*body*(0.9 - 0.4*yy);
    col += vec3(1.0,0.84,0.5)*body*(1.0 - smoothstep(0.25, 0.9, d))*0.65;
    col += vec3(1.0,0.97,0.88)*core*1.15;
    col *= 1.0 - darkz*0.72;
    col += vec3(0.16,0.3,1.0)*blue*0.62;
    col += vec3(1.0,0.5,0.15)*aura;
    float brk = smoothstep(0.5, 1.0, y)*fbm(vec2(x*14.0, y*10.0 - uT*6.5));
    col *= 1.0 - brk*0.65;
    col = clamp(col*uBright, 0.0, 1.0);
    gl_FragColor = vec4(col, max(col.r, max(col.g, col.b)));
  }`;

  function FlameGL() {
    const cv = document.createElement("canvas");
    const gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = sh(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p,0.0,1.0); }");
    const fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return null;
    const pr = gl.createProgram();
    gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = {};
    ["uRes", "uT", "uSway", "uLife", "uFlick", "uBright"].forEach((k) => { u[k] = gl.getUniformLocation(pr, k); });
    return {
      cv,
      size(wpx, hpx) { if (cv.width !== wpx || cv.height !== hpx) { cv.width = wpx; cv.height = hpx; gl.viewport(0, 0, wpx, hpx); } },
      draw(o) {
        gl.uniform2f(u.uRes, cv.width, cv.height);
        gl.uniform1f(u.uT, o.t); gl.uniform1f(u.uSway, o.sway); gl.uniform1f(u.uLife, o.life);
        gl.uniform1f(u.uFlick, o.flick); gl.uniform1f(u.uBright, o.bright);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
      destroy() { try { const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } catch (_) {} },
    };
  }

  /* ---------- a cheap 2D flame if WebGL is not there (same colours, no turbulence) */
  function flame2D(cv) {
    const g = cv.getContext("2d");
    return {
      cv,
      size(wpx, hpx) { if (cv.width !== wpx || cv.height !== hpx) { cv.width = wpx; cv.height = hpx; } },
      draw(o) {
        const w = cv.width, h = cv.height;
        g.clearRect(0, 0, w, h);
        const H = h * 0.8 * o.life * (1 + o.flick), by = h * 0.91, cx = w / 2;
        if (H < 2) return;
        const lean = o.sway * H * 0.2;
        const shape = (k) => {
          g.beginPath();
          g.moveTo(cx, by + H * 0.04);
          g.bezierCurveTo(cx - H * 0.2 * k, by - H * 0.05, cx - H * 0.16 * k, by - H * 0.55, cx + lean, by - H);
          g.bezierCurveTo(cx + H * 0.16 * k, by - H * 0.55, cx + H * 0.2 * k, by - H * 0.05, cx, by + H * 0.04);
          g.fill();
        };
        g.globalCompositeOperation = "lighter";
        let gr = g.createLinearGradient(0, by, 0, by - H);
        gr.addColorStop(0, `rgba(60,90,255,${0.5 * o.bright})`); gr.addColorStop(0.15, `rgba(255,150,40,${0.8 * o.bright})`); gr.addColorStop(1, "rgba(240,80,10,0)");
        g.fillStyle = gr; shape(1);
        gr = g.createLinearGradient(0, by - H * 0.1, 0, by - H * 0.75);
        gr.addColorStop(0, `rgba(255,248,225,${0.95 * o.bright})`); gr.addColorStop(1, "rgba(255,220,140,0)");
        g.fillStyle = gr; shape(0.5);
        g.globalCompositeOperation = "source-over";
      },
      destroy() {},
    };
  }

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_trat_v1", []);
    const cfg = Object.assign({ seen: false }, ls.get("dsm_trat_cfg", {}));
    const inProgram = Boolean(ctx.stepSec);
    const phone = matchMedia && matchMedia("(pointer: coarse)").matches;

    /* ---------- time: the original is 10 min warm-up + 3 rounds (2–3 min each) + 2 min soft gaze ≈ 21 min.
     * Inside «Разгрузка глаз и ума» the eyes were already warmed by the two practices before it: one warm-up cycle. */
    const plan = (() => {
      const total = Math.max(240, ctx.stepSec || 1260);
      const cycles = inProgram ? 1 : clamp(Math.round((total * 0.476) / 150), 1, 4);
      const warm = inProgram ? 150 : cycles * 150 * clamp((total * 0.476) / (cycles * 150), 0.5, 1);
      const exit = clamp(total * 0.04, 30, 50);
      const soft = clamp(total * 0.09, 40, 120);
      const per = (total - warm - soft - exit) / 3;
      const fix = clamp(per * 0.62, 30, 180);
      return { cycles, warm, fix, img: clamp(per - fix + 40, 45, 150), soft, exit };
    })();
    const SEGS = ["lr", "ud", "d1", "d2", "cw", "ccw"];
    const SEGW = { lr: 30, ud: 30, d1: 15, d2: 15, cw: 30, ccw: 30 };

    let alive = true, ended = false, phase = "open", e = 0, pe = 0, line = -1;
    let round = 0, held = [], returns = 0, jolts = 0, lastJolt = -9, lastTap = -9, tapHinted = false, closeAt = 0;
    let life = 0, lifeT = 0, flameVis = 1, dim = 0, dimT = 0.55, soft = 0, emberA = 0, ghost = null, smoke = [], snuffed = false;
    let lastO = null, rate = 0, steady = 1, sway = 0, swayV = 0, lastRoll = null, flick = 0;
    const offs = [];
    const chop0 = W.params.chopT != null ? W.params.chopT : W.params.chop;

    if (!document.getElementById("trat-css")) {
      const st = document.createElement("style");
      st.id = "trat-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-trat");
    scr.insertAdjacentHTML("beforeend", `
      <div class="tr-top layer">
        <div class="tr-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="tr-center"><div class="tr-word"></div><div class="tr-sub"></div><div class="tr-hint"></div></div>
      <div class="tr-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { word: $(".tr-word"), sub: $(".tr-sub"), hint: $(".tr-hint"), center: $(".tr-center"), foot: $(".tr-foot") };
    $(".rite-x").addEventListener("click", () => end(false));

    const night = document.createElement("div"); night.className = "tr-night";
    const blur = document.createElement("div"); blur.className = "tr-blur";
    const cv = document.createElement("canvas"); cv.className = "tr-cv";
    const black = document.createElement("div"); black.className = "tr-black";
    [night, blur, cv, black].forEach((el) => document.body.appendChild(el));
    const g = cv.getContext("2d");
    const FL = FlameGL() || flame2D(document.createElement("canvas"));
    offs.push(() => { FL.destroy(); [night, blur, cv, black].forEach((el) => el.remove()); });

    let w = 0, h = 0, dpr = 1;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = innerWidth; h = innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    addEventListener("resize", fit);
    offs.push(() => removeEventListener("resize", fit));

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const placeCenter = () => { ui.center.style.top = `${Math.max(64, Math.min(innerHeight * 0.14, W.horizonY() - 200))}px`; };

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
      el.className = `tr-line ${o.cls || ""}`;
      el.textContent = text;
      el.style.top = `${o.y}px`;
      document.body.appendChild(el);
      const wp = W.screenToWater(innerWidth / 2, Math.max(W.horizonY() + 40, innerHeight * 0.55));
      if (wp && o.ripple !== false) W.ripple(wp[0], wp[1], 0.4);
      if (el.animate) el.animate([{ opacity: 0, transform: "translateY(22px)", filter: "blur(6px)" }, { opacity: 1, transform: "translateY(0)", filter: "blur(0)" }], { duration: 1100, easing: "cubic-bezier(.2,.7,.2,1)" });
      offs.push(() => el.remove());
      return el;
    }
    function stone(label, fn, o = {}) {
      const el = ctx.stoneEl({ seed: o.seed || 940 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStones = () => { ui.foot.innerHTML = ""; };

    /* ---------- where the candle stands: on a flat stone in the shallow water in front of the person */
    function geo() {
      const hy = W.horizonY();
      const m = Math.min(w, h);
      const F = clamp(m * 0.25, 74, 170); // flame height
      const sy = clamp(hy + (h - hy) * 0.5, h * 0.5, h * 0.8); // waterline at the stone
      const cw = F * 0.52, ch = F * 0.74;
      const top = sy - ch;
      return { hy, m, F, sy, cw, ch, top, cx: w / 2, fb: top - F * 0.05 }; // fb: flame base (just above the wax)
    }

    /* ---------- the darkened room around the candle: the place stays, but only its faint shapes */
    let lastNight = "";
    function paintNight(G) {
      const a = dim;
      const fy = G.fb - G.F * 0.4;
      const warm = life * flameVis;
      const bg = a < 0.005 ? "none" : `radial-gradient(ellipse ${Math.round(G.m * 0.95)}px ${Math.round(G.m * 1.05)}px at 50% ${Math.round(fy)}px, rgba(${Math.round(lerp(4, 30, warm))},${Math.round(lerp(5, 16, warm))},${Math.round(lerp(8, 6, warm))},${(a * lerp(0.86, 0.3, warm)).toFixed(3)}) 0%, rgba(4,5,8,${(a * 0.86).toFixed(3)}) 55%, rgba(2,3,6,${(a * 0.95).toFixed(3)}) 100%)`;
      if (bg !== lastNight) { lastNight = bg; night.style.background = bg; }
    }
    let lastBlur = -1;
    function paintSoft() {
      const b = Math.round(ease(soft) * clamp(Math.min(w, h) * 0.03, 8, 18) * 2) / 2;
      if (b === lastBlur) return;
      lastBlur = b;
      blur.style.backdropFilter = blur.style.webkitBackdropFilter = b <= 0 ? "none" : `blur(${b}px)`;
      cv.style.filter = b <= 0 ? "" : `blur(${(b * 0.45).toFixed(1)}px)`;
    }

    /* ---------- drawing the candle, its light, its reflection */
    function glow(x, y, rx, ry, stops) {
      g.save();
      g.translate(x, y);
      g.scale(1, ry / rx);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      stops.forEach(([o, c]) => gr.addColorStop(o, c));
      g.fillStyle = gr;
      g.fillRect(-rx, -rx, rx * 2, rx * 2);
      g.restore();
    }
    const glints = [];
    for (let i = 0; i < 46; i++) glints.push({ v: Math.random(), off: (Math.random() + Math.random() + Math.random() - 1.5) * 1.1, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.8, len: 0.5 + Math.random() });
    const rock = [];
    { let v = 0; for (let i = 0; i < 48; i++) { v = v * 0.7 + (Math.random() - 0.5) * 0.08; rock.push(v); } for (let i = 0; i < 6; i++) rock[47 - i] = lerp(rock[47 - i], rock[0], (6 - i) / 7); }
    const grain = [];
    for (let i = 0; i < 60; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()); grain.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, b: Math.random() }); }
    const drips = [{ x: -0.36, l: 0.28, w: 0.09 }, { x: 0.22, l: 0.16, w: 0.07 }, { x: 0.41, l: 0.09, w: 0.06 }];

    function draw(dt) {
      const G = geo();
      const { F, sy, cw, ch, top, cx, fb } = G;
      g.clearRect(0, 0, w, h);
      paintNight(G);
      const L = life * flameVis;
      const bright = 0.92 + flick * 0.9;
      const fx = cx, fy = fb - F * 0.42;

      // 1. the light of the flame on the air and on the water
      if (L > 0.01) {
        g.globalCompositeOperation = "lighter";
        glow(fx, fy, F * 3.4, F * 3.4, [[0, `rgba(255,150,70,${0.16 * L * bright})`], [0.35, `rgba(255,120,50,${0.06 * L * bright})`], [1, "rgba(255,100,40,0)"]]);
        glow(fx, fy, F * 0.95, F * 1.15, [[0, `rgba(255,196,120,${0.32 * L * bright})`], [0.5, `rgba(255,150,70,${0.1 * L * bright})`], [1, "rgba(255,140,60,0)"]]);
        // a warm pool of light on the water around the stone
        glow(cx, sy + F * 0.08, F * 2.6, F * 0.55, [[0, `rgba(255,150,80,${0.2 * L})`], [1, "rgba(255,120,60,0)"]]);
        g.globalCompositeOperation = "source-over";
      }

      // 2. the reflection: the flame upside down in the water, cut into ripples, and a broken column of glints
      const mirror = sy + F * 0.06;
      if (L > 0.01) {
        g.globalCompositeOperation = "lighter";
        const fwCss = FL.cv.width / dpr, fhCss = FL.cv.height / dpr;
        const ry0 = 2 * mirror - fb; // where the flame base lands in the mirror
        const sh = 3, rows = FL.cv.height;
        for (let i = 0; i * sh < fhCss * 0.95; i++) {
          const yy = ry0 + i * sh;
          if (yy > h) break;
          const sY = rows * 0.91 - (i + 1) * sh * dpr;
          if (sY < 0) break;
          const depth = clamp01((yy - mirror) / (h - mirror + 1));
          const off = Math.sin(yy * 0.11 + e * 2.1) * (1 + depth * 7) + Math.sin(yy * 0.37 - e * 3.3) * depth * 3;
          const ww = fwCss * (1 + depth * 0.3);
          g.globalAlpha = 0.42 * L * (1 - depth * 0.7) * (0.85 + 0.15 * Math.sin(yy * 0.5 + e * 5));
          g.drawImage(FL.cv, 0, sY, FL.cv.width, sh * dpr, fx - ww / 2 + off, yy, ww, sh + 0.6);
        }
        g.globalAlpha = 1;
        glow(cx, mirror + (h - mirror) * 0.42, F * 0.32, (h - mirror) * 0.55, [[0, `rgba(255,150,70,${0.12 * L})`], [1, "rgba(255,120,60,0)"]]);
        for (const q of glints) {
          const yy = mirror + F * 0.9 + Math.pow(q.v, 0.9) * (h - mirror - F * 0.9);
          const depth = clamp01((yy - mirror) / (h - mirror + 1));
          const x = cx + q.off * (F * 0.12 + depth * F * 0.7) + Math.sin(q.ph + e * 0.4) * 2;
          const tw = Math.pow(0.5 + 0.5 * Math.sin(q.ph + e * q.sp * 2.6), 4);
          const a = tw * 0.55 * L * (1 - depth * 0.5);
          if (a < 0.01) continue;
          const len = (3 + depth * 12) * q.len;
          g.fillStyle = `rgba(255,${Math.round(180 + 50 * tw)},${Math.round(110 + 60 * tw)},${a.toFixed(3)})`;
          g.fillRect(x - len / 2, yy, len, 1 + depth);
        }
        g.globalCompositeOperation = "source-over";
      }

      // 3. the flat stone: dark basalt, wet, its rim catching the flame
      g.save();
      g.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const r = 1 + rock[i % 48];
        const px = cx + Math.cos(a) * cw * 1.45 * r, py = sy + Math.sin(a) * cw * 0.3 * r * (Math.sin(a) > 0 ? 1.25 : 1);
        if (i) g.lineTo(px, py); else g.moveTo(px, py);
      }
      g.closePath();
      let gr = g.createRadialGradient(cx - cw * 0.3, sy - cw * 0.12, cw * 0.1, cx, sy, cw * 1.5);
      gr.addColorStop(0, `rgb(${Math.round(36 + 40 * L)},${Math.round(34 + 26 * L)},${Math.round(34 + 14 * L)})`);
      gr.addColorStop(1, "rgb(12,13,15)");
      g.fillStyle = gr;
      g.fill();
      // wet speckles on the basalt catching the flame
      for (const q of grain) {
        g.fillStyle = `rgba(255,${Math.round(170 + 60 * q.b)},120,${(0.05 + 0.22 * q.b * L).toFixed(3)})`;
        g.fillRect(cx + q.x * cw * 1.3, sy + q.y * cw * 0.22, 1.2, 1);
      }
      g.beginPath();
      g.ellipse(cx, sy - 1, cw * 1.4, cw * 0.26, 0, Math.PI * 1.06, Math.PI * 1.94);
      g.strokeStyle = `rgba(255,190,120,${0.32 * L})`;
      g.lineWidth = 1.2;
      g.stroke();
      // the waterline around the stone
      g.beginPath();
      g.ellipse(cx, sy + cw * 0.12, cw * 1.6, cw * 0.27, 0, 0.08 * Math.PI, 0.92 * Math.PI);
      g.strokeStyle = `rgba(255,180,120,${0.14 * L + 0.03})`;
      g.lineWidth = 1;
      g.stroke();
      g.restore();

      // 4. the candle: ivory wax, lit from within near the top (light scatters inside the wax), dark lower down
      const x0 = cx - cw / 2;
      g.save();
      g.beginPath();
      g.moveTo(x0, top);
      g.lineTo(x0, sy - cw * 0.08);
      g.ellipse(cx, sy - cw * 0.08, cw / 2, cw * 0.1, 0, Math.PI, 0, true);
      g.lineTo(x0 + cw, top);
      g.closePath();
      g.clip();
      gr = g.createLinearGradient(x0, 0, x0 + cw, 0);
      gr.addColorStop(0, "rgba(0,0,0,0.62)"); gr.addColorStop(0.3, "rgba(0,0,0,0.18)"); gr.addColorStop(0.55, "rgba(0,0,0,0.05)"); gr.addColorStop(1, "rgba(0,0,0,0.7)");
      const lv = L;
      const vg = g.createLinearGradient(0, top, 0, sy);
      vg.addColorStop(0, `rgb(${Math.round(70 + 185 * lv)},${Math.round(56 + 150 * lv)},${Math.round(44 + 100 * lv)})`);
      vg.addColorStop(0.22, `rgb(${Math.round(58 + 140 * lv)},${Math.round(48 + 112 * lv)},${Math.round(40 + 76 * lv)})`);
      vg.addColorStop(1, `rgb(${Math.round(26 + 30 * lv)},${Math.round(23 + 22 * lv)},${Math.round(22 + 14 * lv)})`);
      g.fillStyle = vg;
      g.fillRect(x0, top - 2, cw, ch + cw * 0.2);
      // subsurface glow right under the melt pool
      g.globalCompositeOperation = "lighter";
      glow(cx, top + cw * 0.05, cw * 0.62, cw * 0.55, [[0, `rgba(255,170,90,${0.55 * lv * bright})`], [1, "rgba(255,120,60,0)"]]);
      g.globalCompositeOperation = "source-over";
      g.fillStyle = gr;
      g.fillRect(x0, top - 2, cw, ch + cw * 0.2);
      // wax drips
      for (const d of drips) {
        const dx = cx + d.x * cw, dw = d.w * cw, dl = d.l * ch;
        const dg = g.createLinearGradient(0, top, 0, top + dl);
        dg.addColorStop(0, `rgba(${Math.round(120 + 135 * lv)},${Math.round(100 + 110 * lv)},${Math.round(80 + 70 * lv)},0.9)`);
        dg.addColorStop(1, "rgba(60,50,40,0)");
        g.fillStyle = dg;
        g.beginPath();
        g.moveTo(dx - dw / 2, top);
        g.lineTo(dx - dw / 2, top + dl - dw / 2);
        g.arc(dx, top + dl - dw / 2, dw / 2, Math.PI, 0, true);
        g.lineTo(dx + dw / 2, top);
        g.fill();
      }
      g.restore();
      // the top: a ring of wax and the melt pool, glowing
      g.beginPath();
      g.ellipse(cx, top, cw / 2, cw * 0.1, 0, 0, Math.PI * 2);
      g.fillStyle = `rgb(${Math.round(80 + 170 * lv)},${Math.round(66 + 140 * lv)},${Math.round(52 + 96 * lv)})`;
      g.fill();
      g.beginPath();
      g.ellipse(cx, top + cw * 0.01, cw * 0.38, cw * 0.065, 0, 0, Math.PI * 2);
      gr = g.createRadialGradient(cx, top, 0, cx, top, cw * 0.38);
      gr.addColorStop(0, `rgba(255,214,150,${0.95 * lv})`); gr.addColorStop(1, `rgba(220,150,80,${0.5 * lv})`);
      g.fillStyle = lv > 0.02 ? gr : "rgb(70,60,50)";
      g.fill();

      // 5. the wick: a dark curl with a glowing tip
      const wkH = F * 0.14;
      g.beginPath();
      g.moveTo(cx, top + 1);
      g.quadraticCurveTo(cx - wkH * 0.05, top - wkH * 0.6, cx + wkH * 0.18 + sway * wkH * 0.1, top - wkH);
      g.strokeStyle = "rgb(24,18,15)";
      g.lineWidth = Math.max(1.4, F * 0.022);
      g.lineCap = "round";
      g.stroke();
      const ember = Math.max(L, emberA);
      if (ember > 0.01) {
        g.globalCompositeOperation = "lighter";
        glow(cx + wkH * 0.18, top - wkH, F * 0.05, F * 0.05, [[0, `rgba(255,110,40,${0.9 * ember})`], [1, "rgba(255,60,20,0)"]]);
        g.globalCompositeOperation = "source-over";
      }

      // 6. the flame (rendered by the shader, added as light)
      const fwCss = F * 0.62, fhCss = F * 1.18;
      FL.size(Math.round(fwCss * dpr), Math.round(fhCss * dpr));
      FL.draw({ t: e, sway: clamp(sway, -1.4, 1.4), life, flick, bright: flameVis });
      if (L > 0.005) {
        g.globalCompositeOperation = "lighter";
        g.drawImage(FL.cv, fx - fwCss / 2, fb - fhCss * 0.91, fwCss, fhCss);
        g.globalCompositeOperation = "source-over";
      }

      // 7. smoke after the candle is snuffed: a thin grey ribbon that rises, curls and thins out
      if (smoke.length) {
        for (const p of smoke) { p.age += dt; p.y -= (18 + p.age * 14) * dt; p.x += Math.sin(p.age * 1.7 + p.ph) * 10 * dt + p.age * 2 * dt; }
        smoke = smoke.filter((p) => p.age < 7);
        g.lineCap = "round";
        for (let i = 1; i < smoke.length; i++) {
          const a = smoke[i - 1], b = smoke[i];
          if (b.born - a.born > 0.2) continue;
          const al = clamp01(0.32 * (1 - b.age / 7) * Math.min(1, b.age * 3));
          g.strokeStyle = `rgba(196,198,206,${al.toFixed(3)})`;
          g.lineWidth = 1 + b.age * 2.2;
          g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
        }
      }

      // 8. the imprint of the flame after the eyes open: an after-image in its complementary colours, melting
      if (ghost) {
        ghost.k = Math.max(0, ghost.k - dt / ghost.dur);
        const k = ghost.k;
        const gy = fy;
        g.globalCompositeOperation = "lighter";
        glow(fx, gy + F * 0.05, F * 0.24 * (1 + (1 - k) * 0.5), F * 0.5 * (1 + (1 - k) * 0.3), [[0, `rgba(120,150,255,${0.32 * k})`], [0.55, `rgba(150,110,240,${0.14 * k})`], [1, "rgba(110,90,220,0)"]]);
        glow(fx, gy + F * 0.12, F * 0.1, F * 0.2, [[0, `rgba(170,230,255,${0.3 * k * k})`], [1, "rgba(140,200,255,0)"]]);
        g.globalCompositeOperation = "source-over";
        if (k <= 0) ghost = null;
      }

      // 9. the ember of the warm-up: a spark with a short tail of light
      if (emberA > 0.01 && phase === "warm") drawEmber(G);
    }

    /* ---------- warm-up: the paths of the original drawn by an ember across the whole screen */
    let trail = [], segIdx = -1, prevEnd = null;
    function emberPos(G, seg, u, tSeg) {
      const ax = w * 0.4, ay = Math.min(h * 0.34, w * 0.75);
      const cx = w / 2, cy = clamp(G.fb - G.F * 0.4, h * 0.36, h * 0.52);
      const per = seg === "cw" || seg === "ccw" ? 8 : 6;
      const s = Math.sin((2 * Math.PI * tSeg) / per);
      let x = 0, y = 0;
      if (seg === "lr") x = s;
      else if (seg === "ud") y = s;
      else if (seg === "d1") { x = s; y = s; }
      else if (seg === "d2") { x = s; y = -s; }
      else {
        const th = ((seg === "cw" ? 1 : -1) * 2 * Math.PI * tSeg) / per;
        x = Math.sin(th); y = -Math.cos(th);
      }
      void u;
      return [cx + x * ax, cy + y * ay];
    }
    let ePos = null;
    function drawEmber() {
      if (!ePos) return;
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < trail.length; i++) {
        const p = trail[i];
        const k = (i + 1) / trail.length;
        glow(p[0], p[1], 3 + 5 * k, 3 + 5 * k, [[0, `rgba(255,150,60,${0.12 * k * emberA})`], [1, "rgba(255,100,30,0)"]]);
      }
      const fl = 0.85 + 0.15 * Math.sin(e * 23) * Math.sin(e * 7.1);
      glow(ePos[0], ePos[1], 42, 42, [[0, `rgba(255,170,80,${0.4 * emberA * fl})`], [1, "rgba(255,110,40,0)"]]);
      glow(ePos[0], ePos[1], 7, 7, [[0, `rgba(255,246,220,${0.95 * emberA})`], [0.6, `rgba(255,190,110,${0.6 * emberA})`], [1, "rgba(255,140,60,0)"]]);
      g.globalCompositeOperation = "source-over";
    }
    function warmStep(dt, G) {
      const scale = plan.warm / (plan.cycles * 150);
      const cyc = 150 * scale;
      const k = Math.min(plan.cycles - 1, Math.floor(pe / cyc));
      let tc = pe - k * cyc;
      let si = 0;
      while (si < SEGS.length - 1 && tc > SEGW[SEGS[si]] * scale) { tc -= SEGW[SEGS[si]] * scale; si++; }
      const seg = SEGS[si];
      const gi = k * SEGS.length + si;
      if (gi !== segIdx) {
        prevEnd = ePos ? ePos.slice() : [G.cx, G.fb - G.F * 0.9];
        segIdx = gi;
        surface(ui.sub, T.seg[seg]);
        if (si === 0 && plan.cycles > 1) surface(ui.hint, T.cycle(k + 1, plan.cycles));
        SN.haptic("soft");
      }
      const p = emberPos(G, seg, 0, tc);
      const bl = ease(tc / 1.6);
      ePos = prevEnd && bl < 1 ? [lerp(prevEnd[0], p[0], bl), lerp(prevEnd[1], p[1], bl)] : p;
      trail.push(ePos.slice());
      if (trail.length > 14) trail.shift();
      emberA = Math.min(1, emberA + dt * 0.8);
    }

    /* ---------- the phone: how still it is (gyroscope) and how it swings (the flame lags behind like a real one) */
    function readSensors(dt) {
      if (!SN || !SN.hasMotion) { steady = 1; return; }
      const o = [SN.roll || 0, SN.pitch || 0, SN.heading != null ? (SN.heading * Math.PI) / 180 : 0];
      if (lastO) {
        let dh = o[2] - lastO[2];
        if (dh > Math.PI) dh -= 2 * Math.PI; else if (dh < -Math.PI) dh += 2 * Math.PI;
        const v = (Math.abs(o[0] - lastO[0]) + Math.abs(o[1] - lastO[1]) + Math.abs(dh)) / Math.max(dt, 0.008);
        rate = rate * 0.88 + v * 0.12;
        const dr = (o[0] - lastO[0]) / Math.max(dt, 0.008) + dh / Math.max(dt, 0.008) * 0.5;
        swayV += clamp(-dr * 0.9, -3, 3) * dt * 6;
      }
      lastO = o;
      steady = 1 - clamp01((rate - 0.07) / 0.45);
    }

    /* ---------- flow */
    let openEls = [];
    function openRite() {
      placeCenter();
      W.set("chop", Math.min(chop0, 0.35));
      dimT = 0.55;
      const lines = !cfg.seen && !inProgram ? T.open : T.openShort;
      const every = 2.4;
      let y = Math.max(74, Math.min(innerHeight * 0.13, W.horizonY() - 170));
      const put = (txt, o) => {
        if (phase !== "open") return null;
        const el = rise(txt, { ...o, y });
        openEls.push(el);
        y += el.getBoundingClientRect().height + 14;
        return el;
      };
      lines.forEach((l, i) => later(0.3 + i * every, () => put(l, { cls: i === 0 ? "" : "small" })));
      if (inProgram) { /* short opening */ }
      const tN = 0.3 + lines.length * every;
      later(tN, () => put(T.safety, { cls: "safe", ripple: false }));
      later(Math.min(tN + 0.6, inProgram ? 2.4 : 99), () => {
        if (phase !== "open") return;
        stone(T.light, () => {
          clearStones();
          cfg.seen = true;
          ls.set("dsm_trat_cfg", cfg);
          try { if (SN && SN.enable) SN.enable(); } catch (_) {}
          openEls.forEach((el, i) => setTimeout(() => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove()), i * 110));
          openEls = [];
          ignite();
          later(2.6, startWarm);
        }, { mineral: "jade" });
      });
      if (soundOn() && AC.playBreath) later(0.6, () => AC.playBreath({ inhale: false, dur: 4.5, level: 0.28, warmth: 0.7 }));
    }
    // a spark on the wick; the flame catches small and blue, then climbs and settles
    function ignite() {
      emberA = 1;
      lifeT = 1;
      life = 0.05;
      dimT = 0.82;
      SN.haptic("light");
      if (soundOn() && AC.playStone) AC.playStone({ size: 0.25, ring: 0.3, soft: 1, gain: 0.012 });
      later(1.2, () => { emberA = 0; });
    }

    function startWarm() {
      if (phase === "warm") return;
      clearOpen();
      phase = "warm"; pe = 0; segIdx = -1;
      clearStones();
      AMB.duck(0.38);
      placeCenter();
      surface(ui.word, T.warm);
      later(1.2, () => surface(ui.hint, T.warmHint));
    }
    function clearOpen() { openEls.forEach((el) => el.remove()); openEls = []; clearStones(); }
    function startFix() {
      clearOpen();
      round++;
      phase = "fix"; pe = 0; line = -1; tapHinted = round > 1;
      emberA = 0; ePos = null; trail = [];
      flameVis = 1;
      dimT = 0.9;
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive || phase !== "fix") return;
        placeCenter();
        surface(ui.word, T.fix);
        surface(ui.hint, T.round(round));
      });
      SN.haptic("light");
    }
    function startClose() {
      phase = "close"; pe = 0;
      ui.center.style.opacity = "1";
      surface(ui.word, T.close);
      surface(ui.sub, T.closeSub);
      surface(ui.hint, round === 1 ? T.closeHint : "");
      SN.haptic("medium");
      later(0.5, () => SN.haptic("soft"));
      if (soundOn()) AC.playCue(196, 1.1, 0.02);
    }
    function startImage() {
      phase = "image"; pe = 0;
      closeAt = e;
      black.style.opacity = "1";
      scr.classList.add("eyes-closed");
      ui.center.style.opacity = "0";
    }
    // the image dissolved (a touch with closed eyes) — or the round goes on by itself
    function dissolved(byTouch) {
      if (phase !== "image") return;
      const sec = e - closeAt;
      held.push(byTouch ? Math.round(sec) : null);
      phase = "ghost"; pe = 0;
      SN.haptic("soft");
      if (!byTouch) { SN.haptic("medium"); later(0.6, () => SN.haptic("medium")); if (soundOn()) AC.playCue(262, 0.9, 0.018); }
      flameVis = 0;
      later(1.4, () => {
        black.style.opacity = "0";
        scr.classList.remove("eyes-closed");
        ghost = { k: 1, dur: 4.2 };
        blowAll([ui.word, ui.sub, ui.hint]).then(() => {
          if (!alive) return;
          ui.center.style.opacity = "1";
          surface(ui.word, round < 3 ? T.openEyes : "");
          if (byTouch) surface(ui.sub, T.held(mmss(sec)));
        });
      });
      later(5.2, () => { if (round < 3) startFix(); else startSoft(); });
    }
    function startSoft() {
      phase = "soft"; pe = 0; line = -1;
      flameVis = 1;
      dimT = 0.7;
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive || phase !== "soft") return;
        placeCenter();
        surface(ui.word, T.soft);
      });
      if (soundOn() && AC.playBreath) AC.playBreath({ inhale: false, dur: 6, level: 0.24, warmth: 0.6 });
    }
    function startExit() {
      phase = "exit"; pe = 0;
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive) return;
        ui.center.style.opacity = "1";
        surface(ui.sub, T.out);
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 4, level: 0.32 }); later(4.2, () => AC.playBreath({ inhale: false, dur: 6, level: 0.3 })); }
        if (SN.breathPulse) SN.breathPulse("in", 4);
        later(Math.min(10, plan.exit * 0.3), () => { if (phase === "exit") { phase = "snuff"; pe = 0; surface(ui.sub, T.snuff); } });
      });
    }
    function snuff() {
      if (snuffed) return;
      snuffed = true;
      phase = "after"; pe = 0;
      lifeT = 0;
      emberA = 1;
      const G = geo();
      const wx = G.cx + G.F * 0.14 * 0.18, wy = G.top - G.F * 0.14;
      for (let i = 0; i < 80; i++) later(i * 0.06, () => smoke.push({ x: wx + Math.sin(i * 0.4) * 0.6, y: wy, age: 0, born: e, ph: i * 0.21 }));
      later(2.5, () => { emberA = 0; });
      SN.haptic("soft");
      if (soundOn() && AC.playBreath) AC.playBreath({ inhale: false, dur: 0.9, level: 0.2, warmth: 0.4 });
      surface(ui.sub, "");
      later(3.2, finale);
    }

    function finale() {
      dimT = 0.35;
      const prev = history.length ? history[history.length - 1] : null;
      const got = held.filter((s) => s != null);
      history.push({ at: Date.now(), held, returns, jolts, sec: Math.round(e) });
      ls.set("dsm_trat_v1", history.slice(-30));
      if (ctx.track) ctx.track("trataka_done", { rounds: held.length, held: got.join(","), returns, jolts });
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive) return;
        placeCenter();
        surface(ui.word, got.length ? held.map((s) => (s == null ? "·" : mmss(s))).join("  ") : "·");
        surface(ui.sub, got.length ? T.resSub : "");
        later(0.8, () => surface(ui.hint, got.length ? "" : T.resNone));
        const pg = prev && prev.held ? prev.held.filter((s) => s != null) : [];
        if (pg.length) later(3.2, () => surface(ui.hint, T.last(pg.map(mmss).join("  "))));
        later(1.2, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
      });
    }

    /* ---------- touch anywhere, blind: depends on the moment */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".tr-top, .tr-foot, .stone, button, a, input");
    function tap() {
      if (e - lastTap < 0.7) return;
      lastTap = e;
      if (phase === "image") return dissolved(true);
      if (phase === "fix") {
        returns++;
        if (ctx.addReturn) ctx.addReturn();
        flick = Math.max(flick, 0.12);
        SN.haptic("soft");
        surface(ui.hint, T.returned);
        later(2.4, () => { if (ui.hint.dataset.t === T.returned) surface(ui.hint, T.round(round)); });
        return;
      }
      if (phase === "snuff") snuff();
    }
    const pdown = (ev) => { if (!alive || skip(ev)) return; tap(); };
    const key = (ev) => { if (ev.code === "Space" || ev.key === " " || ev.key === "Enter") { if (phase === "image" || phase === "fix" || phase === "snuff") { ev.preventDefault(); tap(); } } };
    window.addEventListener("pointerdown", pdown, true);
    window.addEventListener("keydown", key);
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => {
      window.removeEventListener("pointerdown", pdown, true);
      window.removeEventListener("keydown", key);
      document.documentElement.dataset.riteTap = "";
    });

    /* ---------- frame */
    let fN = 0;
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt; pe += dt;
      ctx.addTime(dt);
      readSensors(dt);
      const moving = SN && SN.hasMotion && steady < 0.3;
      // the flame: a damped pendulum pushed by the phone's swing and by small drafts; brightness flickers with it
      fN += dt;
      const draft = Math.sin(e * 0.37) * 0.25 + Math.sin(e * 1.13 + 1.7) * 0.12 + (Math.random() - 0.5) * 0.04;
      swayV += (-sway * 7 - swayV * 2.6 + draft * 0.9) * dt;
      sway += swayV * dt;
      flick = flick * Math.pow(0.04, dt) + (Math.random() < dt * (moving ? 5 : 0.35) ? 0.05 + Math.random() * 0.06 : 0);
      life = lifeT > life ? Math.min(lifeT, life + dt * (life < 0.35 ? 0.35 : 0.9)) : Math.max(lifeT, life - dt * 1.6);
      dim = lerp(dim, dimT, 1 - Math.pow(0.25, dt));
      soft = phase === "soft" ? Math.min(1, soft + dt / 6) : Math.max(0, soft - dt / 3);
      paintSoft();

      if (phase === "warm") {
        const G = geo();
        warmStep(dt, G);
        ui.center.style.opacity = pe > 6 ? "0.5" : "1";
        if (moving && e - lastJolt > 6) { lastJolt = e; jolts++; surface(ui.hint, T.still); later(4, () => { if (ui.hint.dataset.t === T.still) surface(ui.hint, T.warmHint); }); }
        if (pe > plan.warm) { emberA = Math.max(0, emberA - dt * 2); startFix(); }
      } else if (phase === "fix") {
        const L = T.fixSub;
        const li = Math.min(L.length - 1, Math.floor((pe / plan.fix) * L.length * 1.1));
        if (li !== line && pe > 1.2) { line = li; surface(ui.sub, L[li]); }
        // the words step back: only the flame
        ui.center.style.opacity = pe > 9 ? "0.22" : "1";
        if (!tapHinted && pe > 20) { tapHinted = true; surface(ui.hint, T.tapFix); later(6, () => { if (ui.hint.dataset.t === T.tapFix) surface(ui.hint, T.round(round)); }); }
        if (moving && e - lastJolt > 6) { lastJolt = e; jolts++; }
        if (pe > plan.fix) startClose();
      } else if (phase === "close") {
        if (pe > 2.2) startImage();
      } else if (phase === "image") {
        if (pe > plan.img) dissolved(false);
      } else if (phase === "soft") {
        const L = T.softSub;
        const li = Math.min(L.length - 1, Math.floor((pe / plan.soft) * L.length));
        if (li !== line) { line = li; surface(ui.sub, L[li]); }
        ui.center.style.opacity = pe > 8 ? "0.5" : "1";
        if (pe > plan.soft) startExit();
      } else if (phase === "snuff") {
        if (pe > 20) snuff();
      }
      W.set("chop", lerp(Math.min(chop0, 0.35), 0.12, clamp01(dim)));
      draw(dt);
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".tr-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", chop0);
      W.set("tint", [1, 1, 1, 0]);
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
    window.__trat = {
      phase: () => phase, held: () => held.slice(), plan,
      skip: (p) => ({ warm: () => { ignite(); life = 1; startWarm(); }, fix: () => { life = lifeT = 1; startFix(); }, close: startClose, soft: () => { round = 3; life = lifeT = 1; startSoft(); }, exit: startExit, snuff })[p](),
      at: (sec) => { pe = sec; },
      tap,
    };
    offs.push(() => { delete window.__trat; });

    openRite();
    return { destroy: cleanup };
  });
})();
