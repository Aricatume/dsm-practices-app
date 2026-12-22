/* Local clock of a person: "8:00 where you are", through summer time and travel. */
const clocks = new Map();
function clock(tz) {
  let c = clocks.get(tz);
  if (!c) {
    c = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" });
    clocks.set(tz, c);
  }
  return c;
}

export function knownZone(tz) {
  if (typeof tz !== "string" || !tz || tz.length > 64) return false;
  try { clock(tz); return true; } catch (_) { return false; }
}

/** how far the local clock is ahead of UTC at this moment, ms */
function ahead(tz, at) {
  const p = {};
  for (const x of clock(tz).formatToParts(at)) p[x.type] = Number(x.value);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(at / 1000) * 1000;
}

/** the first moment strictly after `after` when the local clock shows `minutes` past midnight */
export function nextAt(tz, minutes, after) {
  const local = new Date(after + ahead(tz, after));
  for (let day = 0; day < 3; day += 1) {
    const wall = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + day, 0, minutes);
    let at = wall - ahead(tz, wall);
    at = wall - ahead(tz, at); // once more: the first guess may sit on the other side of a clock change
    if (at > after) return at;
  }
  return after + 86400000;
}

/** the nearest of the person's two times: { at, slot } or null when neither is chosen */
export function nextCall({ tz, morning, evening }, after) {
  let best = null;
  for (const [slot, min] of [["m", morning], ["e", evening]]) {
    if (min == null) continue;
    const at = nextAt(tz, min, after);
    if (!best || at < best.at) best = { at, slot };
  }
  return best;
}
