/* DSM · hands made of water. The lake itself shows the gesture: a real 3D hand (joints, bending, thumb
 * reaching a fingertip) drawn as clear water that refracts the sky and the lake behind it.
 * Used by the shared practice screen (rings, fist–edge–palm, fingers in opposite directions).
 *   const h = DSMWaterHand.create(canvas); h.draw({ right: pose, left: pose }, { time, day, sun }); h.destroy();
 * pose = { curl: [index, middle, ring, little] 0..1, touch: null | {finger 0..3, k 0..1}, yaw, spread, fist 0..1 }
 * The GL context is created only when a practice needs it and is given back when the screen goes away. */
(function () {
  "use strict";
  const VERT = "attribute vec2 a; varying vec2 v; void main(){ v = a; gl_Position = vec4(a, 0.0, 1.0); }";
  const FRAG = `
precision highp float;
varying vec2 v;
uniform vec3 uJ[20];
uniform vec4 uView;   // scale, aspect, offset y, time
uniform vec2 uRot;    // yaw, pitch
uniform vec3 uSky, uSea, uSun;
uniform float uK;
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h*h*k*0.25; }
float cap(vec3 p, vec3 a, vec3 b, float r1, float r2){
  vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba*h) - mix(r1, r2, h); }
float finger(vec3 p, vec3 a, vec3 b, vec3 c, vec3 d, float r){
  float e = cap(p, a, b, r*1.12, r);
  e = smin(e, cap(p, b, c, r*1.02, r*0.92), 0.03);
  return smin(e, cap(p, c, d, r*0.94, r*0.80), 0.03); }
float map(vec3 p){
  // palm: thicker at the heel, thin and slightly cupped at the knuckles
  vec3 q = p - vec3(0.0, 0.02, 0.0);
  q.z += q.x*q.x*0.22;
  float w = mix(0.31, 0.375, smoothstep(-0.5, 0.35, q.y));
  vec3 b = abs(q) - vec3(w - 0.09, 0.42, 0.035);
  float palm = length(max(b, 0.0)) + min(max(b.x, max(b.y, b.z)), 0.0) - 0.095;
  palm = smin(palm, cap(p, vec3(0.20, -0.30, 0.07), vec3(0.24, -0.02, 0.07), 0.15, 0.10), 0.12);
  palm = smin(palm, cap(p, vec3(-0.22, -0.30, 0.05), vec3(-0.25, 0.05, 0.04), 0.12, 0.09), 0.12);
  // wrist: an elliptic column that goes down into the lake
  vec3 u = p; u.z *= 1.32;
  float wr = cap(u, vec3(0.0, -0.45, 0.0), vec3(0.0, -2.2, 0.0), 0.225, 0.29) * 0.8;
  palm = smin(palm, wr, 0.22);
  float f = finger(p, uJ[0], uJ[1], uJ[2], uJ[3], 0.092);
  f = smin(f, finger(p, uJ[4], uJ[5], uJ[6], uJ[7], 0.096), 0.018);
  f = smin(f, finger(p, uJ[8], uJ[9], uJ[10], uJ[11], 0.091), 0.018);
  f = smin(f, finger(p, uJ[12], uJ[13], uJ[14], uJ[15], 0.078), 0.018);
  float t = finger(p, uJ[16], uJ[17], uJ[18], uJ[19], 0.105);
  return smin(smin(palm, f, 0.085), t, 0.05);
}
void main(){
  vec2 s = vec2(v.x*uView.y, v.y) * uView.x + vec2(0.0, uView.z);
  // the water is never still: the outline shivers a little, more towards the lake
  float low = smoothstep(0.2, -1.4, s.y);
  s.x += sin(s.y*9.0 + uView.w*1.7) * (0.004 + 0.02*low);
  float cy = cos(uRot.x), sy = sin(uRot.x), cp = cos(uRot.y), sp = sin(uRot.y);
  mat3 R = mat3(cy, 0.0, -sy,  sy*sp, cp, cy*sp,  sy*cp, -sp, cy*cp);
  vec3 ro = R * vec3(s, 2.0), rd = R * vec3(0.0, 0.0, -1.0);
  // object space: rows/columns above rotate the viewer around the hand
  float t = 0.9, d = 1.0; float near = 1.0;
  for (int i = 0; i < 42; i++) { d = map(ro + rd*t); near = min(near, d); if (d < 0.003 || t > 3.3) break; t += d*0.92; }
  float px = uView.x * 0.012;
  float cover = 1.0 - smoothstep(0.0, px, near);
  if (cover < 0.01) { gl_FragColor = vec4(0.0); return; }
  vec3 p = ro + rd*t;
  vec2 e = vec2(0.006, -0.006);
  vec3 n = normalize(e.xyy*map(p+e.xyy) + e.yyx*map(p+e.yyx) + e.yxy*map(p+e.yxy) + e.xxx*map(p+e.xxx));
  float wv = sin(p.y*17.0 - uView.w*2.3 + p.x*7.0) + sin(p.x*23.0 + uView.w*1.6 + p.y*9.0);
  n = normalize(n + vec3(wv*0.018, wv*0.026, 0.0));
  vec3 m = n * R;                 // back to view space
  float fr = pow(1.0 - clamp(m.z, 0.0, 1.0), 2.6);
  // a body of water turns the world upside down: sky glows low, the lake lies high
  vec3 rf = refract(vec3(0.0, 0.0, -1.0), m, 0.75);
  float up = smoothstep(-0.34, 0.30, rf.y + 0.10*sin(p.y*6.0 + p.x*3.0 + uView.w*0.6));
  vec3 inside = mix(uSea*0.72, uSky*1.06, up);
  inside = mix(inside, uSea, 0.18);
  vec3 r = reflect(vec3(0.0, 0.0, -1.0), m);
  vec3 refl = mix(uSea, uSky*1.15, smoothstep(-0.25, 0.45, r.y));
  vec3 col = mix(inside, refl, 0.16 + 0.62*fr);
  col = mix(col, uSea*0.62, 0.42*smoothstep(0.62, 0.96, 1.0 - m.z)*(0.35 + 0.65*smoothstep(0.6, 0.9, uSky.x)));
  float sp1 = pow(max(dot(r, uSun), 0.0), 80.0), sp2 = pow(max(dot(r, normalize(vec3(-uSun.x, 0.25, 0.7))), 0.0), 16.0);
  col += vec3(1.0, 0.97, 0.9) * (sp1*0.95 + sp2*0.12) * (0.45 + 0.55*uSky);
  col *= 1.0 - 0.38*smoothstep(0.55, 0.98, 1.0 - m.z) * smoothstep(0.35, -0.5, m.y);
  // at night the moon outlines the water
  float dark = 1.0 - smoothstep(0.5, 0.95, uSky.x);
  col += vec3(0.50, 0.62, 0.82) * dark * (0.75*fr + 0.16*smoothstep(-0.2, 0.9, m.y + m.x*0.5*sign(uSun.x)));
  float a = (0.60 + 0.38*fr + sp1*0.4) * cover * uK * smoothstep(-1.42, -0.72, s.y);
  a = clamp(a, 0.0, 1.0);
  gl_FragColor = vec4(col*a, a);
}`;
  const V = (x, y, z) => [x, y, z];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]) || 1e-6;
  const lerp = (a, b, k) => a + (b - a) * k;
  const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  // right hand, palm towards you: index next to the thumb, on the right
  const BASE = [V(0.285, 0.42, 0), V(0.1, 0.47, 0.015), V(-0.09, 0.45, 0.01), V(-0.265, 0.37, 0)];
  const LEN = [[0.37, 0.25, 0.19], [0.41, 0.28, 0.2], [0.38, 0.26, 0.19], [0.29, 0.2, 0.16]];
  const FAN = [0.13, 0.03, -0.09, -0.24];
  const THUMB = V(0.27, -0.2, 0.07), TLEN = [0.34, 0.29, 0.22];

  function chain(base, lens, dirs) {
    const out = [base];
    dirs.forEach((d, i) => { const p = out[i], l = len(d); out.push([p[0] + (d[0] / l) * lens[i], p[1] + (d[1] / l) * lens[i], p[2] + (d[2] / l) * lens[i]]); });
    return out;
  }
  function reach(pts, lens, target, n) {
    const root = pts[0].slice();
    for (let it = 0; it < n; it++) {
      pts[3] = target.slice();
      for (let i = 2; i >= 0; i--) { const d = sub(pts[i], pts[i + 1]), k = lens[i] / len(d); pts[i] = [pts[i + 1][0] + d[0] * k, pts[i + 1][1] + d[1] * k, pts[i + 1][2] + d[2] * k]; }
      pts[0] = root.slice();
      for (let i = 0; i < 3; i++) { const d = sub(pts[i + 1], pts[i]), k = lens[i] / len(d); pts[i + 1] = [pts[i][0] + d[0] * k, pts[i][1] + d[1] * k, pts[i][2] + d[2] * k]; }
    }
    return pts;
  }
  function joints(pose) {
    const curl = pose.curl || [0, 0, 0, 0], spread = pose.spread == null ? 1 : pose.spread, fist = pose.fist || 0;
    const tch = pose.touch, tk = tch ? tch.k : 0;
    const J = [];
    for (let f = 0; f < 4; f++) {
      const c = lerp(0.07 + curl[f] * 0.5, 1, fist);
      const a1 = c * 1.52, a2 = a1 + 0.05 + c * 1.72, a3 = a2 + 0.04 + c * 1.05;
      const s = FAN[f] * spread * (1 - fist);
      const dir = (a) => V(Math.sin(s) * Math.cos(a), Math.cos(s) * Math.cos(a), Math.sin(a));
      J.push(chain(BASE[f], LEN[f], [dir(a1), dir(a2), dir(a3)]));
    }
    let thumb = chain(THUMB, TLEN, [V(0.72, 0.62, 0.25), V(0.52, 0.82, 0.18), V(0.4, 0.9, 0.12)]);
    if (fist > 0) {
      const ft = chain(THUMB, TLEN, [V(0.35, 0.62, 0.75), V(-0.62, 0.35, 0.5), V(-0.98, 0.02, 0.05)]);
      thumb = reach(thumb.map((p, i) => mix3(p, ft[i], fist)), TLEN, mix3(thumb[3], ft[3], fist), 3);
    }
    if (tch && tk > 0) {
      const f = tch.finger;
      const a1 = 0.92 + f * 0.05, dirT = (a) => V((THUMB[0] - BASE[f][0]) * 0.5, Math.cos(a), Math.sin(a));
      const bent = chain(BASE[f], LEN[f], [dirT(a1), dirT(a1 + 0.72), dirT(a1 + 1.05)]);
      // where the two pads meet: between the bent fingertip and the thumb, within reach of both
      const meet = mix3(bent[3], V(0.2 - f * 0.05, 0.16, 0.52), 0.55);
      const fin = reach(bent, LEN[f], meet, 5);
      const th = reach(chain(THUMB, TLEN, [V(0.45, 0.5, 0.7), V(0.0, 0.6, 0.8), V(-0.25, 0.65, 0.65)]), TLEN, V(meet[0] + 0.05, meet[1] - 0.13, meet[2] + 0.05), 6);
      J[f] = reach(J[f].map((p, i) => mix3(p, fin[i], tk)), LEN[f], mix3(J[f][3], fin[3], tk), 2);
      thumb = reach(thumb.map((p, i) => mix3(p, th[i], tk)), TLEN, mix3(thumb[3], th[3], tk), 2);
    }
    J.push(thumb);
    return J;
  }

  function create(canvas) {
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn("waterhand", gl.getProgramInfoLog(pr)); return null; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const U = {};
    ["uJ", "uView", "uRot", "uSky", "uSea", "uSun", "uK"].forEach((n) => { U[n] = gl.getUniformLocation(pr, n); });
    const buf = new Float32Array(60);
    gl.enable(gl.SCISSOR_TEST);
    return {
      joints,
      // the pixels are few on purpose: water is soft, and the lake underneath needs the GPU more
      resize(w, h) {
        const k = Math.min(1.6, window.devicePixelRatio || 1, 620 / Math.max(w, h));
        const W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k));
        if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      },
      draw(hands, o) {
        if (gl.isContextLost()) return;
        const W = canvas.width, H = canvas.height;
        gl.scissor(0, 0, W, H);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        const list = [hands.left && [hands.left, true], hands.right && [hands.right, false]].filter(Boolean);
        const day = o.day == null ? 1 : o.day;
        gl.uniform3f(U.uSky, lerp(0.5, 0.95, day), lerp(0.6, 0.97, day), lerp(0.8, 1.0, day));
        gl.uniform3f(U.uSea, lerp(0.11, 0.25, day), lerp(0.19, 0.44, day), lerp(0.31, 0.52, day));
        list.forEach(([pose, mirror], i) => {
          const w = Math.min(W / list.length, H * 0.95), x0 = Math.round(W / 2 + (i - list.length / 2) * w);
          gl.viewport(x0, 0, Math.ceil(w), H);
          gl.scissor(x0, 0, Math.ceil(w), H);
          let k = 0;
          joints(pose).forEach((c) => c.forEach((p) => { buf[k++] = p[0]; buf[k++] = p[1]; buf[k++] = p[2]; }));
          gl.uniform3fv(U.uJ, buf);
          // mirrored aspect = the other hand
          gl.uniform4f(U.uView, 1.5, (w / H) * (mirror ? -1 : 1), -0.0, o.time || 0);
          gl.uniform2f(U.uRot, (pose.yaw || 0) + 0.3, pose.pitch == null ? 0.12 : pose.pitch);
          const sx = (o.sun || 1) * (mirror ? -1 : 1);
          gl.uniform3f(U.uSun, sx * 0.5, 0.74, 0.45);
          gl.uniform1f(U.uK, (o.alpha == null ? 1 : o.alpha) * (pose.k == null ? 1 : pose.k));
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        });
      },
      destroy() { const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); },
    };
  }
  window.DSMWaterHand = { create, joints };
})();
