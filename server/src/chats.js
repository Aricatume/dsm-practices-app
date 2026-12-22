/* A minute of quiet for a whole chat. The bot is added to a group, somebody there chooses the hour in the app,
 * and once a day the bot writes one message without a sound. Whoever presses its button breathes for a minute on the
 * chat's lake and sees the others as lights. The same message then says how many lights there were: no second message.
 *
 * Kept about a chat: its Telegram id, language, time zone, the hour, who chose it, the id of today's message.
 * Kept about those who come: a mark made from the chat and the person with the server's secret (not a name, not an id),
 * the last time, how many days. Switching off erases all of it. What people write in the chat is never kept or used. */
import { nextAt, knownZone } from "./when.js";
import { WORDS, words } from "./words.js";
import { CHAT, chatWords, lights } from "./chat-words.js";
import { tell, hmac, hex, unreachable, minutes, appLang } from "./common.js";

const MIN = 60000;
const LATE = 90 * MIN;     // as with the personal calls: too late is silence
const NOW = 80000;         // a light counts as "here now" for this long after the person came
const SETTLE = 15000;      // the message is rewritten a little after somebody has finished, together with the next ones
const EMPTY = 7;           // so many calls in a row without anyone: one goodbye, and the bot stops by itself
const ASK_AGAIN = MIN;     // adding by link tells us twice (added + /start): answer once
const SHOWN = 200;         // lights drawn on one lake

export const TABLES = [
  "CREATE TABLE IF NOT EXISTS chats (code TEXT PRIMARY KEY, chat INTEGER NOT NULL UNIQUE, lang TEXT NOT NULL, tz TEXT NOT NULL DEFAULT 'UTC', at INTEGER, boss INTEGER, next_at INTEGER, turn INTEGER NOT NULL DEFAULT 0, msg INTEGER, edit_at INTEGER, empty INTEGER NOT NULL DEFAULT 0, asked INTEGER NOT NULL DEFAULT 0, ask_msg INTEGER)",
  "CREATE INDEX IF NOT EXISTS chats_next ON chats (next_at)",
  "CREATE INDEX IF NOT EXISTS chats_edit ON chats (edit_at)",
  "CREATE TABLE IF NOT EXISTS guests (code TEXT NOT NULL, who TEXT NOT NULL, turn INTEGER NOT NULL, seen INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0, days INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (code, who)) WITHOUT ROWID",
];

const botName = (env) => new URL(env.APP_LINK).pathname.split("/")[1];
const link = (env, what, code) => `${env.APP_LINK}?startapp=${what}_${code}__src_chat`;
const clock = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
const spot = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const city = (tz) => (tz === "UTC" ? tz : tz.split("/").pop().replace(/_/g, " "));

function erase(d, code) {
  return d.batch([d.prepare("DELETE FROM guests WHERE code = ?").bind(code), d.prepare("DELETE FROM chats WHERE code = ?").bind(code)]);
}

/* ---------------------------------------------------------------- messages */
const keys = (...rows) => ({ inline_keyboard: rows.filter(Boolean) });
const lakeKey = (env, w, r) => [{ text: w.lake, url: link(env, "g", r.code) }];
function opening(env, r) {
  const w = chatWords(r.lang);
  if (r.at == null) {
    return { text: w.ask, reply_markup: keys([{ text: w.pick, url: link(env, "h", r.code) }], [{ text: w.now, url: link(env, "g", r.code) }]) };
  }
  return {
    text: w.set.replace("{t}", `${clock(r.at)} (${city(r.tz)})`).replace("{off}", `/stop@${botName(env)}`),
    reply_markup: keys(lakeKey(env, w, r), [{ text: w.change, url: link(env, "h", r.code) }]),
  };
}
async function open(env, d, r) {
  const res = await tell(env, "sendMessage", { chat_id: r.chat, disable_notification: true, ...opening(env, r) });
  if (res.ok && res.result) await d.prepare("UPDATE chats SET ask_msg = ? WHERE code = ?").bind(res.result.message_id ?? null, r.code).run();
}

/* ---------------------------------------------------------------- Telegram tells us about a group; true: it was about one */
export async function groupHook(u, env, d, now) {
  const about = u.message || u.my_chat_member;
  if (!about) return false;
  const { chat, from } = about;
  if (chat.type === "private") return false;
  if (chat.type !== "group" && chat.type !== "supergroup") return true;
  const row = () => d.prepare("SELECT * FROM chats WHERE chat = ?").bind(chat.id).first();

  const hello = async () => {
    const code = hex(crypto.getRandomValues(new Uint8Array(10)));
    const l = appLang(from);
    const r = await d.prepare("INSERT INTO chats (code, chat, lang, asked) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (chat) DO UPDATE SET asked = ?4 WHERE asked < ?5")
      .bind(code, chat.id, CHAT[l] ? l : "en", now, now - ASK_AGAIN).run();
    if (r.meta.changes) await open(env, d, await row());
  };

  if (u.my_chat_member) {
    const inside = (m) => ["member", "administrator"].includes(m.status) || (m.status === "restricted" && m.is_member);
    const was = inside(u.my_chat_member.old_chat_member), is = inside(u.my_chat_member.new_chat_member);
    if (is && !was) await hello();
    if (!is) { const r = await row(); if (r) await erase(d, r.code); }
    return true;
  }
  const { message: m } = u;
  if (m.migrate_to_chat_id) { await moved(d, chat.id, m.migrate_to_chat_id); return true; }
  // only a command addressed to this very bot; everything else that may reach us is let go unread
  const cmd = (m.text || "").match(/^\/(start|stop)@(\w+)/);
  if (!cmd || cmd[2].toLowerCase() !== botName(env).toLowerCase()) return true;
  if (cmd[1] === "start") { await hello(); return true; }
  const r = await row();
  const asChat = m.sender_chat && m.sender_chat.id === chat.id; // an anonymous admin
  if (r && (r.at == null || asChat || await rules(env, r, from && from.id))) {
    await erase(d, r.code);
    await tell(env, "sendMessage", { chat_id: chat.id, text: words(r.lang).stopped, disable_notification: true });
  }
  return true;
}
// a group became a supergroup: the same chat under a new id
function moved(d, from, to) {
  return d.batch([
    d.prepare("DELETE FROM chats WHERE chat = ?2 AND at IS NULL AND EXISTS (SELECT 1 FROM chats WHERE chat = ?1)").bind(from, to),
    d.prepare("UPDATE OR IGNORE chats SET chat = ?2, msg = NULL, ask_msg = NULL WHERE chat = ?1").bind(from, to),
  ]);
}
// who may change the hour or switch it off: whoever chose it, and the chat's admins
async function rules(env, r, id) {
  if (!id) return false;
  if (r.boss === id) return true;
  const a = await tell(env, "getChatAdministrators", { chat_id: r.chat });
  return Boolean(a.ok && Array.isArray(a.result) && a.result.some((x) => x.user && x.user.id === id));
}

/* ---------------------------------------------------------------- the app: the hour, and the lake */
export async function chatApi(q, user, env, d, now) {
  const bad = [400, { ok: false, why: "bad" }];
  if (typeof q.c !== "string" || !/^[0-9a-f]{20}$/.test(q.c)) return bad;
  const r = await d.prepare("SELECT * FROM chats WHERE code = ?").bind(q.c).first();
  if (!r) return [200, { ok: true, gone: true, now }];
  const hour = async (x) => ({ ok: true, on: x.at != null, at: x.at, tz: x.tz, may: x.at == null || await rules(env, x, user.id) });

  if (q.do === "c_get") return [200, await hour(r)];
  if (q.do === "c_set" || q.do === "c_off") {
    if (r.at != null && !(await rules(env, r, user.id))) return [200, { ok: false, why: "may" }];
    if (q.do === "c_off") {
      await erase(d, r.code);
      const said = { chat_id: r.chat, text: words(r.lang).stopped };
      const e = r.ask_msg ? await tell(env, "editMessageText", { ...said, message_id: r.ask_msg }) : { ok: false };
      if (!e.ok) await tell(env, "sendMessage", { ...said, disable_notification: true });
      return [200, { ok: true, on: false }];
    }
    const at = minutes(q.at);
    if (at == null) return bad;
    const x = { ...r, at, tz: knownZone(q.tz) ? q.tz : "UTC", lang: CHAT[q.lang] ? q.lang : r.lang, boss: r.boss ?? user.id };
    // once a day means once a day: a new hour starts tomorrow when today's message is already out
    let next = nextAt(x.tz, at, now);
    if (r.next_at && r.msg && next < r.next_at - 12 * 60 * MIN) next = nextAt(x.tz, at, next);
    await d.prepare("UPDATE chats SET at = ?, tz = ?, lang = ?, boss = ?, next_at = ?, empty = 0 WHERE code = ?").bind(at, x.tz, x.lang, x.boss, next, r.code).run();
    // the opening message itself changes; a new one only when it is gone
    const e = r.ask_msg ? await tell(env, "editMessageText", { chat_id: r.chat, message_id: r.ask_msg, ...opening(env, x) }) : { ok: false };
    if (!e.ok && !/not modified/i.test(e.description || "")) await open(env, d, x);
    return [200, { ...(await hour({ ...x, boss: user.id })), first: r.at == null, next }];
  }

  const who = hex(await hmac(env.BOT_TOKEN, `guest ${r.code} ${user.id}`)).slice(0, 20);
  let mine = null;
  if (q.do === "c_in") {
    mine = await d.prepare("SELECT * FROM guests WHERE code = ? AND who = ?").bind(r.code, who).first();
    await d.prepare(`INSERT INTO guests (code, who, turn, seen) VALUES (?1, ?2, ?3, ?4)
      ON CONFLICT (code, who) DO UPDATE SET done = CASE WHEN turn = ?3 THEN done ELSE 0 END, turn = ?3, seen = ?4`).bind(r.code, who, r.turn, now).run();
  } else if (q.do === "c_done") {
    const c = await d.prepare("UPDATE guests SET done = 1, days = days + 1, seen = ? WHERE code = ? AND who = ? AND turn = ? AND done = 0").bind(now, r.code, who, r.turn).run();
    if (c.meta.changes && r.msg) await d.prepare("UPDATE chats SET edit_at = ? WHERE code = ? AND edit_at IS NULL").bind(now + SETTLE, r.code).run();
  } else if (q.do !== "c_see") return bad;

  const { results } = await d.prepare("SELECT who, seen, done FROM guests WHERE code = ? AND turn = ? AND (done = 1 OR seen > ?) ORDER BY seen DESC LIMIT ?")
    .bind(r.code, r.turn, now - NOW, SHOWN).all();
  // a light's place is drawn from the mark and the day: nobody can be followed from one day to the next
  const list = results.filter((g) => g.who !== who).map((g) => ({ s: spot(`${g.who} ${r.turn}`), now: now - g.seen < NOW && !g.done ? 1 : 0 }));
  return [200, {
    ok: true, now, on: r.at != null, lights: list,
    ...(q.do === "c_in" ? { fresh: !mine, back: Boolean(mine && mine.days > 0 && mine.turn !== r.turn && now - mine.seen > 8 * 60 * MIN) } : {}),
  }];
}

/* ---------------------------------------------------------------- every minute; room: outgoing requests left in this run */
export async function chatsAll(env, d, now, room) {
  let sent = 0, edited = 0, halt = false;
  const calls = Math.floor(room / 2) - 1; // a call is at most two requests: take the empty old message away, write the new one
  if (calls < 1) return { sent, edited };
  const { results: due } = await d.prepare(`SELECT *, (SELECT count(*) FROM guests g WHERE g.code = chats.code AND g.turn = chats.turn AND g.done = 1) AS n
    FROM chats WHERE next_at <= ? ORDER BY next_at LIMIT ?`).bind(now, calls).all();
  let used = 0;
  const each = async (list, fn) => {
    for (let i = 0; i < list.length && !halt; i += 5) {
      const t0 = Date.now();
      await Promise.all(list.slice(i, i + 5).map(fn));
      if (list.length > i + 5) await new Promise((r) => setTimeout(r, Math.max(0, 200 - (Date.now() - t0))));
    }
  };
  const ask = async (method, body) => {
    used += 1;
    const res = await tell(env, method, body);
    if (res.error_code === 429) halt = true;
    return res;
  };
  if (due.length) {
    // first the next date and a new day on the lake, then the message: a broken run loses a call, never doubles it
    const claimed = await d.batch(due.map((r) => {
      const next = nextAt(r.tz, r.at, Math.max(now, r.next_at));
      return now - r.next_at < LATE
        ? d.prepare("UPDATE chats SET next_at = ?, turn = turn + 1, empty = ?, msg = NULL, edit_at = NULL WHERE code = ? AND next_at = ?").bind(next, r.n || !r.msg ? 0 : r.empty + 1, r.code, r.next_at)
        : d.prepare("UPDATE chats SET next_at = ? WHERE code = ? AND next_at = ?").bind(next, r.code, r.next_at);
    }));
    const mine = due.filter((r, i) => claimed[i].meta.changes === 1 && now - r.next_at < LATE);
    await each(mine, async (r) => {
      const w = chatWords(r.lang);
      if (r.msg && !r.n) await ask("deleteMessage", { chat_id: r.chat, message_id: r.msg }); // nobody came: no trace of it either
      const bye = !r.n && r.msg && r.empty + 1 >= EMPTY;
      const res = await ask("sendMessage", bye
        ? { chat_id: r.chat, disable_notification: true, text: w.bye.replace("{on}", `/start@${botName(env)}`) }
        : { chat_id: r.chat, disable_notification: true, text: w.call[(r.turn + 1) % w.call.length], reply_markup: keys(lakeKey(env, w, r)) });
      const to = res.parameters && res.parameters.migrate_to_chat_id;
      if (to) { await moved(d, r.chat, to); await d.prepare("UPDATE chats SET next_at = ? WHERE code = ?").bind(now, r.code).run(); return; }
      if (unreachable(res) || (bye && res.ok)) { await erase(d, r.code); return; }
      if (res.ok) {
        sent += 1;
        if (res.result) await d.prepare("UPDATE chats SET msg = ? WHERE code = ?").bind(res.result.message_id ?? null, r.code).run();
      }
    });
  }
  if (halt || room - used < 1) return { sent, edited };

  const { results: fresh } = await d.prepare(`SELECT code, chat, lang, msg, edit_at, (SELECT count(*) FROM guests g WHERE g.code = chats.code AND g.turn = chats.turn AND g.done = 1) AS n
    FROM chats WHERE edit_at <= ? ORDER BY edit_at LIMIT ?`).bind(now, Math.min(20, room - used)).all();
  if (fresh.length) {
    await d.batch(fresh.map((r) => d.prepare("UPDATE chats SET edit_at = NULL WHERE code = ? AND edit_at = ?").bind(r.code, r.edit_at)));
    await each(fresh.filter((r) => r.msg && r.n), async (r) => {
      const w = chatWords(r.lang);
      const res = await ask("editMessageText", { chat_id: r.chat, message_id: r.msg, text: w.sum.replace("{l}", lights(r.lang, r.n)), reply_markup: keys(lakeKey(env, w, r)) });
      if (res.ok) edited += 1;
    });
  }
  return { sent, edited };
}
