/* DSM Voice — a quiet guide for eyes-closed practice, via the device's own speech synthesis
 * (offline on iOS/Android/desktop, in every language the device has a voice for).
 * Falls back silently when no voice exists for the language. */
(function () {
  "use strict";
  const synth = window.speechSynthesis || null;
  const LOCALE = { ru: "ru-RU", en: "en-US", uk: "uk-UA", es: "es-ES", fr: "fr-FR", de: "de-DE", it: "it-IT", pt: "pt-BR", tr: "tr-TR", th: "th-TH", vi: "vi-VN", id: "id-ID", zh: "zh-CN", ja: "ja-JP", ko: "ko-KR" };
  let voices = [];
  // voices that sound like a person rather than a reader: iOS/macOS "Enhanced"/"Premium" (also localised),
  // Siri, Android/Chrome "Natural"/"Neural"/"Wavenet"
  const GOOD = /(premium|enhanced|natural|neural|siri|wavenet|улучш|расширен|премиум|amélior|erweitert|mejorad|nâng cao|ขั้นสูง)/i;
  const load = () => { try { voices = synth ? synth.getVoices() : []; } catch (_) { voices = []; } };
  if (synth) { load(); try { synth.addEventListener("voiceschanged", load); } catch (_) { synth.onvoiceschanged = load; } }

  function pick(lang) {
    const loc = LOCALE[lang] || lang;
    const base = loc.slice(0, 2).toLowerCase();
    const cands = voices.filter((v) => (v.lang || "").toLowerCase().replace("_", "-").startsWith(base));
    if (!cands.length) return null;
    // prefer natural/enhanced/premium voices and exact locale
    const rank = (v) => (GOOD.test(v.name) ? 4 : 0) + ((v.lang || "").replace("_", "-") === loc ? 2 : 0) + (v.localService ? 1 : 0);
    return cands.sort((a, b) => rank(b) - rank(a))[0];
  }
  /** a voice good enough to guide a breath practice, or null (then guide with sound instead) */
  function good(lang) { if (!voices.length) load(); const v = pick(lang); return v && GOOD.test(v.name) ? v : null; }
  function enabled() { try { return localStorage.getItem("dsm_voice") !== "0"; } catch (_) { return true; } }
  function setEnabled(on) { try { localStorage.setItem("dsm_voice", on ? "1" : "0"); } catch (_) {} if (!on) cancel(); }
  function available(lang) { if (!synth) return false; if (!voices.length) load(); return Boolean(pick(lang)) || !voices.length; }
  function say(text, lang, opts = {}) {
    if (!synth || !text || (!opts.force && !enabled())) return;
    try {
      if (opts.interrupt !== false) synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = pick(lang);
      if (v) u.voice = v;
      u.lang = (v && v.lang) || LOCALE[lang] || lang;
      u.rate = opts.rate || 0.9;
      u.pitch = opts.pitch || 0.96;
      u.volume = opts.volume ?? 0.9;
      synth.speak(u);
    } catch (_) {}
  }
  function cancel() { try { synth && synth.cancel(); } catch (_) {} }
  window.DSMVoice = { say, cancel, enabled, setEnabled, available, good };
})();
