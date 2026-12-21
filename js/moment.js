/* DSM · «Момент»: a picture of this very moment after a practice — the place, its weather and hour,
 * the element of the practice and the trace of the session drawn as light on the water.
 * A trace is a damped harmonograph: its shape comes from the practice's element, its length from the
 * minutes spent, and its restlessness eases from the noise before to the noise after. No two are alike.
 * The share link carries only what the picture shows (practice, place kind, weather kind, hour,
 * noise before/after, minutes, a seed) — never coordinates. */
(function () {
  "use strict";
  const PLACES = ["shore", "forest", "yard", "roof"];
  const WX = ["clear", "partly", "cloudy", "fog", "rain", "storm", "snow"];
  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, u) => a + (b - a) * u;

  // ---- the code: 16 characters of [0-9a-z], fits a Telegram start parameter (m_<code>)
  function h2(id) {
    let h = 2166136261;
    for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 1296).toString(36).padStart(2, "0");
  }
  const b36 = (n, w) => clamp(Math.round(n) || 0, 0, Math.pow(36, w) - 1).toString(36).padStart(w, "0");
  function encode(m) {
    const kind = m.kind === "program" ? "r" : m.idx >= 0 ? "p" : "x";
    return "1" + kind + b36(m.idx >= 0 ? m.idx : 0, 2) + (m.id ? h2(m.id) : "00") +
      Math.max(0, PLACES.indexOf(m.place)) + Math.max(0, WX.indexOf(m.wx)) +
      b36(m.hour, 1) + b36(m.nb, 1) + b36(m.na, 1) + b36(m.min, 2) + b36(m.seed, 3);
  }
  function decode(code, catalog) {
    const c = String(code || "").toLowerCase().replace(/^m_/, "");
    if (!/^1[prx][0-9a-z]{14}$/.test(c)) return null;
    const n = (a, b) => parseInt(c.slice(a, b), 36);
    const m = {
      kind: c[1] === "r" ? "program" : "practice", idx: n(2, 4), id: null,
      place: PLACES[n(6, 7)] || "shore", wx: WX[n(7, 8)] || "partly",
      hour: clamp(n(8, 9), 0, 23), nb: clamp(n(9, 10), 0, 10), na: clamp(n(10, 11), 0, 10),
      min: n(11, 13), seed: n(13, 16),
    };
    if (c[1] !== "x" && catalog) {
      const list = m.kind === "program" ? catalog.programs : catalog.practices;
      const it = list && list[m.idx];
      // the catalog may have moved on: a practice that no longer matches is left unnamed
      if (it && h2(it.id) === c.slice(4, 6)) m.id = it.id;
    }
    if (c[1] === "x") m.idx = -1;
    return m;
  }

  // ---- the element of a practice
  const CAT = { "дыхание": "air", "зрение": "fire", "тело": "earth", "нейрогимнастика": "earth", "слух": "water", "внимание": "still" };
  function element(category, seed) {
    return CAT[category] || ["air", "water", "earth", "fire", "still"][(seed || 0) % 5];
  }
  function todOf(hour) { return hour < 5 || hour >= 21 ? "night" : hour < 12 ? "morning" : hour < 17 ? "day" : "evening"; }
  // the hour as the height of the sun (radians, as in scene.js): for a guest's sky
  function sunFor(hour) { return clamp(0.95 * Math.sin((Math.PI * (hour + 0.5 - 6)) / 12), -0.38, 0.95); }
  function lightOf(hour) {
    const tod = todOf(hour);
    if (tod === "day") return [255, 248, 228];
    if (tod === "morning") return [255, 226, 186];
    if (tod === "evening") return [255, 196, 150];
    return [255, 214, 160];
  }

  // ---- the trace: a damped harmonograph with the session's restlessness easing out of it
  const FREQ = { air: [2, 3], fire: [3, 4], earth: [1, 1], water: [3, 2], still: [1, 1] };
  function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 1; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
  function tracePoints(m, el) {
    const r = rng(m.seed + 7);
    const [fa, fb] = FREQ[el] || FREQ.air;
    const det = 0.004 + r() * 0.012;
    const fx1 = fa + det, fy1 = fb, fx2 = fb - det * 0.7, fy2 = fa + det * 0.5;
    const p = [r() * TAU, r() * TAU, r() * TAU, r() * TAU];
    if (el === "earth" || el === "still") { p[1] = p[0] + Math.PI / 2; p[3] = p[2] + Math.PI / 2; }
    const loops = clamp(5 + (m.min || 1) * 1.4, 6, 34);
    const T = TAU * loops;
    const endAmp = el === "still" ? 0.04 : 0.16;
    const d = Math.log(1 / endAmp) / T;
    const N = Math.round(clamp(loops * 200, 1200, 6000));
    const a2 = el === "earth" || el === "still" ? 0.25 : 0.55;
    const pts = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), t = u * T, e = Math.exp(-d * t);
      const noise = lerp(m.nb, m.na, u) / 10;
      const j = noise * noise * 0.06 * (Math.sin(t * 7.3 + p[0]) * 0.6 + Math.sin(t * 11.9 + p[1]) * 0.4);
      const x = (Math.sin(fx1 * t + p[0]) + a2 * Math.sin(fx2 * t + p[2])) / (1 + a2);
      const y = (Math.sin(fy1 * t + p[1]) + a2 * Math.sin(fy2 * t + p[3])) / (1 + a2);
      pts[i * 3] = x * e + j;
      pts[i * 3 + 1] = y * e + j * 0.7;
      pts[i * 3 + 2] = e;
    }
    return pts;
  }
  /** Draw the trace up to `upto` (0..1) as light lying on water around (cx, cy), radii rx × ry. */
  function drawTrace(ctx, pts, o) {
    const N = pts.length / 3;
    const last = Math.max(2, Math.floor(N * clamp(o.upto == null ? 1 : o.upto, 0, 1)));
    const [cr, cg, cb] = o.color || [255, 220, 170];
    const rot = o.rot || 0, cs = Math.cos(rot), sn = Math.sin(rot);
    const px = (i) => {
      const X = pts[i * 3] * cs - pts[i * 3 + 1] * sn, Y = pts[i * 3] * sn + pts[i * 3 + 1] * cs;
      // nearer water (lower) is a touch wider: the trace lies on the surface, not on glass
      return [o.cx + X * o.rx * (1 + 0.16 * Y), o.cy + Y * o.ry];
    };
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const S = o.scale || 1;
    const passes = [[9 * S, 0.025], [3 * S, 0.06], [0.9 * S, 0.32]];
    const CH = 120; // chunks: the light fades with the damping, brighter where the session was fresh
    for (const [lw, al] of passes) {
      ctx.lineWidth = lw;
      for (let c0 = 0; c0 < last - 1; c0 += CH) {
        const c1 = Math.min(last - 1, c0 + CH);
        const e = pts[c0 * 3 + 2];
        const fresh = c1 >= last - CH && last < N ? 1.5 : 1; // the pen's tip glows a little
        ctx.strokeStyle = `rgba(${cr},${cg},${cb},${(al * (0.35 + 0.65 * e) * fresh).toFixed(3)})`;
        ctx.beginPath();
        let [x, y] = px(c0);
        ctx.moveTo(x, y);
        for (let i = c0 + 1; i <= c1; i++) { [x, y] = px(i); ctx.lineTo(x, y); }
        ctx.stroke();
      }
    }
    // the pen's point: a small warm spark while it is still drawing
    if (last >= N) { ctx.restore(); return; }
    const [tx, ty] = px(last - 1);
    const g = ctx.createRadialGradient(tx, ty, 0, tx, ty, 14 * S);
    g.addColorStop(0, `rgba(${cr},${cg},${cb},0.55)`);
    g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(tx - 14 * S, ty - 14 * S, 28 * S, 28 * S);
    ctx.restore();
  }

  // ---- the card: 1080 × 1350, the living world behind, the trace on the water, words in the air
  const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", "Noto Serif", Georgia, serif';
  const SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Noto Sans", "Noto Sans Thai", "Helvetica Neue", Arial, sans-serif';
  function wrap(ctx, text, maxW) {
    const words = String(text).split(/\s+/);
    // CJK and Thai have no spaces: break by characters there
    if (words.length === 1 && ctx.measureText(text).width > maxW) {
      const lines = []; let cur = "";
      for (const ch of text) { if (ctx.measureText(cur + ch).width > maxW && cur) { lines.push(cur); cur = ch; } else cur += ch; }
      if (cur) lines.push(cur);
      return lines;
    }
    const lines = []; let cur = "";
    for (const w of words) {
      const next = cur ? cur + " " + w : w;
      if (ctx.measureText(next).width > maxW && cur) { lines.push(cur); cur = w; } else cur = next;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function spaced(ctx, text, x, y, spacing) {
    // letter-spaced small caps, centred (canvas letterSpacing is not everywhere yet)
    // scripts with combining marks or no letter case (Thai, CJK, …) are drawn as they are
    if (/[^\u0000-\u024F\u0400-\u04FF\u2000-\u206F]/.test(text)) { ctx.fillText(text, x, y); return; }
    const chars = [...text];
    const w = chars.reduce((s, ch) => s + ctx.measureText(ch).width + spacing, -spacing);
    let cx = x - w / 2;
    ctx.textAlign = "left";
    for (const ch of chars) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + spacing; }
    ctx.textAlign = "center";
  }
  /**
   * bg: a canvas (the grabbed world) or null; words: { kicker, title, delta, sub, foot }
   */
  function renderCard(bg, m, words, opts = {}) {
    const Wd = opts.w || 1080, Ht = opts.h || 1350;
    const cv = document.createElement("canvas");
    cv.width = Wd; cv.height = Ht;
    const ctx = cv.getContext("2d");
    const night = todOf(m.hour) === "night";
    // the world, cut to the card (keep the horizon and the water)
    ctx.fillStyle = night ? "#0b1220" : "#7f97ad";
    ctx.fillRect(0, 0, Wd, Ht);
    if (bg && bg.width > 4) {
      const s = Math.max(Wd / bg.width, Ht / bg.height);
      const dw = bg.width * s, dh = bg.height * s;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(bg, (Wd - dw) / 2, (Ht - dh) * 0.55, dw, dh);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, Ht);
      g.addColorStop(0, night ? "#0d1628" : "#9fb6c9"); g.addColorStop(0.5, night ? "#1a2638" : "#d8dfe4"); g.addColorStop(1, night ? "#060b14" : "#5d7488");
      ctx.fillStyle = g; ctx.fillRect(0, 0, Wd, Ht);
    }
    // air for the words: soft shade above and below, no frame
    let g = ctx.createLinearGradient(0, 0, 0, Ht * 0.42);
    g.addColorStop(0, "rgba(6,10,18,0.52)"); g.addColorStop(1, "rgba(6,10,18,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, Wd, Ht * 0.42);
    g = ctx.createLinearGradient(0, Ht * 0.7, 0, Ht);
    g.addColorStop(0, "rgba(6,10,18,0)"); g.addColorStop(1, "rgba(6,10,18,0.55)");
    ctx.fillStyle = g; ctx.fillRect(0, Ht * 0.7, Wd, Ht * 0.3);
    // the trace on the water
    const el = element(m.category, m.seed);
    const pts = tracePoints(m, el);
    drawTrace(ctx, pts, { cx: Wd / 2, cy: Ht * 0.69, rx: Wd * 0.36, ry: Ht * 0.1, color: lightOf(m.hour), scale: Wd / 540, rot: ((m.seed % 360) / 360 - 0.5) * 0.3 });
    // words
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 18;
    ctx.fillStyle = "rgba(242,246,250,0.72)";
    ctx.font = `600 ${Math.round(Wd * 0.024)}px ${SANS}`;
    if (words.kicker) spaced(ctx, words.kicker.toUpperCase(), Wd / 2, Ht * 0.105, Wd * 0.006);
    ctx.fillStyle = "rgba(250,252,255,0.96)";
    const fs = Math.round(Wd * 0.068);
    ctx.font = `400 ${fs}px ${SERIF}`;
    const lines = wrap(ctx, words.title || "", Wd * 0.8).slice(0, 3);
    lines.forEach((ln, i) => ctx.fillText(ln, Wd / 2, Ht * 0.105 + fs * 1.45 + i * fs * 1.12));
    if (words.delta) {
      ctx.font = `400 ${Math.round(Wd * 0.06)}px ${SERIF}`;
      ctx.fillStyle = "rgba(250,252,255,0.94)";
      ctx.fillText(words.delta, Wd / 2, Ht * 0.865);
    }
    if (words.sub) {
      ctx.font = `400 ${Math.round(Wd * 0.026)}px ${SANS}`;
      ctx.fillStyle = "rgba(236,242,248,0.78)";
      ctx.fillText(words.sub, Wd / 2, Ht * 0.9);
    }
    if (words.foot) {
      ctx.shadowBlur = 10;
      ctx.font = `600 ${Math.round(Wd * 0.018)}px ${SANS}`;
      ctx.fillStyle = "rgba(236,242,248,0.55)";
      spaced(ctx, words.foot.toUpperCase(), Wd / 2, Ht * 0.958, Wd * 0.005);
    }
    return cv;
  }
  const toBlob = (cv) => new Promise((r) => { try { cv.toBlob((b) => r(b), "image/jpeg", 0.9); } catch (_) { r(null); } });

  // ---- sharing: a picture where the platform takes pictures, the link everywhere
  async function share({ blob, url, text, title, tg, tgLink }) {
    const file = blob && typeof File !== "undefined" ? new File([blob], "moment.jpg", { type: "image/jpeg" }) : null;
    if (file && navigator.canShare && navigator.share) {
      try {
        if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: `${text}\n${url}`, title }); return "shared"; }
      } catch (e) { if (e && e.name === "AbortError") return "cancel"; }
    }
    if (tg && typeof tg.openTelegramLink === "function") {
      try { tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(tgLink || url)}&text=${encodeURIComponent(text)}`); return "telegram"; } catch (_) {}
    }
    if (navigator.share) {
      try { await navigator.share({ url, text, title }); return "shared"; } catch (e) { if (e && e.name === "AbortError") return "cancel"; }
    }
    let copied = false;
    try { if (navigator.clipboard) { await navigator.clipboard.writeText(url); copied = true; } } catch (_) {}
    if (blob) {
      try {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "moment.jpg";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        return copied ? "saved+copied" : "saved";
      } catch (_) {}
    }
    return copied ? "copied" : "none";
  }

  // ---- words (interface languages as in js/i18n.js)
  const W = {
    ru: { "mo.stone": "момент", "mo.share": "поделиться", "mo.home": "на берег", "mo.mine": "моя очередь", "mo.mineAny": "побыть здесь",
      "mo.guest": "кто-то побыл здесь", "mo.invite": "Этот момент — для тебя. Побудь здесь и ты.", "mo.text": "Мой момент тишины: {title}",
      "mo.copied": "ссылка скопирована", "mo.saved": "картинка сохранена", "mo.savedCopied": "картинка сохранена, ссылка скопирована",
      "mo.tod.morning": "утро", "mo.tod.day": "день", "mo.tod.evening": "вечер", "mo.tod.night": "ночь", "mo.min": "{n} мин", "mo.quiet": "тишина", "mo.yours": "твой след на воде" },
    en: { "mo.stone": "moment", "mo.share": "share", "mo.home": "to the shore", "mo.mine": "my turn", "mo.mineAny": "stay here",
      "mo.guest": "someone was here", "mo.invite": "This moment is for you. Stay here a while too.", "mo.text": "My moment of quiet: {title}",
      "mo.copied": "link copied", "mo.saved": "picture saved", "mo.savedCopied": "picture saved, link copied",
      "mo.tod.morning": "morning", "mo.tod.day": "day", "mo.tod.evening": "evening", "mo.tod.night": "night", "mo.min": "{n} min", "mo.quiet": "quiet", "mo.yours": "your trace on the water" },
    uk: { "mo.stone": "мить", "mo.share": "поділитися", "mo.home": "на берег", "mo.mine": "моя черга", "mo.mineAny": "побути тут",
      "mo.guest": "хтось побув тут", "mo.invite": "Ця мить — для тебе. Побудь тут і ти.", "mo.text": "Моя мить тиші: {title}",
      "mo.copied": "посилання скопійовано", "mo.saved": "картинку збережено", "mo.savedCopied": "картинку збережено, посилання скопійовано",
      "mo.tod.morning": "ранок", "mo.tod.day": "день", "mo.tod.evening": "вечір", "mo.tod.night": "ніч", "mo.min": "{n} хв", "mo.quiet": "тиша", "mo.yours": "твій слід на воді" },
    es: { "mo.stone": "momento", "mo.share": "compartir", "mo.home": "a la orilla", "mo.mine": "mi turno", "mo.mineAny": "quedarme aquí",
      "mo.guest": "alguien estuvo aquí", "mo.invite": "Este momento es para ti. Quédate aquí tú también.", "mo.text": "Mi momento de calma: {title}",
      "mo.copied": "enlace copiado", "mo.saved": "imagen guardada", "mo.savedCopied": "imagen guardada, enlace copiado",
      "mo.tod.morning": "mañana", "mo.tod.day": "día", "mo.tod.evening": "tarde", "mo.tod.night": "noche", "mo.min": "{n} min", "mo.quiet": "calma", "mo.yours": "tu huella en el agua" },
    fr: { "mo.stone": "instant", "mo.share": "partager", "mo.home": "vers la rive", "mo.mine": "à mon tour", "mo.mineAny": "rester ici",
      "mo.guest": "quelqu’un était ici", "mo.invite": "Cet instant est pour toi. Reste ici, toi aussi.", "mo.text": "Mon instant de calme : {title}",
      "mo.copied": "lien copié", "mo.saved": "image enregistrée", "mo.savedCopied": "image enregistrée, lien copié",
      "mo.tod.morning": "matin", "mo.tod.day": "jour", "mo.tod.evening": "soir", "mo.tod.night": "nuit", "mo.min": "{n} min", "mo.quiet": "calme", "mo.yours": "ta trace sur l’eau" },
    de: { "mo.stone": "Moment", "mo.share": "teilen", "mo.home": "zum Ufer", "mo.mine": "ich bin dran", "mo.mineAny": "hier bleiben",
      "mo.guest": "jemand war hier", "mo.invite": "Dieser Moment ist für dich. Bleib auch du eine Weile.", "mo.text": "Mein Moment der Stille: {title}",
      "mo.copied": "Link kopiert", "mo.saved": "Bild gespeichert", "mo.savedCopied": "Bild gespeichert, Link kopiert",
      "mo.tod.morning": "Morgen", "mo.tod.day": "Tag", "mo.tod.evening": "Abend", "mo.tod.night": "Nacht", "mo.min": "{n} Min", "mo.quiet": "Stille", "mo.yours": "deine Spur auf dem Wasser" },
    it: { "mo.stone": "momento", "mo.share": "condividi", "mo.home": "alla riva", "mo.mine": "tocca a me", "mo.mineAny": "restare qui",
      "mo.guest": "qualcuno è stato qui", "mo.invite": "Questo momento è per te. Resta qui anche tu.", "mo.text": "Il mio momento di quiete: {title}",
      "mo.copied": "link copiato", "mo.saved": "immagine salvata", "mo.savedCopied": "immagine salvata, link copiato",
      "mo.tod.morning": "mattino", "mo.tod.day": "giorno", "mo.tod.evening": "sera", "mo.tod.night": "notte", "mo.min": "{n} min", "mo.quiet": "quiete", "mo.yours": "la tua traccia sull’acqua" },
    pt: { "mo.stone": "momento", "mo.share": "partilhar", "mo.home": "para a margem", "mo.mine": "minha vez", "mo.mineAny": "ficar aqui",
      "mo.guest": "alguém esteve aqui", "mo.invite": "Este momento é para você. Fique aqui também.", "mo.text": "Meu momento de calma: {title}",
      "mo.copied": "link copiado", "mo.saved": "imagem salva", "mo.savedCopied": "imagem salva, link copiado",
      "mo.tod.morning": "manhã", "mo.tod.day": "dia", "mo.tod.evening": "tarde", "mo.tod.night": "noite", "mo.min": "{n} min", "mo.quiet": "calma", "mo.yours": "seu rastro na água" },
    tr: { "mo.stone": "an", "mo.share": "paylaş", "mo.home": "kıyıya", "mo.mine": "sıra bende", "mo.mineAny": "burada kal",
      "mo.guest": "biri buradaydı", "mo.invite": "Bu an senin için. Sen de biraz burada kal.", "mo.text": "Sessizlik anım: {title}",
      "mo.copied": "bağlantı kopyalandı", "mo.saved": "resim kaydedildi", "mo.savedCopied": "resim kaydedildi, bağlantı kopyalandı",
      "mo.tod.morning": "sabah", "mo.tod.day": "gündüz", "mo.tod.evening": "akşam", "mo.tod.night": "gece", "mo.min": "{n} dk", "mo.quiet": "sessizlik", "mo.yours": "sudaki izin" },
    th: { "mo.stone": "ขณะนี้", "mo.share": "แบ่งปัน", "mo.home": "กลับริมน้ำ", "mo.mine": "ตาฉันบ้าง", "mo.mineAny": "อยู่ตรงนี้",
      "mo.guest": "มีใครบางคนเคยอยู่ตรงนี้", "mo.invite": "ขณะนี้เป็นของคุณ ลองอยู่ตรงนี้สักพัก", "mo.text": "ขณะแห่งความสงบของฉัน: {title}",
      "mo.copied": "คัดลอกลิงก์แล้ว", "mo.saved": "บันทึกภาพแล้ว", "mo.savedCopied": "บันทึกภาพและคัดลอกลิงก์แล้ว",
      "mo.tod.morning": "เช้า", "mo.tod.day": "กลางวัน", "mo.tod.evening": "เย็น", "mo.tod.night": "กลางคืน", "mo.min": "{n} นาที", "mo.quiet": "ความสงบ", "mo.yours": "รอยของคุณบนผิวน้ำ" },
    vi: { "mo.stone": "khoảnh khắc", "mo.share": "chia sẻ", "mo.home": "về bờ", "mo.mine": "đến lượt tôi", "mo.mineAny": "ở lại đây",
      "mo.guest": "đã có ai đó ở đây", "mo.invite": "Khoảnh khắc này dành cho bạn. Hãy ở lại đây một chút.", "mo.text": "Khoảnh khắc tĩnh lặng của tôi: {title}",
      "mo.copied": "đã sao chép liên kết", "mo.saved": "đã lưu ảnh", "mo.savedCopied": "đã lưu ảnh, đã sao chép liên kết",
      "mo.tod.morning": "buổi sáng", "mo.tod.day": "ban ngày", "mo.tod.evening": "buổi tối", "mo.tod.night": "ban đêm", "mo.min": "{n} phút", "mo.quiet": "tĩnh lặng", "mo.yours": "dấu vết của bạn trên mặt nước" },
    id: { "mo.stone": "momen", "mo.share": "bagikan", "mo.home": "ke tepi", "mo.mine": "giliranku", "mo.mineAny": "tinggal di sini",
      "mo.guest": "seseorang pernah di sini", "mo.invite": "Momen ini untukmu. Tinggallah di sini sebentar.", "mo.text": "Momen tenangku: {title}",
      "mo.copied": "tautan disalin", "mo.saved": "gambar disimpan", "mo.savedCopied": "gambar disimpan, tautan disalin",
      "mo.tod.morning": "pagi", "mo.tod.day": "siang", "mo.tod.evening": "sore", "mo.tod.night": "malam", "mo.min": "{n} mnt", "mo.quiet": "hening", "mo.yours": "jejakmu di air" },
    zh: { "mo.stone": "此刻", "mo.share": "分享", "mo.home": "回到岸边", "mo.mine": "轮到我", "mo.mineAny": "在这里待一会",
      "mo.guest": "有人曾在这里", "mo.invite": "这一刻属于你。也在这里待一会吧。", "mo.text": "我的安静时刻：{title}",
      "mo.copied": "链接已复制", "mo.saved": "图片已保存", "mo.savedCopied": "图片已保存，链接已复制",
      "mo.tod.morning": "清晨", "mo.tod.day": "白天", "mo.tod.evening": "傍晚", "mo.tod.night": "夜晚", "mo.min": "{n} 分钟", "mo.quiet": "安静", "mo.yours": "你在水面的痕迹" },
    ja: { "mo.stone": "いま", "mo.share": "シェア", "mo.home": "岸へ", "mo.mine": "わたしの番", "mo.mineAny": "ここにいる",
      "mo.guest": "誰かがここにいた", "mo.invite": "この瞬間はあなたのために。あなたもここで少し過ごして。", "mo.text": "私の静かなひととき：{title}",
      "mo.copied": "リンクをコピーしました", "mo.saved": "画像を保存しました", "mo.savedCopied": "画像を保存し、リンクをコピーしました",
      "mo.tod.morning": "朝", "mo.tod.day": "昼", "mo.tod.evening": "夕方", "mo.tod.night": "夜", "mo.min": "{n}分", "mo.quiet": "静けさ", "mo.yours": "水面のあなたの軌跡" },
    ko: { "mo.stone": "순간", "mo.share": "공유", "mo.home": "물가로", "mo.mine": "내 차례", "mo.mineAny": "여기 머물기",
      "mo.guest": "누군가 여기 있었어요", "mo.invite": "이 순간은 당신을 위한 것. 당신도 잠시 머물러요.", "mo.text": "나의 고요한 순간: {title}",
      "mo.copied": "링크를 복사했어요", "mo.saved": "그림을 저장했어요", "mo.savedCopied": "그림 저장, 링크 복사 완료",
      "mo.tod.morning": "아침", "mo.tod.day": "낮", "mo.tod.evening": "저녁", "mo.tod.night": "밤", "mo.min": "{n}분", "mo.quiet": "고요", "mo.yours": "물 위의 당신의 흔적" },
  };
  if (window.DSMi18n) Object.entries(W).forEach(([l, d]) => window.DSMi18n.extend(l, d));

  window.DSMMoment = { PLACES, WX, encode, decode, element, todOf, sunFor, lightOf, tracePoints, drawTrace, renderCard, toBlob, share };
})();
