/* Rite: «Поле звука» (catalog: pole-zvuka) — «Озеро слушает».
 * Open listening to the whole sound field at once, without grabbing any one source.
 *   open    — a few lines from the water, a line about the microphone, one stop-line, one stone «listen»
 *             (the microphone is asked for inside that touch, so iOS / Telegram can show their prompt).
 *   enter   — the app's own nature falls silent: what is left is the real sound of the person's place.
 *             The lake listens with them: every real sound (a step, a car, a bird, a cup) is a ring on the water.
 *             One microphone cannot tell direction, so the lake places a sound by its character, the way the ear
 *             judges distance: high and loud = near (low on the screen), low and quiet = far (at the horizon) —
 *             air absorbs high frequencies and loudness falls with distance. The same sound comes back to its own
 *             spot, so over minutes the water becomes a map of this place. The view slowly widens: the whole field.
 *   observe — the same, quieter words. Silence turns the water to glass («silence has a texture too»).
 *             A touch anywhere (blind) = «I got stuck on one sound»: the view narrows for a breath and opens again.
 *             No microphone (denied, Telegram, desktop without one): the person draws the rings — a touch where the
 *             sound was heard; then the lake's own nature stays on, softly.
 *   exit    — the microphone is given back, one breath, nature returns, «body, support, breath», «open your eyes —
 *             what do you hear now?»; the map of sounds glows for a moment; how many sounds, near / far, the
 *             longest silence; one stone.
 * Nothing is recorded: only band levels are read, frame by frame. Exit runs once. Journal: dsm_pole_v1. */
(function () {
  "use strict";
  const ID = "pole-zvuka";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const ruN = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many);

  /* ---------- words (ru/en first-class; the rest hand-written; unknown → en) */
  const TX = {
    ru: {
      title: "Поле звука",
      open: ["Пять минут. Ничего не выбирать — слышать всё сразу.", "Природа здесь стихнет. Останется звук твоего места.", "Озеро будет слушать с тобой: каждый звук — круг на воде."],
      openShort: ["Слышать всё сразу. Озеро слушает с тобой."],
      mic: "Микрофон слушает только здесь и сейчас. Ничего не записывается и никуда не уходит.",
      safety: "Клонит в сон или звуки тревожат — не продавливай: почувствуй вес тела, можно выйти.",
      begin: "Слушать", done: "Готово",
      enter: "Всё сразу", enterSub: ["можно закрыть глаза", "ближнее и дальнее, громкое и тихое", "не выбирай источник — поле звучит целиком", "вес тела на опоре — твой якорь"],
      observe: "Поле",
      obs: ["что звучит близко, что далеко", "прилип к одному звуку — заметь и отпусти", "что поверх, что в глубине", "тишина между звуками — тоже поле", "мысль — тоже звук в голове. Пусть звучит", "челюсть мягкая, язык свободен"],
      silence: "тихо. У тишины есть фактура — слушай её",
      tapHint: "прилип к одному звуку — коснись воды и отпусти",
      caught: "снова всё поле",
      noMic: "Микрофона нет — круги рисуешь ты: услышал звук — коснись воды там, где он.",
      noMicHint: "близкий звук — ниже, далёкий — у горизонта",
      out: "Собери внимание", outSub: "один глубокий вдох… медленный выдох", body: "отметь тело, опору, дыхание", eyes: "открой глаза. Что слышно теперь?",
      resSub: (n, p) => `${ruN(n, "звук", "звука", "звуков")} в ${p} ${ruN(p, "месте", "местах", "местах")} вокруг`,
      resNear: (a, b) => `${a} рядом · ${b} вдали`,
      resSil: (s) => `самая долгая тишина — ${s}`,
      resNone: "было тихо — ты слушал саму тишину",
      last: (n) => `в прошлый раз — ${n}`,
    },
    en: {
      title: "Field of sound",
      open: ["Five minutes. Choose nothing — hear everything at once.", "The nature here will fall silent. The sound of your own place will remain.", "The lake will listen with you: every sound is a ring on the water."],
      openShort: ["Hear everything at once. The lake listens with you."],
      mic: "The microphone only listens here and now. Nothing is recorded or sent anywhere.",
      safety: "Drowsy, or the sounds feel alarming — don't push: feel the weight of your body; you can stop.",
      begin: "Listen", done: "Done",
      enter: "All at once", enterSub: ["you can close your eyes", "near and far, loud and quiet", "don't pick a source — the field sounds as one", "the weight of your body on its support — your anchor"],
      observe: "Field",
      obs: ["what sounds near, what far", "stuck on one sound — notice it and let go", "what is on top, what is in the depth", "the silence between sounds is the field too", "a thought is a sound in the head too. Let it sound", "jaw soft, tongue loose"],
      silence: "quiet. Silence has a texture — listen to it",
      tapHint: "stuck on one sound — touch the water and let go",
      caught: "the whole field again",
      noMic: "No microphone — you draw the rings: hear a sound, touch the water where it is.",
      noMicHint: "a near sound — lower, a far one — at the horizon",
      out: "Gather your attention", outSub: "one deep breath in… a slow breath out", body: "notice the body, the support, the breath", eyes: "open your eyes. What do you hear now?",
      resSub: (n, p) => `${n === 1 ? "sound" : "sounds"} in ${p} ${p === 1 ? "place" : "places"} around you`,
      resNear: (a, b) => `${a} near · ${b} far`,
      resSil: (s) => `the longest silence — ${s}`,
      resNone: "it was quiet — you listened to silence itself",
      last: (n) => `last time — ${n}`,
    },
    uk: {
      title: "Поле звуку",
      open: ["П'ять хвилин. Нічого не обирати — чути все одразу.", "Природа тут стихне. Залишиться звук твого місця.", "Озеро слухатиме з тобою: кожен звук — коло на воді."],
      openShort: ["Чути все одразу. Озеро слухає з тобою."],
      mic: "Мікрофон слухає лише тут і зараз. Нічого не записується й нікуди не йде.",
      safety: "Хилить у сон чи звуки тривожать — не продавлюй: відчуй вагу тіла, можна вийти.",
      begin: "Слухати", done: "Готово",
      enter: "Усе одразу", enterSub: ["можна заплющити очі", "ближнє і дальнє, гучне і тихе", "не обирай джерело — поле звучить цілим", "вага тіла на опорі — твій якір"],
      observe: "Поле",
      obs: ["що звучить близько, що далеко", "прилип до одного звуку — поміть і відпусти", "що зверху, що в глибині", "тиша між звуками — теж поле", "думка — теж звук у голові. Хай звучить", "щелепа м'яка, язик вільний"],
      silence: "тихо. У тиші є фактура — слухай її",
      tapHint: "прилип до одного звуку — торкнись води й відпусти",
      caught: "знову все поле",
      noMic: "Мікрофона немає — кола малюєш ти: почув звук — торкнись води там, де він.",
      noMicHint: "близький звук — нижче, далекий — біля обрію",
      out: "Збери увагу", outSub: "один глибокий вдих… повільний видих", body: "поміть тіло, опору, дихання", eyes: "розплющ очі. Що чути тепер?",
      resSub: (n, p) => `звук(ів) у ${p} місц(ях) довкола`,
      resNear: (a, b) => `${a} поруч · ${b} вдалині`,
      resSil: (s) => `найдовша тиша — ${s}`,
      resNone: "було тихо — ти слухав саму тишу",
      last: (n) => `минулого разу — ${n}`,
    },
    es: {
      title: "Campo de sonido",
      open: ["Cinco minutos. No elegir nada — oírlo todo a la vez.", "La naturaleza de aquí callará. Quedará el sonido de tu propio lugar.", "El lago escuchará contigo: cada sonido es un círculo en el agua."],
      openShort: ["Oírlo todo a la vez. El lago escucha contigo."],
      mic: "El micrófono solo escucha aquí y ahora. No se graba ni se envía nada.",
      safety: "Si te da sueño o los sonidos te inquietan — no fuerces: siente el peso del cuerpo; puedes parar.",
      begin: "Escuchar", done: "Listo",
      enter: "Todo a la vez", enterSub: ["puedes cerrar los ojos", "lo cercano y lo lejano, lo fuerte y lo suave", "no elijas una fuente — el campo suena entero", "el peso del cuerpo en su apoyo — tu ancla"],
      observe: "Campo",
      obs: ["qué suena cerca, qué lejos", "te pegaste a un sonido — nótalo y suéltalo", "qué está encima, qué en el fondo", "el silencio entre sonidos también es el campo", "un pensamiento también es un sonido en la cabeza. Deja que suene", "mandíbula suave, lengua suelta"],
      silence: "silencio. El silencio tiene textura — escúchalo",
      tapHint: "te pegaste a un sonido — toca el agua y suelta",
      caught: "todo el campo otra vez",
      noMic: "No hay micrófono — los círculos los dibujas tú: oyes un sonido, toca el agua donde está.",
      noMicHint: "un sonido cercano — más abajo, uno lejano — en el horizonte",
      out: "Recoge la atención", outSub: "una inhalación profunda… una exhalación lenta", body: "nota el cuerpo, el apoyo, la respiración", eyes: "abre los ojos. ¿Qué oyes ahora?",
      resSub: (n, p) => `${n === 1 ? "sonido" : "sonidos"} en ${p} ${p === 1 ? "lugar" : "lugares"} a tu alrededor`,
      resNear: (a, b) => `${a} cerca · ${b} lejos`,
      resSil: (s) => `el silencio más largo — ${s}`,
      resNone: "hubo silencio — escuchaste el silencio mismo",
      last: (n) => `la última vez — ${n}`,
    },
    fr: {
      title: "Champ sonore",
      open: ["Cinq minutes. Ne rien choisir — tout entendre à la fois.", "La nature ici va se taire. Il restera le son de ton propre lieu.", "Le lac écoutera avec toi : chaque son est un cercle sur l'eau."],
      openShort: ["Tout entendre à la fois. Le lac écoute avec toi."],
      mic: "Le micro n'écoute qu'ici et maintenant. Rien n'est enregistré ni envoyé.",
      safety: "Si tu somnoles ou si les sons t'inquiètent — ne force pas : sens le poids du corps ; tu peux arrêter.",
      begin: "Écouter", done: "Fini",
      enter: "Tout à la fois", enterSub: ["tu peux fermer les yeux", "le proche et le lointain, le fort et le doux", "ne choisis pas de source — le champ sonne d'un seul tenant", "le poids du corps sur son appui — ton ancre"],
      observe: "Champ",
      obs: ["ce qui sonne près, ce qui sonne loin", "accroché à un son — remarque-le et lâche", "ce qui est en surface, ce qui est en profondeur", "le silence entre les sons fait aussi partie du champ", "une pensée est aussi un son dans la tête. Laisse-la sonner", "mâchoire douce, langue libre"],
      silence: "calme. Le silence a une texture — écoute-la",
      tapHint: "accroché à un son — touche l'eau et lâche",
      caught: "tout le champ à nouveau",
      noMic: "Pas de micro — c'est toi qui dessines les cercles : un son, touche l'eau là où il est.",
      noMicHint: "un son proche — plus bas, un son lointain — à l'horizon",
      out: "Rassemble l'attention", outSub: "une inspiration profonde… une expiration lente", body: "remarque le corps, l'appui, le souffle", eyes: "ouvre les yeux. Qu'entends-tu maintenant ?",
      resSub: (n, p) => `${n === 1 ? "son" : "sons"} en ${p} ${p === 1 ? "endroit" : "endroits"} autour de toi`,
      resNear: (a, b) => `${a} près · ${b} loin`,
      resSil: (s) => `le plus long silence — ${s}`,
      resNone: "c'était calme — tu as écouté le silence lui-même",
      last: (n) => `la dernière fois — ${n}`,
    },
    de: {
      title: "Klangfeld",
      open: ["Fünf Minuten. Nichts auswählen — alles zugleich hören.", "Die Natur hier wird still. Es bleibt der Klang deines eigenen Ortes.", "Der See hört mit dir: jeder Klang ist ein Ring auf dem Wasser."],
      openShort: ["Alles zugleich hören. Der See hört mit dir."],
      mic: "Das Mikrofon hört nur hier und jetzt. Nichts wird aufgenommen oder gesendet.",
      safety: "Wirst du schläfrig oder beunruhigen dich die Geräusche — nicht erzwingen: spür das Gewicht des Körpers; du kannst aufhören.",
      begin: "Hören", done: "Fertig",
      enter: "Alles zugleich", enterSub: ["du kannst die Augen schließen", "nah und fern, laut und leise", "wähl keine Quelle — das Feld klingt als Ganzes", "das Gewicht des Körpers auf der Unterlage — dein Anker"],
      observe: "Feld",
      obs: ["was klingt nah, was fern", "an einem Klang hängen geblieben — bemerken und loslassen", "was liegt oben, was in der Tiefe", "die Stille zwischen den Klängen gehört auch zum Feld", "ein Gedanke ist auch ein Klang im Kopf. Lass ihn klingen", "Kiefer weich, Zunge locker"],
      silence: "still. Die Stille hat eine Textur — hör ihr zu",
      tapHint: "an einem Klang hängen geblieben — tippe aufs Wasser und lass los",
      caught: "wieder das ganze Feld",
      noMic: "Kein Mikrofon — die Ringe zeichnest du: hörst du etwas, tippe dort aufs Wasser, wo es ist.",
      noMicHint: "ein naher Klang — weiter unten, ein ferner — am Horizont",
      out: "Sammle die Aufmerksamkeit", outSub: "ein tiefer Atemzug… langsam aus", body: "spür den Körper, die Unterlage, den Atem", eyes: "öffne die Augen. Was hörst du jetzt?",
      resSub: (n, p) => `${n === 1 ? "Klang" : "Klänge"} an ${p} ${p === 1 ? "Ort" : "Orten"} um dich herum`,
      resNear: (a, b) => `${a} nah · ${b} fern`,
      resSil: (s) => `die längste Stille — ${s}`,
      resNone: "es war still — du hast der Stille selbst zugehört",
      last: (n) => `letztes Mal — ${n}`,
    },
    th: {
      title: "สนามเสียง",
      open: ["ห้านาที ไม่ต้องเลือกอะไร ได้ยินทุกอย่างพร้อมกัน", "เสียงธรรมชาติที่นี่จะเงียบลง เหลือแต่เสียงของที่ที่คุณอยู่", "ทะเลสาบจะฟังไปกับคุณ ทุกเสียงคือวงบนผิวน้ำ"],
      openShort: ["ได้ยินทุกอย่างพร้อมกัน ทะเลสาบฟังไปกับคุณ"],
      mic: "ไมโครโฟนฟังแค่ที่นี่และตอนนี้ ไม่มีการบันทึกหรือส่งไปไหน",
      safety: "ง่วงหรือเสียงทำให้กังวล อย่าฝืน รู้สึกถึงน้ำหนักของร่างกาย หยุดได้เสมอ",
      begin: "ฟัง", done: "เสร็จ",
      enter: "ทั้งหมดพร้อมกัน", enterSub: ["หลับตาได้", "ใกล้และไกล ดังและเบา", "ไม่ต้องเลือกแหล่งเสียง สนามดังเป็นหนึ่งเดียว", "น้ำหนักของร่างกายบนที่รองรับ คือสมอของคุณ"],
      observe: "สนาม",
      obs: ["อะไรดังใกล้ อะไรดังไกล", "ติดอยู่กับเสียงเดียว สังเกตแล้วปล่อย", "อะไรอยู่ข้างบน อะไรอยู่ข้างลึก", "ความเงียบระหว่างเสียงก็เป็นสนามเช่นกัน", "ความคิดก็เป็นเสียงในหัว ปล่อยให้มันดังไป", "กรามนุ่ม ลิ้นผ่อนคลาย"],
      silence: "เงียบ ความเงียบมีเนื้อสัมผัส ฟังมัน",
      tapHint: "ติดอยู่กับเสียงเดียว แตะน้ำแล้วปล่อย",
      caught: "ทั้งสนามอีกครั้ง",
      noMic: "ไม่มีไมโครโฟน คุณวาดวงเอง ได้ยินเสียงแล้วแตะน้ำตรงที่มันอยู่",
      noMicHint: "เสียงใกล้ ต่ำลง เสียงไกล ที่ขอบฟ้า",
      out: "รวบความสนใจ", outSub: "หายใจเข้าลึกหนึ่งครั้ง… หายใจออกช้าๆ", body: "รับรู้ร่างกาย ที่รองรับ ลมหายใจ", eyes: "ลืมตา ตอนนี้ได้ยินอะไร?",
      resSub: (n, p) => `เสียง ใน ${p} ที่รอบตัว`,
      resNear: (a, b) => `${a} ใกล้ · ${b} ไกล`,
      resSil: (s) => `ความเงียบที่ยาวที่สุด — ${s}`,
      resNone: "เงียบสงบ คุณฟังความเงียบเอง",
      last: (n) => `ครั้งก่อน — ${n}`,
    },
    vi: {
      title: "Trường âm thanh",
      open: ["Năm phút. Không chọn gì cả — nghe tất cả cùng lúc.", "Thiên nhiên ở đây sẽ lặng đi. Chỉ còn âm thanh của nơi bạn đang ở.", "Hồ sẽ lắng nghe cùng bạn: mỗi âm thanh là một vòng sóng trên mặt nước."],
      openShort: ["Nghe tất cả cùng lúc. Hồ lắng nghe cùng bạn."],
      mic: "Micro chỉ nghe ở đây và lúc này. Không ghi âm, không gửi đi đâu.",
      safety: "Buồn ngủ hoặc âm thanh làm bạn bất an — đừng gượng: cảm nhận sức nặng cơ thể; có thể dừng.",
      begin: "Lắng nghe", done: "Xong",
      enter: "Tất cả cùng lúc", enterSub: ["có thể nhắm mắt", "gần và xa, to và nhỏ", "đừng chọn nguồn âm — trường âm vang lên như một", "sức nặng cơ thể trên chỗ tựa — chiếc neo của bạn"],
      observe: "Trường âm",
      obs: ["cái gì vang gần, cái gì vang xa", "dính vào một âm thanh — nhận ra và buông", "cái gì ở trên, cái gì ở sâu", "khoảng lặng giữa các âm thanh cũng là trường âm", "suy nghĩ cũng là âm thanh trong đầu. Cứ để nó vang", "hàm mềm, lưỡi thả lỏng"],
      silence: "yên lặng. Sự im lặng có kết cấu — hãy nghe nó",
      tapHint: "dính vào một âm thanh — chạm vào nước và buông",
      caught: "lại cả trường âm",
      noMic: "Không có micro — bạn tự vẽ vòng sóng: nghe thấy âm thanh, chạm vào nước ở chỗ nó.",
      noMicHint: "âm gần — thấp hơn, âm xa — ở đường chân trời",
      out: "Gom sự chú ý", outSub: "một hơi hít sâu… thở ra chậm", body: "nhận biết cơ thể, chỗ tựa, hơi thở", eyes: "mở mắt. Giờ bạn nghe thấy gì?",
      resSub: (n, p) => `âm thanh ở ${p} nơi quanh bạn`,
      resNear: (a, b) => `${a} gần · ${b} xa`,
      resSil: (s) => `khoảng lặng dài nhất — ${s}`,
      resNone: "rất yên — bạn đã nghe chính sự im lặng",
      last: (n) => `lần trước — ${n}`,
    },
  };
  const I = window.DSMi18n;
  if (I && I.extend) Object.keys(TX).forEach((l) => I.extend(l, { [`rite.${ID}`]: TX[l].title }));

  const CSS = `
  .pz-rings { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 2; }
  .pz-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 3; padding: 0 22px; transition: opacity 1.6s ease; }
  .pz-word { font-family: var(--serif); font-size: clamp(40px, 12vw, 64px); font-weight: 400; letter-spacing: .01em; line-height: 1.05; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .pz-sub { margin-top: 10px; font-size: 16px; line-height: 1.35; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .pz-hint { margin-top: 8px; font-size: 13.5px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .pz-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .pz-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .pz-line.safe { font-family: inherit; font-size: 13px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.62)); }
  .rite-pole .pz-top { position: relative; z-index: 7; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-pole .pz-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .rite-pole .pz-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; gap: 14px; align-items: flex-end; pointer-events: none; }
  .rite-pole .pz-foot > * { pointer-events: auto; }`;

  /* ---------- the ear: band levels of the room, frame by frame (nothing is kept).
   * Each band has its own floor that falls fast and rises slowly, so a steady fridge or air-conditioner becomes the
   * background (like a listener's own habituation), and what stands above it is an event. */
  async function openEar() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (_) { return null; }
    const AC2 = window.AudioContext || window.webkitAudioContext;
    let ac;
    try { ac = new AC2(); } catch (_) { stream.getTracks().forEach((tr) => tr.stop()); return null; }
    try { await ac.resume(); } catch (_) {}
    const src = ac.createMediaStreamSource(stream);
    const an = ac.createAnalyser();
    an.fftSize = 2048;
    an.smoothingTimeConstant = 0.15;
    src.connect(an);
    const fb = new Float32Array(an.frequencyBinCount);
    const binHz = ac.sampleRate / an.fftSize;
    const NB = 18, F0 = 90, F1 = 9000;
    const bands = [];
    for (let i = 0; i < NB; i++) {
      const lo = F0 * Math.pow(F1 / F0, i / NB), hi = F0 * Math.pow(F1 / F0, (i + 1) / NB);
      bands.push({ a: Math.max(1, Math.floor(lo / binHz)), b: Math.max(Math.floor(lo / binHz) + 1, Math.ceil(hi / binHz)), fc: Math.sqrt(lo * hi) });
    }
    const floor = new Float32Array(NB).fill(NaN);
    const lev = new Float32Array(NB).fill(NaN);
    const ex = new Float32Array(NB);
    let frames = 0;
    const R = { E: 0, peak: 0, centroid: 0, ok: true };
    R.read = (dt, inEvent) => {
      an.getFloatFrequencyData(fb);
      frames++;
      let E = 0, peak = 0, cw = 0, cs = 0;
      for (let i = 0; i < NB; i++) {
        const B = bands[i];
        let p = 0;
        for (let k = B.a; k < B.b; k++) { const d = fb[k]; p += Math.pow(10, (isFinite(d) ? Math.max(d, -140) : -140) / 10); }
        const raw = 10 * Math.log10(p / (B.b - B.a) + 1e-14);
        // a few frames of smoothing: a single FFT bin of noise jumps by ±6 dB, a real sound does not vanish in 50 ms
        const db = isNaN(lev[i]) ? raw : (lev[i] = lev[i] * 0.55 + raw * 0.45);
        if (isNaN(lev[i])) lev[i] = raw;
        // the floor is the room's own mean level: it learns fast at first, then slowly, and barely moves during a sound
        if (isNaN(floor[i])) floor[i] = db;
        else if (frames < 40) floor[i] += (db - floor[i]) * 0.2;
        else floor[i] += (db - floor[i]) * Math.min(1, dt / (inEvent ? 30 : db < floor[i] ? 2 : 7));
        const x = frames < 40 ? 0 : Math.max(0, db - floor[i] - 4);
        ex[i] = x;
        E += x;
        if (x > peak) peak = x;
        cw += x * Math.log2(B.fc);
        cs += x;
      }
      R.E = E;
      R.peak = peak;
      R.centroid = cs > 0 ? Math.pow(2, cw / cs) : 0;
      return R;
    };
    R.stop = () => { try { stream.getTracks().forEach((tr) => tr.stop()); } catch (_) {} try { ac.close(); } catch (_) {} R.ok = false; };
    return R;
  }

  /* ---------- the rings' light: a thin crest of sky on each ring (the shader draws the water itself),
   * and a faint glow where a sound keeps coming back — the map of the place */
  function Rings(cv, W) {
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
    const list = [];
    const day = () => (W.daylight ? W.daylight() : 0.6);
    function add(wx, wz, amp, life) { list.push({ x: wx, z: wz, amp, age: 0, life: life || 4.6 }); if (list.length > 40) list.shift(); }
    function step(dt, spots, mapK, vis) {
      g.clearRect(0, 0, w, h);
      if (vis <= 0.01) return;
      const dk = day();
      const col = dk > 0.45 ? "255,255,255" : "206,222,255";
      const gain = (dk > 0.45 ? 0.32 : 0.4) * vis;
      const hy = W.horizonY();
      g.globalCompositeOperation = "lighter";
      for (let i = list.length - 1; i >= 0; i--) {
        const r = list[i];
        r.age += dt;
        if (r.age > r.life) { list.splice(i, 1); continue; }
        const c = W.waterToScreen(r.x, 0, r.z);
        if (!c) continue;
        const s = clamp01((c[1] - hy) / Math.max(40, h - hy)); // 0 at the horizon, 1 at the bottom edge
        // the crest of the same ring the water shader draws (front = age × 1.15 m), projected exactly
        for (let k = 0; k < 2; k++) {
          const a0 = r.age - k * 0.55;
          if (a0 <= 0.05) continue;
          const R = a0 * 1.15;
          const px0 = W.waterToScreen(r.x - R, 0, r.z), px1 = W.waterToScreen(r.x + R, 0, r.z);
          const pz0 = W.waterToScreen(r.x, 0, r.z - R), pz1 = W.waterToScreen(r.x, 0, r.z + R);
          if (!px0 || !px1 || !pz1) continue;
          const rx = Math.abs(px1[0] - px0[0]) / 2;
          const yFar = pz1[1], yNear = pz0 ? pz0[1] : c[1] + (c[1] - yFar);
          const ry = Math.abs(yNear - yFar) / 2, cy = (yNear + yFar) / 2;
          const a = gain * (0.25 + 0.75 * r.amp) * Math.exp(-a0 * 0.75) * clamp01(a0 / 0.3) * (k ? 0.45 : 0.8) * (0.5 + 0.5 * s);
          if (a < 0.006 || rx < 1) continue;
          g.strokeStyle = `rgba(${col},${a.toFixed(3)})`;
          g.lineWidth = 0.6 + 0.9 * s;
          g.beginPath();
          g.ellipse(c[0], cy, rx, Math.max(0.5, ry), 0, 0, Math.PI * 2);
          g.stroke();
        }
      }
      // the map: where sounds keep returning, the water holds a faint warm glow
      for (const sp of spots) {
        const c = W.waterToScreen(sp.x, 0, sp.z);
        if (!c) continue;
        const s = clamp01((c[1] - hy) / Math.max(40, h - hy));
        const pulse = Math.max(0, 1 - sp.since / 2.2);
        const a = (0.03 + 0.018 * Math.min(sp.n, 8) + 0.12 * pulse + 0.22 * mapK) * vis * (dk > 0.45 ? 0.7 : 1);
        const rx = (8 + 26 * s) * (1 + 0.4 * mapK), ry = rx * (0.22 + 0.3 * s);
        g.save();
        g.translate(c[0], c[1]);
        g.scale(1, ry / rx);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
        gr.addColorStop(0, `rgba(255,226,180,${Math.min(0.6, a).toFixed(3)})`);
        gr.addColorStop(1, "rgba(255,226,180,0)");
        g.fillStyle = gr;
        g.fillRect(-rx, -rx, rx * 2, rx * 2);
        g.restore();
      }
      g.globalCompositeOperation = "source-over";
    }
    return { add, step, destroy() { removeEventListener("resize", fit); g.clearRect(0, 0, w, h); } };
  }

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_pole_v1", []);
    const cfg = Object.assign({ seen: false, micAsked: false }, ls.get("dsm_pole_cfg", {}));
    const inProgram = Boolean(ctx.stepSec);
    // the original: 1 min entering + 3 min holding the field + 1 min exit = 300 s; a program step scales it
    const plan = (() => {
      const total = Math.max(90, ctx.stepSec || 300);
      const exit = clamp(total * 0.2, 30, 60);
      const enter = clamp(total * 0.2, 25, 60);
      return { enter, observe: total - enter - exit - (inProgram ? 2 : 0), exit };
    })();
    let alive = true, ended = false, phase = "open", e = 0, pe = 0, line = -1, vis = 0, mapK = 0;
    let ear = null, earTried = false, listening = false, muteUntil = 0;
    let evOn = false, pend = null, nextSus = 0, lastEv = 0, silFrom = 0, longestSil = 0, silHintAt = -99, tapHinted = false;
    let heard = 0, near = 0, far = 0, caught = 0, lastTap = -9, narrow = 0;
    const spots = [];
    const evLog = [];
    let loudRef = 30;
    const offs = [];
    const chop0 = W.params.chopT != null ? W.params.chopT : W.params.chop;
    const focal0 = W.params.focalT != null ? W.params.focalT : W.params.focal || 1.45;
    let chopNow = Math.min(chop0, 0.35);

    if (!document.getElementById("pole-css")) {
      const st = document.createElement("style");
      st.id = "pole-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-pole");
    scr.insertAdjacentHTML("beforeend", `
      <div class="pz-top layer">
        <div class="pz-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="pz-center"><div class="pz-word"></div><div class="pz-sub"></div><div class="pz-hint"></div></div>
      <div class="pz-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { word: $(".pz-word"), sub: $(".pz-sub"), hint: $(".pz-hint"), center: $(".pz-center"), foot: $(".pz-foot") };
    $(".rite-x").addEventListener("click", () => end(false));

    const ringCv = document.createElement("canvas");
    ringCv.className = "pz-rings";
    document.body.appendChild(ringCv);
    const rings = Rings(ringCv, W);
    offs.push(() => { rings.destroy(); ringCv.remove(); });

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const placeCenter = () => { ui.center.style.top = `${Math.max(64, Math.min(innerHeight * 0.16, W.horizonY() - 190))}px`; };
    // our own haptic (the iOS switch clicks) must not become a ring
    const haptic = (k) => { muteUntil = e + 0.5; SN.haptic(k); };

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
      el.className = `pz-line ${o.cls || ""}`;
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
      const el = ctx.stoneEl({ seed: o.seed || 960 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStones = () => { ui.foot.innerHTML = ""; };

    /* ---------- a sound becomes a ring on the water.
     * Distance by character (one microphone has no direction): air absorbs high frequencies and loudness falls with
     * distance, so a bright, loud sound is near and a dull, quiet one is far. A sound that returns finds its own spot. */
    const LC0 = Math.log2(160), LC1 = Math.log2(5000);
    const SLOTS = [0.5, 0.26, 0.74, 0.38, 0.62, 0.15, 0.85, 0.32, 0.68, 0.2, 0.8, 0.45, 0.55];
    function spotFor(lc, v) {
      let best = null, bd = 9;
      for (const s of spots) {
        const d = Math.abs(s.lc - lc) + Math.abs(s.v - v) * 0.8;
        if (d < bd) { bd = d; best = s; }
      }
      if (best && bd < 0.42) return best;
      const xu = SLOTS[spots.length % SLOTS.length] + (Math.random() - 0.5) * 0.06;
      const s = { lc, v, xu, n: 0, since: 0, x: 0, z: 0 };
      spots.push(s);
      return s;
    }
    function place(s) {
      const hy = W.horizonY();
      const y = hy + 10 + Math.pow(s.v, 1.6) * (innerHeight * 0.93 - hy - 10);
      const wp = W.screenToWater(s.xu * innerWidth, y);
      if (wp) { s.x = wp[0]; s.z = wp[1]; }
      return wp;
    }
    function soundAt(centroid, peakDb, sustain) {
      const lc = Math.log2(Math.max(60, centroid || 600));
      // loudness against this room's own loud sounds (phones and rooms differ by tens of dB)
      if (!sustain) loudRef = Math.max(loudRef * 0.97, peakDb, 26);
      const l = clamp01((peakDb - 8) / Math.max(18, loudRef - 8));
      const v = clamp(0.06 + 0.52 * clamp01((lc - LC0) / (LC1 - LC0)) + 0.3 * l, 0.04, 0.97);
      const s = spotFor(lc, v);
      s.lc = s.lc * 0.85 + lc * 0.15;
      s.v = s.v * 0.85 + v * 0.15;
      const wp = place(s);
      if (!wp) return;
      const jx = (Math.random() - 0.5) * 0.25, jz = (Math.random() - 0.5) * 0.25 * (1 + s.z * 0.05);
      const amp = sustain ? 0.3 + 0.6 * l : 0.45 + 1.25 * l;
      W.ripple(wp[0] + jx, wp[1] + jz, amp);
      rings.add(wp[0] + jx, wp[1] + jz, sustain ? l * 0.6 : l, sustain ? 4 : 5.5);
      if (sustain) return;
      evLog.push([Math.round(e * 10) / 10, Math.round(centroid), Math.round(peakDb), Math.round(v * 100) / 100]);
      if (evLog.length > 200) evLog.shift();
      s.n++;
      s.since = 0;
      heard++;
      if (v > 0.6) near++; else far++;
      if (phase === "enter" || phase === "observe") {
        const sil = e - Math.max(lastEv, silFrom);
        if (sil > longestSil) longestSil = sil;
      }
      lastEv = e;
    }

    /* ---------- the microphone loop: onsets above each band's floor; a long sound keeps sending rings */
    function listen(dt) {
      if (!ear || !listening || !ear.ok) return;
      const r = ear.read(dt, evOn || Boolean(pend));
      if (e < muteUntil) { evOn = r.peak > 6; pend = null; return; }
      const active = r.peak > 10 && r.E > 24;
      if (pend) {
        pend.t += dt;
        if (r.peak > pend.peak) { pend.peak = r.peak; }
        if (r.E > 0) { pend.cw += r.E * Math.log2(Math.max(60, r.centroid)); pend.cs += r.E; }
        if (pend.t >= 0.09) {
          soundAt(Math.pow(2, pend.cw / Math.max(1e-6, pend.cs)), pend.peak, false);
          pend = null;
          nextSus = e + 1.5;
        }
        return;
      }
      if (active && !evOn) {
        evOn = true;
        pend = { t: 0, peak: r.peak, cw: r.E * Math.log2(Math.max(60, r.centroid)), cs: r.E };
      } else if (active && evOn && e > nextSus) {
        soundAt(r.centroid, r.peak, true);
        nextSus = e + 1.6;
      } else if (!active && r.peak < 6) evOn = false;
    }

    /* ---------- flow */
    let openEls = [];
    function openRite() {
      placeCenter();
      W.set("chop", chopNow);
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
      if (!cfg.micAsked || !inProgram) { later(tN, () => put(T.mic, { cls: "safe", ripple: false })); tN += every * 0.8; }
      later(tN, () => put(T.safety, { cls: "safe", ripple: false }));
      later(Math.min(tN + 0.6, inProgram ? 2.4 : 99), () => {
        stone(T.begin, () => {
          clearStones();
          cfg.seen = true;
          ls.set("dsm_pole_cfg", cfg);
          // ask for the microphone right inside the touch (iOS / Telegram show their prompt only from a gesture)
          if (!earTried) {
            earTried = true;
            openEar().then((r) => {
              cfg.micAsked = true;
              ls.set("dsm_pole_cfg", cfg);
              if (!alive) { if (r) r.stop(); return; }
              ear = r;
              if (ear) offs.push(() => ear && ear.stop());
              listening = Boolean(ear);
              if (ctx.track) ctx.track("pole_start", { mic: ear ? 1 : 0 });
              if (!ear) noMic();
            });
          }
          openEls.forEach((el, i) => setTimeout(() => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove()), i * 110));
          openEls = [];
          later(0.8, startEnter);
        }, { mineral: "jade" });
      });
      if (soundOn() && AC.playBreath) later(0.6, () => AC.playBreath({ inhale: false, dur: 4.5, level: 0.3, warmth: 0.6 }));
    }

    function noMic() {
      // the lake's own nature stays on, softly, so there is a field to hear even in a silent room
      AMB.duck(0.25);
      later(phase === "open" ? 2 : 0.4, () => { surface(ui.hint, T.noMic); later(8, () => { if (ui.hint.dataset.t === T.noMic) surface(ui.hint, T.noMicHint); }); later(16, () => { if (ui.hint.dataset.t === T.noMicHint) surface(ui.hint, ""); }); });
    }

    function startEnter() {
      phase = "enter"; pe = 0; line = -1;
      clearStones();
      openEls.forEach((el) => el.remove());
      openEls = [];
      placeCenter();
      surface(ui.word, T.enter);
      silFrom = e;
      lastEv = e;
      haptic("soft");
    }

    function startObserve() {
      if (phase === "observe") return;
      phase = "observe"; pe = 0; line = -1;
      haptic("light");
      blowAll([ui.word, ui.sub]).then(() => {
        if (!alive || phase !== "observe") return;
        placeCenter();
        line = -1;
        surface(ui.word, T.observe);
      });
    }

    function startExit() {
      if (phase === "exit") return;
      const sil = e - lastEv;
      if (sil > longestSil) longestSil = sil;
      phase = "exit"; pe = 0;
      // the microphone is given back before anything of ours sounds again
      listening = false;
      if (ear) { ear.stop(); ear = null; }
      haptic("medium");
      later(0.7, () => haptic("soft"));
      exitReady = false;
      blowAll([ui.word, ui.sub, ui.hint]).then(() => { if (alive) { ui.center.style.opacity = "1"; exitReady = true; } });
    }
    let ex = -1, exitReady = false;
    function exitStep(dt) {
      if (!exitReady) return;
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
      const tBody = Math.min(11, E * 0.3), tEyes = E * 0.55, tRes = Math.max(tEyes + 6, E - 10);
      if (at(tBody)) surface(ui.sub, T.body);
      if (at(tEyes)) { surface(ui.sub, T.eyes); haptic("soft"); }
      if (at(tRes)) finale();
      // nature comes back, the map of sounds glows for a moment
      AMB.duck(lerp(listeningEver ? 1 : 0.25, 0.3, ease(ex / Math.max(8, tEyes))));
      mapK = ex > tEyes ? Math.min(1, mapK + dt / 3) : mapK;
    }

    function finale() {
      const prev = history.length ? history[history.length - 1] : null;
      history.push({ at: Date.now(), heard, near, far, places: spots.filter((s) => s.n > 0).length, sil: Math.round(longestSil), caught, mic: earTried && listeningEver ? 1 : 0, sec: Math.round(e) });
      ls.set("dsm_pole_v1", history.slice(-30));
      if (ctx.track) ctx.track("pole_done", { heard, near, far, sil: Math.round(longestSil), caught });
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive) return;
        const places = spots.filter((s) => s.n > 0).length;
        if (heard > 0) {
          surface(ui.word, String(heard));
          surface(ui.sub, T.resSub(heard, places));
          later(0.8, () => surface(ui.hint, `${T.resNear(near, far)}${longestSil >= 4 ? " · " + T.resSil(mmss(longestSil)) : ""}`));
        } else {
          surface(ui.word, mmss(longestSil));
          surface(ui.sub, T.resNone);
        }
        if (prev && prev.heard) later(4.2, () => surface(ui.hint, T.last(prev.heard)));
        later(1.2, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
      });
    }

    /* ---------- touch: with the microphone — «stuck on one sound» (the view narrows and opens again);
     *            without it — the person draws the ring of the sound they heard, where they heard it */
    let listeningEver = false;
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".pz-top, .pz-foot, .stone, button, a, input");
    function touchAt(x, y) {
      if (phase !== "enter" && phase !== "observe") return;
      if (e - lastTap < 0.6) return;
      lastTap = e;
      if (listening) {
        caught++;
        if (ctx.addReturn) ctx.addReturn();
        narrow = 1;
        haptic("soft");
        surface(ui.hint, T.caught);
        later(2.6, () => { if (ui.hint.dataset.t === T.caught) surface(ui.hint, ""); });
        return;
      }
      // no microphone: the ring goes where the finger says the sound was
      const hy = W.horizonY();
      const yy = Math.max(y, hy + 8);
      const v = clamp01(Math.pow(clamp01((yy - hy - 10) / Math.max(40, innerHeight * 0.93 - hy - 10)), 1 / 1.6));
      const s = spotFor(LC0 + (LC1 - LC0) * v, v);
      s.xu = clamp(x / innerWidth, 0.04, 0.96);
      const wp = place(s);
      haptic("soft");
      if (!wp) return;
      W.ripple(wp[0], wp[1], 0.6 + 0.6 * v);
      rings.add(wp[0], wp[1], 0.3 + 0.5 * v, 4.8);
      s.n++; s.since = 0; heard++;
      if (v > 0.6) near++; else far++;
      const sil = e - lastEv;
      if (sil > longestSil) longestSil = sil;
      lastEv = e;
    }
    const pdown = (ev) => { if (!alive || skip(ev)) return; touchAt(ev.clientX, ev.clientY); };
    const key = (ev) => { if ((ev.code === "Space" || ev.key === " " || ev.key === "Enter") && (phase === "enter" || phase === "observe")) { ev.preventDefault(); touchAt(innerWidth * (0.3 + Math.random() * 0.4), W.horizonY() + innerHeight * 0.2); } };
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
      if (listening) listeningEver = true;
      listen(dt);
      for (const s of spots) s.since += dt;
      const live = phase === "enter" || phase === "observe";
      if (phase === "open") vis = Math.min(0.6, vis + dt * 0.3);
      else vis = Math.min(1, vis + dt * 0.5);
      if (live) {
        // the app falls silent so the real place can be heard (with a microphone); the view slowly widens
        if (listening) AMB.duck(phase === "enter" ? Math.min(1, 0.3 + (pe / 6) * 0.7) : 1);
        const open = ease(phase === "enter" ? pe / plan.enter : 1);
        narrow = Math.max(0, narrow - dt / 3.2);
        W.set("focal", lerp(focal0, focal0 * 0.84, open) + 0.32 * ease(narrow));
        // silence: the water goes to glass and the words say so (not too often)
        const sil = e - lastEv;
        if (sil > longestSil && phase !== "open") longestSil = Math.max(longestSil, sil);
        const glass = clamp01((sil - 5) / 6);
        chopNow = lerp(Math.min(chop0, 0.22), 0.04, glass);
        if (sil > 9 && e - silHintAt > 40 && pe > 6) { silHintAt = e; surface(ui.hint, T.silence); later(7, () => { if (ui.hint.dataset.t === T.silence) surface(ui.hint, ""); }); }
        if (phase === "enter") {
          const L = T.enterSub;
          const li = Math.min(L.length - 1, Math.floor((pe / plan.enter) * L.length));
          if (li !== line) { line = li; surface(ui.sub, L[li]); }
          if (pe > plan.enter) startObserve();
        } else {
          const L = T.obs;
          const li = Math.min(L.length - 1, Math.floor((pe / plan.observe) * L.length));
          if (li !== line) { line = li; surface(ui.sub, L[li]); }
          if (listening && !tapHinted && pe > 12) { tapHinted = true; surface(ui.hint, T.tapHint); later(7, () => { if (ui.hint.dataset.t === T.tapHint) surface(ui.hint, ""); }); }
          ui.center.style.opacity = pe > 8 ? "0.5" : "1";
          if (pe > plan.observe) startExit();
        }
      } else if (phase === "exit") {
        W.set("focal", lerp(W.params.focalT, focal0, Math.min(1, dt * 0.4)));
        chopNow = lerp(chopNow, Math.min(chop0, 0.3), Math.min(1, dt * 0.2));
        exitStep(dt);
      }
      W.set("chop", chopNow);
      rings.step(dt, spots, mapK, vis);
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      listening = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      ear = null;
      document.querySelectorAll(".pz-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", chop0);
      W.set("focal", focal0);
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

    // a debug hook for checks (no UI): jump the story, fake a sound
    window.__pole = {
      phase: () => phase, heard: () => heard, log: evLog, spots: () => spots.length, mic: () => listening,
      skip: (p) => ({ enter: startEnter, observe: startObserve, exit: startExit })[p](),
      sound: (hz, db) => soundAt(hz, db, false),
    };
    offs.push(() => { delete window.__pole; });

    openRite();
    return { destroy: cleanup };
  });
})();
