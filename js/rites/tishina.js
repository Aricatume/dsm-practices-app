/* «Тишина» — the program's own quiet steps (no catalogue practice behind them):
 *   intent  — «Тишина + намерение дня»: silence, then one word for the day is picked off the water
 *             and rises to the horizon as a small warm light;
 *   letgo   — «Что отпускаю из дня»: silence, then each thing let go is a small light set on the water
 *             with a finger and carried away downstream;
 *   silence — plain «Тишина» (and «с закрытыми глазами»): the water slowly turns to glass, nothing else.
 * The water calms over the whole step. Touching the water when the mind has gone = a soft ring,
 * counted as a return (no score on screen). Time is the program step's own length. */
(function () {
  "use strict";
  if (!window.DSMRites) return;
  const ID = "__tishina";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const S = {
    ru: {
      rvQ: ["Что на этой неделе было хорошим?", "Что далось трудно?", "Чему ты научился?", "Что берёшь с собой в следующую неделю?"], rvPh: "пиши здесь — можно пару слов", rvNext: "дальше", rvSaved: "Неделя записана.", rvKeep: "Ответы остались только на этом телефоне.",
      kicker: "Тишина", open1: "Ничего не нужно делать.", open2: "Просто вода и твоё дыхание.",
      drift: "Унесло мыслью — коснись воды и вернись.", eyes: "Можно закрыть глаза. Колокольчик позовёт.",
      silent: "тишина",
      intentQ: "Каким ты хочешь быть сегодня?", intentPick: "Коснись слова, которое отзывается.",
      intentKeep: "Возьми это с собой в день.",
      intentWords: ["спокойным", "ясным", "бережным", "внимательным", "тёплым", "собранным", "лёгким", "смелым"],
      letQ: "Что отпускаешь из этого дня?", letHow: "Назови про себя и опусти на воду пальцем. Течение унесёт.",
      letGone: "Отпущено.", letEnd: "День закрыт.", letAgain: "Ещё что-то? Опусти на воду.",
      done: "Готово", over: "Время вышло — можно остаться столько, сколько хочется.",
    },
    en: {
      rvQ: ["What was good this week?", "What was hard?", "What did you learn?", "What do you carry into next week?"], rvPh: "write here — a few words are enough", rvNext: "next", rvSaved: "The week is written down.", rvKeep: "Your answers stay on this device only.",
      kicker: "Silence", open1: "Nothing needs to be done.", open2: "Just the water and your breath.",
      drift: "Carried off by a thought? Touch the water and come back.", eyes: "You can close your eyes. A bell will call you.",
      silent: "silence",
      intentQ: "How do you want to be today?", intentPick: "Touch the word that answers.",
      intentKeep: "Take it with you into the day.",
      intentWords: ["calm", "clear", "gentle", "attentive", "warm", "steady", "light", "brave"],
      letQ: "What are you letting go of from today?", letHow: "Name it silently and set it on the water with a finger. The current takes it.",
      letGone: "Let go.", letEnd: "The day is closed.", letAgain: "Something else? Set it on the water.",
      done: "Done", over: "Time is up — stay as long as you like.",
    },
    uk: {
      rvQ: ["Що цього тижня було добрим?", "Що далося важко?", "Чого ти навчився?", "Що береш із собою в наступний тиждень?"], rvPh: "пиши тут — можна кілька слів", rvNext: "далі", rvSaved: "Тиждень записано.", rvKeep: "Відповіді лишилися тільки на цьому пристрої.",
      kicker: "Тиша", open1: "Нічого не треба робити.", open2: "Лише вода і твій подих.",
      drift: "Віднесло думкою — торкнися води й повернись.", eyes: "Можна заплющити очі. Дзвіночок покличе.",
      silent: "тиша", intentQ: "Яким ти хочеш бути сьогодні?", intentPick: "Торкнися слова, що відгукується.",
      intentKeep: "Візьми це з собою в день.",
      intentWords: ["спокійним", "ясним", "дбайливим", "уважним", "теплим", "зібраним", "легким", "сміливим"],
      letQ: "Що відпускаєш із цього дня?", letHow: "Назви подумки й опусти на воду пальцем. Течія забере.",
      letGone: "Відпущено.", letEnd: "День закрито.", letAgain: "Ще щось? Опусти на воду.",
      done: "Готово", over: "Час минув — можна лишитися, скільки хочеться.",
    },
    es: {
      rvQ: ["¿Qué fue bueno esta semana?", "¿Qué fue difícil?", "¿Qué aprendiste?", "¿Qué llevas a la próxima semana?"], rvPh: "escribe aquí, bastan unas palabras", rvNext: "sigue", rvSaved: "La semana quedó escrita.", rvKeep: "Tus respuestas se quedan solo en este dispositivo.",
      kicker: "Silencio", open1: "No hace falta hacer nada.", open2: "Solo el agua y tu respiración.",
      drift: "¿Te llevó un pensamiento? Toca el agua y vuelve.", eyes: "Puedes cerrar los ojos. Una campana te llamará.",
      silent: "silencio", intentQ: "¿Cómo quieres estar hoy?", intentPick: "Toca la palabra que resuena.",
      intentKeep: "Llévala contigo al día.",
      intentWords: ["en calma", "claro", "amable", "atento", "cálido", "centrado", "ligero", "valiente"],
      letQ: "¿Qué sueltas de este día?", letHow: "Nómbralo en silencio y déjalo en el agua con el dedo. La corriente se lo lleva.",
      letGone: "Soltado.", letEnd: "El día está cerrado.", letAgain: "¿Algo más? Déjalo en el agua.",
      done: "Listo", over: "Se acabó el tiempo; quédate cuanto quieras.",
    },
    fr: {
      rvQ: ["Qu’est-ce qui a été bon cette semaine ?", "Qu’est-ce qui a été difficile ?", "Qu’as-tu appris ?", "Qu’emportes-tu dans la semaine prochaine ?"], rvPh: "écris ici — quelques mots suffisent", rvNext: "suite", rvSaved: "La semaine est écrite.", rvKeep: "Tes réponses restent seulement sur cet appareil.",
      kicker: "Silence", open1: "Rien à faire.", open2: "Juste l'eau et ta respiration.",
      drift: "Emporté par une pensée ? Touche l'eau et reviens.", eyes: "Tu peux fermer les yeux. Une cloche t'appellera.",
      silent: "silence", intentQ: "Comment veux-tu être aujourd'hui ?", intentPick: "Touche le mot qui résonne.",
      intentKeep: "Emporte-le dans ta journée.",
      intentWords: ["calme", "clair", "doux", "attentif", "chaleureux", "posé", "léger", "courageux"],
      letQ: "Que laisses-tu partir de cette journée ?", letHow: "Nomme-le en silence et pose-le sur l'eau du doigt. Le courant l'emporte.",
      letGone: "Lâché.", letEnd: "La journée est close.", letAgain: "Autre chose ? Pose-le sur l'eau.",
      done: "Terminé", over: "Le temps est écoulé — reste autant que tu veux.",
    },
    de: {
      rvQ: ["Was war gut in dieser Woche?", "Was war schwer?", "Was hast du gelernt?", "Was nimmst du mit in die nächste Woche?"], rvPh: "schreib hier – ein paar Worte genügen", rvNext: "weiter", rvSaved: "Die Woche ist aufgeschrieben.", rvKeep: "Deine Antworten bleiben nur auf diesem Gerät.",
      kicker: "Stille", open1: "Nichts ist zu tun.", open2: "Nur das Wasser und dein Atem.",
      drift: "Von einem Gedanken fortgetragen? Berühre das Wasser und komm zurück.", eyes: "Du kannst die Augen schließen. Eine Glocke ruft dich.",
      silent: "Stille", intentQ: "Wie möchtest du heute sein?", intentPick: "Berühre das Wort, das anklingt.",
      intentKeep: "Nimm es mit in den Tag.",
      intentWords: ["ruhig", "klar", "behutsam", "aufmerksam", "warm", "gesammelt", "leicht", "mutig"],
      letQ: "Was lässt du von diesem Tag los?", letHow: "Nenne es still und setze es mit dem Finger aufs Wasser. Die Strömung nimmt es mit.",
      letGone: "Losgelassen.", letEnd: "Der Tag ist geschlossen.", letAgain: "Noch etwas? Setze es aufs Wasser.",
      done: "Fertig", over: "Die Zeit ist um — bleib, so lange du magst.",
    },
    th: {
      rvQ: ["สัปดาห์นี้มีอะไรดีบ้าง?", "อะไรที่ยาก?", "ได้เรียนรู้อะไร?", "จะพาอะไรไปสู่สัปดาห์หน้า?"], rvPh: "เขียนตรงนี้ แค่ไม่กี่คำก็พอ", rvNext: "ต่อไป", rvSaved: "บันทึกสัปดาห์นี้แล้ว", rvKeep: "คำตอบอยู่บนเครื่องนี้เท่านั้น",
      kicker: "ความเงียบ", open1: "ไม่ต้องทำอะไร", open2: "มีแค่น้ำและลมหายใจของคุณ",
      drift: "ความคิดพาไปไกล? แตะน้ำแล้วกลับมา", eyes: "หลับตาได้ เสียงระฆังจะเรียกคุณ",
      silent: "เงียบ", intentQ: "วันนี้อยากเป็นแบบไหน?", intentPick: "แตะคำที่ใช่สำหรับคุณ",
      intentKeep: "พาคำนี้ไปกับคุณตลอดวัน",
      intentWords: ["สงบ", "แจ่มใส", "อ่อนโยน", "ใส่ใจ", "อบอุ่น", "มั่นคง", "เบาสบาย", "กล้าหาญ"],
      letQ: "วันนี้อยากปล่อยอะไรไป?", letHow: "เอ่ยในใจแล้ววางลงบนน้ำด้วยนิ้ว กระแสน้ำจะพาไป",
      letGone: "ปล่อยแล้ว", letEnd: "ปิดวันนี้แล้ว", letAgain: "มีอะไรอีกไหม? วางลงบนน้ำ",
      done: "เสร็จ", over: "หมดเวลาแล้ว อยู่ต่อได้ตามใจ",
    },
    vi: {
      rvQ: ["Tuần này có điều gì tốt đẹp?", "Điều gì khó khăn?", "Bạn đã học được gì?", "Bạn mang gì sang tuần tới?"], rvPh: "viết ở đây — vài chữ là đủ", rvNext: "tiếp", rvSaved: "Tuần này đã được ghi lại.", rvKeep: "Câu trả lời chỉ ở trên thiết bị này.",
      kicker: "Tĩnh lặng", open1: "Không cần làm gì cả.", open2: "Chỉ có mặt nước và hơi thở.",
      drift: "Bị suy nghĩ cuốn đi? Chạm vào nước và quay về.", eyes: "Bạn có thể nhắm mắt. Tiếng chuông sẽ gọi.",
      silent: "tĩnh lặng", intentQ: "Hôm nay bạn muốn là người thế nào?", intentPick: "Chạm vào từ khiến bạn rung động.",
      intentKeep: "Mang nó theo suốt ngày.",
      intentWords: ["bình an", "sáng suốt", "dịu dàng", "chú tâm", "ấm áp", "vững vàng", "nhẹ nhàng", "can đảm"],
      letQ: "Bạn buông bỏ điều gì của ngày hôm nay?", letHow: "Gọi tên trong lòng rồi đặt lên mặt nước bằng ngón tay. Dòng nước sẽ mang đi.",
      letGone: "Đã buông.", letEnd: "Ngày đã khép lại.", letAgain: "Còn gì nữa? Đặt lên mặt nước.",
      done: "Xong", over: "Hết giờ — ở lại bao lâu tùy bạn.",
    },
  };

  function variantOf(title) {
    const s = String(title || "").toLowerCase();
    if (/намерен|intention/.test(s)) return "intent";
    if (/отпуска|let go/.test(s)) return "letgo";
    if (/ревизи|review/.test(s)) return "review";
    if (/^«?тишина|^silence/.test(s)) return /закрыт|closed/.test(s) ? "eyes" : "silence";
    return null;
  }
  // which program steps this rite can tell (the rest keep the generic water engine)
  window.DSMRites.tishinaFor = (step) => (step && step.kind !== "practice" ? variantOf(step.title) : null);

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const L = window.DSMi18n.riteText(ID, S, ctx.lang);
    const variant = ctx.variant || "silence";
    let total = Math.max(60, ctx.stepSec || 180);
    try { const d = Number(localStorage.getItem("dsm_tishina_demo")); if (d > 0) total = d; } catch (_) {} // short run for recording
    // the last part of the step is the question; plain silence is silence all the way
    const askAt = variant === "review" ? 7.5 : variant === "intent" || variant === "letgo" ? Math.max(Math.min(30, total * 0.4), total - Math.min(75, total * 0.42)) : Infinity;
    let alive = true, ended = false, e = 0, phase = "open", picked = null, lets = 0, returns = 0;
    const answers = [];
    const offs = [];
    const chop0 = W.params && typeof W.params.chopT === "number" ? W.params.chopT : 0.6;
    const later = (sec, fn) => { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); offs.push(() => clearTimeout(id)); };

    scr.classList.add("rite", "rite-whm", "rite-tishina");
    scr.insertAdjacentHTML("beforeend", `
      <div class="whm-top layer">
        <div class="meta-air ti-kick">${esc(ctx.kicker || L.kicker)}</div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="rite-center">
        <div class="ti-title">${esc(ctx.title)}</div>
        <div class="rite-word"></div>
        <div class="rite-hint"></div>
      </div>
      <div class="ti-words" aria-live="polite"></div>
      <div class="run-foot layer whm-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { word: $(".rite-word"), hint: $(".rite-hint"), ctl: $(".ctl"), words: $(".ti-words"), title: $(".ti-title") };
    $(".rite-x").addEventListener("click", () => leave(false));

    function surface(el, text) {
      if (el.textContent === text) return;
      if (!el.textContent || !el.animate) { el.textContent = text; if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 900, easing: "cubic-bezier(.2,.7,.2,1)" }); return; }
      const out = el.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, transform: "translateY(-12px) scale(1.03)", filter: "blur(5px)" }], { duration: 420, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => {
        if (!alive) return;
        el.textContent = text;
        out.cancel();
        if (text) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 800, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
    }
    const bell = (f = 528, g = 0.035) => { if (ctx.soundOn() && AC && AC.playCue) AC.playCue(f, 2.6, g); };
    const rippleAt = (x, y, amp) => { const wp = W.screenToWater(x, Math.max(y, W.horizonY() + 14)); if (wp) W.ripple(wp[0], wp[1], amp); return wp; };

    /* ---------- opening: two lines rise from the water, then the silence */
    AMB.duck(0.5);
    surface(ui.word, L.open1);
    later(3.2, () => surface(ui.word, L.open2));
    later(6.8, () => {
      phase = "silent";
      surface(ui.word, "");
      surface(ui.hint, variant === "eyes" ? L.eyes : L.drift);
      if (variant === "eyes" && ctx.setEyes) later(4, () => { if (phase === "silent") ctx.setEyes(true); });
    });
    later(15, () => { if (phase === "silent") surface(ui.hint, ""); });

    /* ---------- the water calms over the whole step: from the program's state to glass */
    const loop = (dt) => {
      if (!alive) return;
      e += dt;
      ctx.addTime(dt);
      const u = clamp(e / Math.min(total, askAt), 0, 1);
      W.set("chop", Math.max(0.03, chop0 * (1 - u) + 0.03 * u));
      W.set("wind", 0.12 * (1 - u) + 0.02);
      if (phase === "silent" && e >= askAt) ask();
      if (phase !== "after" && e >= total) timeUp();
      floaters.forEach((f) => f.step(dt));
    };
    W.onFrame(loop);
    offs.push(() => W.offFrame(loop));

    /* ---------- touching the water = returning (and, at the end, letting go) */
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".whm-top, .run-foot, .stone, button, a, .ti-w, .ti-write, textarea");
    const onDown = (ev) => {
      if (!alive || skip(ev)) return;
      if (phase === "letgo" || phase === "after-letgo") { setLight(ev.clientX, ev.clientY); return; }
      if (phase === "silent" || phase === "open") {
        returns += 1;
        rippleAt(ev.clientX, ev.clientY, 0.9);
        if (window.DSMTouch && window.DSMTouch.tap) window.DSMTouch.tap("water", { size: 0.5 }); else SN.haptic("soft");
        if (ctx.addReturn) ctx.addReturn();
      }
    };
    window.addEventListener("pointerdown", onDown, true);
    document.documentElement.dataset.riteTap = "1";
    offs.push(() => { window.removeEventListener("pointerdown", onDown, true); document.documentElement.dataset.riteTap = ""; });

    /* ---------- things on the water: words that float, lights that drift away */
    const floaters = [];
    function floater(el, x, z, o = {}) {
      ui.words.appendChild(el);
      const f = { el, x, z, vx: o.vx || 0, vz: o.vz || 0, life: 0, fade: o.fade || 0, k: Math.random() * 6, gone: false };
      f.step = (dt) => {
        if (f.gone) return;
        f.life += dt;
        f.x += f.vx * dt;
        f.z += f.vz * dt;
        const bob = Math.sin(f.life * 1.1 + f.k) * 0.015;
        const sp = W.waterToScreen(f.x, bob, f.z);
        if (!sp) { el.style.opacity = "0"; return; }
        const sc = clamp(4.2 / f.z, 0.25, 1.4);
        let op = 1;
        if (f.fade) op = clamp(1 - f.life / f.fade, 0, 1);
        if (f.fadeIn) op *= clamp(f.life / f.fadeIn, 0, 1);
        el.style.opacity = op.toFixed(3);
        el.style.transform = `translate(${sp[0].toFixed(1)}px, ${sp[1].toFixed(1)}px) translate(-50%, -100%) scale(${sc.toFixed(3)})`;
        if (f.fade && f.life > f.fade) { f.gone = true; el.remove(); }
      };
      floaters.push(f);
      f.step(0);
      return f;
    }

    function ask() {
      phase = variant;
      if (document.documentElement.dataset.blackout === "true" && ctx.setEyes) ctx.setEyes(false);
      bell(variant === "intent" ? 594 : 440);
      SN.haptic("light");
      surface(ui.hint, "");
      if (variant === "review") return startReview();
      if (variant === "intent") {
        surface(ui.word, L.intentQ);
        later(1.8, () => surface(ui.hint, L.intentPick));
        const words = L.intentWords.slice().sort(() => Math.random() - 0.5).slice(0, 5);
        words.forEach((w, i) => {
          const el = document.createElement("button");
          el.type = "button";
          el.className = "ti-w";
          el.textContent = w;
          // a loose drift of words across the near water, all inside the screen
          const z = 3.6 + (i % 2) * 1.3 + Math.random() * 0.4;
          const span = Math.min(1.7, (innerWidth / innerHeight) * 0.95 * z * 0.5);
          const x = ((i + 0.5) / words.length - 0.5) * 2 * span * 0.8 + (Math.random() - 0.5) * 0.1;
          const f = floater(el, x, z, { vx: (Math.random() - 0.5) * 0.02, vz: -0.004 });
          f.fadeIn = 1.4 + i * 0.35;
          el.addEventListener("click", () => pick(f, w));
        });
      } else {
        surface(ui.word, L.letQ);
        later(1.8, () => surface(ui.hint, L.letHow));
      }
    }
    function pick(f, w) {
      if (picked || !alive) return;
      picked = w;
      phase = "after";
      SN.haptic("success");
      const r = f.el.getBoundingClientRect();
      rippleAt(r.left + r.width / 2, r.bottom, 1.1);
      if (window.DSMTouch && window.DSMTouch.tap) window.DSMTouch.tap("water", { size: 0.7 });
      // the other words sink back into the water
      floaters.forEach((o) => { if (o !== f) { o.fade = o.life + 1.6; o.vz = 0.05; } });
      // the chosen word rises to the horizon and becomes a small warm light there
      f.gone = true;
      f.el.classList.add("chosen");
      // it settles in the air under the words, above the light it becomes on the horizon
      const wr = ui.word.getBoundingClientRect();
      const ty = Math.max(wr.bottom + 64, W.horizonY() - 6);
      f.el.animate([{ transform: f.el.style.transform, opacity: 1 }, { transform: `translate(${innerWidth / 2}px, ${ty}px) translate(-50%, -100%) scale(1.2)`, opacity: 1 }], { duration: 2400, easing: "cubic-bezier(.3,.6,.2,1)", fill: "forwards" });
      let k = 0;
      const glow = (dt) => {
        k = Math.min(1, k + dt / 2.6);
        W.set("orb", [0, 0.12 + k * 0.05, 30, 0.05 + k * 0.03]);
        W.set("orbCol", [1, 0.78, 0.45, k * 1.2]);
      };
      W.onFrame(glow);
      offs.push(() => { W.offFrame(glow); W.set("orbCol", [1, 0.86, 0.66, 0]); });
      bell(660, 0.03);
      try { const ls = JSON.parse(localStorage.getItem("dsm_intent_v1") || "[]"); ls.push({ ts: Date.now(), w }); localStorage.setItem("dsm_intent_v1", JSON.stringify(ls.slice(-60))); } catch (_) {}
      ctx.track("intent_pick", { word_idx: L.intentWords.indexOf(w) });
      surface(ui.hint, "");
      later(1.2, () => surface(ui.word, L.intentKeep));
      later(2.4, offerDone);
    }
    function setLight(x, y) {
      const hy = W.horizonY();
      y = Math.max(y, hy + 30);
      const wp = rippleAt(x, y, 0.8);
      if (!wp) return;
      const el = document.createElement("div");
      el.className = "ti-light";
      el.innerHTML = "<i></i><b></b>";
      // downstream = away from you and a little to the side the wind blows
      floater(el, wp[0], wp[1], { vx: 0.05 + Math.random() * 0.05, vz: 0.42 + Math.random() * 0.12, fade: 12 });
      if (window.DSMTouch && window.DSMTouch.tap) window.DSMTouch.tap("water", { size: 0.6 }); else SN.haptic("soft");
      lets += 1;
      surface(ui.word, L.letGone);
      if (lets === 1) {
        phase = "after-letgo";
        later(2.2, () => { surface(ui.word, L.letEnd); surface(ui.hint, L.letAgain); });
        later(3.2, offerDone);
      }
      ctx.track("letgo_set", { n: lets });
    }
    /* ---------- the week's review: questions rise from the water, the words you write sink into it */
    function startReview() {
      phase = "review";
      surface(ui.word, "");
      surface(ui.hint, "");
      const w = document.createElement("div");
      w.className = "ti-write";
      w.innerHTML = `<div class="ti-q"></div><textarea rows="3" maxlength="600" spellcheck="true" placeholder="${esc(L.rvPh)}"></textarea><button type="button" class="ti-next">${esc(L.rvNext)} ↵</button>`;
      scr.appendChild(w);
      const q = w.querySelector(".ti-q"), ta = w.querySelector("textarea"), nx = w.querySelector(".ti-next");
      let k = 0;
      const show = () => { surface(q, L.rvQ[k]); ta.value = ""; setTimeout(() => { if (alive && document.activeElement !== ta) try { ta.focus({ preventScroll: true }); } catch (_) {} }, 700); };
      const next = () => {
        if (!alive || phase !== "review") return;
        const v = ta.value.trim();
        answers.push(v);
        if (v) {
          // the written line sinks into the water and leaves a ring
          const r = ta.getBoundingClientRect();
          const d = document.createElement("div");
          d.className = "ti-sink";
          d.textContent = v.length > 90 ? v.slice(0, 88) + "…" : v;
          d.style.left = `${r.left + r.width / 2}px`;
          d.style.top = `${r.top + 8}px`;
          document.body.appendChild(d);
          const hy = W.horizonY();
          const dy = Math.max(60, hy + 60 - r.top);
          d.animate([{ opacity: 1, transform: "translate(-50%, 0)", filter: "blur(0)" }, { opacity: 0, transform: `translate(-50%, ${dy}px) scale(.8)`, filter: "blur(5px)" }], { duration: 1800, easing: "cubic-bezier(.4,.1,.6,1)", fill: "forwards" }).onfinish = () => d.remove();
          offs.push(() => d.remove());
          later(1.4, () => rippleAt(innerWidth / 2, hy + 60, 0.9));
          if (window.DSMTouch && window.DSMTouch.tap) later(1.4, () => window.DSMTouch.tap("water", { size: 0.5 }));
        }
        SN.haptic("light");
        k += 1;
        if (k < L.rvQ.length) return show();
        // the week is written: kept only on this device
        try {
          const ls = JSON.parse(localStorage.getItem("dsm_review_v1") || "[]");
          ls.push({ ts: Date.now(), a: answers.slice() });
          localStorage.setItem("dsm_review_v1", JSON.stringify(ls.slice(-52)));
        } catch (_) {}
        ctx.track("review_done", { filled: answers.filter(Boolean).length });
        phase = "after";
        try { ta.blur(); } catch (_) {}
        w.animate([{ opacity: 1 }, { opacity: 0, filter: "blur(6px)" }], { duration: 700, fill: "forwards" }).onfinish = () => w.remove();
        bell(594, 0.03);
        later(0.8, () => { surface(ui.word, L.rvSaved); surface(ui.hint, L.rvKeep); });
        later(2, offerDone);
      };
      nx.addEventListener("click", next);
      ta.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); next(); } });
      offs.push(() => w.remove());
      show();
    }

    let doneShown = false;
    function offerDone() {
      if (doneShown || !alive) return;
      doneShown = true;
      const done = ctx.stoneEl({ seed: 655, w: 150, h: 86, mineral: "jade", label: ctx.doneLabel || L.done, cls: "main", fs: 17 });
      ui.ctl.appendChild(done);
      ctx.liveStone(done, () => leave(true), { delay: 0.4 });
    }
    function timeUp() {
      if (phase === "silent" || phase === "open") {
        // plain silence ends with the bell; the person leaves when ready
        phase = "after";
        if (document.documentElement.dataset.blackout === "true" && ctx.setEyes) ctx.setEyes(false);
        bell(528);
        SN.haptic("success");
        surface(ui.hint, "");
        surface(ui.word, L.over);
        offerDone();
      } else if (!doneShown) offerDone();
    }

    function cleanup() {
      if (!alive) return;
      alive = false;
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      floaters.length = 0;
      W.set("chop", chop0);
      ctx.restoreWeather();
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      cleanup();
      ctx.finish(Boolean(completed) && (variant === "silence" || variant === "eyes" || picked || lets > 0 || answers.some(Boolean) || e >= total));
    }
    return { destroy: cleanup };
  });
})();
