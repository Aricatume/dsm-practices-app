/* DSM · the app kept on the phone.
 *   the page itself      — from the network (what is on prod is what you see); if it is silent for 2.5 s
 *                          or there is no network, the kept copy;
 *   files with ?v=…      — from the phone at once; a new ?v= is a new file, the older one is dropped;
 *   pictures and the rest of our own files — the same.
 * Anything kept longer than six hours is quietly asked about again in the background, so a file changed
 * without raising its ?v= still arrives by the next launch. Other sites are never touched. */
const KEEP = "dsm-keep-1";
const OLD = 6 * 3600 * 1000;
const root = new URL("./", self.location).href;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("dsm-keep-") && k !== KEEP) await caches.delete(k);
  await self.clients.claim();
})()));

const ours = (url) => url.startsWith(root) && !/\/(legacy|api|docs|tools)\/|\/sw\.js/.test(url);

async function put(req, res) {
  if (!res || res.status !== 200 || res.type === "opaque") return;
  const c = await caches.open(KEEP);
  await c.put(req, res);
  const u = new URL(typeof req === "string" ? req : req.url);
  if (!u.searchParams.has("v")) return;
  for (const k of await c.keys(u.href, { ignoreSearch: true })) if (k.url !== u.href) await c.delete(k);
}
const ask = (url) => fetch(url, { cache: "no-cache" });

async function page(e) {
  const kept = caches.open(KEEP).then((c) => c.match(root));
  const net = ask(e.request.url).then((res) => {
    if (res.ok) e.waitUntil(put(root, res.clone()));
    return res;
  });
  const patience = new Promise((r) => setTimeout(r, 2500)).then(() => kept).then((k) => k || net);
  return Promise.race([net.catch(async (err) => { const k = await kept; if (k) return k; throw err; }), patience]);
}
async function file(e) {
  // the classic interface shares these files under its own versions: it goes past the kept copies
  const who = e.clientId ? await self.clients.get(e.clientId) : null;
  if (who && /\/legacy\//.test(who.url)) return fetch(e.request);
  const c = await caches.open(KEEP);
  const kept = await c.match(e.request.url);
  if (kept) {
    const at = Date.parse(kept.headers.get("date") || "");
    if (!(Date.now() - at < OLD)) e.waitUntil(ask(e.request.url).then((res) => put(e.request.url, res)).catch(() => {}));
    return kept;
  }
  const res = await fetch(e.request);
  e.waitUntil(put(e.request.url, res.clone()).catch(() => {}));
  return res;
}
self.addEventListener("fetch", (e) => {
  const q = e.request;
  if (q.method !== "GET" || !ours(q.url) || q.headers.has("range")) return;
  if (q.mode === "navigate") { if (q.url.split(/[?#]/)[0].replace(/index\.html$/, "") === root) e.respondWith(page(e)); return; }
  e.respondWith(file(e));
});
self.addEventListener("message", (e) => {
  const list = e.data && Array.isArray(e.data.keep) ? e.data.keep : [];
  e.waitUntil((async () => {
    const c = await caches.open(KEEP);
    for (const u of [...new Set(list)]) {
      if (!ours(u) || (await c.match(u))) continue;
      try { await put(u, await fetch(u)); } catch (_) {}
    }
  })());
});
