/* DSM · the quiet call: the bot writes in the morning and/or evening, only to those who agreed.
 * The server is server/ in this repository. While SERVER is empty there is no trace of the call in the app.
 * To switch it on: put the server's address here AND into connect-src in index.html, raise ?v= of this file. */
(function () {
  "use strict";
  const SERVER = "https://keepandcalm-call.aricatume.workers.dev";
  const KEY = "dsm_call_v1"; // {morning, evening} in minutes: what the server knows, so the app need not ask each time
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  const I = window.DSMi18n;

  const can = () => Boolean(SERVER && tg && tg.initData && tg.isVersionAtLeast && tg.isVersionAtLeast("6.9"));
  function mine() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (_) { return null; } }
  function keep(r) {
    try { if (r.on) localStorage.setItem(KEY, JSON.stringify({ morning: r.morning, evening: r.evening })); else localStorage.removeItem(KEY); } catch (_) {}
  }
  function zone() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (_) { return "UTC"; } }
  async function ask(what, more) {
    const ctl = new AbortController();
    const slow = setTimeout(() => ctl.abort(), 12000);
    try {
      // plain text on purpose: the browser then needs no second, "may I?" request
      const res = await fetch(`${SERVER}/api`, { method: "POST", signal: ctl.signal, body: JSON.stringify({ do: what, initData: tg.initData, tz: zone(), lang: I.lang, ...more }) });
      const r = await res.json();
      if (r.ok && !/^c_/.test(what)) keep(r);
      return r;
    } catch (_) {
      return { ok: false, why: "later" };
    } finally { clearTimeout(slow); }
  }
  const mayWrite = () => new Promise((ok) => {
    const u = tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (mine() || (u && u.allows_write_to_pm)) return ok(true);
    try { tg.requestWriteAccess((yes) => ok(Boolean(yes))); } catch (_) { ok(false); }
  });

  window.DSMRemind = {
    can, mine,
    load: () => ask("get"),
    /** a minute for a whole chat (js/rites/lake.js): c_in, c_see, c_done, c_get, c_set, c_off */
    chat: (what, more) => (can() ? ask(what, more) : Promise.resolve({ ok: false, why: "later" })),
    /** asks Telegram's permission when it is needed; {ok, on, …} or {ok:false, why:"write"|"later"} */
    async set(morning, evening) {
      if (morning == null && evening == null) return ask("off");
      if (!(await mayWrite())) return { ok: false, why: "write" };
      return ask("set", { morning, evening });
    },
    /** the person is here (done: has just practised): the bot will not call right after that */
    here(done) { if (can() && mine()) ask("here", { done: Boolean(done) }); },
  };

  const L = (title, sub, morning, evening, off, privacy, write, later, set, invite) => ({
    "call.title": title, "call.sub": sub, "call.morning": morning, "call.evening": evening, "call.off": off,
    "call.privacy": privacy, "call.write": write, "call.later": later, "call.set": set, "call.invite": invite,
  });
  const X = {
    ru: L("Позвать тебя?", "Бот напишет тихо, без звука. Коснись камня, чтобы выбрать время.", "Утром", "Вечером", "не звать", "Для этого сервер хранит твой Telegram ID, язык, часовой пояс, выбранное время и когда ты заходишь. Выключишь оба камня, и он всё это сотрёт.", "Telegram не разрешил боту писать. Коснись камня ещё раз и ответь «Разрешить».", "Сейчас не получилось. Попробуй чуть позже.", "Тихий зов", "Позвать тебя завтра?"),
    en: L("Shall I call you?", "The bot writes softly, without a sound. Touch a stone to choose a time.", "Morning", "Evening", "no call", "For this the server keeps your Telegram ID, language, time zone, the times you chose and when you visit. Switch both stones off and it erases all of it.", "Telegram didn't let the bot write. Touch the stone again and answer “Allow”.", "It didn't work just now. Try again a little later.", "Quiet call", "Shall I call you tomorrow?"),
    uk: L("Покликати тебе?", "Бот напише тихо, без звуку. Торкнися каменя, щоб обрати час.", "Вранці", "Увечері", "не кликати", "Для цього сервер зберігає твій Telegram ID, мову, часовий пояс, обраний час і коли ти заходиш. Вимкнеш обидва камені, і він усе це зітре.", "Telegram не дозволив боту писати. Торкнися каменя ще раз і відповідай «Дозволити».", "Зараз не вийшло. Спробуй трохи пізніше.", "Тихий поклик", "Покликати тебе завтра?"),
    es: L("¿Te llamo?", "El bot escribe en silencio, sin sonido. Toca una piedra para elegir la hora.", "Por la mañana", "Por la noche", "no llamar", "Para esto el servidor guarda tu ID de Telegram, idioma, zona horaria, las horas elegidas y cuándo entras. Si apagas las dos piedras, lo borra todo.", "Telegram no dejó escribir al bot. Toca la piedra otra vez y responde «Permitir».", "Ahora no ha funcionado. Inténtalo un poco más tarde.", "Llamada tranquila", "¿Te llamo mañana?"),
    fr: L("Je t'appelle ?", "Le bot écrit doucement, sans bruit. Touche une pierre pour choisir l'heure.", "Le matin", "Le soir", "pas d'appel", "Pour cela, le serveur garde ton ID Telegram, ta langue, ton fuseau horaire, les heures choisies et tes visites. Éteins les deux pierres et il efface tout.", "Telegram n'a pas laissé le bot écrire. Touche encore la pierre et réponds « Autoriser ».", "Ça n'a pas marché. Réessaie un peu plus tard.", "Appel discret", "Je t'appelle demain ?"),
    de: L("Soll ich dich rufen?", "Der Bot schreibt leise, ohne Ton. Berühre einen Stein, um die Zeit zu wählen.", "Morgens", "Abends", "nicht rufen", "Dafür speichert der Server deine Telegram-ID, Sprache, Zeitzone, die gewählten Zeiten und wann du hier bist. Schaltest du beide Steine aus, löscht er alles.", "Telegram hat dem Bot das Schreiben nicht erlaubt. Berühre den Stein noch einmal und antworte „Erlauben“.", "Gerade hat es nicht geklappt. Versuch es etwas später.", "Leiser Ruf", "Soll ich dich morgen rufen?"),
    it: L("Ti chiamo?", "Il bot scrive piano, senza suono. Tocca una pietra per scegliere l'ora.", "Al mattino", "Alla sera", "non chiamare", "Per questo il server conserva il tuo ID Telegram, la lingua, il fuso orario, gli orari scelti e quando entri. Spegni entrambe le pietre e cancella tutto.", "Telegram non ha permesso al bot di scrivere. Tocca di nuovo la pietra e rispondi «Consenti».", "Ora non ha funzionato. Riprova tra poco.", "Richiamo quieto", "Ti chiamo domani?"),
    pt: L("Quer que eu chame você?", "O bot escreve baixinho, sem som. Toque numa pedra para escolher a hora.", "De manhã", "À noite", "não chamar", "Para isso o servidor guarda seu ID do Telegram, idioma, fuso horário, os horários escolhidos e quando você entra. Desligue as duas pedras e ele apaga tudo.", "O Telegram não deixou o bot escrever. Toque na pedra de novo e responda “Permitir”.", "Agora não deu certo. Tente um pouco mais tarde.", "Chamado suave", "Quer que eu chame você amanhã?"),
    tr: L("Seni çağırayım mı?", "Bot sessizce yazar, ses çıkarmaz. Saat seçmek için bir taşa dokun.", "Sabah", "Akşam", "çağırma", "Bunun için sunucu Telegram kimliğini, dilini, saat dilimini, seçtiğin saatleri ve ne zaman geldiğini saklar. İki taşı da kapatırsan hepsini siler.", "Telegram botun yazmasına izin vermedi. Taşa yeniden dokun ve “İzin ver” de.", "Şu an olmadı. Biraz sonra tekrar dene.", "Sessiz çağrı", "Yarın seni çağırayım mı?"),
    th: L("ให้เรียกคุณไหม", "บอตจะเขียนมาเบาๆ แบบไม่มีเสียง แตะก้อนหินเพื่อเลือกเวลา", "ตอนเช้า", "ตอนค่ำ", "ไม่ต้องเรียก", "เพื่อการนี้ เซิร์ฟเวอร์จะเก็บ Telegram ID ภาษา เขตเวลา เวลาที่คุณเลือก และเวลาที่คุณเข้ามา ถ้าปิดหินทั้งสองก้อน ข้อมูลทั้งหมดจะถูกลบ", "Telegram ยังไม่อนุญาตให้บอตเขียนหาคุณ แตะหินอีกครั้งแล้วตอบ “อนุญาต”", "ตอนนี้ยังไม่สำเร็จ ลองใหม่อีกสักครู่", "เสียงเรียกเงียบๆ", "พรุ่งนี้ให้เรียกคุณไหม"),
    vi: L("Mình gọi bạn nhé?", "Bot nhắn thật khẽ, không có tiếng. Chạm vào viên đá để chọn giờ.", "Buổi sáng", "Buổi tối", "không gọi", "Để làm việc này, máy chủ lưu Telegram ID, ngôn ngữ, múi giờ, giờ bạn chọn và lúc bạn ghé vào. Tắt cả hai viên đá là mọi thứ được xoá.", "Telegram chưa cho bot nhắn. Chạm lại viên đá và trả lời “Cho phép”.", "Lúc này chưa được. Thử lại sau một chút.", "Tiếng gọi khẽ", "Ngày mai mình gọi bạn nhé?"),
    id: L("Mau kupanggil?", "Bot menulis pelan, tanpa suara. Sentuh batu untuk memilih waktu.", "Pagi", "Malam", "jangan panggil", "Untuk ini server menyimpan ID Telegram, bahasa, zona waktu, jam yang kamu pilih, dan kapan kamu datang. Matikan kedua batu dan semuanya dihapus.", "Telegram belum mengizinkan bot menulis. Sentuh batunya lagi dan jawab “Izinkan”.", "Belum berhasil sekarang. Coba lagi sebentar nanti.", "Panggilan pelan", "Mau kupanggil besok?"),
    zh: L("要我叫你吗？", "机器人会轻轻发来消息，没有声音。触碰石头来选择时间。", "早晨", "晚上", "不用叫", "为此，服务器会保存你的 Telegram ID、语言、时区、所选时间以及你来访的时间。把两块石头都关掉，它就会全部删除。", "Telegram 没有允许机器人发消息。请再碰一下石头并选择“允许”。", "刚才没有成功，请稍后再试。", "轻声呼唤", "明天要我叫你吗？"),
    ja: L("お呼びしましょうか？", "ボットが音を立てずにそっと書きます。石に触れて時間を選んでください。", "朝", "夜", "呼ばない", "そのためにサーバーは、Telegram ID、言語、タイムゾーン、選んだ時刻、訪れた時を保存します。石を両方オフにすると、すべて消去されます。", "Telegram がボットの送信を許可していません。もう一度石に触れて「許可」を選んでください。", "うまくいきませんでした。少し後でもう一度どうぞ。", "静かな呼び声", "明日、お呼びしましょうか？"),
    ko: L("불러 드릴까요?", "봇이 소리 없이 조용히 메시지를 보내요. 돌을 만져 시간을 고르세요.", "아침", "저녁", "부르지 않기", "이를 위해 서버는 Telegram ID, 언어, 시간대, 고른 시간, 방문한 때를 보관해요. 두 돌을 모두 끄면 전부 지워져요.", "Telegram이 봇의 메시지를 허용하지 않았어요. 돌을 다시 만지고 ‘허용’을 선택하세요.", "지금은 되지 않았어요. 잠시 후 다시 해 보세요.", "조용한 부름", "내일 불러 드릴까요?"),
  };
  const CHAT = {
    ru: "Позвать в свой чат", en: "Invite to a chat", uk: "Покликати у свій чат", es: "Llevar a un chat", fr: "Inviter dans un chat", de: "In einen Chat holen", it: "Porta in una chat", pt: "Levar para um chat", tr: "Bir sohbete çağır", th: "ชวนเข้าแชต", vi: "Mời vào nhóm chat", id: "Ajak ke obrolan", zh: "邀请到群聊", ja: "チャットに招く", ko: "채팅방에 초대",
  };
  for (const k of Object.keys(X)) I.extend(k, { ...X[k], "call.chat": CHAT[k] });
})();
