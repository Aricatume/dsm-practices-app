/* Rite: «Три круга звука» (catalog: tri-kruga-zvuka) — «Три круга огоньков».
 * Hearing widens in three circles: near (breath, pulse, body, room), around (house, street), far (city, nature),
 * then all three at once as one field. The person sits at the water; around them on the water float three circles of
 * small lights — at their feet, in the middle of the lake, at the horizon.
 *   open    — a few lines from the water, one stop-line, one stone «listen». The lake's own sounds fade away: during the
 *             practice only the real place is heard (the app never plays birds, wind or a city it would be inventing).
 *   circles — one circle is lit at a time; beyond it lies a mist (attention does not reach there yet). Passing to the next
 *             circle the mist retreats outward and the view widens a little. A stone knocks: once for near, twice for
 *             around, three times for far — so the practice runs with eyes closed.
 *             A sound heard = a touch anywhere on the water (blind). The side of the touch is the side of the sound:
 *             the light of the current circle on that side flares and sends a ring across the water.
 *             The microphone (if allowed) cannot tell how far a sound is — only that the room sounds: the lit circle
 *             breathes with the real loudness of the room, a sudden sound makes one of its lights flicker. Which circle
 *             a sound belongs to is decided by the ear, not by the phone.
 *   all     — the three circles are lit together, the mist is gone, the view is at its widest; touches go to the circle
 *             nearest to the finger.
 *   exit    — breath in, slow breath out, open the eyes, look at a real point; the lake's sounds come back. What was heard
 *             in each circle; «which circle was the hardest?» — three small stones (optional), one stone «done».
 * Exit runs once. Journal on the device: dsm_tri_v1. */
(function () {
  "use strict";
  const ID = "tri-kruga-zvuka";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };

  /* ---------- words (ru/en first-class; the rest hand-written; unknown → en) */
  const TX = {
    ru: {
      title: "Три круга звука",
      open: ["Шесть минут. Слух расходится тремя кругами: близко, вокруг, далеко.", "Сядь удобно, глаза можно закрыть. Круги сменит стук камня: один, два, три.", "Услышал звук — коснись воды. Слева прозвучал — касайся слева, справа — справа."],
      openShort: ["Три круга слуха. Услышал — коснись воды с той стороны."],
      mic: "Если разрешишь микрофон, огоньки будут дышать звуком твоей комнаты. Ничего не записывается.",
      safety: "Звуки пугают или накатывает тревога — вернись к своему дыханию, открой глаза.",
      begin: "Слушать", done: "Готово",
      settle: "Тишина", settleSub: "звуки озера стихают — остаётся твоё место",
      word: ["Близко", "Дом и улица", "Далеко", "Всё сразу"],
      subs: [
        ["шум вдоха и выдоха у ноздрей", "пульс — где его реально слышно", "тело: глоток, шорох одежды", "комната: часы, гул, скрип"],
        ["дом: шаги, вода в трубах, голоса за стеной", "за окном: машины рядом, двери, соседи", "где кончается этот круг и начинается дальний?"],
        ["город: дальняя дорога, гул, сирены — что реально есть", "природа: ветер, птицы, дождь — что реально есть", "самое далёкое, что удаётся услышать"],
        ["не выбирай круг", "близко, вокруг и далеко звучат вместе", "три круга — одно поле"],
      ],
      tapHint: "услышал — коснись воды с той стороны",
      lost: "смешал круги — вернись к дыханию и раздвинь снова",
      real: "не дорисовывай: только то, что звучит",
      silent: "тишина — тоже часть поля",
      out: "Вдох…", outSub: "и медленный выдох", eyes: "открой глаза", look: "посмотри на одну точку перед собой", back: "звуки озера возвращаются",
      resWord: "Услышано",
      rings: ["ближний", "средний", "дальний"],
      res: (a) => `ближний ${a[0]} · средний ${a[1]} · дальний ${a[2]}`,
      resNone: "слушал, не отмечая — так тоже можно",
      hard: "Какой круг дался труднее?",
      saved: "запомнил",
      last: (r) => `в прошлый раз труднее был ${r}`,
    },
    en: {
      title: "Three circles of sound",
      open: ["Six minutes. Hearing widens in three circles: near, around, far.", "Sit comfortably, the eyes may close. A stone knocks to change the circle: once, twice, three times.", "Heard a sound — touch the water. On the left — touch the left side, on the right — the right."],
      openShort: ["Three circles of hearing. Heard something — touch the water on that side."],
      mic: "If you allow the microphone, the lights will breathe with the sound of your room. Nothing is recorded.",
      safety: "If sounds frighten you or anxiety rises — come back to your breath, open your eyes.",
      begin: "Listen", done: "Done",
      settle: "Quiet", settleSub: "the lake's sounds fade — your own place remains",
      word: ["Near", "House and street", "Far", "All at once"],
      subs: [
        ["the breath at the nostrils, in and out", "the pulse — wherever you really hear it", "the body: a swallow, the rustle of clothes", "the room: a clock, a hum, a creak"],
        ["the house: steps, water in the pipes, voices through the wall", "outside: cars nearby, doors, neighbours", "where does this circle end and the far one begin?"],
        ["the city: a distant road, a hum, sirens — whatever is really there", "nature: wind, birds, rain — whatever is really there", "the farthest thing you can hear"],
        ["don't choose a circle", "near, around and far sound together", "three circles — one field"],
      ],
      tapHint: "heard something — touch the water on that side",
      lost: "the circles mixed — come back to the breath and widen again",
      real: "don't add anything: only what is sounding",
      silent: "silence is part of the field too",
      out: "Breathe in…", outSub: "and a slow breath out", eyes: "open your eyes", look: "look at one point in front of you", back: "the lake's sounds come back",
      resWord: "Heard",
      rings: ["near", "around", "far"],
      res: (a) => `near ${a[0]} · around ${a[1]} · far ${a[2]}`,
      resNone: "you listened without marking — that works too",
      hard: "Which circle was the hardest?",
      saved: "noted",
      last: (r) => `last time the hardest was ${r}`,
    },
    uk: {
      title: "Три кола звуку",
      open: ["Шість хвилин. Слух розходиться трьома колами: близько, навколо, далеко.", "Сядь зручно, очі можна заплющити. Кола змінить стук каменя: один, два, три.", "Почув звук — торкнись води. Зліва прозвучав — торкайся зліва, справа — справа."],
      openShort: ["Три кола слуху. Почув — торкнись води з того боку."],
      mic: "Якщо дозволиш мікрофон, вогники дихатимуть звуком твоєї кімнати. Нічого не записується.",
      safety: "Звуки лякають чи накочує тривога — повернись до свого дихання, розплющ очі.",
      begin: "Слухати", done: "Готово",
      settle: "Тиша", settleSub: "звуки озера стихають — лишається твоє місце",
      word: ["Близько", "Дім і вулиця", "Далеко", "Усе разом"],
      subs: [
        ["шум вдиху й видиху біля ніздрів", "пульс — де його справді чути", "тіло: ковток, шелест одягу", "кімната: годинник, гул, скрип"],
        ["дім: кроки, вода в трубах, голоси за стіною", "за вікном: машини поруч, двері, сусіди", "де закінчується це коло й починається дальнє?"],
        ["місто: далека дорога, гул, сирени — що справді є", "природа: вітер, птахи, дощ — що справді є", "найдальше, що вдається почути"],
        ["не обирай коло", "близько, навколо й далеко звучать разом", "три кола — одне поле"],
      ],
      tapHint: "почув — торкнись води з того боку",
      lost: "змішав кола — повернись до дихання й розсунь знову",
      real: "не домальовуй: лише те, що звучить",
      silent: "тиша — теж частина поля",
      out: "Вдих…", outSub: "і повільний видих", eyes: "розплющ очі", look: "подивись на одну точку перед собою", back: "звуки озера повертаються",
      resWord: "Почуто",
      rings: ["ближнє", "середнє", "дальнє"],
      res: (a) => `ближнє ${a[0]} · середнє ${a[1]} · дальнє ${a[2]}`,
      resNone: "слухав, не позначаючи — так теж можна",
      hard: "Яке коло далося найважче?",
      saved: "запам'ятав",
      last: (r) => `минулого разу найважчим було ${r}`,
    },
    es: {
      title: "Tres círculos de sonido",
      open: ["Seis minutos. El oído se abre en tres círculos: cerca, alrededor, lejos.", "Siéntate cómodo, puedes cerrar los ojos. Una piedra golpea para cambiar de círculo: una, dos, tres veces.", "Oíste un sonido — toca el agua. A la izquierda — toca a la izquierda; a la derecha — a la derecha."],
      openShort: ["Tres círculos de escucha. Oíste algo — toca el agua de ese lado."],
      mic: "Si permites el micrófono, las luces respirarán con el sonido de tu habitación. No se graba nada.",
      safety: "Si los sonidos asustan o sube la ansiedad — vuelve a tu respiración, abre los ojos.",
      begin: "Escuchar", done: "Listo",
      settle: "Silencio", settleSub: "los sonidos del lago se apagan — queda tu propio lugar",
      word: ["Cerca", "Casa y calle", "Lejos", "Todo a la vez"],
      subs: [
        ["la respiración en la nariz, al entrar y salir", "el pulso — donde de verdad lo oyes", "el cuerpo: tragar, el roce de la ropa", "la habitación: un reloj, un zumbido, un crujido"],
        ["la casa: pasos, agua en las tuberías, voces tras la pared", "afuera: coches cerca, puertas, vecinos", "¿dónde termina este círculo y empieza el lejano?"],
        ["la ciudad: una carretera lejana, un rumor, sirenas — lo que de verdad hay", "la naturaleza: viento, pájaros, lluvia — lo que de verdad hay", "lo más lejano que logras oír"],
        ["no elijas círculo", "cerca, alrededor y lejos suenan juntos", "tres círculos — un solo campo"],
      ],
      tapHint: "oíste algo — toca el agua de ese lado",
      lost: "se mezclaron los círculos — vuelve a la respiración y ábrelos otra vez",
      real: "no añadas nada: solo lo que suena",
      silent: "el silencio también es parte del campo",
      out: "Inhala…", outSub: "y exhala despacio", eyes: "abre los ojos", look: "mira un punto frente a ti", back: "vuelven los sonidos del lago",
      resWord: "Oído",
      rings: ["cercano", "alrededor", "lejano"],
      res: (a) => `cerca ${a[0]} · alrededor ${a[1]} · lejos ${a[2]}`,
      resNone: "escuchaste sin marcar — también vale",
      hard: "¿Qué círculo costó más?",
      saved: "anotado",
      last: (r) => `la última vez costó más el ${r}`,
    },
    fr: {
      title: "Trois cercles de son",
      open: ["Six minutes. L'écoute s'ouvre en trois cercles : près, autour, loin.", "Assieds-toi confortablement, tu peux fermer les yeux. Une pierre frappe pour changer de cercle : une, deux, trois fois.", "Un son entendu — touche l'eau. À gauche — touche à gauche ; à droite — à droite."],
      openShort: ["Trois cercles d'écoute. Entendu quelque chose — touche l'eau de ce côté."],
      mic: "Si tu autorises le micro, les lumières respireront avec le son de ta pièce. Rien n'est enregistré.",
      safety: "Si les sons font peur ou si l'angoisse monte — reviens à ta respiration, ouvre les yeux.",
      begin: "Écouter", done: "Fini",
      settle: "Silence", settleSub: "les sons du lac s'éteignent — reste ton propre lieu",
      word: ["Près", "Maison et rue", "Loin", "Tout à la fois"],
      subs: [
        ["le souffle aux narines, à l'inspir et à l'expir", "le pouls — là où tu l'entends vraiment", "le corps : une déglutition, le froissement des vêtements", "la pièce : une horloge, un bourdonnement, un craquement"],
        ["la maison : des pas, l'eau dans les tuyaux, des voix derrière le mur", "dehors : des voitures proches, des portes, les voisins", "où finit ce cercle et où commence le lointain ?"],
        ["la ville : une route lointaine, une rumeur, des sirènes — ce qui est vraiment là", "la nature : vent, oiseaux, pluie — ce qui est vraiment là", "le plus lointain que tu arrives à entendre"],
        ["ne choisis pas de cercle", "près, autour et loin sonnent ensemble", "trois cercles — un seul champ"],
      ],
      tapHint: "entendu quelque chose — touche l'eau de ce côté",
      lost: "les cercles se sont mêlés — reviens au souffle et élargis à nouveau",
      real: "n'ajoute rien : seulement ce qui sonne",
      silent: "le silence fait aussi partie du champ",
      out: "Inspire…", outSub: "et une lente expiration", eyes: "ouvre les yeux", look: "regarde un point devant toi", back: "les sons du lac reviennent",
      resWord: "Entendu",
      rings: ["proche", "du milieu", "lointain"],
      res: (a) => `près ${a[0]} · autour ${a[1]} · loin ${a[2]}`,
      resNone: "tu as écouté sans marquer — ça marche aussi",
      hard: "Quel cercle a été le plus difficile ?",
      saved: "noté",
      last: (r) => `la dernière fois, le plus difficile était le cercle ${r}`,
    },
    de: {
      title: "Drei Kreise des Klangs",
      open: ["Sechs Minuten. Das Hören weitet sich in drei Kreisen: nah, ringsum, fern.", "Setz dich bequem, die Augen dürfen zu sein. Ein Stein klopft zum Wechsel: einmal, zweimal, dreimal.", "Einen Klang gehört — berühre das Wasser. Links erklungen — links berühren, rechts — rechts."],
      openShort: ["Drei Kreise des Hörens. Etwas gehört — berühre das Wasser auf dieser Seite."],
      mic: "Wenn du das Mikrofon erlaubst, atmen die Lichter mit dem Klang deines Raums. Nichts wird aufgenommen.",
      safety: "Wenn Klänge Angst machen oder Unruhe aufsteigt — zurück zum Atem, Augen öffnen.",
      begin: "Hören", done: "Fertig",
      settle: "Stille", settleSub: "die Klänge des Sees verklingen — dein eigener Ort bleibt",
      word: ["Nah", "Haus und Straße", "Fern", "Alles zugleich"],
      subs: [
        ["der Atem an den Nasenlöchern, ein und aus", "der Puls — wo du ihn wirklich hörst", "der Körper: ein Schlucken, das Rascheln der Kleidung", "der Raum: eine Uhr, ein Summen, ein Knarren"],
        ["das Haus: Schritte, Wasser in den Rohren, Stimmen hinter der Wand", "draußen: Autos in der Nähe, Türen, Nachbarn", "wo endet dieser Kreis und beginnt der ferne?"],
        ["die Stadt: eine ferne Straße, ein Rauschen, Sirenen — was wirklich da ist", "die Natur: Wind, Vögel, Regen — was wirklich da ist", "das Fernste, was du hören kannst"],
        ["wähle keinen Kreis", "nah, ringsum und fern klingen zusammen", "drei Kreise — ein Feld"],
      ],
      tapHint: "etwas gehört — berühre das Wasser auf dieser Seite",
      lost: "die Kreise vermischt — zurück zum Atem und wieder weiten",
      real: "nichts hinzudichten: nur was klingt",
      silent: "auch Stille gehört zum Feld",
      out: "Einatmen…", outSub: "und langsam aus", eyes: "öffne die Augen", look: "schau auf einen Punkt vor dir", back: "die Klänge des Sees kehren zurück",
      resWord: "Gehört",
      rings: ["nahe", "mittlere", "ferne"],
      res: (a) => `nah ${a[0]} · ringsum ${a[1]} · fern ${a[2]}`,
      resNone: "du hast gehört, ohne zu markieren — auch gut",
      hard: "Welcher Kreis fiel am schwersten?",
      saved: "gemerkt",
      last: (r) => `letztes Mal war der ${r} Kreis am schwersten`,
    },
    th: {
      title: "สามวงเสียง",
      open: ["หกนาที การฟังขยายออกเป็นสามวง ใกล้ รอบตัว ไกล", "นั่งให้สบาย หลับตาได้ เสียงเคาะหินจะบอกให้เปลี่ยนวง หนึ่ง สอง สามครั้ง", "ได้ยินเสียง แตะน้ำ เสียงมาทางซ้าย แตะทางซ้าย ทางขวา แตะทางขวา"],
      openShort: ["สามวงของการฟัง ได้ยินอะไร แตะน้ำด้านนั้น"],
      mic: "ถ้าอนุญาตไมโครโฟน แสงไฟจะหายใจตามเสียงในห้องของคุณ ไม่มีการบันทึกใดๆ",
      safety: "ถ้าเสียงทำให้กลัวหรือรู้สึกกังวล กลับมาที่ลมหายใจ ลืมตา",
      begin: "ฟัง", done: "เสร็จ",
      settle: "ความเงียบ", settleSub: "เสียงของทะเลสาบเงียบลง เหลือเพียงที่ของคุณ",
      word: ["ใกล้", "บ้านและถนน", "ไกล", "ทั้งหมดพร้อมกัน"],
      subs: [
        ["เสียงลมหายใจเข้าออกที่รูจมูก", "ชีพจร ตรงที่ได้ยินจริง", "ร่างกาย การกลืน เสียงเสื้อผ้า", "ห้อง นาฬิกา เสียงหึ่ง เสียงเอี๊ยด"],
        ["บ้าน เสียงเดิน น้ำในท่อ เสียงคนหลังผนัง", "นอกหน้าต่าง รถใกล้ๆ ประตู เพื่อนบ้าน", "วงนี้สิ้นสุดตรงไหน และวงไกลเริ่มตรงไหน"],
        ["เมือง ถนนไกลๆ เสียงอื้ออึง ไซเรน สิ่งที่มีอยู่จริง", "ธรรมชาติ ลม นก ฝน สิ่งที่มีอยู่จริง", "สิ่งที่ไกลที่สุดที่ได้ยิน"],
        ["ไม่ต้องเลือกวง", "ใกล้ รอบตัว และไกล ดังพร้อมกัน", "สามวง สนามเดียว"],
      ],
      tapHint: "ได้ยินอะไร แตะน้ำด้านนั้น",
      lost: "วงปนกัน กลับมาที่ลมหายใจแล้วขยายใหม่",
      real: "อย่าเติมแต่ง ฟังเฉพาะสิ่งที่ดังอยู่",
      silent: "ความเงียบก็เป็นส่วนหนึ่งของสนาม",
      out: "หายใจเข้า…", outSub: "และหายใจออกช้าๆ", eyes: "ลืมตา", look: "มองจุดหนึ่งตรงหน้า", back: "เสียงของทะเลสาบกลับมา",
      resWord: "ได้ยิน",
      rings: ["วงใกล้", "วงกลาง", "วงไกล"],
      res: (a) => `ใกล้ ${a[0]} · รอบตัว ${a[1]} · ไกล ${a[2]}`,
      resNone: "ฟังโดยไม่ต้องแตะ แบบนี้ก็ได้",
      hard: "วงไหนยากที่สุด",
      saved: "จำไว้แล้ว",
      last: (r) => `ครั้งก่อน ${r} ยากที่สุด`,
    },
    vi: {
      title: "Ba vòng âm thanh",
      open: ["Sáu phút. Tai nghe mở ra ba vòng: gần, xung quanh, xa.", "Ngồi thoải mái, có thể nhắm mắt. Tiếng gõ đá báo đổi vòng: một, hai, ba lần.", "Nghe thấy âm thanh — chạm vào nước. Bên trái — chạm bên trái, bên phải — bên phải."],
      openShort: ["Ba vòng lắng nghe. Nghe thấy gì — chạm nước ở phía đó."],
      mic: "Nếu bạn cho phép micro, những đốm sáng sẽ thở theo âm thanh căn phòng. Không ghi âm gì cả.",
      safety: "Nếu âm thanh làm sợ hay lo âu dâng lên — quay về hơi thở, mở mắt.",
      begin: "Lắng nghe", done: "Xong",
      settle: "Yên lặng", settleSub: "tiếng hồ lắng xuống — chỉ còn nơi của bạn",
      word: ["Gần", "Nhà và phố", "Xa", "Tất cả cùng lúc"],
      subs: [
        ["tiếng hơi thở vào ra ở lỗ mũi", "nhịp tim — nơi bạn thật sự nghe thấy", "cơ thể: nuốt, tiếng sột soạt quần áo", "căn phòng: đồng hồ, tiếng ù, tiếng cọt kẹt"],
        ["ngôi nhà: bước chân, nước trong ống, giọng nói sau tường", "ngoài cửa sổ: xe gần, cửa, hàng xóm", "vòng này kết thúc ở đâu và vòng xa bắt đầu từ đâu?"],
        ["thành phố: con đường xa, tiếng ù, còi — những gì thật sự có", "thiên nhiên: gió, chim, mưa — những gì thật sự có", "điều xa nhất bạn nghe được"],
        ["đừng chọn vòng", "gần, xung quanh và xa cùng vang lên", "ba vòng — một trường"],
      ],
      tapHint: "nghe thấy gì — chạm nước ở phía đó",
      lost: "các vòng lẫn vào nhau — quay về hơi thở và mở rộng lại",
      real: "đừng tưởng tượng thêm: chỉ những gì đang vang",
      silent: "im lặng cũng là một phần của trường",
      out: "Hít vào…", outSub: "và thở ra chậm", eyes: "mở mắt", look: "nhìn một điểm trước mặt", back: "tiếng hồ quay lại",
      resWord: "Đã nghe",
      rings: ["vòng gần", "vòng giữa", "vòng xa"],
      res: (a) => `gần ${a[0]} · xung quanh ${a[1]} · xa ${a[2]}`,
      resNone: "bạn nghe mà không đánh dấu — vậy cũng được",
      hard: "Vòng nào khó nhất?",
      saved: "đã ghi nhớ",
      last: (r) => `lần trước khó nhất là ${r}`,
    },
  };
  const I = window.DSMi18n;
  if (I && I.extend) Object.keys(TX).forEach((l) => I.extend(l, { [`rite.${ID}`]: TX[l].title }));

  const CSS = `
  .tk-veil, .tk-light { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; }
  .tk-veil { z-index: 1; }
  .tk-light { z-index: 2; }
  .tk-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 3; padding: 0 22px; transition: opacity 1.6s ease; }
  .tk-word { font-family: var(--serif); font-size: clamp(38px, 11vw, 60px); font-weight: 400; letter-spacing: .01em; line-height: 1.05; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .tk-sub { margin-top: 10px; font-size: 16px; line-height: 1.35; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .tk-hint { margin-top: 8px; font-size: 13.5px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .tk-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .tk-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .tk-line.safe { font-family: inherit; font-size: 13px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.62)); }
  .rite-tri .tk-top { position: relative; z-index: 7; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-tri .tk-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .rite-tri .tk-ask { position: absolute; left: 0; right: 0; bottom: calc(122px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; gap: 10px; pointer-events: none; }
  .rite-tri .tk-ask > * { pointer-events: auto; }
  .rite-tri .tk-ask .stone.on .stone-body { filter: drop-shadow(0 0 12px rgba(255, 236, 190, 0.85)) brightness(1.12); }
  .rite-tri .tk-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; gap: 14px; align-items: flex-end; pointer-events: none; }
  .rite-tri .tk-foot > * { pointer-events: auto; }`;

  /* ---------- three circles of small floating lights around the listener, on the real water plane.
   * Positions are in the camera frame (x right, z forward, metres): the circles are centred on the person, so a ring
   * is the set of points at one distance. The narrow eye of a phone sees a gentle arc of each; a wide screen, more. */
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
    const rnd = (() => { let s = 4242 + Math.floor(Date.now() / 86400000); return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
    // the distance at a fraction of the way from the horizon down to the bottom of the screen
    const distAt = (frac) => {
      const hy = W.horizonY();
      const p = W.screenToWater(innerWidth / 2, hy + frac * (innerHeight - hy));
      return p ? Math.hypot(p[0], p[1]) : 10 / Math.max(frac, 0.02);
    };
    const R0 = Math.max(2.2, distAt(0.74));
    const R1 = Math.max(R0 * 3, distAt(0.26));
    const R2 = Math.max(R1 * 3.5, distAt(0.06));
    const R = [R0, R1, R2];
    const SP = [0.075, 0.042, 0.026]; // angular spacing (rad): about the same number of lights across the view
    const rings = R.map((r, k) => {
      const L = [];
      for (let a = -1.25; a <= 1.25; a += SP[k]) {
        L.push({ a: a + (rnd() - 0.5) * SP[k] * 0.6, r: r * (1 + (rnd() - 0.5) * 0.05), ph: rnd() * 6.28, sp: 0.5 + rnd() * 0.7, b: 0.7 + rnd() * 0.3, f: 0, sx: 0, sy: 0, on: false });
      }
      return { r, L, lit: 0, glow: 0 };
    });
    const waves = []; // rings of light running out over the water from a flared light: { x, z, t, life, amp }
    let tm = 0;
    const day = () => (W.daylight ? W.daylight() : 0.6);

    function blob(x, y, r, a, col) {
      if (a <= 0.004 || r <= 0.2) return;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${col},${a})`);
      gr.addColorStop(0.25, `rgba(${col},${a * 0.45})`);
      gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }

    /** lit[k] 0..1 per circle, breath[k] 0..1 live room loudness on that circle, vis overall */
    function step(dt, lit, breath, vis) {
      tm += dt;
      g.clearRect(0, 0, w, h);
      if (vis <= 0.01) return;
      const dk = day();
      const H = h, F = W.params.focal || 1.45;
      const warm = dk < 0.45;
      const core = warm ? "255,226,176" : "255,250,238";
      const halo = warm ? "255,178,102" : "255,236,200";
      g.globalCompositeOperation = "lighter";
      for (let k = 0; k < 3; k++) {
        const ring = rings[k];
        ring.lit = lit[k];
        for (const q of ring.L) {
          q.f = Math.max(0, q.f - dt / 2.4);
          const x = Math.sin(q.a) * q.r, z = Math.cos(q.a) * q.r;
          const bob = 0.012 * Math.sin(tm * q.sp + q.ph);
          const p = W.waterToScreen(x, 0.03 + bob, z);
          q.on = false;
          if (!p || p[0] < -40 || p[0] > w + 40 || p[1] > h + 40) continue;
          q.on = true; q.sx = p[0]; q.sy = p[1];
          // world size of a small floating light ~ 4 cm, its glow larger; perspective makes the far ones points
          const px = (0.04 / z) * F * H;
          const flick = 0.86 + 0.14 * Math.sin(tm * (3 + q.sp * 2) + q.ph * 3) * Math.sin(tm * 1.7 + q.ph);
          const room = breath[k] * (0.5 + 0.5 * Math.sin(tm * 2.1 + q.ph * 5));
          const I = vis * q.b * (0.06 + 0.94 * lit[k]) * flick * (1 + 0.6 * room) + vis * q.f * 1.2;
          if (I < 0.01) continue;
          const s = Math.max(1.1, px) * (1 + q.f * 0.8);
          // its reflection first: a column of light stretched down the water, trembling with the ripples
          const len = s * 7 + 6;
          const wob = Math.sin(tm * 1.6 + q.ph) * s * 0.35;
          g.save();
          g.translate(p[0] + wob, p[1] + len * 0.55);
          g.scale(1, len / (s * 1.6 + 1));
          blob(0, 0, s * 1.6 + 1, Math.min(0.5, I * 0.42), halo);
          g.restore();
          // the light itself: a warm halo in the damp air and a bright small flame
          blob(p[0], p[1], s * (warm ? 7 : 4.5) + 3, Math.min(0.55, I * (warm ? 0.3 : 0.2)), halo);
          blob(p[0], p[1], s * 1.6 + 1.2, Math.min(1, I * 1.1), core);
          blob(p[0], p[1], s * 0.6 + 0.6, Math.min(1, I), "255,255,250");
        }
      }
      // rings of light running out from a flared light, drawn on the water plane in perspective
      g.globalCompositeOperation = "lighter";
      for (let i = waves.length - 1; i >= 0; i--) {
        const wv = waves[i];
        wv.t += dt;
        const u = wv.t / wv.life;
        if (u >= 1) { waves.splice(i, 1); continue; }
        const rad = wv.size * (0.2 + 2.8 * Math.pow(u, 0.7));
        const a = vis * wv.amp * (1 - u) * (1 - u) * 0.5;
        g.strokeStyle = `rgba(${halo},${a})`;
        g.lineWidth = Math.max(0.6, ((0.02 / wv.z) * F * H) * (1 - u * 0.5));
        g.beginPath();
        let first = true;
        for (let s = 0; s <= 40; s++) {
          const th = (s / 40) * Math.PI * 2;
          const p = W.waterToScreen(wv.x + Math.cos(th) * rad, 0, wv.z + Math.sin(th) * rad);
          if (!p) { first = true; continue; }
          if (first) { g.moveTo(p[0], p[1]); first = false; } else g.lineTo(p[0], p[1]);
        }
        g.stroke();
      }
      g.globalCompositeOperation = "source-over";
    }

    /** the light of circle k nearest to the screen x; null if none is visible */
    function nearest(k, sx) {
      let best = null, bd = 1e9;
      for (const q of rings[k].L) {
        if (!q.on) continue;
        const d = Math.abs(q.sx - sx);
        if (d < bd) { bd = d; best = q; }
      }
      return best;
    }
    function flare(k, q, amp = 1) {
      if (!q) return null;
      q.f = Math.min(1.4, q.f + amp);
      const x = Math.sin(q.a) * q.r, z = Math.cos(q.a) * q.r;
      waves.push({ x, z, t: 0, life: 2.6 + k * 1.2, amp, size: [0.35, 1.4, 5][k] });
      return [x, z];
    }
    function randomVisible(k) {
      const vis = rings[k].L.filter((q) => q.on);
      return vis.length ? vis[Math.floor(rnd() * vis.length)] : null;
    }
    // the screen y of circle k straight ahead (for the mist and for choosing a circle by touch)
    const screenY = (k) => { const p = W.waterToScreen(0, 0, R[k]); return p ? p[1] : W.horizonY(); };
    return { step, nearest, flare, randomVisible, screenY, R, destroy() { removeEventListener("resize", fit); g.clearRect(0, 0, w, h); } };
  }

  /* ---------- the ear: the room's loudness and its sudden sounds. Distance cannot be heard by one microphone. */
  async function openEar() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (_) { return null; }
    const ACx = window.AudioContext || window.webkitAudioContext;
    const ac = new ACx();
    try { await ac.resume(); } catch (_) {}
    const src = ac.createMediaStreamSource(stream);
    const an = ac.createAnalyser();
    an.fftSize = 1024;
    src.connect(an);
    const buf = new Float32Array(an.fftSize);
    const E = { level: 0, floor: 0.002, slow: 0, onset: 0 };
    let calib = 0;
    E.read = () => {
      an.getFloatTimeDomainData(buf);
      let rms = 0;
      for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
      rms = Math.sqrt(rms / buf.length);
      // the floor learns the room's quiet, then follows only quiet moments
      if (calib < 40) { E.floor = calib === 0 ? rms : Math.min(E.floor * 0.9 + rms * 0.1, 0.03); calib++; }
      else if (rms < E.floor * 1.4) E.floor = E.floor * 0.99 + rms * 0.01;
      else E.floor = E.floor * 0.9995 + rms * 0.0005;
      E.floor = Math.max(E.floor, 1e-5); // digital silence must not divide by zero
      const lv = clamp01(Math.log2(Math.max(1, rms / (E.floor * 1.3))) / 5);
      E.level = E.level * 0.85 + lv * 0.15;
      // a sudden sound: well above the room and above the last half-second
      E.onset = calib >= 40 && rms > E.floor * 3 && rms > E.slow * 2 ? clamp01(Math.log2(rms / E.floor) / 6) : 0;
      E.slow = E.slow * 0.93 + rms * 0.07;
      return E;
    };
    E.stop = () => { try { stream.getTracks().forEach((tr) => tr.stop()); } catch (_) {} try { ac.close(); } catch (_) {} };
    return E;
  }

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_tri_v1", []);
    const cfg = Object.assign({ seen: false }, ls.get("dsm_tri_cfg", {}));
    const inProgram = Boolean(ctx.stepSec);
    // the original: near 120 s, around 90, far 90, all at once 60 (360 s); a quiet settle before and the exit after.
    // A program step (10 min in «Тишина через слух») stretches every circle in proportion.
    const plan = (() => {
      const total = Math.max(150, ctx.stepSec || 360);
      const settle = clamp(total * 0.04, 10, 20);
      const exit = clamp(total * 0.08, 24, 40);
      const body = total - settle - exit - (inProgram ? 2 : 0);
      const w = [120, 90, 90, 60];
      return { settle, exit, circ: w.map((x) => (x / 360) * body) };
    })();
    const PH = ["near", "mid", "far", "all"];
    let alive = true, ended = false, phase = "open", e = 0, pe = 0, ci = -1, line = -1;
    let vis = 0, mistY = 0, ear = null, muteUntil = 0, lastTap = -9, lastOn = -9, hinted = {};
    const lit = [0, 0, 0], breath = [0, 0, 0];
    const heard = [0, 0, 0], micEv = [0, 0, 0];
    const offs = [];
    const chop0 = W.params.chopT != null ? W.params.chopT : W.params.chop;
    const mist0 = W.params.mistT != null ? W.params.mistT : W.params.mist;
    const focal0 = W.params.focalT != null ? W.params.focalT : 1.45;

    if (!document.getElementById("tri-css")) {
      const st = document.createElement("style");
      st.id = "tri-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-tri");
    scr.insertAdjacentHTML("beforeend", `
      <div class="tk-top layer">
        <div class="tk-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="tk-center"><div class="tk-word"></div><div class="tk-sub"></div><div class="tk-hint"></div></div>
      <div class="tk-ask"></div>
      <div class="tk-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { word: $(".tk-word"), sub: $(".tk-sub"), hint: $(".tk-hint"), center: $(".tk-center"), foot: $(".tk-foot"), ask: $(".tk-ask") };
    $(".rite-x").addEventListener("click", () => end(false));

    const veil = document.createElement("canvas");
    veil.className = "tk-veil";
    const lightCv = document.createElement("canvas");
    lightCv.className = "tk-light";
    [veil, lightCv].forEach((el) => document.body.appendChild(el));
    const rings = Rings(lightCv, W);
    const vg = veil.getContext("2d");
    const fitVeil = () => { veil.width = Math.round(innerWidth / 2); veil.height = Math.round(innerHeight / 2); };
    fitVeil();
    addEventListener("resize", fitVeil);
    offs.push(() => { removeEventListener("resize", fitVeil); rings.destroy(); [veil, lightCv].forEach((el) => el.remove()); });

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const day = () => (W.daylight ? W.daylight() : 0.6);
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
      el.className = `tk-line ${o.cls || ""}`;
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
    const clearStones = () => { ui.foot.innerHTML = ""; ui.ask.innerHTML = ""; };

    /* ---------- the knock of a stone: each circle has its own voice (near — small and high, far — big, low, muffled) */
    const VOICE = [{ size: 0.22, ring: 0.75, soft: 0.1, gain: 0.03 }, { size: 0.5, ring: 0.6, soft: 0.35, gain: 0.032 }, { size: 0.85, ring: 0.45, soft: 0.7, gain: 0.036 }];
    function knock(k, n) {
      for (let i = 0; i < n; i++) {
        later(i * 0.62, () => {
          SN.haptic(i ? "light" : "medium");
          if (soundOn() && AC.playStone) AC.playStone(VOICE[k]);
        });
      }
      muteUntil = e + n * 0.62 + 1.6; // the microphone must not take our own knocks for the room
    }

    /* ---------- the mist beyond the circle that attention reaches now (drawn at half resolution: it is soft anyway) */
    let lastMist = "";
    function paintMist(y, a) {
      const key = `${Math.round(y)}|${a.toFixed(2)}|${Math.round(day() * 20)}`;
      if (key === lastMist) return;
      lastMist = key;
      const cw = veil.width, ch = veil.height, s = cw / innerWidth;
      vg.clearRect(0, 0, cw, ch);
      if (a <= 0.01) return;
      const dk = day();
      const c = dk > 0.4 ? [Math.round(lerp(150, 214, dk)), Math.round(lerp(160, 220, dk)), Math.round(lerp(172, 228, dk))] : [18, 24, 34];
      const hy = W.horizonY();
      const top = Math.max(0, hy - innerHeight * 0.22) * s, bot = y * s;
      const gr = vg.createLinearGradient(0, top, 0, bot);
      gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0)`);
      gr.addColorStop(Math.min(0.5, (hy * s - top) / Math.max(1, bot - top)), `rgba(${c[0]},${c[1]},${c[2]},${a})`);
      gr.addColorStop(0.86, `rgba(${c[0]},${c[1]},${c[2]},${a * 0.7})`);
      gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
      vg.fillStyle = gr;
      vg.fillRect(0, top, cw, Math.max(1, bot - top));
    }

    /* ---------- flow */
    let openEls = [];
    function openRite() {
      placeCenter();
      W.set("chop", Math.min(chop0, 0.45));
      const lines = !cfg.seen && !inProgram ? T.open : T.openShort;
      const every = 2.5;
      let y = Math.max(74, Math.min(innerHeight * 0.13, W.horizonY() - 170));
      const put = (txt, o) => {
        const el = rise(txt, { ...o, y });
        openEls.push(el);
        y += el.getBoundingClientRect().height + 14;
        return el;
      };
      lines.forEach((l, i) => later(0.3 + i * every, () => put(l, { cls: i === 0 ? "" : "small" })));
      let tN = 0.3 + lines.length * every;
      if (!inProgram) { later(tN, () => put(T.mic, { cls: "small", ripple: false })); tN += every; }
      later(tN, () => put(T.safety, { cls: "safe", ripple: false }));
      later(Math.min(tN + 0.6, inProgram ? 2.4 : 99), () => {
        stone(T.begin, () => {
          clearStones();
          cfg.seen = true;
          ls.set("dsm_tri_cfg", cfg);
          // the microphone is asked for on this touch (iOS needs a gesture); without it the practice is the same
          openEar().then((E) => { if (!alive) { if (E) E.stop(); return; } ear = E; if (E) offs.push(E.stop); });
          openEls.forEach((el, i) => setTimeout(() => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove()), i * 110));
          openEls = [];
          later(0.8, startSettle);
        }, { mineral: "jade" });
      });
      if (soundOn() && AC.playBreath) later(0.6, () => AC.playBreath({ inhale: false, dur: 4.5, level: 0.28, warmth: 0.6 }));
    }

    function startSettle() {
      phase = "settle"; pe = 0;
      clearStones();
      openEls.forEach((el) => el.remove());
      openEls = [];
      placeCenter();
      surface(ui.word, T.settle);
      later(0.6, () => surface(ui.sub, T.settleSub));
      // the lake goes quiet: from here on only the real place is heard
      AMB.duck(0.94);
      if (soundOn() && AC.playBreath) AC.playBreath({ inhale: false, dur: 6, level: 0.24, warmth: 0.55 });
      SN.haptic("soft");
    }

    function startCircle(k) {
      if (ci === k) return;
      ci = k; phase = PH[k]; pe = 0; line = -1;
      if (k < 3) knock(k, k + 1);
      else { knock(0, 1); later(0.7, () => knock(1, 1)); later(1.4, () => knock(2, 1)); muteUntil = e + 3.6; }
      ui.center.style.opacity = "1";
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive || ci !== k) return;
        placeCenter();
        line = -1;
        surface(ui.word, T.word[k]);
      });
      // the view widens a little with each circle — the far one needs the whole horizon
      W.set("focal", [focal0, focal0 * 0.94, focal0 * 0.84, focal0 * 0.8][k]);
    }

    function startExit() {
      if (phase === "exit") return;
      phase = "exit"; pe = 0;
      blowAll([ui.word, ui.sub, ui.hint]).then(() => { if (alive) ui.center.style.opacity = "1"; });
    }
    let ex = -1;
    function exitStep(dt) {
      ex += dt;
      if (ex < 0) ex = 0;
      const E = plan.exit;
      const at = (s) => ex >= s && ex - dt < s;
      if (at(0.5)) {
        placeCenter();
        surface(ui.word, T.out);
        later(0.6, () => surface(ui.sub, T.outSub));
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 4, level: 0.32 }); later(4.2, () => AC.playBreath({ inhale: false, dur: 6, level: 0.3 })); }
        SN.breathPulse && SN.breathPulse("in", 4);
      }
      const tEyes = Math.min(10.5, E * 0.36), tLook = E * 0.55, tRes = Math.max(tLook + 5, E - 6);
      if (at(tEyes)) { surface(ui.sub, T.eyes); SN.haptic("soft"); AMB.duck(0.3); later(1.6, () => surface(ui.hint, T.back)); }
      if (at(tLook)) { surface(ui.sub, T.look); surface(ui.hint, ""); }
      if (at(tRes)) finale();
    }

    function finale() {
      phase = "result";
      const prev = history.length ? history[history.length - 1] : null;
      const rec = { at: Date.now(), heard: heard.slice(), mic: ear ? micEv.slice() : null, hard: null, sec: Math.round(e) };
      history.push(rec);
      ls.set("dsm_tri_v1", history.slice(-30));
      if (ctx.track) ctx.track("tri_krugi_done", { near: heard[0], mid: heard[1], far: heard[2], mic: ear ? 1 : 0 });
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive) return;
        const total = heard[0] + heard[1] + heard[2];
        surface(ui.word, T.resWord);
        surface(ui.sub, total ? T.res(heard) : T.resNone);
        if (prev && prev.hard != null) later(1, () => surface(ui.hint, T.last(T.rings[prev.hard])));
        later(1.6, () => {
          const q = rise(T.hard, { y: Math.max(innerHeight - 250, W.horizonY() + 40), cls: "small", ripple: false });
          offs.push(() => q.remove());
          T.rings.forEach((name, i) => {
            const el = ctx.stoneEl({ seed: 980 + i * 7, w: 96, h: 56, mineral: ["river", "slate", "basalt"][i], label: name, cls: "small", fs: 13, ring: false, reflect: false });
            ui.ask.appendChild(el);
            ctx.liveStone(el, () => {
              rec.hard = i;
              ls.set("dsm_tri_v1", history.slice(-30));
              ui.ask.querySelectorAll(".stone").forEach((s, j) => s.classList.toggle("on", j === i));
              rings.flare(i, rings.nearest(i, innerWidth / 2), 0.8);
              SN.haptic("soft");
              surface(ui.hint, T.saved);
            }, { delay: 0.1 * i, bob: 0.3 });
          });
          stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade", delay: 0.4 });
        });
      });
    }

    /* ---------- «I heard it» — a touch anywhere (blind); its side is the sound's side */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".tk-top, .tk-foot, .tk-ask, .stone, button, a, input");
    function heardAt(sx, sy) {
      if (ci < 0 || phase === "exit" || phase === "result" || phase === "open" || phase === "settle") return;
      if (e - lastTap < 0.35) return;
      lastTap = e;
      let k = ci;
      if (k === 3) {
        // all at once: the circle nearest to the finger (with eyes closed any of them is fine)
        let bd = 1e9;
        for (let j = 0; j < 3; j++) { const d = Math.abs(rings.screenY(j) - sy); if (d < bd) { bd = d; k = j; } }
      }
      heard[k]++;
      const wp = rings.flare(k, rings.nearest(k, sx), 1);
      if (wp) W.ripple(wp[0], wp[1], [0.6, 0.9, 1.2][k]);
      SN.haptic(k === 0 ? "light" : "soft");
      if (!hinted.tap) { hinted.tap = true; if (ui.hint.dataset.t === T.tapHint) surface(ui.hint, ""); }
    }
    const pdown = (ev) => { if (!alive || skip(ev)) return; heardAt(ev.clientX, ev.clientY); };
    const key = (ev) => { if ((ev.code === "Space" || ev.key === " " || ev.key === "Enter") && ci >= 0 && phase !== "result") { ev.preventDefault(); heardAt(innerWidth / 2, rings.screenY(Math.min(ci, 2))); } };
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
      let room = 0;
      if (ear) {
        ear.read();
        room = isFinite(ear.level) ? ear.level : 0;
        if (ear.onset > 0 && e > muteUntil && e - lastOn > 0.7 && ci >= 0 && ci <= 3 && phase !== "exit" && phase !== "result") {
          lastOn = e;
          const k = ci === 3 ? Math.floor(Math.random() * 3) : ci;
          micEv[k]++;
          rings.flare(k, rings.randomVisible(k), 0.35 + ear.onset * 0.4);
        }
      }
      // how lit each circle is: the current one fully, the ones already heard keep an ember, the next ones wait
      const target = [0, 0, 0];
      if (phase === "open") vis = Math.min(0.6, vis + dt * 0.3);
      else vis = Math.min(1, vis + dt * 0.4);
      if (phase === "open" || phase === "settle") { target[0] = phase === "settle" ? 0.25 : 0.12; target[1] = 0.08; target[2] = 0.05; }
      else if (ci >= 0 && ci < 3) for (let j = 0; j < 3; j++) target[j] = j === ci ? 1 : j < ci ? 0.32 : 0.06;
      else if (ci === 3 && phase !== "exit" && phase !== "result") { target[0] = target[1] = target[2] = 0.9; }
      else { target[0] = target[1] = target[2] = phase === "result" ? 0.55 : 0.75; }
      for (let j = 0; j < 3; j++) {
        lit[j] = lerp(lit[j], target[j], 1 - Math.exp(-dt / 1.4));
        breath[j] = lerp(breath[j], (ci === j || ci === 3) && phase !== "exit" && phase !== "result" ? room : 0, 1 - Math.exp(-dt / 0.25));
      }
      // the mist lies just beyond the circle attention reaches now
      let mY = 0, mA = 0;
      if (phase === "open") { mY = rings.screenY(0) - 26; mA = 0.12; }
      else if (phase === "settle") { mY = rings.screenY(0) - 26; mA = 0.42 * ease(pe / 4); }
      else if (ci === 0 && phase === "near") { mY = rings.screenY(0) - 30; mA = 0.5; }
      else if (ci === 1 && phase === "mid") { mY = rings.screenY(1) - 14; mA = 0.42; }
      else { mY = W.horizonY(); mA = 0; }
      mistY = mistY ? lerp(mistY, mY, 1 - Math.exp(-dt / 2.2)) : mY;
      paintMist.a = lerp(paintMist.a || 0, mA, 1 - Math.exp(-dt / 2));
      paintMist(mistY, paintMist.a);
      W.set("mist", phase === "near" || phase === "settle" ? Math.max(mist0, 0.6) : phase === "mid" ? Math.max(mist0, 0.4) : Math.min(mist0, 0.12));
      W.set("chop", phase === "all" || phase === "exit" || phase === "result" ? 0.12 : Math.min(chop0, 0.35));

      if (phase === "settle") {
        if (pe > plan.settle) startCircle(0);
      } else if (ci >= 0 && ci <= 3 && PH[ci] === phase) {
        const L = T.subs[ci];
        const li = Math.min(L.length - 1, Math.floor((pe / plan.circ[ci]) * L.length));
        if (li !== line) { line = li; surface(ui.sub, L[li]); }
        // hints, each once: how to mark (near), what to do when lost (around), not to invent (far)
        if (ci === 0 && !hinted.tap && pe > 12) { hinted.tap = true; surface(ui.hint, T.tapHint); later(8, () => { if (ui.hint.dataset.t === T.tapHint) surface(ui.hint, ""); }); }
        if (ci === 1 && !hinted.lost && pe > plan.circ[1] * 0.5) { hinted.lost = true; surface(ui.hint, T.lost); later(8, () => { if (ui.hint.dataset.t === T.lost) surface(ui.hint, ""); }); }
        if (ci === 2 && !hinted.real && pe > plan.circ[2] * 0.4) { hinted.real = true; surface(ui.hint, heard[0] + heard[1] + heard[2] === 0 && ear && ear.level < 0.08 ? T.silent : T.real); later(8, () => { if (ui.hint.dataset.t === T.real || ui.hint.dataset.t === T.silent) surface(ui.hint, ""); }); }
        // words step back so the ears can lead (eyes are likely closed anyway)
        ui.center.style.opacity = pe > 8 ? "0.5" : "1";
        if (pe > plan.circ[ci]) { if (ci < 3) startCircle(ci + 1); else startExit(); }
      } else if (phase === "exit") {
        exitStep(dt);
      }
      rings.step(dt, lit, breath, vis);
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".tk-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", chop0);
      W.set("mist", mist0);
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

    // a debug hook for checks (no UI): jump the story, mark a sound, fake the room
    window.__tri = {
      phase: () => phase, heard: () => heard.slice(), plan: () => plan,
      skip: (p) => { if (p === "settle") startSettle(); else if (p === "exit") startExit(); else startCircle(PH.indexOf(p)); },
      tap: (x, y) => heardAt(x, y),
      room: (lv, on) => { ear = ear || { read() {}, level: 0, onset: 0, stop() {} }; ear.level = lv; ear.onset = on || 0; },
    };
    offs.push(() => { delete window.__tri; });

    openRite();
    return { destroy: cleanup };
  });
})();
