/* DSM · figures of the shared practice screen: what the lake shows while the words say what to do.
 * No diagrams and no words here (the words are the practice's own steps, already translated): lights over
 * the water, ripples and hands made of water, moving the way this very phase of the practice asks.
 *   const f = DSMFigures.start(practiceId, { W, scr, SN, TT, AC, sound: () => bool });
 *   f.layout(air)            air = {top, bottom, w, h} — the free part of the screen between words and stones
 *   f.frame(e, i, ph, dt)    e = seconds inside the phase, i = phase index
 *   f.stop()                                                                                              */
(function () {
  "use strict";
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

  function make(o) {
    const { W, scr, SN, TT, AC, sound } = o;
    let air = { top: 200, bottom: 460, w: window.innerWidth, h: window.innerHeight };
    let hand = null, canvas = null, trail = null, lastDraw = 0, glints = [];
    const F = {
      day: () => W.daylight(),
      cx: () => air.w / 2,
      cy: () => (air.top + air.bottom) / 2,
      gap: () => Math.max(60, air.bottom - air.top),
      // half-width that a figure may take: the phone's width, but not the whole of a laptop screen
      rx: () => Math.min(air.w * 0.36, 300),
      ry: () => Math.max(26, F.gap() * 0.34),
      // a point of the screen, z metres away, in the world
      at(sx, sy, z = 4) {
        const P = W.params, H = air.h, fo = P.focal || 1.45;
        const p = P.pitch + (P.devPitch || 0), cp = Math.cos(p), sp = Math.sin(p), k = (H / 2 - sy) / H / fo;
        const dy = (z * (k * cp - sp)) / (cp + k * sp), zf = -dy * sp + z * cp;
        return [((sx - air.w / 2) / H) * (zf / fo), P.camH + dy, z];
      },
      // hard = the light is exactly where the trace ends (a thrown ball, a drawn line); otherwise it glides there
      fly(sx, sy, k = 1, hard = false, z = 4) {
        const q = F.at(sx, sy, z), d = F.day();
        W[hard ? "snap" : "set"]("fly", [q[0], q[1], q[2], k * (1 + d * 0.8)]);
        W.params.flyCol = d > 0.5 ? [1, 0.93, 0.76] : [0.75, 0.95, 1];
      },
      // r in screen pixels
      orb(sx, sy, r, k = 1, hard = false, col = [1, 0.8, 0.5], z = 4) {
        const q = F.at(sx, sy, z);
        W[hard ? "snap" : "set"]("orb", [q[0], q[1], q[2], ((r / air.h) * z) / 1.45]);
        W.set("orbCol", [...col, k * (1 + F.day() * 1.2)]);
      },
      ripple(sx, sy, a = 1) { const q = W.screenToWater(sx, sy); if (q) W.ripple(q[0], q[1], a); },
      // one soft sign per beat, and only once for each beat
      last: null,
      beat(n, fn) { if (n === F.last) return; F.last = n; fn(n); },
      tone(f, g = 0.02) { SN.haptic("select"); if (sound() && AC && AC.playCue) AC.playCue(f, 0.2, g); },
      knock(mass) { if (TT && sound()) TT.tap("stone", { mass, wet: 0.2 }); else SN.haptic(mass > 0.5 ? "medium" : "light"); },
      hands(h, time) {
        if (!canvas) {
          canvas = document.createElement("canvas");
          canvas.className = "air-hands";
          canvas.setAttribute("aria-hidden", "true");
          scr.appendChild(canvas);
          hand = window.DSMWaterHand ? window.DSMWaterHand.create(canvas) : null;
          size();
          requestAnimationFrame(() => canvas && canvas.classList.add("on"));
        }
        const now = performance.now();
        if (!hand || now - lastDraw < 30) return;
        lastDraw = now;
        const s = W._sun;
        hand.draw(h, { time, day: F.day(), sun: s && s.dir[0] < 0 ? -1 : 1 });
        F.beatSlow(time);
      },
      // the hands stand in the lake: slow rings around the wrists
      slow: null,
      beatSlow(t) { const n = Math.floor(t / 3.4); if (n !== F.slow) { F.slow = n; F.ripple(F.cx(), air.bottom - 6, 0.5); } },
      // the wet trace of a light that has just passed: pts = [[x, y], …] in screen pixels
      trace(pts) {
        if (!trail) trail = scr.querySelector(".two-ring");
        if (!trail) return;
        if (!pts || pts.length < 2) { trail.classList.remove("on"); return; }
        trail.classList.add("on", "trace");
        const top = scr.getBoundingClientRect().top;
        trail.firstChild.setAttribute("d", pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${(p[1] - top).toFixed(1)}`).join(""));
      },
      places(list) {
        if (glints.length !== list.length) {
          glints.forEach((g) => g.remove());
          glints = list.map(() => { const g = document.createElement("i"); g.className = "air-glint"; scr.appendChild(g); return g; });
        }
        const top = scr.getBoundingClientRect().top;
        list.forEach((p, i) => { glints[i].style.transform = `translate(${p[0].toFixed(1)}px, ${(p[1] - top).toFixed(1)}px)`; glints[i].style.opacity = String(p[2]); });
      },
      quiet() { if (canvas) canvas.classList.remove("on"); F.trace(null); F.places([]); },
      show() { if (canvas) canvas.classList.add("on"); },
    };
    function size() {
      if (!canvas) return;
      const w = Math.min(air.w, 620), h = F.gap() + 26;
      const top = scr.getBoundingClientRect().top;
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      canvas.style.left = `${(air.w - w) / 2}px`; canvas.style.top = `${air.top - top}px`;
      if (hand) hand.resize(w, h);
    }
    F.layout = (a) => { air = a; size(); };
    F.stop = () => {
      if (hand) hand.destroy();
      if (canvas) canvas.remove();
      glints.forEach((g) => g.remove());
      hand = canvas = null; glints = [];
    };
    return F;
  }

  /* ---- hands ---- */
  const FIST = { fist: 1, yaw: 0, spread: 0.3 }, EDGE = { fist: 0, yaw: 1.2, spread: 0.1 }, PALM = { fist: 0, yaw: 0, spread: 1 };
  const FEP = [FIST, EDGE, PALM];
  const mixPose = (a, b, k) => ({ fist: lerp(a.fist, b.fist, k), yaw: lerp(a.yaw, b.yaw, k), spread: lerp(a.spread, b.spread, k) });
  const fep = (n, u, off = 0) => { const i = (((n + off) % 3) + 3) % 3; return mixPose(FEP[(i + 2) % 3], FEP[i], ease(u / 0.38)); };
  // the thumb goes to a fingertip, stays, lets go
  const tap = (finger, u) => ({ touch: { finger, k: ease(u / 0.32) * (1 - ease((u - 0.74) / 0.26)) }, spread: 1 });
  const shake = (e, ph) => ({ fist: 0.36 + 0.36 * Math.sin(e * 3.4 + ph), yaw: 0.12 * Math.sin(e * 5.1 + ph), spread: 1 });
  const FWD = [0, 1, 2, 3], ROUND = [0, 1, 2, 3, 2, 1];

  /* ---- shapes a light can draw, u = 0..1, answer in −1..1 ---- */
  const SHAPES = [
    (u) => [Math.sin(u * TAU), -Math.cos(u * TAU)],
    (u) => { const p = u * 4, s = Math.floor(p) % 4, f = p - Math.floor(p), q = [[-1, -1, 1, 0], [1, -1, 0, 1], [1, 1, -1, 0], [-1, 1, 0, -1]][s]; return [q[0] + q[2] * f * 2, q[1] + q[3] * f * 2]; },
    (u) => [Math.sin(u * TAU) * 1.25, Math.sin(u * TAU * 2) * 0.62],
    (u) => { const a = u * TAU * 3, r = 0.12 + u * 0.95; return [Math.sin(a) * r, -Math.cos(a) * r]; },
  ];

  const FIG = {
    "kolca": (F, e, i, ph) => {
      if (i === 3) return F.hands({ right: shake(e, 0), left: shake(e, 0.5) }, e);
      const pace = i === 0 ? 2.2 : 1.1, n = Math.floor(e / pace), u = (e / pace) % 1;
      F.beat(n, () => F.tone(380 + ROUND[n % 6] * 34, 0.012));
      if (i === 0) { const right = e < ph.duration_sec / 2; return F.hands({ right: right ? tap(0, u) : { spread: 1 }, left: right ? { spread: 1 } : tap(0, u) }, e); }
      if (i === 1) return F.hands({ right: tap(ROUND[n % 6], u), left: tap(ROUND[n % 6], u) }, e);
      const a = FWD[n % 4], b = 3 - a, half = e < ph.duration_sec / 2;
      return F.hands({ right: tap(half ? a : b, u), left: tap(half ? b : a, u) }, e);
    },
    "kulak-rebro-ladon": (F, e, i) => {
      if (i === 5) return F.hands({ right: shake(e, 0), left: shake(e, 0.5) }, e);
      const pace = [2.6, 1, 1, 1.5, 1.6][i] || 1.4, n = Math.floor(e / pace), u = (e / pace) % 1;
      F.beat(n, () => F.knock([0.7, 0.35, 0.5][n % 3]));
      const a = fep(n, u);
      if (i < 2) return F.hands({ right: a }, e);
      if (i === 2) return F.hands({ left: a }, e);
      return F.hands({ right: a, left: i === 4 ? fep(n, u, 1) : a }, e);
    },
    "ritm-tepping": (F, e, i, ph) => {
      const T = ph.duration_sec, L = -1, R = 1;
      let n = 0, u = 0, side = R, acc = 0.6, on = true;
      const pace = i === 2 ? 0.62 : 1;
      n = Math.floor(e / pace); u = (e / pace) % 1;
      if (i === 1) side = e < T / 2 ? R : L;
      else if (i === 2) {
        const waltz = (k) => [k % 3 ? L : R, k % 3 ? 0.4 : 1], march = (k) => [k % 2 ? L : R, 0.62];
        if (e < T / 3) [side, acc] = waltz(n);
        else if (e < (T * 2) / 3) [side, acc] = march(n);
        else { const k = (n - Math.ceil((T * 2) / 3 / pace)) % 20; const kk = (k + 20) % 20; [side, acc] = kk < 12 ? waltz(kk) : march(kk - 12); }
      } else if (i === 3) on = false;
      const x = F.cx() + side * F.rx() * 0.62, y = F.cy() + F.ry() * 0.5;
      if (!on) { F.fly(F.cx(), F.cy(), 0); return F.orb(F.cx(), F.cy(), 10, 0.25 * Math.max(0, 1 - e / 9)); }
      F.beat(`${i}:${n}`, () => { F.knock(acc > 0.8 ? 0.85 : 0.4); F.ripple(x, y, 0.5 + acc * 1.3); });
      // the palm comes down, the light rests on the water and goes out
      const glow = Math.exp(-u * 3.2) * (0.45 + acc * 0.75), up = ease((u - 0.55) / 0.45);
      F.fly(F.cx(), y, 0);
      return F.orb(x, y - up * 16, 9 + acc * 11, glow + up * 0.25);
    },
    "sustavnaya-tochnost": (F, e, i) => {
      // the joint's own arc: there, a stop to remember the place, back, and there again with eyes closed
      const T = i === 0 || i === 3 ? 0 : 9;
      if (!T) return F.fly(F.cx(), F.cy(), 0.7);
      const u = (e % T) / T, R = Math.min(F.rx(), F.gap() * 0.8), ox = F.cx() - R * 0.5, oy = F.cy() + R * 0.42;
      const k = u < 0.3 ? ease(u / 0.3) : u < 0.55 ? 1 : 1 - ease((u - 0.55) / 0.35);
      const p = (v) => [ox + Math.cos(v * 1.45) * R, oy - Math.sin(v * 1.45) * R * 0.82];
      const q = p(k), pts = [];
      for (let j = 0; j <= 24; j++) pts.push(p((j / 24) * Math.max(0.02, k)));
      F.trace(pts);
      F.places([[...p(1), 0.75]]);
      F.beat(`${Math.floor(e / T)}:${u > 0.3 && u < 0.55}`, () => { if (u > 0.3 && u < 0.55) F.tone(440, 0.014); });
      return F.fly(q[0], q[1], 1, true);
    },
    "nevedushchaya-ruka": (F, e, i) => {
      if (i !== 1) { F.trace(null); return F.fly(F.cx() + Math.sin(e * 0.32) * F.rx() * 0.5, F.cy() + Math.sin(e * 0.21) * F.ry() * 0.4, 0.75); }
      const T = 13, k = Math.floor(e / T) % SHAPES.length, u = (e % T) / T, sh = SHAPES[k], R = Math.min(F.rx(), F.ry() * 1.05);
      const to = (v) => { const q = sh(clamp(v, 0, 0.9999)); return [F.cx() + q[0] * R, F.cy() + q[1] * R]; };
      const v = clamp(u / 0.86, 0, 1), pts = [];
      for (let j = 0; j <= 72; j++) pts.push(to(v * (j / 72)));
      F.trace(u < 0.95 ? pts : null);
      const q = to(v);
      return F.fly(q[0], q[1], 1, true);
    },
    "motornaya-posledovatelnost": (F, e, i, ph) => {
      // five places for five movements of your own; the light walks the chain, backwards in the second part
      const P = [-1, -0.5, 0, 0.5, 1].map((x, j) => [F.cx() + x * F.rx() * 0.88, F.cy() + [0.32, -0.3, 0.42, -0.36, 0.2][j] * F.ry()]);
      if (i === 4) { F.places(P.map((p) => [...p, 0.3])); return F.fly(P[4][0], P[4][1], Math.max(0, 1 - e / 6)); }
      let n;
      if (i === 3) { const r0 = 2, r1 = 3.2, T = ph.duration_sec * 0.66; n = Math.floor(e < T ? r0 * e + ((r1 - r0) * e * e) / (2 * T) : ((r0 + r1) / 2) * T + (r1 - 0.5) * (e - T)); }
      else n = Math.floor(e / (i === 0 ? 2 : 1));
      const k = i === 2 ? 4 - (n % 5) : n % 5, p = P[k];
      F.places(P.map((q, j) => [...q, j === k ? 0 : i === 0 && n < 5 && j > n ? 0 : 0.5]));
      F.beat(`${i}:${n}`, () => { F.tone([330, 370, 415, 494, 554][k], 0.014); F.ripple(p[0], p[1] + 20, 0.8); });
      return F.fly(p[0], p[1], 1.1);
    },
    "zhonglirovanie": (F, e, i) => {
      const X = F.rx() * 0.62, base = F.cy() + F.ry() * 0.95, H = F.ry() * 1.85;
      const arc = (u, dir) => [F.cx() + dir * (X - 2 * X * u), base - 4 * u * (1 - u) * H];
      if (i === 3) { F.trace(null); F.fly(F.cx() - X, base, 0.5); return F.orb(F.cx() + X, base, 9, 0.4); }
      const T = 1.05, rest = i === 0 ? 1.5 : 0.55, N = T + rest;
      const n = Math.floor(e / N), u = clamp((e % N) / T, 0, 1), dir = n % 2 ? -1 : 1;
      if (i < 2) {
        const p = arc(u, dir);
        F.beat(`${i}:${n}:${u >= 1}`, () => { if (u >= 1) { F.knock(0.3); F.ripple(p[0], base + 26, 0.7); } else F.tone(392, 0.01); });
        F.fly(F.cx(), base, 0);
        F.trace(Array.from({ length: 25 }, (_, j) => arc((j / 24) * Math.max(0.03, u), dir)));
        return F.orb(p[0], p[1], 11, 1.05, true);
      }
      // the second ball leaves when the first one is at the top
      const c = e % 3, a = clamp(c / 1.05, 0, 1), b = clamp((c - 0.55) / 1.05, 0, 1), m = Math.floor(e / 3), d = m % 2 ? -1 : 1;
      F.beat(`${m}:${c > 0.55}`, () => F.tone(c > 0.55 ? 466 : 392, 0.012));
      const p = arc(a, d), q = arc(b, -d);
      F.orb(p[0], p[1], 11, 1.05, true);
      return F.fly(q[0], q[1], 1.1, true);
    },
    "vizualnaya-fiksaciya": (F, e, i, ph) => {
      const T = ph.duration_sec;
      // series: 30 s on the point, then it sinks for a while (look far away); the second part: point — whole field — point
      let k = 1, wide = 0;
      if (i === 1) { const c = T / 3, u = e % c; k = u > c - 9 ? 0.12 : 1; F.beat(`${Math.floor(e / c)}:${u > c - 9}`, () => { if (e > 1) F.tone(u > c - 9 ? 330 : 440, 0.014); }); }
      if (i === 2) { const third = Math.floor((e / T) * 3); wide = third === 1 ? 1 : 0; F.beat(`w${third}`, () => { if (third) F.tone(third === 1 ? 330 : 440, 0.014); }); }
      if (i === 3) k = Math.max(0.1, 1 - e / 6);
      W_band(F, wide);
      return F.fly(F.cx(), F.cy(), k * (wide ? 0.55 : 1));
    },
    "stabilizaciya-vzglyada": (F, e, i) => {
      W_band(F, i === 3 ? 0.8 : 0);
      if (i === 1) F.beat(Math.floor(e / 2), () => F.tone(Math.floor(e / 2) % 2 ? 392 : 440, 0.01));
      return F.fly(F.cx(), F.cy(), i === 4 ? Math.max(0.15, 1 - e / 12) : 1);
    },
    "vzglyad-za-celyu": (F, e, i) => {
      const s = Math.sin((e / 4) * TAU), X = F.rx() * 1.05, Y = F.ry();
      let x = 0, y = 0, k = 1;
      if (i === 1) x = -s * X;
      else if (i === 2) { if (e < 20) y = -s * Y; else { x = -s * X * 0.8; y = -s * Y; } }
      else if (i === 3) k = Math.max(0.1, 1 - e / 7);
      return F.fly(F.cx() + x, F.cy() + y, k, true);
    },
    "balans": (F, e, i) => { F.balance(i === 1 || i === 2, e); return F.fly(F.cx(), F.cy(), i === 2 ? 0.45 : 1); },
    "dvojnaya-zadacha": (F, e, i, ph) => {
      if (i === 1) {
        // an even step for the feet while the mind counts: left, right, left across the shallow water
        const T = 1.15, n = Math.floor(e / T), u = (e / T) % 1, sd = n % 2 ? 1 : -1;
        const x = F.cx() + sd * F.rx() * 0.34, y = F.cy() + F.ry() * 0.5;
        F.beat(`s${n}`, () => { F.knock(0.35); F.ripple(x, y, 0.9); });
        F.fly(F.cx(), y, 0);
        return F.orb(x, y, 12, Math.exp(-u * 2.6) * 0.8);
      }
      if (i === 2) {
        const pace = 1.15, n = Math.floor(e / pace), u = (e / pace) % 1, a = n % 4;
        F.orb(F.cx(), F.cy(), 10, 0);
        return F.hands({ right: tap(a, u), left: tap(3 - a, u) }, e);
      }
      F.quiet();
      return F.orb(F.cx(), F.cy(), 13, 0.4 + 0.2 * Math.sin(e * 0.9));
    },
    "dekoncentraciya-vnimaniya": (F, e, i) => {
      if (i === 0) {
        // attention as it usually is: from thing to thing
        const n = Math.floor(e / 1.7), r = (k) => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5; return (s - Math.floor(s)) * 2 - 1; };
        W_band(F, 0);
        return F.fly(F.cx() + r(n) * F.rx(), F.cy() + r(n + 57) * F.ry(), Math.max(0.2, 1 - e / 75));
      }
      if (i === 4) { W_band(F, Math.max(0, 1 - e / 14)); return F.fly(F.cx(), F.cy(), ease(e / 14)); }
      // the plane, then the volume, then every channel at once: nothing to hold on to, the whole lake answers
      W_band(F, 0.9, i === 2 ? 9 + Math.sin(e * 0.22) * 5 : 9);
      F.fly(F.cx(), F.cy(), 0);
      if (i === 3) F.beat(`c${Math.floor(e / 3.1)}`, (n) => { F.ripple(F.cx() + Math.sin(e * 7.7) * F.rx() * 1.2, F.cy() + Math.cos(e * 3.3) * F.ry(), 0.7); });
      return null;
    },
    "otmechanie": (F, e, i) => {
      // the belly rises and falls; what comes up is a ring on the water, and it is already leaving
      const b = 0.5 - 0.5 * Math.cos((e / 9) * TAU);
      if (i > 0) {
        const T = 7.3, n = Math.floor(e / T);
        F.beat(`o${n}`, () => { const s = Math.sin(n * 91.7) * 1.0, c = Math.cos(n * 47.3); F.ripple(F.cx() + s * F.rx() * 1.2, F.cy() + (0.3 + c * 0.6) * F.ry(), 1.1); });
      }
      return F.orb(F.cx(), F.cy() + (0.4 - b * 0.8) * F.ry(), 12 + b * 9, 0.5 + b * 0.35);
    },
  };
  let W_ref = null;
  function W_band(F, k, z = 9) { W_ref.set("band", [z, 6, 0.55 * k, 0]); }

  window.DSMFigures = {
    has: (id) => Boolean(FIG[id]),
    make,
    start(id, o) {
      W_ref = o.W;
      const F = make(o), fn = FIG[id];
      let was = -1;
      F.balance = (on, e) => { o.W.set("tilt", on ? Math.sin(e * 0.5) * 0.05 * Math.max(0.25, 1 - e / 100) : 0); o.W.set("chop", 0.2); };
      F.frame = (e, i, ph, dt) => {
        if (!fn) return;
        if (i !== was) { was = i; F.last = null; F.quiet(); F.show(); F.orb(F.cx(), F.cy(), 10, 0); F.fly(F.cx(), F.cy(), 0); }
        o.W.set("chop", 0.3);
        fn(F, e, i, ph, dt);
      };
      return F;
    },
  };
})();
