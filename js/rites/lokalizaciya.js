/* Rite: «Локализация звука» (catalog: lokalizaciya-zvuka) — «Огни на горизонте».
 * The auditory twin of a soft gaze fixation: the ear learns to hold one chosen quiet sound instead of jumping to
 * whatever is loudest. The app stays almost silent (the nature soundscape is ducked to near zero) — the sounds are
 * the real room and street. The phone becomes the pointer of the ear:
 *   scan   — eyes closed; a sound is heard → point the phone towards it and touch the water: a small light comes up on
 *            the horizon in that compass direction. The world turns with the phone, so the light stays where the
 *            sound is. Without a compass (laptop) the side of the screen you touch is the direction.
 *   src ×3 — the quietest sound first, then a second and a third: the first touch picks it (an existing light nearby or
 *            a new one); the rest of the world sinks into mist, only that light stays clear, a glitter path on the water
 *            leads to it. Every later touch = «I noticed I drifted and came back»: a ring goes out from the light and the
 *            sound comes a little closer. Drifting is the work, not a failure.
 *   field  — the point is let go: the mist lifts, every light glows the same, the whole field at once; breath; open the eyes.
 *   end    — «here»: how many sounds and how many returns; the lights stay on the horizon — turn around, they are where
 *            they sounded. One stone, the end runs once.
 * Eyes closed: phase changes are a soft bowl + a haptic tick; the touch works anywhere, blind. Space on a laptop.
 * Journal on the device: dsm_lz_v1 (sources, returns per source, seconds, compass bearings when there is a compass). */
(function () {
  "use strict";
  const ID = "lokalizaciya-zvuka";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const DEG = Math.PI / 180;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const plRu = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };

  /* ---------- words: ru and en in full; the others hand-written; unknown → en */
  const TX = {
    ru: {
      open: ["Слух сам знает, откуда звук.", "Закрой глаза и послушай, что звучит вокруг.", null, "Если с закрытыми глазами тревожно — оставь их открытыми."],
      how: (yaw) => (yaw ? "Услышал — направь телефон туда и коснись воды. Там загорится огонёк." : "Услышал — коснись воды с той стороны, откуда звук. Там загорится огонёк."),
      begin: "Начать", done: "Готово",
      scan: { w: "Что звучит вокруг", sub: "три-четыре звука, без оценки", hint: (yaw) => (yaw ? "направь телефон на звук и коснись" : "коснись там, откуда звук") },
      src: [
        { w: "Самый тихий", sub: "едва слышный звук — выбери его" },
        { w: "Другой звук", sub: "отпусти прежний, выбери новый" },
        { w: "Третий звук", sub: "отпусти и выбери ещё один" },
      ],
      pick: (yaw) => (yaw ? "направь телефон на него и коснись" : "коснись с его стороны"),
      hold: "громкость, ритм, паузы",
      back: "ушёл — заметь, коснись, вернись",
      field: { w: "Всё поле", sub: "отпусти точку — слушай всё сразу", hint: "вдох… длинный выдох… открой глаза" },
      here: "здесь",
      sum: (n, r) => `${n} ${plRu(n, "звук", "звука", "звуков")} · ${r} ${plRu(r, "возвращение", "возвращения", "возвращений")}`,
      none: "ты слушал — этого достаточно",
      stay: "повернись — огни остались там, где звучало",
      ghosts: "бледные огни — где звучало в прошлый раз",
    },
    en: {
      open: ["The ear knows where a sound comes from.", "Close your eyes and listen to what sounds around you.", null, "If closed eyes feel uneasy, keep them open."],
      how: (yaw) => (yaw ? "Heard one? Point the phone at it and touch the water. A light will come up there." : "Heard one? Touch the water on the side it comes from. A light will come up there."),
      begin: "Begin", done: "Done",
      scan: { w: "What sounds around", sub: "three or four sounds, no judging", hint: (yaw) => (yaw ? "point the phone at a sound and touch" : "touch where the sound comes from") },
      src: [
        { w: "The quietest", sub: "a barely audible sound — choose it" },
        { w: "Another sound", sub: "let the last one go, choose a new one" },
        { w: "A third sound", sub: "let go and choose one more" },
      ],
      pick: (yaw) => (yaw ? "point the phone at it and touch" : "touch on its side"),
      hold: "loudness, rhythm, pauses",
      back: "drifted? notice, touch, come back",
      field: { w: "The whole field", sub: "let go of the point — hear everything at once", hint: "breathe in… long breath out… open your eyes" },
      here: "here",
      sum: (n, r) => `${n} ${n === 1 ? "sound" : "sounds"} · ${r} ${r === 1 ? "return" : "returns"}`,
      none: "you listened — that is enough",
      stay: "turn around — the lights stayed where it sounded",
      ghosts: "pale lights — where it sounded last time",
    },
    uk: {
      open: ["Слух сам знає, звідки звук.", "Заплющ очі й послухай, що звучить довкола.", null, "Якщо із заплющеними очима тривожно — залиш їх відкритими."],
      how: (yaw) => (yaw ? "Почув — спрямуй телефон туди й торкнися води. Там засвітиться вогник." : "Почув — торкнися води з того боку, звідки звук. Там засвітиться вогник."),
      begin: "Почати", done: "Готово",
      scan: { w: "Що звучить довкола", sub: "три-чотири звуки, без оцінки", hint: (yaw) => (yaw ? "спрямуй телефон на звук і торкнися" : "торкнися там, звідки звук") },
      src: [
        { w: "Найтихіший", sub: "ледь чутний звук — обери його" },
        { w: "Інший звук", sub: "відпусти попередній, обери новий" },
        { w: "Третій звук", sub: "відпусти й обери ще один" },
      ],
      pick: (yaw) => (yaw ? "спрямуй на нього телефон і торкнися" : "торкнися з його боку"),
      hold: "гучність, ритм, паузи",
      back: "пішов — помітив, торкнувся, повернувся",
      field: { w: "Усе поле", sub: "відпусти точку — слухай усе одразу", hint: "вдих… довгий видих… розплющ очі" },
      here: "тут",
      sum: (n, r) => `${n} ${plRu(n, "звук", "звуки", "звуків")} · ${r} ${plRu(r, "повернення", "повернення", "повернень")}`,
      none: "ти слухав — цього досить",
      stay: "обернись — вогні лишилися там, де звучало",
      ghosts: "бліді вогні — де звучало минулого разу",
    },
    es: {
      open: ["El oído sabe de dónde viene un sonido.", "Cierra los ojos y escucha lo que suena a tu alrededor.", null, "Si con los ojos cerrados te inquietas, déjalos abiertos."],
      how: (yaw) => (yaw ? "¿Lo oyes? Apunta el teléfono hacia él y toca el agua. Allí se encenderá una luz." : "¿Lo oyes? Toca el agua del lado de donde viene. Allí se encenderá una luz."),
      begin: "Empezar", done: "Listo",
      scan: { w: "Qué suena alrededor", sub: "tres o cuatro sonidos, sin juzgar", hint: (yaw) => (yaw ? "apunta el teléfono a un sonido y toca" : "toca de donde viene el sonido") },
      src: [
        { w: "El más suave", sub: "un sonido apenas audible — elígelo" },
        { w: "Otro sonido", sub: "suelta el anterior, elige uno nuevo" },
        { w: "Un tercer sonido", sub: "suelta y elige uno más" },
      ],
      pick: (yaw) => (yaw ? "apunta el teléfono hacia él y toca" : "toca de su lado"),
      hold: "volumen, ritmo, pausas",
      back: "¿te fuiste? nótalo, toca, vuelve",
      field: { w: "Todo el campo", sub: "suelta el punto — escucha todo a la vez", hint: "inhala… exhala largo… abre los ojos" },
      here: "aquí",
      sum: (n, r) => `${n} ${n === 1 ? "sonido" : "sonidos"} · ${r} ${r === 1 ? "regreso" : "regresos"}`,
      none: "escuchaste — es suficiente",
      stay: "gírate — las luces quedaron donde sonaba",
      ghosts: "luces pálidas — donde sonó la última vez",
    },
    fr: {
      open: ["L'oreille sait d'où vient un son.", "Ferme les yeux et écoute ce qui sonne autour de toi.", null, "Si les yeux fermés t'inquiètent, garde-les ouverts."],
      how: (yaw) => (yaw ? "Un son ? Pointe le téléphone vers lui et touche l'eau. Une lumière s'allumera là-bas." : "Un son ? Touche l'eau du côté d'où il vient. Une lumière s'allumera là-bas."),
      begin: "Commencer", done: "Terminé",
      scan: { w: "Ce qui sonne autour", sub: "trois ou quatre sons, sans juger", hint: (yaw) => (yaw ? "pointe le téléphone vers un son et touche" : "touche d'où vient le son") },
      src: [
        { w: "Le plus discret", sub: "un son à peine audible — choisis-le" },
        { w: "Un autre son", sub: "lâche le précédent, choisis-en un nouveau" },
        { w: "Un troisième son", sub: "lâche et choisis-en encore un" },
      ],
      pick: (yaw) => (yaw ? "pointe le téléphone vers lui et touche" : "touche de son côté"),
      hold: "volume, rythme, pauses",
      back: "parti ? remarque, touche, reviens",
      field: { w: "Tout le champ", sub: "lâche le point — écoute tout à la fois", hint: "inspire… longue expiration… ouvre les yeux" },
      here: "ici",
      sum: (n, r) => `${n} ${n === 1 ? "son" : "sons"} · ${r} ${r === 1 ? "retour" : "retours"}`,
      none: "tu as écouté — cela suffit",
      stay: "retourne-toi — les lumières sont restées où ça sonnait",
      ghosts: "lumières pâles — où ça sonnait la dernière fois",
    },
    de: {
      open: ["Das Ohr weiß, woher ein Klang kommt.", "Schließ die Augen und hör, was um dich klingt.", null, "Wenn geschlossene Augen unruhig machen, lass sie offen."],
      how: (yaw) => (yaw ? "Gehört? Richte das Telefon dorthin und berühre das Wasser. Dort geht ein Licht an." : "Gehört? Berühre das Wasser auf der Seite, von der er kommt. Dort geht ein Licht an."),
      begin: "Beginnen", done: "Fertig",
      scan: { w: "Was um dich klingt", sub: "drei, vier Klänge, ohne zu werten", hint: (yaw) => (yaw ? "richte das Telefon auf einen Klang und berühre" : "berühre dort, woher der Klang kommt") },
      src: [
        { w: "Der leiseste", sub: "ein kaum hörbarer Klang — wähle ihn" },
        { w: "Ein anderer Klang", sub: "lass den vorigen los, wähle einen neuen" },
        { w: "Ein dritter Klang", sub: "loslassen und noch einen wählen" },
      ],
      pick: (yaw) => (yaw ? "richte das Telefon darauf und berühre" : "berühre auf seiner Seite"),
      hold: "Lautstärke, Rhythmus, Pausen",
      back: "abgedriftet? bemerken, berühren, zurück",
      field: { w: "Das ganze Feld", sub: "lass den Punkt los — hör alles zugleich", hint: "einatmen… lang ausatmen… Augen öffnen" },
      here: "hier",
      sum: (n, r) => `${n} ${n === 1 ? "Klang" : "Klänge"} · ${r}× zurückgekehrt`,
      none: "du hast gelauscht — das genügt",
      stay: "dreh dich um — die Lichter blieben, wo es klang",
      ghosts: "blasse Lichter — wo es letztes Mal klang",
    },
    th: {
      open: ["หูรู้เองว่าเสียงมาจากไหน", "หลับตา แล้วฟังเสียงรอบตัว", null, "ถ้าหลับตาแล้วไม่สบายใจ ลืมตาไว้ก็ได้"],
      how: (yaw) => (yaw ? "ได้ยินแล้ว หันโทรศัพท์ไปทางนั้นแล้วแตะน้ำ แสงเล็กๆ จะขึ้นตรงนั้น" : "ได้ยินแล้ว แตะน้ำด้านที่เสียงมา แสงเล็กๆ จะขึ้นตรงนั้น"),
      begin: "เริ่ม", done: "เสร็จ",
      scan: { w: "เสียงรอบตัว", sub: "สามสี่เสียง ไม่ต้องตัดสิน", hint: (yaw) => (yaw ? "หันโทรศัพท์ไปทางเสียงแล้วแตะ" : "แตะด้านที่เสียงมา") },
      src: [
        { w: "เสียงที่เบาที่สุด", sub: "เสียงที่แทบไม่ได้ยิน เลือกมัน" },
        { w: "อีกเสียงหนึ่ง", sub: "ปล่อยเสียงเดิม เลือกเสียงใหม่" },
        { w: "เสียงที่สาม", sub: "ปล่อย แล้วเลือกอีกหนึ่ง" },
      ],
      pick: (yaw) => (yaw ? "หันโทรศัพท์ไปหามันแล้วแตะ" : "แตะด้านของมัน"),
      hold: "ความดัง จังหวะ ช่วงเงียบ",
      back: "ใจลอยไป สังเกต แตะ แล้วกลับมา",
      field: { w: "ทั้งสนามเสียง", sub: "ปล่อยจุด ฟังทุกอย่างพร้อมกัน", hint: "หายใจเข้า… หายใจออกยาว… ลืมตา" },
      here: "ที่นี่",
      sum: (n, r) => `${n} เสียง · กลับมา ${r} ครั้ง`,
      none: "คุณได้ฟังแล้ว เท่านี้ก็พอ",
      stay: "หันไปรอบๆ แสงยังอยู่ตรงที่เสียงดัง",
      ghosts: "แสงจางๆ คือที่ที่มีเสียงครั้งก่อน",
    },
    vi: {
      open: ["Tai tự biết âm thanh đến từ đâu.", "Nhắm mắt và lắng nghe những gì vang quanh bạn.", null, "Nếu nhắm mắt thấy bất an, cứ để mắt mở."],
      how: (yaw) => (yaw ? "Nghe thấy rồi? Hướng điện thoại về phía đó và chạm vào nước. Một đốm sáng sẽ hiện ở đó." : "Nghe thấy rồi? Chạm vào nước ở phía âm thanh vọng tới. Một đốm sáng sẽ hiện ở đó."),
      begin: "Bắt đầu", done: "Xong",
      scan: { w: "Những gì đang vang", sub: "ba bốn âm thanh, không đánh giá", hint: (yaw) => (yaw ? "hướng điện thoại về âm thanh và chạm" : "chạm về phía âm thanh") },
      src: [
        { w: "Âm thanh khẽ nhất", sub: "một âm thanh gần như không nghe thấy — chọn nó" },
        { w: "Âm thanh khác", sub: "buông âm cũ, chọn một âm mới" },
        { w: "Âm thanh thứ ba", sub: "buông ra và chọn thêm một" },
      ],
      pick: (yaw) => (yaw ? "hướng điện thoại về nó và chạm" : "chạm về phía nó"),
      hold: "độ lớn, nhịp, khoảng lặng",
      back: "trôi đi? nhận ra, chạm, quay lại",
      field: { w: "Cả trường âm", sub: "buông điểm — nghe tất cả cùng lúc", hint: "hít vào… thở ra dài… mở mắt" },
      here: "ở đây",
      sum: (n, r) => `${n} âm thanh · ${r} lần quay lại`,
      none: "bạn đã lắng nghe — vậy là đủ",
      stay: "quay người lại — đốm sáng vẫn ở nơi đã vang",
      ghosts: "đốm sáng mờ — nơi đã vang lần trước",
    },
  };

  const CSS = `
  .rite-lz .lz-world { position: absolute; inset: 0; pointer-events: none; z-index: 1; overflow: hidden; }
  .lz-obj { position: absolute; left: 0; top: 0; width: 0; height: 0; will-change: transform, opacity; transition: opacity 1.6s ease; }
  .lz-light .bob { position: absolute; left: 0; top: 0; animation: lzbob 5.2s ease-in-out infinite; }
  .lz-light .core { position: absolute; left: -4px; top: -4px; width: 8px; height: 8px; border-radius: 50%;
    background: radial-gradient(circle, #fffdf6 0 26%, #ffe2b0 48%, rgba(255,190,110,0) 74%);
    box-shadow: 0 0 10px 4px rgba(255,204,140,.42), 0 0 34px 14px rgba(255,176,96,.13); animation: lzflick 3.4s ease-in-out infinite; transition: transform 1.4s ease, opacity 1.4s ease; }
  .lz-light .halo { position: absolute; left: -46px; top: -30px; width: 92px; height: 60px; border-radius: 50%;
    background: radial-gradient(closest-side, rgba(255,208,150,.15), transparent); mix-blend-mode: screen; transition: opacity 1.6s ease, transform 1.6s ease; }
  .lz-light .refl { position: absolute; left: -2px; top: 10px; width: 4px; height: 26px; border-radius: 2px; transform-origin: 50% 0;
    background: linear-gradient(to bottom, rgba(255,214,160,.5), rgba(255,190,120,.12) 60%, transparent);
    filter: blur(1.2px); mix-blend-mode: screen; animation: lzstreak 2.3s ease-in-out infinite; }
  .lz-light.chosen .core { transform: scale(1.45); }
  .lz-light.chosen .halo { transform: scale(1.6); }
  .lz-light .bob > div { transition: opacity 1.6s ease; }
  .lz-light .fade { position: absolute; left: 0; top: 0; transition: opacity 2s ease, filter 2s ease; }
  .lz-light.quiet .fade { opacity: .32; filter: blur(.6px); }
  .lz-light.ghost .core { background: radial-gradient(circle, rgba(220,232,244,.75) 0 30%, rgba(180,200,220,0) 72%); box-shadow: 0 0 10px 3px rgba(190,210,230,.16); animation: none; }
  .lz-light.ghost .halo, .lz-light.ghost .refl { display: none; }
  .lz-ring { position: absolute; border-radius: 50%; border: 1.2px solid rgba(255,236,206,.6); box-shadow: 0 0 8px rgba(255,220,170,.18); pointer-events: none; }
  .lz-edge { position: fixed; top: 0; width: 70px; height: 150px; pointer-events: none; z-index: 2; opacity: 0; transition: opacity 1.2s ease;
    background: radial-gradient(closest-side, rgba(255,208,150,.32), rgba(255,190,120,.08) 55%, transparent); }
  .lz-edge.l { left: -35px; } .lz-edge.r { right: -35px; }
  @keyframes lzbob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
  @keyframes lzflick { 0%,100% { opacity: 1; } 41% { opacity: .84; } 67% { opacity: .96; } }
  @keyframes lzstreak { 0%,100% { transform: scaleX(1) skewX(0); } 50% { transform: scaleX(1.6) skewX(3deg); } }
  .rite-lz .lz-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 2; padding: 0 22px; transition: opacity 3s ease; }
  .rite-lz .lz-word { font-family: var(--serif); font-size: clamp(26px, 8vw, 38px); line-height: 1.1; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.15em; }
  .rite-lz .lz-sub { margin-top: 8px; font-size: 15px; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .rite-lz .lz-hint { margin-top: 6px; font-size: 13.5px; color: var(--ink-faint, rgba(244,248,251,.62)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .lz-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .lz-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .rite-lz .lz-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-lz .lz-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .rite-lz .lz-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; pointer-events: none; }
  .rite-lz .lz-foot > * { pointer-events: auto; }
  @media (prefers-reduced-motion: reduce) { .lz-light .bob, .lz-light .core, .lz-light .refl { animation: none; } }`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_lz_v1", []);
    const seen = ls.get("dsm_lz_seen", false);
    const inProgram = Boolean(ctx.stepSec);
    const budget = ctx.stepSec || 180;
    // the catalog's proportions (15 / 50 / 50 / 50 / 15) fitted into what is left after the exit
    const avail = Math.max(70, budget - 14);
    const PH = [{ k: "scan", w: 20 }, { k: "src", n: 0, w: 50 }, { k: "src", n: 1, w: 50 }, { k: "src", n: 2, w: 50 }, { k: "field", w: 15 }];
    const wsum = PH.reduce((a, p) => a + p.w, 0);
    PH.forEach((p) => { p.sec = Math.max(p.k === "scan" ? 18 : 10, (p.w / wsum) * avail); });

    let alive = true, ended = false, phase = "open", pi = -1, phE = 0, e = 0, lastTap = 0, dimmed = false;
    const offs = [];
    const lights = [];
    const ghosts = [];
    let chosen = null;
    const P = W.params;
    const orig = { chop: P.chopT != null ? P.chopT : P.chop, mist: P.mistT != null ? P.mistT : P.mist, wind: P.windT != null ? P.windT : P.wind };
    // the lake goes still so that listening has room: little wind, flat water; focus = the world sinks into mist
    // glow: the chosen sound's light is also a real light in the scene — a glow and its glitter path on the water
    const world = { chop: orig.chop, mist: orig.mist, wind: orig.wind, dim: 0, glow: 0 };
    const target = { chop: Math.min(orig.chop, 0.28), mist: Math.min(orig.mist, 0.18), wind: Math.min(orig.wind, 0.08), dim: 0.06, glow: 0 };
    let glowAt = null;

    if (!document.getElementById("lz-css")) {
      const st = document.createElement("style");
      st.id = "lz-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-lz");
    scr.insertAdjacentHTML("beforeend", `
      <div class="lz-world"></div>
      <div class="lz-top layer">
        <div class="lz-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="lz-center"><div class="lz-word"></div><div class="lz-sub"></div><div class="lz-hint"></div></div>
      <div class="lz-edge l"></div><div class="lz-edge r"></div>
      <div class="lz-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { world: $(".lz-world"), word: $(".lz-word"), sub: $(".lz-sub"), hint: $(".lz-hint"), center: $(".lz-center"), foot: $(".lz-foot"), edgeL: $(".lz-edge.l"), edgeR: $(".lz-edge.r") };
    $(".rite-x").addEventListener("click", () => end(false));

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const haptic = (k) => { if (window.DSMTouch) window.DSMTouch.buzz(k); else SN.haptic(k); };
    // the phone is a pointer only when the world really turns with it (compass or gyro), and on a touch screen
    const coarse = () => { try { return matchMedia("(pointer: coarse)").matches; } catch (_) { return false; } };
    const pointing = () => Boolean(SN.hasYaw && coarse());
    const placeCenter = () => { ui.center.style.top = `${Math.max(62, W.horizonY() - (innerHeight < 700 ? 176 : 196))}px`; };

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
      // the swap is timed by a timer, not by the animation's end: the last word asked for always lands
      const out = el.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, transform: "translateY(-12px)", filter: "blur(6px)" }], { duration: 420, easing: "ease-in", fill: "forwards" });
      clearTimeout(el._sw);
      el._sw = setTimeout(() => { try { out.cancel(); } catch (_) {} if (alive && el.dataset.t === text) show(); }, 440);
    }
    function rise(text, o = {}) {
      const el = document.createElement("div");
      el.className = `lz-line ${o.cls || ""}`;
      el.textContent = text;
      const hy = W.horizonY();
      el.style.top = `${o.y != null ? o.y : clamp(hy + 26, innerHeight * 0.3, innerHeight * 0.55)}px`;
      document.body.appendChild(el);
      const wp = W.screenToWater(innerWidth / 2, Math.max(hy + 40, innerHeight * 0.5));
      if (wp && o.ripple !== false) W.ripple(wp[0], wp[1], 0.4);
      if (el.animate) el.animate([{ opacity: 0, transform: "translateY(22px)", filter: "blur(6px)" }, { opacity: 1, transform: "translateY(0)", filter: "blur(0)" }], { duration: 1100, easing: "cubic-bezier(.2,.7,.2,1)" });
      const kill = setTimeout(() => blow(el), (o.life || 5) * 1000);
      offs.push(() => { clearTimeout(kill); el.remove(); });
      return el;
    }
    const blow = (el) => { if (window.DSMWind) window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()); else el.remove(); };
    function stone(label, fn, o = {}) {
      const el = ctx.stoneEl({ seed: o.seed || 610 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStone = () => { ui.foot.innerHTML = ""; };
    function clearWords(then) {
      const els = [ui.word, ui.sub, ui.hint].filter((el) => el.textContent);
      const go = () => { [ui.word, ui.sub, ui.hint].forEach((el) => { el.textContent = ""; el.dataset.t = ""; }); if (alive) then(); };
      if (window.DSMWind && els.length) Promise.all(els.map((el) => window.DSMWind.blowAway(el, { dir: 1 }))).then(() => later(0.2, go));
      else later(0.5, go);
    }
    const wake = () => { ui.center.style.opacity = "1"; dimmed = false; };

    /* ---------- lights on the horizon, anchored in the world (compass frame), so they stay where the sound was */
    const horizonDist = () => {
      const p = W.screenToWater(innerWidth / 2, W.horizonY() + (innerHeight < 700 ? 16 : 20));
      return p ? clamp(p[1], 8, 90) : 30;
    };
    // the direction a touch means: where the phone points, or the side of the screen that was touched
    function bearingOf(x) {
      if (pointing()) return 0;
      const p = W.screenToWater(clamp(x, 0, innerWidth), W.horizonY() + 24);
      return p ? Math.atan2(p[0], p[1]) : 0;
    }
    const worldAngle = (a) => { const q = W.camToWorld(Math.sin(a), Math.cos(a)); return Math.atan2(q[0], q[1]); };
    const angDist = (a, b) => Math.abs(((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    function makeLight(ang, o = {}) {
      const el = document.createElement("div");
      el.className = `lz-obj lz-light ${o.cls || ""}`;
      el.innerHTML = '<div class="bob"><div class="fade"><div class="halo"></div><div class="refl"></div><div class="core"></div></div></div>';
      el.querySelector(".bob").style.animationDelay = `${-(Math.random() * 5).toFixed(2)}s`;
      ui.world.appendChild(el);
      const R = horizonDist() * (o.far || 1);
      const L = { el, ang, R, R0: R, lift: 0.12 + Math.random() * 0.05, returns: 0, born: e, bob: el.querySelector(".bob") };
      placeLight(L);
      if (!o.cls && el.animate) el.querySelector(".core").animate([{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)" }], { duration: 1600, easing: "cubic-bezier(.2,.7,.2,1)" });
      return L;
    }
    function placeLight(L) {
      const x = Math.sin(L.ang) * L.R, z = Math.cos(L.ang) * L.R;
      const s = W.worldToScreen(x, L.lift, z);
      L.cam = W.worldToCam(x, z);
      L.vis = Boolean(s && s[0] > -30 && s[0] < innerWidth + 30);
      if (!L.vis) { L.el.style.opacity = "0"; return; }
      const k = clamp(Math.pow(L.R0 / L.R, 0.8), 0.7, 1.8);
      L.el.style.opacity = "";
      L.el.style.transform = `translate3d(${s[0].toFixed(1)}px, ${s[1].toFixed(1)}px, 0) scale(${k.toFixed(3)})`;
      L.sx = s[0]; L.sy = s[1];
    }
    // "the same sound": within the pointing error of a hand (12°), or a small part of the visible horizon without a compass
    const sameSound = () => (pointing() ? 12 * DEG : Math.max(1.2 * DEG, Math.atan(innerWidth / 2 / innerHeight / 1.45) * 0.16));
    const lightAt = (a) => lights.find((L) => angDist(L.ang, a) < sameSound());
    function ring(L, big) {
      const r = document.createElement("div");
      r.className = "lz-ring";
      r.style.cssText = "left:-20px;top:-5px;width:40px;height:12px";
      L.bob.appendChild(r);
      if (r.animate) r.animate([{ transform: "scale(.3)", opacity: 0.9 }, { transform: `scale(${big ? 6 : 4})`, opacity: 0 }], { duration: big ? 3600 : 2600, easing: "cubic-bezier(.15,.6,.3,1)" }).onfinish = () => r.remove();
      else later(3, () => r.remove());
      const q = W.worldToCam(Math.sin(L.ang) * L.R, Math.cos(L.ang) * L.R);
      W.ripple(q[0], q[1], big ? 0.9 : 0.5);
    }
    function choose(L) {
      if (chosen && chosen !== L) chosen.el.classList.remove("chosen");
      chosen = L;
      lights.forEach((o) => { o.el.classList.toggle("chosen", o === L); o.el.classList.toggle("quiet", o !== L); });
      PH[pi].pick = L;
      ring(L, true);
      haptic("medium");
      if (soundOn()) AC.playCue(660, 0.5, 0.006);
      target.mist = Math.max(orig.mist, 0.55);
      target.dim = 0.2;
      target.glow = 1;
      surface(ui.sub, T.hold);
      later(2.4, () => surface(ui.hint, T.back));
    }
    function releaseChoice() {
      if (chosen) chosen.el.classList.remove("chosen");
      chosen = null;
      target.glow = 0;
      lights.forEach((o) => o.el.classList.remove("quiet"));
    }

    /* ---------- the touch: mark a sound / pick the one to hold / come back to it */
    function tap(x) {
      if (!alive || (phase !== "scan" && phase !== "src") || e - lastTap < 0.6) return;
      lastTap = e;
      wake();
      later(7, () => { if (phase === "scan" || phase === "src") dimCenter(); });
      const ang = worldAngle(bearingOf(x));
      if (phase === "scan") {
        const near = lightAt(ang);
        if (near) { ring(near, false); haptic("soft"); return; }
        if (lights.length >= 7) return;
        const L = makeLight(ang, { far: 0.86 + ((lights.length * 37) % 5) * 0.07 });
        lights.push(L);
        ring(L, false);
        haptic("light");
        if (soundOn()) AC.playCue(880 + lights.length * 40, 0.3, 0.005);
        return;
      }
      // a source phase: the first touch picks, later touches are returns
      if (!chosen) {
        let L = lightAt(ang);
        if (!L) { L = makeLight(ang, { far: 1.05 }); lights.push(L); }
        choose(L);
        return;
      }
      chosen.returns++;
      chosen.R = Math.max(chosen.R0 * 0.55, chosen.R * 0.955); // every return the sound comes a little closer
      ring(chosen, false);
      haptic("soft");
      if (ctx.addReturn) ctx.addReturn();
    }
    function dimCenter() { if (!dimmed && phase !== "end") { dimmed = true; ui.center.style.opacity = "0.34"; } }

    /* ---------- flow */
    function openRite() {
      placeCenter();
      AMB.duck(0.6);
      const yaw = pointing() || coarse();
      const lines = (!seen && !inProgram ? T.open : [T.open[1], null]).map((l) => (l == null ? T.how(yaw) : l));
      const every = 2.6;
      let y = Math.max(78, Math.min(innerHeight * 0.17, W.horizonY() - 130));
      const els = [];
      lines.forEach((l, i) => later(0.3 + i * every, () => {
        const el = rise(l, { life: 600, y, cls: i === 0 ? "" : "small" });
        els.push(el);
        y += el.getBoundingClientRect().height + 14;
      }));
      later(Math.min(lines.length * every - 0.6, 3.6), () => {
        stone(T.begin, () => {
          clearStone();
          if (SN.enable) SN.enable(); // iOS asks for the compass inside this very touch
          ls.set("dsm_lz_seen", true);
          els.forEach((el, i) => setTimeout(() => blow(el), i * 120));
          later(0.9, () => startPhase(0));
        }, { mineral: "jade" });
      });
    }
    function bell(n) {
      if (soundOn()) for (let i = 0; i < n; i++) later(i * 0.9, () => AC.playCue(i ? 247 : 262, 1.1, 0.016));
      haptic("medium");
      if (n > 1) later(0.5, () => haptic("light"));
    }
    function showGhosts() {
      const last = history[history.length - 1];
      if (!SN.hasCompass || !last || !last.b || Date.now() - last.at > 21 * 864e5) return false;
      last.b.forEach((deg) => ghosts.push(makeLight(deg * DEG, { cls: "ghost", far: 1.12 })));
      return ghosts.length > 0;
    }
    function startPhase(i) {
      pi = i; phE = 0;
      const ph = PH[i];
      phase = ph.k;
      wake();
      placeCenter();
      const yaw = pointing();
      if (ph.k === "scan") {
        AMB.duck(0.96); // the nature soundscape goes quiet: the sounds are the real ones around you
        surface(ui.word, T.scan.w);
        later(0.5, () => surface(ui.sub, T.scan.sub));
        later(1.0, () => surface(ui.hint, T.scan.hint(yaw)));
        haptic("light");
        if (showGhosts()) later(6, () => surface(ui.hint, T.ghosts));
        later(9, dimCenter);
        return;
      }
      if (ph.k === "src") {
        ghosts.forEach((g) => { g.el.style.opacity = "0"; later(1.8, () => g.el.remove()); });
        ghosts.length = 0;
        releaseChoice();
        target.mist = Math.max(orig.mist, 0.32);
        target.dim = 0.1;
        bell(1);
        const L = T.src[ph.n];
        surface(ui.word, L.w);
        later(0.5, () => surface(ui.sub, L.sub));
        later(1.0, () => surface(ui.hint, T.pick(yaw)));
        later(10, dimCenter);
        return;
      }
      // field: let go of the point, every light the same, the mist lifts
      releaseChoice();
      target.mist = Math.min(orig.mist, 0.1);
      target.dim = 0;
      bell(2);
      lights.forEach((L, k) => later(0.3 + k * 0.25, () => ring(L, true)));
      surface(ui.word, T.field.w);
      later(0.5, () => surface(ui.sub, T.field.sub));
      later(Math.max(2, ph.sec - 11), () => {
        surface(ui.hint, T.field.hint);
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 4, level: 0.34 }); later(4.2, () => AC.playBreath({ inhale: false, dur: 6, level: 0.32 })); }
        SN.breathPulse && SN.breathPulse("in", 4);
      });
    }
    function closing() {
      phase = "end";
      wake();
      AMB.duck(0.45);
      target.dim = 0;
      const sec = Math.round(e);
      const rets = PH.filter((p) => p.k === "src").map((p) => (p.pick ? p.pick.returns : 0));
      const ret = rets.reduce((a, b) => a + b, 0);
      const rec = { at: Date.now(), n: lights.length, r: rets, sec };
      if (SN.hasCompass) rec.b = lights.map((L) => Math.round((((L.ang / DEG) % 360) + 360) % 360));
      history.push(rec);
      ls.set("dsm_lz_v1", history.slice(-30));
      if (ctx.track) ctx.track("lz_done", { n: lights.length, r: ret, sec });
      SN.haptic("success");
      clearWords(() => {
        placeCenter();
        surface(ui.word, T.here);
        later(0.5, () => surface(ui.sub, lights.length ? T.sum(lights.length, ret) : T.none));
        later(1.1, () => surface(ui.hint, SN.hasYaw && lights.length ? T.stay : ""));
        later(1.6, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
      });
    }

    /* ---------- touch anywhere on the water (blind), Space on a laptop */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".lz-top, .lz-foot, .stone, button, a, input");
    const down = (ev) => { if (!alive || skip(ev)) return; tap(ev.clientX); };
    const key = (ev) => {
      if ((ev.code === "Space" || ev.key === " " || ev.key === "Enter") && (phase === "scan" || phase === "src")) {
        ev.preventDefault();
        tap(innerWidth * (0.15 + Math.random() * 0.7));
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

    /* ---------- frame */
    W.set("chop", world.chop); W.set("mist", world.mist); W.set("wind", world.wind);
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt;
      ctx.addTime(dt);
      const k = 1 - Math.exp(-dt / 2.2);
      for (const key of Object.keys(world)) world[key] += (target[key] - world[key]) * k;
      W.set("chop", world.chop);
      W.set("mist", world.mist);
      W.set("wind", world.wind);
      if (document.documentElement.dataset.blackout !== "true") W.set("dim", world.dim);
      for (const L of lights) placeLight(L);
      // the scene's own light follows the chosen sound (camera frame: the world turns with the phone)
      if (chosen) glowAt = chosen;
      if (glowAt && world.glow > 0.003) {
        const q = W.worldToCam(Math.sin(glowAt.ang) * glowAt.R, Math.cos(glowAt.ang) * glowAt.R);
        W.snap("orb", [q[0], glowAt.lift + 0.05, q[1], 0.16]);
        W.snap("orbCol", [1, 0.84, 0.62, 0.55 * world.glow]);
        P.orbGlint = 1.1 * world.glow;
      } else if (glowAt) { W.snap("orbCol", [1, 0.84, 0.62, 0]); P.orbGlint = 0; glowAt = null; }
      for (const L of ghosts) placeLight(L);
      // the chosen sound behind you or off to the side: a warm glow at that edge of the screen
      let gl = 0, gr = 0;
      if (chosen && !chosen.vis && chosen.cam) { if (Math.atan2(chosen.cam[0], chosen.cam[1]) < 0) gl = 1; else gr = 1; }
      const hy = W.horizonY() - 75;
      ui.edgeL.style.top = ui.edgeR.style.top = `${hy}px`;
      ui.edgeL.style.opacity = String(gl * 0.9);
      ui.edgeR.style.opacity = String(gr * 0.9);
      if (phase === "scan" || phase === "src" || phase === "field") {
        phE += dt;
        if (phE >= PH[pi].sec) {
          if (pi + 1 < PH.length) { const n = pi + 1; phase = "turn"; clearWords(() => startPhase(n)); }
          else closing();
        }
      }
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".lz-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", orig.chop); W.set("mist", orig.mist); W.set("wind", orig.wind);
      W.set("dim", 0); W.set("tint", [1, 1, 1, 0]);
      W.snap("orbCol", [1, 0.86, 0.66, 0]); P.orbGlint = 0;
      AMB.duck(0.3);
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
