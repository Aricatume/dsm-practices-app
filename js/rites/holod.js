/* Rite: cold — «Иней на стекле» (catalog: holod).
 * Cool water on the face (or wrists) for ~45 s, then a minute of noticing with the face left wet.
 *   open     — a few lines from the water, one safety line, the way: face (the diving reflex) or wrists
 *   pulse    — optional: two fingers on the neck, tap the water in time with the heart → rings rise
 *              from under the water at one place, as if the heart were beating beneath it
 *   cold     — the world cools with the skin: the lake stills to glass, mist, a little snow, blue light,
 *              real ice dendrites grow over the screen glass from its edges; wet fingers leave drops on
 *              the glass that freeze into beads; marks every 15 s sound like crystal and buzz softly;
 *              a long touch (1 s) ends the cold when the body says «enough» — the ice cracks there
 *   after    — don't wipe the face: the frost melts and the drops dry as slowly as the skin does,
 *              the light warms; tapping the pulse again draws the rings (slower heart → rarer rings)
 *   exit     — open the eyes, one breath in, a slow breath out; pulse before → after if measured
 * Touch works blind and wet (any finger, a knuckle); Space/Enter on a laptop. Exit runs once. */
(function () {
  "use strict";
  const ID = "holod";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const lerp = (a, b, u) => a + (b - a) * u;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };

  /* ---------- words (ru/en first-class; the rest hand-written; unknown → en) */
  const TX = {
    ru: {
      title: "Холод",
      open: ["Две минуты. Прохладная вода — и тело притормозит само.", "Открой холодную воду: прохладную, не ледяную. Полотенце рядом.", "Телефон положи у раковины. Руки будут мокрые — касайся чем угодно."],
      openShort: ["Прохладная вода у раковины. Телефон рядом."],
      safety: "Боль в груди, сильное головокружение — не начинай. Болезни сердца — сначала к врачу.",
      way: "холод на", face: "лицо", wrists: "запястья",
      begin: "К воде", skip: "без пульса", done: "Готово",
      pulse: "Пульс", pulseSub: "два пальца на шею или запястье", pulseHint: "стучи по воде в такт, не глядя",
      pulseNone: "не нащупать — не страшно", uneven: "неровно — это тоже нормально",
      bpm: (n) => `≈ ${n} в минуту`,
      cold: "Холод",
      steps: {
        face: ["Зачерпни ладонями — к лицу", "Задержи воду на коже. Дыши как обычно", "Ещё раз: лоб, глаза, щёки"],
        wrists: ["Запястья под струю, внутренней стороной вверх", "Дыши обычно, не сжимайся", "Кожа стягивается — просто заметь"],
      },
      enough: "хватит холода — подержи палец на воде",
      stopCold: "Хватит. Закрой воду",
      after: "После",
      look: {
        face: ["Лицо не вытирай — пусть высохнет само", "Сядь. Глаза можно закрыть", "Найди пульс и стучи по воде в такт", "Дыхание: глубже, спокойнее или такое же?", "Щёки, запястья, ладони: где холод держится дольше?", "Мысли: тише, громче или так же?"],
        wrists: ["Руки не вытирай — пусть высохнут сами", "Сядь. Глаза можно закрыть", "Найди пульс и стучи по воде в такт", "Дыхание: глубже, спокойнее или такое же?", "Запястья, ладони, щёки: где холод держится дольше?", "Мысли: тише, громче или так же?"],
      },
      open2: "Открой глаза", breathe: "вдох… и медленный выдох",
      res: "пульс до и после", resAfter: "пульс после холода", calm: "Вода высохла",
      calmSub: "Тело ответило как ответило — это и есть результат.",
      last: (a, b) => (a && b ? `в прошлый раз ${a} → ${b}` : ""),
      note: "После холода пульс бывает и выше — холод бодрит. Это тоже ответ тела.",
    },
    en: {
      title: "Cold",
      open: ["Two minutes. Cool water — and the body slows down by itself.", "Turn on the cold tap: cool, not icy. A towel nearby.", "Put the phone by the sink. Your hands will be wet — touch with anything."],
      openShort: ["Cool water at the sink. The phone nearby."],
      safety: "Chest pain or strong dizziness — don't start. Heart conditions — ask a doctor first.",
      way: "cold on the", face: "face", wrists: "wrists",
      begin: "To the water", skip: "skip the pulse", done: "Done",
      pulse: "Pulse", pulseSub: "two fingers on the neck or wrist", pulseHint: "tap the water in time, without looking",
      pulseNone: "can't find it — that's fine", uneven: "uneven — that's normal too",
      bpm: (n) => `≈ ${n} per minute`,
      cold: "Cold",
      steps: {
        face: ["Scoop the water in your palms — to the face", "Let the water stay on the skin. Breathe as usual", "Once more: forehead, eyes, cheeks"],
        wrists: ["Wrists under the stream, inner side up", "Breathe as usual, don't tense up", "The skin tightens — just notice"],
      },
      enough: "enough cold — rest a finger on the water",
      stopCold: "Enough. Turn off the water",
      after: "After",
      look: {
        face: ["Don't wipe your face — let it dry by itself", "Sit down. You can close your eyes", "Find your pulse and tap the water in time", "Breathing: deeper, calmer, or the same?", "Cheeks, wrists, palms: where does the cold stay longest?", "Thoughts: quieter, louder, or the same?"],
        wrists: ["Don't wipe your hands — let them dry by themselves", "Sit down. You can close your eyes", "Find your pulse and tap the water in time", "Breathing: deeper, calmer, or the same?", "Wrists, palms, cheeks: where does the cold stay longest?", "Thoughts: quieter, louder, or the same?"],
      },
      open2: "Open your eyes", breathe: "breathe in… and slowly out",
      res: "pulse before and after", resAfter: "pulse after the cold", calm: "The water has dried",
      calmSub: "The body answered the way it answered — that is the result.",
      last: (a, b) => (a && b ? `last time ${a} → ${b}` : ""),
      note: "After cold the pulse can be higher too — cold wakes you up. That is an answer as well.",
    },
    uk: {
      title: "Холод",
      open: ["Дві хвилини. Прохолодна вода — і тіло пригальмує саме.", "Відкрий холодну воду: прохолодну, не крижану. Рушник поруч.", "Телефон поклади біля раковини. Руки будуть мокрі — торкайся чим завгодно."],
      openShort: ["Прохолодна вода біля раковини. Телефон поруч."],
      safety: "Біль у грудях, сильне запаморочення — не починай. Хвороби серця — спершу до лікаря.",
      way: "холод на", face: "обличчя", wrists: "зап'ястя",
      begin: "До води", skip: "без пульсу", done: "Готово",
      pulse: "Пульс", pulseSub: "два пальці на шию чи зап'ястя", pulseHint: "стукай по воді в такт, не дивлячись",
      pulseNone: "не намацати — не страшно", uneven: "нерівно — це теж нормально",
      bpm: (n) => `≈ ${n} за хвилину`,
      cold: "Холод",
      steps: {
        face: ["Набери води в долоні — до обличчя", "Затримай воду на шкірі. Дихай як звичайно", "Ще раз: чоло, очі, щоки"],
        wrists: ["Зап'ястя під струмінь, внутрішнім боком догори", "Дихай звичайно, не стискайся", "Шкіра стягується — просто поміть"],
      },
      enough: "досить холоду — потримай палець на воді",
      stopCold: "Досить. Закрий воду",
      after: "Після",
      look: {
        face: ["Обличчя не витирай — хай висохне саме", "Сядь. Очі можна заплющити", "Знайди пульс і стукай по воді в такт", "Дихання: глибше, спокійніше чи таке саме?", "Щоки, зап'ястя, долоні: де холод тримається довше?", "Думки: тихіше, гучніше чи так само?"],
        wrists: ["Руки не витирай — хай висохнуть самі", "Сядь. Очі можна заплющити", "Знайди пульс і стукай по воді в такт", "Дихання: глибше, спокійніше чи таке саме?", "Зап'ястя, долоні, щоки: де холод тримається довше?", "Думки: тихіше, гучніше чи так само?"],
      },
      open2: "Розплющ очі", breathe: "вдих… і повільний видих",
      res: "пульс до і після", resAfter: "пульс після холоду", calm: "Вода висохла",
      calmSub: "Тіло відповіло як відповіло — це і є результат.",
      last: (a, b) => (a && b ? `минулого разу ${a} → ${b}` : ""),
      note: "Після холоду пульс буває й вищим — холод бадьорить. Це теж відповідь тіла.",
    },
    es: {
      title: "Frío",
      open: ["Dos minutos. Agua fresca — y el cuerpo frena solo.", "Abre el agua fría: fresca, no helada. Una toalla cerca.", "Deja el teléfono junto al lavabo. Tendrás las manos mojadas — toca con lo que sea."],
      openShort: ["Agua fresca en el lavabo. El teléfono cerca."],
      safety: "Dolor en el pecho o mareo fuerte — no empieces. Problemas de corazón — consulta antes a un médico.",
      way: "frío en", face: "la cara", wrists: "las muñecas",
      begin: "Al agua", skip: "sin pulso", done: "Listo",
      pulse: "Pulso", pulseSub: "dos dedos en el cuello o la muñeca", pulseHint: "toca el agua al ritmo, sin mirar",
      pulseNone: "si no lo encuentras, no pasa nada", uneven: "irregular — también es normal",
      bpm: (n) => `≈ ${n} por minuto`,
      cold: "Frío",
      steps: {
        face: ["Recoge agua con las palmas — a la cara", "Deja el agua en la piel. Respira como siempre", "Otra vez: frente, ojos, mejillas"],
        wrists: ["Muñecas bajo el chorro, cara interna hacia arriba", "Respira normal, no te encojas", "La piel se tensa — solo nótalo"],
      },
      enough: "suficiente frío — deja un dedo sobre el agua",
      stopCold: "Basta. Cierra el agua",
      after: "Después",
      look: {
        face: ["No te seques la cara — deja que se seque sola", "Siéntate. Puedes cerrar los ojos", "Busca el pulso y toca el agua al ritmo", "Respiración: ¿más profunda, más tranquila o igual?", "Mejillas, muñecas, palmas: ¿dónde dura más el frío?", "Pensamientos: ¿más bajos, más altos o igual?"],
        wrists: ["No te seques las manos — deja que se sequen solas", "Siéntate. Puedes cerrar los ojos", "Busca el pulso y toca el agua al ritmo", "Respiración: ¿más profunda, más tranquila o igual?", "Muñecas, palmas, mejillas: ¿dónde dura más el frío?", "Pensamientos: ¿más bajos, más altos o igual?"],
      },
      open2: "Abre los ojos", breathe: "inhala… y exhala despacio",
      res: "pulso antes y después", resAfter: "pulso después del frío", calm: "El agua se ha secado",
      calmSub: "El cuerpo respondió como respondió — ese es el resultado.",
      last: (a, b) => (a && b ? `la última vez ${a} → ${b}` : ""),
      note: "Tras el frío el pulso también puede subir — el frío despierta. También es una respuesta.",
    },
    fr: {
      title: "Froid",
      open: ["Deux minutes. De l'eau fraîche — et le corps ralentit de lui-même.", "Ouvre l'eau froide : fraîche, pas glacée. Une serviette à côté.", "Pose le téléphone près du lavabo. Tes mains seront mouillées — touche avec ce que tu veux."],
      openShort: ["Eau fraîche au lavabo. Le téléphone à côté."],
      safety: "Douleur dans la poitrine ou fort vertige — ne commence pas. Problèmes cardiaques — demande d'abord à un médecin.",
      way: "froid sur", face: "le visage", wrists: "les poignets",
      begin: "À l'eau", skip: "sans pouls", done: "Fini",
      pulse: "Pouls", pulseSub: "deux doigts sur le cou ou le poignet", pulseHint: "tape l'eau en rythme, sans regarder",
      pulseNone: "introuvable — ce n'est pas grave", uneven: "irrégulier — c'est normal aussi",
      bpm: (n) => `≈ ${n} par minute`,
      cold: "Froid",
      steps: {
        face: ["Prends l'eau dans tes paumes — au visage", "Laisse l'eau sur la peau. Respire comme d'habitude", "Encore : front, yeux, joues"],
        wrists: ["Poignets sous le jet, face intérieure vers le haut", "Respire normalement, ne te crispe pas", "La peau se resserre — remarque-le simplement"],
      },
      enough: "assez de froid — pose un doigt sur l'eau",
      stopCold: "Assez. Ferme l'eau",
      after: "Après",
      look: {
        face: ["Ne t'essuie pas le visage — laisse-le sécher seul", "Assieds-toi. Tu peux fermer les yeux", "Trouve ton pouls et tape l'eau en rythme", "Respiration : plus profonde, plus calme ou pareille ?", "Joues, poignets, paumes : où le froid reste-t-il le plus ?", "Pensées : plus calmes, plus fortes ou pareilles ?"],
        wrists: ["Ne t'essuie pas les mains — laisse-les sécher seules", "Assieds-toi. Tu peux fermer les yeux", "Trouve ton pouls et tape l'eau en rythme", "Respiration : plus profonde, plus calme ou pareille ?", "Poignets, paumes, joues : où le froid reste-t-il le plus ?", "Pensées : plus calmes, plus fortes ou pareilles ?"],
      },
      open2: "Ouvre les yeux", breathe: "inspire… et expire lentement",
      res: "pouls avant et après", resAfter: "pouls après le froid", calm: "L'eau a séché",
      calmSub: "Le corps a répondu comme il a répondu — c'est le résultat.",
      last: (a, b) => (a && b ? `la dernière fois ${a} → ${b}` : ""),
      note: "Après le froid, le pouls peut aussi monter — le froid réveille. C'est aussi une réponse.",
    },
    de: {
      title: "Kälte",
      open: ["Zwei Minuten. Kühles Wasser — und der Körper bremst von selbst.", "Dreh das kalte Wasser auf: kühl, nicht eisig. Ein Handtuch daneben.", "Leg das Handy ans Waschbecken. Die Hände werden nass — tippe mit irgendwas."],
      openShort: ["Kühles Wasser am Waschbecken. Das Handy daneben."],
      safety: "Brustschmerz oder starker Schwindel — nicht anfangen. Herzerkrankungen — erst ärztlich abklären.",
      way: "Kälte aufs", face: "Gesicht", wrists: "Handgelenk",
      begin: "Zum Wasser", skip: "ohne Puls", done: "Fertig",
      pulse: "Puls", pulseSub: "zwei Finger an Hals oder Handgelenk", pulseHint: "tippe im Takt aufs Wasser, ohne hinzusehen",
      pulseNone: "nicht zu finden — nicht schlimm", uneven: "unregelmäßig — auch normal",
      bpm: (n) => `≈ ${n} pro Minute`,
      cold: "Kälte",
      steps: {
        face: ["Wasser in die Hände — ans Gesicht", "Lass das Wasser auf der Haut. Atme wie immer", "Noch einmal: Stirn, Augen, Wangen"],
        wrists: ["Handgelenke unter den Strahl, Innenseite nach oben", "Atme normal, zieh dich nicht zusammen", "Die Haut zieht sich zusammen — bemerke es nur"],
      },
      enough: "genug Kälte — lass einen Finger auf dem Wasser",
      stopCold: "Genug. Dreh das Wasser zu",
      after: "Danach",
      look: {
        face: ["Wisch das Gesicht nicht ab — lass es von selbst trocknen", "Setz dich. Du kannst die Augen schließen", "Finde den Puls und tippe im Takt aufs Wasser", "Atem: tiefer, ruhiger oder gleich?", "Wangen, Handgelenke, Handflächen: wo hält sich die Kälte am längsten?", "Gedanken: leiser, lauter oder gleich?"],
        wrists: ["Wisch die Hände nicht ab — lass sie von selbst trocknen", "Setz dich. Du kannst die Augen schließen", "Finde den Puls und tippe im Takt aufs Wasser", "Atem: tiefer, ruhiger oder gleich?", "Handgelenke, Handflächen, Wangen: wo hält sich die Kälte am längsten?", "Gedanken: leiser, lauter oder gleich?"],
      },
      open2: "Öffne die Augen", breathe: "einatmen… und langsam aus",
      res: "Puls vorher und nachher", resAfter: "Puls nach der Kälte", calm: "Das Wasser ist getrocknet",
      calmSub: "Der Körper hat geantwortet, wie er geantwortet hat — das ist das Ergebnis.",
      last: (a, b) => (a && b ? `letztes Mal ${a} → ${b}` : ""),
      note: "Nach Kälte kann der Puls auch höher sein — Kälte macht wach. Auch das ist eine Antwort.",
    },
    th: {
      title: "ความเย็น",
      open: ["สองนาที น้ำเย็นสบาย แล้วร่างกายจะช้าลงเอง", "เปิดน้ำเย็น เย็นสบาย ไม่ใช่เย็นจัด วางผ้าเช็ดตัวไว้ใกล้ๆ", "วางโทรศัพท์ไว้ข้างอ่าง มือจะเปียก แตะด้วยอะไรก็ได้"],
      openShort: ["น้ำเย็นสบายที่อ่าง โทรศัพท์อยู่ใกล้ๆ"],
      safety: "เจ็บหน้าอกหรือเวียนหัวมาก อย่าเริ่ม มีโรคหัวใจ ถามแพทย์ก่อน",
      way: "ความเย็นที่", face: "ใบหน้า", wrists: "ข้อมือ",
      begin: "ไปที่น้ำ", skip: "ไม่วัดชีพจร", done: "เสร็จ",
      pulse: "ชีพจร", pulseSub: "สองนิ้วที่คอหรือข้อมือ", pulseHint: "แตะน้ำตามจังหวะ ไม่ต้องมอง",
      pulseNone: "หาไม่เจอก็ไม่เป็นไร", uneven: "ไม่สม่ำเสมอ ก็ปกติ",
      bpm: (n) => `≈ ${n} ครั้งต่อนาที`,
      cold: "ความเย็น",
      steps: {
        face: ["วักน้ำด้วยฝ่ามือ แล้วแตะหน้า", "ให้น้ำอยู่บนผิวสักครู่ หายใจตามปกติ", "อีกครั้ง หน้าผาก ตา แก้ม"],
        wrists: ["ข้อมือใต้สายน้ำ หงายด้านใน", "หายใจปกติ อย่าเกร็ง", "ผิวตึงขึ้น แค่สังเกต"],
      },
      enough: "เย็นพอแล้ว วางนิ้วค้างไว้บนน้ำ",
      stopCold: "พอแล้ว ปิดน้ำ",
      after: "หลังจากนั้น",
      look: {
        face: ["อย่าเช็ดหน้า ปล่อยให้แห้งเอง", "นั่งลง หลับตาได้", "หาชีพจร แล้วแตะน้ำตามจังหวะ", "ลมหายใจ ลึกขึ้น สงบขึ้น หรือเหมือนเดิม?", "แก้ม ข้อมือ ฝ่ามือ ความเย็นค้างอยู่ที่ไหนนานที่สุด?", "ความคิด เงียบลง ดังขึ้น หรือเหมือนเดิม?"],
        wrists: ["อย่าเช็ดมือ ปล่อยให้แห้งเอง", "นั่งลง หลับตาได้", "หาชีพจร แล้วแตะน้ำตามจังหวะ", "ลมหายใจ ลึกขึ้น สงบขึ้น หรือเหมือนเดิม?", "ข้อมือ ฝ่ามือ แก้ม ความเย็นค้างอยู่ที่ไหนนานที่สุด?", "ความคิด เงียบลง ดังขึ้น หรือเหมือนเดิม?"],
      },
      open2: "ลืมตา", breathe: "หายใจเข้า… และออกช้าๆ",
      res: "ชีพจรก่อนและหลัง", resAfter: "ชีพจรหลังความเย็น", calm: "น้ำแห้งแล้ว",
      calmSub: "ร่างกายตอบอย่างที่มันตอบ นั่นคือผลลัพธ์",
      last: (a, b) => (a && b ? `ครั้งก่อน ${a} → ${b}` : ""),
      note: "หลังความเย็น ชีพจรอาจสูงขึ้นก็ได้ ความเย็นปลุกให้ตื่น นั่นก็เป็นคำตอบของร่างกาย",
    },
    vi: {
      title: "Lạnh",
      open: ["Hai phút. Nước mát — và cơ thể tự chậm lại.", "Mở vòi nước lạnh: mát, không buốt. Khăn để gần.", "Đặt điện thoại cạnh bồn rửa. Tay sẽ ướt — chạm bằng gì cũng được."],
      openShort: ["Nước mát ở bồn rửa. Điện thoại để gần."],
      safety: "Đau ngực hoặc chóng mặt nhiều — đừng bắt đầu. Bệnh tim — hỏi bác sĩ trước.",
      way: "lạnh lên", face: "mặt", wrists: "cổ tay",
      begin: "Đến bên nước", skip: "bỏ qua mạch", done: "Xong",
      pulse: "Mạch", pulseSub: "hai ngón tay lên cổ hoặc cổ tay", pulseHint: "chạm mặt nước theo nhịp, không cần nhìn",
      pulseNone: "không tìm thấy — không sao", uneven: "không đều — cũng bình thường",
      bpm: (n) => `≈ ${n} lần/phút`,
      cold: "Lạnh",
      steps: {
        face: ["Vốc nước bằng hai lòng bàn tay — lên mặt", "Để nước đọng trên da. Thở như thường", "Lần nữa: trán, mắt, má"],
        wrists: ["Cổ tay dưới vòi nước, mặt trong hướng lên", "Thở bình thường, đừng co người", "Da se lại — chỉ cần nhận biết"],
      },
      enough: "lạnh đủ rồi — giữ ngón tay trên mặt nước",
      stopCold: "Đủ rồi. Khóa vòi",
      after: "Sau đó",
      look: {
        face: ["Đừng lau mặt — để tự khô", "Ngồi xuống. Có thể nhắm mắt", "Tìm mạch và chạm mặt nước theo nhịp", "Hơi thở: sâu hơn, êm hơn hay như cũ?", "Má, cổ tay, lòng bàn tay: lạnh đọng lâu nhất ở đâu?", "Suy nghĩ: lặng hơn, ồn hơn hay như cũ?"],
        wrists: ["Đừng lau tay — để tự khô", "Ngồi xuống. Có thể nhắm mắt", "Tìm mạch và chạm mặt nước theo nhịp", "Hơi thở: sâu hơn, êm hơn hay như cũ?", "Cổ tay, lòng bàn tay, má: lạnh đọng lâu nhất ở đâu?", "Suy nghĩ: lặng hơn, ồn hơn hay như cũ?"],
      },
      open2: "Mở mắt", breathe: "hít vào… và thở ra thật chậm",
      res: "mạch trước và sau", resAfter: "mạch sau khi lạnh", calm: "Nước đã khô",
      calmSub: "Cơ thể đáp lại theo cách của nó — đó là kết quả.",
      last: (a, b) => (a && b ? `lần trước ${a} → ${b}` : ""),
      note: "Sau lạnh mạch cũng có thể cao hơn — lạnh làm tỉnh. Đó cũng là câu trả lời.",
    },
  };
  const I = window.DSMi18n;
  if (I && I.extend) Object.keys(TX).forEach((l) => I.extend(l, { [`rite.${ID}`]: TX[l].title }));

  /* ---------- pulse from taps: median of the last intervals, rejected if too scattered */
  function Pulse() {
    let taps = [];
    return {
      tap(now) {
        if (taps.length && now - taps[taps.length - 1] > 2.4) taps = []; // a pause starts a new series
        taps.push(now);
        if (taps.length > 12) taps.shift();
      },
      read() {
        const iv = [];
        for (let i = 1; i < taps.length; i++) { const d = taps[i] - taps[i - 1]; if (d >= 0.33 && d <= 1.6) iv.push(d); }
        if (iv.length < 5) return { n: iv.length, bpm: 0, even: true };
        const s = iv.slice(-8).sort((a, b) => a - b);
        const m = s[Math.floor(s.length / 2)];
        const dev = s.reduce((a, d) => a + Math.abs(d - m), 0) / s.length / m;
        return { n: iv.length, bpm: Math.round(60 / m), even: dev < 0.25 };
      },
      reset() { taps = []; },
    };
  }

  /* ---------- the glass of the screen: drops from wet fingers; they freeze into beads, then dry */
  function Glass(cv) {
    const g = cv.getContext("2d");
    const drops = [];
    let w = 0, h = 0, cold = 0, dry = 0;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = innerWidth; h = innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    addEventListener("resize", fit);
    return {
      // a wet fingertip: one bigger drop and a few tiny satellites around it
      touch(x, y) {
        const r0 = 3.2 + Math.random() * 2.2;
        drops.push({ x, y, r: r0, r0, vy: 0, stick: 0.6 + Math.random() * 1.4, ice: 0, seed: Math.random() * 6.28 });
        const n = 2 + Math.floor(Math.random() * 4);
        for (let i = 0; i < n; i++) {
          const a = Math.random() * 6.28, d = r0 * (1.6 + Math.random() * 2.6), r = 0.8 + Math.random() * 1.4;
          drops.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r, r0: r, vy: 0, stick: 9, ice: 0, seed: Math.random() * 6.28 });
        }
        if (drops.length > 140) drops.splice(0, drops.length - 140);
      },
      setCold(k) { cold = k; },
      setDry(k) { dry = k; },
      step(dt) {
        g.clearRect(0, 0, w, h);
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          d.ice = clamp01(d.ice + dt * (cold > 0.5 ? 0.35 : -0.25));
          if (d.ice < 0.4) {
            // liquid: a big drop beats the glass and runs a little
            d.stick -= dt;
            if (d.r > 4.2 && d.stick < 0) d.vy = Math.min(70, d.vy + dt * 40); else d.vy *= Math.exp(-dt * 4);
            d.y += d.vy * dt;
          } else d.vy = 0;
          // drying: slowly while it is cold, faster as the skin warms
          d.r -= dt * (0.004 + dry * 0.05) * (1 + 1.6 / d.r0);
          if (d.r < 0.45 || d.y > h + 8) { drops.splice(i, 1); continue; }
          const a = clamp01(d.r / d.r0 * 1.4) * 0.95;
          const r = d.r, ry = r * (1 + Math.min(0.3, d.vy / 200));
          if (d.ice > 0.02) {
            // a frozen bead: milky, faceted, with a hard cold glint
            const k = d.ice;
            g.fillStyle = `rgba(226,238,250,${(0.10 + 0.22 * k) * a})`;
            g.beginPath();
            for (let s = 0; s < 6; s++) { const an = d.seed + (s / 6) * 6.283; const rr = r * (0.92 + 0.12 * Math.sin(an * 3 + d.seed)); s ? g.lineTo(d.x + Math.cos(an) * rr, d.y + Math.sin(an) * rr) : g.moveTo(d.x + Math.cos(an) * rr, d.y + Math.sin(an) * rr); }
            g.closePath(); g.fill();
            g.strokeStyle = `rgba(255,255,255,${0.22 * k * a})`;
            g.lineWidth = 0.6;
            g.stroke();
          }
          if (d.ice < 0.98) {
            const l = (1 - d.ice) * a;
            // a liquid lens: dark rim below (it inverts the bright sky), bright highlight above-left
            g.fillStyle = `rgba(18,28,40,${0.22 * l})`;
            g.beginPath(); g.ellipse(d.x, d.y + ry * 0.22, r, ry, 0, 0, Math.PI * 2); g.fill();
            g.fillStyle = `rgba(235,242,250,${0.15 * l})`;
            g.beginPath(); g.ellipse(d.x, d.y, r * 0.86, ry * 0.86, 0, 0, Math.PI * 2); g.fill();
          }
          g.fillStyle = `rgba(255,255,255,${0.6 * a})`;
          g.beginPath(); g.arc(d.x - r * 0.32, d.y - ry * 0.38, Math.max(0.45, r * 0.22), 0, Math.PI * 2); g.fill();
        }
      },
      count: () => drops.length,
      destroy() { removeEventListener("resize", fit); g.clearRect(0, 0, w, h); },
    };
  }

  /* ---------- sound: a crystal of ice (inharmonic, glassy, quiet) */
  function crystal(AC, base = 1760, gain = 0.014) {
    try {
      const c = AC.getContext && AC.getContext();
      if (!c) return;
      const now = c.currentTime + 0.01;
      const out = c.createGain();
      out.gain.value = gain;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 7200;
      out.connect(lp); lp.connect(c.destination);
      // a little room: one soft echo
      const dl = c.createDelay(); dl.delayTime.value = 0.19;
      const fb = c.createGain(); fb.gain.value = 0.28;
      lp.connect(dl); dl.connect(fb); fb.connect(c.destination);
      [[1, 1, 2.2], [2.76, 0.42, 1.3], [5.4, 0.2, 0.8], [8.93, 0.09, 0.5]].forEach(([r, a, dec]) => {
        const o = c.createOscillator();
        o.type = "sine";
        o.frequency.value = base * r * (1 + (Math.random() - 0.5) * 0.004);
        const gg = c.createGain();
        gg.gain.setValueAtTime(0, now);
        gg.gain.linearRampToValueAtTime(a, now + 0.004);
        gg.gain.exponentialRampToValueAtTime(0.0001, now + dec);
        o.connect(gg); gg.connect(out);
        o.start(now); o.stop(now + dec + 0.05);
      });
    } catch (_) {}
  }

  const CSS = `
  .cold-glass { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 2; }
  .rite-cold .cold-frost { z-index: 2; }
  .cold-center { position: absolute; left: 0; right: 0; text-align: center; pointer-events: none; z-index: 3; padding: 0 22px; }
  .cold-word { font-family: var(--serif); font-size: clamp(40px, 12vw, 64px); font-weight: 400; letter-spacing: .01em; line-height: 1.05; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.1em; }
  .cold-sub { margin-top: 10px; font-size: 16px; line-height: 1.35; color: var(--ink-soft); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .cold-hint { margin-top: 8px; font-size: 13.5px; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); min-height: 1.4em; }
  .cold-bpm { margin-top: 14px; font-family: var(--serif); font-size: 22px; color: var(--ink); text-shadow: var(--shadow-text); min-height: 1.3em; opacity: .9; }
  .cold-line { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 26px;
    font-family: var(--serif); font-size: 19px; line-height: 1.35; color: var(--ink); text-shadow: var(--shadow-text); }
  .cold-line.small { font-family: inherit; font-size: 14.5px; color: var(--ink-soft); }
  .cold-line.safe { font-family: inherit; font-size: 13px; line-height: 1.4; color: var(--ink-faint, rgba(244,248,251,.62)); }
  .cold-line.way { font-family: inherit; font-size: 15px; color: var(--ink-soft); }
  .cold-line.way button { pointer-events: auto; background: none; border: 0; padding: 6px 4px; margin: 0 2px; font: inherit; font-family: var(--serif); font-size: 19px;
    color: var(--ink-faint, rgba(244,248,251,.55)); text-shadow: var(--shadow-text); cursor: pointer; text-decoration: none; transition: color .4s; }
  .cold-line.way button.on { color: var(--ink); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 5px; }
  .rite-cold .cold-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
  .rite-cold .cold-kick { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint, rgba(244,248,251,.6)); text-shadow: var(--shadow-text); }
  .rite-cold .cold-foot { position: absolute; left: 0; right: 0; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 4; display: flex; justify-content: center; gap: 14px; align-items: flex-end; pointer-events: none; }
  .rite-cold .cold-foot > * { pointer-events: auto; }`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n.riteText(ID, TX, lang);
    const history = ls.get("dsm_cold_v1", []);
    const cfg = Object.assign({ mode: "face", seen: false }, ls.get("dsm_cold_cfg", {}));
    const inProgram = Boolean(ctx.stepSec);
    // time plan: the original is 15 + 45 + 60 + 15 s; a program step squeezes or stretches cold and after
    const plan = (() => {
      const pulse = inProgram ? 12 : 20, exit = 12;
      if (!ctx.stepSec) return { pulse, cold: 45, after: 60, exit };
      const avail = Math.max(50, ctx.stepSec - pulse - exit - 6);
      const cold = clamp(avail * 0.43, 25, 60);
      return { pulse, cold, after: avail - cold, exit };
    })();
    let alive = true, ended = false, phase = "open", e = 0, pe = 0, mark = 0, look = -1;
    let holdAt = null, holdXY = null, before = 0, after = 0, coldSec = 0;
    const pulse = Pulse();
    const offs = [];
    const chop0 = W.params.chopT != null ? W.params.chopT : W.params.chop;

    if (!document.getElementById("cold-css")) {
      const st = document.createElement("style");
      st.id = "cold-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    scr.classList.add("rite", "rite-cold");
    scr.insertAdjacentHTML("beforeend", `
      <div class="cold-top layer">
        <div class="cold-kick">${esc(ctx.kicker || "")}</div>
        <button class="rite-x" type="button" aria-label="${esc(t("run.end"))}">✕</button>
      </div>
      <div class="cold-center"><div class="cold-word"></div><div class="cold-sub"></div><div class="cold-hint"></div><div class="cold-bpm"></div></div>
      <div class="cold-foot"></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { word: $(".cold-word"), sub: $(".cold-sub"), hint: $(".cold-hint"), bpm: $(".cold-bpm"), center: $(".cold-center"), foot: $(".cold-foot") };
    $(".rite-x").addEventListener("click", () => end(false));

    // ice over the screen glass, and the drops from wet fingers
    const frostCv = document.createElement("canvas");
    frostCv.className = "rite-frost cold-frost";
    document.body.appendChild(frostCv);
    const frost = new window.DSMFrost.Frost(frostCv);
    frostCv.style.opacity = "0";
    const glassCv = document.createElement("canvas");
    glassCv.className = "cold-glass";
    document.body.appendChild(glassCv);
    const glass = Glass(glassCv);
    offs.push(() => { frost.destroy(); frostCv.remove(); glass.destroy(); glassCv.remove(); });

    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); return id; };
    const soundOn = () => ctx.soundOn() && AC;
    const placeCenter = () => { ui.center.style.top = `${Math.max(64, Math.min(innerHeight * 0.2, W.horizonY() - 160))}px`; };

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
    // the number changes with every beat: once it is there, it just changes in place
    function setBpm(txt) {
      if (txt && ui.bpm.textContent && !ui.bpm.querySelector("span")) { ui.bpm.textContent = txt; ui.bpm.dataset.t = txt; }
      else surface(ui.bpm, txt);
    }
    function blowAll(els) {
      return Promise.all(els.filter((el) => el && el.textContent).map((el) => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }) : Promise.resolve()))).then(() => {
        els.forEach((el) => { if (el) { el.textContent = ""; el.dataset.t = ""; el.style.opacity = ""; } });
      });
    }
    function rise(html, o = {}) {
      const el = document.createElement("div");
      el.className = `cold-line ${o.cls || ""}`;
      if (o.html) el.innerHTML = html; else el.textContent = html;
      el.style.top = `${o.y}px`;
      document.body.appendChild(el);
      const wp = W.screenToWater(innerWidth / 2, Math.max(W.horizonY() + 40, innerHeight * 0.5));
      if (wp && o.ripple !== false) W.ripple(wp[0], wp[1], 0.45);
      if (el.animate) el.animate([{ opacity: 0, transform: "translateY(22px)", filter: "blur(6px)" }, { opacity: 1, transform: "translateY(0)", filter: "blur(0)" }], { duration: 1100, easing: "cubic-bezier(.2,.7,.2,1)" });
      offs.push(() => el.remove());
      return el;
    }
    function stone(label, fn, o = {}) {
      const el = ctx.stoneEl({ seed: o.seed || 820 + label.length, w: o.w || 150, h: o.h || 84, mineral: o.mineral || "jade", label, cls: o.cls || "main", fs: o.fs || 16 });
      if (!o.keep) ui.foot.innerHTML = "";
      ui.foot.appendChild(el);
      ctx.liveStone(el, fn, { delay: o.delay || 0 });
      return el;
    }
    const clearStones = () => { ui.foot.innerHTML = ""; };

    /* ---------- the heart under the water: one place in front of you, a ring per beat */
    function heartAt() { return W.screenToWater(innerWidth / 2, Math.max(W.horizonY() + 30, innerHeight * 0.72)); }
    function beat() {
      const wp = heartAt();
      if (wp) W.ripple(wp[0], wp[1], 0.75);
      if (soundOn() && AC.playStone) {
        AC.playStone({ size: 1, ring: 0, soft: 1, gain: 0.05 });
        later(0.15, () => AC.playStone({ size: 0.85, ring: 0, soft: 1, gain: 0.03 }));
      }
      SN.haptic("light");
    }

    /* ---------- flow */
    let openEls = [];
    function openRite() {
      placeCenter();
      const lines = !cfg.seen && !inProgram ? T.open : T.openShort;
      const every = 2.4;
      let y = Math.max(74, Math.min(innerHeight * 0.15, W.horizonY() - 130));
      const put = (txt, o) => {
        const el = rise(txt, { ...o, y });
        openEls.push(el);
        y += el.getBoundingClientRect().height + 14;
        return el;
      };
      lines.forEach((l, i) => later(0.3 + i * every, () => put(l, { cls: i === 0 ? "" : "small" })));
      const tWay = 0.3 + lines.length * every;
      later(tWay, () => {
        const way = put(`${esc(T.way)} <button type="button" data-m="face">${esc(T.face)}</button> · <button type="button" data-m="wrists">${esc(T.wrists)}</button>`, { html: true, cls: "way", ripple: false });
        const paint = () => way.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.m === cfg.mode));
        paint();
        way.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
          cfg.mode = b.dataset.m;
          paint();
          SN.haptic("select");
          if (soundOn()) crystal(AC, cfg.mode === "face" ? 1760 : 1480, 0.008);
        }));
      });
      later(tWay + 1.0, () => put(T.safety, { cls: "safe", ripple: false }));
      later(Math.min(tWay + 1.6, inProgram ? 2.6 : 99), () => {
        stone(T.begin, () => {
          clearStones();
          cfg.seen = true;
          ls.set("dsm_cold_cfg", cfg);
          openEls.forEach((el, i) => setTimeout(() => (window.DSMWind ? window.DSMWind.blowAway(el, { dir: 1 }).then(() => el.remove()) : el.remove()), i * 110));
          openEls = [];
          later(0.9, startPulse);
        }, { mineral: "jade" });
      });
      if (soundOn() && AC.playBreath) later(0.6, () => AC.playBreath({ inhale: false, dur: 4.5, level: 0.3, warmth: 0.6 }));
    }

    function startPulse() {
      phase = "pulse"; pe = 0;
      pulse.reset();
      placeCenter();
      surface(ui.word, T.pulse);
      later(0.5, () => surface(ui.sub, T.pulseSub));
      later(1.1, () => surface(ui.hint, T.pulseHint));
      W.set("chop", Math.min(chop0, 0.16));
      later(0.6, () => stone(T.skip, () => { clearStones(); before = 0; startCold(); }, { mineral: "slate", w: 120, h: 66, cls: "small", fs: 13.5 }));
    }

    function startCold() {
      if (phase === "cold") return;
      phase = "cold"; pe = 0; mark = 0;
      clearStones();
      blowAll([ui.word, ui.sub, ui.hint, ui.bpm]).then(() => {
        if (!alive || phase !== "cold") return;
        placeCenter();
        surface(ui.word, T.cold);
        later(0.4, () => surface(ui.sub, T.steps[cfg.mode][0]));
      });
      frost.start();
      frostCv.style.transition = "opacity 2.5s ease";
      frostCv.style.opacity = "1";
      glass.setCold(1);
      AMB.duck(0.78);
      if (soundOn()) { crystal(AC, 1760, 0.016); later(0.32, () => crystal(AC, 2349, 0.009)); }
      SN.haptic("medium");
    }
    function coldMark(i) {
      const steps = T.steps[cfg.mode];
      surface(ui.sub, steps[i % steps.length]);
      if (soundOn()) crystal(AC, i % 2 ? 1976 : 1760, 0.011);
      SN.haptic("soft");
    }
    function endCold(x, y) {
      if (phase !== "cold") return;
      phase = "turn";
      coldSec = Math.round(pe);
      holdAt = null;
      if (x != null) frost.crack(x, y); else frost.active = false;
      glass.setCold(0);
      if (soundOn()) { crystal(AC, 1568, 0.014); later(0.42, () => crystal(AC, 1175, 0.012)); }
      SN.haptic("success");
      surface(ui.hint, "");
      surface(ui.sub, T.stopCold);
      later(2.6, startAfter);
    }

    function startAfter() {
      phase = "after"; pe = 0; look = -1;
      pulse.reset();
      AMB.duck(0.5);
      frostCv.style.transition = "none";
      blowAll([ui.word, ui.sub, ui.hint]).then(() => {
        if (!alive || phase !== "after") return;
        placeCenter();
        surface(ui.word, T.after);
      });
    }

    function closing() {
      if (phase === "exit") return;
      phase = "exit"; pe = 0;
      const r = pulse.read();
      if (r.bpm && r.even) after = r.bpm;
      blowAll([ui.word, ui.sub, ui.hint, ui.bpm]).then(() => {
        if (!alive) return;
        placeCenter();
        surface(ui.word, T.open2);
        later(0.8, () => surface(ui.sub, T.breathe));
      });
      later(1.6, () => {
        if (soundOn() && AC.playBreath) { AC.playBreath({ inhale: true, dur: 4, level: 0.38 }); later(4.2, () => AC.playBreath({ inhale: false, dur: 6, level: 0.36 })); }
        SN.breathPulse && SN.breathPulse("in", 4);
      });
      later(Math.max(8, plan.exit - 2), () => {
        const prev = history.length ? history[history.length - 1] : null;
        history.push({ at: Date.now(), mode: cfg.mode, before, after, cold: coldSec });
        ls.set("dsm_cold_v1", history.slice(-30));
        if (ctx.track) ctx.track("holod_done", { mode: cfg.mode, before, after, cold: coldSec });
        blowAll([ui.word, ui.sub]).then(() => {
          if (!alive) return;
          if (before && after) { surface(ui.word, `${before} → ${after}`); surface(ui.sub, T.res); }
          else if (after) { surface(ui.word, String(after)); surface(ui.sub, T.resAfter); }
          else { surface(ui.word, T.calm); surface(ui.sub, T.calmSub); }
          if (after) later(1.0, () => surface(ui.hint, before && after > before ? T.note : prev ? T.last(prev.before, prev.after) : ""));
          later(1.2, () => stone(ctx.doneLabel || T.done, () => end(true), { mineral: "jade" }));
        });
      });
    }

    /* ---------- touch anywhere on the water: the pulse, wet drops, a long touch to end the cold */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".cold-top, .cold-foot, .stone, button, a, input");
    function tapAt(x, y, wet) {
      if (phase === "pulse" || phase === "after") {
        pulse.tap(performance.now() / 1000);
        beat();
        const r = pulse.read();
        if (r.bpm) setBpm(r.even ? T.bpm(r.bpm) : "");
        if (r.bpm && !r.even) surface(ui.hint, T.uneven);
        if (phase === "pulse" && r.bpm && r.even && r.n >= 7) { before = r.bpm; later(2.8, startCold); phase = "pulse-done"; }
      } else if (phase === "cold") {
        const wp = W.screenToWater(x, Math.max(y, W.horizonY() + 14));
        if (wp) W.ripple(wp[0], wp[1], 0.3);
        SN.haptic("soft");
      }
      if (wet && (phase === "cold" || phase === "after" || phase === "turn")) glass.touch(x, y);
    }
    const down = (ev) => {
      if (!alive || skip(ev)) return;
      tapAt(ev.clientX, ev.clientY, true);
      if (phase === "cold") { holdAt = performance.now() / 1000; holdXY = [ev.clientX, ev.clientY]; }
    };
    const up = () => { holdAt = null; };
    const key = (ev) => {
      if (ev.code === "Space" || ev.key === " " || ev.key === "Enter") {
        if (phase === "pulse" || phase === "after" || phase === "cold") { ev.preventDefault(); tapAt(innerWidth / 2, innerHeight * 0.7, false); }
      }
    };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", up, true);
    window.addEventListener("keydown", key);
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
      window.removeEventListener("keydown", key);
      document.documentElement.dataset.riteTap = "";
    });

    /* ---------- frame: the world cools with the skin and warms as it dries */
    const day = () => (W.daylight ? W.daylight() : 0.6);
    const loop = (dt) => {
      if (!alive) return;
      dt = Math.min(dt, 0.1);
      e += dt; pe += dt;
      ctx.addTime(dt);
      frost.step(dt);
      glass.step(dt);
      if (phase === "pulse") {
        if (pe > 8 && pulse.read().n === 0 && ui.hint.dataset.t !== T.pulseNone) surface(ui.hint, T.pulseNone);
        if (pe > plan.pulse) { const r = pulse.read(); before = r.bpm && r.even ? r.bpm : 0; startCold(); }
      } else if (phase === "cold") {
        const u = clamp01(pe / plan.cold);
        const k = clamp01(pe / 10); // the first seconds: the world catches the cold
        W.set("chop", lerp(Math.min(chop0, 0.16), 0.008, k));
        W.set("wind", lerp(0.2, 0, k));
        W.set("rain", 0);
        W.set("tint", [0.8, 0.92, 1.14, 0.14 + 0.34 * k]);
        W.set("mist", 0.12 + 0.3 * k);
        W.set("snow", pe > 5 ? Math.min(0.4, (pe - 5) / 25) : 0);
        W.set("orb", [0, 0.7, 12, 0.07]);
        W.set("orbCol", [0.85, 0.92, 1, 0.25 + (1 - day()) * 0.2]);
        const every = plan.cold / 3;
        if (pe >= every * (mark + 1) && mark < 2) { mark++; coldMark(mark); }
        const minCold = Math.min(20, plan.cold * 0.45);
        if (pe > minCold && ui.hint.dataset.t !== T.enough) surface(ui.hint, T.enough);
        if (holdAt != null && pe > minCold && performance.now() / 1000 - holdAt > 1.0) endCold(holdXY[0], holdXY[1]);
        else if (u >= 1) endCold();
      } else if (phase === "after") {
        const u = clamp01(pe / plan.after);
        // the skin dries: frost fades and softens, drops evaporate, the light warms
        frostCv.style.opacity = String(1 - Math.pow(u, 0.8));
        frostCv.style.filter = `blur(${(u * 4).toFixed(2)}px)`;
        glass.setDry(u);
        W.set("tint", [lerp(0.8, 1.12, u), lerp(0.92, 1.02, u), lerp(1.14, 0.88, u), lerp(0.48, 0.16, u)]);
        W.set("mist", lerp(0.42, 0.12, u));
        W.set("snow", Math.max(0, 0.4 * (1 - u * 2.5)));
        W.set("chop", lerp(0.008, 0.05, u));
        W.set("orb", [0, lerp(0.7, 1.0, u), lerp(12, 9, u), lerp(0.07, 0.22, u)]);
        W.set("orbCol", [1, lerp(0.92, 0.84, u), lerp(1, 0.6, u), lerp(0.3, 0.9 + day() * 0.4, u)]);
        const L = T.look[cfg.mode];
        const li = Math.min(L.length - 1, Math.floor(u * L.length * 1.05));
        if (li !== look) { look = li; surface(ui.sub, L[li]); }
        if (u >= 1) closing();
      } else if (phase === "exit") {
        glass.setDry(1.4);
        W.set("chop", 0.05);
        W.set("snow", 0);
      }
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- the end: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      document.querySelectorAll(".cold-line").forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("chop", chop0);
      W.set("snow", 0);
      W.set("tint", [1, 1, 1, 0]);
      W.set("orbCol", [1, 0.86, 0.66, 0]);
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
