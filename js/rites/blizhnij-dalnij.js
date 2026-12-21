/* Rite: «Фокус ближний-дальний» (catalog: blizhnij-dalnij) — «Капля и даль».
 * The eye's own lens changes its shape to see near (the ciliary muscle tightens) and relaxes to see far. The practice
 * is just that, done slowly and on purpose: near, wait until it is sharp; far, wait until it is sharp.
 *   The phone itself is the near point — it is already 25–30 cm from the eyes. On it: a blade of grass in the near
 *   foreground with a dew drop at its tip, drawn with fine veins, hairs on the edge and a tiny inverted world inside the
 *   drop — detail that only reads when the eye is really in focus.
 *   The far point must be real (a screen is always near): a tree, an aerial, the windows of a house beyond the phone.
 *   open    — a few lines from the water, one stop-line, one stone «look».
 *   setup   — the blade grows into view; «find one thing far away with small details» — a touch = found.
 *   switch  — near: the blade is sharp, the water behind is out of focus (a real rack focus); the person waits for the
 *             veins to become sharp and touches anywhere, blind. A moment in the sharpness, then the drop falls into the
 *             water (a plink, a tap of the phone) = «far»: the blade blurs into a soft shape, the world behind sharpens,
 *             the person lifts the eyes over the phone to the real far thing and touches when it is sharp. A soft double
 *             tap and a bright small tone call the eyes back to the next drop. The time from each call to «sharp» is
 *             measured — the one honest number of this practice («the switch gets easier»).
 *   exit    — stay far a little longer, two soft blinks, a breath with a long out-breath; how many switches, the time to
 *             sharpness near and far, first switches → last ones; one stone.
 * Exit runs once. Journal on the device: dsm_bd_v1. */
(function () {
  "use strict";
  const ID = "blizhnij-dalnij";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const median = (a) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const ruN = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many);

  /* ---------- words (ru/en first-class; the rest hand-written; unknown → en) */
  const TX = {
    ru: {
      title: "Ближний-дальний взгляд", dec: ",",
      open: ["Две минуты. Близко — капля на экране, далеко — настоящая даль.", "Глаз сам наводит резкость. Твоё дело — дождаться её.", "Без усилия: не тянуть картинку, а дать ей доехать."],
      openShort: ["Капля близко, даль за окном. Дождись резкости — и коснись."],
      safety: "Резкая боль в глазах, головокружение или тошнота — остановись.",
      begin: "Смотреть", done: "Готово",
      setup: "Две дистанции",
      setupSub: ["телефон в 25–30 см — это ближняя точка", "вдали найди одну вещь с деталями: ветки, антенну, окна", "даль должна быть настоящей: экран всегда близко"],
      found: "нашёл — коснись воды",
      near: "Близко", nearSub: "капля на травинке — до прожилок",
      far: "Вдаль", farSub: "над телефоном — на свою вещь, до деталей",
      setupD: "ближняя точка — палец в 25–30 см от глаз, рядом с каплей", nearSubD: "палец у капли — до узора кожи", farSubD: "мимо экрана — на свою вещь, до деталей",
      tapHint: "стало резко — коснись где угодно, не глядя",
      sharp: "резко", stay: "побудь в резкости",
      slow: "не успевает — не страшно. Дай глазу лишнюю секунду",
      lastFar: "Останься вдали", lastFarSub: "чуть дольше — глаза отдыхают на дали",
      out: "Отпусти", blink: "проморгайся", breath: "вдох… и длинный выдох",
      resSub: (n) => `${ruN(n, "переключение", "переключения", "переключений")} близь ↔ даль`,
      resTimes: (a, b) => `до резкости: близко ${a} с · вдаль ${b} с`,
      resEasier: (a, b) => `первые переключения ${a} с → последние ${b} с`,
      resNone: "глаза шли в своём темпе",
      last: (s) => `в прошлый раз — ${s} с`,
    },
    en: {
      title: "Near and far", dec: ".",
      open: ["Two minutes. Near — a drop on the screen; far — the real distance.", "The eye finds focus by itself. Your part is to wait for it.", "No effort: don't pull the picture, let it arrive."],
      openShort: ["A drop up close, the distance outside. Wait for sharpness — then touch."],
      safety: "Sharp eye pain, dizziness or nausea — stop.",
      begin: "Look", done: "Done",
      setup: "Two distances",
      setupSub: ["the phone at 25–30 cm is the near point", "far away, find one thing with detail: branches, an aerial, windows", "the far point must be real: a screen is always near"],
      found: "found it — touch the water",
      near: "Near", nearSub: "the drop on the blade — down to its veins",
      far: "Far", farSub: "over the phone — to your far thing, down to its details",
      setupD: "the near point — a finger 25–30 cm from the eyes, next to the drop", nearSubD: "the finger by the drop — down to the lines of the skin", farSubD: "past the screen — to your far thing, down to its details",
      tapHint: "when it's sharp — touch anywhere, without looking",
      sharp: "sharp", stay: "stay in the sharpness",
      slow: "too quick? that's fine. Give the eye an extra second",
      lastFar: "Stay far", lastFarSub: "a little longer — the eyes rest on the distance",
      out: "Let go", blink: "blink", breath: "breathe in… and a long breath out",
      resSub: (n) => `${n === 1 ? "switch" : "switches"} near ↔ far`,
      resTimes: (a, b) => `to sharpness: near ${a} s · far ${b} s`,
      resEasier: (a, b) => `first switches ${a} s → last ones ${b} s`,
      resNone: "the eyes went at their own pace",
      last: (s) => `last time — ${s} s`,
    },
    uk: {
      title: "Близько-далеко", dec: ",",
      open: ["Дві хвилини. Близько — крапля на екрані, далеко — справжня далечінь.", "Око саме наводить різкість. Твоя справа — дочекатися її.", "Без зусиль: не тягнути картинку, а дати їй доїхати."],
      openShort: ["Крапля близько, далечінь за вікном. Дочекайся різкості — і торкнись."],
      safety: "Різкий біль в очах, запаморочення чи нудота — зупинись.",
      begin: "Дивитися", done: "Готово",
      setup: "Дві відстані",
      setupSub: ["телефон за 25–30 см — це ближня точка", "вдалині знайди одну річ із деталями: гілки, антену, вікна", "далечінь має бути справжньою: екран завжди близько"],
      found: "знайшов — торкнись води",
      near: "Близько", nearSub: "крапля на травинці — до прожилок",
      far: "Вдалину", farSub: "над телефоном — на свою річ, до деталей",
      setupD: "ближня точка — палець за 25–30 см від очей, поруч із краплею", nearSubD: "палець біля краплі — до візерунка шкіри", farSubD: "повз екран — на свою річ, до деталей",
      tapHint: "стало різко — торкнись будь-де, не дивлячись",
      sharp: "різко", stay: "побудь у різкості",
      slow: "не встигає — не страшно. Дай оку зайву секунду",
      lastFar: "Залишся вдалині", lastFarSub: "трохи довше — очі відпочивають на далечіні",
      out: "Відпусти", blink: "поморгай", breath: "вдих… і довгий видих",
      resSub: () => "перемикань близько ↔ далеко",
      resTimes: (a, b) => `до різкості: близько ${a} с · вдалину ${b} с`,
      resEasier: (a, b) => `перші перемикання ${a} с → останні ${b} с`,
      resNone: "очі йшли у своєму темпі",
      last: (s) => `минулого разу — ${s} с`,
    },
    es: {
      title: "Cerca y lejos", dec: ",",
      open: ["Dos minutos. Cerca — una gota en la pantalla; lejos — la distancia real.", "El ojo enfoca solo. Lo tuyo es esperar a que llegue.", "Sin esfuerzo: no tires de la imagen, deja que llegue."],
      openShort: ["Una gota de cerca, la distancia afuera. Espera la nitidez — y toca."],
      safety: "Dolor agudo en los ojos, mareo o náuseas — para.",
      begin: "Mirar", done: "Listo",
      setup: "Dos distancias",
      setupSub: ["el teléfono a 25–30 cm es el punto cercano", "a lo lejos, busca una cosa con detalles: ramas, una antena, ventanas", "lo lejano debe ser real: una pantalla siempre está cerca"],
      found: "la encontré — toca el agua",
      near: "Cerca", nearSub: "la gota en la hoja — hasta sus nervios",
      far: "Lejos", farSub: "por encima del teléfono — a tu cosa lejana, hasta sus detalles",
      setupD: "el punto cercano — un dedo a 25–30 cm de los ojos, junto a la gota", nearSubD: "el dedo junto a la gota — hasta las líneas de la piel", farSubD: "más allá de la pantalla — a tu cosa lejana, hasta sus detalles",
      tapHint: "cuando esté nítido — toca en cualquier parte, sin mirar",
      sharp: "nítido", stay: "quédate en la nitidez",
      slow: "¿muy rápido? no pasa nada. Dale al ojo un segundo más",
      lastFar: "Quédate lejos", lastFarSub: "un poco más — los ojos descansan en la distancia",
      out: "Suelta", blink: "parpadea", breath: "inhala… y una exhalación larga",
      resSub: (n) => `${n === 1 ? "cambio" : "cambios"} cerca ↔ lejos`,
      resTimes: (a, b) => `hasta la nitidez: cerca ${a} s · lejos ${b} s`,
      resEasier: (a, b) => `primeros cambios ${a} s → últimos ${b} s`,
      resNone: "los ojos fueron a su ritmo",
      last: (s) => `la última vez — ${s} s`,
    },
    fr: {
      title: "Près et loin", dec: ",",
      open: ["Deux minutes. Près — une goutte sur l'écran ; loin — la vraie distance.", "L'œil fait la mise au point tout seul. À toi de l'attendre.", "Sans effort : ne tire pas l'image, laisse-la venir."],
      openShort: ["Une goutte tout près, le lointain dehors. Attends la netteté — puis touche."],
      safety: "Douleur vive aux yeux, vertige ou nausée — arrête.",
      begin: "Regarder", done: "Fini",
      setup: "Deux distances",
      setupSub: ["le téléphone à 25–30 cm est le point proche", "au loin, trouve une chose avec des détails : branches, antenne, fenêtres", "le lointain doit être réel : un écran est toujours proche"],
      found: "trouvé — touche l'eau",
      near: "Près", nearSub: "la goutte sur le brin d'herbe — jusqu'aux nervures",
      far: "Loin", farSub: "au-dessus du téléphone — sur ta chose lointaine, jusqu'aux détails",
      setupD: "le point proche — un doigt à 25–30 cm des yeux, près de la goutte", nearSubD: "le doigt près de la goutte — jusqu'aux lignes de la peau", farSubD: "au-delà de l'écran — sur ta chose lointaine, jusqu'aux détails",
      tapHint: "quand c'est net — touche n'importe où, sans regarder",
      sharp: "net", stay: "reste dans la netteté",
      slow: "trop vite ? ce n'est rien. Donne une seconde de plus à l'œil",
      lastFar: "Reste au loin", lastFarSub: "un peu plus — les yeux se reposent sur le lointain",
      out: "Relâche", blink: "cligne des yeux", breath: "inspire… et une longue expiration",
      resSub: (n) => `${n === 1 ? "passage" : "passages"} près ↔ loin`,
      resTimes: (a, b) => `jusqu'à la netteté : près ${a} s · loin ${b} s`,
      resEasier: (a, b) => `premiers passages ${a} s → derniers ${b} s`,
      resNone: "les yeux sont allés à leur rythme",
      last: (s) => `la dernière fois — ${s} s`,
    },
    de: {
      title: "Nah und fern", dec: ",",
      open: ["Zwei Minuten. Nah — ein Tropfen auf dem Bildschirm; fern — die echte Weite.", "Das Auge stellt von selbst scharf. Deine Aufgabe ist, darauf zu warten.", "Ohne Anstrengung: das Bild nicht ziehen, es kommen lassen."],
      openShort: ["Ein Tropfen ganz nah, die Ferne draußen. Warte auf die Schärfe — dann tippen."],
      safety: "Stechender Augenschmerz, Schwindel oder Übelkeit — aufhören.",
      begin: "Schauen", done: "Fertig",
      setup: "Zwei Entfernungen",
      setupSub: ["das Handy in 25–30 cm ist der nahe Punkt", "in der Ferne: ein Ding mit Details — Äste, eine Antenne, Fenster", "die Ferne muss echt sein: ein Bildschirm ist immer nah"],
      found: "gefunden — tippe aufs Wasser",
      near: "Nah", nearSub: "der Tropfen am Halm — bis zu den Adern",
      far: "Fern", farSub: "über das Handy — zu deinem fernen Ding, bis zu den Details",
      setupD: "der nahe Punkt — ein Finger 25–30 cm vor den Augen, neben dem Tropfen", nearSubD: "der Finger am Tropfen — bis zu den Linien der Haut", farSubD: "am Bildschirm vorbei — zu deinem fernen Ding, bis zu den Details",
      tapHint: "wenn es scharf ist — tippe irgendwo, ohne hinzusehen",
      sharp: "scharf", stay: "bleib in der Schärfe",
      slow: "zu schnell? kein Problem. Gib dem Auge eine Sekunde mehr",
      lastFar: "Bleib in der Ferne", lastFarSub: "etwas länger — die Augen ruhen in der Weite",
      out: "Loslassen", blink: "blinzeln", breath: "einatmen… und lange ausatmen",
      resSub: (n) => `${n === 1 ? "Wechsel" : "Wechsel"} nah ↔ fern`,
      resTimes: (a, b) => `bis zur Schärfe: nah ${a} s · fern ${b} s`,
      resEasier: (a, b) => `erste Wechsel ${a} s → letzte ${b} s`,
      resNone: "die Augen gingen ihr eigenes Tempo",
      last: (s) => `letztes Mal — ${s} s`,
    },
    th: {
      title: "มองใกล้-มองไกล", dec: ".",
      open: ["สองนาที ใกล้คือหยดน้ำบนจอ ไกลคือระยะไกลจริง", "ตาปรับโฟกัสเอง หน้าที่ของคุณคือรอให้มันชัด", "ไม่ต้องเพ่ง ปล่อยให้ภาพค่อยๆ ชัดขึ้นเอง"],
      openShort: ["หยดน้ำอยู่ใกล้ ระยะไกลอยู่นอกหน้าต่าง รอให้ชัดแล้วแตะ"],
      safety: "ปวดตาแรง เวียนหัว หรือคลื่นไส้ ให้หยุด",
      begin: "มอง", done: "เสร็จ",
      setup: "สองระยะ",
      setupSub: ["โทรศัพท์ห่าง 25–30 ซม. คือจุดใกล้", "มองหาสิ่งหนึ่งที่อยู่ไกลและมีรายละเอียด กิ่งไม้ เสาอากาศ หน้าต่าง", "ระยะไกลต้องเป็นของจริง จออยู่ใกล้เสมอ"],
      found: "เจอแล้ว แตะที่น้ำ",
      near: "ใกล้", nearSub: "หยดน้ำบนใบหญ้า จนเห็นเส้นใบ",
      far: "ไกล", farSub: "มองข้ามโทรศัพท์ไปยังสิ่งที่ไกล จนเห็นรายละเอียด",
      setupD: "จุดใกล้ — นิ้วห่างจากตา 25–30 ซม. ข้างหยดน้ำ", nearSubD: "นิ้วข้างหยดน้ำ — จนเห็นลายผิว", farSubD: "มองผ่านจอไป — ยังสิ่งที่ไกล จนเห็นรายละเอียด",
      tapHint: "เมื่อชัดแล้ว แตะตรงไหนก็ได้ ไม่ต้องมอง",
      sharp: "ชัด", stay: "อยู่กับความชัด",
      slow: "เร็วไปหรือ ไม่เป็นไร ให้ตาอีกสักวินาที",
      lastFar: "มองไกลต่อ", lastFarSub: "อีกนิด ให้ตาได้พักกับระยะไกล",
      out: "ปล่อย", blink: "กะพริบตา", breath: "หายใจเข้า… แล้วหายใจออกยาวๆ",
      resSub: () => "ครั้งที่สลับใกล้ ↔ ไกล",
      resTimes: (a, b) => `จนชัด: ใกล้ ${a} วิ · ไกล ${b} วิ`,
      resEasier: (a, b) => `ช่วงแรก ${a} วิ → ช่วงท้าย ${b} วิ`,
      resNone: "ตาไปตามจังหวะของตัวเอง",
      last: (s) => `ครั้งก่อน — ${s} วิ`,
    },
    vi: {
      title: "Gần và xa", dec: ",",
      open: ["Hai phút. Gần — giọt sương trên màn hình; xa — khoảng xa thật.", "Mắt tự lấy nét. Việc của bạn là chờ nó đến.", "Không gắng sức: đừng kéo hình, hãy để nó tự rõ."],
      openShort: ["Giọt sương ở gần, khoảng xa ngoài cửa sổ. Chờ rõ nét — rồi chạm."],
      safety: "Đau mắt dữ dội, chóng mặt hoặc buồn nôn — dừng lại.",
      begin: "Nhìn", done: "Xong",
      setup: "Hai khoảng cách",
      setupSub: ["điện thoại cách 25–30 cm là điểm gần", "ở xa, tìm một vật có chi tiết: cành cây, ăng-ten, cửa sổ", "điểm xa phải là thật: màn hình luôn ở gần"],
      found: "tìm thấy rồi — chạm vào nước",
      near: "Gần", nearSub: "giọt sương trên lá cỏ — đến từng gân lá",
      far: "Xa", farSub: "nhìn qua điện thoại — đến vật ở xa, đến từng chi tiết",
      setupD: "điểm gần — ngón tay cách mắt 25–30 cm, cạnh giọt sương", nearSubD: "ngón tay cạnh giọt sương — đến từng vân da", farSubD: "vượt qua màn hình — đến vật ở xa, đến từng chi tiết",
      tapHint: "khi đã rõ — chạm bất cứ đâu, không cần nhìn",
      sharp: "rõ", stay: "ở lại với độ nét",
      slow: "nhanh quá à? không sao. Cho mắt thêm một giây",
      lastFar: "Ở lại với khoảng xa", lastFarSub: "lâu hơn một chút — mắt nghỉ trên khoảng xa",
      out: "Buông", blink: "chớp mắt", breath: "hít vào… và thở ra thật dài",
      resSub: () => "lần chuyển gần ↔ xa",
      resTimes: (a, b) => `đến khi rõ: gần ${a} giây · xa ${b} giây`,
      resEasier: (a, b) => `những lần đầu ${a} giây → những lần cuối ${b} giây`,
      resNone: "đôi mắt đi theo nhịp của mình",
      last: (s) => `lần trước — ${s} giây`,
    },
  };
  const I = window.DSMi18n;
  if (I && I.extend) Object.keys(TX).forEach((l) => I.extend(l, { [`rite.${ID}`]: TX[l].title }));

  const CSS = `
  .bd-blur, .bd-lid { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; }
  .bd-blur { z-index: 1; }
  .bd-grass { position: fixed; z-index: 2; pointer-events: none; will-change: filter; }
  .bd-lid { z-index: 5; opacity: 0; background: linear-gradient(180deg, rgba(4,6,9,.97) 0%, rgba(4,6,9,.97) 46%, rgba(4,6,9,0) 50%, rgba(4,6,9,.97) 54%, rgba(4,6,9,.97) 100%); }
  .bd-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 3; padding: 0 22px; transition: opacity 1.2s ease; }
  .bd-word { font-family: var(--serif); font-size: clamp(40px, 12vw, 64px); font-weight: 400; letter-spacing: .01em; line-height: 1.05; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .bd-sub { margin-top: 10px; font-size: 16px; line-height: 1.35; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .bd-hint { margin-top: 8px; font-size: 13.5px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .bd-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .bd-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .bd-line.safe { font-family: inherit; font-size: 13px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.62)); }
  .rite-bd .bd-top { position: relative; z-index: 7; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-bd .bd-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .rite-bd .bd-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; gap: 14px; align-items: flex-end; pointer-events: none; }
  .rite-bd .bd-foot > * { pointer-events: auto; }`;

  /* ---------- the near point: a blade of grass in the foreground with a dew drop at its tip.
   * Drawn once in detail (veins, midrib, hairs on the edge, tiny dew beads) into an offscreen bitmap, then swayed by the
   * wind every frame; the drop is alive (grows, falls into the water). The whole canvas is blurred with a CSS filter —
   * the same thing a real eye does to a near object when it focuses far away. */
  function Grass(cv, W) {
    const g = cv.getContext("2d");
    const off = document.createElement("canvas");
    const og = off.getContext("2d");
    let w = 0, h = 0, m = 0, dpr = 1, box = null, geo = null;
    const day = () => (W.daylight ? W.daylight() : 0.6);
    let rnd = () => 0.5;
    const cubic = (p0, p1, p2, p3, u) => { const v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; };
    const mix = (a, b, u) => a.map((x, i) => Math.round(lerp(x, b[i], u)));

    function fit() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = innerWidth; h = innerHeight; m = Math.min(w, h);
      const base = [w * 0.5 + Math.min(w * 0.36, m * 0.55), h + 6];
      const tip = [base[0] - m * 0.38, h - Math.min(h * 0.42, m * 0.78)];
      const L = Math.hypot(base[0] - tip[0], base[1] - tip[1]);
      const pts = [base, [base[0] - m * 0.03, base[1] - L * 0.55], [tip[0] + m * 0.14, tip[1] - m * 0.1], tip];
      const pad = m * 0.12;
      box = { x: Math.floor(tip[0] - pad), y: Math.floor(tip[1] - pad * 1.2), w: 0, h: 0 };
      box.w = Math.ceil(Math.min(w + 4, base[0] + pad) - box.x);
      box.h = Math.ceil(h + 8 - box.y);
      Object.assign(cv.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` });
      cv.width = Math.round(box.w * dpr); cv.height = Math.round(box.h * dpr);
      off.width = cv.width; off.height = cv.height;
      geo = { base, tip, pts: pts.map((p) => [p[0] - box.x, p[1] - box.y]), bw: clamp(m * 0.11, 30, 84), R: clamp(m * 0.046, 15, 38) };
      paint();
    }

    /* the blade itself, in detail */
    function paint() {
      let s = 7331;
      rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      const dk = day();
      og.setTransform(dpr, 0, 0, dpr, 0, 0);
      og.clearRect(0, 0, box.w, box.h);
      const N = 90;
      const P = geo.pts;
      const mid = [], nor = [], wid = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const p = cubic(P[0], P[1], P[2], P[3], u);
        const q = cubic(P[0], P[1], P[2], P[3], Math.min(1, u + 0.002));
        const r0 = cubic(P[0], P[1], P[2], P[3], Math.max(0, u - 0.002));
        const tx = q[0] - r0[0], ty = q[1] - r0[1], tl = Math.hypot(tx, ty) || 1;
        mid.push(p); nor.push([-ty / tl, tx / tl]);
        // a grass blade: almost the same width most of the way, then a long fine point
        wid.push(geo.bw * 0.5 * (u < 0.7 ? 1 - u * 0.18 : (1 - 0.7 * 0.18) * Math.pow(1 - (u - 0.7) / 0.3, 0.75)) + 0.4);
      }
      const side = (sg) => mid.map((p, i) => [p[0] + nor[i][0] * wid[i] * sg, p[1] + nor[i][1] * wid[i] * sg]);
      const L = side(1), Rr = side(-1);
      const path = () => {
        og.beginPath();
        og.moveTo(L[0][0], L[0][1]);
        for (let i = 1; i <= N; i++) og.lineTo(L[i][0], L[i][1]);
        for (let i = N; i >= 0; i--) og.lineTo(Rr[i][0], Rr[i][1]);
        og.closePath();
      };
      // body colour: day = living green with light through it; night = a dark silhouette with a cool rim
      const cDark = mix([22, 30, 34], [38, 64, 30], dk), cLight = mix([64, 80, 92], [126, 158, 72], dk), cDeep = mix([8, 11, 13], [24, 42, 22], dk);
      const a0 = mid[Math.round(N * 0.45)], nn = nor[Math.round(N * 0.45)], ww = wid[Math.round(N * 0.45)];
      const gr = og.createLinearGradient(a0[0] + nn[0] * ww, a0[1] + nn[1] * ww, a0[0] - nn[0] * ww, a0[1] - nn[1] * ww);
      gr.addColorStop(0, `rgb(${cLight})`);
      gr.addColorStop(0.46, `rgb(${cDark})`);
      gr.addColorStop(0.54, `rgb(${mix(cDark, cLight, 0.35)})`);
      gr.addColorStop(1, `rgb(${cDeep})`);
      path();
      og.fillStyle = gr;
      og.fill();
      // it goes darker towards the ground (out of the light) and paler towards the dry tip
      og.save();
      path();
      og.clip();
      const lg = og.createLinearGradient(P[0][0], P[0][1], P[3][0], P[3][1]);
      lg.addColorStop(0, "rgba(0,0,0,.55)");
      lg.addColorStop(0.35, "rgba(0,0,0,0)");
      lg.addColorStop(0.85, `rgba(${mix([40, 50, 60], [210, 200, 140], dk)},0)`);
      lg.addColorStop(1, `rgba(${mix([40, 50, 60], [210, 200, 140], dk)},.35)`);
      og.fillStyle = lg;
      og.fillRect(0, 0, box.w, box.h);
      // parallel veins — the detail the eye waits for
      const veins = 9;
      for (let k = 1; k < veins; k++) {
        const f = k / veins * 2 - 1;
        og.beginPath();
        for (let i = 0; i <= N; i++) {
          const x = mid[i][0] + nor[i][0] * wid[i] * f * 0.92, y = mid[i][1] + nor[i][1] * wid[i] * f * 0.92;
          if (i) og.lineTo(x, y); else og.moveTo(x, y);
        }
        const lit = f > 0;
        og.strokeStyle = lit ? `rgba(${mix([90, 110, 120], [196, 222, 140], dk)},${0.16 + 0.1 * dk})` : `rgba(0,0,0,${0.22})`;
        og.lineWidth = Math.max(0.5, geo.bw * 0.022);
        og.stroke();
      }
      // the midrib: a fold, light on one side, shadow on the other
      og.beginPath();
      mid.forEach((p, i) => (i ? og.lineTo(p[0], p[1]) : og.moveTo(p[0], p[1])));
      og.strokeStyle = `rgba(${mix([80, 96, 110], [214, 236, 160], dk)},${0.3 + 0.15 * dk})`;
      og.lineWidth = Math.max(0.8, geo.bw * 0.05);
      og.stroke();
      og.beginPath();
      mid.forEach((p, i) => { const x = p[0] - nor[i][0] * geo.bw * 0.05, y = p[1] - nor[i][1] * geo.bw * 0.05; i ? og.lineTo(x, y) : og.moveTo(x, y); });
      og.strokeStyle = "rgba(0,0,0,.28)";
      og.lineWidth = Math.max(0.6, geo.bw * 0.03);
      og.stroke();
      // tiny cells / stomata speckle along the veins
      for (let i = 0; i < 260; i++) {
        const u = rnd() * 0.95, j = Math.round(u * N), f = rnd() * 2 - 1;
        const x = mid[j][0] + nor[j][0] * wid[j] * f * 0.9, y = mid[j][1] + nor[j][1] * wid[j] * f * 0.9;
        og.fillStyle = rnd() < 0.5 ? `rgba(255,255,230,${0.05 + 0.06 * dk})` : "rgba(0,0,0,.08)";
        og.fillRect(x, y, 0.8, 0.8);
      }
      og.restore();
      // the lit edge (rim light) and fine hairs along it
      og.beginPath();
      L.forEach((p, i) => (i ? og.lineTo(p[0], p[1]) : og.moveTo(p[0], p[1])));
      og.strokeStyle = `rgba(${mix([150, 175, 215], [236, 246, 196], dk)},${0.45 + 0.2 * (1 - dk)})`;
      og.lineWidth = Math.max(0.6, geo.bw * 0.035);
      og.stroke();
      for (let i = 8; i < N - 2; i += 1 + Math.floor(rnd() * 4)) {
        const sg = rnd() < 0.6 ? 1 : -1, e = sg > 0 ? L[i] : Rr[i];
        const len = geo.bw * (0.04 + rnd() * 0.07);
        const tx = mid[Math.min(N, i + 2)][0] - mid[i][0], ty = mid[Math.min(N, i + 2)][1] - mid[i][1], tl = Math.hypot(tx, ty) || 1;
        og.beginPath();
        og.moveTo(e[0], e[1]);
        og.lineTo(e[0] + (nor[i][0] * sg * 0.6 + (tx / tl) * 0.8) * len, e[1] + (nor[i][1] * sg * 0.6 + (ty / tl) * 0.8) * len);
        og.strokeStyle = sg > 0 ? `rgba(${mix([170, 190, 220], [240, 246, 210], dk)},${0.18 + rnd() * 0.22})` : "rgba(20,30,20,.25)";
        og.lineWidth = 0.5;
        og.stroke();
      }
      // dew beads sitting on the blade: each a tiny lens with a highlight and a dark rim
      for (let i = 0; i < 10; i++) {
        const u = 0.2 + rnd() * 0.7, j = Math.round(u * N), f = rnd() * 1.4 - 0.7;
        const x = mid[j][0] + nor[j][0] * wid[j] * f, y = mid[j][1] + nor[j][1] * wid[j] * f;
        const r = geo.bw * (0.02 + Math.pow(rnd(), 2) * 0.07);
        bead(og, x, y, r, dk);
      }
    }

    function bead(c, x, y, r, dk) {
      const sky = mix([30, 40, 64], [196, 214, 232], dk), water = mix([6, 9, 14], [52, 78, 92], dk);
      const gr = c.createLinearGradient(x, y - r, x, y + r);
      // a drop is a lens: it shows the world upside down — water above, sky below
      gr.addColorStop(0, `rgba(${water},.45)`);
      gr.addColorStop(0.5, `rgba(${mix(water, sky, 0.5)},.35)`);
      gr.addColorStop(1, `rgba(${sky},.7)`);
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.fillStyle = gr; c.fill();
      c.lineWidth = Math.max(0.4, r * 0.14); c.strokeStyle = "rgba(0,0,0,.22)"; c.stroke();
      c.beginPath(); c.arc(x - r * 0.35, y - r * 0.4, Math.max(0.5, r * 0.24), 0, Math.PI * 2);
      c.fillStyle = "rgba(255,255,255,.8)"; c.fill();
    }

    /* the big drop: grows at the tip, may fall; k = size 0..1 */
    let dropK = 0, fall = null, tm = 0, sparkle = 0;
    function bigDrop(x, y, r, dk) {
      const sky = mix([26, 34, 58], [190, 210, 232], dk), water = mix([5, 8, 12], [44, 70, 86], dk), hor = mix([60, 52, 64], [240, 232, 214], dk);
      // its shadow-side outline and the inverted world inside it
      g.save();
      g.beginPath();
      g.ellipse(x, y, r * 0.96, r, 0, 0, Math.PI * 2);
      g.clip();
      const gr = g.createLinearGradient(x, y - r, x, y + r);
      gr.addColorStop(0, `rgb(${water})`);
      gr.addColorStop(0.42, `rgb(${mix(water, sky, 0.35)})`);
      gr.addColorStop(0.5, `rgb(${hor})`);
      gr.addColorStop(0.6, `rgb(${mix(sky, hor, 0.3)})`);
      gr.addColorStop(1, `rgb(${sky})`);
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
      // the blade's own colour bending into the top of the drop
      const gg = g.createRadialGradient(x, y - r * 1.1, 0, x, y - r * 1.1, r * 0.9);
      gg.addColorStop(0, `rgba(${mix([20, 30, 24], [90, 130, 60], dk)},.75)`);
      gg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gg;
      g.fillRect(x - r, y - r * 1.2, r * 2, r);
      // the focused light at the bottom (a caustic crescent)
      g.beginPath();
      g.ellipse(x + r * 0.05, y + r * 0.62, r * 0.55, r * 0.2, 0, 0, Math.PI * 2);
      g.fillStyle = `rgba(255,252,236,${0.35 + 0.35 * dk})`;
      g.fill();
      // the dark rim of a lens
      const rim = g.createRadialGradient(x, y, r * 0.72, x, y, r);
      rim.addColorStop(0, "rgba(0,0,0,0)");
      rim.addColorStop(1, "rgba(0,0,0,.5)");
      g.fillStyle = rim;
      g.fillRect(x - r, y - r, r * 2, r * 2);
      g.restore();
      // the highlight: the sun or the moon in the drop
      const hl = 0.85 + 0.15 * Math.sin(tm * 1.7) + sparkle * 0.6;
      g.beginPath();
      g.ellipse(x - r * 0.34, y - r * 0.38, r * 0.22, r * 0.15, -0.6, 0, Math.PI * 2);
      g.fillStyle = `rgba(255,255,255,${Math.min(1, 0.85 * hl)})`;
      g.fill();
      g.beginPath();
      g.arc(x + r * 0.42, y + r * 0.1, r * 0.06, 0, Math.PI * 2);
      g.fillStyle = "rgba(255,255,255,.55)";
      g.fill();
      if (sparkle > 0.01) {
        // a fine star on the highlight when the eye has just found the sharpness
        const sx = x - r * 0.34, sy = y - r * 0.38, sl = r * (0.6 + 1.4 * sparkle);
        g.strokeStyle = `rgba(255,255,255,${0.5 * sparkle})`;
        g.lineWidth = 0.7;
        g.beginPath(); g.moveTo(sx - sl, sy); g.lineTo(sx + sl, sy); g.moveTo(sx, sy - sl); g.lineTo(sx, sy + sl); g.stroke();
      }
    }

    /** vis 0..1, blurPx: how far out of focus the near point is, wind 0..1 */
    function step(dt, vis, blurPx, wind) {
      tm += dt;
      sparkle = Math.max(0, sparkle - dt * 1.4);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, box.w, box.h);
      cv.style.opacity = vis.toFixed(3);
      if (vis <= 0.01) return null;
      const dk = day();
      // sway around the root
      const a = (0.006 + 0.01 * wind) * Math.sin(tm * 0.55) + 0.004 * Math.sin(tm * 1.37 + 1);
      const bx = geo.pts[0][0], by = geo.pts[0][1];
      g.save();
      g.translate(bx, by); g.rotate(a); g.translate(-bx, -by);
      g.drawImage(off, 0, 0, box.w, box.h);
      g.restore();
      const t0 = geo.pts[3];
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = bx + (t0[0] - bx) * ca - (t0[1] - by) * sa, ty = by + (t0[0] - bx) * sa + (t0[1] - by) * ca;
      if (dropK > 0.02) {
        const r = geo.R * (0.35 + 0.65 * dropK);
        // a hanging drop sits under the tip and stretches a little as it gets heavy
        bigDrop(tx, ty + r * (0.55 + 0.25 * dropK), r, dk);
      }
      // a bright out-of-focus disc of the drop's highlight (bokeh), only when the eye is far
      if (blurPx > 2 && dropK > 0.2) {
        const r = geo.R * (0.35 + 0.65 * dropK);
        const br = r * 0.4 + blurPx * 0.9;
        const bg = g.createRadialGradient(tx - r * 0.34, ty, 0, tx - r * 0.34, ty, br);
        bg.addColorStop(0, `rgba(255,250,236,${0.22 * clamp01(blurPx / 10)})`);
        bg.addColorStop(0.85, `rgba(255,250,236,${0.26 * clamp01(blurPx / 10)})`);
        bg.addColorStop(1, "rgba(255,250,236,0)");
        g.fillStyle = bg;
        g.fillRect(tx - r * 0.34 - br, ty - br, br * 2, br * 2);
      }
      let landed = null;
      if (fall) {
        fall.v += dt * m * 5.2;
        fall.y += fall.v * dt;
        const r = fall.r * (1 - 0.1 * Math.min(1, fall.v / (m * 2)));
        bigDrop(fall.x, fall.y, r, dk);
        if (fall.y + box.y > h - 4) { landed = [fall.x + box.x, Math.min(h - 6, fall.y + box.y)]; fall = null; }
      }
      return { landed, tipScreen: [tx + box.x, ty + box.y] };
    }
    function drop() {
      if (dropK < 0.2 || fall) return false;
      const a = 0;
      const t0 = geo.pts[3];
      const r = geo.R * (0.35 + 0.65 * dropK);
      fall = { x: t0[0] + a, y: t0[1] + r * 0.8, v: m * 0.2, r };
      dropK = 0;
      return true;
    }
    fit();
    let rt = 0;
    const onR = () => { clearTimeout(rt); rt = setTimeout(fit, 120); };
    addEventListener("resize", onR);
    return {
      step, drop, fit, repaint: paint,
      grow(dt, sec) { if (!fall) dropK = Math.min(1, dropK + dt / sec); },
      setDrop(k) { dropK = k; },
      sparkle() { sparkle = 1; },
      destroy() { removeEventListener("resize", onR); clearTimeout(rt); },
    };
  }

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_bd_v1", []);
    const cfg = Object.assign({ seen: false }, ls.get("dsm_bd_cfg", {}));
    const inProgram = Boolean(ctx.stepSec);
    // on a phone the screen itself is the near point; at a laptop the screen is too far for that — a finger is
    const phone = Boolean(window.matchMedia && matchMedia("(pointer: coarse)").matches);
    const setupLines = phone ? T.setupSub : [T.setupD].concat(T.setupSub.slice(1));
    // the original: 15 s setting up + 90 s switching + 15 s staying far and exit = 120 s; a program step scales it
    const plan = (() => {
      const total = Math.max(60, ctx.stepSec || 120);
      const setup = clamp(total * 0.12, 10, 18);
      const exit = clamp(total * 0.14, 14, 22);
      return { setup, sw: total - setup - exit - (inProgram ? 2 : 0), exit };
    })();
    const HOLD = 1.8; // a moment in the sharpness before the next call
    const WAIT = { near: 5.5, far: 6.5 }; // no touch: the eye simply moves on, no pressure
    let alive = true, ended = false, phase = "open", e = 0, pe = 0;
    let side = "near", se = 0, tapped = -1, F = 0.35, Ft = 0.35, vis = 0, line = -1, hinted = false, slowShown = false;
    let bladeB = 6, bgB = 0;
    const lat = { near: [], far: [] }; // seconds from the call to «sharp», in order
    let switches = 0, misses = 0;
    const offs = [];
    const chop0 = W.params.chopT != null ? W.params.chopT : W.params.chop;
    const mist0 = W.params.mistT != null ? W.params.mistT : W.params.mist;

    if (!document.getElementById("bd-css")) {
      const st = document.createElement("style");
      st.id = "bd-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-bd");
    scr.insertAdjacentHTML("beforeend", `
      <div class="bd-top layer">
        <div class="bd-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="bd-center"><div class="bd-word"></div><div class="bd-sub"></div><div class="bd-hint"></div></div>
      <div class="bd-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { word: $(".bd-word"), sub: $(".bd-sub"), hint: $(".bd-hint"), center: $(".bd-center"), foot: $(".bd-foot") };
    $(".rite-x").addEventListener("click", () => end(false));

    const blur = document.createElement("div");
    blur.className = "bd-blur";
    const grassCv = document.createElement("canvas");
    grassCv.className = "bd-grass";
    grassCv.style.opacity = "0";
    const lid = document.createElement("div");
    lid.className = "bd-lid";
    [blur, grassCv, lid].forEach((el) => document.body.appendChild(el));
    const grass = Grass(grassCv, W);
    offs.push(() => { grass.destroy(); [blur, grassCv, lid].forEach((el) => el.remove()); });

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const day = () => (W.daylight ? W.daylight() : 0.6);
    const fmt = (s) => s.toFixed(1).replace(".", T.dec);
    const placeCenter = () => { ui.center.style.top = `${Math.max(64, Math.min(innerHeight * 0.16, W.horizonY() - 190))}px`; };

    /* ---------- words: surface from the water, evaporate upward */
    function surface(el, text) {
      text = text || "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      const show = () => {
        el.textContent = text;
        if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(16px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 800, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
      if (!el.textContent || !el.animate) return show();
      const out = el.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, transform: "translateY(-12px)", filter: "blur(6px)" }], { duration: 360, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => { if (!alive || el.dataset.t !== text) return; out.cancel(); show(); };
    }
    function blowAll(els) {
      return Promise.all(els.filter((el) => el && el.textContent).map((el) => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }) : Promise.resolve()))).then(() => {
        els.forEach((el) => { if (el) { el.textContent = ""; el.dataset.t = ""; el.style.opacity = ""; } });
      });
    }
    function rise(text, o = {}) {
      const el = document.createElement("div");
      el.className = `bd-line ${o.cls || ""}`;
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
      const el = ctx.stoneEl({ seed: o.seed || 940 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStones = () => { ui.foot.innerHTML = ""; };

    /* ---------- sound: a drop falling into the water; a small bright call back to the near point */
    let dctx = null;
    function plink(pitch = 1, gain = 0.045) {
      if (!soundOn()) return;
      try {
        if (!dctx) dctx = (AC.getContext && AC.getContext()) || new (window.AudioContext || window.webkitAudioContext)();
        if (dctx.state !== "running") dctx.resume();
        const n = dctx.currentTime;
        const o = dctx.createOscillator(), gn = dctx.createGain(), f = dctx.createBiquadFilter();
        f.type = "lowpass"; f.frequency.value = 2600;
        o.type = "sine";
        o.frequency.setValueAtTime(640 * pitch, n);
        o.frequency.exponentialRampToValueAtTime(1400 * pitch, n + 0.07);
        gn.gain.setValueAtTime(0.0001, n);
        gn.gain.exponentialRampToValueAtTime(gain, n + 0.008);
        gn.gain.exponentialRampToValueAtTime(0.0001, n + 0.17);
        o.connect(f); f.connect(gn); gn.connect(dctx.destination);
        o.start(n); o.stop(n + 0.2);
        const o2 = dctx.createOscillator(), g2 = dctx.createGain();
        o2.type = "sine";
        o2.frequency.setValueAtTime(250 * pitch, n + 0.05);
        o2.frequency.exponentialRampToValueAtTime(140 * pitch, n + 0.3);
        g2.gain.setValueAtTime(0.0001, n + 0.05);
        g2.gain.exponentialRampToValueAtTime(gain * 0.45, n + 0.07);
        g2.gain.exponentialRampToValueAtTime(0.0001, n + 0.34);
        o2.connect(g2); g2.connect(dctx.destination);
        o2.start(n + 0.05); o2.stop(n + 0.36);
      } catch (_) {}
    }

    /* ---------- the far light: a warm point on the horizon that only reads when the eye is far */
    const LIGHT = [0, 0.32, 34];
    function showLight(k) {
      W.set("fly", [LIGHT[0], LIGHT[1], LIGHT[2], k]);
      W.params.flyCol = [1, 0.84, 0.6];
      W.set("orb", [LIGHT[0], LIGHT[1], LIGHT[2], 0.14]);
      W.set("orbCol", [1, 0.8, 0.55, k * (0.45 + (1 - day()) * 0.8)]);
    }

    /* ---------- the rack focus: near sharp ↔ far sharp, at the speed of a real eye (~0.6–1 s) */
    let lastBg = -1, lastBl = -1;
    function paintFocus(dt) {
      F += (Ft - F) * (1 - Math.exp(-dt * 4.2));
      const m = Math.min(innerWidth, innerHeight);
      const bgMax = clamp(m * 0.017, 5, 12), blMax = clamp(m * 0.032, 9, 22);
      const nearK = phase === "switch" || phase === "exit" || phase === "setup" ? 1 : 0;
      bgB = (1 - F) * bgMax * nearK;
      bladeB = F * blMax;
      const b = Math.round(bgB * 2) / 2;
      if (b !== lastBg) { lastBg = b; blur.style.backdropFilter = blur.style.webkitBackdropFilter = b <= 0.4 ? "none" : `blur(${b}px)`; }
      const bl = Math.round(bladeB * 2) / 2;
      if (bl !== lastBl) { lastBl = bl; grassCv.style.filter = bl <= 0.4 ? "none" : `blur(${bl}px)`; }
      // the eye's lens breathing: near brings the scene a touch closer
      W.set("focal", lerp(1.52, 1.45, F));
    }

    /* ---------- flow */
    let openEls = [];
    function openRite() {
      placeCenter();
      W.set("chop", Math.min(chop0, 0.45));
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
      const tN = 0.3 + lines.length * every;
      later(tN, () => put(T.safety, { cls: "safe", ripple: false }));
      later(Math.min(tN + 0.6, inProgram ? 2.4 : 99), () => {
        stone(T.begin, () => {
          clearStones();
          cfg.seen = true;
          ls.set("dsm_bd_cfg", cfg);
          openEls.forEach((el, i) => setTimeout(() => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove()), i * 110));
          openEls = [];
          later(0.8, startSetup);
        }, { mineral: "jade" });
      });
      if (soundOn() && AC.playBreath) later(0.6, () => AC.playBreath({ inhale: false, dur: 4.5, level: 0.3, warmth: 0.6 }));
    }

    function startSetup() {
      if (phase !== "open") return;
      phase = "setup"; pe = 0; line = -1;
      clearStones();
      openEls.forEach((el) => el.remove());
      openEls = [];
      AMB.duck(0.38);
      placeCenter();
      surface(ui.word, T.setup);
      grass.setDrop(0.15);
      Ft = 0.5;
      showLight(0.7);
      SN.haptic("soft");
      later(6, () => { if (phase === "setup") surface(ui.hint, T.found); });
    }

    function startSwitch() {
      if (phase !== "setup") return;
      phase = "switch"; pe = 0;
      surface(ui.word, "");
      callNear(true);
    }
    // near: the blade sharpens, a new drop is growing at its tip
    function callNear(first) {
      side = "near"; se = 0; tapped = -1;
      Ft = 0;
      showLight(0.35);
      surface(ui.word, T.near);
      surface(ui.sub, phone ? T.nearSub : T.nearSubD);
      if (!first) {
        // the eyes are away from the screen: call them back by touch and a small bright tone
        SN.haptic("light");
        later(0.16, () => SN.haptic("light"));
        if (soundOn()) AC.playCue(700, 0.45, 0.016);
      }
      if (!hinted) { hinted = true; later(1.4, () => surface(ui.hint, T.tapHint)); }
    }
    // far: the drop falls into the water, the blade blurs, the world behind it sharpens
    function callFar() {
      side = "far"; se = 0; tapped = -1;
      switches++;
      if (grass.drop()) SN.haptic("soft");
      else { SN.haptic("soft"); plink(0.9); }
      Ft = 1;
      showLight(1);
      surface(ui.word, T.far);
      surface(ui.sub, phone ? T.farSub : T.farSubD);
    }
    function sharp() {
      if (phase !== "switch" && !(phase === "exit" && ex < 6)) return;
      if (tapped >= 0 || se < 0.25) return;
      tapped = se;
      lat[side].push(Math.round(se * 100) / 100);
      misses = 0;
      if (side === "near") { grass.sparkle(); if (soundOn() && AC.playStone) AC.playStone({ size: 0.2, ring: 0.6, soft: 0.7, gain: 0.014 }); }
      else {
        const wp = W.screenToWater(innerWidth / 2, W.horizonY() + 14);
        if (wp) W.ripple(wp[0], wp[1], 0.3);
        if (soundOn() && AC.playStone) AC.playStone({ size: 0.6, ring: 0.3, soft: 1, gain: 0.012 });
      }
      SN.haptic("soft");
      surface(ui.hint, T.stay);
    }

    function switchStep(dt) {
      se += dt;
      if (side === "near") grass.grow(dt, 1.6);
      const done = tapped >= 0 ? se - tapped >= HOLD : se >= WAIT[side];
      if (!done) return;
      if (tapped < 0) {
        misses++;
        if (misses >= 2 && !slowShown) { slowShown = true; surface(ui.hint, T.slow); }
      } else if (ui.hint.dataset.t === T.stay) surface(ui.hint, "");
      if (side === "near") {
        if (pe >= plan.sw) startExit();
        else callFar();
      } else callNear(false);
    }

    let ex = 0;
    function startExit() {
      if (phase === "exit") return;
      phase = "exit"; ex = 0;
      // the last far: a little longer
      callFar();
      surface(ui.word, T.lastFar);
      surface(ui.sub, T.lastFarSub);
      surface(ui.hint, "");
    }
    function exitStep(dt) {
      ex += dt;
      const E = plan.exit;
      const at = (s) => ex >= s && ex - dt < s;
      const tBlink = Math.min(7, E * 0.4), tBreath = tBlink + 2.4, tRes = Math.max(tBreath + 7, E);
      if (at(tBlink)) {
        blowAll([ui.word, ui.sub, ui.hint]).then(() => { if (!alive) return; surface(ui.word, T.out); surface(ui.sub, T.blink); });
        if (lid.animate) {
          const kf = [{ opacity: 0 }, { opacity: 0.92, offset: 0.4 }, { opacity: 0.92, offset: 0.55 }, { opacity: 0 }];
          later(0.9, () => lid.animate(kf, { duration: 520, easing: "ease-in-out" }));
          later(1.75, () => lid.animate(kf, { duration: 560, easing: "ease-in-out" }));
        }
        later(0.9, () => SN.haptic("soft"));
        later(1.75, () => SN.haptic("soft"));
        showLight(0.4);
      }
      if (at(tBreath)) {
        surface(ui.sub, T.breath);
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 3.5, level: 0.32 }); later(3.7, () => AC.playBreath({ inhale: false, dur: 5.5, level: 0.3 })); }
        SN.breathPulse && SN.breathPulse("in", 3.5);
      }
      // the world comes back whole: neither near nor far is pulled out of focus
      if (ex > tBlink) Ft = 0.5;
      if (at(tRes)) finale();
    }

    function finale() {
      phase = "result";
      const prev = history.length ? history[history.length - 1] : null;
      const all = lat.near.concat(lat.far);
      const nearM = median(lat.near), farM = median(lat.far);
      // first third vs last third of all the switches, only when there is enough to compare
      let first = 0, lastT = 0;
      const seq = [];
      for (let i = 0; i < Math.max(lat.near.length, lat.far.length); i++) { if (lat.near[i] != null) seq.push(lat.near[i]); if (lat.far[i] != null) seq.push(lat.far[i]); }
      if (seq.length >= 6) { const k = Math.max(2, Math.floor(seq.length / 3)); first = median(seq.slice(0, k)); lastT = median(seq.slice(-k)); }
      const rec = { at: Date.now(), n: switches, near: Math.round(nearM * 100) / 100, far: Math.round(farM * 100) / 100, taps: all.length, sec: Math.round(e) };
      history.push(rec);
      ls.set("dsm_bd_v1", history.slice(-30));
      if (ctx.track) ctx.track("blizhnij_dalnij_done", { n: switches, near: rec.near, far: rec.far, taps: rec.taps });
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive) return;
        surface(ui.word, String(switches));
        surface(ui.sub, T.resSub(switches));
        const notes = [];
        if (lat.near.length >= 2 && lat.far.length >= 2) notes.push(T.resTimes(fmt(nearM), fmt(farM)));
        if (first && lastT) notes.push(T.resEasier(fmt(first), fmt(lastT)));
        if (!notes.length) notes.push(T.resNone);
        if (prev && prev.taps >= 4) notes.push(T.last(fmt((prev.near + prev.far) / 2)));
        notes.forEach((n, i) => later(0.8 + i * 3.4, () => surface(ui.hint, n)));
        later(1.2, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
      });
    }

    /* ---------- touch anywhere, blind: «found it» / «sharp» */
    const skipEl = (ev) => ev.target && ev.target.closest && ev.target.closest(".bd-top, .bd-foot, .stone, button, a, input");
    function touch() {
      if (phase === "setup") { if (pe > 1.2) { SN.haptic("soft"); surface(ui.hint, ""); startSwitch(); } return; }
      sharp();
    }
    const pdown = (ev) => { if (!alive || skipEl(ev)) return; touch(); };
    const key = (ev) => { if ((ev.code === "Space" || ev.key === " " || ev.key === "Enter") && (phase === "setup" || phase === "switch" || phase === "exit")) { ev.preventDefault(); touch(); } };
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
      if (phase === "open") vis = 0;
      else if (phase === "result") vis = Math.max(0, vis - dt / 2.5);
      else vis = Math.min(1, vis + dt / 2.2);
      if (phase === "setup") {
        grass.grow(dt, 8);
        const L = setupLines;
        const li = Math.min(L.length - 1, Math.floor((pe / plan.setup) * L.length));
        if (li !== line) { line = li; surface(ui.sub, L[li]); }
        if (pe > plan.setup + 4) startSwitch();
      } else if (phase === "switch") switchStep(dt);
      else if (phase === "exit") { se += dt; if (ex < 6 && tapped >= 0 && ui.hint.dataset.t === T.stay && se - tapped > HOLD) surface(ui.hint, ""); exitStep(dt); }
      paintFocus(dt);
      const wind = W.params.wind != null ? clamp01(W.params.wind) : 0.3;
      const r = grass.step(dt, vis, bladeB, wind);
      if (r && r.landed) {
        const wp = W.screenToWater(r.landed[0], Math.max(r.landed[1], W.horizonY() + 20));
        if (wp) W.ripple(wp[0], wp[1], 0.55);
        plink(1);
      }
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".bd-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", chop0);
      W.set("mist", mist0);
      W.set("focal", 1.45);
      W.set("fly", [0, 1.1, 6, 0]);
      W.set("orb", [0, 1.15, 8.5, 0.35]);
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

    // a debug hook for checks (no UI): jump the story, touch «sharp»
    window.__bd = {
      phase: () => phase, side: () => side, F: () => F, e: () => e, lat: () => lat, switches: () => switches,
      skip: (p) => ({ setup: () => { if (phase === "open") startSetup(); }, switch: () => { if (phase === "open") startSetup(); startSwitch(); }, exit: startExit })[p](),
      tap: touch, setF: (v) => { Ft = F = v; },
    };
    offs.push(() => { delete window.__bd; });

    openRite();
    return { destroy: cleanup };
  });
})();
