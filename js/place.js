/* DSM · Place & weather. Resolves where the person physically is (Telegram LocationManager on
 * iPhone/Android, browser geolocation on desktop, timezone guess as a fallback) and the real current
 * weather there (Open-Meteo, no key). Coordinates are rounded to ~1 km for the UI and to ~10 km for the
 * weather request, and are kept only on this device. */
(function () {
  "use strict";
  const GEO_KEY = "dsm_geo_v2";
  const WX_KEY = "dsm_wx_v2";

  // IANA timezone -> approximate coordinates (fallback when location permission is not given)
  const TZ = {
    "Europe/Moscow": [55.75, 37.62], "Europe/Kaliningrad": [54.71, 20.51], "Europe/Samara": [53.2, 50.15],
    "Asia/Yekaterinburg": [56.84, 60.6], "Asia/Omsk": [54.99, 73.37], "Asia/Novosibirsk": [55.03, 82.92],
    "Asia/Krasnoyarsk": [56.01, 92.87], "Asia/Irkutsk": [52.29, 104.3], "Asia/Yakutsk": [62.03, 129.73],
    "Asia/Vladivostok": [43.12, 131.89], "Asia/Magadan": [59.56, 150.8], "Asia/Kamchatka": [53.04, 158.65],
    "Europe/Kiev": [50.45, 30.52], "Europe/Kyiv": [50.45, 30.52], "Europe/Minsk": [53.9, 27.57],
    "Asia/Almaty": [43.24, 76.89], "Asia/Tashkent": [41.3, 69.24], "Asia/Tbilisi": [41.72, 44.79],
    "Asia/Yerevan": [40.18, 44.51], "Asia/Baku": [40.41, 49.87], "Asia/Bishkek": [42.87, 74.59],
    "Europe/London": [51.51, -0.13], "Europe/Dublin": [53.35, -6.26], "Europe/Lisbon": [38.72, -9.14],
    "Europe/Paris": [48.86, 2.35], "Europe/Berlin": [52.52, 13.4], "Europe/Madrid": [40.42, -3.7],
    "Europe/Rome": [41.9, 12.5], "Europe/Amsterdam": [52.37, 4.9], "Europe/Brussels": [50.85, 4.35],
    "Europe/Vienna": [48.21, 16.37], "Europe/Zurich": [47.37, 8.54], "Europe/Prague": [50.08, 14.44],
    "Europe/Warsaw": [52.23, 21.01], "Europe/Stockholm": [59.33, 18.07], "Europe/Oslo": [59.91, 10.75],
    "Europe/Helsinki": [60.17, 24.94], "Europe/Riga": [56.95, 24.11], "Europe/Vilnius": [54.69, 25.28],
    "Europe/Tallinn": [59.44, 24.75], "Europe/Athens": [37.98, 23.73], "Europe/Istanbul": [41.01, 28.98],
    "Europe/Bucharest": [44.43, 26.1], "Europe/Belgrade": [44.79, 20.45], "Europe/Budapest": [47.5, 19.04],
    "Asia/Dubai": [25.2, 55.27], "Asia/Jerusalem": [31.77, 35.21], "Asia/Tehran": [35.69, 51.39],
    "Asia/Kolkata": [28.61, 77.21], "Asia/Calcutta": [28.61, 77.21], "Asia/Kathmandu": [27.72, 85.32],
    "Asia/Colombo": [6.93, 79.85], "Asia/Dhaka": [23.81, 90.41], "Asia/Bangkok": [13.75, 100.5],
    "Asia/Ho_Chi_Minh": [10.82, 106.63], "Asia/Saigon": [10.82, 106.63], "Asia/Jakarta": [-6.2, 106.85],
    "Asia/Makassar": [-8.65, 115.22], "Asia/Kuala_Lumpur": [3.14, 101.69], "Asia/Singapore": [1.35, 103.82],
    "Asia/Manila": [14.6, 120.98], "Asia/Shanghai": [31.23, 121.47], "Asia/Hong_Kong": [22.32, 114.17],
    "Asia/Taipei": [25.03, 121.57], "Asia/Seoul": [37.57, 126.98], "Asia/Tokyo": [35.68, 139.69],
    "Asia/Phnom_Penh": [11.56, 104.92], "Asia/Vientiane": [17.98, 102.63], "Asia/Yangon": [16.87, 96.2],
    "Australia/Sydney": [-33.87, 151.21], "Australia/Melbourne": [-37.81, 144.96], "Australia/Perth": [-31.95, 115.86],
    "Australia/Brisbane": [-27.47, 153.03], "Pacific/Auckland": [-36.85, 174.76], "Pacific/Honolulu": [21.31, -157.86],
    "America/New_York": [40.71, -74.0], "America/Chicago": [41.88, -87.63], "America/Denver": [39.74, -104.99],
    "America/Los_Angeles": [34.05, -118.24], "America/Phoenix": [33.45, -112.07], "America/Anchorage": [61.22, -149.9],
    "America/Toronto": [43.65, -79.38], "America/Vancouver": [49.28, -123.12], "America/Mexico_City": [19.43, -99.13],
    "America/Bogota": [4.71, -74.07], "America/Lima": [-12.05, -77.04], "America/Santiago": [-33.45, -70.67],
    "America/Sao_Paulo": [-23.55, -46.63], "America/Argentina/Buenos_Aires": [-34.6, -58.38], "America/Caracas": [10.48, -66.9],
    "Africa/Cairo": [30.04, 31.24], "Africa/Lagos": [6.52, 3.38], "Africa/Nairobi": [-1.29, 36.82],
    "Africa/Johannesburg": [-26.2, 28.05], "Africa/Casablanca": [33.57, -7.59], "Atlantic/Reykjavik": [64.15, -21.94],
  };

  function guessFromTimezone() {
    let tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_) {}
    if (TZ[tz]) return { lat: TZ[tz][0], lon: TZ[tz][1], approx: true, source: "timezone" };
    const off = -new Date().getTimezoneOffset() / 60;
    return { lat: 35, lon: Math.max(-180, Math.min(180, off * 15)), approx: true, source: "offset" };
  }

  function readJSON(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (_) { return null; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  const round = (x, d) => Math.round(x * Math.pow(10, d)) / Math.pow(10, d);

  function cached() {
    const g = readJSON(GEO_KEY);
    if (g && typeof g.lat === "number") return g;
    return null;
  }

  // Telegram's own question about the place exists from Bot API 8.0. Where it does, the browser inside
  // Telegram is not asked as well: one question, and a "no" is a "no"
  const tgAsks = (tg) => {
    try { return Boolean(tg && tg.initData && tg.LocationManager && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0")); } catch (_) { return false; }
  };

  function viaTelegram(tg, timeoutMs) {
    return new Promise((resolve) => {
      const lm = tg && tg.LocationManager;
      if (!lm || typeof lm.init !== "function") return resolve(null);
      let done = false;
      const finish = (v) => { if (!done) { done = true; resolve(v); } };
      setTimeout(() => finish(null), timeoutMs);
      try {
        lm.init(() => {
          if (!lm.isLocationAvailable) return finish("none");
          try {
            lm.getLocation((loc) => {
              if (loc && typeof loc.latitude === "number") finish({ lat: loc.latitude, lon: loc.longitude, approx: false, source: "telegram" });
              else finish(null);
            });
          } catch (_) { finish(null); }
        });
      } catch (_) { finish(null); }
    });
  }

  function viaBrowser(timeoutMs) {
    return new Promise((resolve) => {
      if (!navigator.geolocation) return resolve(null);
      let done = false;
      const finish = (v) => { if (!done) { done = true; resolve(v); } };
      setTimeout(() => finish(null), timeoutMs);
      try {
        navigator.geolocation.getCurrentPosition(
          (p) => finish({ lat: p.coords.latitude, lon: p.coords.longitude, approx: false, source: "device" }),
          () => finish(null),
          { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 30 * 60 * 1000 }
        );
      } catch (_) { finish(null); }
    });
  }

  const browserGranted = async () => {
    try { return (await navigator.permissions.query({ name: "geolocation" })).state === "granted"; } catch (_) { return false; }
  };

  /** Will the person see a question if we ask now? No, if the place is known or was refused before. */
  const willAsk = () => !cached();

  /** Ask the device where we are. Always resolves (falls back to timezone).
   * quiet: a launch, not a request. A place that was refused is not asked for again (it can be in the settings). */
  async function locate({ tg, timeoutMs = 7000, quiet = false } = {}) {
    let g = null;
    const before = cached();
    const refused = quiet && Boolean(before && before.approx);
    let browser = true;
    if (tgAsks(tg)) { g = await viaTelegram(tg, timeoutMs); browser = g === "none"; if (browser) g = null; }
    if (!g && browser && (!refused || await browserGranted())) g = await viaBrowser(timeoutMs);
    if (!g) {
      const prev = cached();
      if (prev && !prev.approx) return prev;
      g = guessFromTimezone();
    }
    g = { lat: round(g.lat, 2), lon: round(g.lon, 2), approx: g.approx, source: g.source, at: Date.now() };
    writeJSON(GEO_KEY, g);
    return g;
  }

  function classify(code) {
    if (code == null) return "clear";
    if (code === 0) return "clear";
    if (code <= 2) return "partly";
    if (code === 3) return "cloudy";
    if (code === 45 || code === 48) return "fog";
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
    if (code >= 95) return "storm";
    return "cloudy";
  }

  function toScene(kind, extra = {}) {
    const wind = Math.max(0.12, Math.min(1, (extra.windKmh == null ? 8 : extra.windKmh) / 35));
    const base = { kind, cloud: 0.35, rain: 0, snow: 0, mist: 0.15, wind, temp: extra.temp };
    if (kind === "clear") base.cloud = 0.12;
    if (kind === "partly") base.cloud = 0.5;
    if (kind === "cloudy") { base.cloud = 0.85; base.mist = 0.3; }
    if (kind === "fog") { base.cloud = 0.7; base.mist = 1; }
    if (kind === "rain") { base.cloud = 1; base.rain = Math.max(0.45, Math.min(1, (extra.precip || 1) / 3)); base.mist = 0.4; }
    if (kind === "storm") { base.cloud = 1; base.rain = 1; base.mist = 0.5; base.wind = Math.max(base.wind, 0.8); }
    if (kind === "snow") { base.cloud = 0.95; base.snow = 0.85; base.mist = 0.45; }
    return base;
  }

  /** Current real weather at the place; cached for 30 minutes. */
  async function weather(geo) {
    if (!geo) return null;
    const prev = readJSON(WX_KEY);
    const key = `${round(geo.lat, 1)},${round(geo.lon, 1)}`;
    if (prev && prev.key === key && Date.now() - prev.at < 30 * 60 * 1000) return prev.data;
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${round(geo.lat, 1)}&longitude=${round(geo.lon, 1)}` +
        `&current=weather_code,cloud_cover,wind_speed_10m,precipitation,temperature_2m,relative_humidity_2m,surface_pressure,is_day&timezone=auto`;
      const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const t = setTimeout(() => ctl && ctl.abort(), 6000);
      const res = await fetch(url, { signal: ctl ? ctl.signal : undefined, cache: "no-store" });
      clearTimeout(t);
      if (!res.ok) throw new Error("wx " + res.status);
      const j = await res.json();
      const c = j.current || {};
      const kind = classify(c.weather_code);
      const data = toScene(kind, { windKmh: c.wind_speed_10m, precip: c.precipitation, temp: c.temperature_2m });
      data.cloud = Math.max(data.cloud, (c.cloud_cover || 0) / 100 * 0.9);
      // humidity and pressure: damp air and falling pressure gather mist over the water
      if (typeof c.relative_humidity_2m === "number") data.mist = Math.max(data.mist, Math.max(0, (c.relative_humidity_2m - 70) / 30) * 0.7);
      if (typeof c.surface_pressure === "number") {
        data.pressure = Math.round(c.surface_pressure);
        if (c.surface_pressure < 1000) data.mist = Math.min(1, data.mist + 0.15);
      }
      data.humidity = c.relative_humidity_2m;
      data.live = true;
      writeJSON(WX_KEY, { key, at: Date.now(), data });
      return data;
    } catch (_) {
      return prev && prev.data ? prev.data : null;
    }
  }

  function formatCoords(g) {
    if (!g) return "";
    const ns = g.lat >= 0 ? "N" : "S";
    const ew = g.lon >= 0 ? "E" : "W";
    return `${Math.abs(g.lat).toFixed(2)}° ${ns} · ${Math.abs(g.lon).toFixed(2)}° ${ew}`;
  }

  window.DSMPlace = { locate, willAsk, weather, cached, guessFromTimezone, toScene, formatCoords, classify };
})();
