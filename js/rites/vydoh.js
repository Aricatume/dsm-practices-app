/* Rite: a long exhale (catalog: vydoh-dlinnee) — «Прибой у ног» / "The surf at your feet".
 * You sit at the very edge of the water. The near shore is wet sand with a few pebbles, and the breath is the surf:
 *   inhale  — a thin sheet of water runs up the sand towards you, foam lace at its front (it comes to you)
 *   exhale  — the backwash: the water slides back, slowly, much longer than it came, pebbles rattle in it,
 *             the lace thins to single bubbles and the last film drains — "the tail of the exhale" the
 *             catalogue asks you to listen for is literally the last bubbles going quiet on the sand
 *   no pause — the next wave comes as soon as the sand is bare (the technique has no holds)
 * Your rhythm, not a metronome: a finger on the water while you inhale brings the wave on YOUR inhale,
 * lifting it lets the water go — and the backwash takes ×1.5…×2 of that inhale. No finger: the waves come by
 * themselves at 4:6, later 4:7 / 4:8. If the sand isn't bare yet when you press, the wave still comes
 * (never punished), the water just says once "let it drain to the end"; three short ones in a row and the
 * exhale gets shorter by itself.
 * Every inhale leaves a swash mark on the sand — a thin line of foam at its highest reach — so the shore
 * keeps the record of your breaths, and over the session the tide goes out: each backwash reaches further,
 * the wind drops, the lake calms. Real time of day, real light.
 * With eyes closed: the surf is heard (swash in, a long rattling backwash) and felt (pebble ticks thinning out
 * as the water drains). Distinct from the other breath stories: 4-7-8 = night and glass, box = four stones,
 * sigh = mist; here = the shoreline, the length of the exhale made visible as water draining over sand.
 * Texts: ru/en in full, uk/es/fr/de/th/vi hand-written; others fall back to English. */
(function () {
  "use strict";
  const ID = "vydoh-dlinnee";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const OUTS = [6, 7, 8];
  const IN = 4; // the led inhale, in seconds ("на 4 счёта")

  const TX = {
    ru: {
      kicker: "дыхание · торможение", title: "Выдох длиннее вдоха", sub: "прибой у твоих ног", scroll: "листай вниз",
      v1: "Сядь, встань или ляг. Пусть ничего не давит на живот и грудь.",
      v2: "Вдох — волна набегает к тебе. Выдох — вода уходит обратно по песку, медленно, дольше, чем шла. Без пауз.",
      v3: "Держи палец на воде, пока вдыхаешь, — волна придёт на твой вдох. Отпустил — выдыхаешь, а вода уходит в полтора-два раза дольше.",
      v4: "Можно без пальца: волны пойдут сами. Слушай хвост выдоха — последние пузырьки пены на песке.",
      safe: "Не выдувай силой: воздух выходит сам. Закружится голова — подыши обычно.",
      tap: "Коснись выделенного слова, чтобы его поменять.",
      outLead: "выдох до", out: "{n} счётов", eyesLead: "глаза", eyes_open: "открыты", eyes_closed: "закрыты",
      last: "в прошлый раз: {when} · {n} · выдох ×{r}",
      noise: "Насколько неспокойна вода внутри сейчас?", ready: "Когда будешь готов — коснись камня.", start: "Начать",
      enter1: "сядь удобно, ничего не давит", enter2: "один обычный вдох и выдох — как дышится сейчас?", enter3: "вода подходит к ногам",
      inhale: "вдох", exhale: "выдох",
      g_in: "носом — волна идёт к тебе", g_out: "медленно — вода уходит по песку",
      touch: "держи палец на воде, пока вдыхаешь, — волна пойдёт за тобой", lead: "волны снова идут сами",
      nopause: "без паузы — сразу новая волна", tail: "слушай хвост выдоха — где пена затихает совсем",
      attn: "внимание — на конце выдоха, не на вдохе", nose: "носом или ртом — какой выдох ровнее?",
      back: "унесло в мысли — вернись с новой волной", palms: "пульс и ладони — теплее? тяжелее?",
      early: "не спеши — дай воде уйти до конца", longer: "выдох длиннее · {n}", shorter: "выдох короче · {n}", resume: "начнём с новой волны",
      free1: "отпусти счёт — дыши как удобно", free2: "один обычный вдох… медленный выдох", free3: "что сейчас в теле?",
      ebb: "отлив · на песке — следы твоих выдохов", sum: "вдох ≈ {a} с · выдох ≈ {b} с · ×{r}", done: "готово",
      today: "сегодня, {t}", yesterday: "вчера, {t}", ratio: "4 : {n}",
    },
    en: {
      kicker: "breath · slowing down", title: "Exhale longer than inhale", sub: "the surf at your feet", scroll: "scroll down",
      v1: "Sit, stand or lie down. Let nothing press on your belly or chest.",
      v2: "Inhale — a wave runs up to you. Exhale — the water slides back over the sand, slowly, longer than it came. No pauses.",
      v3: "Keep a finger on the water while you breathe in — the wave comes on your inhale. Lift it and breathe out — the water takes one and a half to two times as long to leave.",
      v4: "No finger is fine too: the waves will come by themselves. Listen to the tail of the exhale — the last bubbles of foam on the sand.",
      safe: "Don't blow it out: the air leaves on its own. If you feel dizzy, just breathe normally.",
      tap: "Touch a highlighted word to change it.",
      outLead: "exhale up to", out: "{n} counts", eyesLead: "eyes", eyes_open: "open", eyes_closed: "closed",
      last: "last time: {when} · {n} · exhale ×{r}",
      noise: "How restless is the water inside right now?", ready: "When you're ready, touch the stone.", start: "Begin",
      enter1: "settle in, nothing pressing", enter2: "one ordinary breath in and out — how does it breathe now?", enter3: "the water comes up to your feet",
      inhale: "in", exhale: "out",
      g_in: "through the nose — the wave comes to you", g_out: "slowly — the water slides back over the sand",
      touch: "keep a finger on the water while you breathe in — the wave will follow you", lead: "the waves come by themselves again",
      nopause: "no pause — the next wave right away", tail: "listen to the tail of the exhale — where the foam goes quiet",
      attn: "attention on the end of the exhale, not the inhale", nose: "nose or mouth — which exhale is smoother?",
      back: "drifted off? come back with the next wave", palms: "pulse and palms — warmer? heavier?",
      early: "no hurry — let the water drain to the end", longer: "longer exhale · {n}", shorter: "shorter exhale · {n}", resume: "let's start with a new wave",
      free1: "let the count go — breathe as you like", free2: "one ordinary breath in… a slow breath out", free3: "what is there in the body now?",
      ebb: "low tide · the sand keeps the marks of your exhales", sum: "in ≈ {a} s · out ≈ {b} s · ×{r}", done: "done",
      today: "today, {t}", yesterday: "yesterday, {t}", ratio: "4 : {n}",
    },
    uk: {
      kicker: "дихання · гальмування", title: "Видих довший за вдих", sub: "прибій біля твоїх ніг", scroll: "гортай униз",
      v1: "Сядь, стань або ляж. Нехай ніщо не тисне на живіт і груди.",
      v2: "Вдих — хвиля набігає до тебе. Видих — вода йде назад по піску, повільно, довше, ніж ішла. Без пауз.",
      v3: "Тримай палець на воді, поки вдихаєш, — хвиля прийде на твій вдих. Відпустив — видихаєш, а вода йде в півтора-два рази довше.",
      v4: "Можна без пальця: хвилі підуть самі. Слухай хвіст видиху — останні бульбашки піни на піску.",
      safe: "Не видувай силою: повітря виходить саме. Запаморочиться голова — подихай звичайно.",
      tap: "Торкнися виділеного слова, щоб його змінити.",
      outLead: "видих до", out: "{n} рахунків", eyesLead: "очі", eyes_open: "розплющені", eyes_closed: "заплющені",
      last: "минулого разу: {when} · {n} · видих ×{r}",
      noise: "Наскільки неспокійна вода всередині зараз?", ready: "Коли будеш готовий — торкнися каменя.", start: "Почати",
      enter1: "влаштуйся зручно, ніщо не тисне", enter2: "один звичайний вдих і видих — як дихається зараз?", enter3: "вода підходить до ніг",
      inhale: "вдих", exhale: "видих",
      g_in: "носом — хвиля йде до тебе", g_out: "повільно — вода йде по піску",
      touch: "тримай палець на воді, поки вдихаєш, — хвиля піде за тобою", lead: "хвилі знову йдуть самі",
      nopause: "без паузи — одразу нова хвиля", tail: "слухай хвіст видиху — де піна затихає зовсім",
      attn: "увага — на кінці видиху, не на вдиху", nose: "носом чи ротом — який видих рівніший?",
      back: "понесло в думки — повернись з новою хвилею", palms: "пульс і долоні — тепліші? важчі?",
      early: "не поспішай — дай воді піти до кінця", longer: "видих довший · {n}", shorter: "видих коротший · {n}", resume: "почнемо з нової хвилі",
      free1: "відпусти рахунок — дихай як зручно", free2: "один звичайний вдих… повільний видих", free3: "що зараз у тілі?",
      ebb: "відплив · на піску — сліди твоїх видихів", sum: "вдих ≈ {a} с · видих ≈ {b} с · ×{r}", done: "готово",
      today: "сьогодні, {t}", yesterday: "учора, {t}", ratio: "4 : {n}",
    },
    es: {
      kicker: "respiración · frenar", title: "Exhalar más largo que inhalar", sub: "la orilla a tus pies", scroll: "desliza hacia abajo",
      v1: "Siéntate, ponte de pie o túmbate. Que nada apriete el vientre ni el pecho.",
      v2: "Inhalas — una ola sube hacia ti. Exhalas — el agua vuelve por la arena, despacio, más de lo que tardó en llegar. Sin pausas.",
      v3: "Deja un dedo en el agua mientras inhalas: la ola llega con tu inhalación. Lo levantas y exhalas: el agua tarda una vez y media o el doble en irse.",
      v4: "También sin dedo: las olas vendrán solas. Escucha la cola de la exhalación: las últimas burbujas de espuma en la arena.",
      safe: "No soples a la fuerza: el aire sale solo. Si te mareas, respira con normalidad.",
      tap: "Toca una palabra resaltada para cambiarla.",
      outLead: "exhalar hasta", out: "{n} tiempos", eyesLead: "ojos", eyes_open: "abiertos", eyes_closed: "cerrados",
      last: "la última vez: {when} · {n} · exhalación ×{r}",
      noise: "¿Qué tan inquieta está el agua por dentro ahora?", ready: "Cuando estés listo, toca la piedra.", start: "Empezar",
      enter1: "acomódate, que nada apriete", enter2: "una respiración normal — ¿cómo respiras ahora?", enter3: "el agua llega a tus pies",
      inhale: "inhala", exhale: "exhala",
      g_in: "por la nariz — la ola viene a ti", g_out: "despacio — el agua vuelve por la arena",
      touch: "deja un dedo en el agua mientras inhalas — la ola te seguirá", lead: "las olas vuelven a venir solas",
      nopause: "sin pausa — enseguida otra ola", tail: "escucha la cola de la exhalación — donde la espuma calla",
      attn: "la atención en el final de la exhalación, no en la inhalación", nose: "¿nariz o boca? ¿qué exhalación es más pareja?",
      back: "¿te fuiste? vuelve con la próxima ola", palms: "pulso y palmas — ¿más calientes? ¿más pesadas?",
      early: "sin prisa — deja que el agua se vaya del todo", longer: "exhalación más larga · {n}", shorter: "exhalación más corta · {n}", resume: "empecemos con una ola nueva",
      free1: "suelta la cuenta — respira como quieras", free2: "una inhalación normal… una exhalación lenta", free3: "¿qué hay ahora en el cuerpo?",
      ebb: "marea baja · la arena guarda las huellas de tus exhalaciones", sum: "inhala ≈ {a} s · exhala ≈ {b} s · ×{r}", done: "listo",
      today: "hoy, {t}", yesterday: "ayer, {t}", ratio: "4 : {n}",
    },
    fr: {
      kicker: "souffle · ralentir", title: "Expirer plus long qu'inspirer", sub: "le ressac à tes pieds", scroll: "fais défiler",
      v1: "Assis, debout ou allongé. Que rien ne serre le ventre ni la poitrine.",
      v2: "Inspire — une vague monte vers toi. Expire — l'eau redescend sur le sable, lentement, plus longtemps qu'elle n'est venue. Sans pause.",
      v3: "Garde un doigt sur l'eau pendant l'inspiration : la vague vient avec ton souffle. Lève-le et expire : l'eau met une fois et demie à deux fois plus de temps à repartir.",
      v4: "Sans doigt, c'est bien aussi : les vagues viendront seules. Écoute la fin de l'expiration — les dernières bulles d'écume sur le sable.",
      safe: "Ne souffle pas de force : l'air sort tout seul. Si la tête tourne, respire normalement.",
      tap: "Touche un mot souligné pour le changer.",
      outLead: "expirer jusqu'à", out: "{n} temps", eyesLead: "yeux", eyes_open: "ouverts", eyes_closed: "fermés",
      last: "la dernière fois : {when} · {n} · expiration ×{r}",
      noise: "À quel point l'eau intérieure est-elle agitée maintenant ?", ready: "Quand tu es prêt, touche la pierre.", start: "Commencer",
      enter1: "installe-toi, rien ne serre", enter2: "un souffle ordinaire — comment ça respire ?", enter3: "l'eau vient jusqu'à tes pieds",
      inhale: "inspire", exhale: "expire",
      g_in: "par le nez — la vague vient vers toi", g_out: "lentement — l'eau repart sur le sable",
      touch: "garde un doigt sur l'eau pendant l'inspiration — la vague te suivra", lead: "les vagues reviennent seules",
      nopause: "sans pause — tout de suite une nouvelle vague", tail: "écoute la fin de l'expiration — là où l'écume se tait",
      attn: "l'attention sur la fin de l'expiration, pas sur l'inspiration", nose: "nez ou bouche — quelle expiration est plus égale ?",
      back: "parti ailleurs ? reviens avec la vague suivante", palms: "pouls et paumes — plus chaudes ? plus lourdes ?",
      early: "sans hâte — laisse l'eau repartir jusqu'au bout", longer: "expiration plus longue · {n}", shorter: "expiration plus courte · {n}", resume: "on reprend avec une nouvelle vague",
      free1: "lâche le compte — respire comme tu veux", free2: "une inspiration ordinaire… une expiration lente", free3: "qu'y a-t-il dans le corps maintenant ?",
      ebb: "marée basse · le sable garde les traces de tes expirations", sum: "inspire ≈ {a} s · expire ≈ {b} s · ×{r}", done: "terminé",
      today: "aujourd'hui, {t}", yesterday: "hier, {t}", ratio: "4 : {n}",
    },
    de: {
      kicker: "Atem · zur Ruhe kommen", title: "Ausatmen länger als Einatmen", sub: "die Brandung zu deinen Füßen", scroll: "nach unten wischen",
      v1: "Sitz, steh oder leg dich hin. Nichts soll auf Bauch oder Brust drücken.",
      v2: "Einatmen — eine Welle läuft zu dir herauf. Ausatmen — das Wasser gleitet über den Sand zurück, langsam, länger als es kam. Ohne Pausen.",
      v3: "Lass beim Einatmen einen Finger auf dem Wasser — die Welle kommt mit deinem Atem. Heb ihn und atme aus — das Wasser braucht anderthalb- bis zweimal so lange zurück.",
      v4: "Ohne Finger geht es auch: die Wellen kommen von selbst. Hör auf das Ende des Ausatmens — die letzten Schaumbläschen auf dem Sand.",
      safe: "Nicht hinauspressen: die Luft geht von allein. Wird dir schwindlig, atme einfach normal.",
      tap: "Berühre ein markiertes Wort, um es zu ändern.",
      outLead: "ausatmen bis", out: "{n} Zähler", eyesLead: "Augen", eyes_open: "offen", eyes_closed: "geschlossen",
      last: "letztes Mal: {when} · {n} · Ausatmen ×{r}",
      noise: "Wie unruhig ist das Wasser innen gerade?", ready: "Wenn du bereit bist, berühre den Stein.", start: "Beginnen",
      enter1: "mach es dir bequem, nichts drückt", enter2: "ein gewöhnlicher Atemzug — wie atmet es jetzt?", enter3: "das Wasser kommt bis zu deinen Füßen",
      inhale: "ein", exhale: "aus",
      g_in: "durch die Nase — die Welle kommt zu dir", g_out: "langsam — das Wasser gleitet über den Sand zurück",
      touch: "lass beim Einatmen einen Finger auf dem Wasser — die Welle folgt dir", lead: "die Wellen kommen wieder von selbst",
      nopause: "keine Pause — gleich die nächste Welle", tail: "hör auf das Ende des Ausatmens — wo der Schaum verstummt",
      attn: "Aufmerksamkeit am Ende des Ausatmens, nicht beim Einatmen", nose: "Nase oder Mund — welches Ausatmen ist gleichmäßiger?",
      back: "abgeschweift? komm mit der nächsten Welle zurück", palms: "Puls und Handflächen — wärmer? schwerer?",
      early: "keine Eile — lass das Wasser ganz ablaufen", longer: "längeres Ausatmen · {n}", shorter: "kürzeres Ausatmen · {n}", resume: "wir beginnen mit einer neuen Welle",
      free1: "lass das Zählen los — atme, wie es kommt", free2: "ein gewöhnlicher Atemzug ein… langsam aus", free3: "was ist jetzt im Körper?",
      ebb: "Ebbe · der Sand bewahrt die Spuren deines Ausatmens", sum: "ein ≈ {a} s · aus ≈ {b} s · ×{r}", done: "fertig",
      today: "heute, {t}", yesterday: "gestern, {t}", ratio: "4 : {n}",
    },
    th: {
      kicker: "ลมหายใจ · ผ่อนลง", title: "หายใจออกยาวกว่าหายใจเข้า", sub: "คลื่นซัดถึงเท้า", scroll: "เลื่อนลง",
      v1: "นั่ง ยืน หรือนอนก็ได้ อย่าให้อะไรรัดท้องหรือหน้าอก",
      v2: "หายใจเข้า — คลื่นซัดขึ้นมาหาคุณ หายใจออก — น้ำไหลกลับไปตามทราย ช้า ๆ นานกว่าตอนมา ไม่มีหยุด",
      v3: "วางนิ้วบนน้ำขณะหายใจเข้า — คลื่นจะมาตามลมหายใจของคุณ ยกนิ้วแล้วหายใจออก — น้ำจะใช้เวลาไหลกลับนานกว่าหนึ่งเท่าครึ่งถึงสองเท่า",
      v4: "ไม่ใช้นิ้วก็ได้ คลื่นจะมาเอง ฟังปลายลมหายใจออก — ฟองสุดท้ายบนทราย",
      safe: "อย่าเป่าแรง อากาศออกไปเอง ถ้าเวียนหัว ให้หายใจตามปกติ",
      tap: "แตะคำที่ขีดเส้นเพื่อเปลี่ยน",
      outLead: "หายใจออกถึง", out: "{n} จังหวะ", eyesLead: "ตา", eyes_open: "ลืม", eyes_closed: "หลับ",
      last: "ครั้งก่อน: {when} · {n} · หายใจออก ×{r}",
      noise: "ตอนนี้น้ำข้างในกระเพื่อมแค่ไหน?", ready: "พร้อมเมื่อไร แตะหิน", start: "เริ่ม",
      enter1: "นั่งให้สบาย ไม่มีอะไรรัด", enter2: "หายใจตามปกติหนึ่งครั้ง — ตอนนี้หายใจเป็นอย่างไร?", enter3: "น้ำขึ้นมาถึงเท้า",
      inhale: "เข้า", exhale: "ออก",
      g_in: "ทางจมูก — คลื่นมาหาคุณ", g_out: "ช้า ๆ — น้ำไหลกลับตามทราย",
      touch: "วางนิ้วบนน้ำขณะหายใจเข้า — คลื่นจะตามคุณ", lead: "คลื่นมาเองอีกครั้ง",
      nopause: "ไม่ต้องหยุด — คลื่นใหม่มาทันที", tail: "ฟังปลายลมหายใจออก — ตรงที่ฟองเงียบลง",
      attn: "ใส่ใจที่ปลายลมหายใจออก ไม่ใช่ลมหายใจเข้า", nose: "จมูกหรือปาก — ลมออกแบบไหนสม่ำเสมอกว่า?",
      back: "ใจลอยไป? กลับมาพร้อมคลื่นลูกถัดไป", palms: "ชีพจรและฝ่ามือ — อุ่นขึ้นไหม? หนักขึ้นไหม?",
      early: "ไม่ต้องรีบ — ปล่อยให้น้ำไหลกลับจนหมด", longer: "หายใจออกยาวขึ้น · {n}", shorter: "หายใจออกสั้นลง · {n}", resume: "เริ่มใหม่กับคลื่นลูกใหม่",
      free1: "ปล่อยการนับ — หายใจตามสบาย", free2: "หายใจเข้าตามปกติ… หายใจออกช้า ๆ", free3: "ตอนนี้ร่างกายรู้สึกอย่างไร?",
      ebb: "น้ำลง · ทรายเก็บรอยลมหายใจออกของคุณไว้", sum: "เข้า ≈ {a} วิ · ออก ≈ {b} วิ · ×{r}", done: "เสร็จ",
      today: "วันนี้ {t}", yesterday: "เมื่อวาน {t}", ratio: "4 : {n}",
    },
    vi: {
      kicker: "hơi thở · chậm lại", title: "Thở ra dài hơn hít vào", sub: "sóng vỗ dưới chân", scroll: "vuốt xuống",
      v1: "Ngồi, đứng hay nằm đều được. Đừng để gì đè lên bụng và ngực.",
      v2: "Hít vào — một con sóng chạy lên phía bạn. Thở ra — nước rút lại trên cát, chậm, lâu hơn lúc đến. Không ngừng nghỉ.",
      v3: "Đặt ngón tay lên mặt nước khi hít vào — sóng đến theo hơi hít của bạn. Nhấc tay và thở ra — nước rút lâu gấp rưỡi đến gấp đôi.",
      v4: "Không dùng ngón tay cũng được: sóng sẽ tự đến. Lắng nghe đuôi hơi thở ra — những bọt bong bóng cuối cùng trên cát.",
      safe: "Đừng cố thổi ra: không khí tự ra. Nếu chóng mặt, hãy thở bình thường.",
      tap: "Chạm vào từ được gạch chân để đổi.",
      outLead: "thở ra đến", out: "{n} nhịp", eyesLead: "mắt", eyes_open: "mở", eyes_closed: "nhắm",
      last: "lần trước: {when} · {n} · thở ra ×{r}",
      noise: "Lúc này nước bên trong xao động đến đâu?", ready: "Khi sẵn sàng, chạm vào hòn đá.", start: "Bắt đầu",
      enter1: "ngồi cho thoải mái, không gì đè", enter2: "một hơi thở bình thường — giờ thở thế nào?", enter3: "nước dâng đến chân bạn",
      inhale: "hít vào", exhale: "thở ra",
      g_in: "qua mũi — sóng đến với bạn", g_out: "chậm thôi — nước rút lại trên cát",
      touch: "đặt ngón tay lên nước khi hít vào — sóng sẽ theo bạn", lead: "sóng lại tự đến",
      nopause: "không dừng — sóng mới đến ngay", tail: "lắng nghe đuôi hơi thở ra — nơi bọt lặng hẳn",
      attn: "chú ý vào cuối hơi thở ra, không phải hơi hít vào", nose: "mũi hay miệng — hơi thở ra nào đều hơn?",
      back: "lạc vào suy nghĩ? quay lại cùng con sóng tới", palms: "mạch và lòng bàn tay — ấm hơn? nặng hơn?",
      early: "đừng vội — để nước rút hết", longer: "thở ra dài hơn · {n}", shorter: "thở ra ngắn hơn · {n}", resume: "bắt đầu lại với con sóng mới",
      free1: "buông việc đếm — thở tùy ý", free2: "một hơi hít vào bình thường… thở ra chậm", free3: "lúc này cơ thể có gì?",
      ebb: "nước ròng · cát giữ lại dấu những hơi thở ra của bạn", sum: "hít ≈ {a} giây · thở ra ≈ {b} giây · ×{r}", done: "xong",
      today: "hôm nay, {t}", yesterday: "hôm qua, {t}", ratio: "4 : {n}",
    },
  };
  const wavesWord = (lang, n) => {
    if (lang === "ru") { const m10 = n % 10, m100 = n % 100; return `${n} ${m10 === 1 && m100 !== 11 ? "волна" : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? "волны" : "волн"}`; }
    if (lang === "uk") { const m10 = n % 10, m100 = n % 100; return `${n} ${m10 === 1 && m100 !== 11 ? "хвиля" : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? "хвилі" : "хвиль"}`; }
    const w = { en: ["wave", "waves"], es: ["ola", "olas"], fr: ["vague", "vagues"], de: ["Welle", "Wellen"], th: ["คลื่น", "คลื่น"], vi: ["con sóng", "con sóng"] }[lang] || ["wave", "waves"];
    return `${n} ${n === 1 ? w[0] : w[1]}`;
  };
  const num = (lang, v) => { try { return v.toLocaleString(lang, { maximumFractionDigits: 1, minimumFractionDigits: 1 }); } catch (_) { return v.toFixed(1); } };

  /* ---------------- noise for the sand (value noise, deterministic) */
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => vnoise(x, y) * 0.55 + vnoise(x * 2.1 + 5.2, y * 2.1 + 1.3) * 0.28 + vnoise(x * 4.3 + 9.1, y * 4.3 + 7.7) * 0.17;

  const STYLE = `
.rite-vd .vd-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-vd .vd-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-vd .vd-foot { position: relative; z-index: 4; }
.vd-shore { position: fixed; left: 0; right: 0; bottom: 0; z-index: 1; pointer-events: none; opacity: 0; transition: opacity 2.4s ease-out; will-change: transform; }
.vd-shore.on { opacity: 1; }
.vd-say { position: fixed; left: 0; right: 0; z-index: 2; pointer-events: none; text-align: center; padding: 0 24px; }
.vd-say .s-a, .vd-say .s-u { font-family: var(--serif); color: var(--ink); text-shadow: var(--shadow-text); white-space: nowrap; }
.vd-say .s-u { position: absolute; left: 0; right: 0; opacity: .3; transform: scaleY(-1); filter: url(#kv-wave) blur(1px); text-shadow: none;
  color: color-mix(in srgb, var(--ink) 55%, #2f6f86);
  -webkit-mask-image: linear-gradient(to top, transparent 0, #000 70%); mask-image: linear-gradient(to top, transparent 0, #000 70%); }
.vd-word .s-a, .vd-word .s-u { font-size: clamp(34px, 10vw, 44px); letter-spacing: .04em; font-weight: 400; }
.vd-line .s-a, .vd-line .s-u { font-size: clamp(18px, 5.1vw, 23px); white-space: normal; text-wrap: balance; }
.vd-line.dry .s-u { display: none; }
.vd-hint { position: fixed; left: 0; right: 0; bottom: calc(112px + env(safe-area-inset-bottom)); z-index: 2; pointer-events: none; text-align: center;
  padding: 0 24px; font-family: var(--serif); font-style: italic; font-size: 15px; color: var(--ink-soft); text-shadow: 0 1px 10px rgba(0,0,0,.35), var(--shadow-text); transition: opacity 1s; }
`;

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const D = window.DSMi18n.riteText(ID, TX, lang);
    const tx = (k, vars) => String(D[k] != null ? D[k] : (TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));

    if (!document.getElementById("vd-style")) {
      const st = document.createElement("style");
      st.id = "vd-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }
    if (!document.getElementById("kv-wave-svg")) {
      document.body.insertAdjacentHTML("beforeend", `<svg id="kv-wave-svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="kv-wave" x="-5%" y="-30%" width="110%" height="160%"><feTurbulence id="kv-wave-t" type="fractalNoise" baseFrequency="0.01 0.08" numOctaves="1" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    }
    if (!document.getElementById("whm-wave-svg")) {
      document.body.insertAdjacentHTML("beforeend", `<svg id="whm-wave-svg" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="whm-wave" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence id="whm-wave-t" type="fractalNoise" baseFrequency="0.008 0.06" numOctaves="1" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
    }
    const waveT = document.getElementById("kv-wave-t");

    const history = ls.get("dsm_vd_v1", []);
    const last = history[history.length - 1];
    const cfg = Object.assign({ out: 8, eyes: false }, ls.get("dsm_vd_cfg", {}));
    if (!OUTS.includes(cfg.out)) cfg.out = 8;
    const CYCLE = { out: OUTS, eyes: [false, true] };
    const inProgram = Boolean(ctx.stepSec);

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let plan = null, flowT = 0, waves = 0, outN = 6, lineAt = {}, hiddenAt = 0;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    let base = null;
    // the breath: "in" (the wave runs up) / "out" (the backwash) / "rest" (sand bare, waiting for the finger)
    let br = "rest", brT = 0, inDur = IN, inExp = IN, outDur = 6, outFrom = 0, outTo = 0, reach = 0, peak = 0;
    let outFlow = false, outFinger = false;
    let fingerLed = false, pid = null, restT = 0, earlyRow = 0, fullRow = 0, earlySaid = false, touchSaid = false;
    const meas = { ins: [], outs: [] };
    let tide = 0; // 0..1 the tide going out over the session

    scr.classList.add("rite", "rite-vd");
    scr.insertAdjacentHTML("beforeend", `
      <div class="vd-top layer">
        <div class="vd-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer vd-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { round: $(".vd-round"), verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (cls, html, tag = "div") => { const el = document.createElement(tag); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const shoreCv = mk("vd-shore", "", "canvas");
    const word = mk("vd-say vd-word", `<div class="s-a"></div><div class="s-u" aria-hidden="true"></div>`);
    const line = mk("vd-say vd-line", `<div class="s-a"></div><div class="s-u" aria-hidden="true"></div>`);
    const hint = mk("vd-hint");

    function place() {
      const hy = W.horizonY();
      const wy = clamp(hy - 150, 86, window.innerHeight * 0.4);
      word.style.top = `${wy}px`;
      word.querySelector(".s-u").style.top = `${hy - wy + 2}px`;
      const ly = Math.max(wy + 70, hy - 54);
      line.style.top = `${ly}px`;
      line.querySelector(".s-u").style.top = `${hy - ly + 2}px`;
      line.classList.toggle("dry", Boolean(word.dataset.t));
    }
    function surface(el, text) {
      const a = el.querySelector(".s-a"), u = el.querySelector(".s-u");
      text = text || "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      const show = () => {
        a.textContent = text; u.textContent = text;
        if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(16px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 900, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
      if (!a.textContent || !el.animate) { show(); return; }
      const out = el.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-14px) scale(1.03)", filter: "blur(6px)" }], { duration: 520, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => { if (!alive) return; out.cancel(); show(); };
    }
    function setHint(text) {
      if (hint.dataset.t === (text || "")) return;
      hint.dataset.t = text || "";
      hint.style.opacity = "0";
      setTimeout(() => { if (!alive) return; hint.textContent = text || ""; hint.style.opacity = text ? "1" : "0"; }, hint.textContent ? 700 : 0);
    }
    function say(text, sec) {
      surface(line, text);
      if (sec) later(sec, () => { if (line.dataset.t === text) surface(line, ""); });
    }

    /* ======================================================================================
     * the shore: wet sand, pebbles, a sheet of water with foam lace, swash marks — a 2D canvas
     * laid over the lower part of the lake, in the same perspective as the water (a ground plane
     * seen from the scene's camera: distance ∝ 1 / (y − horizon)).
     * ====================================================================================== */
    const S = { w: 0, h: 0, top: 0, dpr: 1, hy0: 0, dry: null, wet: null, foam: null, mask: null, mctx: null, tmp: null, tctx: null, ok: false, tone: -1 };
    const g = shoreCv.getContext("2d");
    const marks = []; // swash marks: { y, ph, born, a }
    const lobe = { p1: Math.random() * 6, p2: Math.random() * 6, p3: Math.random() * 6 };
    function lightTone() {
      const dl = W.daylight ? W.daylight() : 1;
      const s = W._sun;
      const elev = s ? s.elev : 0.5;
      const warm = clamp01(1 - Math.abs(elev - 0.06) / 0.22) * clamp01(dl * 3);
      // night: moonlit, blue and dim; dusk: warm and low; day: plain sand
      const night = [0.17, 0.2, 0.28], day = [1, 0.98, 0.94];
      const c = [lerp(night[0], day[0], dl), lerp(night[1], day[1], dl), lerp(night[2], day[2], dl)];
      return [c[0] * (1 + warm * 0.12), c[1] * (1 - warm * 0.04), c[2] * (1 - warm * 0.22), dl];
    }
    function sizeShore() {
      const Wd = window.innerWidth, H = window.innerHeight, hy = W.horizonY();
      S.dpr = Math.min(window.devicePixelRatio || 1, Wd > 900 ? 1.25 : 2);
      S.top = Math.round(Math.max(hy + 40, H * 0.5));
      S.w = Wd; S.h = H - S.top; S.hy0 = hy;
      S.lf = clamp(Math.sqrt(400 / Wd), 0.45, 1.1);
      shoreCv.width = Math.round(S.w * S.dpr); shoreCv.height = Math.round(S.h * S.dpr);
      shoreCv.style.width = `${S.w}px`; shoreCv.style.height = `${S.h}px`;
      S.mask = document.createElement("canvas");
      S.mask.width = Math.ceil(S.w / 4); S.mask.height = Math.ceil(S.h / 4);
      S.mctx = S.mask.getContext("2d");
      S.tmp = document.createElement("canvas");
      S.tmp.width = shoreCv.width; S.tmp.height = shoreCv.height;
      S.tctx = S.tmp.getContext("2d");
      bakeSand();
      bakeFoam();
      S.ok = true;
    }
    // distance into the scene of a screen row (ground plane); k = apparent size there relative to the bottom row
    const rowK = (y) => clamp((y - S.hy0) / Math.max(1, window.innerHeight - S.hy0), 0.04, 1);
    function bakeSand() {
      const tone = lightTone();
      S.tone = tone[3];
      const cw = shoreCv.width, ch = shoreCv.height, H = window.innerHeight;
      const mkc = () => { const c = document.createElement("canvas"); c.width = cw; c.height = ch; return c; };
      const dry = mkc(), wet = mkc();
      const dd = dry.getContext("2d").createImageData(cw, ch), wd = wet.getContext("2d").createImageData(cw, ch);
      const cx = cw / 2, scale = H * S.dpr;
      // light from the sun's side, grazing: ripple marks show as soft bands
      const sun = W._sun;
      const lx = sun && sun.dir ? (sun.dir[0] > 0 ? 0.5 : -0.5) : -0.4;
      for (let py = 0; py < ch; py++) {
        const ys = S.top + py / S.dpr;
        const d = Math.max(0.02, (ys - S.hy0) / H);
        const z = 1 / d; // depth into the scene
        const k = rowK(ys);
        for (let px = 0; px < cw; px++) {
          const xw = ((px - cx) / scale) * z;
          // ripple marks along the shore (wavelength ~ a hand), bent by noise; mottling; grain
          const bend = fbm(xw * 0.6, z * 0.5) * 1.4;
          const rip = Math.sin((z * 3.1 + bend) * 6.2831);
          const dRip = Math.cos((z * 3.1 + bend) * 6.2831);
          const mott = fbm(xw * 1.7 + 3, z * 1.9 + 1);
          const k2 = k * k;
          const patch = fbm(xw * 0.35 + 11, z * 0.45 + 4);
          const shade = 0.84 + rip * 0.07 * k2 + dRip * lx * 0.09 * k2 + (mott - 0.5) * 0.2 + (patch - 0.5) * 0.18;
          const grain = (hash(px * 1.37, py * 0.91) - 0.5) * (0.05 + 0.15 * k);
          const fleck = hash(px * 3.1 + 7, py * 2.3) > 0.985 ? (hash(px, py * 5) > 0.5 ? 0.22 : -0.25) : 0;
          const L = shade + grain + fleck;
          const i = (py * cw + px) * 4;
          // dry: pale warm sand; wet: darker, cooler, a touch of sky sheen far away
          const dr = 196 * L * tone[0], dg = 180 * L * tone[1], db = 152 * L * tone[2];
          dd.data[i] = dr; dd.data[i + 1] = dg; dd.data[i + 2] = db; dd.data[i + 3] = 255;
          const far = 1 - k;
          const wl = 0.56 + (L - 0.86) * 0.7;
          const sheen = far * 0.22 + Math.max(0, rip) * 0.04;
          wd.data[i] = (150 * wl + 120 * sheen) * tone[0];
          wd.data[i + 1] = (136 * wl + 132 * sheen) * tone[1];
          wd.data[i + 2] = (116 * wl + 150 * sheen) * tone[2];
          wd.data[i + 3] = 255;
        }
      }
      dry.getContext("2d").putImageData(dd, 0, 0);
      wet.getContext("2d").putImageData(wd, 0, 0);
      S.dry = dry; S.wet = wet;
      scatterPebbles();
    }
    // a few real pebbles lying in the sand (the same stone renderer as everywhere in the app)
    function scatterPebbles() {
      if (!window.DSMStones) return;
      const mins = ["river", "slate", "basalt", "quartz", "river", "granite"];
      const H = window.innerHeight;
      const n = Math.round(clamp(S.w / 22, 14, 40));
      for (let j = 0; j < n; j++) {
        const r1 = hash(j * 3.7, 11.1), r2 = hash(j * 1.9, 4.4), r3 = hash(j * 7.3, 2.2);
        const ys = S.top + Math.pow(r1, 0.8) * S.h * 0.96;
        if (ys > H - 20) continue;
        const k = rowK(ys);
        const w = (6 + Math.pow(r2, 1.6) * 26) * (0.3 + k * 1.0), h = w * (0.5 + r3 * 0.22);
        if (w < 3) continue;
        const url = window.DSMStones.renderStone({ seed: 3100 + j, w: Math.ceil(w), h: Math.ceil(h), mineral: mins[j % mins.length], wet: 0.4, flat: 0.7, dpr: S.dpr, light: [-0.45, -0.6, 0.66] });
        const img = new Image();
        const x = r3 * S.w, tone = lightTone();
        img.onload = () => {
          if (!alive || !S.dry) return;
          for (const [cv, dim] of [[S.dry, 1], [S.wet, 0.72]]) {
            const c = cv.getContext("2d");
            const X = x * S.dpr, Y = (ys - S.top) * S.dpr, ww = w * S.dpr, hh = h * S.dpr;
            c.save();
            c.globalAlpha = 0.2;
            c.fillStyle = "rgba(20,14,8,1)";
            c.filter = `blur(${Math.max(0.5, hh * 0.12).toFixed(1)}px)`;
            c.beginPath(); c.ellipse(X + ww * 0.06, Y + hh * 0.36, ww * 0.48, hh * 0.24, 0, 0, Math.PI * 2); c.fill();
            c.globalAlpha = 1;
            c.filter = `brightness(${(dim * (0.35 + tone[3] * 0.65)).toFixed(2)})`;
            c.drawImage(img, X - ww / 2, Y - hh / 2, ww, hh);
            c.restore();
          }
        };
        img.src = url;
      }
    }
    // a strip of foam lace: clustered bubbles with bright rims, holes, a soft haze (tileable along x)
    function bakeFoam() {
      const fw = 640, fh = 64;
      const c = document.createElement("canvas");
      c.width = fw; c.height = fh;
      const f = c.getContext("2d");
      const tone = lightTone().map((v, i) => (i < 3 ? Math.max(v, 0.34) : v));
      const col = (a) => `rgba(${Math.round(240 * tone[0])},${Math.round(246 * tone[1])},${Math.round(250 * Math.min(1.1, tone[2] + 0.1))},${a})`;
      const haze = f.createLinearGradient(0, 0, 0, fh);
      haze.addColorStop(0, col(0)); haze.addColorStop(0.42, col(0.18)); haze.addColorStop(0.56, col(0.34)); haze.addColorStop(0.7, col(0.12)); haze.addColorStop(1, col(0));
      f.fillStyle = haze; f.fillRect(0, 0, fw, fh);
      let seed = 1;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let j = 0; j < 2600; j++) {
        const x = rnd() * fw;
        const lace = vnoise(x / 34, 3.3) * 0.7 + vnoise(x / 9, 8.1) * 0.3;
        if (rnd() > lace * 1.25) continue;
        const gy = (rnd() + rnd() + rnd()) / 3; // concentrated at the front
        const y = fh * (0.28 + gy * 0.5);
        const r = 0.5 + Math.pow(rnd(), 2.4) * 3.2;
        for (const dx of [0, -fw, fw]) {
          if (x + dx < -6 || x + dx > fw + 6) continue;
          f.beginPath(); f.arc(x + dx, y, r, 0, Math.PI * 2);
          f.fillStyle = col(0.18 + rnd() * 0.2); f.fill();
          f.lineWidth = 0.6; f.strokeStyle = col(0.55 + rnd() * 0.35); f.stroke();
        }
      }
      S.foam = c;
    }
    // where the front of the water is at screen x (a lobed, cusped line, slowly breathing)
    function edgeAt(x, yEdge, amp, t) {
      const k = rowK(yEdge);
      const a = amp * k;
      x *= S.lf || 1;
      return yEdge + a * (Math.sin(x * 0.019 + lobe.p1 + t * 0.21) * 0.55 + Math.sin(x * 0.047 + lobe.p2 - t * 0.33) * 0.3 + Math.sin(x * 0.11 + lobe.p3 + t * 0.6) * 0.15);
    }
    // the edge in screen rows: 0 = back at low water, 1 = right at your feet
    function edgeY(r) {
      const H = window.innerHeight;
      const low = S.top + S.h * lerp(0.2, 0.06, ease(tide));
      const high = Math.min(H - 70, S.top + S.h * 0.8);
      return lerp(low, high, r);
    }
    let foamA = 0, sheetA = 0, flowDir = 0, wetTick = 0, laceT = 0;
    function drawShore(dt) {
      if (!S.ok) return;
      const W2 = S.w, dpr = S.dpr, cw = shoreCv.width, ch = shoreCv.height;
      const hy = W.horizonY();
      shoreCv.style.transform = `translate3d(0, ${(hy - S.hy0).toFixed(1)}px, 0)`;
      const yE = edgeY(reach);
      const amp = 9 + reach * 10;
      const step = 3;
      const pts = [];
      for (let x = -step; x <= W2 + step; x += step) pts.push([x, edgeAt(x, yE, amp, clock)]);
      // wetness: the mask dries slowly; everything under water is fully wet
      const m = S.mctx, mw = S.mask.width, mh = S.mask.height;
      wetTick += dt;
      if (wetTick > 0.25) {
        m.globalCompositeOperation = "destination-out";
        m.fillStyle = `rgba(0,0,0,${(0.03 * wetTick / 0.25).toFixed(3)})`;
        m.fillRect(0, 0, mw, mh);
        wetTick = 0;
      }
      m.globalCompositeOperation = "source-over";
      m.fillStyle = "#fff";
      m.beginPath(); m.moveTo(0, 0);
      for (const [x, y] of pts) m.lineTo(x / 4, (y - S.top + 3) / 4);
      m.lineTo(mw, 0); m.closePath(); m.fill();
      // sand: dry, then wet where the mask says
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      g.clearRect(0, 0, cw, ch);
      g.drawImage(S.dry, 0, 0);
      const t2 = S.tctx;
      t2.globalCompositeOperation = "source-over";
      t2.clearRect(0, 0, cw, ch);
      t2.drawImage(S.wet, 0, 0);
      t2.globalCompositeOperation = "destination-in";
      t2.imageSmoothingEnabled = true;
      t2.drawImage(S.mask, 0, 0, cw, ch);
      g.drawImage(S.tmp, 0, 0);
      // swash marks: thin lines of foam and fine debris at the highest reach of earlier waves
      for (let j = marks.length - 1; j >= 0; j--) {
        const mk2 = marks[j];
        const age = clock - mk2.born;
        const a = mk2.a * clamp01(1 - age / 150) * clamp01(age / 1.5);
        if (a <= 0.01) { if (age > 2) marks.splice(j, 1); continue; }
        // water running over a mark smooths it away
        if (yE > mk2.y + 4) { mk2.a *= 0.97; }
        const k = rowK(mk2.y);
        // a soft, slightly darker ridge of fine debris, and the bubbles left along it
        g.globalAlpha = a * 0.2;
        g.strokeStyle = "rgba(48,36,24,1)";
        g.lineWidth = Math.max(0.8, 2.2 * k) * dpr;
        g.beginPath();
        for (let x = -8; x < W2 + 8; x += 6) { const y = edgeAt(x, mk2.y, mk2.amp, mk2.ph) + 1.5 * k; if (x === -8) g.moveTo(x * dpr, (y - S.top) * dpr); else g.lineTo(x * dpr, (y - S.top) * dpr); }
        g.stroke();
        g.globalAlpha = a * 0.55;
        g.fillStyle = mk2.col;
        for (const [fx, fr, fo] of mk2.dots) {
          const x = fx * W2, y = edgeAt(x, mk2.y, mk2.amp, mk2.ph) - fo * k;
          const r = Math.max(0.5, fr * k) * dpr;
          g.fillRect(x * dpr - r / 2, (y - S.top) * dpr - r / 2, r, r);
        }
      }
      g.globalAlpha = 1;
      // the water itself: the lake shows through; thin at the front (sand visible), deep further out
      g.globalCompositeOperation = "destination-out";
      const fade = Math.max(30, 70 * rowK(yE));
      const grd = g.createLinearGradient(0, (yE - S.top - fade * 1.6) * dpr, 0, (yE - S.top + amp * 0.5) * dpr);
      grd.addColorStop(0, "rgba(0,0,0,1)");
      grd.addColorStop(0.45, "rgba(0,0,0,.55)");
      grd.addColorStop(0.8, "rgba(0,0,0,.22)");
      grd.addColorStop(1, "rgba(0,0,0,.08)");
      g.fillStyle = grd;
      g.beginPath(); g.moveTo(0, 0);
      for (const [x, y] of pts) g.lineTo(x * dpr, (y - S.top) * dpr);
      g.lineTo(cw, 0); g.closePath(); g.fill();
      // the top of the shore always melts into the lake
      const tg = g.createLinearGradient(0, 0, 0, ch * 0.16);
      tg.addColorStop(0, "rgba(0,0,0,1)"); tg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = tg; g.fillRect(0, 0, cw, ch * 0.16);
      g.globalCompositeOperation = "source-over";
      // a thin moving sheet: sky sheen and running glints in the direction of the flow
      const tone = lightTone();
      const sk = `${Math.round(200 * tone[0])},${Math.round(214 * tone[1])},${Math.round(226 * Math.min(1, tone[2] + 0.08))}`;
      const sg = g.createLinearGradient(0, (yE - S.top - fade * 1.4) * dpr, 0, (yE - S.top) * dpr);
      sg.addColorStop(0, `rgba(${sk},0)`); sg.addColorStop(0.75, `rgba(${sk},${(0.1 + sheetA * 0.12).toFixed(3)})`); sg.addColorStop(1, `rgba(${sk},${(0.04 + sheetA * 0.1).toFixed(3)})`);
      g.fillStyle = sg;
      g.beginPath(); g.moveTo(0, Math.max(0, (yE - S.top - fade * 1.6) * dpr));
      for (const [x, y] of pts) g.lineTo(x * dpr, (y - S.top) * dpr);
      g.lineTo(cw, Math.max(0, (yE - S.top - fade * 1.6) * dpr)); g.closePath(); g.fill();
      if (sheetA > 0.05) {
        g.strokeStyle = `rgba(${sk},${(0.22 * sheetA).toFixed(3)})`;
        g.lineWidth = 1 * dpr;
        for (let j = 0; j < 7; j++) {
          const ph = (clock * (0.35 + j * 0.04) * (flowDir || 0.3) + j * 0.37) % 1;
          const yy = yE - (1 - ((ph + 1) % 1)) * fade * 1.3;
          const x0 = (hash(j, 3) * W2 + clock * 6 * j) % W2;
          const len = 30 + hash(j, 9) * 70;
          g.beginPath();
          for (let x = x0; x < x0 + len; x += 6) { const y = edgeAt(x, yy, amp * 0.7, clock + j) - S.top; if (x === x0) g.moveTo(x * dpr, y * dpr); else g.lineTo(x * dpr, y * dpr); }
          g.stroke();
        }
      }
      // foam lace at the front; behind it, during the backwash, the lace left on the sheet thins into bubbles
      laceT += dt * (flowDir > 0 ? 7 : -3);
      const k = rowK(yE);
      const fh = 46 * k * dpr * (0.6 + foamA * 0.6);
      if (foamA > 0.02) {
        g.globalAlpha = clamp01(foamA);
        for (let i = 0; i < pts.length - 1; i++) {
          const [x, y] = pts[i];
          const sx = ((x + laceT) % 600 + 600) % 600;
          const d0 = Math.round(x * dpr), d1 = Math.round((x + step) * dpr);
          g.drawImage(S.foam, sx, 0, step, 64, d0, (y - S.top) * dpr - fh * 0.62, d1 - d0, fh);
        }
      }
      const lace = br === "out" ? clamp01(1 - brT / (outDur * 0.85)) * 0.55 : br === "in" ? 0.25 : 0;
      if (lace > 0.02) {
        g.globalAlpha = lace;
        for (let i = 0; i < pts.length - 1; i += 1) {
          const [x, y] = pts[i];
          const off = (12 + 22 * (br === "out" ? clamp01(brT / outDur) : 0)) * k;
          const sx = ((x + 211) % 600 + 600) % 600;
          const d0 = Math.round(x * dpr), d1 = Math.round((x + step) * dpr);
          g.drawImage(S.foam, sx, 14, step, 40, d0, (y - off - S.top) * dpr - fh * 0.3, d1 - d0, fh * 0.55);
        }
      }
      g.globalAlpha = 1;
    }

    /* ---------------- sound: the surf (swash in, a long rattling backwash) under the soft breath */
    const sound = () => ctx.soundOn() && AC && AC.getContext;
    let liveSurf = [];
    function stopSurf(fade = 0.5) {
      const c = AC && AC.getContext ? AC.getContext() : null;
      liveSurf.forEach((n) => { try { if (c) { n.g.gain.cancelScheduledValues(c.currentTime); n.g.gain.setTargetAtTime(0, c.currentTime, fade / 3); } n.src.stop(c ? c.currentTime + fade + 0.1 : 0); } catch (_) {} });
      liveSurf = [];
    }
    let pinkBuf = null;
    function pink(c) {
      if (pinkBuf && pinkBuf.sampleRate === c.sampleRate) return pinkBuf;
      const len = c.sampleRate * 6, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18; }
      pinkBuf = b;
      return b;
    }
    function surfIn(dur) {
      if (!sound()) return;
      try {
        const c = AC.getContext();
        if (!c || c.state === "closed") return;
        const now = c.currentTime + 0.02;
        const src = c.createBufferSource(); src.buffer = pink(c); src.loop = true;
        const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 0.55;
        bp.frequency.setValueAtTime(280, now); bp.frequency.exponentialRampToValueAtTime(1300, now + dur * 0.85);
        const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3200;
        const gn = c.createGain();
        gn.gain.setValueAtTime(0.0001, now);
        gn.gain.exponentialRampToValueAtTime(0.05, now + dur * 0.35);
        gn.gain.linearRampToValueAtTime(0.085, now + dur * 0.85);
        gn.gain.exponentialRampToValueAtTime(0.02, now + dur + 0.6);
        src.connect(bp); bp.connect(lp); lp.connect(gn); gn.connect(c.destination);
        src.start(now, Math.random() * 4); src.stop(now + dur + 1.2);
        liveSurf.push({ src, g: gn });
      } catch (_) {}
    }
    // the backwash: a falling hiss and pebbles rattling in it, thinning out to the last few clicks
    function surfOut(dur) {
      if (!sound()) return;
      try {
        const c = AC.getContext();
        if (!c || c.state === "closed") return;
        const sr = c.sampleRate, n = Math.floor(sr * (dur + 0.8));
        const b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
        let b0 = 0, b1 = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr, u = t / dur;
          const w = Math.random() * 2 - 1;
          b0 = 0.97 * b0 + w * 0.3; b1 = 0.6 * b1 + w;
          // a hiss that starts full and drains: most of it in the first half, a long quiet tail
          const env = u < 0.06 ? u / 0.06 : Math.pow(Math.max(0, 1 - (u - 0.06) / 0.98), 1.8);
          d[i] = (b0 * 0.05 + b1 * 0.035) * env;
        }
        // pebbles: clicks with a short ring, dense at first, sparse at the tail; the last one right at the end
        let t = 0.05;
        while (t < dur) {
          const u = t / dur;
          const rate = lerp(34, 1.6, Math.pow(u, 0.7));
          const i0 = Math.floor(t * sr);
          const f = 2200 + Math.random() * 3800, a = (0.05 + Math.random() * 0.11) * lerp(1, 0.45, u), L = Math.floor(sr * (0.004 + Math.random() * 0.01));
          for (let i = 0; i < L && i0 + i < n; i++) { const tt = i / sr; d[i0 + i] += a * Math.sin(6.2831 * f * tt) * Math.exp(-tt * (500 + Math.random() * 30)) * (i < 8 ? i / 8 : 1); }
          t += (-Math.log(1 - Math.random() * 0.98) / rate);
        }
        const now = c.currentTime + 0.02;
        const src = c.createBufferSource(); src.buffer = b;
        const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 160;
        const lp = c.createBiquadFilter(); lp.type = "lowpass";
        lp.frequency.setValueAtTime(4800, now); lp.frequency.exponentialRampToValueAtTime(1600, now + dur);
        const gn = c.createGain(); gn.gain.value = 0.85;
        src.connect(hp); hp.connect(lp); lp.connect(gn); gn.connect(c.destination);
        src.start(now);
        liveSurf.push({ src, g: gn });
      } catch (_) {}
    }
    function breathIn(dur) {
      if (!(ctx.soundOn() && AC)) return;
      if (AC.playBreath) AC.playBreath({ inhale: true, dur, level: 0.26, warmth: 0.6, fill: 0.9 });
    }
    function breathOut(dur) {
      if (!(ctx.soundOn() && AC)) return;
      if (AC.playBreath) AC.playBreath({ inhale: false, dur, level: 0.3, warmth: 0.62, even: true, fill: 0.92 });
    }

    /* ---------------- the opening: the technique rises out of the lake (as in Wim Hof, 4-7-8, box) */
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    function optWord(key) {
      const v = cfg[key];
      const label = key === "out" ? tx("out", { n: v }) : tx(v ? "eyes_closed" : "eyes_open");
      return `<button type="button" class="wv-opt" data-k="${key}"><span>${esc(label)}</span></button>`;
    }
    function whenText(ts) {
      const d = new Date(ts), now = new Date();
      const hm = d.toLocaleTimeString(ctx.lang || undefined, { hour: "2-digit", minute: "2-digit" });
      const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
      const diff = Math.round((day(now) - day(d)) / 86400000);
      if (diff === 0) return tx("today", { t: hm });
      if (diff === 1) return tx("yesterday", { t: hm });
      return `${d.toLocaleDateString(ctx.lang || undefined, { day: "numeric", month: "long" })}, ${hm}`;
    }
    let verseEls = [], rose = new WeakSet(), autoRise = null, userTouched = false;
    function renderVerses() {
      const v = (cls, html) => `<div class="wv ${cls}">${html}</div>`;
      const long = !inProgram;
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx("sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${long ? v("", `<p>${esc(typo(tx("v1")))}</p>`) : ""}
        ${v("", `<p>${esc(typo(tx("v2")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v3")))}</p>`)}
        ${v("", `<p>${esc(typo(tx("v4")))}</p>`)}
        ${v("wv-safe", `<p>${esc(typo(tx("safe")))}</p>`)}
        ${v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${esc(tx("outLead"))} ${optWord("out")} · ${esc(tx("eyesLead"))} ${optWord("eyes")}</p>`)}
        ${last ? v("", `<p class="wv-quiet">${esc(tx("last", { when: whenText(last.ts), n: wavesWord(lang, last.waves || 0), r: num(lang, last.ratio || 1.5) }))}</p>`) : ""}
        ${v("wv-noise", `<p>${esc(typo(tx("noise")))}</p><div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        ls.set("dsm_vd_cfg", cfg);
        SN.haptic("select");
        const tmp = document.createElement("div");
        tmp.innerHTML = optWord(k);
        b.innerHTML = tmp.firstChild.innerHTML;
        syncUnder(b.closest(".wv"));
        if (b.animate) b.animate([{ opacity: 0.2, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 420 });
      }));
      ui.verses.querySelectorAll(".wv").forEach((box) => {
        const a = document.createElement("div");
        a.className = "wv-a";
        while (box.firstChild) a.appendChild(box.firstChild);
        box.appendChild(a);
        syncUnder(box);
      });
      const sc = ui.verses.querySelector(".wv-scale");
      if (ctx.waterScale && sc) ctx.waterScale(sc, noiseVal, (val) => { noiseVal = val; });
    }
    function syncUnder(box) {
      let u = box.querySelector(".wv-u");
      if (!u) { u = document.createElement("div"); u.className = "wv-u"; u.setAttribute("aria-hidden", "true"); box.appendChild(u); }
      const a = box.querySelector(".wv-a");
      u.innerHTML = "";
      a.childNodes.forEach((nd) => { if (nd.nodeType === 1 && !nd.classList.contains("wv-scale")) u.appendChild(nd.cloneNode(true)); });
      u.querySelectorAll("button").forEach((b) => b.setAttribute("tabindex", "-1"));
    }
    function mountVerses() {
      renderVerses();
      verseEls = Array.from(ui.verses.querySelectorAll(".wv"));
      ui.verses.scrollTop = 0;
      const stop = () => { userTouched = true; autoRise = null; };
      ["pointerdown", "wheel", "touchstart"].forEach((ev) => ui.verses.addEventListener(ev, stop, { passive: true }));
      const first = verseEls[0];
      autoRise = { from: 0, to: first ? Math.max(0, first.offsetTop - window.innerHeight * 0.34) : 0, t: 0, dur: 3.2 };
    }
    function styleVerses(dt) {
      if (!verseEls.length) return;
      if (autoRise && !userTouched) {
        autoRise.t += dt;
        ui.verses.scrollTop = autoRise.from + (autoRise.to - autoRise.from) * ease(autoRise.t / autoRise.dur);
        if (autoRise.t >= autoRise.dur) autoRise = null;
      }
      const vh = window.innerHeight, water = vh * 0.68, air = vh * 0.2;
      for (let i = 0; i < verseEls.length; i++) {
        const el = verseEls[i];
        const r = el.getBoundingClientRect();
        if (r.bottom < -40 || r.top > vh + 40) { el.style.opacity = "0"; continue; }
        const wl = water - r.top;
        el.style.setProperty("--wl", `${wl.toFixed(1)}px`);
        el.classList.toggle("wet", wl < r.height + 4);
        el.classList.toggle("dry", wl > 0);
        const u = el.querySelector(".wv-u");
        if (u && wl < r.height + 4) u.style.transform = `translate3d(${(Math.sin(clock * 1.3 + i * 1.7) * 2.5).toFixed(2)}px, 0, 0)`;
        const deep = clamp01((r.top - water) / (vh * 0.22));
        const up = clamp01((air + r.height * 0.3 - (r.top + r.height * 0.5)) / (vh * 0.22));
        el.style.opacity = ((1 - deep * 0.9) * (1 - up)).toFixed(3);
        el.style.filter = up > 0.02 ? `blur(${(up * 6).toFixed(2)}px)` : "none";
        el.style.transform = up > 0.001 ? `translate3d(0, ${(-up * 18).toFixed(2)}px, 0) scale(${(1 + up * 0.04).toFixed(4)})` : "none";
        if (wl > r.height * 0.5 && !rose.has(el)) {
          rose.add(el);
          const wp = W.screenToWater(window.innerWidth * (0.35 + 0.3 * ((i * 0.37) % 1)), Math.max(water + 30, vh * 0.74));
          if (wp) W.ripple(wp[0], wp[1], 0.5);
        }
      }
    }
    function dissolveVerses() {
      verseEls.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight || !el.animate) return;
        el.animate([{ opacity: el.style.opacity || 1, transform: el.style.transform || "none", filter: el.style.filter || "none" },
          { opacity: 0, transform: "translate3d(0,-40px,0)", filter: "blur(8px)", letterSpacing: ".16em" }],
          { duration: 1100, delay: i * 40, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
      });
      setTimeout(() => { ui.verses.remove(); verseEls = []; }, 1400);
    }
    function renderSetup() {
      mountVerses();
      ui.ctl.innerHTML = "";
      const go = ctx.stoneEl({ seed: 1704, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    /* ---------------- timing (catalog: in 30 s · tuning 60 s · flow 180 s · out 30 s), fitted to the step */
    function makePlan() {
      const total = ctx.stepSec || 300;
      const enter = total <= 200 ? 16 : 24;
      const exit = total <= 200 ? 22 : 30;
      const flow = Math.max(60, total - enter - exit);
      return { total, enter, exit, flow, tune: Math.min(60, flow * 0.25) };
    }

    /* ---------------- flow */
    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      plan = makePlan();
      outN = Math.min(6, cfg.out);
      if (cfg.eyes) ctx.setEyes(true);
      document.documentElement.dataset.riteTap = "1";
      AMB.duck(0.4);
      const P = W.params;
      const pick = (k, d) => (P[k + "T"] != null ? P[k + "T"] : P[k] != null ? P[k] : d);
      base = { chop: clamp(pick("chop", 0.5), 0.25, 1.4), wind: clamp(pick("wind", 0.3), 0.15, 1), mist: clamp(pick("mist", 0.1), 0, 0.6) };
      sizeShore();
      requestAnimationFrame(() => shoreCv.classList.add("on"));
      ctx.track("vd_start", { out: cfg.out, eyes: cfg.eyes ? 1 : 0, program: inProgram ? 1 : 0 });
      setTimeout(() => { if (alive) toEnter(); }, 900);
    }
    function setPhase(p) { phase = p; e = 0; }
    function toEnter() {
      setPhase("enter");
      place();
      say(tx("enter1"));
      later(plan.enter * 0.32, () => phase === "enter" && say(tx("enter2")));
      later(plan.enter * 0.7, () => phase === "enter" && say(tx("enter3")));
      // the water comes up gently once, as if testing the shore
      later(plan.enter * 0.55, () => { if (phase === "enter") startIn(false, 3.2, 0.55); });
    }
    const ratio = () => outN / IN;
    function startIn(byFinger, expect, maxReach = 1) {
      br = "in"; brT = 0;
      fingerLed = byFinger;
      inExp = expect;
      outFrom = reach;
      peak = maxReach;
      stopSurf(0.35);
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide(0.25);
      surfIn(expect);
      if (phase === "flow") { breathIn(expect); surface(word, tx("inhale")); if (waves < 2) say(tx("g_in")); }
      SN.haptic("soft");
    }
    function startOut(actualIn) {
      br = "out"; brT = 0;
      inDur = actualIn;
      outDur = clamp(actualIn * ratio(), 3.5, 16);
      outFrom = reach;
      outTo = 0;
      outFlow = phase === "flow";
      outFinger = fingerLed;
      if (phase === "flow") {
        waves++;
        ui.round.textContent = `${wavesWord(lang, waves)} · ${tx("ratio", { n: outN })}`;
        meas.ins.push(actualIn);
        surface(word, tx("exhale"));
        if (waves <= 2) say(tx("g_out"));
        else if (line.dataset.t === tx("g_in") || line.dataset.t === tx("g_out")) say("");
        breathOut(outDur);
      }
      // a swash mark where this wave reached
      {
        const tn = lightTone();
        const dots = [];
        const nd = Math.round(clamp(S.w / 4, 60, 220));
        for (let j = 0; j < nd; j++) { const x = Math.random(); if (Math.random() > 0.35 + 0.65 * vnoise(x * 14 + waves, 2.7)) continue; dots.push([x, 0.6 + Math.pow(Math.random(), 2) * 2, Math.random() * 3]); }
        marks.push({ y: edgeY(reach), amp: 9 + reach * 10, ph: clock, born: clock, a: phase === "flow" ? 0.9 : 0.5, dots,
          col: `rgb(${Math.round(236 * tn[0])},${Math.round(240 * tn[1])},${Math.round(244 * Math.min(1, tn[2] + 0.1))})` });
        if (marks.length > 10) marks.shift();
      }
      if (AC && AC.stopBreathGlide && fingerLed) AC.stopBreathGlide(0.4);
      stopSurf(0.6);
      surfOut(outDur);
      SN.haptic("light");
      tickNext = 0.25;
    }
    function endOut(early) {
      // the exhale as it really was: from the release to the next inhale
      if (phase === "flow" && outFlow) {
        meas.outs.push(brT);
        early = early && outFinger; // switching from the led waves to the finger mid-backwash is not "early"
        if (early) { earlyRow++; fullRow = 0; } else { fullRow++; earlyRow = 0; }
        adapt(early);
      }
    }
    function adapt(early) {
      if (early && earlyRow === 1 && !earlySaid && waves > 1) { earlySaid = true; setHint(tx("early")); later(6, () => hint.dataset.t === tx("early") && setHint("")); }
      if (earlyRow >= 3 && outN > 5) {
        outN--; earlyRow = 0;
        setHint(tx("shorter", { n: outN })); later(5, () => setHint(""));
        ctx.track("vd_shorter", { n: outN });
      }
      // after the tuning minute, full exhales earn a longer one (catalog: 6 → 7 → 8 if it comes easily)
      const tuned = flowT > plan.tune * (outN === 6 ? 1 : 1.6);
      if (!early && fullRow >= 4 && tuned && outN < cfg.out) {
        outN++; fullRow = 0;
        setHint(tx("longer", { n: outN })); later(5, () => setHint(""));
        ctx.track("vd_longer", { n: outN });
      }
    }
    let tickNext = 0;
    function guidance() {
      const u = flowT / plan.flow;
      const once = (k, at, sec) => { if (!lineAt[k] && u >= at) { lineAt[k] = 1; say(tx(k), sec || 9); return true; } return false; };
      if (waves === 3 && !touchSaid && !fingerLed && !inProgram) { touchSaid = true; setHint(tx("touch")); later(9, () => hint.dataset.t === tx("touch") && setHint("")); return; }
      if (once("nopause", 0.06)) return;
      if (once("tail", 0.16)) return;
      if (once("attn", 0.3)) return;
      if (once("nose", 0.45)) return;
      if (once("back", 0.6)) return;
      once("palms", 0.8);
    }
    function toRelease() {
      setPhase("release");
      surface(word, "");
      ui.round.textContent = "";
      setHint("");
      say(tx("free1"));
      later(plan.exit * 0.3, () => phase === "release" && say(tx("free2")));
      later(plan.exit * 0.64, () => phase === "release" && say(tx("free3")));
      later(plan.exit * 0.5, () => { if (phase === "release" && document.documentElement.dataset.blackout === "true") ctx.setEyes(false); });
    }
    const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
    function toAfter() {
      setPhase("after");
      const ai = avg(meas.ins.slice(-12)) || IN, ao = avg(meas.outs.slice(-12)) || outN;
      const r = ao / Math.max(0.5, ai);
      say(tx("ebb"));
      later(6, () => phase === "after" && say(tx("sum", { a: num(lang, ai), b: num(lang, ao), r: num(lang, r) })));
      document.documentElement.dataset.riteTap = "";
      history.push({ ts: Date.now(), waves, out: outN, inAvg: +ai.toFixed(2), outAvg: +ao.toFixed(2), ratio: +r.toFixed(2), program: inProgram ? 1 : 0 });
      ls.set("dsm_vd_v1", history.slice(-60));
      ctx.track("vd_done", { waves, out: outN, ratio: +r.toFixed(2) });
      ui.ctl.innerHTML = "";
      const done = ctx.stoneEl({ seed: 1705, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 1.2 });
      SN.haptic("success");
    }

    /* ---------------- the finger: held = inhale (the wave comes), lifted = exhale (the water leaves) */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".vd-top, .vd-foot, .stone, button, a, input, .whm-verses");
    let stroke = null, downAt = 0;
    const onDown = (ev) => {
      if (!alive || pid != null || skip(ev)) return;
      if (!["flow", "release"].includes(phase)) return;
      pid = ev.pointerId;
      downAt = clock;
      const wp = W.screenToWater(ev.clientX, Math.max(ev.clientY, W.horizonY() + 14));
      if (wp) W.ripple(wp[0], wp[1], 0.35);
      if (window.DSMTouch) { try { window.DSMTouch.tap("water"); stroke = window.DSMTouch.stroke("water", { level: 0.5 }); } catch (_) { stroke = null; } }
      if (hint.dataset.t === tx("touch")) setHint("");
      if (br === "out") endOut(brT < outDur * 0.82);
      else if (br === "rest") endOut(false);
      if (br !== "in" || !fingerLed) startIn(true, avg(meas.ins.slice(-3)) || IN);
    };
    const onMove = (ev) => { if (ev.pointerId === pid && stroke) stroke.move(ev.clientX, ev.clientY); };
    const onUp = (ev) => {
      if (ev.pointerId !== pid) return;
      pid = null;
      if (stroke) { stroke.end(); stroke = null; }
      if (br === "in" && fingerLed) startOut(clamp(clock - downAt, 1.2, 9));
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    const onResize = () => { if (S.ok) sizeShore(); };
    window.addEventListener("resize", onResize);

    // folded away or the screen locked: the surf stops; back again, a new wave starts the breath over
    const onVis = () => {
      if (document.hidden) { hiddenAt = Date.now(); stopSurf(0.1); if (AC && AC.stopBreathGlide) AC.stopBreathGlide(); return; }
      if (!hiddenAt) return;
      const away = (Date.now() - hiddenAt) / 1000;
      hiddenAt = 0;
      if (away > 1.5 && phase === "flow") {
        pid = null;
        setHint(tx("resume"));
        later(4, () => hint.dataset.t === tx("resume") && setHint(""));
        br = "rest"; restT = 0; fingerLed = false;
      }
    };
    document.addEventListener("visibilitychange", onVis);

    const timers = [];
    function later(sec, fn) { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); timers.push(id); return id; }

    /* ---------------- per-frame nature */
    let skyCheck = 0;
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.1, dt0);
      clock += dt;
      if (waveT && Math.floor(clock * 30) % 2 === 0) waveT.setAttribute("baseFrequency", `${(0.01 + Math.sin(clock * 0.7) * 0.002).toFixed(4)} ${(0.08 + Math.sin(clock * 1.1) * 0.015).toFixed(4)}`);
      word.querySelector(".s-u").style.transform = `scaleY(-1) translateX(${(Math.sin(clock * 1.2) * 2).toFixed(2)}px)`;
      line.querySelector(".s-u").style.transform = `scaleY(-1) translateX(${(Math.sin(clock * 1.2 + 1) * 2).toFixed(2)}px)`;
      if (phase === "setup") { styleVerses(dt); return; }
      if (!plan) return;
      e += dt;
      if (phase !== "after") ctx.addTime(dt);
      place();
      // the light changes slowly (sunset, a cloud): re-bake the sand now and then
      skyCheck += dt;
      if (skyCheck > 20) { skyCheck = 0; const tn = lightTone()[3]; if (Math.abs(tn - S.tone) > 0.08) { bakeSand(); bakeFoam(); } }
      const prog = phase === "flow" ? clamp01(flowT / plan.flow) : phase === "enter" ? 0 : 1;
      tide = prog;
      // the place calms as the exhales lengthen: wind drops, mist lifts (the real day stays)
      const chop = lerp(base.chop, 0.08, ease(prog));
      W.set("wind", lerp(base.wind, 0.05, ease(prog)));
      W.set("mist", lerp(base.mist, 0, ease(Math.min(1, prog * 1.4))));
      W.set("rain", 0); W.set("snow", 0);
      W.set("chop", br === "out" && brT > outDur * 0.6 ? chop * 0.8 : chop);
      AMB.duck(0.4 + prog * 0.3);

      // the breath machine
      brT += dt;
      if (br === "in") {
        // the swash runs up fast, then slows; held longer, it creeps to its highest reach
        const u = fingerLed ? 1 - Math.exp(-brT / Math.max(1.1, inExp * 0.42)) : ease(brT / inExp) * 0.6 + (1 - Math.exp(-brT / (inExp * 0.35))) * 0.4;
        reach = lerp(outFrom, peak, clamp01(u));
        flowDir = 1;
        foamA = lerp(foamA, 0.95, dt * 3);
        sheetA = lerp(sheetA, 1, dt * 2);
        if (!fingerLed && brT >= inExp) startOut(inExp);
        if (fingerLed && brT > 9) { /* holding too long: the wave simply rests at its top */ }
      } else if (br === "out") {
        // the backwash: slow to start, sliding, then a long thin draining tail ("the tail of the exhale")
        const u = clamp01(brT / outDur);
        const s = u < 0.75 ? ease(u / 0.75) * 0.88 : 0.88 + (1 - Math.pow(1 - (u - 0.75) / 0.25, 2)) * 0.12;
        reach = lerp(outFrom, outTo, s);
        flowDir = -1;
        foamA = lerp(foamA, lerp(0.55, 0.05, u), dt * 2);
        sheetA = lerp(sheetA, lerp(0.8, 0.1, u), dt * 2);
        // pebbles rolling in the backwash: ticks in the hand, thinning out as the water drains
        tickNext -= dt;
        if (tickNext <= 0 && u < 0.97) { SN.haptic(u < 0.5 ? "light" : "soft"); tickNext = lerp(0.32, 1.3, u); }
        if (brT >= outDur) {
          // the last bubble: a tiny glint, a last tick — and the sand is bare
          SN.haptic("select");
          br = "rest"; restT = 0;
          if (phase === "flow") { if (Math.random() < 0.5) guidance(); else guidance(); }
        }
      } else {
        reach = lerp(reach, 0, dt);
        foamA = lerp(foamA, 0.03, dt * 1.5);
        sheetA = lerp(sheetA, 0.05, dt);
        flowDir = 0;
        restT += dt;
        // no pauses: unless a finger is about to bring the next wave, the water comes by itself
        const wait = fingerLed ? 2.2 : 0.05;
        if ((phase === "flow" || phase === "release") && pid == null && restT >= wait) {
          if (fingerLed && phase === "flow") { setHint(tx("lead")); later(4, () => hint.dataset.t === tx("lead") && setHint("")); }
          endOut(false);
          const rel = phase === "release";
          startIn(false, rel ? 4 : IN, rel ? 0.7 : 1);
          if (rel) outN = 5;
        }
      }

      if (phase === "enter") {
        if (e >= plan.enter && br !== "in") { setPhase("flow"); say(""); if (br === "rest") { startIn(false, IN); } }
      } else if (phase === "flow") {
        flowT += dt;
        // the end of the flow waits for the end of a backwash
        if (flowT >= plan.flow && br === "rest") toRelease();
        else if (flowT >= plan.flow + 18) toRelease();
      } else if (phase === "release") {
        if (e >= plan.exit && br !== "in") { say(""); toAfter(); }
      }
      drawShore(dt);
    };
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.dataset.riteTap = "";
      if (stroke) { try { stroke.end(); } catch (_) {} stroke = null; }
      stopSurf(0.3);
      [shoreCv, word, line, hint].forEach((el) => el.remove());
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      W.set("tint", [1, 1, 1, 0]);
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && phase === "after");
    }
    renderSetup();
    // test hook: lets a recording step through the story without waiting on touches
    return { destroy: cleanup, _debug: () => ({ phase, e, br, brT, reach, waves, flowT, outN, plan, meas, fingerLed }) };
  });
})();
