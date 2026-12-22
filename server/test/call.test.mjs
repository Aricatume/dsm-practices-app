import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { nextAt, nextCall } from "../src/when.js";
import { WORDS } from "../src/words.js";
import { CHAT, lights } from "../src/chat-words.js";
import worker, { callAll } from "../src/index.js";

const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const TOKEN = "1:test";
const iso = (ms) => new Date(ms).toISOString().slice(0, 16);

// D1 on top of node's own SQLite: the same SQL runs for real
function fakeD1() {
  const s = new DatabaseSync(":memory:");
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => s.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: s.prepare(sql).all(...args) }),
    run: async () => ({ meta: { changes: Number(s.prepare(sql).run(...args).changes) } }),
  });
  return { raw: s, prepare: (q) => stmt(q), batch: async (l) => { const o = []; for (const x of l) o.push(await x.run()); return o; } };
}
const sentTo = [];
let answer = () => ({ ok: true, result: {} });
globalThis.fetch = async (url, o) => {
  const method = String(url).split("/").pop();
  const body = JSON.parse(o.body);
  sentTo.push({ method, ...body });
  return Response.json(answer(method, body));
};
// one database for the file: the worker keeps "tables are made" per process, as an isolate does
const DB = fakeD1();
const env = { BOT_TOKEN: TOKEN, DB, APP_ORIGIN: "https://app.test", APP_LINK: "https://t.me/b/a", PER_MINUTE: "40" };
const clean = () => { try { DB.raw.exec("DELETE FROM people; DELETE FROM chats; DELETE FROM guests"); } catch (_) {} sentTo.length = 0; answer = () => ({ ok: true, result: {} }); };
const row = (id) => DB.raw.prepare("SELECT * FROM people WHERE id = ?").get(id);

function sign(id, { token = TOKEN, age = 0 } = {}) {
  const p = new URLSearchParams({ auth_date: String(Math.floor((Date.now() - age) / 1000)), query_id: "q", signature: "s", user: JSON.stringify({ id, first_name: "Я & ты", language_code: "ru" }) });
  const check = [...p].map(([k, v]) => `${k}=${v}`).sort().join("\n");
  p.set("hash", createHmac("sha256", createHmac("sha256", "WebAppData").update(token).digest()).update(check).digest("hex"));
  return p.toString();
}
const ask = async (body) => { const r = await worker.fetch(new Request("https://w.test/api", { method: "POST", body: JSON.stringify(body) }), env); return [r.status, await r.json()]; };
const secret = createHmac("sha256", TOKEN).update("keepandcalm webhook").digest("hex");
const fromTg = (u, s = secret) => worker.fetch(new Request("https://w.test/tg", { method: "POST", headers: { "X-Telegram-Bot-Api-Secret-Token": s }, body: JSON.stringify(u) }), env);
const agree = (id, more) => ask({ do: "set", initData: sign(id), morning: 480, evening: 1290, tz: "Asia/Saigon", lang: "ru", ...more });
const due = (id, at, more = {}) => { for (const [k, v] of Object.entries({ next_at: at, ...more })) DB.raw.prepare(`UPDATE people SET ${k} = ? WHERE id = ?`).run(v, id); };

test("8:00 is 8:00 where the person is, across clock changes", () => {
  assert.equal(iso(nextAt("Asia/Saigon", 480, Date.parse("2026-12-22T03:00Z"))), "2026-12-23T01:00");
  assert.equal(iso(nextAt("Asia/Saigon", 480, Date.parse("2026-12-22T00:59Z"))), "2026-12-22T01:00");
  assert.equal(iso(nextAt("Europe/Berlin", 480, Date.parse("2027-03-27T12:00Z"))), "2027-03-28T06:00"); // summer time begins
  assert.equal(iso(nextAt("Europe/Berlin", 480, Date.parse("2027-10-30T12:00Z"))), "2027-10-31T07:00"); // and ends
  assert.equal(iso(nextAt("Pacific/Kiritimati", 480, Date.parse("2026-12-22T17:00Z"))), "2026-12-22T18:00");
  assert.equal(iso(nextAt("Asia/Kolkata", 480, Date.parse("2026-12-22T00:00Z"))), "2026-12-22T02:30");
  const at = Date.parse("2026-12-22T01:00Z");
  assert.ok(nextAt("Asia/Saigon", 480, at) === at + DAY); // strictly after
  assert.deepEqual(nextCall({ tz: "UTC", morning: null, evening: 1290 }, at).slot, "e");
  assert.equal(nextCall({ tz: "UTC", morning: null, evening: null }, at), null);
});

test("every language has every line", () => {
  assert.equal(Object.keys(WORDS).length, 15);
  for (const [l, w] of Object.entries(WORDS)) {
    assert.equal(w.m.length, 3, l); assert.equal(w.e.length, 3, l);
    for (const k of ["start", "enter", "open", "off", "hello", "stopped", "bye"]) assert.ok(w[k], `${l}.${k}`);
  }
});

test("only Telegram's signature opens the door", async () => {
  clean();
  assert.equal((await ask({ do: "get", initData: sign(1, { token: "2:other" }) }))[0], 401);
  assert.equal((await ask({ do: "get", initData: sign(1, { age: 3 * DAY }) }))[0], 401);
  assert.equal((await ask({ do: "get", initData: sign(1).replace("%22id%22%3A1", "%22id%22%3A2") }))[0], 401);
  assert.equal((await ask({ do: "get" }))[0], 401);
  assert.deepEqual(await ask({ do: "get", initData: sign(1) }), [200, { ok: true, on: false }]);
  assert.equal((await fromTg({}, "wrong")).status, 401);
});

test("agree, change the time, switch off", async () => {
  clean();
  assert.deepEqual(await agree(5), [200, { ok: true, on: true, morning: 480, evening: 1290 }]);
  assert.equal(sentTo.length, 1);
  assert.equal(sentTo[0].text, WORDS.ru.hello);
  assert.equal(sentTo[0].disable_notification, true);
  await agree(5, { morning: 420, evening: null });
  assert.equal(sentTo.length, 1); // hello is said once
  assert.equal(row(5).morning, 420); assert.equal(row(5).evening, null);
  assert.deepEqual(await ask({ do: "off", initData: sign(5) }), [200, { ok: true, on: false }]);
  assert.equal(row(5), undefined);
});

test("the bot may not write: nothing is kept, the app is told why", async () => {
  clean();
  answer = () => ({ ok: false, error_code: 403, description: "Forbidden: bot can't initiate conversation with a user" });
  assert.deepEqual(await agree(6), [200, { ok: false, why: "write" }]);
  assert.equal(row(6), undefined);
});

test("the minute: calls once, moves on, skips the late and those who just practised", async () => {
  clean();
  for (const id of [1, 2, 3, 4]) await agree(id);
  sentTo.length = 0;
  const now = Date.now();
  due(1, now - MIN, { slot: "m" });
  due(2, now - 2 * HOUR, { slot: "m" });
  due(3, now - MIN, { slot: "e", done: now - HOUR });
  due(4, now + HOUR);
  assert.equal((await callAll(env, now)).sent, 1);
  assert.equal(sentTo[0].chat_id, 1);
  assert.ok(WORDS.ru.m.includes(sentTo[0].text));
  assert.equal(sentTo[0].reply_markup.inline_keyboard[0][0].url, "https://t.me/b/a?startapp=src_call-m");
  assert.equal((await callAll(env, now)).due, 0);
  for (const id of [1, 2, 3]) assert.ok(row(id).next_at > now);
});

test("two weeks away: one goodbye and silence; a blocked bot is forgotten", async () => {
  clean();
  await agree(1); await agree(2);
  sentTo.length = 0;
  const now = Date.now();
  due(1, now - MIN, { seen: now - 15 * DAY });
  due(2, now - MIN);
  answer = (m, b) => (b.chat_id === 2 ? { ok: false, error_code: 403, description: "Forbidden: bot was blocked by the user" } : { ok: true });
  await callAll(env, now);
  assert.equal(sentTo.find((x) => x.chat_id === 1).text, WORDS.ru.bye);
  assert.equal(row(1), undefined); assert.equal(row(2), undefined);
});

test("Telegram asks to slow down: this minute stops, nobody is lost", async () => {
  clean();
  for (let id = 1; id <= 12; id += 1) await agree(id);
  sentTo.length = 0;
  DB.raw.prepare("UPDATE people SET next_at = ?").run(Date.now() - MIN);
  answer = () => ({ ok: false, error_code: 429, parameters: { retry_after: 5 } });
  assert.equal((await callAll(env, Date.now())).halt, true);
  assert.equal(sentTo.length, 5);
  assert.equal(DB.raw.prepare("SELECT count(*) n FROM people").get().n, 12);
});

test("coming back and travelling move the clock; the button and /stop erase", async () => {
  clean();
  await agree(1);
  const before = row(1).next_at;
  await ask({ do: "here", initData: sign(1), tz: "America/New_York", lang: "en", done: true });
  assert.equal(row(1).tz, "America/New_York"); assert.equal(row(1).lang, "en");
  assert.notEqual(row(1).next_at, before); assert.ok(row(1).done > 0);
  await fromTg({ callback_query: { id: "c", data: "off", from: { id: 1 }, message: { message_id: 9 } } });
  assert.equal(row(1), undefined);
  assert.equal(sentTo.at(-1).text, WORDS.en.stopped);
  await agree(2);
  await fromTg({ message: { text: "/stop", chat: { type: "private" }, from: { id: 2, language_code: "ru" } } });
  assert.equal(row(2), undefined);
});

test("another server's webhook is never replaced", async () => {
  clean();
  const press = async () => (await worker.fetch(new Request("https://w.test/connect", { method: "POST" }), env)).text();
  answer = (m) => ({ ok: true, result: m === "getMe" ? { username: "b" } : m === "getWebhookInfo" ? { url: "https://other.test" } : true });
  assert.match(await press(), /другой сервер/);
  assert.ok(!sentTo.some((x) => x.method === "setWebhook"));
  answer = (m) => ({ ok: true, result: m === "getMe" ? { username: "b" } : m === "getWebhookInfo" ? { url: "" } : true });
  const page = await press();
  assert.match(page, /Бот подключён/);
  assert.ok(!page.includes(TOKEN));
  assert.equal(sentTo.find((x) => x.method === "setWebhook").url, "https://w.test/tg");
  // a new token: the same button renews our own webhook
  sentTo.length = 0;
  answer = (m) => ({ ok: true, result: m === "getMe" ? { username: "b" } : m === "getWebhookInfo" ? { url: "https://w.test/tg" } : true });
  await press();
  assert.ok(sentTo.some((x) => x.method === "setWebhook"));
});

test("/start: a greeting, the mark goes into the app, nobody is signed up", async () => {
  clean();
  const start = async (text, language_code) => { await fromTg({ message: { text, chat: { type: "private" }, from: { id: 3, language_code } } }); return sentTo.at(-1); };
  const link = (m) => m.reply_markup.inline_keyboard[0][0].url;
  const m = await start("/start src_ads1__p_balans", "ru");
  assert.equal(m.text, WORDS.ru.start);
  assert.equal(link(m), "https://t.me/b/a?startapp=src_ads1__p_balans");
  assert.equal(link(await start("/start", "pt-br")), "https://t.me/b/a?startapp=src_bot");
  assert.equal(sentTo.at(-1).text, WORDS.pt.start);
  assert.equal(link(await start("/start p_balans", "xx")), "https://t.me/b/a?startapp=src_bot__p_balans");
  assert.equal(link(await start("/start a&b=<c>", "kk")), "https://t.me/b/a?startapp=src_bot");
  assert.equal(sentTo.at(-1).text, WORDS.ru.start);
  assert.equal(row(3), undefined);
});

/* ---------------------------------------------------------------- a minute for a whole chat */
const G = { id: -100, type: "supergroup" };
const added = (chat = G, from = { id: 1, language_code: "ru" }) => fromTg({ my_chat_member: { chat, from, old_chat_member: { status: "left" }, new_chat_member: { status: "member" } } });
const says = (text, from = { id: 1, language_code: "ru" }, more = {}) => fromTg({ message: { text, chat: G, from, ...more } });
const chat = (id = -100) => DB.raw.prepare("SELECT * FROM chats WHERE chat = ?").get(id);
const guests = () => DB.raw.prepare("SELECT count(*) n FROM guests").get().n;
let mid = 100;
const tgWith = (more = {}) => (m, b) => (more[m] ? more[m](b) : { ok: true, result: m === "sendMessage" ? { message_id: (mid += 1) } : m === "getChatAdministrators" ? [{ user: { id: 9 } }] : true });
const run = () => worker.scheduled({}, env);
const c = (what, id, more) => ask({ do: `c_${what}`, initData: sign(id), c: chat() ? chat().code : "0".repeat(20), tz: "Asia/Ho_Chi_Minh", lang: "ru", ...more }).then((r) => r[1]);
const dueChat = (set = "") => DB.raw.exec(`UPDATE chats SET next_at = ${Date.now() - MIN}${set}`);
async function chatOn() { clean(); answer = tgWith(); await added(); assert.equal((await c("set", 1, { at: 780 })).ok, true); sentTo.length = 0; }

test("chat words: every language has every line, plurals work", () => {
  assert.deepEqual(Object.keys(CHAT).sort(), Object.keys(WORDS).sort());
  for (const [l, w] of Object.entries(CHAT)) {
    for (const k of ["ask", "pick", "now", "set", "lake", "change", "sum", "bye"]) assert.ok(w[k], `${l}.${k}`);
    assert.equal(w.call.length, 3, l);
    assert.ok(w.set.includes("{t}") && w.set.includes("{off}") && w.sum.includes("{l}") && w.bye.includes("{on}"), l);
    for (const n of [1, 2, 5, 21]) assert.match(lights(l, n), new RegExp(`${n}`), l);
  }
  assert.deepEqual([1, 3, 7, 11, 21].map((n) => lights("ru", n)), ["1 огонёк", "3 огонька", "7 огоньков", "11 огоньков", "21 огонёк"]);
});

test("added to a chat: one opening message even when Telegram tells twice, no call before the hour is chosen", async () => {
  clean(); answer = tgWith();
  await added();
  await says("/start@b minute");
  assert.equal(sentTo.length, 1);
  assert.equal(sentTo[0].text, CHAT.ru.ask);
  assert.match(sentTo[0].reply_markup.inline_keyboard[0][0].url, /^https:\/\/t\.me\/b\/a\?startapp=h_[0-9a-f]{20}__src_chat$/);
  assert.ok(sentTo[0].reply_markup.inline_keyboard.flat().every((b) => new URL(b.url).searchParams.get("startapp").length <= 64));
  await run();
  assert.equal(sentTo.length, 1);
});

test("what people write in the chat is not answered and not kept; other bots' commands neither", async () => {
  await chatOn();
  for (const t of ["hello", "/start", "/stop", "/stop@other_bot", "say /stop@b"]) await says(t, { id: 9 });
  await fromTg({ message: { text: "/start", chat: { id: -5, type: "channel" }, from: { id: 1 } } });
  assert.equal(sentTo.length, 0);
  assert.ok(chat());
  assert.equal(DB.raw.prepare("SELECT count(*) n FROM people").get().n, 0);
});

test("the hour: whoever chose it and the admins may change it, others may not", async () => {
  await chatOn();
  assert.equal(chat().at, 780); assert.equal(chat().tz, "Asia/Ho_Chi_Minh"); assert.equal(chat().boss, 1);
  assert.deepEqual(await c("set", 2, { at: 60 }), { ok: false, why: "may" });
  assert.deepEqual(await c("off", 2), { ok: false, why: "may" });
  assert.equal((await c("get", 2)).may, false);
  assert.equal((await c("get", 9)).may, true);
  sentTo.length = 0;
  assert.equal((await c("set", 9, { at: 1260 })).ok, true);
  const e = sentTo.find((x) => x.method === "editMessageText");
  assert.match(e.text, /21:00 \(Ho Chi Minh\)/); assert.match(e.text, /\/stop@b/);
  assert.ok(!sentTo.some((x) => x.method === "sendMessage"));
  assert.equal(chat().boss, 1);
  await says("/stop@b", { id: 2 });
  assert.ok(chat());
  await says("/stop@b", { id: 9 });
  assert.equal(chat(), undefined);
});

test("a new hour never makes a second call the same day", async () => {
  await chatOn();
  dueChat(); await run();
  const now = Date.now(), soon = new Date(now + 7 * HOUR + 10 * MIN); // ten minutes from now by the chat's clock
  await c("set", 1, { at: soon.getUTCHours() * 60 + soon.getUTCMinutes() });
  assert.ok(chat().next_at - now > 12 * HOUR);
});

test("the day of a chat: one silent call, lights on the lake, the same message says how many", async () => {
  await chatOn();
  dueChat(); await run();
  assert.equal(sentTo.length, 1);
  assert.equal(sentTo[0].disable_notification, true);
  assert.ok(CHAT.ru.call.includes(sentTo[0].text));
  assert.match(sentTo[0].reply_markup.inline_keyboard[0][0].url, /startapp=g_[0-9a-f]{20}__src_chat$/);
  await run();
  assert.equal(sentTo.length, 1); // once a day
  assert.ok(chat().next_at > Date.now());

  let r = await c("in", 1);
  assert.deepEqual(r.lights, []); assert.equal(r.fresh, true); assert.equal(r.back, false);
  r = await c("in", 2);
  assert.equal(r.lights.length, 1); assert.equal(r.lights[0].now, 1);
  assert.deepEqual(Object.keys(r.lights[0]).sort(), ["now", "s"]); // a place and nothing else
  await c("done", 1); await c("done", 1); await c("done", 2);
  assert.equal((await c("see", 3)).lights.length, 2);
  await c("in", 3); // came and left
  DB.raw.exec("UPDATE chats SET edit_at = 1");
  sentTo.length = 0;
  await run(); await run();
  assert.equal(sentTo.length, 1);
  assert.equal(sentTo[0].method, "editMessageText");
  assert.equal(sentTo[0].text, "Минута тишины. Сегодня на озере 2 огонька.");
  const kept = JSON.stringify(DB.raw.prepare("SELECT who FROM guests").all());
  assert.ok(!/"who":"[123]"/.test(kept));

  // the next day the lake is empty again, yesterday's message stays, the first person is back
  dueChat(); DB.raw.exec("UPDATE guests SET seen = seen - 86400000");
  sentTo.length = 0;
  await run();
  assert.deepEqual(sentTo.map((x) => x.method), ["sendMessage"]);
  r = await c("in", 1);
  assert.deepEqual(r.lights, []); assert.equal(r.back, true); assert.equal(r.fresh, false);
});

test("nobody came: the old message goes away; after a week one goodbye and silence", async () => {
  await chatOn();
  dueChat(); await run();
  for (let i = 1; i < 7; i += 1) {
    sentTo.length = 0; dueChat(); await run();
    assert.deepEqual(sentTo.map((x) => x.method), ["deleteMessage", "sendMessage"]);
  }
  sentTo.length = 0; dueChat(); await run();
  assert.match(sentTo.at(-1).text, /\/start@b$/);
  assert.equal(sentTo.at(-1).reply_markup, undefined);
  assert.equal(chat(), undefined);
});

test("removed, switched off, moved, late", async () => {
  await chatOn(); await c("in", 1);
  await fromTg({ my_chat_member: { chat: G, from: { id: 1 }, old_chat_member: { status: "member" }, new_chat_member: { status: "kicked" } } });
  assert.equal(chat(), undefined); assert.equal(guests(), 0);

  await chatOn(); await c("in", 1);
  const { code } = chat();
  assert.deepEqual(await c("off", 1), { ok: true, on: false });
  assert.equal(sentTo.at(-1).text, WORDS.ru.stopped); assert.equal(guests(), 0);
  assert.equal((await c("in", 1, { c: code })).gone, true);

  await chatOn();
  await fromTg({ message: { chat: { id: -100, type: "group" }, migrate_to_chat_id: -200, from: { id: 1 } } });
  assert.equal(chat(-200).at, 780); assert.equal(chat(), undefined);

  await chatOn();
  DB.raw.prepare("UPDATE chats SET next_at = ?").run(Date.now() - 2 * HOUR);
  await run();
  assert.equal(sentTo.length, 0); assert.ok(chat().next_at > Date.now());

  await chatOn(); dueChat();
  answer = tgWith({ sendMessage: () => ({ ok: false, error_code: 403, description: "Forbidden: bot was kicked from the supergroup chat" }) });
  await run();
  assert.equal(chat(), undefined);

  await chatOn(); dueChat();
  answer = tgWith({ sendMessage: (b) => (b.chat_id === -100 ? { ok: false, error_code: 400, description: "Bad Request: group chat was upgraded to a supergroup chat", parameters: { migrate_to_chat_id: -300 } } : { ok: true, result: { message_id: 7 } }) });
  await run(); 
  assert.equal(chat(-300).msg, null);
  await new Promise((r) => setTimeout(r, 5));
  await run();
  assert.equal(chat(-300).msg, 7);
});

test("personal calls and chats share the free plan's fifty requests", async () => {
  await chatOn();
  for (let id = 1; id <= 45; id += 1) await agree(id);
  for (let i = 1; i <= 30; i += 1) DB.raw.prepare("INSERT INTO chats (code, chat, lang, tz, at, next_at, msg) VALUES (?, ?, 'en', 'UTC', 60, 1, 5)").run(String(i).padStart(20, "0"), -1000 - i);
  const now = Date.now();
  DB.raw.prepare("UPDATE people SET next_at = ?").run(now - MIN);
  DB.raw.prepare("UPDATE chats SET next_at = ?").run(now - MIN);
  sentTo.length = 0;
  await run();
  assert.ok(sentTo.length <= 48 && sentTo.length > 40, String(sentTo.length));
  sentTo.length = 0;
  await run();
  assert.ok(sentTo.length <= 48, String(sentTo.length));
});

test("a stranger's code opens nothing", async () => {
  clean(); answer = tgWith();
  assert.equal((await ask({ do: "c_in", initData: sign(1), c: "x" }))[0], 400);
  assert.equal((await ask({ do: "c_in", c: "0".repeat(20) }))[0], 401);
  assert.equal((await c("set", 1, { at: 60 })).gone, true);
});
