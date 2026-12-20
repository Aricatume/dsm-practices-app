/* DSM · Places of solitude. The water is always there, but what surrounds it depends on where the
 * person is: an open shore, a forest lake with a campfire, a quiet courtyard with crickets, a city
 * rooftop at night. "Here" is read from the same Earth maps the intro flies over (night lights =
 * how built-up the place is, ocean mask = sea nearby, day colour = green or arid), so it needs no
 * permission and no network. "My place" is a refuge the person picked; it stays until changed. */
(function () {
  "use strict";
  const KINDS = ["shore", "forest", "yard", "roof"];
  const MODE_KEY = "dsm_place_v1";     // "here" | one of KINDS
  const HERE_KEY = "dsm_here_v1";      // { key, kind } inferred for the last location

  function lsGet(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }

  function mode() {
    const m = lsGet(MODE_KEY, "here");
    return m === "here" || KINDS.includes(m) ? m : "here";
  }
  function setMode(m) { lsSet(MODE_KEY, m); }

  const imgs = {};
  function loadImg(src) {
    if (!imgs[src]) {
      imgs[src] = new Promise((resolve) => {
        const im = new Image();
        im.onload = () => {
          try {
            const c = document.createElement("canvas");
            c.width = im.naturalWidth; c.height = im.naturalHeight;
            const x = c.getContext("2d", { willReadFrequently: true });
            x.drawImage(im, 0, 0);
            resolve({ x, w: c.width, h: c.height });
          } catch (_) { resolve(null); }
        };
        im.onerror = () => resolve(null);
        im.src = src;
      });
    }
    return imgs[src];
  }
  function sample(m, lat, lon, r) {
    const cx = Math.floor(((lon + 180) / 360) * m.w), cy = Math.floor(((90 - lat) / 180) * m.h);
    const x0 = cx - r, y0 = Math.max(0, cy - r);
    const d = m.x.getImageData(Math.max(0, x0), y0, 2 * r + 1, Math.min(m.h - y0, 2 * r + 1)).data;
    const out = { r: 0, g: 0, b: 0, gMax: 0, bMax: 0, n: 0 };
    for (let i = 0; i < d.length; i += 4) {
      out.r += d[i]; out.g += d[i + 1]; out.b += d[i + 2]; out.n += 1;
      out.gMax = Math.max(out.gMax, d[i + 1]); out.bMax = Math.max(out.bMax, d[i + 2]);
    }
    out.r /= out.n; out.g /= out.n; out.b /= out.n;
    const c = m.x.getImageData(cx % m.w, Math.min(m.h - 1, cy), 1, 1).data;
    out.c = [c[0], c[1], c[2]];
    return out;
  }

  /** What kind of place the person is physically in. Guesses, tuned on the 1K Black Marble map:
   *  bright night lights = a big city (rooftop), some lights = a town (courtyard), dark = nature;
   *  in nature, sea within ~40 km or an arid land = an open shore, otherwise a forest lake. */
  async function inferHere(geo) {
    if (!geo || typeof geo.lat !== "number") return "shore";
    // without a real location (time zone guess) we know nothing about the place: the open shore
    if (geo.approx) return "shore";
    const key = `${geo.lat.toFixed(1)},${geo.lon.toFixed(1)}`;
    try {
      const prev = JSON.parse(lsGet(HERE_KEY, "null"));
      if (prev && prev.key === key && KINDS.includes(prev.kind)) return prev.kind;
    } catch (_) {}
    const [aux, day] = await Promise.all([loadImg("./assets/earth-aux.jpg"), loadImg("./assets/earth.jpg")]);
    if (!aux) return "shore";
    let kind;
    const a = sample(aux, geo.lat, geo.lon, 1);
    const lights = a.c[1];
    if (lights >= 85) kind = "roof";
    else if (lights >= 40) kind = "yard";
    else {
      const sea = a.bMax >= 128;
      let arid = false, ice = false;
      if (day) {
        const d = sample(day, geo.lat, geo.lon, 0).c;
        arid = d[0] > 150 && d[0] - d[2] > 45;
        ice = d[0] > 200 && d[2] > 200;
      }
      kind = sea || arid || ice ? "shore" : "forest";
    }
    lsSet(HERE_KEY, JSON.stringify({ key, kind }));
    return kind;
  }

  window.DSMRefuge = { KINDS, mode, setMode, inferHere };
})();
