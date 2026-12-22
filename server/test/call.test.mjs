import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { nextAt, nextCall } from "../src/when.js";
import { WORDS } from "../src/words.js";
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
const clean = () => { try { DB.raw.exec("DELETE FROM people"); } catch (_) {} sentTo.length = 0; answer = () => ({ ok: true, result: {} }); };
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
