/* Rite: «Бросить якорь» (catalog: drop-anchor) — «Якорь в шторм».
 * Russ Harris's A-C-E from ACT, told literally: you are on a small boat in rough water, the horizon rolls.
 *   enter       — the storm gathers: choppy dark water, mist, wind, a slow roll of the horizon; one slow breath,
 *                 «I'm dropping anchor».
 *   Acknowledge — name what is inside in your own words; every naming is a touch of the water, and where you touch,
 *                 a small lantern stays lit on the dark water. Naming does not calm the waves — it makes them seen.
 *   Come back   — press a finger on the water and keep it there: the anchor goes over the side, the chain runs out
 *                 (sound + ticks), it bites the bottom (a heavy thud you feel), and the boat stops rolling.
 *                 The waves stay exactly as they were: an anchor does not stop a storm, it holds you in place.
 *                 Feet into the floor, spine, jaw, belly, three breaths rise from the water one by one.
 *   Engage      — the mist lifts: three things you see (a touch each), two sounds (nature steps back so the room
 *                 is heard), what you are doing right now, one small next action.
 *   exit        — «The storm is here — and so am I.» The water is still moving; you are held.
 * Works blind: touches anywhere, the anchor drops by itself if no finger comes, haptics carry the moments. */
(function () {
  "use strict";
  const ID = "drop-anchor";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };

  /* ---------- words (ru/en first-class; the rest short and hand-written; unknown → en) */
  const TX = {
    ru: {
      open: ["Остановись там, где ты есть.", "Стопы на ширине бёдер, вес на обеих ногах.", "Один медленный вдох… и выдох.", "Скажи себе: «Делаю якорь»."],
      openShort: ["Стопы на полу. Один медленный выдох. «Делаю якорь»."],
      begin: "Начать", next: "Дальше", done: "Готово",
      ack: "Признать бурю", ackSub: "назови, что внутри, своими словами",
      ackLines: ["«вот тревога», «вот мысль, что я не справлюсь»", "на каждое названное — касание воды", "не спорь и не глуши: дождь есть дождь"],
      ackMore: "волны не стихли — их просто видно",
      body: "Вернуться в тело", bodySub: "положи палец на воду и держи — это якорь",
      chain: "якорь уходит на дно", held: "якорь держит",
      bodyLines: ["Вдави стопы в пол — давление подошв, опора.", "Макушка тянется вверх, плечи опускаются.", "Разожми челюсть. Отпусти живот.", "Найди дыхание: у ноздрей, в груди или в животе.", "Три вдоха-выдоха. Просто следи за ними."],
      lifted: "вдави стопы сильнее — и палец обратно на воду",
      world: "Включиться в мир", see: "три вещи, которые видишь", hear: "два звука вокруг", touchEach: "касание на каждую",
      doing: "Что ты делаешь прямо сейчас? Стоишь, сидишь, держишь телефон.",
      act: "Выбери одно маленькое действие", actSub: "глоток воды, одно сообщение, один шаг", actTap: "выбрал — коснись воды",
      here: "Буря есть — и я здесь.", breathe: "один спокойный выдох",
      sum: (n, s) => `названо: ${n} · якорь держал ${s} с`, last: (n) => `в прошлый раз названо: ${n}`, doIt: "теперь — сделай выбранное",
    },
    en: {
      open: ["Stop right where you are.", "Feet hip-width apart, weight on both legs.", "One slow breath in… and out.", "Tell yourself: “I'm dropping anchor.”"],
      openShort: ["Feet on the floor. One slow breath out. “Dropping anchor.”"],
      begin: "Begin", next: "Next", done: "Done",
      ack: "Acknowledge the storm", ackSub: "name what's inside, in your own words",
      ackLines: ["“here's anxiety”, “here's the thought I can't cope”", "one touch of the water for each thing named", "don't argue or push it away: rain is rain"],
      ackMore: "the waves haven't calmed — they're just seen",
      body: "Come back into your body", bodySub: "put a finger on the water and keep it there — that's the anchor",
      chain: "the anchor is going down", held: "the anchor holds",
      bodyLines: ["Press your feet into the floor — the soles, the support.", "Crown of the head up, shoulders down.", "Unclench your jaw. Let the belly go.", "Find the breath: at the nostrils, in the chest or the belly.", "Three breaths in and out. Just follow them."],
      lifted: "press the feet harder — and the finger back on the water",
      world: "Engage with the world", see: "three things you can see", hear: "two sounds around you", touchEach: "a touch for each",
      doing: "What are you doing right now? Standing, sitting, holding the phone.",
      act: "Choose one small action", actSub: "a sip of water, one message, one step", actTap: "chosen — touch the water",
      here: "The storm is here — and so am I.", breathe: "one calm breath out",
      sum: (n, s) => `named: ${n} · anchor held ${s} s`, last: (n) => `last time named: ${n}`, doIt: "now — do the thing you chose",
    },
    uk: {
      open: ["Зупинись там, де ти є.", "Стопи на ширині стегон, вага на обох ногах.", "Один повільний вдих… і видих.", "Скажи собі: «Кидаю якір»."],
      openShort: ["Стопи на підлозі. Один повільний видих. «Кидаю якір»."],
      begin: "Почати", next: "Далі", done: "Готово",
      ack: "Визнати бурю", ackSub: "назви, що всередині, своїми словами",
      ackLines: ["«ось тривога», «ось думка, що я не впораюсь»", "на кожне назване — дотик до води", "не сперечайся й не глуши: дощ є дощ"],
      ackMore: "хвилі не вщухли — їх просто видно",
      body: "Повернутися в тіло", bodySub: "поклади палець на воду й тримай — це якір",
      chain: "якір іде на дно", held: "якір тримає",
      bodyLines: ["Втисни стопи в підлогу — тиск підошов, опора.", "Тім'я тягнеться вгору, плечі опускаються.", "Розтисни щелепу. Відпусти живіт.", "Знайди дихання: біля ніздрів, у грудях чи в животі.", "Три вдихи-видихи. Просто стеж за ними."],
      lifted: "втисни стопи сильніше — і палець назад на воду",
      world: "Увімкнутися у світ", see: "три речі, які бачиш", hear: "два звуки довкола", touchEach: "дотик на кожну",
      doing: "Що ти робиш просто зараз? Стоїш, сидиш, тримаєш телефон.",
      act: "Обери одну маленьку дію", actSub: "ковток води, одне повідомлення, один крок", actTap: "обрав — торкнися води",
      here: "Буря є — і я тут.", breathe: "один спокійний видих",
      sum: (n, s) => `названо: ${n} · якір тримав ${s} с`, last: (n) => `минулого разу названо: ${n}`, doIt: "тепер — зроби обране",
    },
    es: {
      open: ["Detente donde estás.", "Pies a la anchura de las caderas, el peso en ambas piernas.", "Una inhalación lenta… y exhala.", "Dite: «Echo el ancla»."],
      openShort: ["Pies en el suelo. Una exhalación lenta. «Echo el ancla»."],
      begin: "Empezar", next: "Siguiente", done: "Listo",
      ack: "Reconocer la tormenta", ackSub: "nombra lo que hay dentro, con tus palabras",
      ackLines: ["«aquí está la ansiedad», «aquí el pensamiento de que no puedo»", "un toque al agua por cada cosa nombrada", "no discutas ni la apagues: la lluvia es lluvia"],
      ackMore: "las olas no se calmaron — solo se ven",
      body: "Volver al cuerpo", bodySub: "pon un dedo en el agua y mantenlo — es el ancla",
      chain: "el ancla baja al fondo", held: "el ancla sujeta",
      bodyLines: ["Presiona los pies contra el suelo — las plantas, el apoyo.", "La coronilla hacia arriba, los hombros abajo.", "Suelta la mandíbula. Suelta el vientre.", "Encuentra la respiración: en la nariz, el pecho o el vientre.", "Tres respiraciones. Solo síguelas."],
      lifted: "presiona más los pies — y el dedo de vuelta al agua",
      world: "Conectar con el mundo", see: "tres cosas que ves", hear: "dos sonidos alrededor", touchEach: "un toque por cada una",
      doing: "¿Qué haces ahora mismo? De pie, sentado, con el teléfono.",
      act: "Elige una acción pequeña", actSub: "un sorbo de agua, un mensaje, un paso", actTap: "elegida — toca el agua",
      here: "La tormenta está — y yo estoy aquí.", breathe: "una exhalación tranquila",
      sum: (n, s) => `nombrado: ${n} · ancla ${s} s`, last: (n) => `la última vez nombraste: ${n}`, doIt: "ahora — haz lo que elegiste",
    },
    fr: {
      open: ["Arrête-toi là où tu es.", "Pieds écartés à largeur de hanches, le poids sur les deux jambes.", "Une inspiration lente… et expire.", "Dis-toi : « Je jette l'ancre. »"],
      openShort: ["Pieds au sol. Une expiration lente. « Je jette l'ancre. »"],
      begin: "Commencer", next: "Suivant", done: "Terminé",
      ack: "Reconnaître la tempête", ackSub: "nomme ce qu'il y a dedans, avec tes mots",
      ackLines: ["« voici l'angoisse », « voici la pensée que je n'y arriverai pas »", "une touche sur l'eau pour chaque chose nommée", "ne discute pas, n'étouffe pas : la pluie est la pluie"],
      ackMore: "les vagues ne se sont pas calmées — elles sont vues",
      body: "Revenir dans le corps", bodySub: "pose un doigt sur l'eau et garde-le — c'est l'ancre",
      chain: "l'ancre descend", held: "l'ancre tient",
      bodyLines: ["Enfonce les pieds dans le sol — la pression des plantes, l'appui.", "Le sommet du crâne monte, les épaules descendent.", "Desserre la mâchoire. Relâche le ventre.", "Trouve le souffle : aux narines, dans la poitrine ou le ventre.", "Trois respirations. Suis-les, simplement."],
      lifted: "appuie plus fort avec les pieds — et le doigt sur l'eau",
      world: "S'engager dans le monde", see: "trois choses que tu vois", hear: "deux sons autour", touchEach: "une touche pour chacune",
      doing: "Que fais-tu là, maintenant ? Debout, assis, le téléphone en main.",
      act: "Choisis une petite action", actSub: "une gorgée d'eau, un message, un pas", actTap: "choisie — touche l'eau",
      here: "La tempête est là — et moi aussi.", breathe: "une expiration calme",
      sum: (n, s) => `nommé : ${n} · ancre ${s} s`, last: (n) => `la dernière fois : ${n}`, doIt: "maintenant — fais ce que tu as choisi",
    },
    de: {
      open: ["Halt an, genau da, wo du bist.", "Füße hüftbreit, das Gewicht auf beiden Beinen.", "Ein langsamer Atemzug ein… und aus.", "Sag dir: „Ich werfe Anker.“"],
      openShort: ["Füße auf dem Boden. Ein langsames Ausatmen. „Anker werfen.“"],
      begin: "Beginnen", next: "Weiter", done: "Fertig",
      ack: "Den Sturm anerkennen", ackSub: "benenne, was innen ist, mit eigenen Worten",
      ackLines: ["„da ist Angst“, „da ist der Gedanke, ich schaffe es nicht“", "eine Berührung des Wassers für jedes Benannte", "nicht streiten, nicht wegdrücken: Regen ist Regen"],
      ackMore: "die Wellen sind nicht still — sie sind nur gesehen",
      body: "Zurück in den Körper", bodySub: "leg einen Finger aufs Wasser und lass ihn dort — das ist der Anker",
      chain: "der Anker sinkt", held: "der Anker hält",
      bodyLines: ["Drück die Füße in den Boden — die Sohlen, der Halt.", "Scheitel nach oben, Schultern nach unten.", "Kiefer lösen. Bauch loslassen.", "Finde den Atem: an der Nase, in der Brust oder im Bauch.", "Drei Atemzüge. Folge ihnen einfach."],
      lifted: "drück die Füße fester — und den Finger zurück aufs Wasser",
      world: "Sich der Welt zuwenden", see: "drei Dinge, die du siehst", hear: "zwei Geräusche um dich", touchEach: "eine Berührung für jedes",
      doing: "Was tust du gerade? Stehen, sitzen, das Handy halten.",
      act: "Wähle eine kleine Handlung", actSub: "ein Schluck Wasser, eine Nachricht, ein Schritt", actTap: "gewählt — berühre das Wasser",
      here: "Der Sturm ist da — und ich bin hier.", breathe: "ein ruhiges Ausatmen",
      sum: (n, s) => `benannt: ${n} · Anker ${s} s`, last: (n) => `letztes Mal benannt: ${n}`, doIt: "jetzt — tu, was du gewählt hast",
    },
    th: {
      open: ["หยุดอยู่ตรงที่คุณอยู่", "เท้ากว้างเท่าสะโพก น้ำหนักลงทั้งสองขา", "หายใจเข้าช้าๆ… และออก", "บอกตัวเองว่า «ฉันทิ้งสมอ»"],
      openShort: ["เท้าแนบพื้น หายใจออกช้าๆ «ทิ้งสมอ»"],
      begin: "เริ่ม", next: "ต่อไป", done: "เสร็จ",
      ack: "ยอมรับพายุ", ackSub: "เรียกชื่อสิ่งที่อยู่ข้างในด้วยคำของคุณเอง",
      ackLines: ["«นี่คือความกังวล» «นี่คือความคิดว่าฉันทำไม่ได้»", "เรียกชื่อหนึ่งอย่าง แตะน้ำหนึ่งครั้ง", "ไม่ต้องเถียง ไม่ต้องกด ฝนก็คือฝน"],
      ackMore: "คลื่นยังไม่สงบ แค่ถูกมองเห็น",
      body: "กลับมาที่ร่างกาย", bodySub: "วางนิ้วบนน้ำค้างไว้ นั่นคือสมอ",
      chain: "สมอกำลังจมลง", held: "สมอยึดไว้แล้ว",
      bodyLines: ["กดเท้าลงพื้น รู้สึกถึงฝ่าเท้าและที่รองรับ", "ยืดศีรษะขึ้น ปล่อยไหล่ลง", "คลายกราม ปล่อยท้อง", "หาลมหายใจ ที่จมูก หน้าอก หรือท้อง", "หายใจเข้าออกสามครั้ง แค่ตามดู"],
      lifted: "กดเท้าให้แน่นขึ้น แล้ววางนิ้วกลับบนน้ำ",
      world: "กลับสู่โลกรอบตัว", see: "สามสิ่งที่เห็น", hear: "สองเสียงรอบตัว", touchEach: "แตะหนึ่งครั้งต่อหนึ่งอย่าง",
      doing: "ตอนนี้คุณกำลังทำอะไร ยืน นั่ง ถือโทรศัพท์",
      act: "เลือกการกระทำเล็กๆ หนึ่งอย่าง", actSub: "จิบน้ำ ส่งข้อความหนึ่ง ก้าวหนึ่งก้าว", actTap: "เลือกแล้ว แตะน้ำ",
      here: "พายุยังอยู่ และฉันก็อยู่ตรงนี้", breathe: "หายใจออกอย่างสงบหนึ่งครั้ง",
      sum: (n, s) => `เรียกชื่อ: ${n} · สมอยึด ${s} วิ`, last: (n) => `ครั้งก่อนเรียกชื่อ: ${n}`, doIt: "ตอนนี้ ทำสิ่งที่เลือกไว้",
    },
    vi: {
      open: ["Dừng lại ngay nơi bạn đang ở.", "Hai bàn chân rộng bằng hông, trọng lượng đều hai chân.", "Một hơi hít vào chậm… và thở ra.", "Nói với mình: «Mình thả neo»."],
      openShort: ["Chân chạm sàn. Một hơi thở ra chậm. «Thả neo»."],
      begin: "Bắt đầu", next: "Tiếp", done: "Xong",
      ack: "Thừa nhận cơn bão", ackSub: "gọi tên điều bên trong bằng lời của bạn",
      ackLines: ["«đây là lo âu», «đây là ý nghĩ mình không làm nổi»", "mỗi điều gọi tên — một lần chạm nước", "đừng tranh cãi, đừng dập tắt: mưa là mưa"],
      ackMore: "sóng chưa lặng — chỉ là đã được nhìn thấy",
      body: "Trở về cơ thể", bodySub: "đặt ngón tay lên mặt nước và giữ — đó là chiếc neo",
      chain: "neo đang chìm xuống", held: "neo đã giữ",
      bodyLines: ["Ấn bàn chân xuống sàn — cảm nhận lòng bàn chân, chỗ tựa.", "Đỉnh đầu vươn lên, vai hạ xuống.", "Thả lỏng hàm. Buông bụng.", "Tìm hơi thở: ở mũi, ngực hay bụng.", "Ba hơi thở. Chỉ dõi theo."],
      lifted: "ấn chân mạnh hơn — và đặt ngón tay lại lên nước",
      world: "Trở lại với thế giới", see: "ba thứ bạn nhìn thấy", hear: "hai âm thanh quanh bạn", touchEach: "mỗi thứ một lần chạm",
      doing: "Bạn đang làm gì ngay lúc này? Đứng, ngồi, cầm điện thoại.",
      act: "Chọn một việc nhỏ", actSub: "một ngụm nước, một tin nhắn, một bước chân", actTap: "đã chọn — chạm vào nước",
      here: "Bão vẫn còn — và mình ở đây.", breathe: "một hơi thở ra bình thản",
      sum: (n, s) => `đã gọi tên: ${n} · neo giữ ${s} giây`, last: (n) => `lần trước gọi tên: ${n}`, doIt: "giờ — làm việc bạn đã chọn",
    },
  };

  const ANCHOR_SVG = `<svg viewBox="0 0 100 150" width="100" height="150" aria-hidden="true">
    <defs>
      <linearGradient id="anIron" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-color="#3a3d40"/><stop offset=".3" stop-color="#7c8084"/><stop offset=".46" stop-color="#b9bbbb"/>
        <stop offset=".6" stop-color="#6d6f70"/><stop offset="1" stop-color="#2c2f31"/>
      </linearGradient>
      <radialGradient id="anRust" cx=".35" cy=".7" r=".6"><stop offset="0" stop-color="#7a4a2c" stop-opacity=".55"/><stop offset="1" stop-color="#7a4a2c" stop-opacity="0"/></radialGradient>
    </defs>
    <g fill="url(#anIron)" stroke="#1b1d1f" stroke-width="1.4" stroke-linejoin="round">
      <path d="M50 4a9 9 0 1 1 -.01 0zm0 5a4 4 0 1 0 .01 0z" fill-rule="evenodd"/>
      <rect x="22" y="30" width="56" height="7" rx="3.5"/>
      <path d="M46.5 20h7v104h-7z"/>
      <path d="M12 96c2 22 18 36 38 38c20-2 36-16 38-38l-7 3c-3 15-15 26-31 27c-16-1-28-12-31-27z"/>
      <path d="M12 96l-8 9l15 -2z M88 96l8 9l-15 -2z"/>
    </g>
    <path d="M30 104c4 12 12 20 20 21v-30z" fill="url(#anRust)"/>
  </svg>`;

  const CSS = `
  .rite-an .an-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-an .an-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .an-world { position: absolute; inset: 0; pointer-events: none; z-index: 1; overflow: hidden; }
  .an-lamp { position: absolute; left: 0; top: 0; width: 0; height: 0; will-change: transform; }
  .an-lamp i { position: absolute; left: -5px; top: -12px; width: 10px; height: 10px; border-radius: 50%;
    background: radial-gradient(circle, #fff6dc 0, #ffd58a 35%, rgba(255,170,80,.0) 72%); box-shadow: 0 0 14px 4px rgba(255,190,110,.42); }
  .an-lamp b { position: absolute; left: -3px; top: -2px; width: 6px; height: 34px; border-radius: 50%;
    background: linear-gradient(to bottom, rgba(255,200,120,.5), rgba(255,200,120,0)); filter: blur(2px); }
  .an-anchor { position: absolute; left: 0; top: 0; width: 100px; height: 150px; transform-origin: 50% 8%; will-change: transform, opacity, filter; }
  .an-chain { position: absolute; inset: 0; width: 100%; height: 100%; }
  .an-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 2; padding: 0 22px; }
  .an-word { font-family: var(--serif); font-size: clamp(30px, 8.6vw, 46px); font-weight: 400; line-height: 1.1; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .an-sub { margin-top: 8px; font-size: 15px; line-height: 1.35; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .an-hint { margin-top: 6px; font-size: 13.5px; line-height: 1.35; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .an-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .an-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .rite-an .an-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; pointer-events: none; }
  .rite-an .an-foot > * { pointer-events: auto; }`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_anchor_v1", []);
    const seen = ls.get("dsm_anchor_seen", false);
    const inProgram = Boolean(ctx.stepSec);
    const budget = ctx.stepSec || 180;
    // catalog proportions: entry 20 · acknowledge 40 · body 60 · world 50 · exit 10
    const core = Math.max(90, budget - (inProgram ? 26 : 34));
    const SEC = { ack: core * 40 / 150, body: core * 60 / 150, world: core * 50 / 150 };
    const P = W.params;
    const rain0 = P.rainT != null ? P.rainT : P.rain || 0;
    const orig = { chop: P.chopT != null ? P.chopT : P.chop, wind: P.windT != null ? P.windT : P.wind, mist: P.mistT != null ? P.mistT : P.mist, dim: P.dimT != null ? P.dimT : P.dim };
    const storm = { chop: Math.max(1.4, orig.chop), wind: Math.max(0.75, orig.wind), mist: Math.max(0.55, orig.mist), dim: 0.14 };
    const target = { chop: lerp(orig.chop, storm.chop, 0.5), wind: lerp(orig.wind, storm.wind, 0.5), mist: orig.mist, dim: orig.dim };
    let roll = 0.012, rollT = 0.045; // the boat's roll (radians of horizon tilt): the anchor is what takes it away

    let alive = true, ended = false, phase = "open", e = 0, phE = 0, named = 0, anchorSec = 0, seeN = 0, hearN = 0, wsub = "";
    let anchor = null, holding = false, liftedShown = false, bodyIdx = -1;
    const lamps = [];
    const offs = [];

    if (!document.getElementById("an-css")) {
      const st = document.createElement("style");
      st.id = "an-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-an");
    scr.insertAdjacentHTML("beforeend", `
      <div class="an-world"></div>
      <div class="an-top layer">
        <div class="an-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="an-center"><div class="an-word"></div><div class="an-sub"></div><div class="an-hint"></div></div>
      <div class="an-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { world: $(".an-world"), word: $(".an-word"), sub: $(".an-sub"), hint: $(".an-hint"), center: $(".an-center"), foot: $(".an-foot") };
    $(".rite-x").addEventListener("click", () => end(false));

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const haptic = (k) => { if (window.DSMTouch) window.DSMTouch.buzz(k); else SN.haptic(k); };
    const placeCenter = () => { ui.center.style.top = `${Math.max(62, W.horizonY() - (innerHeight < 700 ? 182 : 200))}px`; };
    const blow = (el) => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove());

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
      el.className = `an-line ${o.cls || ""}`;
      el.textContent = text;
      const hy = W.horizonY();
      el.style.top = `${o.y != null ? o.y : clamp(hy + 30, innerHeight * 0.34, innerHeight * 0.56)}px`;
      document.body.appendChild(el);
      const wp = W.screenToWater(innerWidth / 2, Math.max(hy + 40, innerHeight * 0.5));
      if (wp && o.ripple !== false) W.ripple(wp[0], wp[1], 0.5);
      if (el.animate) el.animate([{ opacity: 0, transform: "translateY(22px)", filter: "blur(6px)" }, { opacity: 1, transform: "translateY(0)", filter: "blur(0)" }], { duration: 1100, easing: "cubic-bezier(.2,.7,.2,1)" });
      const kill = setTimeout(() => blow(el), (o.life || 5) * 1000);
      offs.push(() => { clearTimeout(kill); el.remove(); });
      return el;
    }
    function stone(label, fn, o = {}) {
      const el = ctx.stoneEl({ seed: o.seed || 790 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStone = () => { ui.foot.innerHTML = ""; };
    const clearWords = () => [ui.word, ui.sub, ui.hint].forEach((el) => { el.textContent = ""; el.dataset.t = ""; el.style.opacity = ""; });
    function title(w, s, h) {
      placeCenter();
      surface(ui.word, w);
      later(0.5, () => surface(ui.sub, s || ""));
      later(1.0, () => surface(ui.hint, h || ""));
    }

    /* ---------- lanterns on the dark water: each named thing stays lit, rocking with the waves */
    function lamp(x, y) {
      const wp = W.screenToWater(x, Math.max(y, W.horizonY() + 24));
      if (!wp) return;
      const el = document.createElement("div");
      el.className = "an-lamp";
      el.innerHTML = "<b></b><i></i>";
      ui.world.appendChild(el);
      const L = { el, x: wp[0], z: wp[1], ph: Math.random() * 6.28 };
      lamps.push(L);
      placeLamp(L);
      if (el.animate) el.animate([{ opacity: 0, filter: "blur(4px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 900, easing: "ease-out" });
      W.ripple(wp[0], wp[1], 0.55);
    }
    function placeLamp(L) {
      const s = W.waterToScreen(L.x, 0, L.z);
      if (!s) { L.el.style.opacity = "0"; return; }
      const k = clamp(4 / Math.max(1, L.z), 0.35, 1.3);
      const bob = Math.sin(e * 1.6 + L.ph) * 3 * k * (P.chop || 0.5);
      L.el.style.transform = `translate3d(${s[0].toFixed(1)}px, ${(s[1] + bob).toFixed(1)}px, 0) scale(${k.toFixed(3)})`;
    }

    /* ---------- the anchor: over the side, chain running out, bites the bottom */
    function chainSound(sec) {
      if (!soundOn() || !AC.playStone) return;
      let tt = 0, gap = 0.05;
      while (tt < sec) {
        const at = tt;
        later(at, () => AC.playStone({ size: 0.05 + Math.random() * 0.1, ring: 0.85, soft: 0, gain: 0.018 + 0.012 * (1 - at / sec) }));
        gap *= 1.07;
        tt += gap + Math.random() * 0.02;
      }
    }
    function dropAnchor(x, y) {
      if (anchor) return;
      const hy = W.horizonY();
      y = clamp(y, hy + 60, innerHeight * 0.84);
      x = clamp(x, 70, innerWidth - 70);
      const wrap = document.createElement("div");
      wrap.style.cssText = "position:absolute;inset:0";
      wrap.innerHTML = `<svg class="an-chain" aria-hidden="true"><path fill="none" stroke="rgba(150,156,160,.8)" stroke-width="2.6" stroke-dasharray="5 3" stroke-linecap="round"/></svg><div class="an-anchor">${ANCHOR_SVG}</div>`;
      ui.world.appendChild(wrap);
      const a = { wrap, el: wrap.querySelector(".an-anchor"), path: wrap.querySelector("path"), chain: wrap.querySelector(".an-chain"), x, y, t: 0, held: false };
      anchor = a;
      surface(ui.hint, T.chain);
      haptic("medium");
      // the splash where it goes over
      const wp = W.screenToWater(x, y);
      if (wp) { W.ripple(wp[0], wp[1], 1.2); later(0.15, () => W.ripple(wp[0], wp[1], 0.6)); }
      if (soundOn() && window.DSMTouch) window.DSMTouch.tap("water", { size: 1, level: 1, haptic: "medium" });
      chainSound(3.3);
      later(3.5, () => {
        if (!anchor) return;
        a.held = true;
        haptic("heavy");
        later(0.12, () => haptic("heavy"));
        if (soundOn() && AC.playStone) AC.playStone({ size: 1, ring: 0.05, soft: 0.7, gain: 0.12 });
        if (wp) W.ripple(wp[0], wp[1], 0.9);
        surface(ui.hint, T.held);
        later(3, () => { if (phase === "body") nextBodyLine(); });
      });
    }
    function placeAnchor(dt) {
      const a = anchor;
      if (!a) return;
      a.t += dt;
      // 0 → 0.35 s: falls in from above; then sinks: smaller, softer, bluer, under the moving surface
      const fall = clamp(a.t / 0.35, 0, 1);
      const sink = ease(clamp((a.t - 0.35) / 3.2, 0, 1));
      const sway = Math.sin(e * 1.3) * (a.held ? 1.5 : 6) * (1 - sink * 0.5);
      const sc = lerp(1, 0.55, sink);
      const ax = a.x - 50 + sway, ay = a.y - 160 * (1 - fall) + 26 * sink - 12;
      a.el.style.transform = `translate3d(${ax.toFixed(1)}px, ${ay.toFixed(1)}px, 0) scale(${sc.toFixed(3)}) rotate(${(sway * 0.8).toFixed(2)}deg)`;
      a.el.style.opacity = (fall < 1 ? 1 : lerp(0.95, 0.62, sink)).toFixed(3);
      a.el.style.filter = fall < 1 ? "none" : `blur(${(sink * 1.8).toFixed(2)}px) brightness(${lerp(0.95, 0.78, sink).toFixed(2)}) sepia(${(sink * 0.5).toFixed(2)}) hue-rotate(${(150 * sink).toFixed(0)}deg) saturate(${lerp(1, 1.4, sink).toFixed(2)}) drop-shadow(0 0 ${(8 * sink).toFixed(1)}px rgba(120,190,200,.35))`;
      // the chain: from the bow (below the screen) down to the ring, slack while running, taut once it bites
      const rx = ax + 50 * 1, ry = ay + 12 * sc;
      const bx = innerWidth / 2, by = innerHeight + 12;
      const slack = a.held ? 10 : 40;
      a.path.setAttribute("d", `M${bx},${by} Q${((bx + rx) / 2 + slack).toFixed(1)},${((by + ry) / 2 + slack * 0.5).toFixed(1)} ${rx.toFixed(1)},${ry.toFixed(1)}`);
      a.chain.style.opacity = (0.85 - sink * 0.3).toFixed(2);
    }

    /* ---------- the storm */
    function setStorm(u) {
      target.chop = lerp(orig.chop, storm.chop, u);
      target.wind = lerp(orig.wind, storm.wind, u);
      target.mist = lerp(orig.mist, storm.mist, u);
      target.dim = lerp(orig.dim, storm.dim, u);
      W.set("rain", Math.max(rain0, lerp(0, 0.35, u)));
      if (AMB.setWeather) AMB.setWeather({ wind: lerp(0.2, 0.75, u), rain: lerp(0, 0.3, u) });
    }

    /* ---------- flow */
    function openRite() {
      placeCenter();
      AMB.duck(0.2);
      setStorm(0.7);
      rollT = 0.035;
      const lines = !seen && !inProgram ? T.open : T.openShort;
      const every = 2.7;
      const y0 = Math.max(78, Math.min(innerHeight * 0.17, W.horizonY() - 130));
      let y = y0, started = false;
      const els = [];
      lines.forEach((l, i) => later(0.3 + i * every, () => {
        if (started) return;
        const el = rise(l, { life: 600, y, cls: i === 0 ? "" : "small" });
        els.push(el);
        y += el.getBoundingClientRect().height + 14;
      }));
      if (soundOn() && AC.playBreath) later(lines.length > 1 ? 5.6 : 1, () => { AC.playBreath({ inhale: true, dur: 4, level: 0.38 }); later(4.2, () => AC.playBreath({ inhale: false, dur: 5.5, level: 0.36 })); });
      later(Math.min(lines.length * every - 0.4, 6), () => {
        stone(T.begin, () => {
          started = true;
          clearStone();
          ls.set("dsm_anchor_seen", true);
          els.forEach((el, i) => setTimeout(() => blow(el), i * 120));
          later(0.9, startAck);
        }, { mineral: "basalt" });
      });
    }
    function toPhase(name) {
      phase = name;
      phE = 0;
      clearStone();
    }
    function startAck() {
      toPhase("ack");
      setStorm(1);
      rollT = 0.05;
      title(T.ack, T.ackSub, "");
      T.ackLines.forEach((l, i) => later(2.4 + i * 4.2, () => { if (phase === "ack" && named < 2 + i) surface(ui.hint, l); }));
      if (soundOn()) AC.playCue(262, 0.7, 0.02);
      haptic("medium");
    }
    function startBody() {
      toPhase("body");
      title(T.body, T.bodySub, "");
      if (soundOn()) AC.playCue(220, 0.8, 0.022);
      haptic("medium");
      bodyIdx = -1;
    }
    function nextBodyLine() {
      if (phase !== "body" || bodyIdx >= T.bodyLines.length - 1) return;
      bodyIdx++;
      const left = Math.max(6, SEC.body - phE);
      const each = left / (T.bodyLines.length - bodyIdx);
      rise(T.bodyLines[bodyIdx], { life: Math.max(5, each - 0.6), cls: bodyIdx === 0 ? "" : "small" });
      if (bodyIdx === T.bodyLines.length - 1 && soundOn() && AC.playBreath) {
        // three quiet breaths to follow, not to lead
        [0, 1, 2].forEach((j) => later(1 + j * 9, () => { AC.playBreath({ inhale: true, dur: 3.6, level: 0.28 }); later(3.9, () => AC.playBreath({ inhale: false, dur: 4.8, level: 0.26 })); }));
      }
      later(each, nextBodyLine);
    }
    function startWorld() {
      toPhase("world");
      wsub = "see";
      // the mist lifts and the light comes back: the world is there to be seen
      target.mist = orig.mist; target.dim = orig.dim;
      target.chop = lerp(orig.chop, storm.chop, 0.75);
      W.set("rain", rain0);
      title(T.world, T.see, T.touchEach);
      if (soundOn()) AC.playCue(330, 0.7, 0.022);
      haptic("medium");
    }
    function worldTap(x, y) {
      if (wsub === "see") {
        seeN++;
        lamp(x, y);
        haptic("light");
        if (soundOn()) AC.playCue(523 + seeN * 40, 0.3, 0.012);
        if (seeN >= 3) { wsub = "-"; later(1.2, toHear); }
      } else if (wsub === "hear") {
        hearN++;
        const wp = W.screenToWater(x, Math.max(y, W.horizonY() + 14));
        if (wp) W.ripple(wp[0], wp[1], 0.4);
        haptic("light");
        if (hearN >= 2) { wsub = "-"; later(1.2, toDoing); }
      } else if (wsub === "act") {
        wsub = "-";
        lamp(x, y);
        haptic("success");
        if (soundOn()) AC.playCue(392, 0.6, 0.02);
        later(1.4, closing);
      }
    }
    function toHear() {
      if (phase !== "world") return;
      wsub = "hear";
      surface(ui.sub, T.hear);
      AMB.duck(0.92); // nature steps back so the room is heard
      if (AMB.setWeather) AMB.setWeather({ wind: 0.08, rain: 0 });
    }
    function toDoing() {
      if (phase !== "world") return;
      wsub = "-";
      AMB.duck(0.4);
      if (AMB.setWeather) AMB.setWeather({ wind: 0.35, rain: 0 });
      surface(ui.sub, "");
      surface(ui.hint, "");
      rise(T.doing, { life: 7, cls: "small" });
      later(7.5, () => {
        if (phase !== "world") return;
        wsub = "act";
        surface(ui.word, T.act);
        later(0.5, () => surface(ui.sub, T.actSub));
        later(1, () => surface(ui.hint, T.actTap));
      });
    }
    function closing() {
      if (phase === "exit") return;
      toPhase("exit");
      // the storm is still there, a little lower; the boat is held
      target.chop = lerp(orig.chop, storm.chop, 0.5);
      target.wind = lerp(orig.wind, storm.wind, 0.4);
      target.mist = orig.mist; target.dim = orig.dim;
      rollT = 0.004;
      AMB.duck(0.35);
      if (AMB.setWeather) AMB.setWeather({ wind: 0.3, rain: 0 });
      const go = () => {
        clearWords();
        placeCenter();
        surface(ui.word, T.here);
        later(1.2, () => surface(ui.sub, T.breathe));
        if (soundOn() && AC.playBreath) later(1.4, () => AC.playBreath({ inhale: false, dur: 5.5, level: 0.38 }));
        if (SN.breathPulse) SN.breathPulse("out", 5);
        later(inProgram ? 7 : 8, () => {
          const prev = history.length ? history[history.length - 1] : null;
          history.push({ at: Date.now(), named, anchorSec: Math.round(anchorSec), seen: seeN, heard: hearN, sec: Math.round(e) });
          ls.set("dsm_anchor_v1", history.slice(-30));
          surface(ui.sub, T.sum(named, Math.round(anchorSec)));
          surface(ui.hint, prev ? T.last(prev.named) : T.doIt);
          if (prev) later(4, () => surface(ui.hint, T.doIt));
          if (ctx.track) ctx.track("anchor_done", { named, anchorSec: Math.round(anchorSec), seen: seeN, heard: hearN });
          haptic("success");
          if (soundOn()) AC.playCue(294, 0.9, 0.024);
          later(1.4, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
        });
      };
      if (window.DSMWind && ui.word.textContent) Promise.all([ui.word, ui.sub, ui.hint].filter((el) => el.textContent).map((el) => window.DSMWind.blowAway(el, { dir: 1 }))).then(() => { if (alive) go(); });
      else go();
    }
    function advance() {
      const words = [ui.word, ui.sub, ui.hint].filter((el) => el.textContent);
      const nxt = phase === "ack" ? startBody : phase === "body" ? startWorld : closing;
      phase = "turn";
      clearStone();
      const go = () => { if (!alive) return; clearWords(); nxt(); };
      if (window.DSMWind && words.length) Promise.all(words.map((el) => window.DSMWind.blowAway(el, { dir: 1 }))).then(go);
      else later(0.6, go);
    }

    /* ---------- touch: name (lantern) · hold (anchor) · see / hear / choose */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".an-top, .an-foot, .stone, button, a, input");
    let pid = null;
    const down = (ev) => {
      if (!alive || skip(ev) || pid != null) return;
      pid = ev.pointerId;
      const x = ev.clientX, y = ev.clientY;
      if (phase === "ack") {
        named++;
        lamp(x, y);
        haptic("light");
        if (soundOn()) AC.playCue(196 + (named % 4) * 22, 0.5, 0.014);
        if (named === 3) later(1.5, () => { if (phase === "ack") surface(ui.hint, T.ackMore); });
        if (named === 3 && phE < SEC.ack - 6) later(2, () => { if (phase === "ack") stone(T.next, () => advance(), { mineral: "slate", w: 120, h: 70, cls: "small", fs: 14 }); });
      } else if (phase === "body") {
        holding = true;
        if (!anchor) dropAnchor(x, y);
        else { haptic("soft"); const wp = W.screenToWater(x, Math.max(y, W.horizonY() + 14)); if (wp) W.ripple(wp[0], wp[1], 0.3); }
      } else if (phase === "world") worldTap(x, y);
    };
    const up = (ev) => {
      if (ev.pointerId !== pid) return;
      pid = null;
      if (phase === "body" && holding) {
        holding = false;
        if (anchor && anchor.held && !liftedShown && phE < SEC.body - 8) { liftedShown = true; surface(ui.hint, T.lifted); }
      }
    };
    const key = (ev) => {
      if (ev.code !== "Space" && ev.key !== "Enter") return;
      ev.preventDefault();
      if (ev.type === "keydown" && !ev.repeat) down({ pointerId: "k", clientX: innerWidth / 2, clientY: innerHeight * 0.7, target: null });
      if (ev.type === "keyup") up({ pointerId: "k" });
    };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", up, true);
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      document.documentElement.dataset.riteTap = "";
    });

    /* ---------- frame: weather, roll, lanterns, anchor, phase clocks */
    let applyT = 0;
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt;
      phE += dt;
      ctx.addTime(dt);
      if (phase === "body") {
        // with eyes closed nobody touches: the anchor goes over by itself
        if (!anchor && phE > 7) dropAnchor(innerWidth / 2, innerHeight * 0.7);
        if (anchor && anchor.held) {
          anchorSec += dt;
          rollT = holding ? 0.004 : 0.014;
        }
        if (phE > SEC.body) advance();
      } else if (phase === "ack") {
        if (phE > SEC.ack) advance();
      } else if (phase === "world") {
        // each part of «engage» has its window; the whole step never outruns its share
        if (phE > SEC.world) closing();
        else if (wsub === "see" && phE > SEC.world * 0.38) { wsub = "-"; toHear(); }
        else if (wsub === "hear" && phE > SEC.world * 0.62) { wsub = "-"; toDoing(); }
      }
      if (anchor && anchor.held && phase !== "body") rollT = Math.min(rollT, 0.008);
      roll += (rollT - roll) * (1 - Math.exp(-dt * 0.9));
      // the boat's roll: two slow incommensurate swells
      W.set("tilt", roll * (Math.sin(e * 0.71) + 0.45 * Math.sin(e * 1.37 + 1.2)));
      for (const L of lamps) placeLamp(L);
      placeAnchor(dt);
      applyT -= dt;
      if (applyT <= 0) {
        applyT = 0.3;
        W.set("chop", target.chop);
        W.set("wind", target.wind);
        W.set("mist", target.mist);
        W.set("dim", target.dim);
      }
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".an-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("tilt", 0);
      W.set("rain", rain0);
      W.set("chop", orig.chop);
      W.set("wind", orig.wind);
      W.set("mist", orig.mist);
      W.set("dim", orig.dim);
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
