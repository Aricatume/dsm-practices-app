/* Rite: gaze stabilization (catalog: stabilizaciya-vzglyada) — «Море в ракушке» / "The sea in a shell".
 * The phone becomes a sea shell held to the ear. The eyes rest on a small real point one or two metres away, the head
 * moves, and the head's own movement is what makes the sea inside the shell roll. Stop — and the sea waits.
 *   enter — stand near a wall, find the point, look at its edge
 *   turn  — 20 turns left and right      nod  — 10 up and down
 *   step  — walking on the spot          lean — the trunk to the sides
 *   arm   — the free hand moves things   edge — any movement, a sharp point and the living periphery at once
 *   out   — stop, blink, how does it feel to stand
 * Between the movements the shell comes down from the ear: a rest, the next movement on the screen, and only the
 * person decides when to go on. No metronome while the sensors work: the head sets the pace.
 * The device: the phone at the ear moves with the head, so the gyroscope counts real turns, their width and pace.
 * No sensor sees whether the point stayed sharp: the person knocks on the phone with a finger when it blurred.
 * Without a gyroscope, on a laptop or by choice the point is on the screen: a sail at anchor, the sea rolls around it
 * at 2 s a side, a touch or Space marks a blur and slows the sea down. */
(function () {
  "use strict";
  const ID = "stabilizaciya-vzglyada";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (x) => clamp(x, 0, 1);
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp01(a).toFixed(3)})`;
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const nowS = () => performance.now() / 1000;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} },
  };
  const HORIZON = 0.46;
  /* n — how many movements finish the stage; s — how long it lasts where nothing is counted, and never longer than max.
   * beat — seconds a side for the sail; dir — which way the sea rolls */
  const MOVES = [
    { k: "turn", n: 20, max: 80, beat: 2, dir: "x" },
    { k: "nod", n: 10, max: 50, beat: 2, dir: "y" },
    { k: "step", n: 40, max: 40, beat: 0.75, dir: "x" },
    { k: "lean", n: 8, max: 40, beat: 3, dir: "x" },
    { k: "arm", s: 25, max: 25, beat: 2.5, dir: "x" },
    { k: "edge", s: 45, max: 45, beat: 2.5, dir: "x" },
  ];

  const TX = window.DSMRiteText_shell || {};

  const STYLE = `
.rite-sh .sh-top { position: relative; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 40px; }
.rite-sh .sh-round { font-size: 12.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-faint); text-shadow: var(--shadow-text); }
.rite-sh .sh-foot { position: relative; z-index: 4; }
.sh-say { position: fixed; left: 0; right: 0; z-index: 3; pointer-events: none; text-align: center; padding: 0 24px; }
.sh-say .s-a { font-family: var(--serif); color: var(--ink); text-shadow: 0 1px 12px var(--sh-halo), var(--shadow-text); font-size: clamp(20px, 5.6vw, 27px); line-height: 1.34; text-wrap: balance; max-width: 21em; margin: 0 auto; }
.sh-say.small .s-a { font-size: clamp(15px, 4.2vw, 18px); font-style: italic; color: var(--ink-soft); }
.sh-cv { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 1; }
.sh-dark { position: fixed; inset: 0; z-index: 60; background: #000; opacity: 0; pointer-events: none; touch-action: none; }
.sh-stop { background: none; border: 0; padding: 14px 20px; font: inherit; font-family: var(--serif); font-size: 17px; color: var(--ink-soft); text-shadow: var(--shadow-text); }
@media (min-width: 900px) and (min-height: 700px) { .sh-say .s-a { font-size: 32px; } .sh-say.small .s-a, .sh-stop { font-size: 21px; } }
`;

  /* ---------------- the shell: a tube that winds down a cone and grows with every turn, as a whelk builds it */
  const Shell = (() => {
    const NU = 460, NV = 56, TURNS = 6.2;
    function mesh() {
      const pos = [], uv = [], ao = [], idx = [];
      const at = (i, j) => {
        const u = i / NU, th = u * TURNS * TAU, left = TURNS * TAU - th;
        const w = Math.exp(-left * 0.083);            // the size of the tube at this age
        const lip = Math.pow(clamp01(1 - left / 1.5), 2); // the last quarter flares into a lip
        const a = (j / NV) * TAU;
        // the mouth: taller than wide, drawn down into a canal
        const co = Math.cos(a), si = Math.sin(a);
        const down = Math.pow(clamp01(-si), 2.2);
        let rx = 0.5 * w * (1 + lip * 0.30), ry = 0.62 * w * (1 + lip * 0.16);
        // ribs along the growth, knobs on the shoulder, fine cords around
        const shoulder = Math.exp(-Math.pow((a - 0.72) / 0.42, 2));
        const outer = clamp01(co * 1.4 + 0.35);
        const rib = Math.pow(0.5 + 0.5 * Math.cos(th * 11), 3);
        const cord = Math.sin(a * 22);
        const bump = 1 + outer * (0.035 * rib + 0.12 * shoulder * rib + 0.010 * cord);
        rx *= bump; ry *= bump;
        const R = 0.44 * w + rx * co * (1 - down * 0.62);
        const y = -1.32 * w + ry * si - down * w * (0.55 + 0.35 * lip) + 0.86;
        return [R * Math.cos(th), y, R * Math.sin(th), outer, shoulder, w];
      };
      for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
        const p = at(i, j);
        pos.push(p[0], p[1], p[2]);
        uv.push((i / NU) * TURNS * TAU, (j / NV) * TAU);
        // the seam between two turns and the inner side never see the sky
        const a = (j / NV) * TAU, seam = Math.exp(-Math.pow((a - 1.75) / 0.42, 2)) + Math.exp(-Math.pow((a - 5.35) / 0.5, 2)) * 0.6;
        ao.push(clamp01(1 - seam * 0.62) * (0.35 + 0.65 * p[3]));
      }
      const id = (i, j) => i * (NV + 1) + j;
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) idx.push(id(i, j), id(i + 1, j), id(i, j + 1), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1));
      // normals from the surface itself
      const nor = new Float32Array(pos.length);
      for (let k = 0; k < idx.length; k += 3) {
        const [a, b, c] = [idx[k] * 3, idx[k + 1] * 3, idx[k + 2] * 3];
        const e1 = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], e2 = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]];
        const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        for (const v of [a, b, c]) { nor[v] += n[0]; nor[v + 1] += n[1]; nor[v + 2] += n[2]; }
      }
      for (let i = 0; i <= NU; i++) { // the first and the last column are one line
        const a = id(i, 0) * 3, b = id(i, NV) * 3;
        for (let k = 0; k < 3; k++) nor[a + k] = nor[b + k] = nor[a + k] + nor[b + k];
      }
      // which way is out: at the outer side the normal must leave the axis
      const m = id(NU - 60, 0) * 3, flip = nor[m] * pos[m] + nor[m + 2] * pos[m + 2] < 0 ? -1 : 1;
      for (let k = 0; k < nor.length; k++) nor[k] *= flip;
      return { pos: new Float32Array(pos), nor, uv: new Float32Array(uv), ao: new Float32Array(ao), idx: new Uint16Array(idx) };
    }
    const VERT = `
attribute vec3 aP, aN; attribute vec2 aU; attribute float aO;
uniform mat3 uR; uniform vec3 uV; // scale x, scale y, lift
varying vec3 vN, vP; varying vec2 vU; varying float vO;
void main(){ vec3 p = uR * aP; vN = uR * aN; vP = p; vU = aU; vO = aO;
  float d = 1.0 / (1.0 - p.z * 0.16);
  gl_Position = vec4(p.x * uV.x * d, (p.y * d + uV.z) * uV.y, -p.z * 0.3, 1.0); }`;
    const FRAG = `
precision highp float;
varying vec3 vN, vP; varying vec2 vU; varying float vO;
uniform vec3 uSky, uSea, uSun, uSunC;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec3 n = normalize(vN);
  bool inner = n.z < 0.0;
  if (inner) n = -n;
  float a = abs(vU.y - 3.14159265), th = vU.x; // folded: the pattern meets itself without a seam
  // growth lines: every one is an old edge of the lip
  float grow = ns(vec2(th * 34.0, a * 1.3)) * 0.6 + ns(vec2(th * 90.0, a * 2.0)) * 0.4;
  n = normalize(n + vec3((grow - 0.5) * 0.16, (ns(vec2(a * 40.0, th * 3.0)) - 0.5) * 0.10, 0.0));
  // porcelain cream, warm flames across the turns, a paler shoulder
  float flame = smoothstep(0.50, 0.74, ns(vec2(th * 5.4 + sin(a * 3.0) * 0.8, a * 1.15)) * 0.72 + ns(vec2(th * 15.0, a * 3.4)) * 0.28);
  float band = 0.5 + 0.5 * cos(a * 9.0);
  vec3 cream = mix(vec3(0.90, 0.80, 0.67), vec3(0.95, 0.90, 0.81), grow);
  vec3 rust = mix(vec3(0.56, 0.31, 0.17), vec3(0.71, 0.45, 0.27), band);
  vec3 base = mix(cream, rust, flame * 0.74);
  base = mix(base, vec3(0.93, 0.74, 0.64), smoothstep(36.6, 38.95, th) * 0.5);
  float gloss = 0.34, occ = vO;
  if (inner) { // nacre inside the mouth: rose at the lip, dark in the depth
    float depth = clamp((38.96 - th) / 2.6, 0.0, 1.0);
    base = mix(vec3(0.97, 0.76, 0.68), vec3(0.62, 0.30, 0.24), depth);
    occ = mix(1.0, 0.13, smoothstep(0.0, 1.0, depth)); gloss = 0.8;
  }
  base = pow(base, vec3(2.0));
  float up = n.y * 0.5 + 0.5;
  vec3 amb = mix(uSea * 0.62, uSky, up);
  float dif = max(dot(n, uSun), 0.0), wrap = max((dot(n, uSun) + 0.35) / 1.35, 0.0);
  vec3 col = base * (amb * occ + uSunC * (dif * 0.75 + wrap * 0.3) * mix(0.35, 1.0, occ));
  vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
  float fr = 0.04 + 0.96 * pow(1.0 - n.z, 5.0);
  col += mix(uSea, uSky, smoothstep(-0.25, 0.35, r.y)) * fr * gloss * occ;
  col += uSunC * (pow(max(dot(r, uSun), 0.0), 60.0) * 0.8 + pow(max(dot(r, uSun), 0.0), 12.0) * 0.10) * gloss * occ;
  col = 1.0 - exp(-col * 1.55);
  gl_FragColor = vec4(pow(col, vec3(0.5)), 1.0);
}`;
    function create(canvas) {
      const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, preserveDrawingBuffer: true, powerPreference: "low-power" });
      if (!gl) return null;
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn("shell", gl.getProgramInfoLog(pr)); return null; }
      gl.useProgram(pr);
      const M = mesh();
      const buf = (name, data, n) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        const l = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0);
      };
      buf("aP", M.pos, 3); buf("aN", M.nor, 3); buf("aU", M.uv, 2); buf("aO", M.ao, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, M.idx, gl.STATIC_DRAW);
      const U = {}; ["uR", "uV", "uSky", "uSea", "uSun", "uSunC"].forEach((n) => { U[n] = gl.getUniformLocation(pr, n); });
      gl.enable(gl.DEPTH_TEST);
      const mul = (a, b) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]); return o; };
      return {
        draw(o) {
          if (gl.isContextLost()) return;
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          const c = Math.cos, s = Math.sin, y = o.yaw, p = o.pitch, r = o.roll;
          const m = mul([c(r), -s(r), 0, s(r), c(r), 0, 0, 0, 1], mul([1, 0, 0, 0, c(p), -s(p), 0, s(p), c(p)], [c(y), 0, s(y), 0, 1, 0, -s(y), 0, c(y)]));
          gl.uniformMatrix3fv(U.uR, false, [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]);
          const k = 0.60;
          gl.uniform3f(U.uV, k * canvas.height / canvas.width, k, 0.36);
          gl.uniform3fv(U.uSky, o.sky); gl.uniform3fv(U.uSea, o.sea); gl.uniform3fv(U.uSun, o.sun); gl.uniform3fv(U.uSunC, o.sunC);
          gl.drawElements(gl.TRIANGLES, M.idx.length, gl.UNSIGNED_SHORT, 0);
        },
        destroy() { const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); },
      };
    }
    return { create };
  })();

  window.DSMRites.register(ID, (scr, ctx) => {
    const { W, SN, AC, AMB, esc } = ctx;
    const lang = (ctx.lang || "en").slice(0, 2);
    const T = window.DSMi18n && window.DSMi18n.riteText ? window.DSMi18n.riteText(ID, TX, lang) : Object.assign({}, TX.en, TX[lang]);
    const tx = (k, vars) => String(T[k] != null ? T[k] : (TX.en && TX.en[k] != null ? TX.en[k] : k)).replace(/\{(\w+)\}/g, (_, v) => (vars && vars[v] != null ? vars[v] : ""));

    if (!document.getElementById("sh-style")) {
      const st = document.createElement("style");
      st.id = "sh-style";
      st.textContent = STYLE;
      document.head.appendChild(st);
    }

    const history = ls.get("dsm_sv_v1", []);
    const last = history[history.length - 1];
    const hasTouch = (navigator.maxTouchPoints || 0) > 0;
    const cfg = Object.assign({ mode: "shell" }, ls.get("dsm_sv_cfg", {}));
    const CYCLE = { mode: ["shell", "sail"] };
    if (!hasTouch || !CYCLE.mode.includes(cfg.mode)) cfg.mode = hasTouch ? "shell" : "sail";
    const inProgram = Boolean(ctx.stepSec);
    const demo = Number(ls.get("dsm_sv_demo", 0)) || 0; // recording aid: seconds for the whole session
    const short = clamp((demo || ctx.stepSec || 300) / 300, 0.15, 1.6);
    const plan = MOVES.map((m) => Object.assign({}, m, { n: m.n ? Math.max(3, Math.round(m.n * short)) : 0, s: m.s ? m.s * short : 0, max: m.max * short }));

    let alive = true, ended = false, starting = false, phase = "setup", e = 0, clock = 0;
    let mode = cfg.mode, at = -1, mv = null, count = 0, active = 0, slowK = 1, beatT = 0, side = 1, autoAt = 0, stageDone = 0;
    let noiseVal = ctx.lastNoise ? ctx.lastNoise() : 5;
    let shellK = 0, sailK = 0, cueK = 0, cueX = 0, cueY = 0, trace = 0, edgeK = 0, dark = 0, flash = 0;
    const marks = [];                    // {k, n}: the movement during which the point blurred, and which one it was
    const sweeps = [];                   // {k, amp, mark}: the head's own path, only what the gyroscope measured
    const done = {};                     // movements made, by kind

    scr.classList.add("rite", "rite-sh");
    scr.insertAdjacentHTML("beforeend", `
      <div class="sh-top layer">
        <div class="sh-round meta-air"></div>
        <button class="rite-x" type="button" aria-label="${esc(ctx.t("run.end"))}">✕</button>
      </div>
      <div class="whm-verses no-wind" tabindex="-1"></div>
      <div class="run-foot layer sh-foot"><div class="row ctl"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const ui = { verses: $(".whm-verses"), ctl: $(".ctl") };
    $(".rite-x").addEventListener("click", () => leave(false));

    const mk = (tag, cls, html) => { const el = document.createElement(tag); el.className = cls; el.innerHTML = html || ""; document.body.appendChild(el); return el; };
    const line = mk("div", "sh-say", `<div class="s-a"></div>`), hint = mk("div", "sh-say small", `<div class="s-a"></div>`);
    const cv = mk("canvas", "sh-cv"), veil = mk("div", "sh-dark");
    const g = cv.getContext("2d");
    const pic = document.createElement("canvas"); // the shell is drawn here and laid on the lake with its reflection
    let shell = null, shellTried = false;
    let dpr = 1, vw = 0, vh = 0, box = 0;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      vw = innerWidth; vh = innerHeight;
      const w = Math.round(vw * dpr), h = Math.round(vh * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      box = Math.round(Math.min(vw * 0.82, vh * 0.42, 440));
      const b = Math.round(box * dpr);
      if (pic.width !== b) { pic.width = b; pic.height = b; }
      line.style.top = `${Math.max(76, vh * 0.13)}px`;
      placeHint();
    };
    function placeHint() { hint.style.top = `${line.offsetTop + Math.max(34, line.offsetHeight) + 12}px`; }
    fit();
    window.addEventListener("resize", fit);
    function surface(el, text) {
      const a = el.querySelector(".s-a");
      text = text ? typo(text) : "";
      if (el.dataset.t === text) return;
      el.dataset.t = text;
      const showIt = () => {
        a.textContent = text;
        placeHint();
        if (text && el.animate) el.animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(5px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 1100, easing: "cubic-bezier(.2,.7,.2,1)" });
      };
      if (!a.textContent || !el.animate) { showIt(); return; }
      if (el._out) return; // already leaving: it will bring the newest words
      const out = el._out = el.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-14px) scale(1.03)", filter: "blur(6px)" }], { duration: 550, easing: "ease-in", fill: "forwards" });
      out.onfinish = () => { el._out = null; if (!alive) return; out.cancel(); text = el.dataset.t; showIt(); };
    }
    const say = (t, h) => { surface(line, t); surface(hint, h || ""); };
    const timers = [];
    function later(sec, fn) { const id = setTimeout(() => { if (alive) fn(); }, sec * 1000); timers.push(id); return id; }

    /* ---------------- the opening: the practice rises out of the lake */
    const typo = (x) => String(x).replace(/ ([—–-]) /g, "\u00a0$1 ").replace(/(^|[\s(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, "$1$2\u00a0");
    function optWord(key) {
      const v = cfg[key];
      const label = tx(`${key}_${v}`);
      return `<button type="button" class="wv-opt" data-k="${key}"><span>${esc(label)}</span></button>`;
    }
    function whenText(ts) {
      const d = new Date(ts), now = new Date();
      const hm = d.toLocaleTimeString(ctx.lang || undefined, { hour: "2-digit", minute: "2-digit" });
      const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
      const diff = Math.round((day(now) - day(d)) / 86400000);
      if (diff === 0) return tx("today", { t: hm });
      if (diff === 1) return tx("yesterday", { t: hm });
      return `${d.toLocaleDateString(ctx.lang || undefined, { day: "numeric", month: "long" })}, ${hm}`;
    }
    let verseEls = [], rose = new WeakSet(), autoRise = null, userTouched = false;
    const v3Key = () => (cfg.mode === "shell" ? "v3" : hasTouch ? "v3s" : "v3k");
    function renderVerses() {
      const v = (cls, html) => `<div class="wv ${cls}">${html}</div>`;
      const p = (k) => `<p>${esc(typo(tx(k)))}</p>`;
      const key = (k) => p(cfg.mode === "sail" ? `${k}s` : k);
      const lastLine = last ? tx(last.first ? "last" : "lastNo", { when: whenText(last.ts), n: last.first }) : "";
      ui.verses.innerHTML = `
        ${v("wv-title", `<div class="kicker">${esc(typo(ctx.kicker || tx("kicker")))}</div><h1>${esc(typo(tx("title")))}</h1><p class="wv-sub">${esc(typo(tx("sub")))}</p><p class="wv-scrollhint">${esc(typo(tx("scroll")))}<i>↓</i></p>`)}
        ${v("sh-v1", key("v1"))}
        ${v("sh-v2", key("v2"))}
        ${v("sh-v3", p(v3Key()))}
        ${v("sh-v4", key("v4"))}
        ${v("", p("check"))}
        ${v("wv-safe", p("safe"))}
        ${hasTouch ? v("wv-opts", `<p class="wv-tiny wv-lead">${esc(typo(tx("tap")))}</p>
          <p>${esc(tx("modeLead"))} ${optWord("mode")}</p>`) : ""}
        ${lastLine ? v("", `<p class="wv-quiet">${esc(lastLine)}</p>`) : ""}
        ${v("wv-noise", `${p("noise")}<div class="wv-scale"></div>`)}
        ${v("wv-end", `<p class="wv-quiet">${esc(typo(tx("ready")))}</p>`)}`;
      ui.verses.querySelectorAll(".wv-opt").forEach((b) => b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = b.dataset.k, list = CYCLE[k];
        cfg[k] = list[(list.indexOf(cfg[k]) + 1) % list.length];
        ls.set("dsm_sv_cfg", cfg);
        SN.haptic("select");
        const tmp = document.createElement("div");
        tmp.innerHTML = optWord(k);
        b.innerHTML = tmp.firstChild.innerHTML;
        syncUnder(b.closest(".wv"));
        [["sh-v1", `v1${cfg.mode === "sail" ? "s" : ""}`], ["sh-v2", `v2${cfg.mode === "sail" ? "s" : ""}`], ["sh-v3", v3Key()], ["sh-v4", `v4${cfg.mode === "sail" ? "s" : ""}`]].forEach(([c, key2]) => {
          const box = ui.verses.querySelector(`.${c}`);
          box.querySelector(".wv-a p").textContent = typo(tx(key2));
          syncUnder(box);
        });
        if (b.animate) b.animate([{ opacity: 0.2, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 420 });
      }));
      ui.verses.querySelectorAll(".wv").forEach((box) => {
        const a = document.createElement("div");
        a.className = "wv-a";
        while (box.firstChild) a.appendChild(box.firstChild);
        box.appendChild(a);
        syncUnder(box);
      });
      const sc = ui.verses.querySelector(".wv-scale");
      if (ctx.waterScale && sc) ctx.waterScale(sc, noiseVal, (val) => { noiseVal = val; });
    }
    function syncUnder(box) {
      let u = box.querySelector(".wv-u");
      if (!u) { u = document.createElement("div"); u.className = "wv-u"; u.setAttribute("aria-hidden", "true"); box.appendChild(u); }
      const a = box.querySelector(".wv-a");
      u.innerHTML = "";
      a.childNodes.forEach((nd) => { if (nd.nodeType === 1 && !nd.classList.contains("wv-scale")) u.appendChild(nd.cloneNode(true)); });
      u.querySelectorAll("button").forEach((b) => b.setAttribute("tabindex", "-1"));
    }
    function mountVerses() {
      renderVerses();
      verseEls = Array.from(ui.verses.querySelectorAll(".wv"));
      ui.verses.scrollTop = 0;
      const stop = () => { userTouched = true; autoRise = null; };
      ["pointerdown", "wheel", "touchstart"].forEach((ev) => ui.verses.addEventListener(ev, stop, { passive: true }));
      const first = verseEls[0];
      autoRise = { from: 0, to: first ? Math.max(0, first.offsetTop - window.innerHeight * 0.34) : 0, t: 0, dur: 3.2 };
    }
    function styleVerses(dt) {
      if (!verseEls.length) return;
      if (autoRise && !userTouched) {
        autoRise.t += dt;
        ui.verses.scrollTop = autoRise.from + (autoRise.to - autoRise.from) * ease(autoRise.t / autoRise.dur);
        if (autoRise.t >= autoRise.dur) autoRise = null;
      }
      const vh = window.innerHeight, water = vh * 0.68, air = vh * 0.2;
      for (let i = 0; i < verseEls.length; i++) {
        const el = verseEls[i];
        const r = el.getBoundingClientRect();
        if (r.bottom < -40 || r.top > vh + 40) { el.style.opacity = "0"; continue; }
        const wl = water - r.top;
        el.style.setProperty("--wl", `${wl.toFixed(1)}px`);
        el.classList.toggle("wet", wl < r.height + 4);
        el.classList.toggle("dry", wl > 0);
        const u = el.querySelector(".wv-u");
        if (u && wl < r.height + 4) u.style.transform = `translate3d(${(Math.sin(clock * 1.3 + i * 1.7) * 2.5).toFixed(2)}px, 0, 0)`;
        const deep = clamp01((r.top - water) / (vh * 0.22));
        const up = clamp01((air + r.height * 0.3 - (r.top + r.height * 0.5)) / (vh * 0.22));
        el.style.opacity = ((1 - deep * 0.9) * (1 - up)).toFixed(3);
        el.style.filter = up > 0.02 ? `blur(${(up * 6).toFixed(2)}px)` : "none";
        el.style.transform = up > 0.001 ? `translate3d(0, ${(-up * 18).toFixed(2)}px, 0) scale(${(1 + up * 0.04).toFixed(4)})` : "none";
        if (wl > r.height * 0.5 && !rose.has(el)) {
          rose.add(el);
          const wp = W.screenToWater(window.innerWidth * (0.35 + 0.3 * ((i * 0.37) % 1)), Math.max(water + 30, vh * 0.74));
          if (wp) W.ripple(wp[0], wp[1], 0.5);
        }
      }
    }
    function dissolveVerses() {
      ui.verses.style.pointerEvents = "none";
      ui.verses.classList.add("vf-gone");
      verseEls.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight || !el.animate) return;
        el.animate([{ opacity: el.style.opacity || 1, transform: el.style.transform || "none", filter: el.style.filter || "none" },
          { opacity: 0, transform: "translate3d(0,-40px,0)", filter: "blur(8px)", letterSpacing: ".16em" }],
          { duration: 1100, delay: i * 40, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
      });
      setTimeout(() => { ui.verses.remove(); verseEls = []; }, 1400);
    }
    function renderSetup() {
      mountVerses();
      ui.ctl.innerHTML = "";
      const go = ctx.stoneEl({ seed: 3131, w: 150, h: 84, mineral: "river", label: tx("start"), cls: "main", fs: 17 });
      ui.ctl.appendChild(go);
      ctx.liveStone(go, begin, { delay: 1.6 });
    }

    function begin() {
      if (starting || phase !== "setup") return;
      starting = true;
      mode = cfg.mode;
      askMotion(); // inside the tap: iPhone asks for the motion sensor only from a gesture
      if (AC && AC.unlock) try { AC.unlock(); } catch (_) {}
      if (ctx.setNoiseBefore) ctx.setNoiseBefore(Math.round(noiseVal));
      dissolveVerses();
      ui.ctl.innerHTML = "";
      document.documentElement.dataset.riteTap = "1";
      AMB.duck(0.45);
      ctx.track("sv_start", { mode, program: inProgram ? 1 : 0 });
      later(1.1, () => {
        phase = "enter"; e = 0;
        say(tx("e1"));
        later(6 * Math.max(0.5, short), () => phase === "enter" && say(tx(mode === "sail" ? "e2s" : "e2")));
        later(13 * Math.max(0.5, short), () => phase === "enter" && card(0));
      });
    }

    /* ---------------- the head, as a phone at the ear feels it */
    const M = {
      at: -9, gyroAt: -9, g: null, slow: null, fast: null, unit: 0, w: [0, 0, 0], raw: null, lag: [0, 0, 0], jit: 0, blankTill: 0, map: 0, err: [0, 0], prev: null,
      rate: { x: 0, y: 0, z: 0 }, ang: { x: 0, y: 0, z: 0 }, flow: 0, stillFor: 0, imp: 0, armed: true, stepAt: -9, knockAt: -9, z: 0,
      ext: null,
    };
    const blank = (s) => { M.blankTill = Math.max(M.blankTill, nowS() + s); };
    function buzz(kind) { SN.haptic(kind); blank(0.4); } // the motor shakes the sensor too
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    /* acceleration with gravity; the turning rate in rad/s as the browser named it. Browsers disagree which of
     * alpha / beta / gamma belongs to which axis, so both readings are compared with how gravity really moves. */
    const MAPS = [(r) => r, (r) => [r[1], r[2], r[0]]];
    function feed(ax, ay, az, rot, t) {
      if (!alive || ax == null || !isFinite(ax)) return;
      const now = t != null ? t : nowS();
      const dt = clamp(now - M.at, 0.002, 0.1), fresh = now - M.at > 1;
      M.at = now;
      const len = Math.hypot(ax, ay, az);
      if (!M.unit && len > 0.3) M.unit = len < 3 ? 9.81 : 1; // some clients report in g
      const a = [ax, ay, az].map((v) => v * (M.unit || 1));
      if (!M.g || fresh) { M.g = a.slice(); M.fast = a.slice(); M.slow = a.slice(); M.prev = null; M.jit = 0; M.imp = 0; }
      const lp = (o, v, tau) => { const k = 1 - Math.exp(-dt / tau); for (let i = 0; i < 3; i++) o[i] += (v[i] - o[i]) * k; };
      const hi = Math.hypot(a[0] - M.fast[0], a[1] - M.fast[1], a[2] - M.fast[2]);
      lp(M.fast, a, 0.03); lp(M.g, a, 0.12); lp(M.slow, a, 0.5);
      if (rot) { M.gyroAt = now; M.raw = rot; }
      const raw = now - M.gyroAt < 0.5 ? M.raw : null;
      const gl = Math.hypot(M.slow[0], M.slow[1], M.slow[2]) || 1, up = M.slow.map((v) => v / gl);
      M.z = M.g[2] / (Math.hypot(M.g[0], M.g[1], M.g[2]) || 1);
      if (raw) {
        lp(M.lag, raw, 0.12);
        // which naming of the axes explains the way gravity travels through the phone
        if (M.prev && Math.hypot(M.lag[0], M.lag[1], M.lag[2]) > 0.4) {
          const dg = [0, 1, 2].map((i) => (M.g[i] - M.prev[i]) / dt);
          MAPS.forEach((f, i) => {
            const c = cross(f(M.lag), M.g), r = Math.hypot(dg[0] + c[0], dg[1] + c[1], dg[2] + c[2]);
            M.err[i] = M.err[i] * (1 - dt / 3) + r * dt;
          });
          if (M.err[1 - M.map] < M.err[M.map] * 0.7) M.map = 1 - M.map;
        }
        const w = MAPS[M.map](raw);
        // the screen lies against the ear: its normal is the axis of a nod, gravity is the axis of a turn
        let n = [0, 0, 1].map((v, i) => v - up[i] * up[2]);
        const nl = Math.hypot(n[0], n[1], n[2]);
        if (nl > 0.3) {
          n = n.map((v) => v / nl);
          M.rate.x = dot3(w, up); M.rate.y = dot3(w, n); M.rate.z = dot3(w, cross(up, n));
        }
        for (const k of ["x", "y", "z"]) M.ang[k] += M.rate[k] * dt - M.ang[k] * dt / 5;
        const sp = Math.hypot(M.rate.x, M.rate.y, M.rate.z);
        M.flow += (sp - M.flow) * (1 - Math.exp(-dt / 0.12));
      }
      M.prev = M.g.slice();
      const deaf = now < M.blankTill;
      // a finger's knock: one sharp jolt out of a smooth movement
      if (!deaf && phase === "move" && e > 0.8 && now - M.knockAt > 1.1 && hi > (mv.k === "step" ? 4 : 2.2) && hi > M.jit * 5 + 0.6) {
        M.knockAt = now; blank(0.35);
        mark();
      }
      M.jit += (Math.min(hi, 6) - M.jit) * (1 - Math.exp(-dt / 0.4));
      const force = dot3(a, up) - gl;
      M.imp += (force - M.imp) * (1 - Math.exp(-dt / 0.04));
      const busy = M.flow > 0.12 || Math.abs(M.imp) > 0.5;
      M.stillFor = busy ? 0 : M.stillFor + dt;
      if (phase === "move" && mode === "shell") {
        if (busy) active += dt;
        if (!deaf) watch(now);
      }
    }
    /** a sweep ends where the movement turns back; its width is the angle between the two ends */
    function watch(now) {
      if (mv.k === "step") {
        if (M.imp < -0.15) M.armed = true;
        if (M.armed && M.imp > 0.7 && now - M.stepAt > 0.28) { M.armed = false; M.stepAt = now; made(0); }
        return;
      }
      const ax = { turn: "x", nod: "y", lean: "z" }[mv.k];
      if (!ax) return;
      const v = M.ang[ax], need = (ax === "x" ? 10 : 7) * DEG;
      if (!M.ext) { M.ext = { lo: v, hi: v, dir: 0 }; return; }
      const E = M.ext, back = need * 0.35;
      E.lo = Math.min(E.lo, v); E.hi = Math.max(E.hi, v);
      if (!E.dir) { if (v - E.lo > back) E.dir = 1; else if (E.hi - v > back) E.dir = -1; return; } // the first way out has only begun
      if (E.dir > 0 && E.hi - v > back && E.hi - E.lo > need) { made(E.hi - E.lo); E.lo = v; E.dir = -1; }
      else if (E.dir < 0 && v - E.lo > back && E.hi - E.lo > need) { made(E.hi - E.lo); E.hi = v; E.dir = 1; }
    }
    function made(amp) {
      count++;
      done[mv.k] = count;
      if (amp) sweeps.push({ k: mv.k, amp, mark: 0 });
      lap(amp ? clamp(amp / (60 * DEG), 0.25, 1) : 0.35, 0);
    }
    const hasGyro = () => nowS() - M.gyroAt < 1.5;

    const offs = [];
    let tgOn = false;
    function startMotion() {
      const tg = window.Telegram && window.Telegram.WebApp;
      try {
        if (tg && tg.initData && tg.Accelerometer && tg.isVersionAtLeast && tg.isVersionAtLeast("8.0")) {
          let rot = null;
          const ga = () => { rot = [tg.Gyroscope.x, tg.Gyroscope.y, tg.Gyroscope.z]; };
          const th = () => { tgOn = true; const r = rot; rot = null; feed(tg.Accelerometer.x, tg.Accelerometer.y, tg.Accelerometer.z, r); };
          tg.Accelerometer.start({ refresh_rate: 20 }, () => {});
          tg.onEvent("accelerometerChanged", th);
          if (tg.Gyroscope) { tg.Gyroscope.start({ refresh_rate: 20 }, () => {}); tg.onEvent("gyroscopeChanged", ga); }
          offs.push(() => { try { tg.offEvent("accelerometerChanged", th); tg.offEvent("gyroscopeChanged", ga); tg.Accelerometer.stop(); if (tg.Gyroscope) tg.Gyroscope.stop(); } catch (_) {} });
        }
      } catch (_) {}
      const web = (ev) => {
        const a = ev.accelerationIncludingGravity, r = ev.rotationRate;
        if (tgOn || !a || a.x == null) return;
        feed(a.x, a.y, a.z, r && r.alpha != null ? [r.alpha * DEG, r.beta * DEG, r.gamma * DEG] : null);
      };
      window.addEventListener("devicemotion", web);
      offs.push(() => window.removeEventListener("devicemotion", web));
    }
    function askMotion() {
      startMotion();
      try {
        const DME = window.DeviceMotionEvent;
        if (DME && typeof DME.requestPermission === "function") DME.requestPermission().catch(() => {});
      } catch (_) {}
    }

    /* ---------------- a card: the next movement, the rest before it, and the person's own "go" */
    function card(i) {
      at = i; mv = null; e = 0; phase = "card";
      if (!plan[i]) { toExit(); return; }
      let note = "";
      if (mode === "shell" && !hasGyro()) { mode = "sail"; note = tx("nosens"); }
      const k = plan[i].k, m = marks.filter((x) => at > 0 && x.k === plan[at - 1].k).length;
      if (!note && m) note = tx("blurred", { n: m });
      const how = mode === "sail" ? tx("auto") : tx(i === 0 ? "take" : i === 2 || i === 4 ? "swap" : "again");
      say(tx(mode === "sail" && k === "arm" ? "m_arms" : `m_${k}`), note ? `${note} · ${how}` : how);
      autoAt = mode === "sail" ? Math.max(6, 10 * short) : 0;
      ui.ctl.innerHTML = "";
    }
    function take() {
      if (phase !== "card") return;
      phase = "lift"; e = 0; liftFlat = 0;
      surface(hint, "");
      bell(392); buzz("light");
      seaStart();
      if (mode === "sail") { stopButton(); }
      const wp = W.screenToWater(vw / 2, vh * 0.72);
      if (wp) W.ripple(wp[0], wp[1], 0.8);
    }
    function go() {
      phase = "move"; e = 0; mv = plan[at]; count = 0; active = 0; stageDone = 0; M.ext = null; M.armed = true; beatT = 0; side = 1;
      M.ang.x = M.ang.y = M.ang.z = 0;
      bell(523); buzz("medium");
      surface(line, "");
    }
    function stageEnd() {
      stageDone = clock || 0.001;
      done[mv.k] = Math.max(done[mv.k] || 0, count);
      bell(330); later(0.9, () => bell(330)); buzz("success");
      if (mode === "sail") { seaStop(); ui.ctl.innerHTML = ""; card(at + 1); }
    }
    /** the shell left the ear, or the person asked to stop */
    let liftFlat = 0;
    function lowered() {
      seaStop();
      if (stageDone) { card(at + 1); return; }
      phase = "pause"; e = 0;
      say(tx("paused"), tx("dizzy"));
      ui.ctl.innerHTML = "";
      const on = ctx.stoneEl({ seed: 3133, w: 138, h: 80, mineral: "river", label: tx("on"), cls: "main", fs: 16 });
      const off = ctx.stoneEl({ seed: 3134, w: 138, h: 80, mineral: "river", label: tx("enough"), cls: "", fs: 15 });
      ui.ctl.append(on, off);
      ctx.liveStone(on, () => { if (phase === "pause") card(at); }, { delay: 0.3 });
      ctx.liveStone(off, () => { if (phase === "pause") toExit(); }, { delay: 0.5 });
    }
    function stopButton() {
      ui.ctl.innerHTML = `<button type="button" class="sh-stop">${esc(tx("stop"))}</button>`;
      ui.ctl.firstChild.addEventListener("click", () => { if (phase === "move" || phase === "lift") { mv = plan[at]; lowered(); } });
    }

    /* ---------------- "it blurred": only the person can know it */
    function mark() {
      if (phase !== "move" || stageDone) return;
      marks.push({ k: mv.k, n: count + 1 });
      if (mode === "shell" && sweeps.length && sweeps[sweeps.length - 1].k === mv.k) sweeps[sweeps.length - 1].mark = 1;
      slowK = Math.min(1.8, slowK * 1.15);
      flash = 1;
      if (window.DSMTouch) { try { window.DSMTouch.tap("water", { size: 0.4 }); } catch (_) {} } else SN.haptic("soft");
      blank(0.4);
      if (mode === "sail" && marks.length === 1) { surface(line, tx("slower")); later(3.5, () => phase === "move" && surface(line, "")); }
    }
    const skip = (ev) => ev.target && ev.target.closest && ev.target.closest(".sh-top, .sh-foot, .stone, button, a, input, .whm-verses:not(.vf-gone)");
    const onDown = (ev) => {
      if (skip(ev) || ev.target === veil) return;
      const wp = W.screenToWater(ev.clientX, Math.max(ev.clientY, W.horizonY() + 24));
      if (wp && phase !== "setup") W.ripple(wp[0], wp[1], 0.4);
      if (phase === "card") take();
      else if (phase === "move" && mode === "sail") mark();
    };
    const onKey = (ev) => {
      if ((ev.code !== "Space" && ev.code !== "Enter") || ev.repeat || phase === "setup" || phase === "after") return;
      if (ev.target && ev.target.closest && ev.target.closest("button, .stone")) return;
      ev.preventDefault();
      if (phase === "card") take(); else if (phase === "move") mark();
    };
    /* at the ear the glass is deaf: a cheek must not press anything. Two quick clean taps bring the light back */
    let tapAt = -9, downAt = -9;
    veil.addEventListener("pointerdown", (ev) => { ev.preventDefault(); downAt = ev.isPrimary ? nowS() : -9; });
    veil.addEventListener("pointerup", () => {
      const n = nowS();
      if (n - downAt > 0.25) { tapAt = -9; return; }
      if (n - tapAt < 0.45) { tapAt = -9; if (phase === "move" || phase === "lift") { mv = plan[at]; lowered(); } } else tapAt = n;
    });
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("keydown", onKey);

    /* ---------------- sound: a real shell sings the room's own noise through its hollow; here the head pours it */
    function audio() {
      if (!ctx.soundOn() || !AC || !AC.getContext) return null;
      const c = AC.getContext();
      return c && c.state === "running" ? c : null;
    }
    let sea = null, noiseBuf = null;
    function noise(c) {
      if (noiseBuf) return noiseBuf;
      const n = Math.round(c.sampleRate * 5), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      let lo = 0, x = 0;
      for (let i = 0; i < n; i++) { lo = lo * 0.97 + (Math.random() * 2 - 1) * 0.03; x = x * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = lo * 5 + x * 0.35; }
      const f = Math.round(c.sampleRate * 0.4); // the loop has no seam
      for (let i = 0; i < f; i++) { const u = i / f; d[i] = d[i] * Math.sqrt(u) + d[n - f + i] * Math.sqrt(1 - u); }
      noiseBuf = b; noiseBuf.end = (n - f) / c.sampleRate;
      return b;
    }
    function seaStart() {
      const c = audio();
      if (!c || sea) return;
      try {
        const src = c.createBufferSource(), out = c.createGain(), lp = c.createBiquadFilter(), pan = c.createStereoPanner ? c.createStereoPanner() : null;
        src.buffer = noise(c); src.loop = true; src.loopEnd = noiseBuf.end;
        lp.type = "lowpass"; lp.frequency.value = 900;
        const bands = [[360, 1.1, 0.9], [700, 1.4, 0.8], [1180, 1.6, 0.35]].map(([f, q, a]) => {
          const b = c.createBiquadFilter(), bg = c.createGain();
          b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; bg.gain.value = a;
          src.connect(b); b.connect(bg); bg.connect(lp);
          return { b, f };
        });
        out.gain.value = 0.0001;
        lp.connect(out);
        if (pan) { out.connect(pan); pan.connect(c.destination); } else out.connect(c.destination);
        src.start();
        sea = { c, src, out, lp, bands, pan };
      } catch (_) { sea = null; }
    }
    function seaStop(quick) {
      if (!sea) return;
      const s = sea; sea = null;
      try { s.out.gain.setTargetAtTime(0.0001, s.c.currentTime, quick ? 0.1 : 0.6); s.src.stop(s.c.currentTime + (quick ? 0.6 : 3.5)); } catch (_) {}
    }
    /** speed 0..1 pours the sea, angle -1..1 leans the hollow */
    function seaMove(speed, angle, x) {
      if (!sea) return;
      const t = sea.c.currentTime, swell = 0.5 + 0.5 * Math.sin(clock * 0.62);
      sea.out.gain.setTargetAtTime(0.016 + 0.012 * swell + 0.17 * Math.pow(speed, 1.25), t, 0.14);
      sea.lp.frequency.setTargetAtTime(800 + 1100 * speed, t, 0.16);
      sea.bands.forEach(({ b, f }) => b.frequency.setTargetAtTime(f * (1 + 0.16 * angle), t, 0.12));
      if (sea.pan) sea.pan.pan.setTargetAtTime(clamp(x, -0.8, 0.8), t, 0.1);
    }
    /** the wave reaches its shore: a small soft lap at the end of each movement */
    function lap(k, pan) {
      const c = audio();
      if (!c) return;
      try {
        const t = c.currentTime + 0.01, s = c.createBufferSource(), f = c.createBiquadFilter(), og = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null;
        s.buffer = noise(c); f.type = "bandpass"; f.Q.value = 0.9;
        f.frequency.setValueAtTime(520, t); f.frequency.exponentialRampToValueAtTime(230, t + 0.5);
        og.gain.setValueAtTime(0.0001, t);
        og.gain.exponentialRampToValueAtTime(0.07 * k, t + 0.09);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
        s.connect(f); f.connect(og);
        if (p) { p.pan.value = pan; og.connect(p); p.connect(c.destination); } else og.connect(c.destination);
        s.start(t, Math.random() * 3); s.stop(t + 0.7);
      } catch (_) {}
    }
    function bell(f) {
      const c = audio();
      if (!c) return;
      try {
        const t = c.currentTime + 0.01;
        [[1, 0.045, 2.6], [2.71, 0.011, 1.3]].forEach(([h, a, d]) => {
          const o = c.createOscillator(), og = c.createGain();
          o.frequency.value = f * h;
          og.gain.setValueAtTime(0.0001, t);
          og.gain.exponentialRampToValueAtTime(a, t + 0.012);
          og.gain.exponentialRampToValueAtTime(0.0001, t + d);
          o.connect(og); og.connect(c.destination); o.start(t); o.stop(t + d + 0.1);
        });
      } catch (_) {}
    }

    /* ---------------- the picture */
    let light = { day: 1, sun: [0.4, 0.6, 0.6] };
    function lights() {
      const s = W.sunDirection(), day = clamp01((s.elev + 0.1) / 0.35), low = clamp01(1 - Math.abs(s.elev) / 0.3);
      const l = Math.hypot(0.55, 0.62, 0.62), sx = s.dir[0] < 0 ? -1 : 1;
      light = {
        day, low,
        sun: [0.55 * sx / l, 0.62 / l, 0.62 / l],
        sunC: [lerp(0.62, lerp(1.5, 1.7, low), day), lerp(0.68, lerp(1.42, 1.15, low), day), lerp(0.82, lerp(1.28, 0.75, low), day)],
        sky: [lerp(0.14, 0.62, day), lerp(0.18, 0.74, day), lerp(0.30, 0.88, day)],
        sea: [lerp(0.03, 0.22, day), lerp(0.06, 0.36, day), lerp(0.11, 0.42, day)],
      };
    }
    function glow(x, y, r, hue, a) {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, rgba(hue, a)); gr.addColorStop(0.3, rgba(hue, a * 0.3)); gr.addColorStop(1, rgba(hue, 0));
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function drawShell() {
      if (shellK < 0.01) return;
      if (!shell && !shellTried) { shellTried = true; shell = Shell.create(pic); }
      if (!shell) return;
      // it leans as the phone leans, and slowly turns by itself: the mouth comes to the person
      const live = SN.hasMotion ? 1 : 0;
      shell.draw(Object.assign({ yaw: 0.34 + Math.sin(clock * 0.23) * 0.36 + SN.roll * 0.9 * live, pitch: 0.16 + clamp(SN.pitch, -0.4, 0.4) * 0.5 * live, roll: -0.36 + Math.sin(clock * 0.5) * 0.02 }, light));
      const x = vw / 2 - box / 2, wl = vh * 0.735, top = wl - box * 0.80 + Math.sin(clock * 0.8) * 1.5; // wl: where the lake meets it
      const pull = 1 - shellK;
      g.save();
      g.globalAlpha = shellK;
      // reflection: broken into strips by the ripple, darker, fading with depth
      const s = 3, depth = box * 0.62;
      for (let d = 0; d < depth; d += s) {
        const u = d / depth, sy = (0.80 * box - d - s) / box * pic.height;
        if (sy < 0) break;
        g.globalAlpha = shellK * 0.42 * (1 - u) * (1 - u * 0.4);
        const dx = Math.sin(d * 0.22 + clock * 1.9) * (1 + u * 5) + Math.sin(d * 0.09 - clock * 1.2) * u * 4;
        g.setTransform(dpr, 0, 0, -dpr, 0, 0);
        g.drawImage(pic, 0, sy, pic.width, (s / box) * pic.height, x + dx, -(wl + d + s), box, s);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      // the part above the water; its foot goes on under the surface, bent and fading
      g.globalAlpha = shellK;
      const cut = (wl - top) / box;
      g.drawImage(pic, 0, 0, pic.width, pic.height * cut, x, top - pull * 30, box, box * cut);
      for (let d = 0; d < box * (1 - cut); d += 2) {
        g.globalAlpha = shellK * 0.6 * (1 - d / (box * (1 - cut)));
        g.drawImage(pic, 0, (cut + d / box) * pic.height, pic.width, (2 / box) * pic.height, x + 4 + Math.sin(d * 0.3 + clock * 2) * 1.5, wl + d - pull * 30, box, 2);
      }
      // the water line around it
      g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) {
        const k = ((clock * 0.16 + i / 3) % 1), rx = box * (0.15 + k * 0.34);
        g.strokeStyle = rgba(light.day > 0.4 ? [255, 255, 255] : [170, 195, 230], shellK * 0.3 * (1 - k) * Math.min(1, k * 6));
        g.lineWidth = 1.1;
        g.beginPath(); g.ellipse(vw / 2, wl + 1, rx, rx * 0.2, 0, 0, TAU); g.stroke();
      }
      g.restore();
    }
    const shoreY = () => { const hy = W.horizonY(), b = W.waterEdge() < 1e4 ? W.waterToScreen(0, 0, W.waterEdge()) : null; return b ? Math.max(hy, b[1]) : hy; };
    /** a small boat at anchor: thin edges, a mast and a batten to keep sharp */
    function boat(k, ink, sail, shade) {
      g.fillStyle = shade;
      g.beginPath(); g.moveTo(-0.5 * k, 0); g.quadraticCurveTo(0, 0.05 * k, 0.56 * k, 0); g.lineTo(0.66 * k, -0.13 * k); g.quadraticCurveTo(0.1 * k, -0.08 * k, -0.52 * k, -0.11 * k); g.closePath(); g.fill();
      g.strokeStyle = ink; g.lineWidth = Math.max(0.8, k * 0.022);
      g.beginPath(); g.moveTo(0.08 * k, -0.08 * k); g.lineTo(0.08 * k, -1.52 * k); g.stroke();
      g.lineWidth = Math.max(0.5, k * 0.01);
      g.beginPath(); g.moveTo(0.08 * k, -1.5 * k); g.lineTo(0.64 * k, -0.14 * k); g.moveTo(0.08 * k, -1.5 * k); g.lineTo(-0.5 * k, -0.12 * k); g.stroke();
      g.fillStyle = sail;
      g.beginPath(); g.moveTo(0.05 * k, -1.45 * k); g.quadraticCurveTo(-0.24 * k, -0.7 * k, -0.47 * k, -0.24 * k); g.lineTo(0.05 * k, -0.2 * k); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(0.12 * k, -1.32 * k); g.quadraticCurveTo(0.42 * k, -0.68 * k, 0.6 * k, -0.2 * k); g.quadraticCurveTo(0.34 * k, -0.2 * k, 0.13 * k, -0.28 * k); g.closePath(); g.fill();
      g.strokeStyle = ink; g.globalAlpha *= 0.4; g.lineWidth = Math.max(0.4, k * 0.008);
      g.beginPath(); for (const u of [0.35, 0.58, 0.8]) { g.moveTo(0.05 * k, -1.45 * k + u * 1.25 * k); g.lineTo((0.05 - 0.52 * u) * k, -1.45 * k + u * 1.21 * k); } g.stroke();
      g.globalAlpha /= 0.4;
    }
    const sailY = () => shoreY() + vh * 0.014;
    function drawSail() {
      if (sailK < 0.01) return;
      const x = vw / 2, y = sailY(), k = clamp(vh * 0.05, 30, 54), d = light.day;
      const mix = (a, b) => rgba([lerp(a[0], b[0], d), lerp(a[1], b[1], d), lerp(a[2], b[2], d)], 1);
      const ink = mix([20, 26, 40], [52, 46, 44]), sail = mix([176, 188, 212], light.low > 0.5 ? [255, 236, 212] : [253, 252, 247]), hull = mix([14, 18, 30], [70, 48, 38]);
      g.save();
      // its reflection, in shivering strips
      for (let i = 0; i < 18; i++) {
        const u = i / 18, hh = (k * 1.5) / 18;
        g.save();
        g.beginPath(); g.rect(0, y + i * hh, vw, hh + 0.3); g.clip();
        g.globalAlpha = sailK * 0.45 * (1 - u);
        g.translate(x + Math.sin(i * 1.3 + clock * 1.6) * (0.5 + u * 3), y); g.scale(1, -1);
        boat(k, ink, sail, hull);
        g.restore();
      }
      g.globalAlpha = sailK;
      if (d < 0.35) glow(x + 0.08 * k, y - 1.56 * k, 16, [255, 214, 150], 0.7 * (1 - d * 2));
      g.translate(x, y); boat(k, ink, sail, hull);
      if (d < 0.35) { g.fillStyle = "#ffe9c0"; g.beginPath(); g.arc(0.08 * k, -1.56 * k, 1.5, 0, TAU); g.fill(); }
      g.restore();
    }
    /** the light that rolls over the water from side to side (or near and far): the head goes with it, the eyes stay */
    function drawCue() {
      if (cueK < 0.01) return;
      const hy = sailY() + vh * 0.05, H = vh * 0.80 - hy, warm = light.day > 0.4 ? [255, 250, 232] : [255, 222, 170];
      g.save(); g.globalCompositeOperation = "lighter";
      const cy = lerp(0.1, 0.9, cueY * 0.5 + 0.5), vertical = mv && mv.dir === "y";
      { // the body of the swell: a soft sheen the glints ride on
        const u = vertical ? cy : 0.5, x = vw / 2 + cueX * 0.31 * Math.min(vw, 900), y = hy + u * H, rx = Math.min(vw, 900) * (vertical ? 0.42 : 0.2), ry = H * (vertical ? 0.16 : 0.5);
        g.save(); g.translate(x, y); g.scale(rx, ry);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        gr.addColorStop(0, rgba(warm, cueK * 0.2)); gr.addColorStop(0.5, rgba(warm, cueK * 0.08)); gr.addColorStop(1, rgba(warm, 0));
        g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore();
      }
      for (let i = 0; i < 200; i++) {
        const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1;
        const u = clamp01(vertical ? cy + (r1 - 0.5) * 0.34 : r1), y = hy + u * H;
        const w = lerp(0.10, 0.34, u) * Math.min(vw, 900) * (vertical ? 1.3 : 0.42), cx = vw / 2 + cueX * lerp(0.2, 0.40, u) * Math.min(vw, 900);
        const off = (r2 - 0.5) * 2, tw = 0.5 + 0.5 * Math.sin(clock * (2 + r1 * 3) + i * 1.7);
        const a = cueK * tw * (1 - off * off) * 0.75;
        if (a < 0.02) continue;
        g.fillStyle = rgba(warm, a);
        g.beginPath(); g.ellipse(cx + off * w + Math.sin(clock * 1.3 + i) * 3, y, lerp(3, 15, u) * (0.5 + r2), lerp(0.6, 2.0, u), 0, 0, TAU); g.fill();
      }
      g.restore();
    }
    /** the living edges: small lights come and go far from the point */
    function drawEdges() {
      if (edgeK < 0.01) return;
      const warm = light.day > 0.4 ? [255, 255, 255] : [255, 220, 160];
      for (let i = 0; i < 6; i++) {
        const T0 = 5.5 + i * 0.7, ph = (clock / T0 + i * 0.37) % 1, turn = Math.floor(clock / T0 + i * 0.37);
        const r = Math.abs(Math.sin((i + 1) * 91.7 + turn * 17.3) * 9341.7) % 1;
        const a = edgeK * Math.pow(Math.sin(ph * Math.PI), 2) * 0.8;
        const x = (i % 2 ? 0.94 - r * 0.08 : 0.06 + r * 0.08) * vw, y = lerp(0.2, 0.84, (r * 7.3) % 1) * vh + Math.sin(clock + i) * 6;
        glow(x, y, 20, warm, a * 0.6); g.fillStyle = rgba(warm, a); g.beginPath(); g.arc(x, y, 1.7, 0, TAU); g.fill();
      }
    }
    /** the last picture: every turn and nod as wide as it was, around the point they were made around */
    function drawTrace() {
      if (trace <= 0) return;
      const X = vw / 2, Y = vh * 0.45, day = light.day > 0.4, hue = day ? [255, 253, 244] : [206, 222, 255], gold = [255, 196, 110];
      const R = Math.min(vw * 0.42, vh * 0.2);
      if (day) { // light lines need a little dusk behind them
        const gr = g.createRadialGradient(X, Y, 0, X, Y, R * 1.35);
        gr.addColorStop(0, `rgba(26,48,66,${(0.42 * Math.min(1, trace * 3)).toFixed(3)})`); gr.addColorStop(1, "rgba(26,48,66,0)");
        g.fillStyle = gr; g.fillRect(X - R * 1.4, Y - R * 1.4, R * 2.8, R * 2.8);
      }
      g.lineCap = "round";
      for (const [k, vert] of [["turn", false], ["lean", false], ["nod", true]]) {
        const list = sweeps.filter((s) => s.k === k), off = k === "lean" ? sweeps.filter((s) => s.k === "turn").length : 0;
        list.forEach((s, i) => {
          const u = ease((trace * (list.length + 6) - i) / 6);
          if (u <= 0) return;
          const sd = i % 2 ? 1 : -1, n = Math.floor((i + off) / 2), d = 9 + n * Math.min(6, R * 0.62 / 14), half = clamp(s.amp / (100 * DEG), 0.16, 1) * R;
          g.beginPath();
          for (let q = 0; q <= 40; q++) {
            const v = lerp(-1, lerp(-1, 1, u), q / 40), a = v * half, b = sd * (d + Math.pow(Math.abs(a) / R, 2) * d * 1.5 + Math.sin(a * 0.05 + clock * 0.6 + i) * 0.7);
            const px = vert ? X + b : X + a * sd, py = vert ? Y + a * sd : Y + b;
            if (q) g.lineTo(px, py); else g.moveTo(px, py);
          }
          // each line comes out of the air and goes back into it
          const c = s.mark ? gold : hue, al = s.mark ? 1 : 0.8, gr = vert ? g.createLinearGradient(0, Y - half, 0, Y + half) : g.createLinearGradient(X - half, 0, X + half, 0);
          gr.addColorStop(0, rgba(c, 0)); gr.addColorStop(0.3, rgba(c, al * 0.75)); gr.addColorStop(0.5, rgba(c, al)); gr.addColorStop(0.7, rgba(c, al * 0.75)); gr.addColorStop(1, rgba(c, 0));
          g.strokeStyle = gr; g.lineWidth = s.mark ? 1.8 : 1.1; g.stroke();
          if (s.mark && u > 0.6) { const b = sd * d; glow(vert ? X + b : X, vert ? Y : Y + b, 9, gold, 0.8 * u); }
        });
      }
      glow(X, Y, 20, [255, 240, 205], 0.8 * Math.min(1, trace * 4));
      g.fillStyle = "#fff"; g.beginPath(); g.arc(X, Y, 2.4, 0, TAU); g.fill();
    }
    function draw() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, vw, vh);
      if (phase === "setup") return;
      lights();
      drawCue(); drawSail(); drawShell(); drawEdges(); drawTrace();
    }

    /* ---------------- the ending */
    function toExit() {
      if (phase === "exit" || phase === "after") return;
      phase = "exit"; e = 0; mv = null;
      seaStop();
      ui.ctl.innerHTML = "";
      bell(294);
      const k = Math.max(0.5, short);
      say(tx("x1"));
      later(7 * k, () => say(tx("x2")));
      later(14 * k, () => say(tx("x3")));
      later(21 * k, toAfter);
    }
    function result() {
      const first = marks.find((m) => m.k === "turn"), by = {};
      marks.forEach((m) => { by[m.k] = (by[m.k] || 0) + 1; });
      const kinds = Object.keys(by).sort((a, b) => by[b] - by[a]);
      return {
        turns: done.turn || 0, nods: done.nod || 0, steps: done.step || 0, blurs: marks.length, first: first ? first.n : 0,
        most: kinds.length && by[kinds[0]] > 1 && by[kinds[0]] > (by[kinds[1]] || 0) ? kinds[0] : "",
      };
    }
    function toAfter() {
      phase = "after"; e = 0;
      document.documentElement.dataset.riteTap = "";
      const R = result(), lines = [], measured = sweeps.length > 0;
      if (measured) { trace = 0.001; lines.push([tx("path"), tx("made", { a: R.turns, b: R.nods })]); }
      if (R.first) {
        const prev = last && last.first && last.mode === mode ? last.first : 0;
        lines.push([tx("first", { n: R.first }), prev ? tx("prev", { n: prev }) : ""]);
      }
      if (R.most) lines.push([tx("most", { m: tx(`w_${R.most}`) }), ""]);
      if (!R.blurs) lines.push([tx("none"), ""]);
      if (!lines.length) lines.push([tx("some", { n: R.blurs }), ""]);
      say("");
      lines.forEach((l, i) => later(0.8 + i * 6.5, () => say(l[0], l[1])));
      if (at > 0) {
        history.push({ ts: Date.now(), mode, turns: R.turns, nods: R.nods, first: R.first, blurs: R.blurs, most: R.most, moves: Math.min(at, plan.length), program: inProgram ? 1 : 0 });
        ls.set("dsm_sv_v1", history.slice(-60));
      }
      ctx.track("sv_done", { mode, turns: R.turns, blurs: R.blurs, moves: at });
      ui.ctl.innerHTML = "";
      const ok = ctx.stoneEl({ seed: 3132, w: 150, h: 84, mineral: "river", label: ctx.doneLabel || tx("done"), cls: "main", fs: 17 });
      ui.ctl.appendChild(ok);
      ctx.liveStone(ok, () => leave(true), { delay: 1 });
      SN.haptic("success");
    }

    /* ---------------- per frame */
    const to = (v, t, sp, dt) => v + (t - v) * (1 - Math.exp(-dt * sp));
    const frame = (dt0) => {
      if (!alive) return;
      const dt = Math.min(0.1, dt0);
      clock += dt;
      if (phase === "setup") { styleVerses(dt); if (!starting) return; }
      else if (phase !== "after" && phase !== "pause") ctx.addTime(dt);
      e += dt;
      let wantDark = 0, wantCue = 0;
      const flat = Math.abs(M.z), shellOn = mode === "shell";
      if (phase === "card") {
        if (autoAt && e > autoAt) take();
      } else if (phase === "lift") {
        // the light goes out once the phone stands at the ear; the movement begins when it has settled there
        if (shellOn) {
          liftFlat = flat < 0.55 ? liftFlat + dt : 0;
          if (e > 1.2 && (liftFlat > 0.4 || e > 4)) wantDark = 1;
          if ((liftFlat > 1.2 && e > 2.4) || e > 5.5) { liftFlat = 0; go(); }
          seaMove(0.1, 0, 0);
        } else if (e > 2.4) go();
      }
      if (phase === "move") {
        flash *= Math.exp(-dt * 2.2);
        if (shellOn) {
          wantDark = 1;
          const sp = clamp01(M.flow / 2.4);
          seaMove(mv.k === "step" ? clamp01(Math.abs(M.imp) / 6 + sp * 0.5) : sp, clamp(M.ang.x / (45 * DEG), -1, 1), 0);
          const over = mv.n ? count >= mv.n || active > mv.max : active > mv.max;
          if (!stageDone && over) stageEnd();
          else if (stageDone && clock - stageDone > 7) { stageDone = clock; bell(330); later(0.9, () => bell(330)); buzz("medium"); } // the bowls went unheard
          // the shell comes down from the ear: a rest, or simply "enough for now"
          const need = stageDone ? 0.55 : mv.k === "lean" ? 0.8 : 0.66;
          liftFlat = flat > need ? liftFlat + dt : Math.max(0, liftFlat - dt * 2);
          if (e > 1 && liftFlat > (stageDone ? 0.35 : mv.k === "lean" ? 1.6 : 0.9)) lowered();
        } else {
          const beat = mv.beat * slowK;
          beatT += dt / beat;
          if (beatT >= 1) {
            beatT -= 1; side = -side; count++; done[mv.k] = count;
            lap(mv.k === "step" ? 0.5 : 0.7, mv.dir === "x" ? -side * 0.6 : 0);
          }
          const q = Math.cos(Math.PI * beatT) * side, sp = Math.sin(Math.PI * beatT);
          cueX = mv.dir === "x" ? q : 0; cueY = mv.dir === "y" ? q : 0;
          wantCue = 1;
          seaMove(sp * 0.55, cueY, cueX * 0.6);
          if (mv.n ? count >= mv.n || e > mv.max * slowK : e > mv.s) stageEnd();
        }
      }
      if (phase === "after" && trace > 0) trace = Math.min(1, trace + dt / 5);
      dark += clamp(wantDark - dark, -dt * 3, dt * 2.2);
      veil.style.opacity = dark.toFixed(3);
      veil.style.pointerEvents = wantDark ? "auto" : "none";
      if (W.sleep) W.sleep(dark > 0.995); // nobody looks at a black screen: the phone stays cool
      const ending = phase === "exit" || phase === "after";
      cueK = to(cueK, wantCue, wantCue ? 1.6 : 3, dt);
      edgeK = to(edgeK, wantCue && mv && mv.k === "edge" ? 1 : 0, 1, dt);
      sailK = to(sailK, starting && !shellOn && !(phase === "after" && trace > 0) ? 1 : 0, 1.4, dt);
      shellK = to(shellK, starting && shellOn && !ending ? 1 : 0, 1.6, dt);
      if (dark > 0.995) return;

      const P = W.params;
      if (starting) {
        // the point stands still on the screen: the hand must not swing the view
        viewK = to(viewK, 1, 0.8, dt);
        W.snap("pitch", lerp(0.12, Math.atan((0.5 - HORIZON) / P.focal) - P.devPitch, ease(viewK)));
        W.snap("tilt", -P.devTilt * viewK);
        W.set("chop", 0.28 + flash * 0.3 + (phase === "move" && !shellOn ? 0.14 : 0));
        // nothing else moves beside the sail; when it is the edges' turn, the fireflies come back
        if (base == null) base = P.floraFlies == null ? 1 : P.floraFlies;
        if (!shellOn) { P.moonSink = moon = to(moon, 1, 0.5, dt); P.floraFlies = to(P.floraFlies == null ? 1 : P.floraFlies, edgeK > 0.3 ? 1 : 0.15, 1, dt); }
        W.set("wind", 0.18); W.set("rain", 0); W.set("snow", 0);
      }
      scr.style.setProperty("--sh-halo", light.day > 0.5 ? "rgba(255,255,255,.55)" : "rgba(0,0,0,.45)");
      line.style.setProperty("--sh-halo", light.day > 0.5 ? "rgba(255,255,255,.55)" : "rgba(0,0,0,.45)");
      hint.style.setProperty("--sh-halo", light.day > 0.5 ? "rgba(255,255,255,.55)" : "rgba(0,0,0,.45)");
      draw();
    };
    let viewK = 0, base = null, moon = 0;
    W.onFrame(frame);

    /* ---------------- leaving: exactly once */
    function cleanup() {
      if (!alive) return;
      alive = false;
      W.offFrame(frame);
      if (W.sleep) W.sleep(false);
      seaStop(true);
      timers.forEach(clearTimeout);
      offs.splice(0).forEach((f) => { try { f(); } catch (_) {} });
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", fit);
      document.documentElement.dataset.riteTap = "";
      [line, hint, cv, veil].forEach((el) => el.remove());
      if (shell) shell.destroy();
      W.set("pitch", 0.12);
      W.set("tilt", 0);
      ctx.restoreWeather();
      if (base != null) W.params.floraFlies = base;
      if (moon > 0) { // the moon comes back slowly, unless another story has taken it
        let own = W.params.moonSink;
        const rise = (dt) => {
          if (W.params.moonSink !== own) { W.offFrame(rise); return; }
          W.params.moonSink = own = Math.max(0, own - dt / 5);
          if (!own) W.offFrame(rise);
        };
        W.onFrame(rise);
      }
      if (window.__sv === api) delete window.__sv;
    }
    function leave(completed) {
      if (ended) return;
      ended = true;
      const ok = Boolean(completed) && phase === "after";
      cleanup();
      ctx.finish(ok);
    }
    renderSetup();
    // test hooks: a synthetic head and a way to skip ahead
    const api = {
      destroy: cleanup, _begin: begin, _feed: feed, _take: take, _card: card, _exit: toExit, _mark: mark,
      _debug: () => ({ phase, mode, at, k: mv && mv.k, count, active, e, dark, map: M.map, err: M.err.slice(), flow: M.flow, z: M.z, marks: marks.slice(), sweeps: sweeps.slice(), done: Object.assign({}, done), plan, result: result() }),
    };
    window.__sv = api;
    return api;
  });
})();
