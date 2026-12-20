/* DSM · Device senses. Makes every moment unique: device tilt keeps the horizon level like a real window,
 * the compass turns the sky so the sun and moon stand where they really are, haptics give weight to stones
 * and pulse with the breath. Telegram native APIs first (iOS + Android), web APIs as fallback. */
(function () {
  "use strict";
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  const S = {
    roll: 0, pitch: 0, heading: null, hasMotion: false, hasCompass: false, hasYaw: false, elev: 0,
    _rollT: 0, _pitchT: 0, listeners: [],
  };
  const deg = Math.PI / 180;

  function tgVersionAtLeast(v) {
    try { return tg && typeof tg.isVersionAtLeast === "function" && tg.isVersionAtLeast(v); } catch (_) { return false; }
  }

  // ---------------- haptics ----------------
  function haptic(kind = "light") {
    try {
      if (tg && tg.HapticFeedback && tgVersionAtLeast("6.1")) {
        if (kind === "select") tg.HapticFeedback.selectionChanged();
        else if (kind === "success" || kind === "warning") tg.HapticFeedback.notificationOccurred(kind);
        else tg.HapticFeedback.impactOccurred(kind); // light | medium | heavy | rigid | soft
        return;
      }
    } catch (_) {}
    if (navigator.vibrate) {
      const ms = { soft: 6, light: 10, select: 4, medium: 18, heavy: 30, rigid: 14, success: [10, 60, 18], warning: [20, 40, 20] }[kind] || 10;
      try { navigator.vibrate(ms); } catch (_) {}
    }
  }
  // a soft swelling pulse train for a breath phase (only where vibration is fine-grained)
  let pulseTimer = null;
  function breathPulse(kind, sec) {
    clearInterval(pulseTimer);
    if (!S.hapticsOn) return;
    if (kind === "in") {
      let n = 0; const steps = Math.max(2, Math.round(sec * 1.5));
      pulseTimer = setInterval(() => { haptic(n < steps * 0.5 ? "soft" : "light"); if (++n >= steps) clearInterval(pulseTimer); }, (sec * 1000) / steps);
    } else if (kind === "out") {
      haptic("medium");
    } else if (kind === "hold") {
      haptic("rigid");
    }
  }

  // ---------------- orientation ----------------
  function screenAngle() {
    const so = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    return Number(so) || 0;
  }
  /* The screen is a window: where the back of the phone points is where you look.
   * From the full rotation (W3C Z-X'-Y'' Euler → matrix) we take the back-camera direction:
   * its compass bearing turns the world, its elevation tilts the view between sky and water.
   * No gimbal lock when the phone is upright (unlike using alpha alone). */
  function camFromEuler(alpha, beta, gamma) {
    const a = alpha * deg, b = beta * deg, g = gamma * deg;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
    // third column of R = Rz(a)·Rx(b)·Ry(g); back camera looks along −Z (earth frame x=east, y=north, z=up)
    const vx = -(ca * sg + sa * sb * cg);
    const vy = -(sa * sg - ca * sb * cg);
    const vz = -(cb * cg);
    const yaw = Math.atan2(vx, vy) / deg; // degrees clockwise from the alpha reference (north when absolute)
    const elev = Math.asin(Math.max(-1, Math.min(1, vz)));
    return { yaw: (yaw + 360) % 360, elev, horiz: Math.hypot(vx, vy) };
  }
  function onEuler(alpha, beta, gamma, absolute, compass) {
    if (beta == null || gamma == null) return;
    S.hasMotion = true;
    const sa = screenAngle();
    let roll = gamma;
    if (sa === 90) roll = -beta;
    else if (sa === -90 || sa === 270) roll = beta;
    S._rollT = Math.max(-35, Math.min(35, roll)) * deg;
    const c = camFromEuler(alpha || 0, beta, gamma);
    S.elev = c.elev;
    // view tilt: relative to a relaxed hold (~35° below the horizon), looking up shows sky, down shows water
    S._pitchT = Math.max(-0.5, Math.min(0.6, (c.elev + 0.6) * 0.85));
    if (alpha == null || c.horiz < 0.15) return; // pointing straight up/down: bearing undefined, keep last
    let yaw = c.yaw;
    if (absolute) {
      S.hasCompass = true;
    } else if (typeof compass === "number" && !isNaN(compass)) {
      // iOS: alpha is relative; calibrate it to the compass while the phone is fairly flat (compass is reliable then)
      if (S._calib == null || Math.abs(beta) < 55) {
        const off = ((compass - c.yaw + 540) % 360) - 180;
        S._calib = S._calib == null ? off : S._calib + (((off - S._calib + 540) % 360) - 180) * 0.05;
      }
      yaw = c.yaw + S._calib;
      S.hasCompass = true;
    } else {
      S.hasCompass = false; // relative turning only (gyro): the world still turns with you
    }
    S.hasYaw = true;
    S.heading = ((yaw % 360) + 360) % 360;
  }

  function startWeb() {
    let gotAbs = false;
    const handler = (e) => {
      if (e.type === "deviceorientation" && gotAbs) return;
      if (e.type === "deviceorientationabsolute") gotAbs = true;
      const compass = typeof e.webkitCompassHeading === "number" ? e.webkitCompassHeading : null;
      onEuler(e.alpha, e.beta, e.gamma, Boolean(e.absolute) && compass == null, compass);
    };
    if ("ondeviceorientationabsolute" in window) window.addEventListener("deviceorientationabsolute", handler);
    window.addEventListener("deviceorientation", handler);
  }

  function startTelegram() {
    if (!tg || !tg.DeviceOrientation || !tgVersionAtLeast("8.0")) return false;
    try {
      tg.DeviceOrientation.start({ refresh_rate: 60, need_absolute: true }, () => {});
      tg.onEvent("deviceOrientationChanged", () => {
        const d = tg.DeviceOrientation;
        // Telegram reports radians
        const a = d.alpha, b = d.beta, g = d.gamma;
        onEuler(a == null ? null : a / deg, b / deg, g / deg, Boolean(d.absolute), null);
      });
      return true;
    } catch (_) { return false; }
  }

  let started = false;
  /** Must be called from a user gesture on iOS Safari (permission prompt). */
  async function enable() {
    if (started) return;
    started = true;
    if (tg && tg.initData && startTelegram()) return;
    try {
      const DOE = window.DeviceOrientationEvent;
      if (DOE && typeof DOE.requestPermission === "function") {
        const r = await DOE.requestPermission();
        if (r !== "granted") return;
      }
    } catch (_) { return; }
    startWeb();
  }

  // smoothed values
  function step(dt) {
    const k = 1 - Math.exp(-dt * 4);
    S.roll += (S._rollT - S.roll) * k;
    S.pitch += (S._pitchT - S.pitch) * k;
  }

  // ---------------- season & moon ----------------
  function season(lat) {
    const m = new Date().getMonth(); // 0..11
    const north = lat == null || lat >= 0;
    const idx = north ? m : (m + 6) % 12;
    if (Math.abs(lat || 45) < 15) return "tropic";
    return idx <= 1 || idx === 11 ? "winter" : idx <= 4 ? "spring" : idx <= 7 ? "summer" : "autumn";
  }

  // Low-precision moon (Meeus/suncalc simplified): azimuth, altitude, illuminated fraction, waxing.
  function moon(date, lat, lon) {
    const rad = deg;
    const d = date.getTime() / 86400000 - 10957.5;
    const L = rad * (218.316 + 13.176396 * d);
    const M = rad * (134.963 + 13.064993 * d);
    const F = rad * (93.272 + 13.22935 * d);
    const l = L + rad * 6.289 * Math.sin(M);
    const b = rad * 5.128 * Math.sin(F);
    const e = rad * 23.4397;
    const ra = Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l));
    const dec = Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l));
    const lw = rad * -lon, phi = rad * lat;
    const H = rad * (280.16 + 360.9856235 * d) - lw - ra;
    const alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
    const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi)); // from south, west positive
    // phase
    const Ms = rad * (357.5291 + 0.98560028 * d);
    const Ls = Ms + rad * (1.9148 * Math.sin(Ms) + 0.02 * Math.sin(2 * Ms) + 0.0003 * Math.sin(3 * Ms)) + rad * 102.9372 + Math.PI;
    const sdec = Math.asin(Math.sin(0) * Math.cos(e) + Math.cos(0) * Math.sin(e) * Math.sin(Ls));
    const sra = Math.atan2(Math.sin(Ls) * Math.cos(e), Math.cos(Ls));
    const phiA = Math.acos(Math.sin(sdec) * Math.sin(dec) + Math.cos(sdec) * Math.cos(dec) * Math.cos(sra - ra));
    const inc = Math.atan2(149598000 * Math.sin(phiA), 385001 - 149598000 * Math.cos(phiA));
    const angle = Math.atan2(Math.cos(sdec) * Math.sin(sra - ra), Math.sin(sdec) * Math.cos(dec) - Math.cos(sdec) * Math.sin(dec) * Math.cos(sra - ra));
    const fraction = (1 + Math.cos(inc)) / 2;
    return { alt, azFromNorth: az + Math.PI, fraction, waxing: angle < 0 };
  }

  function battery(cb) {
    try {
      if (navigator.getBattery) navigator.getBattery().then((b) => cb({ level: b.level, charging: b.charging })).catch(() => {});
    } catch (_) {}
  }

  S.hapticsOn = true;
  Object.assign(S, { haptic, breathPulse, enable, step, season, moon, battery });
  window.DSMSensors = S;
})();
