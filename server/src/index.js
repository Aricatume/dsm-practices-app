/* The bot's quiet call: morning and/or evening, only to those who agreed in the app.
 *   POST /api  — the app (signed by Telegram: initData): get | set | off | here
 *                A minute for a whole chat (chats.js): c_get | c_set | c_off | c_in | c_see | c_done
 *   POST /tg   — Telegram: the "stop calling" button, /start, /stop, a blocked bot, a group the bot was added to
 *   GET  /     — a page for the owner: does everything work; its button connects the bot
 *   every minute — whom to call now
 * Kept about a person: Telegram id, language, time zone, the two times, when they last came. "Off" erases it. */
import { nextCall, knownZone } from "./when.js";
import { WORDS, words } from "./words.js";
import { tell, hmac, hex, unreachable, minutes, appLang } from "./common.js";
import { TABLES, chatApi, groupHook, chatsAll } from "./chats.js";

const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const LATE = 90 * MIN;        // a call later than this is not a morning call any more: skip it
const JUST_DONE = 3 * HOUR;   // they have just practised: no need to call
const GONE = 14 * DAY;        // have not come for this long: say goodbye and stop
const SIGNED_FOR = 2 * DAY;   // how long the app's signature is accepted

/* ---------------------------------------------------------------- storage */
let tables = null;
function db(env) {
  tables = tables || env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS people (id INTEGER PRIMARY KEY, lang TEXT NOT NULL, tz TEXT NOT NULL, morning INTEGER, evening INTEGER, next_at INTEGER NOT NULL, slot TEXT NOT NULL, seen INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS people_next ON people (next_at)"),
    ...TABLES.map((q) => env.DB.prepare(q)),
  ]).catch((e) => { tables = null; throw e; });
  return tables.then(() => env.DB);
}
const forget = (d, id) => d.prepare("DELETE FROM people WHERE id = ?").bind(id).run();

/* ---------------------------------------------------------------- Telegram */
function letter(env, id, lang, text, slot) {
  const w = words(lang);
  return {
    chat_id: id, text, disable_notification: true,
    reply_markup: { inline_keyboard: [
      [{ text: w.open, url: `${env.APP_LINK}?startapp=src_call-${slot}` }],
      ...(slot === "bye" ? [] : [[{ text: w.off, callback_data: "off" }]]),
    ] },
  };
}
/* ---------------------------------------------------------------- signatures */
function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i += 1) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
/** the person Telegram vouches for, or null */
export async function whoIs(initData, token, now) {
  if (typeof initData !== "string" || initData.length > 4096) return null;
  const p = new URLSearchParams(initData);
  const hash = p.get("hash") || "";
  p.delete("hash");
  const check = [...p].map(([k, v]) => `${k}=${v}`).sort().join("\n");
  if (!same(hex(await hmac(await hmac("WebAppData", token), check)), hash)) return null;
  if (now - Number(p.get("auth_date")) * 1000 > SIGNED_FOR) return null;
  try { const u = JSON.parse(p.get("user")); return Number.isSafeInteger(u.id) ? u : null; } catch (_) { return null; }
}
const hookSecret = async (env) => hex(await hmac(env.BOT_TOKEN, "keepandcalm webhook"));

/* ---------------------------------------------------------------- the app */
const view = (r) => (r ? { ok: true, on: true, morning: r.morning, evening: r.evening } : { ok: true, on: false });

async function api(req, env, now) {
  let q;
  try { q = JSON.parse(await req.text()); } catch (_) { return [400, { ok: false, why: "bad" }]; }
  const user = await whoIs(q && q.initData, env.BOT_TOKEN, now);
  if (!user) return [401, { ok: false, why: "who" }];
  const d = await db(env);
  if (/^c_/.test(q.do)) return chatApi(q, user, env, d, now);
  const row = await d.prepare("SELECT * FROM people WHERE id = ?").bind(user.id).first();

  if (q.do === "get") return [200, view(row)];
  if (q.do === "off") { if (row) await forget(d, user.id); return [200, view(null)]; }
  if (q.do === "here") {
    if (!row) return [200, view(null)];
    // the person travels and switches languages: the call follows them
    const tz = knownZone(q.tz) ? q.tz : row.tz;
    const lang = WORDS[q.lang] ? q.lang : row.lang;
    const c = tz === row.tz ? { at: row.next_at, slot: row.slot } : nextCall({ ...row, tz }, now);
    await d.prepare("UPDATE people SET seen = ?, done = ?, tz = ?, lang = ?, next_at = ?, slot = ? WHERE id = ?")
      .bind(now, q.done ? now : row.done, tz, lang, c.at, c.slot, user.id).run();
    return [200, view(row)];
  }
  if (q.do === "set") {
    const p = { morning: minutes(q.morning), evening: minutes(q.evening), tz: knownZone(q.tz) ? q.tz : "UTC", lang: WORDS[q.lang] ? q.lang : "en" };
    const c = nextCall(p, now);
    if (!c) { if (row) await forget(d, user.id); return [200, view(null)]; }
    // the first yes is answered at once: the person sees what a call looks like, and we know it reaches them
    if (!row) {
      const r = await tell(env, "sendMessage", letter(env, user.id, p.lang, words(p.lang).hello, "hello"));
      if (!r.ok) return [200, { ok: false, why: unreachable(r) ? "write" : "later" }];
    }
    await d.prepare(`INSERT INTO people (id, lang, tz, morning, evening, next_at, slot, seen) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
      ON CONFLICT (id) DO UPDATE SET lang = ?2, tz = ?3, morning = ?4, evening = ?5, next_at = ?6, slot = ?7, seen = ?8, done = 0`)
      .bind(user.id, p.lang, p.tz, p.morning, p.evening, c.at, c.slot, now).run();
    return [200, view(p)];
  }
  return [400, { ok: false, why: "bad" }];
}

/* ---------------------------------------------------------------- the bot */
async function hook(req, env) {
  if (!same(req.headers.get("X-Telegram-Bot-Api-Secret-Token") || "", await hookSecret(env))) return new Response("", { status: 401 });
  const u = await req.json();
  const d = await db(env);
  if (await groupHook(u, env, d, Date.now())) return new Response("");
  const langOf = async (id, from) => {
    const r = await d.prepare("SELECT lang FROM people WHERE id = ?").bind(id).first();
    return r ? r.lang : appLang(from);
  };
  if (u.callback_query && u.callback_query.data === "off") {
    const { id, from, message } = u.callback_query;
    const w = words(await langOf(from.id, from));
    await forget(d, from.id);
    await tell(env, "answerCallbackQuery", { callback_query_id: id });
    if (message) await tell(env, "editMessageText", { chat_id: from.id, message_id: message.message_id, text: w.stopped });
  } else if (u.message && u.message.chat.type === "private" && /^\/stop\b/.test(u.message.text || "")) {
    const { from } = u.message;
    const w = words(await langOf(from.id, from));
    await forget(d, from.id);
    await tell(env, "sendMessage", { chat_id: from.id, text: w.stopped, disable_notification: true });
  } else if (u.message && u.message.chat.type === "private" && /^\/start\b/.test(u.message.text || "")) {
    // the mark in t.me/<bot>?start=src_ads1__p_balans goes on into the app; the reminders stay as they are
    const { from } = u.message;
    const w = words(await langOf(from.id, from));
    const mark = (u.message.text.match(/^\/start\s+([\w-]{1,64})$/) || [])[1] || "";
    const app = /(^|__)src_/.test(mark) ? mark : ["src_bot", mark].filter(Boolean).join("__");
    await tell(env, "sendMessage", { chat_id: from.id, text: w.start, reply_markup: { inline_keyboard: [[{ text: w.enter, url: `${env.APP_LINK}?startapp=${app}` }]] } });
  } else if (u.my_chat_member && u.my_chat_member.chat.type === "private" && u.my_chat_member.new_chat_member.status === "kicked") {
    await forget(d, u.my_chat_member.chat.id);
  }
  return new Response("");
}

/* ---------------------------------------------------------------- every minute */
export async function callAll(env, now) {
  const d = await db(env);
  const n = Math.max(1, Math.min(1200, Number(env.PER_MINUTE) || 40));
  const { results } = await d.prepare("SELECT * FROM people WHERE next_at <= ? ORDER BY next_at LIMIT ?").bind(now, n).all();
  if (!results.length) return { due: 0, sent: 0, used: 0 };

  // first the next date, then the message: if this run breaks off, a call is lost, never doubled
  const claimed = await d.batch(results.map((r) => {
    const c = nextCall(r, Math.max(now, r.next_at));
    return d.prepare("UPDATE people SET next_at = ?, slot = ? WHERE id = ? AND next_at = ?").bind(c.at, c.slot, r.id, r.next_at);
  }));
  const mine = results.filter((r, i) => claimed[i].meta.changes === 1 && now - r.next_at < LATE && r.next_at - r.done > JUST_DONE);

  const day = Math.floor(now / DAY);
  const gone = [];
  let sent = 0, halt = false;
  for (let i = 0; i < mine.length && !halt; i += 5) {
    const t0 = Date.now();
    await Promise.all(mine.slice(i, i + 5).map(async (r) => {
      const w = words(r.lang);
      const bye = now - r.seen > GONE;
      const res = await tell(env, "sendMessage", bye ? letter(env, r.id, r.lang, w.bye, "bye") : letter(env, r.id, r.lang, w[r.slot][day % w[r.slot].length], r.slot));
      if (res.ok) sent += 1;
      if (unreachable(res) || (bye && res.ok)) gone.push(r.id);
      if (res.error_code === 429) halt = true; // Telegram asks for a pause: the rest of this minute stays silent
    }));
    // Telegram allows about 30 messages a second; five per 200 ms is 25
    if (mine.length > i + 5) await new Promise((r) => setTimeout(r, Math.max(0, 200 - (Date.now() - t0))));
  }
  if (gone.length) await d.batch(gone.map((id) => d.prepare("DELETE FROM people WHERE id = ?").bind(id)));
  return { due: results.length, sent, gone: gone.length, halt, used: mine.length };
}

/* ---------------------------------------------------------------- the owner's page */
async function status(env, url, connect) {
  const line = (ok, text) => `<p>${ok ? "✓" : "○"} ${text}</p>`;
  const out = [];
  let button = "";
  if (!env.BOT_TOKEN) out.push(line(false, "Токен бота ещё не вписан: Settings → Variables and Secrets → Add → Secret, имя BOT_TOKEN."));
  else {
    const me = await tell(env, "getMe");
    if (!me.ok && !me.error_code) out.push(line(false, "Telegram сейчас не отвечает. Обнови страницу через минуту."));
    else if (!me.ok) out.push(line(false, "Telegram не принимает этот токен. Проверь его в @BotFather и впиши заново."));
    else {
      const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
      out.push(line(true, `Токен подходит: @${esc(me.result.username)}`));
      out.push(line(me.result.can_join_groups, me.result.can_join_groups ? "Бота можно добавлять в чаты" : "Бота нельзя добавить в чат: @BotFather → /setjoingroups → бот → Enable"));
      out.push(line(!me.result.can_read_all_group_messages, me.result.can_read_all_group_messages ? "Бот может видеть переписку в чатах: @BotFather → /setprivacy → бот → Enable" : "Переписку в чатах бот не видит"));
      const own = `${url.origin}/tg`;
      const cur = await tell(env, "getWebhookInfo");
      let at = cur.ok ? cur.result.url : null;
      if (connect && (at === "" || at === own)) { // again after a new token: the hook's secret is made from it
        const r = await tell(env, "setWebhook", { url: own, secret_token: await hookSecret(env), allowed_updates: ["message", "callback_query", "my_chat_member"] });
        if (r.ok) at = own;
      }
      if (at === own) { out.push(line(true, "Бот подключён: кнопка «Больше не звать» работает")); button = "Подключить заново"; }
      else if (at) out.push(line(false, "У бота уже есть другой сервер. Я его не трогаю: сначала нужно решить, как им ужиться."));
      else { out.push(line(false, "Бот ещё не подключён")); button = "Подключить бота"; }
    }
  }
  try { await db(env); out.push(line(true, "Память на месте")); } catch (_) { out.push(line(false, "Нет базы DB")); }
  return new Response(`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Тихий зов</title>
<style>body{font:17px/1.5 system-ui;background:#0b1220;color:#dfe9f2;max-width:32em;margin:12vh auto;padding:0 24px}button{font:inherit;padding:12px 22px;border:0;border-radius:24px;background:#9fc7b8;color:#0b1220}</style>
<h1>Тихий зов</h1>${out.join("")}${button ? `<form method="post" action="/connect"><button>${button}</button></form>` : ""}</html>`,
  { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const at = `${req.method} ${url.pathname}`;
    if (at === "GET /") return status(env, url, false);
    if (at === "POST /connect") return status(env, url, true);
    if (!env.BOT_TOKEN) return new Response("", { status: 503 });
    if (at === "POST /tg") return hook(req, env);
    if (at === "POST /api") {
      const [code, body] = await api(req, env, Date.now());
      return Response.json(body, { status: code, headers: { "Access-Control-Allow-Origin": env.APP_ORIGIN, "Cache-Control": "no-store" } });
    }
    return new Response("", { status: 404 });
  },
  async scheduled(ev, env) {
    if (!env.BOT_TOKEN) return;
    const now = Date.now();
    let r = { used: 0 };
    try {
      r = await callAll(env, now);
      if (r.due) console.log(JSON.stringify(r));
    } finally { // whatever happens to the personal calls, the chats get what is left of this minute's requests
      if (!r.halt) {
        const c = await chatsAll(env, await db(env), now, (Number(env.PER_MINUTE) || 40) + 8 - r.used);
        if (c.sent || c.edited) console.log(JSON.stringify({ chats: c }));
      }
    }
  },
};
