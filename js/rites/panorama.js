/* Rite: «Панорама» (catalog: panorama) — «Горизонт раскрывается».
 * The gaze rests on one point; attention widens to the edges of the visual field. Eyes stay; the world comes in from the sides.
 *   open    — a few lines from the water, one stop-line (eyes burn / headache → out), one stone «look»
 *   point   — the eye narrows: a long lens (the scene's focal length grows), fog and blur close the edges, sound goes far away;
 *             one small warm light sits on the horizon — that is the point. Colour, sharpness, distance.
 *   expand  — the lens widens towards a wide angle, the fog withdraws from the edges, the soundscape opens with the view.
 *             The phone drives it: the stiller the hand (gyro), the faster the field opens; a turn of the phone (the person
 *             looked aside) closes it a little. No sensor → it opens with time.
 *   hold    — the whole field at once: small life appears at the very edges (a bird crosses a corner, a leaf falls and lands
 *             on the water, a fish ring at the side, a shooting star or a firefly at night, a cloud shadow sliding over one
 *             side). Not looking there: a touch anywhere on the water = «noticed». The view narrows if the phone turns,
 *             and re-opens when it is still again. Mid-way: «the edge of the screen is not the edge — the room goes on».
 *   exit    — the lens returns to normal, two soft blinks of the eyelids, one breath in, a long breath out, one stone.
 * Touch works blind; Space/Enter on a laptop. Exit runs once. Journal on the device: dsm_pano_v1. */
(function () {
  "use strict";
  const ID = "panorama";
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
      title: "Панорама",
      open: ["Три минуты. Взгляд стоит — внимание раскрывается.", "Обопри локти: телефону нужно стоять спокойно.", "Глаза не бегают. Мир сам придёт с краёв."],
      openShort: ["Взгляд в одну точку. Края раскроются сами."],
      safety: "Жжёт глаза или болит голова — выходи и проморгайся.",
      begin: "Смотреть", done: "Готово",
      point: "Точка", pointSub: "мягкий взгляд на огонёк у горизонта", pointHint: "его цвет, чёткость, как он далеко",
      wider: "Шире",
      expand: ["огонёк остаётся в центре", "вокруг него — вода и небо", "левый и правый край — одновременно", "верх и низ — тоже"],
      steady: "держи телефон спокойно — так поле раскрывается",
      pano: "Панорама",
      hold: ["центр виден, края не гаснут", "шевельнулось на краю — не смотри туда, коснись воды", "край экрана — не край: дальше комната, руки, пол", "челюсть мягкая, веки мягкие", "всё поле сразу — и огонёк, и края"],
      narrow: "сузилось — выдохни, раскрой снова",
      noticed: "заметил",
      out: "Отпусти", outSub: "проморгайся… вдох… и длинный выдох", space: "как теперь ощущается пространство?",
      res: (n) => `${n % 10 === 1 && n % 100 !== 11 ? "движение" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "движения" : "движений"} краем глаза`,
      resNone: "Края были рядом", resNoneSub: "Не обязательно что-то ловить — поле было открыто.",
      resSub: "взгляд стоял, а мир приходил сам",
      last: (n) => `в прошлый раз — ${n}`,
    },
    en: {
      title: "Panorama",
      open: ["Three minutes. The gaze stays — attention opens.", "Rest your elbows: the phone needs to be still.", "The eyes don't wander. The world comes in from the edges."],
      openShort: ["Gaze on one point. The edges open by themselves."],
      safety: "Eyes burning or a headache — stop and blink.",
      begin: "Look", done: "Done",
      point: "Point", pointSub: "a soft gaze on the light at the horizon", pointHint: "its colour, sharpness, how far away it is",
      wider: "Wider",
      expand: ["the light stays in the centre", "around it — water and sky", "the left and right edges at once", "the top and bottom too"],
      steady: "hold the phone still — that is how the field opens",
      pano: "Panorama",
      hold: ["the centre is clear, the edges stay on", "something moved at the edge — don't look, touch the water", "the edge of the screen is not the edge: the room goes on, your hands, the floor", "soft jaw, soft eyelids", "the whole field at once — the light and the edges"],
      narrow: "it narrowed — breathe out, open again",
      noticed: "noticed",
      out: "Let go", outSub: "blink… breathe in… and a long breath out", space: "how does the space feel now?",
      res: (n) => `${n === 1 ? "movement" : "movements"} from the corner of the eye`,
      resNone: "The edges were close", resNoneSub: "No need to catch anything — the field was open.",
      resSub: "the gaze stayed, the world came by itself",
      last: (n) => `last time — ${n}`,
    },
    uk: {
      title: "Панорама",
      open: ["Три хвилини. Погляд стоїть — увага розкривається.", "Обіпри лікті: телефону треба стояти спокійно.", "Очі не бігають. Світ сам прийде з країв."],
      openShort: ["Погляд в одну точку. Краї розкриються самі."],
      safety: "Пече очі чи болить голова — виходь і поморгай.",
      begin: "Дивитися", done: "Готово",
      point: "Точка", pointSub: "м'який погляд на вогник біля обрію", pointHint: "його колір, чіткість, як він далеко",
      wider: "Ширше",
      expand: ["вогник лишається в центрі", "довкола нього — вода і небо", "лівий і правий край — одночасно", "верх і низ — теж"],
      steady: "тримай телефон спокійно — так поле розкривається",
      pano: "Панорама",
      hold: ["центр видно, краї не гаснуть", "ворухнулося на краю — не дивись туди, торкнись води", "край екрана — не край: далі кімната, руки, підлога", "щелепа м'яка, повіки м'які", "усе поле одразу — і вогник, і краї"],
      narrow: "звузилося — видихни, розкрий знову",
      noticed: "помітив",
      out: "Відпусти", outSub: "поморгай… вдих… і довгий видих", space: "як тепер відчувається простір?",
      res: (n) => `рухів краєм ока`,
      resNone: "Краї були поруч", resNoneSub: "Не обов'язково щось ловити — поле було відкрите.",
      resSub: "погляд стояв, а світ приходив сам",
      last: (n) => `минулого разу — ${n}`,
    },
    es: {
      title: "Panorama",
      open: ["Tres minutos. La mirada se queda — la atención se abre.", "Apoya los codos: el teléfono debe estar quieto.", "Los ojos no se mueven. El mundo llega desde los bordes."],
      openShort: ["La mirada en un punto. Los bordes se abren solos."],
      safety: "Si te arden los ojos o duele la cabeza — sal y parpadea.",
      begin: "Mirar", done: "Listo",
      point: "Punto", pointSub: "mirada suave en la luz del horizonte", pointHint: "su color, su nitidez, qué tan lejos está",
      wider: "Más amplio",
      expand: ["la luz sigue en el centro", "alrededor — agua y cielo", "el borde izquierdo y el derecho a la vez", "arriba y abajo también"],
      steady: "sostén el teléfono quieto — así se abre el campo",
      pano: "Panorama",
      hold: ["el centro se ve, los bordes no se apagan", "algo se movió en el borde — no mires, toca el agua", "el borde de la pantalla no es el borde: sigue la habitación, tus manos, el suelo", "mandíbula suave, párpados suaves", "todo el campo a la vez — la luz y los bordes"],
      narrow: "se estrechó — exhala, ábrelo otra vez",
      noticed: "visto",
      out: "Suelta", outSub: "parpadea… inhala… y una exhalación larga", space: "¿cómo se siente ahora el espacio?",
      res: (n) => `${n === 1 ? "movimiento" : "movimientos"} con el rabillo del ojo`,
      resNone: "Los bordes estaban cerca", resNoneSub: "No hace falta atrapar nada — el campo estuvo abierto.",
      resSub: "la mirada se quedó, el mundo vino solo",
      last: (n) => `la última vez — ${n}`,
    },
    fr: {
      title: "Panorama",
      open: ["Trois minutes. Le regard reste — l'attention s'ouvre.", "Appuie tes coudes : le téléphone doit rester immobile.", "Les yeux ne bougent pas. Le monde vient des bords."],
      openShort: ["Le regard sur un point. Les bords s'ouvrent d'eux-mêmes."],
      safety: "Yeux qui brûlent ou mal de tête — arrête et cligne des yeux.",
      begin: "Regarder", done: "Fini",
      point: "Point", pointSub: "un regard doux sur la lumière à l'horizon", pointHint: "sa couleur, sa netteté, sa distance",
      wider: "Plus large",
      expand: ["la lumière reste au centre", "autour — l'eau et le ciel", "les bords gauche et droit à la fois", "le haut et le bas aussi"],
      steady: "tiens le téléphone immobile — c'est ainsi que le champ s'ouvre",
      pano: "Panorama",
      hold: ["le centre est net, les bords restent", "quelque chose a bougé au bord — ne regarde pas, touche l'eau", "le bord de l'écran n'est pas le bord : la pièce continue, tes mains, le sol", "mâchoire souple, paupières souples", "tout le champ à la fois — la lumière et les bords"],
      narrow: "ça s'est rétréci — expire, ouvre à nouveau",
      noticed: "vu",
      out: "Relâche", outSub: "cligne des yeux… inspire… et une longue expiration", space: "comment l'espace se ressent-il maintenant ?",
      res: (n) => `${n === 1 ? "mouvement" : "mouvements"} du coin de l'œil`,
      resNone: "Les bords étaient proches", resNoneSub: "Pas besoin d'attraper quoi que ce soit — le champ était ouvert.",
      resSub: "le regard est resté, le monde est venu seul",
      last: (n) => `la dernière fois — ${n}`,
    },
    de: {
      title: "Panorama",
      open: ["Drei Minuten. Der Blick bleibt — die Aufmerksamkeit öffnet sich.", "Stütz die Ellbogen auf: das Handy soll ruhig stehen.", "Die Augen wandern nicht. Die Welt kommt von den Rändern."],
      openShort: ["Der Blick auf einem Punkt. Die Ränder öffnen sich von selbst."],
      safety: "Brennende Augen oder Kopfweh — aufhören und blinzeln.",
      begin: "Schauen", done: "Fertig",
      point: "Punkt", pointSub: "ein weicher Blick auf das Licht am Horizont", pointHint: "seine Farbe, Schärfe, wie weit es ist",
      wider: "Weiter",
      expand: ["das Licht bleibt in der Mitte", "um es herum — Wasser und Himmel", "der linke und der rechte Rand zugleich", "oben und unten auch"],
      steady: "halte das Handy ruhig — so öffnet sich das Feld",
      pano: "Panorama",
      hold: ["die Mitte ist klar, die Ränder bleiben", "am Rand hat sich etwas bewegt — nicht hinsehen, tippe aufs Wasser", "der Rand des Bildschirms ist nicht der Rand: der Raum geht weiter, deine Hände, der Boden", "weicher Kiefer, weiche Lider", "das ganze Feld auf einmal — das Licht und die Ränder"],
      narrow: "es ist eng geworden — ausatmen, wieder öffnen",
      noticed: "bemerkt",
      out: "Loslassen", outSub: "blinzeln… einatmen… und lang ausatmen", space: "wie fühlt sich der Raum jetzt an?",
      res: (n) => `${n === 1 ? "Bewegung" : "Bewegungen"} aus dem Augenwinkel`,
      resNone: "Die Ränder waren nah", resNoneSub: "Nichts muss gefangen werden — das Feld war offen.",
      resSub: "der Blick blieb, die Welt kam von selbst",
      last: (n) => `letztes Mal — ${n}`,
    },
    th: {
      title: "พาโนรามา",
      open: ["สามนาที สายตานิ่ง ความใส่ใจเปิดกว้าง", "วางข้อศอกไว้ โทรศัพท์ต้องนิ่ง", "ตาไม่วิ่งไปมา โลกจะมาจากขอบเอง"],
      openShort: ["มองจุดเดียว ขอบจะเปิดเอง"],
      safety: "แสบตาหรือปวดหัว ให้หยุดแล้วกะพริบตา",
      begin: "มอง", done: "เสร็จ",
      point: "จุด", pointSub: "มองแสงที่ขอบฟ้าอย่างนุ่มนวล", pointHint: "สีของมัน ความคม และระยะไกล",
      wider: "กว้างขึ้น",
      expand: ["แสงยังอยู่ตรงกลาง", "รอบๆ คือน้ำและฟ้า", "ขอบซ้ายและขวาพร้อมกัน", "ด้านบนและล่างด้วย"],
      steady: "ถือโทรศัพท์ให้นิ่ง สนามภาพจะเปิดออก",
      pano: "พาโนรามา",
      hold: ["ตรงกลางชัด ขอบไม่ดับ", "มีอะไรขยับที่ขอบ อย่ามองไป แตะน้ำแทน", "ขอบจอไม่ใช่ขอบ ต่อไปคือห้อง มือ และพื้น", "กรามผ่อน เปลือกตาผ่อน", "ทั้งสนามภาพพร้อมกัน ทั้งแสงและขอบ"],
      narrow: "แคบลงแล้ว หายใจออก แล้วเปิดใหม่",
      noticed: "เห็นแล้ว",
      out: "ปล่อย", outSub: "กะพริบตา… หายใจเข้า… และหายใจออกยาว", space: "ตอนนี้รู้สึกถึงพื้นที่อย่างไร?",
      res: (n) => `การเคลื่อนไหวจากหางตา`,
      resNone: "ขอบอยู่ใกล้ๆ", resNoneSub: "ไม่ต้องจับอะไร สนามภาพเปิดอยู่แล้ว",
      resSub: "สายตานิ่ง โลกมาหาเอง",
      last: (n) => `ครั้งก่อน — ${n}`,
    },
    vi: {
      title: "Toàn cảnh",
      open: ["Ba phút. Ánh mắt đứng yên — sự chú ý mở rộng.", "Tì khuỷu tay: điện thoại cần đứng yên.", "Mắt không chạy. Thế giới tự đến từ các rìa."],
      openShort: ["Nhìn vào một điểm. Các rìa tự mở ra."],
      safety: "Mắt cay hoặc đau đầu — dừng lại và chớp mắt.",
      begin: "Nhìn", done: "Xong",
      point: "Điểm", pointSub: "ánh nhìn mềm vào đốm sáng nơi chân trời", pointHint: "màu của nó, độ rõ, xa bao nhiêu",
      wider: "Rộng hơn",
      expand: ["đốm sáng vẫn ở giữa", "quanh nó — nước và trời", "rìa trái và rìa phải cùng lúc", "cả trên và dưới"],
      steady: "giữ điện thoại yên — trường nhìn sẽ mở ra",
      pano: "Toàn cảnh",
      hold: ["giữa vẫn rõ, các rìa không tắt", "có gì động ở rìa — đừng nhìn, chạm vào nước", "mép màn hình không phải là mép: còn căn phòng, đôi tay, sàn nhà", "hàm mềm, mi mắt mềm", "cả trường nhìn cùng lúc — đốm sáng và các rìa"],
      narrow: "hẹp lại rồi — thở ra, mở lại",
      noticed: "đã thấy",
      out: "Buông", outSub: "chớp mắt… hít vào… và thở ra thật dài", space: "không gian bây giờ cảm thấy thế nào?",
      res: (n) => `chuyển động từ khóe mắt`,
      resNone: "Các rìa ở rất gần", resNoneSub: "Không cần bắt gì cả — trường nhìn đã mở.",
      resSub: "ánh mắt đứng yên, thế giới tự đến",
      last: (n) => `lần trước — ${n}`,
    },
  };
  const I = window.DSMi18n;
  if (I && I.extend) Object.keys(TX).forEach((l) => I.extend(l, { [`rite.${ID}`]: TX[l].title }));

  const CSS = `
  .pano-veil, .pano-blur, .pano-life, .pano-lid { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; }
  .pano-blur { z-index: 1; }
  .pano-veil { z-index: 2; }
  .pano-life { z-index: 2; }
  .pano-lid { z-index: 5; opacity: 0; background: linear-gradient(180deg, rgba(4,6,9,.97) 0%, rgba(4,6,9,.97) 46%, rgba(4,6,9,0) 50%, rgba(4,6,9,.97) 54%, rgba(4,6,9,.97) 100%); }
  .pano-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 3; padding: 0 22px; transition: opacity 1.6s ease; }
  .pano-word { font-family: var(--serif); font-size: clamp(40px, 12vw, 64px); font-weight: 400; letter-spacing: .01em; line-height: 1.05; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .pano-sub { margin-top: 10px; font-size: 16px; line-height: 1.35; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .pano-hint { margin-top: 8px; font-size: 13.5px; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .pano-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .pano-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .pano-line.safe { font-family: inherit; font-size: 13px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.62)); }
  .rite-pano .pano-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-pano .pano-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .rite-pano .pano-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; gap: 14px; align-items: flex-end; pointer-events: none; }
  .rite-pano .pano-foot > * { pointer-events: auto; }`;

  /* ---------- the life at the edges: drawn small and quiet, where the eye does not go */
  function Life(cv, W) {
    const g = cv.getContext("2d");
    let w = 0, h = 0;
    const items = [];
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = innerWidth; h = innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    addEventListener("resize", fit);
    const day = () => (W.daylight ? W.daylight() : 0.6);
    // where the edges are: a band ~9% of the short side wide, never the centre
    const edgeX = (side) => (side < 0 ? w * (0.03 + Math.random() * 0.07) : w * (0.9 + Math.random() * 0.07));
    function spawn(kind, side) {
      const hy = W.horizonY();
      if (kind === "birds") {
        // two or three birds cross a top corner along a shallow arc, wings beating then gliding
        const n = 2 + Math.floor(Math.random() * 2);
        const y0 = clamp(hy - h * (0.12 + Math.random() * 0.18), h * 0.06, hy - 24);
        const dir = side < 0 ? 1 : -1;
        const x0 = side < 0 ? -30 : w + 30;
        for (let i = 0; i < n; i++) {
          items.push({ k: "bird", t: -i * 0.35, life: 5.5, x0: x0 - dir * i * 16, y0: y0 + (i % 2) * 9 + Math.random() * 4, dir, span: w * 0.2 + Math.random() * 20, s: 5 + Math.random() * 2.5, ph: Math.random() * 6 });
        }
      } else if (kind === "leaf") {
        // a leaf (day) / a petal of ash light (night) falls along one side and lands on the water
        const x = edgeX(side);
        items.push({ k: "leaf", t: 0, life: 7, x, y: -12, vx: (side < 0 ? 1 : -1) * (4 + Math.random() * 6), rot: Math.random() * 6, spin: 1.5 + Math.random() * 2, land: hy + 18 + Math.random() * h * 0.16, s: 5 + Math.random() * 3, landed: false, hue: Math.random() });
      } else if (kind === "fish") {
        // a fish rises at the side: a ring on the water, a small splash of light
        const x = edgeX(side), y = hy + h * (0.06 + Math.random() * 0.16);
        const wp = W.screenToWater(x, Math.max(y, hy + 14));
        if (wp) W.ripple(wp[0], wp[1], 0.55);
        items.push({ k: "glint", t: 0, life: 1.4, x, y });
      } else if (kind === "star") {
        // a shooting star across an upper corner (only at night)
        const x = side < 0 ? w * (0.04 + Math.random() * 0.16) : w * (0.8 + Math.random() * 0.16);
        const y = clamp(hy - h * (0.2 + Math.random() * 0.2), h * 0.05, hy - 40);
        items.push({ k: "star", t: 0, life: 0.9, x, y, dx: (side < 0 ? -1 : 1) * (40 + Math.random() * 40), dy: 26 + Math.random() * 22 });
      } else if (kind === "fly") {
        // a firefly drifts in at the very side and goes out
        const x = edgeX(side), y = hy + (Math.random() - 0.3) * h * 0.18;
        items.push({ k: "fly", t: 0, life: 6, x, y, vx: (side < 0 ? 1 : -1) * 3, ph: Math.random() * 6 });
      } else if (kind === "shade") {
        // a cloud shadow slides over one half of the water — light changing at the edge
        items.push({ k: "shade", t: 0, life: 7, side });
      }
    }
    function step(dt) {
      g.clearRect(0, 0, w, h);
      const dk = day();
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.t += dt;
        if (it.t > it.life) { items.splice(i, 1); continue; }
        if (it.t < 0) continue;
        const u = it.t / it.life;
        const fade = Math.min(1, it.t / 0.6, (it.life - it.t) / 0.8);
        if (it.k === "bird") {
          const x = it.x0 + it.dir * (u * (it.span + 80));
          const y = it.y0 - Math.sin(u * Math.PI) * 14;
          const beat = u < 0.55 || u > 0.8 ? Math.sin(it.t * 11 + it.ph) : 0.15; // beating, then a glide
          const s = it.s;
          g.strokeStyle = dk > 0.35 ? `rgba(26,30,36,${0.75 * fade})` : `rgba(200,210,224,${0.45 * fade})`;
          g.lineWidth = 1.3;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(x - s, y - beat * s * 0.6);
          g.quadraticCurveTo(x - s * 0.45, y - s * 0.25 - beat * s * 0.2, x, y);
          g.quadraticCurveTo(x + s * 0.45, y - s * 0.25 - beat * s * 0.2, x + s, y - beat * s * 0.6);
          g.stroke();
        } else if (it.k === "leaf") {
          if (!it.landed) {
            it.y += dt * (34 + Math.sin(it.t * 2) * 10);
            it.x += it.vx * dt + Math.sin(it.t * 1.7 + it.rot) * 0.6;
            it.rot += it.spin * dt * Math.sin(it.t * 1.3);
            if (it.y >= it.land) {
              it.landed = true;
              it.life = it.t + 2.4;
              const wp = W.screenToWater(it.x, Math.max(it.y, W.horizonY() + 14));
              if (wp) W.ripple(wp[0], wp[1], 0.35);
            }
          }
          const col = dk > 0.3 ? (it.hue < 0.5 ? [168, 120, 52] : [120, 132, 58]) : [214, 196, 160];
          g.save();
          g.translate(it.x, it.y);
          g.rotate(it.landed ? it.rot * 0.2 : it.rot);
          g.scale(1, it.landed ? 0.35 : 0.55 + 0.45 * Math.abs(Math.cos(it.t * 2.2)));
          g.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(dk > 0.3 ? 0.9 : 0.55) * fade})`;
          g.beginPath();
          g.ellipse(0, 0, it.s, it.s * 0.45, 0, 0, Math.PI * 2);
          g.fill();
          g.restore();
        } else if (it.k === "glint") {
          const a = Math.sin(u * Math.PI) * 0.5;
          const r = 3 + u * 6;
          const gr = g.createRadialGradient(it.x, it.y, 0, it.x, it.y, r * 2);
          gr.addColorStop(0, `rgba(255,250,236,${a})`);
          gr.addColorStop(1, "rgba(255,250,236,0)");
          g.fillStyle = gr;
          g.fillRect(it.x - r * 2, it.y - r * 2, r * 4, r * 4);
        } else if (it.k === "star") {
          const x = it.x + it.dx * u, y = it.y + it.dy * u;
          const tx = x - it.dx * 0.35, ty = y - it.dy * 0.35;
          const gr = g.createLinearGradient(tx, ty, x, y);
          gr.addColorStop(0, "rgba(255,255,255,0)");
          gr.addColorStop(1, `rgba(255,255,255,${0.85 * Math.sin(u * Math.PI)})`);
          g.strokeStyle = gr;
          g.lineWidth = 1.2;
          g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke();
        } else if (it.k === "fly") {
          it.x += it.vx * dt + Math.sin(it.t * 0.9 + it.ph) * 0.3;
          it.y += Math.cos(it.t * 0.7 + it.ph) * 0.25;
          const a = fade * (0.55 + 0.45 * Math.sin(it.t * 2.6 + it.ph)) * (dk > 0.5 ? 0.35 : 0.9);
          const gr = g.createRadialGradient(it.x, it.y, 0, it.x, it.y, 9);
          gr.addColorStop(0, `rgba(236,255,170,${a})`);
          gr.addColorStop(0.25, `rgba(190,240,120,${a * 0.45})`);
          gr.addColorStop(1, "rgba(190,240,120,0)");
          g.fillStyle = gr;
          g.fillRect(it.x - 9, it.y - 9, 18, 18);
        } else if (it.k === "shade") {
          const hy = W.horizonY();
          const k = Math.sin(u * Math.PI) * 0.22;
          const x0 = it.side < 0 ? 0 : w;
          const gr = g.createLinearGradient(x0, 0, w / 2, 0);
          gr.addColorStop(0, `rgba(8,14,22,${k})`);
          gr.addColorStop(0.6, `rgba(8,14,22,${k * 0.25})`);
          gr.addColorStop(1, "rgba(8,14,22,0)");
          g.fillStyle = gr;
          g.fillRect(0, hy, w, h - hy);
        }
      }
    }
    return { spawn, step, count: () => items.length, destroy() { removeEventListener("resize", fit); g.clearRect(0, 0, w, h); } };
  }

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_pano_v1", []);
    const cfg = Object.assign({ seen: false }, ls.get("dsm_pano_cfg", {}));
    const inProgram = Boolean(ctx.stepSec);
    // the original: 30 s point + 30 s widening + 105 s holding + 15 s exit = 180 s; a program step scales the middle
    const plan = (() => {
      const total = ctx.stepSec || 180;
      const exit = inProgram ? 12 : 15;
      const body = Math.max(60, total - exit - (inProgram ? 4 : 0));
      return { point: clamp(body * 0.18, 14, 40), expand: clamp(body * 0.18, 16, 40), hold: body * 0.64, exit };
    })();
    const FOCAL_NARROW = 2.6, FOCAL_WIDE = 0.8;
    let alive = true, ended = false, phase = "open", e = 0, pe = 0;
    let openK = 0, openMax = 0, line = -1, notices = 0, nextLife = 0, lastTap = -9, narrowed = 0, steadySum = 0, steadyN = 0;
    let lastO = null, rate = 0, steady = 1, lastSide = 1;
    const offs = [];
    const chop0 = W.params.chopT != null ? W.params.chopT : W.params.chop;

    if (!document.getElementById("pano-css")) {
      const st = document.createElement("style");
      st.id = "pano-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-pano");
    scr.insertAdjacentHTML("beforeend", `
      <div class="pano-top layer">
        <div class="pano-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="pano-center"><div class="pano-word"></div><div class="pano-sub"></div><div class="pano-hint"></div></div>
      <div class="pano-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { word: $(".pano-word"), sub: $(".pano-sub"), hint: $(".pano-hint"), center: $(".pano-center"), foot: $(".pano-foot") };
    $(".rite-x").addEventListener("click", () => end(false));

    // the edges of the eye: blur (low acuity) and fog (attention not there yet), then the life at the edges, then the eyelids
    const blur = document.createElement("div");
    blur.className = "pano-blur";
    const veil = document.createElement("div");
    veil.className = "pano-veil";
    const lifeCv = document.createElement("canvas");
    lifeCv.className = "pano-life";
    const lid = document.createElement("div");
    lid.className = "pano-lid";
    [blur, veil, lifeCv, lid].forEach((el) => document.body.appendChild(el));
    const life = Life(lifeCv, W);
    offs.push(() => { life.destroy(); [blur, veil, lifeCv, lid].forEach((el) => el.remove()); });

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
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
      el.className = `pano-line ${o.cls || ""}`;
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
      const el = ctx.stoneEl({ seed: o.seed || 910 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStones = () => { ui.foot.innerHTML = ""; };

    /* ---------- the point: one small warm light far out on the horizon (it lights its own path on the water) */
    const LIGHT = [0, 0.32, 30];
    const day = () => (W.daylight ? W.daylight() : 0.6);
    function showLight(k) {
      W.set("fly", [LIGHT[0], LIGHT[1], LIGHT[2], k]);
      W.params.flyCol = [1, 0.82, 0.55];
      W.set("orb", [LIGHT[0], LIGHT[1], LIGHT[2], 0.14]);
      W.set("orbCol", [1, 0.78, 0.5, k * (0.5 + (1 - day()) * 0.8)]);
    }
    const lightXY = () => W.waterToScreen(LIGHT[0], LIGHT[1], LIGHT[2]) || [innerWidth / 2, W.horizonY()];

    /* ---------- the edges of the eye, drawn from openK (0 = a tunnel, 1 = everything) */
    let lastBlur = -1;
    function paintEdges(k) {
      const [cx, cy] = lightXY();
      const diag = Math.hypot(innerWidth, innerHeight);
      const r0 = lerp(0.09, 1.0, ease(k)) * diag;      // fully clear inside
      const r1 = r0 + lerp(0.22, 0.5, k) * diag;          // fog thickens outwards
      const dk = day();
      const fog = dk > 0.4 ? `rgba(${Math.round(lerp(40, 196, dk))},${Math.round(lerp(48, 204, dk))},${Math.round(lerp(60, 212, dk))},` : "rgba(6,10,16,";
      const a = clamp01(1.15 - k) * (dk > 0.4 ? 0.7 : 0.9);
      veil.style.background = a < 0.01 ? "none" : `radial-gradient(circle at ${cx.toFixed(0)}px ${cy.toFixed(0)}px, ${fog}0) ${r0.toFixed(0)}px, ${fog}${a.toFixed(3)}) ${r1.toFixed(0)}px)`;
      const b = Math.round(lerp(9, 0, ease(k)) * 2) / 2;
      if (b !== lastBlur) {
        lastBlur = b;
        if (b <= 0) { blur.style.backdropFilter = blur.style.webkitBackdropFilter = "none"; blur.style.maskImage = blur.style.webkitMaskImage = "none"; }
        else {
          const m = `radial-gradient(circle at ${cx.toFixed(0)}px ${cy.toFixed(0)}px, transparent ${(r0 * 0.7).toFixed(0)}px, #000 ${(r1 * 0.85).toFixed(0)}px)`;
          blur.style.backdropFilter = blur.style.webkitBackdropFilter = `blur(${b}px)`;
          blur.style.maskImage = blur.style.webkitMaskImage = m;
        }
      }
    }

    /* ---------- how still the phone is (the gaze can't stay if the window moves); no sensor → always still */
    function readSteady(dt) {
      if (!SN || !SN.hasMotion) { steady = 1; return; }
      const o = [SN.roll || 0, SN.pitch || 0, SN.heading != null ? (SN.heading * Math.PI) / 180 : 0];
      if (lastO) {
        let dh = o[2] - lastO[2];
        if (dh > Math.PI) dh -= 2 * Math.PI; else if (dh < -Math.PI) dh += 2 * Math.PI;
        const v = (Math.abs(o[0] - lastO[0]) + Math.abs(o[1] - lastO[1]) + Math.abs(dh)) / Math.max(dt, 0.008);
        rate = rate * 0.88 + v * 0.12;
      }
      lastO = o;
      steady = 1 - clamp01((rate - 0.06) / 0.4);
    }

    /* ---------- flow */
    let openEls = [];
    function openRite() {
      placeCenter();
      W.set("focal", 1.45);
      W.set("chop", Math.min(chop0, 0.35));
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
      const tSafe = 0.3 + lines.length * every;
      later(tSafe, () => put(T.safety, { cls: "safe", ripple: false }));
      later(Math.min(tSafe + 0.6, inProgram ? 2.4 : 99), () => {
        stone(T.begin, () => {
          clearStones();
          cfg.seen = true;
          ls.set("dsm_pano_cfg", cfg);
          try { if (SN && SN.enable) SN.enable(); } catch (_) {}
          openEls.forEach((el, i) => setTimeout(() => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove()), i * 110));
          openEls = [];
          later(0.8, startPoint);
        }, { mineral: "jade" });
      });
      if (soundOn() && AC.playBreath) later(0.6, () => AC.playBreath({ inhale: false, dur: 4.5, level: 0.3, warmth: 0.6 }));
    }

    function startPoint() {
      phase = "point"; pe = 0; openK = 0;
      clearStones();
      openEls.forEach((el) => el.remove());
      openEls = [];
      W.set("focal", FOCAL_NARROW);
      W.set("chop", Math.min(chop0, 0.18));
      showLight(1);
      AMB.duck(0.75);
      placeCenter();
      surface(ui.word, T.point);
      later(0.6, () => surface(ui.sub, T.pointSub));
      later(plan.point * 0.45, () => { if (phase === "point") surface(ui.hint, T.pointHint); });
      if (soundOn() && AC.playBreath) AC.playBreath({ inhale: true, dur: 4, level: 0.26 });
      SN.haptic("soft");
    }

    function startExpand() {
      phase = "expand"; pe = 0; line = -1;
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive || phase !== "expand") return;
        placeCenter();
        line = -1; // the guidance line comes back on the next frame
        surface(ui.word, T.wider);
      });
      if (soundOn() && AC.playBreath) AC.playBreath({ inhale: false, dur: 6, level: 0.28, warmth: 0.5 });
      SN.haptic("light");
    }

    function startHold() {
      phase = "hold"; pe = 0; line = -1; nextLife = 2.5;
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive || phase !== "hold") return;
        placeCenter();
        line = -1;
        surface(ui.word, T.pano);
      });
      SN.haptic("medium");
    }

    function startExit() {
      if (phase === "exit") return;
      phase = "exit"; pe = 0;
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive) return;
        ui.center.style.opacity = "1";
        placeCenter();
        surface(ui.word, T.out);
        later(0.6, () => surface(ui.sub, T.outSub));
      });
      W.set("focal", 1.45);
      showLight(0);
      // two soft blinks: the eyelids close and open
      later(1.4, () => {
        if (lid.animate) {
          const kf = [{ opacity: 0 }, { opacity: 0.92, offset: 0.4 }, { opacity: 0.92, offset: 0.55 }, { opacity: 0 }];
          lid.animate(kf, { duration: 520, easing: "ease-in-out" });
          later(0.85, () => lid.animate(kf, { duration: 560, easing: "ease-in-out" }));
        }
        SN.haptic("soft");
        later(0.85, () => SN.haptic("soft"));
      });
      later(3.0, () => {
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 4, level: 0.36 }); later(4.2, () => AC.playBreath({ inhale: false, dur: 6, level: 0.34 })); }
        SN.breathPulse && SN.breathPulse("in", 4);
        surface(ui.hint, T.space);
      });
      later(Math.max(8, plan.exit - 2), () => {
        const prev = history.length ? history[history.length - 1] : null;
        const steadyPct = steadyN ? Math.round((steadySum / steadyN) * 100) : 100;
        history.push({ at: Date.now(), notices, open: Math.round(openMax * 100), steady: steadyPct, narrowed, sec: Math.round(e) });
        ls.set("dsm_pano_v1", history.slice(-30));
        if (ctx.track) ctx.track("panorama_done", { notices, open: Math.round(openMax * 100), steady: steadyPct, narrowed });
        blowAll([ui.word, ui.sub, ui.hint]).then(() => {
          if (!alive) return;
          if (notices > 0) { surface(ui.word, String(notices)); surface(ui.sub, T.res(notices)); later(0.8, () => surface(ui.hint, T.resSub)); }
          else { surface(ui.word, T.resNone); surface(ui.sub, T.resNoneSub); }
          if (prev && prev.notices) later(2.6, () => surface(ui.hint, T.last(prev.notices)));
          later(1.2, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
        });
      });
    }

    /* ---------- noticing: a touch anywhere (blind) — a quiet ring at the light, never where the thing was */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".pano-top, .pano-foot, .stone, button, a, input");
    function notice() {
      if (phase !== "hold" && phase !== "expand") return;
      if (e - lastTap < 0.6) return;
      lastTap = e;
      notices++;
      const wp = W.screenToWater(innerWidth / 2, Math.max(W.horizonY() + 26, lightXY()[1] + 26));
      if (wp) W.ripple(wp[0], wp[1], 0.4);
      if (soundOn() && AC.playStone) AC.playStone({ size: 0.5, ring: 0.6, soft: 1, gain: 0.02 });
      SN.haptic("soft");
    }
    const down = (ev) => { if (!alive || skip(ev)) return; notice(); };
    const key = (ev) => { if ((ev.code === "Space" || ev.key === " " || ev.key === "Enter") && (phase === "hold" || phase === "expand")) { ev.preventDefault(); notice(); } };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key);
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("keydown", key);
      document.documentElement.dataset.riteTap = "";
    });

    /* ---------- frame */
    const kinds = () => {
      const night = day() < 0.3;
      return night ? ["star", "fly", "fish", "leaf", "fly", "star"] : ["birds", "leaf", "fish", "shade", "birds", "fish"];
    };
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt; pe += dt;
      ctx.addTime(dt);
      readSteady(dt);
      life.step(dt);
      if (phase === "point") {
        openK = 0;
        if (pe > plan.point) startExpand();
      } else if (phase === "expand") {
        // the stiller the hand, the faster the field opens; a turn closes it a little
        openK = clamp01(openK + (dt / plan.expand) * (0.3 + 0.7 * steady) - (steady < 0.25 ? dt * 0.06 : 0));
        steadySum += steady; steadyN++;
        const L = T.expand;
        const li = Math.min(L.length - 1, Math.floor(openK * L.length * 1.02));
        if (li !== line) { line = li; surface(ui.sub, L[li]); }
        if (steady < 0.5 && SN.hasMotion) { if (ui.hint.dataset.t !== T.steady) surface(ui.hint, T.steady); }
        else if (ui.hint.dataset.t === T.steady && steady > 0.85) surface(ui.hint, "");
        if (openK > 0.55) { nextLife -= dt; if (nextLife <= 0) { nextLife = 5 + Math.random() * 4; lastSide = -lastSide; const ks = kinds(); life.spawn(ks[Math.floor(Math.random() * ks.length)], lastSide); } }
        if (openK >= 1 || pe > plan.expand * 1.8) { openK = Math.max(openK, 0.9); startHold(); }
      } else if (phase === "hold") {
        steadySum += steady; steadyN++;
        // turning the phone = the gaze left: the field narrows; stillness lets it open again
        if (steady < 0.2 && SN.hasMotion) {
          const was = openK;
          openK = Math.max(0.45, openK - dt * 0.35);
          if (was > 0.8 && openK <= 0.8) { narrowed++; surface(ui.hint, T.narrow); }
        } else openK = Math.min(1, openK + dt * 0.12 * steady);
        if (openK > 0.95 && ui.hint.dataset.t === T.narrow) surface(ui.hint, "");
        const L = T.hold;
        const li = Math.min(L.length - 1, Math.floor((pe / plan.hold) * L.length));
        if (li !== line) { line = li; surface(ui.sub, L[li]); }
        // the words step back so the eye can rest on the light
        ui.center.style.opacity = pe > 6 ? "0.55" : "1";
        nextLife -= dt;
        if (nextLife <= 0 && openK > 0.6) {
          nextLife = 4.5 + Math.random() * 5;
          lastSide = Math.random() < 0.7 ? -lastSide : lastSide;
          const ks = kinds();
          life.spawn(ks[Math.floor(Math.random() * ks.length)], lastSide);
        }
        if (pe > plan.hold) startExit();
      }
      if (phase === "point" || phase === "expand" || phase === "hold") {
        openMax = Math.max(openMax, openK);
        W.set("focal", lerp(FOCAL_NARROW, FOCAL_WIDE, ease(openK)));
        // the horizon a little above the middle, so the light sits where the eye rests
        W.set("pitch", Math.atan(0.07 / W.params.focal));
        AMB.duck(lerp(0.75, 0.12, ease(openK)));
        paintEdges(openK);
      } else if (phase === "exit") {
        openK = Math.min(1, openK + dt * 0.5);
        W.set("pitch", 0.12);
        paintEdges(1);
      }
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".pano-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", chop0);
      W.set("focal", 1.45);
      W.set("pitch", 0.12);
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

    // a debug hook for checks (no UI): jump the story
    window.__pano = { phase: () => phase, open: () => openK, skip: (p) => ({ point: startPoint, expand: startExpand, hold: startHold, exit: startExit })[p](), spawn: (k, s) => life.spawn(k, s || 1), notices: () => notices };
    offs.push(() => { delete window.__pano; });

    openRite();
    return { destroy: cleanup };
  });
})();
