/* What the personal calls and the chats share: talking to Telegram and its signatures. */
export async function tell(env, method, body) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}),
    });
    return await res.json();
  } catch (_) {
    return { ok: false, error_code: 0, description: "network" }; // never the error itself: its text may hold the address with the token
  }
}
// blocked the bot, deleted the account, never let it write
export const unreachable = (r) => r.error_code === 403 || (r.error_code === 400 && /chat not found|user is deactivated/i.test(r.description || ""));

const enc = new TextEncoder();
export async function hmac(key, text) {
  const k = await crypto.subtle.importKey("raw", typeof key === "string" ? enc.encode(key) : key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(text)));
}
export const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
export const minutes = (v) => (Number.isInteger(v) && v >= 0 && v < 1440 ? v : null);
/** the language Telegram reports for a person, the way the app reads it */
export function appLang(from) {
  const l = String((from && from.language_code) || "en").slice(0, 2);
  return /^(be|kk|ky)$/.test(l) ? "ru" : l;
}
