/* DSM · Living World renderer (pure WebGL1, no deps).
 * Two worlds share one canvas:
 *   - "globe": the Earth seen from space (NASA Blue Marble texture), real sun direction,
 *              city lights on the night side, approach to the user's geo point and a flight through clouds;
 *   - "world": the calm place — sky with the real local sun elevation, still water with interactive ripples,
 *              and practice elements (breath light, firefly, flame, scan band, tint).
 */
(function () {
  "use strict";

  const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos*0.5+0.5; gl_Position = vec4(aPos,0.0,1.0); }`;

  const COMMON = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float hash13(vec3 p3){ p3 = fract(p3*0.1031); p3 += dot(p3, p3.zyx+31.32); return fract((p3.x+p3.y)*p3.z); }
float vnoise(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(hash12(i),hash12(i+vec2(1.0,0.0)),u.x), mix(hash12(i+vec2(0.0,1.0)),hash12(i+vec2(1.0,1.0)),u.x), u.y); }
float fbm(vec2 p){ float a=0.5; float s=0.0; for(int i=0;i<5;i++){ s+=a*vnoise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=0.5; } return s; }
float fbm3(vec2 p){ float a=0.5; float s=0.0; for(int i=0;i<3;i++){ s+=a*vnoise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=0.5; } return s; }
float starField(vec3 rd, float dens, float thr){
  vec3 q = rd*dens; vec3 g = floor(q); vec3 fq = fract(q)-0.5;
  float h = hash13(g);
  vec3 off = vec3(hash13(g+1.7),hash13(g+3.1),hash13(g+5.3))-0.5;
  float d = length(fq - off*0.6);
  return smoothstep(thr,1.0,h) * smoothstep(0.16, 0.0, d);
}

// Falling snow, seen through a lens. Eight depth layers: far flakes are sub-pixel specks,
// mid flakes are small lumpy crystals that tumble and drift, the nearest are out of focus
// (large, faint, soft) like snow passing right in front of the camera. Shapes are measured in
// real screen pixels; a short motion streak follows each flake's velocity. Returns coverage 0..1.
float snowFall(vec2 uv, float snow, float wind, float tm, float resY){
  float pxu = 1.0/resY;                    // one pixel in uv
  float keep = 1.0;
  for(int k=0;k<8;k++){
    float fk = float(k);
    float z = 0.45*pow(1.42, fk);          // depth (near 0.45 … far 5.4)
    float scl = 5.5*z;                      // cells per screen height
    float fall = 0.50/z;                    // screen heights per second
    float drift = (0.06 + wind*0.55)/z;
    vec2 q = uv*scl + vec2(-tm*drift*scl, tm*fall*scl);
    vec2 cell = floor(q);
    float h = hash12(cell + fk*37.1);
    float dens = snow*mix(0.10, 0.85, smoothstep(0.0, 5.0, fk));
    if(h > dens) continue;
    float h2 = hash12(cell + 11.7 + fk);
    float h3 = hash12(cell + 23.3 + fk);
    vec2 f = fract(q) - 0.5;
    vec2 o = (vec2(h2, h3) - 0.5)*0.5;
    // flutter: every flake its own slow swing and spin
    o.x += sin(tm*(0.6 + h2*0.9) + h*40.0)*0.14;
    o.y += sin(tm*(0.9 + h3*0.7) + h*17.0)*0.05;
    vec2 d = (f - o)/scl;                   // uv offset from the flake centre
    vec2 dp = d/pxu;                        // ... in pixels
    float rpx = (0.7 + 1.9*h2*h2) * (2.2/z) * resY/844.0;   // physical size
    float focus = 1.9;                      // depth that is in focus
    float blur = abs(1.0/z - 1.0/focus) * 5.5 * resY/844.0;   // circle of confusion, px
    // motion streak along velocity (short shutter)
    vec2 vel = vec2(drift + cos(tm*(0.6+h2*0.9)+h*40.0)*0.16*(0.6+h2*0.9)/scl, -fall);
    vec2 vpx = vel*resY/60.0*0.45;
    float vl = length(vpx);
    vec2 vd = vl > 0.01 ? vpx/vl : vec2(0.0,1.0);
    float along = clamp(dot(dp, vd), -vl*0.5, vl*0.5);
    vec2 cp = dp - vd*along;
    // lumpy, tumbling silhouette (only visible on the larger flakes)
    float ang = atan(cp.y, cp.x) + tm*(h3-0.5)*2.0;
    float lump = 1.0 + 0.10*sin(ang*3.0 + h*31.0) + 0.06*sin(ang*5.0 + h2*17.0);
    float r = max(rpx*lump, 0.6);
    float dist = length(cp);
    float edge = max(blur, 0.75);
    float a = smoothstep(r + edge, r - edge*0.6, dist);
    // energy is conserved: a defocused flake spreads the same light over a larger disc
    a *= min(1.0, (rpx*rpx + 0.4)/((rpx + blur)*(rpx + blur) + 0.4)) * mix(0.55, 1.0, h3);
    keep *= 1.0 - clamp(a, 0.0, 1.0);
  }
  return 1.0 - keep;
}
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }
`;

  // ---------------------------------------------------------------- GLOBE
  const GLOBE_FRAG = COMMON + `
uniform sampler2D uDay;
uniform sampler2D uAux;
uniform float uTexReady;
uniform vec3 uCamPos;
uniform vec3 uCamF;
uniform vec3 uCamR;
uniform vec3 uCamU;
uniform vec3 uSun;
uniform float uCloudMix;
uniform float uFade;
uniform float uNight;
uniform vec3 uMark;
uniform float uMarkK;
// sharp imagery around the person's place (NASA GIBS tiles, Web-Mercator mosaic)
uniform sampler2D uDet;      // Blue Marble NG, ~600 m per pixel
uniform sampler2D uDetN;     // Black Marble, night lights
uniform vec4 uDetBox;        // lon0, lon1 (rad), mercator y top, bottom
uniform float uDetK;
const float PI = 3.14159265;

vec2 sphUv(vec3 p){
  float lat = asin(clamp(p.y,-1.0,1.0));
  float lon = atan(-p.z, p.x);
  return vec2(lon/(2.0*PI)+0.5, 0.5 - lat/PI);
}
bool hitSphere(vec3 ro, vec3 rd, float r, out float t0, out float t1){
  float b = dot(ro,rd); float c = dot(ro,ro)-r*r; float h = b*b-c;
  if(h<0.0) return false; h = sqrt(h); t0 = -b-h; t1 = -b+h; return true;
}
vec3 stars(vec3 rd){
  float s = starField(rd, 140.0, 0.86) + 0.55*starField(rd, 320.0, 0.8);
  float tw = 0.75+0.25*sin(uTime*2.0+rd.x*400.0);
  float band = exp(-pow(rd.y*2.6+rd.x*0.6,2.0))*0.06;
  return vec3(0.85,0.9,1.0)*s*tw*1.2 + vec3(0.25,0.28,0.4)*band*fbm3(rd.xz*6.0+rd.y*3.0);
}
vec3 cloudTunnel(vec2 uv, float k){
  vec3 acc = vec3(0.0); float a = 0.0;
  for(int i=0;i<6;i++){
    float fi = float(i);
    float z = fract(uTime*0.42 + fi/6.0);
    float sc = mix(3.5, 0.25, z);
    float d = fbm(uv*sc + vec2(fi*7.3, fi*3.1) + uTime*0.03);
    float dens = smoothstep(0.42, 0.85, d) * sin(z*PI);
    vec3 c = mix(vec3(0.70,0.76,0.86), vec3(1.0,0.99,0.97), d);
    acc += c*dens*(1.0-a); a += dens*(1.0-a)*0.9;
  }
  vec3 r = mix(vec3(0.86,0.90,0.96), acc/(a+0.001), clamp(a*1.3,0.0,1.0));
  return mix(r, r*vec3(0.30,0.36,0.52), uNight);
}
void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes)/uRes.y;
  vec3 rd = normalize(uCamF*1.9 + uCamR*uv.x + uCamU*uv.y);
  vec3 ro = uCamPos;
  vec3 col = stars(rd);
  float t0,t1;
  // atmosphere shell
  float atmR = 1.06;
  if(hitSphere(ro,rd,atmR,t0,t1)){
    float te0, te1;
    bool hitE = hitSphere(ro,rd,1.0,te0,te1) && te0>0.0;
    float tEnd = hitE ? te0 : t1;
    float tStart = max(t0,0.0);
    float len = max(tEnd - tStart, 0.0);
    vec3 mid = ro + rd*(tStart+len*0.5);
    float sunK = dot(normalize(mid), uSun);
    float lit = 0.12 + 0.88*smoothstep(-0.25, 0.35, sunK);
    float glowK = 1.0 - exp(-len*6.5);
    vec3 atm = mix(vec3(0.28,0.55,1.0), vec3(1.0,0.55,0.3), smoothstep(0.25,-0.05,sunK)*smoothstep(-0.3,0.0,sunK));
    if(hitE){
      vec3 p = ro + rd*te0;
      vec3 n = normalize(p);
      vec2 tuv = sphUv(n);
      vec3 day = texture2D(uDay, tuv).rgb;
      vec4 aux = texture2D(uAux, tuv);
      // procedural fallback while texture streams
      float lf = smoothstep(0.52,0.56,fbm(tuv*vec2(14.0,7.0)));
      vec3 proc = mix(vec3(0.03,0.12,0.28), vec3(0.18,0.32,0.14), lf);
      day = mix(proc, day, uTexReady);
      float ocean = mix(1.0-lf, aux.b, uTexReady);
      float ndl = dot(n, uSun);
      float dayK = smoothstep(-0.12, 0.18, ndl);
      // sharp patch around the place
      float detW = 0.0; vec3 detN = vec3(0.0);
      if(uDetK > 0.0){
        float lat = asin(clamp(n.y,-1.0,1.0));
        float lon = atan(-n.z, n.x);
        float my = log(tan(PI*0.25 + lat*0.5));
        vec2 duv = vec2((lon - uDetBox.x)/(uDetBox.y - uDetBox.x), (uDetBox.z - my)/(uDetBox.z - uDetBox.w));
        vec2 e = min(duv, 1.0 - duv);
        detW = smoothstep(0.0, 0.22, min(e.x, e.y))*uDetK;
        if(detW > 0.0){
          vec2 dt = clamp(duv, 0.0, 1.0);
          day = mix(day, texture2D(uDet, dt).rgb, detW);
          detN = texture2D(uDetN, dt).rgb;
        }
      }
      // clouds with slow drift + shadow (thinned over the sharp patch: the old cloud map is coarse)
      vec2 cuv = tuv + vec2(uTime*0.0016, 0.0);
      float cl = mix(smoothstep(0.5,0.8,fbm(tuv*vec2(18.0,9.0)+uTime*0.01)), texture2D(uAux, cuv).r, uTexReady)*(1.0 - 0.65*detW);
      float clSh = texture2D(uAux, cuv + uSun.xz*0.004).r*uTexReady;
      vec3 surf = day*(0.035 + 1.05*max(ndl,0.0)) + day*vec3(0.25,0.35,0.6)*0.05*(1.0-dayK) * (1.0 - clSh*0.35*dayK);
      vec3 h = normalize(uSun - rd);
      float spec = pow(max(dot(n,h),0.0), 60.0)*ocean*0.9*dayK;
      surf += vec3(1.0,0.92,0.8)*spec;
      // night lights
      float lights = mix(smoothstep(0.07, 0.8, aux.g)*uTexReady, smoothstep(0.12, 0.9, max(detN.r, max(detN.g, detN.b))), detW);
      surf += vec3(1.0,0.72,0.38)*pow(lights,1.6)*1.4*(1.0-dayK)*(1.0-cl*0.8);
      vec3 cloudCol = vec3(1.0)*(0.06 + 1.1*max(ndl+0.05,0.0));
      surf = mix(surf, cloudCol, cl*0.92);
      // fresnel limb
      float fr = pow(1.0 - max(dot(n,-rd),0.0), 3.0);
      surf += atm*fr*0.55*lit;
      // marker of the user's place
      float md = distance(n, uMark);
      // not a pin: a small warm glow, as if someone left a light on
      surf += vec3(1.0,0.86,0.62)*(exp(-md*md*120000.0)*0.9 + exp(-md*md*9000.0)*0.12)*uMarkK;
      col = surf;
      col += atm*glowK*0.18*lit;
    } else {
      col += atm * glowK * 1.4 * lit;
    }
  }
  col = aces(col*1.15);
  col = pow(col, vec3(0.92));
  if(uCloudMix>0.0){
    vec3 cl = cloudTunnel(uv, uCloudMix);
    col = mix(col, cl, uCloudMix);
  }
  col = mix(col, mix(vec3(0.9,0.93,0.97), vec3(0.16,0.19,0.28), uNight), uFade);
  float vig = 1.0 - 0.35*dot(uv,uv);
  gl_FragColor = vec4(col*mix(vig,1.0,uCloudMix), 1.0);
}`;

  // ---------------------------------------------------------------- COSMOS (before the globe)
  // An artistic metaphor, not a physics claim: a field of overlapping waves with no place and no time
  // (everything is possible, nothing is yet "somewhere"), the waves converge into one point — the
  // moment of observation — the point opens into light, and the light becomes the material universe
  // we fly through: dust, stars, a galaxy, the Sun, and ahead a small pale-blue dot.
  const COSMOS_FRAG = COMMON + `
uniform float uField;     // 0..1 presence of the field
uniform float uCollapse;  // 0..1 waves converge into a point
uniform float uBloom;     // 0..1 the point opens into light
uniform float uSpace;     // 0..1 the material universe unfolds from the point
uniform float uFlight;    // distance travelled
uniform vec4 uGal;        // galaxy: screen xy, size, visibility
uniform vec4 uSunG;       // sun glow: screen xy, size, visibility
uniform vec4 uDot;        // the Earth: screen xy, size, visibility
uniform vec4 uSelf;       // you, the observed quantum: screen xy, size, visibility
uniform float uAlpha;
const float PI = 3.14159265;

vec3 starCol(float h){
  return mix(mix(vec3(0.62,0.74,1.0), vec3(1.0,0.97,0.92), smoothstep(0.0,0.55,h)), vec3(1.0,0.78,0.55), smoothstep(0.75,1.0,h));
}
// a layer of stars in screen space (sizes in screen units, so they stay crisp at any resolution)
float starLayer(vec2 p, float scale, float density, float px, out vec3 tint){
  vec2 q = p*scale; vec2 g = floor(q); vec2 f = fract(q)-0.5;
  float h = hash12(g); float h2 = hash12(g+17.3);
  vec2 off = vec2(hash12(g+3.1), hash12(g+7.7))-0.5;
  float d = length(f - off*0.7)/scale;
  float on = step(1.0-density, h);
  float b = mix(0.25, 1.0, h2*h2);
  tint = starCol(fract(h*7.13));
  return on*b*exp(-d*d/(px*px));
}
// A wavefunction, not a picture of waves: ψ is a superposition of a few wave packets, each with its
// own momentum. Where they overlap, |ψ|² shows interference fringes. Light never draws |ψ|² as a smooth
// glow: it arrives as single detections, grain by grain, as in the double-slit experiment, so the
// fringes only show up as the density of the sparks. Observation (uCollapse) narrows ψ into one point.
vec2 psiAt(vec2 uv, float t, float c){
  vec2 psi = vec2(0.0);
  for(int i=0;i<4;i++){
    float fi = float(i);
    vec2 cen = vec2(cos(t*0.045*(1.0+fi*0.37)+fi*1.9), sin(t*0.038*(1.0+fi*0.29)+fi*2.6))*0.55*(1.0-c);
    float sig = mix(0.42, 0.035, c);
    float ang = fi*1.5708 + 0.4 + t*0.02;
    vec2 k = vec2(cos(ang), sin(ang))*mix(34.0, 0.0, c);
    vec2 d = uv - cen;
    float amp = exp(-dot(d,d)/(2.0*sig*sig));
    float ph = dot(k, uv) - t*(1.1+0.2*fi) + fi*2.3;
    psi += amp*vec2(cos(ph), sin(ph));
  }
  return psi;
}
vec3 field(vec2 uv, float t){
  float c = uCollapse;
  float r = length(uv);
  vec2 psi = psiAt(uv, t, c);
  float P = dot(psi, psi)*mix(0.32, 1.0, c*c);          // probability density
  float phase = atan(psi.y, psi.x);
  // detections: each tiny cell may light up for a moment, with a chance set by |ψ|²
  float cell = 2.6/uRes.y;
  vec2 q = uv/cell; vec2 g = floor(q);
  float h = hash12(g);
  float rate = 2.2;
  float slot = floor(t*rate + h*7.0);
  float life = fract(t*rate + h*7.0);
  float hit = step(hash13(vec3(g, slot)), P*0.42);
  vec2 off = vec2(hash13(vec3(g, slot+0.5)), hash13(vec3(g+1.3, slot)))-0.5;
  float dot1 = exp(-dot(fract(q)-0.5-off*0.5, fract(q)-0.5-off*0.5)*9.0);
  float spark = hit*dot1*pow(1.0-life, 2.0);
  // what the film keeps: the faint sum of all detections so far
  float film = P*0.11;
  // phase as a very quiet colour: the part of ψ that cannot be seen directly
  vec3 hue = 0.5 + 0.5*cos(phase + vec3(0.0, 2.1, 4.2));
  vec3 tint = mix(vec3(0.80,0.86,1.0), hue, 0.22);
  vec3 col = tint*(spark*0.75 + film);
  // the observed quantum: one point
  col += vec3(1.0,0.97,0.92)*(exp(-r*r*mix(400.0, 12000.0, c))*c*c*1.8 + exp(-r*28.0)*c*c*0.25);
  return col*uField;
}
vec3 galaxy(vec2 uv){
  vec2 q = (uv - uGal.xy)/uGal.z;
  float ca = cos(0.5), sa = sin(0.5);
  q = mat2(ca,-sa,sa,ca)*q; q.y /= 0.42;      // tilted disk
  float r = length(q); float a = atan(q.y,q.x);
  float arms = pow(0.5+0.5*cos(2.0*(a - log(r+0.02)*2.6) + uFlight*0.02), 2.5);
  float dust = fbm(q*7.0 + vec2(a*0.3, r));
  float disk = exp(-r*3.2);
  float core = exp(-r*r*55.0);
  vec3 c = vec3(0.55,0.66,1.0)*arms*disk*(0.4+0.8*dust) + vec3(1.0,0.85,0.62)*(core*1.5 + disk*0.18);
  c *= 1.0 - 0.6*smoothstep(0.55,0.8,dust)*arms*smoothstep(0.05,0.3,r);
  vec3 tint; float s = starLayer(q, 70.0, 0.3, 0.004, tint);
  c += tint*s*disk*arms*1.2;
  return c*uGal.w;
}
void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes)/uRes.y;
  float r = length(uv);
  vec3 col = vec3(0.004,0.005,0.010);
  float px = 1.15/uRes.y;
  if(uField > 0.001) col += field(uv, uTime);
  if(uSpace > 0.001){
    // light spreads out of the point: the universe exists only where it has already reached
    float reach = smoothstep(uSpace*2.2, uSpace*2.2 - 0.6, r);
    vec3 sp = vec3(0.0);
    // background: a faint band of the Milky Way
    vec2 bq = mat2(0.86,-0.5,0.5,0.86)*uv;
    float band = exp(-pow(bq.y*2.4,2.0));
    float bfb = fbm3(bq*3.0 + vec2(uFlight*0.004, 0.0));
    sp += mix(vec3(0.10,0.11,0.17), vec3(0.20,0.17,0.14), bfb)*band*bfb*0.55;
    sp *= 1.0 - 0.7*smoothstep(0.55,0.75,fbm3(bq*6.0+3.0))*band;
    vec3 tint; float s;
    s = starLayer(uv, 90.0, 0.35, px*1.0, tint); sp += tint*s*0.6*(0.8+0.2*sin(uTime*3.0+uv.x*300.0));
    // flying through depth: layers come towards us, grow brighter, pass
    for(int i=0;i<6;i++){
      float fi = float(i);
      float z = fract(fi/6.0 - uFlight*0.05);
      float scale = mix(1.2, 26.0, z);
      float fade = smoothstep(1.0, 0.75, z)*smoothstep(0.0, 0.12, z);
      vec2 p = uv + vec2(hash12(vec2(fi,1.0)), hash12(vec2(fi,2.0)))*9.0;
      s = starLayer(p, scale, 0.42, px*mix(2.4, 1.0, z), tint);
      sp += tint*s*fade*mix(1.6, 0.5, z);
      // dust clouds we drift through (every other layer: half the cost, same feel)
      if(mod(fi, 2.0) < 0.5 && fade > 0.02){
        float n = fbm3(p*scale*0.18 + fi*3.7);
        float neb = smoothstep(0.52, 0.85, n)*fade*0.14;
        sp += mix(vec3(0.20,0.32,0.52), vec3(0.55,0.30,0.38), hash12(vec2(fi,5.0)))*neb*(0.6+0.4*z);
      }
    }
    if(uGal.w > 0.001) sp += galaxy(uv);
    // the Sun passing by: warm, round, with a gentle halo
    if(uSunG.w > 0.001){
      float ds = length(uv - uSunG.xy);
      sp += vec3(1.0,0.93,0.82)*(exp(-pow(ds/uSunG.z, 2.0))*2.4 + exp(-ds/(uSunG.z*6.0))*0.35)*uSunG.w;
    }
    // the pale blue dot ahead
    if(uDot.w > 0.001){
      float dd = length(uv - uDot.xy);
      sp += vec3(0.55,0.75,1.0)*(exp(-pow(dd/uDot.z,2.0))*1.4 + exp(-dd/(uDot.z*4.0))*0.10)*uDot.w;
    }
    col += sp*reach*uSpace;
  }
  // the point's light opening
  if(uBloom > 0.001){
    float b = uBloom;
    col += vec3(1.0,0.96,0.9)*exp(-r*mix(40.0, 14.0, b))*sin(b*PI)*0.6;
    // the front of the first light, running outwards
    float front = uSpace*2.2;
    col += vec3(0.85,0.9,1.0)*exp(-pow((r-front)*9.0,2.0))*0.07*(1.0-uSpace);
  }
  // you: the quantum that was observed, travelling. Still a little uncertain: a few sparks around it.
  if(uSelf.w > 0.001){
    vec2 d = uv - uSelf.xy;
    float rr = length(d);
    float core = exp(-rr*rr/(uSelf.z*uSelf.z));
    float halo = exp(-rr/(uSelf.z*7.0))*0.22;
    vec2 q = d/(2.4/uRes.y); vec2 g = floor(q);
    float slot = floor(uTime*3.0 + hash12(g)*5.0);
    float cloud = exp(-rr*rr/(uSelf.z*uSelf.z*60.0));
    float sp2 = step(hash13(vec3(g, slot)), cloud*0.10)*exp(-dot(fract(q)-0.5,fract(q)-0.5)*9.0)*(1.0-fract(uTime*3.0+hash12(g)*5.0));
    col += (vec3(1.0,0.96,0.88)*(core*1.6 + halo) + vec3(0.85,0.9,1.0)*sp2*0.8)*uSelf.w;
  }
  col = aces(col*1.1);
  col = pow(col, vec3(0.94));
  col += (hash12(gl_FragCoord.xy + fract(uTime)*71.0) - 0.5)/255.0*1.5;
  gl_FragColor = vec4(col, uAlpha);
}`;

  // ------------------------------------------------- PLACE (what surrounds the water)
  const LAND = `
uniform float uPlace;     // 0 open shore, 1 forest lake, 2 quiet courtyard, 3 city rooftop
uniform float uFire;      // campfire beside you (forest), 0..1
uniform float uConifer;   // share of conifers in the forest (by latitude)
// The far side of the water: what surrounds the person's place of solitude. Everything is placed
// at a real distance and height in metres, so it sits at true scale, hazes with distance and
// mirrors in the water. az = bearing (rad), e = tangent of elevation (0 = the eye's horizon).
float placeEdge(){                 // metres from you to where the water ends
  if(uPlace < 0.5) return 1e5;
  if(uPlace < 1.5) return 175.0;   // forest lake: the far shore
  if(uPlace < 2.5) return 26.0;    // courtyard pond
  return 26.0;                     // rooftop pool, an infinity edge
}
float treeLayer(float az, float e, float n, float seed, float D, float hMin, float hVar, float con, float dens, float px, out float topK){
  float u = az*(n/6.2831853) + seed*0.37;
  float c = floor(u);
  float y = e*D + uCamH;           // metres above the water at that distance
  float pxm = px*D;
  float cov = 0.0; topK = 0.0;
  for(int k=-1;k<=1;k++){
    float ci = c + float(k);
    float h = hash12(vec2(ci, seed));
    float h2 = hash12(vec2(ci, seed+3.7));
    if(hash12(vec2(ci, seed+5.3)) > dens) continue;
    float x = (u - ci - 0.5 - (h2-0.5)*0.8)*(6.2831853/n)*D;   // metres from the trunk
    float Ht = hMin + hVar*h;
    float dy = Ht - y;
    if(dy < -pxm) continue;
    float hw0;
    if(hash12(vec2(ci, seed+9.1)) < con){
      // spruce: a narrow cone of drooping tiers
      float tier = fract(dy*0.85 + h*5.0);
      hw0 = max(dy, 0.0)*0.27*(0.70 + 0.30*tier) + 0.12;
    } else {
      // broadleaf: a lumpy round crown on a trunk
      float r = Ht*(0.36 + 0.12*h2);
      float cy = Ht - r;
      float dyc = y - cy;
      float wob = (fbm3(vec2(x*0.7, y*0.7) + ci*3.1) - 0.5)*r*0.6;
      hw0 = sqrt(max(r*r - dyc*dyc, 0.0)) + wob*step(-r, dyc);
      if(y < cy - r*0.5) hw0 = max(hw0, 0.22);
    }
    float a = smoothstep(hw0 + pxm, hw0 - pxm, abs(x));
    if(a > cov){ cov = a; topK = clamp(1.0 - dy/Ht, 0.0, 1.0); }
  }
  return cov;
}
vec4 placeLand(vec3 rd, float px, float dayK, vec3 haze, float mistK, out vec3 glow){
  glow = vec3(0.0);
  if(uPlace < 0.5) return vec4(0.0);
  float hz = max(length(rd.xz), 1e-4);
  float e = rd.y/hz;
  float az = atan(rd.x, rd.z);
  vec2 d2 = rd.xz/hz;
  float nightK = 1.0 - dayK;
  float fogk = 0.0005 + 0.007*mistK;
  vec4 outc = vec4(0.0);
  if(uPlace < 1.5){
    // ---------------- FOREST LAKE: a wall of trees on the far shore, a hill line behind
    if(e > 0.16) return vec4(0.0);
    float ridge = (35.0 + 85.0*fbm3(d2*3.0 + 4.0))/1400.0;
    vec3 amb = mix(vec3(0.010,0.013,0.018), vec3(0.17,0.23,0.20), dayK);
    if(e < ridge){
      outc = vec4(mix(amb*0.8, haze, 0.78), smoothstep(ridge + px, ridge - px, e));
    }
    float tk1, tk2;
    float back = treeLayer(az, e, 230.0, 7.0, 215.0, 15.0, 13.0, uConifer, 1.0, px, tk2);
    float front = treeLayer(az, e, 190.0, 3.0, 178.0, 12.0, 12.0, uConifer, 1.0, px, tk1);
    // the forest floor is a continuous mass under the crowns
    float y1 = e*178.0 + uCamH;
    float mass = smoothstep(px*178.0, -px*178.0, y1 - (7.5 + 3.0*fbm3(d2*40.0)));
    front = max(front, mass);
    vec3 green = mix(vec3(0.006,0.009,0.010), mix(vec3(0.030,0.055,0.038), vec3(0.05,0.07,0.04), 1.0-uConifer), dayK);
    vec3 cb = mix(green*1.15 + amb*0.15, haze, 1.0 - exp(-215.0*fogk) + 0.12);
    outc.rgb = mix(outc.rgb, cb, back); outc.a = max(outc.a, back);
    vec3 cf = green*(0.75 + 0.6*tk1*(0.4 + 0.6*dayK))*(0.75 + 0.5*fbm3(vec2(az, e)*320.0)) + amb*0.08*tk1;
    cf = mix(cf, haze, 1.0 - exp(-178.0*fogk));
    // snow settles on the branches
    cf = mix(cf, mix(vec3(0.05,0.06,0.08), vec3(0.62,0.66,0.70), dayK), uSnow*0.35*tk1);
    outc.rgb = mix(outc.rgb, cf, front); outc.a = max(outc.a, front);
    // the strip of shore under the trees
    float shore = smoothstep(-1.5/175.0 - px, -1.5/175.0 + px, e)*step(e, 0.0);
    outc.rgb = mix(outc.rgb, mix(green*0.7, haze, 0.25), shore*(1.0-front));
    outc.a = max(outc.a, shore);
    return outc;
  }
  if(uPlace < 2.5){
    // ---------------- QUIET COURTYARD: low houses around, trees, a lamp, warm windows
    if(e > 0.24) return vec4(0.0);
    float yardD = 125.0;
    float n = 28.0;
    float u = az*(n/6.2831853) + 0.31;
    float c = floor(u);
    float h = hash12(vec2(c, 51.0)), h2 = hash12(vec2(c, 52.0)), h3 = hash12(vec2(c, 53.0));
    float D = yardD + (h - 0.5)*50.0;
    float xn = (fract(u) - 0.5)*2.0;                    // -1..1 across the building
    float xm = (fract(u) - 0.5)*(6.2831853/n)*D;         // metres across
    float y = e*D + uCamH;
    float floors = 2.0 + floor(h2*5.0);
    float H = floors*3.1 + 0.5;
    // low houses have pitched roofs; blocks have flat roofs with a stair hut here and there
    float roof = H + step(floors, 3.5)*step(0.4, h3)*3.4*(1.0 - abs(xn))
               + step(3.5, floors)*step(0.6, h3)*3.0*step(abs(xn - (h3 - 0.8)*2.0), 0.16);
    float pxm = px*D;
    float gap = smoothstep(0.955, 0.935, abs(xn));     // narrow passages between houses
    float wall = smoothstep(roof + pxm, roof - pxm, y)*gap;
    vec3 plaster = mix(vec3(0.46,0.40,0.33), vec3(0.42,0.43,0.45), h3);
    vec3 wc = plaster*mix(0.020, 0.62, dayK);
    // windows: a grid of panes on every floor
    float fl = floor(y/3.1);
    float fy = y - fl*3.1;
    float ci = floor((xm + 200.0)/3.3);
    float fx = (xm + 200.0) - ci*3.3;
    float win = smoothstep(0.9 - pxm, 0.9 + pxm, fy)*smoothstep(2.35 + pxm, 2.35 - pxm, fy)
              * smoothstep(1.0 - pxm, 1.0 + pxm, fx)*smoothstep(2.35 + pxm, 2.35 - pxm, fx)
              * step(y, H - 0.6) * step(abs(xm), (6.2831853/n)*D*0.5 - 2.2);
    float hw = hash12(vec2(ci*7.0 + c*131.0, fl));
    float slowT = floor(uTime/90.0 + hw*13.0);
    float lit = step(hash12(vec2(hw*91.0, slowT)), 0.38*nightK);
    vec3 warm = mix(vec3(1.0,0.66,0.34), vec3(0.70,0.78,1.0)*0.75, step(0.86, hw));
    vec3 glass = mix(vec3(0.004,0.005,0.008), haze*0.45, dayK);
    vec3 pane = mix(glass, warm*(0.55 + 0.45*hw), lit);
    wc = mix(wc, pane, win);
    // where the roof meets the sky
    wc = mix(wc, haze, 1.0 - exp(-D*fogk));
    outc = vec4(wc, wall);
    // trees in the yard, in front of the houses
    float tk;
    float tr = treeLayer(az, e, 80.0, 21.0, 78.0, 6.5, 5.0, 0.06, 0.5, px, tk);
    vec3 leaf = mix(vec3(0.016,0.020,0.020), vec3(0.06,0.09,0.05), dayK);
    leaf *= 0.8 + 0.4*tk;
    // the lamp lights the crowns from below
    leaf *= 0.7 + 0.6*fbm3(vec2(az, e)*160.0);      // clumps of leaves in light and shade
    outc.rgb = mix(outc.rgb, mix(leaf, haze, 1.0 - exp(-78.0*fogk)), tr);
    outc.a = max(outc.a, tr);
    // ground between the pond and the houses: grass and paving in the dark
    float g0 = -uCamH/26.0;
    float gD = uCamH/max(-e, 1e-4);
    float ground = step(g0, e)*step(e, 0.0)*(1.0 - outc.a);
    vec3 gc = mix(vec3(0.008,0.010,0.010), vec3(0.10,0.13,0.08), dayK);
    outc.rgb = mix(outc.rgb, gc, ground); outc.a = max(outc.a, ground);
    // one street lamp across the yard
    float la = 0.05, lD = 48.0, lH = 4.5;
    vec2 lp = vec2((az - la)*lD, e*lD + uCamH - lH);
    float lr = length(lp);
    float post = smoothstep(0.09 + px*lD, 0.09 - px*lD, abs(lp.x))*step(lp.y, 0.0)*step(-lH, lp.y);
    outc.rgb = mix(outc.rgb, vec3(0.01), post*0.9); outc.a = max(outc.a, post);
    float bulb = nightK*(exp(-lr*lr*40.0)*2.4 + 0.10/(1.0 + lr*lr*0.9));
    glow += vec3(1.0,0.72,0.40)*bulb;
    // the town's glow on low clouds
    glow += vec3(0.30,0.20,0.12)*0.05*exp(-max(e, 0.0)*10.0)*nightK*step(0.0, e);
    return outc;
  }
  // ---------------- CITY ROOFTOP: the city below, towers around, a pool at your feet
  float edgeE = -uCamH/26.0;
  if(e > 0.20 || e < edgeE - px) return vec4(0.0);
  float yG = 92.0;                                     // the roof is this high above the streets
  vec3 sodium = vec3(1.0,0.58,0.24), led = vec3(0.85,0.90,1.0);
  // towers
  float n = 150.0;
  float u = az*(n/6.2831853) + 0.13;
  float c = floor(u);
  float bestD = 1e5; float tA = 0.0; vec3 tC = vec3(0.0);
  for(int k=-1;k<=1;k++){
    float ci = c + float(k);
    float h = hash12(vec2(ci, 71.0));
    if(h > 0.36) continue;
    float h2 = hash12(vec2(ci, 72.0)), h3 = hash12(vec2(ci, 73.0));
    float D = 380.0 + 1300.0*h2;
    if(D > bestD) continue;
    float Ht = 18.0 + 210.0*h3*h3;                     // above your eye
    float wm = 16.0 + 30.0*hash12(vec2(ci, 74.0));
    float xm = (u - ci - 0.5 - (h - 0.18)*1.6)*(6.2831853/n)*D;
    float yE = e*D;
    float pxm = px*D;
    float a = smoothstep(wm*0.5 + pxm, wm*0.5 - pxm, abs(xm))*smoothstep(Ht + pxm, Ht - pxm, yE);
    if(a < 0.01) continue;
    bestD = D; tA = a;
    // windows: floors of 3.6 m, bays of 3 m; far away they melt into an even glow
    float fl = floor((yE + yG)/3.6);
    float bay = floor((xm + 100.0)/3.0);
    float hw = hash12(vec2(bay + ci*17.0, fl));
    float litF = 0.30*nightK;
    float lit = step(hash12(vec2(hw*53.0, floor(uTime/120.0 + hw*9.0))), litF*1.4);
    float fy = fract((yE + yG)/3.6), fx = fract((xm + 100.0)/3.0);
    float pane = step(0.25, fy)*step(fy, 0.85)*step(0.12, fx)*step(fx, 0.88);
    float far = smoothstep(0.7, 1.8, pxm);
    float lum = mix(pane*lit, 0.42*litF, far);
    float side = 0.75 + 0.5*step(0.0, xm)*step(0.0, uSun.x*rd.z - uSun.z*rd.x);   // the face turned to the sun
    vec3 skin = mix(vec3(0.008,0.009,0.013), vec3(0.045,0.060,0.080)*(0.75 + 0.5*h2)*side*mix(1.0, 1.5, pane), dayK);
    vec3 wc = mix(skin, mix(vec3(1.0,0.74,0.46), vec3(0.82,0.9,1.0), step(0.7, hw)), clamp(lum, 0.0, 1.0)*0.85);
    // the aircraft warning light on tall towers
    if(Ht > 120.0){
      float bl = length(vec2(xm, yE - Ht - 0.8))/max(pxm*1.4, 0.8);
      glow += vec3(1.0,0.12,0.06)*exp(-bl*bl)*(0.5 + 0.5*step(0.5, fract(uTime*0.55 + h*3.0)))*1.4;
    }
    tC = mix(wc, haze, (1.0 - exp(-D*fogk*0.4))*mix(0.35, 0.7, dayK));
  }
  // the city spread out below the horizon
  vec3 city = vec3(0.0); float ca = 0.0;
  if(e < 0.0){
    float dist = (yG + uCamH)/(-e);
    float hzK = 1.0 - exp(-dist*(0.00012 + 0.0015*mistK));
    // a myriad of points; the farther, the denser and fainter
    vec2 q = vec2(az, e)/(px*2.4);
    vec2 cl = floor(q); vec2 f = fract(q) - 0.5;
    float hp = hash12(cl);
    vec2 o = vec2(hash12(cl + 1.3), hash12(cl + 2.9)) - 0.5;
    float pt = smoothstep(0.45, 0.0, length(f - o*0.6))*step(hp, mix(0.35, 0.8, hzK));
    vec3 pc = mix(sodium, led, step(0.62, hash12(cl + 5.1)))*(0.35 + 1.4*pow(hash12(cl + 7.7), 3.0));
    // avenues: straight rows of lamps running away from you, and cross streets
    float av = 0.0;
    float ua = az*(26.0/6.2831853);
    float ai = floor(ua);
    float aoff = (hash12(vec2(ai, 3.0)) - 0.5)*0.5;
    float da = abs(fract(ua) - 0.5 - aoff)*(6.2831853/26.0);
    av += smoothstep(px*1.2 + 9.0/dist, 0.0, da)*step(0.35, hash12(vec2(ai, 4.0)));
    // cross streets every ~180 m, drawn only while they are more than a few pixels apart
    float kS = floor(dist/180.0 + 0.5);
    float eS = -(yG + uCamH)/max(kS*180.0, 1.0);
    float sep = (yG + uCamH)*180.0/(dist*dist);
    float lampRow = 0.5 + 0.5*step(0.5, fract(az*dist/28.0));
    av += smoothstep(px*1.1, 0.0, abs(e - eS))*smoothstep(px*3.0, px*8.0, sep)*step(0.45, hash12(vec2(kS, 9.0)))*0.7*lampRow;
    float gl = (0.05 + 0.10*hzK)*nightK;
    city = vec3(0.30,0.16,0.07)*gl + (pc*pt*0.55 + sodium*av*0.65)*nightK*(1.0 - hzK*0.65);
    // by day: roofs and streets in the haze
    vec2 gp = d2*dist;
    vec3 dayC = mix(vec3(0.36,0.35,0.33), vec3(0.26,0.30,0.27), fbm3(gp*0.004))*(0.75 + 0.35*vnoise(gp*0.03));
    city = mix(city, dayC*0.5, dayK);
    city = mix(city, haze, hzK*mix(0.55, 0.75, dayK));
    ca = smoothstep(edgeE - px, edgeE + px, e);
    // the stone edge of the pool, catching the light
    float lip = exp(-pow((e - edgeE)/(px*1.2), 2.0));
    city = mix(city, mix(vec3(0.05,0.05,0.06), vec3(0.62,0.60,0.56), dayK), lip*0.7);
  }
  outc = vec4(mix(city, tC, tA), max(ca, tA));
  // the city's light on the underside of the air
  glow += vec3(0.55,0.32,0.16)*0.075*exp(-max(e, 0.0)*7.0)*nightK*step(0.0, e)*(1.0 - tA);
  return outc;
}
`;

  // ---------------------------------------------------------------- WORLD (sky + water)
  const WORLD_FRAG = COMMON + `
uniform vec3 uSun;          // sun direction (y = elevation)
uniform vec3 uMoon;
uniform vec2 uMoonPhase;   // illuminated fraction, waxing (+1/-1)
uniform float uYaw;
uniform float uChop;        // 0 = mirror, 1 = calm breeze, 2+ = restless
uniform float uCloudCover;
uniform vec4 uRip[8];       // x, z, t0, amp
uniform vec4 uOrb;          // pos.xyz, radius
uniform vec4 uOrbCol;       // rgb, intensity
uniform float uOrbGlint;    // the orb's own glitter path on the water (0 = none)
uniform vec4 uFly;          // pos.xyz, intensity
uniform vec3 uFlyCol;
uniform vec4 uFlame;        // pos.xyz, intensity
uniform vec4 uBand;         // z position, width, intensity, unused
uniform vec4 uBandX;        // lateral centre, lateral half-width (0 = across the whole lake), warmth 0..1, unused
uniform vec4 uHum;          // a voice on the water: x, z, amplitude, wavenumber (low tone = long waves)
uniform vec4 uTint;         // rgb, amount
uniform float uDim;
uniform float uTilt;
uniform float uCamH;
uniform float uPitch;
uniform float uFocal;      // focal length of the eye (1.45 normal; smaller = wider view)
uniform float uReveal;      // 0 = white mist, 1 = clear
uniform float uStarK;
uniform float uRain;
uniform float uSnow;
uniform float uMist;
uniform float uWind;
uniform float uSplit;       // 1 = sharp elements are drawn by the native-resolution pass
uniform vec3 uFlash;        // lightning: intensity, screen-x of the bolt's cloud, unused
uniform vec3 uWords[3];     // words lying on the moon's path (js/laptop.js): from, to (0 = bottom of the screen), amount
uniform vec2 uShower;       // a rite's own rain: how dense the drops are 0..1, how far the sky is overcast 0..1
uniform vec4 uShowEye;      // where it falls: centre on the screen (x, y in heights, y up), radius, soft edge
uniform vec4 uShowGap;      // where it pauses: direction from the centre (x, y), where the edge lies, how much 0..1
vec2 gUv = vec2(0.0);       // this pixel on the screen
float gSplash = 0.0;        // light on the drops that are just landing
vec2 gRing = vec2(0.0);     // slopes of their rings: one side of a ring takes the light of the sky, the other the dark of the water
` + LAND + `

const float PI = 3.14159265;

vec3 skyCol(vec3 rd, bool withClouds, float direct){
  float sk = 1.0 - uSplit*direct;
  float s = uSun.y;
  float over = max(max(uRain, uSnow*0.85), uShower.y);
  float dayK = smoothstep(-0.12, 0.22, s);
  float duskK = smoothstep(-0.22, -0.02, s)*(1.0 - smoothstep(0.04, 0.32, s));
  float y = max(rd.y, 0.0);
  vec3 zen = mix(vec3(0.014,0.025,0.07), vec3(0.20,0.42,0.74), dayK);
  vec3 hor = mix(vec3(0.07,0.10,0.19), vec3(0.74,0.84,0.93), dayK);
  zen = mix(zen, vec3(0.20,0.24,0.42), duskK*0.6);
  float sunAz = max(dot(normalize(rd.xz+1e-4), normalize(uSun.xz+1e-4)),0.0);
  hor = mix(hor, mix(vec3(0.95,0.62,0.44), vec3(1.0,0.76,0.55), sunAz), duskK*(0.45+0.55*sunAz));
  vec3 col = mix(hor, zen, pow(y, 0.55));
  // sun
  float sd = max(dot(rd, uSun), 0.0);
  vec3 sunC = mix(vec3(1.0,0.55,0.3), vec3(1.0,0.95,0.86), smoothstep(0.0,0.35,s));
  col += (1.0-over*0.85)*(1.0-uShower.y)*sunC*(pow(sd, 1600.0)*18.0*sk + pow(sd, 90.0)*0.45 + pow(sd, 8.0)*0.16) * smoothstep(-0.06, 0.02, s);
  // night: stars + moon
  float nightK = (1.0 - dayK);
  if(nightK > 0.01){
    float st = starField(rd, 170.0, 0.93)*(0.65+0.35*sin(uTime*1.7+rd.x*517.0))*smoothstep(0.0,0.25,rd.y);
    float starK = smoothstep(-0.04, -0.2, s);
    col += vec3(0.9,0.93,1.0)*st*starK*1.6*uStarK*sk;
    col += vec3(0.10,0.12,0.22)*fbm3(rd.xy*5.0+2.0)*starK*exp(-pow(rd.x*1.4-rd.y+0.3,2.0)*3.0)*0.5;
    float md = max(dot(rd, uMoon), 0.0);
    vec3 mr = normalize(cross(vec3(0.0,1.0,0.0), uMoon));
    vec3 mu = cross(uMoon, mr);
    vec2 mp = vec2(dot(rd, mr), dot(rd, mu)) / 0.019;
    float r2m = dot(mp, mp);
    float moonVis = smoothstep(-0.02,-0.15,s) * step(0.0, md);
    if(r2m < 1.0 && sk > 0.5){
      vec3 N = vec3(mp, sqrt(1.0 - r2m));
      float ci = clamp(2.0*uMoonPhase.x - 1.0, -1.0, 1.0);
      vec3 Lm = vec3(uMoonPhase.y*sqrt(1.0-ci*ci), 0.0, ci);
      float lit = smoothstep(-0.06, 0.08, dot(N, Lm));
      float maria = fbm3(mp*2.6 + 3.0);
      float crater = fbm3(mp*9.0)*0.18;
      float edge = smoothstep(1.0, 0.92, r2m);
      vec3 mc = vec3(0.96,0.95,0.90) * (0.78 + 0.22*smoothstep(0.35,0.6,maria)) * (1.0-crater);
      col = mix(col, mc*(lit*2.3 + 0.035), edge*moonVis);
    }
    float glowK = 0.25 + 0.75*uMoonPhase.x;
    col += vec3(0.85,0.88,0.95)*(pow(md, 900.0)*0.4*sk + pow(md,40.0)*0.08)*glowK*moonVis*mix(1.0, step(1.0, r2m), sk);
  }
  // clouds on a high plane
  if(withClouds && rd.y > 0.0){
    vec2 cp = rd.xz/(rd.y+0.08)*1.2 + vec2(uTime*0.006, uTime*0.002);
    float d = fbm(cp*0.9);
    float cov = mix(0.60, 0.36, uCloudCover);
    float c = smoothstep(cov, cov+0.22, d) * smoothstep(0.0, 0.18, rd.y);
    float lightK = 0.6 + 0.4*fbm3(cp*1.7 + uSun.xz*0.3);
    vec3 cc = mix(vec3(0.06,0.07,0.11), vec3(1.0,0.98,0.96), dayK*lightK);
    cc = mix(cc, vec3(1.0,0.66,0.5)*lightK, duskK*0.7);
    cc += sunC*pow(sd, 6.0)*0.5*dayK;
    col = mix(col, cc, c*0.85);
  }
  // overcast / weather
  vec3 grey = mix(vec3(0.05,0.06,0.08)*(1.0 + uShower.y*0.9), mix(vec3(0.55,0.58,0.62), vec3(0.80,0.82,0.86), uSnow), dayK);
  col = mix(col, grey*(0.85+0.15*fbm3(rd.xz/(rd.y+0.1)*0.6+uTime*0.02)), over*0.85);
  // lightning inside the clouds: the whole cloud deck lights from within, brightest around the bolt
  if(uFlash.x > 0.001){
    float az = exp(-pow((rd.x - uFlash.y)*2.2, 2.0));
    float deck = (0.25 + 0.75*fbm3(rd.xz/(rd.y+0.12)*0.8 + uFlash.y*7.0)) * smoothstep(-0.02, 0.25, rd.y);
    col += vec3(0.62,0.66,0.85)*uFlash.x*(0.18 + 0.9*az)*deck;
  }
  return col;
}

// waves -------------------------------------------------------------
vec3 waveNormal(vec2 p, float dist){
  float t = uTime;
  vec2 g = vec2(0.0);
  float chop = uChop;
  // long swells
  vec2 d1 = normalize(vec2(0.3,1.0)); float k1 = 0.55; float a1 = 0.020*chop;
  vec2 d2 = normalize(vec2(-0.7,1.0)); float k2 = 0.9; float a2 = 0.012*chop;
  vec2 d3 = normalize(vec2(1.0,0.4)); float k3 = 1.7; float a3 = 0.006*chop;
  vec2 d4 = normalize(vec2(-0.2,-1.0)); float k4 = 3.1; float a4 = 0.0035*chop;
  g += d1*k1*a1*cos(dot(d1,p)*k1 + t*0.85);
  g += d2*k2*a2*cos(dot(d2,p)*k2 + t*1.1);
  g += d3*k3*a3*cos(dot(d3,p)*k3 + t*1.5);
  g += d4*k4*a4*cos(dot(d4,p)*k4 + t*2.0);
  // fine ripples (fade with distance to avoid shimmer)
  float fine = clamp(1.0 - dist/38.0, 0.0, 1.0);
  vec2 q = p*2.4 + vec2(t*0.21, t*0.13);
  float e = 0.06;
  float n0 = fbm3(q);
  float nx = fbm3(q+vec2(e,0.0));
  float nz = fbm3(q+vec2(0.0,e));
  g += vec2(nx-n0, nz-n0)/e * 0.05 * (0.15+chop) * fine;
  // rain: a random drop per cell, rings expanding
  if(uRain > 0.01){
    for(int k=0;k<2;k++){
      float sc = k==0 ? 3.0 : 5.3;
      vec2 q2 = p*sc + float(k)*17.0;
      vec2 cell = floor(q2);
      vec2 f2 = fract(q2) - 0.5;
      float h = hash12(cell);
      vec2 c = vec2(hash12(cell+3.1), hash12(cell+7.7)) - 0.5;
      float ph = fract(uTime*(0.8+h*0.6) + h*13.0);
      vec2 dv2 = f2 - c*0.5;
      float r2 = length(dv2)+1e-4;
      float ring = r2 - ph*0.48;
      float a = exp(-ring*ring*900.0)*(1.0-ph)*step(h, uRain*0.95);
      g += (dv2/r2) * sin(ring*120.0) * a * 0.7 * fine;
    }
  }
  // a rite's rain: every drop lands in a new place, and its rings widen and fade. No spot is marked out
  if(uShower.x > 0.003){
    float where = (1.0 - smoothstep(uShowEye.z, uShowEye.z + uShowEye.w, length(gUv - uShowEye.xy)))
                * (1.0 - uShowGap.w*smoothstep(uShowGap.z - 0.05, uShowGap.z + 0.09, dot(gUv, uShowGap.xy)));
    if(where > 0.004){
      float foot = dist*dist/(uCamH*uFocal*uRes.y); // metres of water under one pixel
      for(int k=0;k<5;k++){
        float fk = float(k);
        float sc = 1.7 + fk*0.75;                        // big drops with wide rings, small ones between them
        vec2 q3 = mat2(0.8,0.6,-0.6,0.8)*p*sc + fk*31.7; // turned, so the cells never line up with the screen
        vec2 cell = floor(q3), f3 = fract(q3) - 0.5;
        float h = hash12(cell + fk*5.3);
        float tt = t*(0.62 + 0.4*h + fk*0.12) + h*37.0;
        float turn = mod(floor(tt), 61.0), ph = fract(tt);
        float on = step(hash12(cell + turn*1.37), uShower.x*0.92);
        if(on < 0.5) continue;
        vec2 c3 = (vec2(hash12(cell + turn*2.1 + 3.1), hash12(cell + turn*1.7 + 7.7)) - 0.5)*0.36;
        vec2 dv3 = f3 - c3;
        float r3 = length(dv3) + 1e-4;
        float ring = r3 - ph*0.33;
        float fade = (1.0 - ph)*sqrt(1.0 - ph)*smoothstep(0.0, 0.05, ph)*smoothstep(0.5, 0.4, max(abs(f3.x), abs(f3.y)));
        float crest = 1.0 - smoothstep(0.3, 0.95, foot*sc*9.5);   // rings thinner than a pixel melt into the sheen
        vec2 w3 = (dv3/r3)*sin(ring*60.0)*exp(-ring*ring*380.0)*fade*where*crest;
        g += w3*0.8*fine;
        gRing += w3*fine;
        gSplash += exp(-r3*r3*1500.0)*smoothstep(0.1, 0.0, ph)*fine*where;
      }
    }
  }
  // a hum: a steady train of fine capillary waves running out from under the light, like water on a singing bowl
  if(uHum.z > 0.001){
    vec2 dv = p - uHum.xy;
    float rr = length(dv) + 1e-3;
    float k = uHum.w;
    float env = uHum.z * exp(-rr*0.32) / (1.0 + rr*0.9) * smoothstep(0.0, 0.25, rr);
    float ph = rr*k - t*k*0.55;
    float wob = 1.0 + 0.25*sin(atan(dv.y, dv.x)*3.0 + t*0.7);
    g += (dv/rr) * (cos(ph) + 0.35*cos(ph*2.03 + 1.1)) * env * wob * 0.42;
    // the whole surface near the voice shivers a little (the hum is felt, not only seen)
    g += vec2(n0 - nx, nz - n0) * uHum.z * 0.9 * exp(-rr*0.25) * fine;
  }
  // interactive ripples
  for(int i=0;i<8;i++){
    vec4 r = uRip[i];
    float age = t - r.z;
    if(r.w <= 0.0 || age < 0.0 || age > 9.0) continue;
    vec2 dv = p - r.xy;
    float rr = length(dv) + 1e-4;
    float front = age*1.15;
    float x = rr - front;
    float env = exp(-x*x*1.6) * exp(-age*0.55) * r.w / (1.0 + rr*0.6);
    float dh = cos(x*9.0) * 9.0 * env * 0.03;
    g += (dv/rr) * dh;
    if(uShower.y > 0.01){   // under a rite's rain sky it is a drop: fine rings close around the place it fell
      float x2 = rr - age*0.24 - 0.02;
      float a2 = exp(-x2*x2*130.0) * exp(-age*0.9) * smoothstep(0.0, 0.08, age) * min(r.w, 1.0) * smoothstep(0.0, 0.3, uShower.y);
      vec2 w4 = (dv/rr) * sin(x2*36.0) * a2;
      g += w4*0.6; gRing += w4;
      gSplash += exp(-rr*rr*420.0) * smoothstep(0.28, 0.05, age) * min(r.w, 1.0);
    }
  }
  return normalize(vec3(-g.x, 1.0, -g.y));
}

float glowAlong(vec3 ro, vec3 rd, vec3 c, float r, out float tc){
  vec3 oc = c - ro;
  tc = max(dot(oc, rd), 0.0);
  vec3 cp = ro + rd*tc;
  float d = length(cp - c);
  return r*r/(d*d + r*r*0.25);
}

vec3 emissive(vec3 ro, vec3 rd, float maxT, float direct){
  vec3 add = vec3(0.0);
  float sk = 1.0 - uSplit*direct;
  float tc;
  if(uOrbCol.w > 0.0){
    float g = glowAlong(ro, rd, uOrb.xyz, uOrb.w, tc);
    if(tc < maxT){
      float core = smoothstep(1.2, 3.6, g);
      vec3 deepC = uOrbCol.rgb*uOrbCol.rgb;
      add += (deepC * g*0.22 + mix(uOrbCol.rgb, vec3(1.0), 0.35) * core*1.5*sk) * uOrbCol.w;
    }
  }
  if(uFly.w > 0.0){
    float g = glowAlong(ro, rd, uFly.xyz, 0.05, tc);
    if(tc < maxT) add += uFlyCol * (g*0.22 + smoothstep(2.0,4.0,g)*1.6*sk) * uFly.w;
  }
  if(uFlame.w > 0.0){
    vec3 oc = uFlame.xyz - ro;
    float t2 = max(dot(oc, rd), 0.0);
    if(t2 < maxT){
      vec3 cp = ro + rd*t2 - uFlame.xyz;
      float fl = sin(uTime*7.0)*0.012 + sin(uTime*13.0)*0.006;
      cp.x += fl*(cp.y+0.05)*6.0;
      vec2 q = vec2(cp.x*5.2, (cp.y-0.06)*2.1);
      float d = length(q) ;
      float body = exp(-d*d*260.0);
      float halo = 0.012/(dot(cp,cp)+0.012);
      add += (vec3(1.0,0.82,0.45)*body*2.2*sk + vec3(1.0,0.55,0.22)*halo*0.35) * uFlame.w;
    }
  }
  return add;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes)/uRes.y;
  float ct = cos(uTilt), st = sin(uTilt);
  gUv = uv;
  uv = vec2(ct*uv.x - st*uv.y, st*uv.x + ct*uv.y);
  vec3 ro = vec3(0.0, uCamH, 0.0);
  float cp = cos(uPitch), sp = sin(uPitch);
  vec3 fw = vec3(0.0, -sp, cp);
  vec3 up = vec3(0.0, cp, sp);
  vec3 rt = vec3(1.0, 0.0, 0.0);
  vec3 rd = normalize(fw*uFocal + rt*uv.x + up*uv.y);
  { float cy = cos(uYaw), sy = sin(uYaw); rd = vec3(rd.x*cy + rd.z*sy, rd.y, -rd.x*sy + rd.z*cy); }

  vec3 col;
  float tHit = 1e4;
  float pxr = 1.0/(uFocal*uRes.y);
  float dayL = smoothstep(-0.12, 0.22, uSun.y);
  // the colour of the air at the horizon (without the sun's disc) for aerial perspective on the land
  vec3 haze = uPlace > 0.5 ? skyCol(normalize(vec3(rd.x, 0.02, rd.z)), false, 1.0) : vec3(0.0);
  float edgeD = placeEdge();
  if(rd.y < -0.0005 && -ro.y/rd.y < edgeD){
    float t = -ro.y/rd.y;
    tHit = t;
    vec3 p = ro + rd*t;
    vec3 n = waveNormal(p.xz, t);
    float ndv = max(dot(n, -rd), 0.0);
    float fres = 0.02 + 0.98*pow(1.0 - ndv, 5.0);
    vec3 rr = reflect(rd, n);
    rr.y = abs(rr.y);
    // the sun behind the trees or houses casts no glitter and no mirror image on the water
    float sunOpen = 1.0;
    if(uPlace > 0.5 && uSun.y < 0.3){ vec3 gs; sunOpen = 1.0 - placeLand(uSun, pxr*3.0, dayL, haze, 0.0, gs).a; }
    vec3 refl = skyCol(rr, true, (1.0 - sunOpen)*uSplit);
    if(uPlace > 0.5){
      vec3 gr;
      vec4 lr = placeLand(rr, pxr*1.6, dayL, haze, uMist, gr);
      refl = mix(refl + gr, lr.rgb, lr.a);
    }
    refl += emissive(p, rr, 100.0, 0.0);
    float dayK = smoothstep(-0.12, 0.22, uSun.y);
    vec3 deep = mix(vec3(0.006,0.016,0.035), vec3(0.03,0.11,0.15), dayK);
    vec3 shallow = mix(vec3(0.01,0.03,0.05), vec3(0.10,0.24,0.26), dayK);
    vec3 body = mix(shallow, deep, smoothstep(2.0, 18.0, t));
    body *= 1.0 - max(uRain, uSnow)*0.55;
    // subsurface glow facing the sun
    body += vec3(0.05,0.14,0.13)*pow(max(dot(rd, uSun),0.0),4.0)*dayK*0.6;
    col = mix(body, refl, fres);
    // sun / moon glitter
    vec3 hS = normalize(uSun - rd);
    float sunVis = smoothstep(-0.05, 0.03, uSun.y);
    float lowSun = 1.0 - smoothstep(0.15, 0.6, uSun.y);
    float clear = (1.0 - max(uRain, uSnow*0.8)*0.9)*(1.0 - uShower.y)*sunOpen;
    col += vec3(1.0,0.9,0.75) * pow(max(dot(n, hS),0.0), mix(2400.0, 900.0, lowSun)) * mix(2.5, 9.0, lowSun) * sunVis * clear;
    col += vec3(1.0,0.85,0.7) * pow(max(dot(n, hS),0.0), 90.0) * 0.18 * sunVis * clear;
    vec3 hM = normalize(uMoon - rd);
    col += vec3(0.85,0.9,1.0) * (pow(max(dot(n, hM),0.0), 400.0) * 4.0 + pow(max(dot(n, hM),0.0), 60.0)*0.08) * smoothstep(-0.02,-0.15,uSun.y) * (1.0-uRain*0.8)*(1.0-uShower.y) * (0.2+0.8*uMoonPhase.x) * step(0.02, uMoon.y);
    if(uWords[0].z + uWords[1].z + uWords[2].z > 0.0){
      float sy = gl_FragCoord.y/uRes.y, q = 0.0;
      for(int i=0;i<3;i++) q = max(q, uWords[i].z*smoothstep(uWords[i].x - 0.13, uWords[i].x, sy)*(1.0 - smoothstep(uWords[i].y, uWords[i].y + 0.13, sy)));
      float lw = max(dot(col, vec3(0.33)), 1e-4), calm = min(1.0, 0.085*pow(lw, 0.3)/lw);
      col = mix(col, col*calm*mix(vec3(0.86, 0.97, 1.16), vec3(1.0), calm), q*smoothstep(0.05, 0.16, lw));
    }
    if(uShower.y > 0.003){
      col += vec3(0.020,0.030,0.046)*uShower.y*(1.0 - dayK);   // a cloud deck with the moon behind it lights the whole lake a little
      vec3 lit = mix(vec3(0.30,0.37,0.48), vec3(0.66,0.72,0.76), dayK);
      col += lit*(clamp(dot(gRing, normalize(rd.xz + 1e-4)), -0.35, 1.0)*0.75 + min(gSplash, 1.0)*0.8);
    }
    // light from emitters onto the water (diffuse pools)
    if(uOrbCol.w>0.0){ float d=distance(p.xz,uOrb.xz); col += uOrbCol.rgb*uOrbCol.w*0.10/(1.0+d*d*1.2); }
    if(uOrbGlint>0.0){ vec3 hO=normalize(normalize(uOrb.xyz-p)-rd); float gO=max(dot(n,hO),0.0); col += mix(uOrbCol.rgb,vec3(1.0),0.3)*uOrbGlint*(pow(gO,700.0)*3.2 + pow(gO,70.0)*0.06); }
    if(uFlame.w>0.0){ float d=distance(p.xz,uFlame.xz); col += vec3(1.0,0.6,0.3)*uFlame.w*0.12/(1.0+d*d*6.0); }
    // a campfire on the bank beside you: its warm, breathing light on the near water
    if(uFire > 0.0){
      float fl = 0.78 + 0.14*sin(uTime*9.1) + 0.08*sin(uTime*23.7 + 1.3) + 0.1*(vnoise(vec2(uTime*6.0, 0.5)) - 0.5);
      float d = distance(p.xz, vec2(-1.7, 0.9));
      col += vec3(1.0,0.46,0.16)*uFire*fl*0.30/(1.0 + d*d*0.55)*(0.55 + 0.45*(1.0 - dayL));
      vec3 hF = normalize(normalize(vec3(-1.7, 0.5, 0.9) - p) - rd);
      col += vec3(1.0,0.55,0.25)*pow(max(dot(n, hF), 0.0), 300.0)*uFire*fl*1.6*(1.0 - dayL*0.7);
    }
    // scan band
    if(uBand.z > 0.0){
      float bd = abs(t*dot(rd, vec3(sin(uYaw),0.0,cos(uYaw))) - uBand.x);
      float bx = t*dot(rd, vec3(cos(uYaw),0.0,-sin(uYaw))) - uBandX.x;
      float lat = uBandX.y > 0.0 ? exp(-bx*bx/(uBandX.y*uBandX.y)) : 1.0;
      vec3 bc = mix(vec3(0.65,0.85,1.0), vec3(1.0,0.74,0.46), uBandX.z);
      float glint = pow(max(dot(n, normalize(vec3(0.0,1.0,0.0)-rd)),0.0), 24.0);
      col += bc * exp(-bd*bd/(uBand.y*uBand.y)) * lat * uBand.z * (0.35 + 0.5*glint*uBandX.z) * (0.6+0.4*n.y);
    }
    // aerial perspective
    float fog = 1.0 - exp(-t*0.018);
    col = mix(col, skyCol(normalize(vec3(rd.x, 0.02, rd.z)), false, 0.0), fog);
  } else {
    col = rd.y > 0.0 || uPlace < 0.5 ? skyCol(rd, true, 1.0) : haze;
  }
  float landA = 0.0;
  if(uPlace > 0.5 && (rd.y >= -0.0005 || -ro.y/rd.y >= edgeD)){
    vec3 gl;
    vec4 ld = placeLand(rd, pxr, dayL, haze, uMist, gl);
    col = mix(col + gl, ld.rgb, ld.a);
    if(ld.a > 0.5) tHit = min(edgeD*1.5, 400.0);
    landA = ld.a;
  }
  col += emissive(ro, rd, 1e5, 1.0);
  // low mist hugging the water
  float dayK2 = smoothstep(-0.12, 0.22, uSun.y);
  vec3 mistC = mix(vec3(0.10,0.12,0.18), vec3(0.86,0.88,0.90), dayK2);
  float hz = exp(-abs(rd.y)*mix(40.0, 6.0, uMist));
  float mf = hz * (0.55 + 0.45*fbm3(vec2(rd.x/(abs(rd.y)+0.05)*0.3 + uTime*0.03*(0.4+uWind), rd.y*8.0)));
  float mistA = clamp(mf*(0.25 + uMist*0.8), 0.0, 0.92)*(1.0 - landA*0.85);
  // real fog: a volume lying on the water. Light is lost with distance (Beer–Lambert), the far
  // shore and the sky dissolve, and the sun or moon glows through it as a pale disc. Density is
  // patchy and drifts with the wind, so banks of fog slowly cross the water.
  float fogD = smoothstep(0.35, 1.0, uMist);
  float fogA = 0.0;
  if(fogD > 0.001){
    float path = rd.y < -0.0005 ? tHit : min((5.0 - ro.y)/max(rd.y, 0.02), 80.0);
    vec3 pm = ro + rd*min(path*0.5, 14.0);
    float bank = fbm3(pm.xz*0.16 + vec2(uTime*0.045*(0.3+uWind), uTime*0.012));
    float sigma = fogD*0.13*(0.55 + 0.9*bank);
    fogA = (1.0 - exp(-path*sigma)) * mix(0.0, 0.97, fogD);
    float sdir = max(dot(rd, uSun), 0.0);
    float mdir = max(dot(rd, uMoon), 0.0);
    vec3 fogC = mistC*(0.9 + 0.2*bank)
      + vec3(1.0,0.92,0.8)*pow(sdir, 10.0)*0.45*dayK2
      + vec3(0.55,0.6,0.7)*pow(mdir, 12.0)*0.25*(1.0-dayK2)*uMoonPhase.x;
    col = mix(col, fogC, fogA);
  }
  col = mix(col, mistC, mistA);
  mistA = 1.0 - (1.0 - mistA)*(1.0 - fogA*0.9);
  // falling snow (fallback when the crisp pass is unavailable)
  if(uSnow > 0.01 && uSplit < 0.5){
    float sa = snowFall(uv, uSnow, uWind, uTime, uRes.y);
    col = mix(col, mix(vec3(0.30,0.33,0.40), vec3(0.93,0.95,0.98), dayK2), sa*0.85);
  }
  // rain streaks
  if(uRain > 0.01 && uSplit < 0.5){
    for(int k=0;k<2;k++){
      float fk = float(k);
      vec2 ruv = uv; ruv.x += ruv.y*(0.12+uWind*0.25);
      vec2 q = ruv*vec2(70.0 + fk*40.0, 3.0 + fk) + vec2(0.0, uTime*(9.0+fk*4.0));
      vec2 cell = floor(q); vec2 f = fract(q);
      float h = hash12(cell + fk*11.0);
      float streak = smoothstep(0.5, 0.0, abs(f.x-0.5)*(6.0)) * smoothstep(0.0, 0.3, f.y)*smoothstep(1.0, 0.6, f.y);
      col = mix(col, vec3(0.8,0.84,0.9)*mix(0.3,0.9,dayK2), streak*step(h, uRain*0.35)*0.22);
    }
  }
  // tint (cold, warm…)
  col = mix(col, col*uTint.rgb*1.4 + uTint.rgb*0.04, uTint.w);
  // tone
  col = aces(col*1.05);
  col = pow(col, vec3(0.95));
  // gentle grain to kill banding
  col += (hash12(gl_FragCoord.xy + fract(uTime)*91.0) - 0.5)/255.0*2.0;
  // mist reveal
  vec3 mist = mix(vec3(0.16,0.19,0.28), vec3(0.90,0.93,0.97), smoothstep(-0.15,0.15,uSun.y));
  float m = 1.0 - smoothstep(0.0, 1.0, uReveal + (fbm3(uv*3.0 + uTime*0.15)-0.5)*0.6*(1.0-uReveal));
  col = mix(col, mist, clamp(m,0.0,1.0));
  float vig = 1.0 - 0.28*dot(uv*vec2(0.8,1.0), uv);
  col *= mix(1.0, vig, 0.8);
  col *= (1.0 - uDim);
  // alpha = how much of the sharp layer shows through (mist, reveal veil, vignette, dim)
  float veil = (1.0 - mistA) * (1.0 - clamp(m,0.0,1.0)) * mix(1.0, vig, 0.8) * (1.0 - uDim);
  gl_FragColor = vec4(col, veil);
}`;

  // ------------------------------------------------- SHARP pass (native resolution)
  // Upscales the soft water/sky with Catmull-Rom and draws everything that must be crisp:
  // the sun disc (limb darkening), the real Moon (photographic map, true phase, earthshine),
  // stars, glowing orbs, fireflies, the candle flame, snowflakes and rain.
  const SHARP_FRAG = COMMON + `
uniform sampler2D uScene;
uniform vec2 uSceneRes;
uniform float uSharpOn;
uniform sampler2D uMoonTex;
uniform float uMoonReady;
uniform vec3 uSun;
uniform vec3 uMoon;
uniform vec2 uMoonPhase;
uniform float uYaw;
uniform float uCloudCover;
uniform vec4 uOrb;
uniform vec4 uOrbCol;
uniform vec4 uFly;
uniform vec3 uFlyCol;
uniform vec4 uFlame;
uniform vec4 uTint;
uniform float uTilt;
uniform float uCamH;
uniform float uPitch;
uniform float uFocal;      // focal length of the eye (1.45 normal; smaller = wider view)
uniform float uStarK;
uniform vec2 uShower;       // a rite's own rain (see the world's shader): only its overcast sky matters here
uniform float uRain;
uniform float uSnow;
uniform float uWind;
` + LAND + `
const float PI = 3.14159265;

vec4 sampleCR(vec2 uv){
  vec2 ts = uSceneRes;
  vec2 sp = uv*ts;
  vec2 t1 = floor(sp - 0.5) + 0.5;
  vec2 f = sp - t1;
  vec2 w0 = f*(-0.5 + f*(1.0 - 0.5*f));
  vec2 w1 = 1.0 + f*f*(-2.5 + 1.5*f);
  vec2 w2 = f*(0.5 + f*(2.0 - 1.5*f));
  vec2 w3 = f*f*(-0.5 + 0.5*f);
  vec2 w12 = w1 + w2;
  vec2 t12 = (t1 + w2/w12)/ts;
  vec2 t0 = (t1 - 1.0)/ts;
  vec2 t3 = (t1 + 2.0)/ts;
  vec4 r = texture2D(uScene, vec2(t12.x, t0.y))*w12.x*w0.y
         + texture2D(uScene, vec2(t0.x, t12.y))*w0.x*w12.y
         + texture2D(uScene, vec2(t12.x, t12.y))*w12.x*w12.y
         + texture2D(uScene, vec2(t3.x, t12.y))*w3.x*w12.y
         + texture2D(uScene, vec2(t12.x, t3.y))*w12.x*w3.y;
  float wsum = w12.x*w0.y + w0.x*w12.y + w12.x*w12.y + w3.x*w12.y + w12.x*w3.y;
  return clamp(r / wsum, 0.0, 1.0);
}
float cloudAt(vec3 rd){
  vec2 cp = rd.xz/(rd.y+0.08)*1.2 + vec2(uTime*0.006, uTime*0.002);
  float d = fbm(cp*0.9);
  float cov = mix(0.60, 0.36, uCloudCover);
  return smoothstep(cov, cov+0.22, d) * smoothstep(0.0, 0.18, rd.y) * 0.85;
}
float glowAlong(vec3 ro, vec3 rd, vec3 c, float r, out float tc){
  vec3 oc = c - ro;
  tc = max(dot(oc, rd), 0.0);
  vec3 cp = ro + rd*tc;
  float d = length(cp - c);
  return r*r/(d*d + r*r*0.25);
}
void main(){
  vec2 suv = gl_FragCoord.xy / uRes;
  vec4 sc = sampleCR(suv);
  vec3 col = sc.rgb;
  float veil = sc.a;
  if(uSharpOn < 0.5){ gl_FragColor = vec4(col, 1.0); return; }
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes)/uRes.y;
  float ct = cos(uTilt), st = sin(uTilt);
  uv = vec2(ct*uv.x - st*uv.y, st*uv.x + ct*uv.y);
  vec3 ro = vec3(0.0, uCamH, 0.0);
  float cpp = cos(uPitch), spp = sin(uPitch);
  vec3 fw = vec3(0.0, -spp, cpp);
  vec3 up = vec3(0.0, cpp, spp);
  vec3 rd = normalize(fw*uFocal + vec3(1.0,0.0,0.0)*uv.x + up*uv.y);
  { float cy = cos(uYaw), sy = sin(uYaw); rd = vec3(rd.x*cy + rd.z*sy, rd.y, -rd.x*sy + rd.z*cy); }
  float px = 1.0/(uFocal*uRes.y);           // one screen pixel in radians
  float s = uSun.y;
  float over = max(max(uRain, uSnow*0.85), uShower.y);
  float dayK = smoothstep(-0.12, 0.22, s);
  vec3 add = vec3(0.0);
  // the place's trees, houses and towers stand in front of the sky
  float open = 1.0;
  if(uPlace > 0.5 && rd.y > 0.0){ vec3 gl; open = 1.0 - placeLand(rd, px, dayK, vec3(0.0), 0.0, gl).a; }
  if(rd.y > 0.0 && open > 0.0){
    // sun disc with limb darkening
    float cs = dot(rd, uSun);
    if(cs > 0.98){
      float ang = sqrt(max(0.0, 2.0*(1.0-cs)));
      float R = 0.0095;
      float disc = smoothstep(R + px*1.2, R - px*1.2, ang);
      vec3 sunC = mix(vec3(1.0,0.42,0.18), vec3(1.0,0.95,0.86), smoothstep(0.0,0.35,s));
      float occ = cloudAt(rd);
      float vis = (1.0-over*0.9)*(1.0-uShower.y)*(1.0-occ*0.9)*smoothstep(-0.03, 0.01, s);
      float mu = sqrt(max(0.0, 1.0 - min(1.0, (ang*ang)/(R*R))));
      float limb = 0.42 + 0.58*pow(mu, 0.55);         // limb darkening (I(mu) ≈ 1 − 0.6(1 − mu))
      float dOut = max(ang - R, 0.0);
      float corona = exp(-dOut/0.0035)*0.55 + exp(-dOut/0.018)*0.14;
      add += sunC*(disc*limb*3.2 + (1.0-disc)*corona)*vis*open;
    }
    float nightK = 1.0 - dayK;
    if(nightK > 0.01){
      // stars
      float stv = starField(rd, 170.0, 0.93)*(0.65+0.35*sin(uTime*1.7+rd.x*517.0))*smoothstep(0.0,0.25,rd.y);
      float starK = smoothstep(-0.04, -0.2, s);
      if(stv*starK > 0.002) add += vec3(0.9,0.93,1.0)*stv*starK*1.9*uStarK*(1.0-cloudAt(rd))*open;
      // the Moon
      float md = dot(rd, uMoon);
      if(md > 0.99 && uMoon.y > -0.02){
        float Rm = 0.0165;
        vec3 mr = normalize(cross(vec3(0.0,1.0,0.0), uMoon));
        vec3 mu = cross(uMoon, mr);
        vec2 mp = vec2(dot(rd, mr), dot(rd, mu)) / Rm;
        float rr = length(mp);
        float aa = px/Rm*1.2;
        float edge = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, rr);
        if(edge > 0.0){
          vec2 q = mp/max(rr, 1.0);
          vec3 N = vec3(q, sqrt(max(0.0, 1.0 - dot(q,q))));
          float ci = clamp(2.0*uMoonPhase.x - 1.0, -1.0, 1.0);
          vec3 Lm = vec3(uMoonPhase.y*sqrt(1.0-ci*ci), 0.0, ci);
          float ndl = dot(N, Lm);
          float lit = smoothstep(-0.015, 0.05, ndl) * (0.35 + 0.65*clamp(ndl*1.6+0.25, 0.0, 1.0));
          float lon = atan(N.x, N.z);
          float lat = asin(clamp(N.y, -1.0, 1.0));
          vec2 tuv = vec2(0.5 + lon/(2.0*PI), 0.5 - lat/PI);
          float alb = mix(0.62 + 0.25*fbm3(mp*3.0), texture2D(uMoonTex, tuv).r*1.15, uMoonReady);
          float earthshine = 0.045*(1.0 - uMoonPhase.x);
          vec3 mc = vec3(0.98,0.97,0.93)*alb*(lit*1.55 + earthshine);
          float vis = smoothstep(-0.02,-0.15,s) * smoothstep(-0.02, 0.02, uMoon.y);
          float occ = cloudAt(rd);
          float a = edge*vis*(1.0 - occ*0.92)*(1.0 - over*0.9)*veil*open;
          // the unlit limb is not a dark disc: the sky's own glow lies in front of it,
          // so moonlight only ever adds to the sky (plus the faint earthshine).
          vec3 m = aces(mc*1.05);
          col = mix(col, max(col, m + col*0.12), a);
        }
      }
    }
  }
  // emitters: crisp cores (halos are in the soft pass)
  float tc;
  if(uOrbCol.w > 0.0){
    float g = glowAlong(ro, rd, uOrb.xyz, uOrb.w, tc);
    float core = smoothstep(1.2, 3.6, g);
    add += mix(uOrbCol.rgb, vec3(1.0), 0.35) * core*1.5 * uOrbCol.w;
  }
  if(uFly.w > 0.0){
    float g = glowAlong(ro, rd, uFly.xyz, 0.05, tc);
    add += uFlyCol * smoothstep(2.0,4.0,g)*1.6 * uFly.w;
  }
  if(uFlame.w > 0.0){
    vec3 oc = uFlame.xyz - ro;
    float t2 = max(dot(oc, rd), 0.0);
    vec3 cp = ro + rd*t2 - uFlame.xyz;
    float fl = sin(uTime*7.0)*0.012 + sin(uTime*13.0)*0.006;
    cp.x += fl*(cp.y+0.05)*6.0;
    vec2 q = vec2(cp.x*5.2, (cp.y-0.06)*2.1);
    float d = length(q);
    float inner = exp(-d*d*900.0);
    add += (vec3(1.0,0.82,0.45)*exp(-d*d*260.0)*2.2 + vec3(1.0,0.97,0.9)*inner*1.4) * uFlame.w;
  }
  add = mix(add, add*uTint.rgb*1.4, uTint.w);
  col += aces(add*1.05)*veil;
  // falling snow (crisp, native pixels)
  if(uSnow > 0.01){
    float sa = snowFall(uv, uSnow, uWind, uTime, uRes.y);
    vec3 flakeC = mix(vec3(0.30,0.33,0.40), vec3(0.93,0.95,0.98), dayK) + vec3(0.10,0.11,0.13)*uMoonPhase.x*(1.0-dayK);
    col = mix(col, flakeC, sa*0.9);
  }
  if(uRain > 0.01){
    for(int k=0;k<2;k++){
      float fk = float(k);
      vec2 ruv = uv; ruv.x += ruv.y*(0.12+uWind*0.25);
      vec2 q = ruv*vec2(70.0 + fk*40.0, 3.0 + fk) + vec2(0.0, uTime*(9.0+fk*4.0));
      vec2 cell = floor(q); vec2 f = fract(q);
      float h = hash12(cell + fk*11.0);
      float streak = smoothstep(0.5, 0.0, abs(f.x-0.5)*(6.0)) * smoothstep(0.0, 0.3, f.y)*smoothstep(1.0, 0.6, f.y);
      col = mix(col, vec3(0.8,0.84,0.9)*mix(0.3,0.9,dayK), streak*step(h, uRain*0.35)*0.22);
    }
  }
  col += (hash12(gl_FragCoord.xy + fract(uTime)*91.0) - 0.5)/255.0*1.5;
  gl_FragColor = vec4(col, 1.0);
}`;

  // ---------------------------------------------------------------- helpers
  // Hand a program to the driver without asking how it went: drivers compile several at once on their own
  // threads, and only the question (program() below) makes the page wait.
  function begin(gl, fs) {
    const p = gl.createProgram();
    const parts = [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]].map(([type, src]) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(p, sh);
      return sh;
    });
    gl.bindAttribLocation(p, 0, "aPos");
    gl.linkProgram(p);
    return { p, parts };
  }
  function program(gl, job) {
    const { p, parts } = job;
    const linked = gl.getProgramParameter(p, gl.LINK_STATUS);
    const why = linked ? "" : parts.map((sh) => gl.getShaderInfoLog(sh) || "").join("") + (gl.getProgramInfoLog(p) || "");
    parts.forEach((sh) => gl.deleteShader(sh));
    if (!linked) { gl.deleteProgram(p); throw new Error("shader: " + why); }
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const info = gl.getActiveUniform(p, i);
      const name = info.name.replace(/\[0\]$/, "");
      u[name] = gl.getUniformLocation(p, info.name);
    }
    return { p, u };
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (u) => { const c = clamp(u, 0, 1); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
  const damp = (cur, target, speed, dt) => cur + (target - cur) * (1 - Math.exp(-speed * dt));
  const v3 = {
    norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; },
    sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; },
    scale(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; },
    add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; },
    mix(a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; },
  };
  function dirFromLatLon(latDeg, lonDeg) {
    const la = (latDeg * Math.PI) / 180, lo = (lonDeg * Math.PI) / 180;
    return [Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)];
  }

  // Astronomy (NOAA-simplified). Returns subsolar lat/lon and local sun elevation/azimuth.
  function solar(date, lat, lon) {
    const d = (date.getTime() / 86400000) - 10957.5; // days since J2000
    const g = ((357.529 + 0.98560028 * d) * Math.PI) / 180;
    const q = 280.459 + 0.98564736 * d;
    const L = ((q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * Math.PI) / 180;
    const e = ((23.439 - 0.00000036 * d) * Math.PI) / 180;
    const decl = Math.asin(Math.sin(e) * Math.sin(L));
    const RA = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
    const GMST = (18.697374558 + 24.06570982441908 * d) % 24;
    let subLon = ((RA * 180) / Math.PI - GMST * 15) % 360;
    if (subLon < -180) subLon += 360;
    if (subLon > 180) subLon -= 360;
    const subLat = (decl * 180) / Math.PI;
    let elev = 0, az = 0;
    if (typeof lat === "number" && typeof lon === "number") {
      const la = (lat * Math.PI) / 180;
      const H = ((lon - subLon) * Math.PI) / 180;
      elev = Math.asin(Math.sin(la) * Math.sin(decl) + Math.cos(la) * Math.cos(decl) * Math.cos(H));
      az = Math.atan2(-Math.sin(H), Math.tan(decl) * Math.cos(la) - Math.sin(la) * Math.cos(H));
    }
    return { subLat, subLon, elev, az };
  }

  function loadTex(gl, url, onReady, mip) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 30, 60, 255]));
    const img = new Image();
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const pot = (n) => (n & (n - 1)) === 0;
      if (mip && pot(img.width) && pot(img.height)) {
        // the Moon map is shrunk ~8× onto a small disc: without mipmaps every pixel samples one
        // random texel and the surface sparkles like sand. Trilinear + anisotropic sampling keeps it smooth.
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        const an = gl.getExtension("EXT_texture_filter_anisotropic") || gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
        if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      onReady && onReady();
    };
    img.src = url;
    return tex;
  }

  // ---------------------------------------------------------------- World class
  const PLACES = ["shore", "forest", "yard", "roof"];
  const PLACE_EDGE = [1e5, 175, 26, 26];
  // a city's own light washes out the faint stars
  const STAR_K = [1, 1, 0.72, 0.3];
  const WORLD_Q = 0.62;
  const INTRO_Q = () => ((window.devicePixelRatio || 1) >= 2.5 ? 0.6 : 0.72);
  class LivingWorld {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.ok = false;
      this.mode = "world";
      this.t0 = performance.now();
      this.time = 0;
      this.quality = WORLD_Q; // soft pass scale (× css px × min(dpr,2))
      this.introQ = INTRO_Q(); // intro scale (× css px × min(dpr,3)), adapts to the device
      this.uploads = [];     // big textures go to the GPU in strips, one per frame
      this.sharpQ = 1;       // crisp pass scale (× css px × min(dpr,3))
      try {
        const [q, s, i] = (localStorage.getItem("dsm_gfx_v1") || "").split(",").map(Number);
        if (q >= 0.34 && q <= 0.8 && s >= 0.67 && s <= 1 && i >= 0.4 && i <= 0.85) { this.quality = q; this.sharpQ = s; this.introQ = i; }
      } catch (_) {}
      this.frameMs = 16;
      this.ripples = [];
      this.ripIdx = 0;
      for (let i = 0; i < 8; i++) this.ripples.push([0, 0, -99, 0]);
      this.geo = { lat: 48.8, lon: 2.3, approx: true };
      this.params = {
        chop: 0.9, chopT: 0.9,
        cloud: 0.45,
        dim: 0, dimT: 0,
        tilt: 0, tiltT: 0,
        camH: 1.5, camHT: 1.5,
        pitch: 0.12, pitchT: 0.12,
        words: new Float32Array(9), // where the words lie on the moon's path (js/laptop.js); zeros where there are none
        focal: 1.45, focalT: 1.45, // the eye's focal length: panorama widens the view by lowering it
        reveal: 1, revealT: 1,
        orb: [0, 1.15, 8.5, 0.35], orbT: [0, 1.15, 8.5, 0.35],
        orbCol: [1, 0.86, 0.66, 0], orbColT: [1, 0.86, 0.66, 0],
        orbGlint: 0,
        fly: [0, 1.1, 6, 0], flyT: [0, 1.1, 6, 0],
        flyCol: [0.75, 0.95, 1.0],
        flame: [0, 0.62, 4.6, 0], flameT: [0, 0.62, 4.6, 0],
        band: [8, 1.2, 0, 0], bandT: [8, 1.2, 0, 0],
        bandX: [0, 0, 0, 0], bandXT: [0, 0, 0, 0],
        hum: [0, 7, 0, 6], humT: [0, 7, 0, 6],
        tint: [1, 1, 1, 0], tintT: [1, 1, 1, 0],
        starK: 1, moonSink: 0, // a rite that brings its own sky puts out the fixed stars and lets the moon set
        shower: [0, 0], showerEye: [0, 0, 3, 0.5], showerGap: [1, 0, 9, 0], // a rite's own even rain: see uShower in the shader
        sunOverride: null, sunAz: null, // a rite may set the sun's height, and (without a compass) its bearing in the world
        devTilt: 0, devPitch: 0, heading: null, moonPhase: [0.5, 1], moonDir: null,
        place: 0, fire: 0, fireT: 0, conifer: 0.7,
        rain: 0, rainT: 0, snow: 0, snowT: 0, storm: 0, flash: 0, flashX: 0, nextFlash: 4, mist: 0.15, mistT: 0.15, wind: 0.3, windT: 0.3,
      };
      this.intro = null;
      this.listeners = [];
      try {
        const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: "low-power" }) ||
          canvas.getContext("experimental-webgl");
        if (!gl) return;
        this.gl = gl;
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        const jobs = { world: begin(gl, WORLD_FRAG), sharp: begin(gl, SHARP_FRAG) };
        if (!opts.noGlobe) this._beginGlobe();   // every launch opens with the flight; a practice page has none
        this.pWorld = program(gl, jobs.world);
        this.ok = true;
        // two-pass: soft world in an offscreen buffer, crisp layer at native resolution
        try {
          this.pSharp = program(gl, jobs.sharp);
          this.fbTex = gl.createTexture();
          this.fb = gl.createFramebuffer();
          this.texMoon = loadTex(gl, "./assets/moon.jpg", () => { this.moonReady = 1; }, true);
          this.moonReady = 0;
        } catch (err) {
          console.warn("[world] sharp pass unavailable", err);
          this.pSharp = null;
        }
      } catch (err) {
        console.warn("[world] WebGL unavailable", err);
        this.ok = false;
      }
      this._resize = this.resize.bind(this);
      window.addEventListener("resize", this._resize);
      this.resize();
      this._loop = this.loop.bind(this);
      this._visible = true;
      document.addEventListener("visibilitychange", () => {
        this._visible = !document.hidden;
        // one loop only: the frame asked for before hiding is still waiting, a second one beside it would
        // draw the whole world twice after every return to the app
        cancelAnimationFrame(this._raf);
        if (this._visible) this._raf = requestAnimationFrame(this._loop);
      });
      this._raf = requestAnimationFrame(this._loop);
    }

    _beginGlobe() {
      if (!this._globeJobs) this._globeJobs = { cosmos: begin(this.gl, COSMOS_FRAG), globe: begin(this.gl, GLOBE_FRAG) };
      return this._globeJobs;
    }
    ensureGlobe() {
      if (this.pGlobe || !this.ok) return;
      const gl = this.gl;
      const jobs = this._beginGlobe();
      this._globeJobs = null;
      // each part may fail on some GPU alone; the intro plays with whatever compiled
      try { this.pCosmos = program(gl, jobs.cosmos); } catch (err) { console.warn("[world] cosmos shader failed", err); this.pCosmos = null; }
      try { this.pGlobe = program(gl, jobs.globe); } catch (err) { console.warn("[world] globe shader failed", err); this.pGlobe = null; }
      if (!this.pGlobe) { this.pCosmos = null; return; }
      this.texReady = 0;
      let n = 0;
      const run = (this._globeRun = (this._globeRun || 0) + 1);
      const done = () => { n += 1; if (n === 2 && run === this._globeRun) { this.texReady = 1; this._loadHiRes(); } };
      this.texDay = loadTex(gl, "./assets/earth.jpg", done);
      this.texAux = loadTex(gl, "./assets/earth-aux.jpg", done);
      this._globeTex = [this.texDay, this.texAux];
    }
    // 4K Earth (NASA Blue Marble + Black Marble) streams in while the intro is still in deep space.
    // It is two megabytes: it lets the app itself through first.
    _loadHiRes() {
      if (!this.texReady || !this.intro || this.intro.readyAt == null || this._hiAsked) return;
      this._hiAsked = true;
      const gl = this.gl, run = this._globeRun;
      const max = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 0;
      const c = navigator.connection || {};
      if (max < 4096 || c.saveData || /(^|-)2g|3g/.test(c.effectiveType || "")) return;
      let n = 0;
      const done = () => {
        n += 1;
        if (n < 2 || run !== this._globeRun) return;
        const oldD = this.texDay, oldA = this.texAux;
        this.texDay = day; this.texAux = aux; this.hiRes = true;
        gl.deleteTexture(oldD); gl.deleteTexture(oldA);
      };
      const day = this.streamTex("./assets/earth-4k.jpg", done);
      const aux = this.streamTex("./assets/earth-aux-4k.jpg", done);
    }
    // The flight is over: the Earth's textures (up to ~90 MB of graphics memory with the 4K maps) go away.
    // On a phone that memory is what keeps the page alive; the next flight loads them from the cache.
    _dropGlobe() {
      const gl = this.gl;
      this._globeRun = (this._globeRun || 0) + 1;   // whatever is still on its way is not needed any more
      this.uploads.length = 0;
      (this._globeTex || []).forEach((x) => gl.deleteTexture(x));
      this._globeTex = [];
      [this.pGlobe, this.pCosmos].forEach((p) => p && gl.deleteProgram(p.p));
      this.pGlobe = this.pCosmos = this.texDay = this.texAux = this.detail = null;
      this.texReady = 0; this._hiAsked = false; this.hiRes = false; this._detK = 0;
    }

    // Load a large image without a freeze: decode off the main thread (createImageBitmap),
    // then send it to the GPU in horizontal strips, one strip per frame.
    streamTex(url, onReady) {
      const gl = this.gl, run = this._globeRun;
      const tex = gl.createTexture();
      (this._globeTex = this._globeTex || []).push(tex);
      const fallback = () => {
        if (typeof url !== "string") {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, url);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          setTimeout(() => onReady && onReady(), 0);
          return tex;
        }
        const own = loadTex(gl, url, () => { gl.deleteTexture(tex); onReady && onReady(); });
        this._globeTex.push(own);
        return own;
      };
      if (!window.createImageBitmap || !window.fetch) return fallback();
      const src = typeof url === "string" ? fetch(url).then((r) => r.blob()) : Promise.resolve(url);
      src.then(async (blob) => {
        if (run !== this._globeRun) return;
        const full = await createImageBitmap(blob);
        const W = full.width, H = full.height, step = 256;
        this.uploads.push(() => {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, W, H, 0, gl.RGB, gl.UNSIGNED_BYTE, null);
          // WebGL1: a non-power-of-two texture must clamp, or it samples as black
          const pot = (W & (W - 1)) === 0 && (H & (H - 1)) === 0;
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, pot && typeof url === "string" ? gl.REPEAT : gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        });
        for (let y = 0; y < H; y += step) {
          const strip = await createImageBitmap(full, 0, y, W, Math.min(step, H - y));
          if (run !== this._globeRun) { strip.close && strip.close(); full.close && full.close(); return; }
          this.uploads.push(() => {
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGB, gl.UNSIGNED_BYTE, strip);
            strip.close && strip.close();
          });
        }
        full.close && full.close();
        this.uploads.push(() => onReady && onReady());
      }).catch((e) => { console.warn("[world] stream", url, e); });
      return tex;
    }

    resize() {
      const dprRaw = window.devicePixelRatio || 1;
      // remembered, not asked for each point of each frame: the question makes the browser lay the page out
      const cw = (this.vw = window.innerWidth), ch = (this.vh = window.innerHeight);
      if (!this.pSharp) {
        const dpr = Math.min(dprRaw, 2);
        const w = Math.max(1, Math.round(cw * dpr * this.quality));
        const h = Math.max(1, Math.round(ch * dpr * this.quality));
        if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
        return;
      }
      // canvas at native resolution (up to 3× — iPhone), soft buffer smaller
      const sd = Math.min(dprRaw, 3) * this.sharpQ;
      const W = Math.max(1, Math.round(cw * sd)), H = Math.max(1, Math.round(ch * sd));
      if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
      const globe = this.mode === "globe";
      let k = globe ? Math.min(dprRaw, 3) * this.introQ : Math.min(dprRaw, 2) * this.quality;
      // big screens (laptops, desktops): the intro renders at most ~1.3 Mpx and is upscaled
      if (globe && cw * ch * k * k > 1.3e6) k = Math.sqrt(1.3e6 / (cw * ch));
      const fw = Math.max(1, Math.round(cw * k)), fh = Math.max(1, Math.round(ch * k));
      if (this.fbW !== fw || this.fbH !== fh) {
        const gl = this.gl;
        gl.bindTexture(gl.TEXTURE_2D, this.fbTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.fbTex, 0);
        const okFb = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        if (!okFb) { console.warn("[world] framebuffer incomplete — single pass"); this.pSharp = null; return this.resize(); }
        this.fbW = fw; this.fbH = fh;
      }
    }
    _sharpFrame() {
      const gl = this.gl, P = this.params, p = this.pSharp;
      const world = this.mode !== "globe" || !this.intro;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.useProgram(p.p);
      gl.uniform2f(p.u.uRes, this.canvas.width, this.canvas.height);
      gl.uniform2f(p.u.uSceneRes, this.fbW, this.fbH);
      gl.uniform1f(p.u.uTime, this.time);
      gl.uniform1f(p.u.uSharpOn, world ? 1 : 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.fbTex);
      gl.uniform1i(p.u.uScene, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.texMoon);
      gl.uniform1i(p.u.uMoonTex, 1);
      gl.uniform1f(p.u.uMoonReady, this.moonReady || 0);
      if (world && this._frameU) {
        const f = this._frameU;
        gl.uniform3fv(p.u.uSun, f.sun);
        gl.uniform3fv(p.u.uMoon, f.moon);
        gl.uniform2fv(p.u.uMoonPhase, P.moonPhase);
        gl.uniform1f(p.u.uYaw, this._yaw || 0);
        gl.uniform1f(p.u.uCloudCover, Math.max(P.cloud, P.rain, P.snow, P.shower[1]));
        gl.uniform4fv(p.u.uOrb, this._emit.orb);
        gl.uniform4fv(p.u.uOrbCol, P.orbCol);
        gl.uniform1f(p.u.uOrbGlint, P.orbGlint || 0);
        gl.uniform4fv(p.u.uFly, this._emit.fly);
        gl.uniform3fv(p.u.uFlyCol, P.flyCol);
        gl.uniform4fv(p.u.uFlame, this._emit.flame);
        gl.uniform4fv(p.u.uTint, P.tint);
        gl.uniform1f(p.u.uTilt, P.tilt + P.devTilt);
        gl.uniform1f(p.u.uCamH, P.camH);
        gl.uniform1f(p.u.uPitch, P.pitch + P.devPitch);
        gl.uniform1f(p.u.uFocal, P.focal);
        gl.uniform1f(p.u.uStarK, (1 - Math.max(P.rain, P.snow, P.shower[1])) * STAR_K[P.place] * P.starK);
      gl.uniform1f(p.u.uPlace, P.place);
      gl.uniform1f(p.u.uFire, P.fire);
      gl.uniform1f(p.u.uConifer, P.conifer);
        gl.uniform1f(p.u.uRain, P.rain);
        gl.uniform2fv(p.u.uShower, P.shower);
        gl.uniform1f(p.u.uSnow, P.snow);
        gl.uniform1f(p.u.uWind, P.wind);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // the place around the water: "shore" | "forest" | "yard" | "roof"
    setPlace(kind, opts = {}) {
      const i = Math.max(0, PLACES.indexOf(kind));
      this.params.place = i;
      this.place = PLACES[i];
      // spruce and pine in the north, broadleaf crowns towards the tropics
      const lat = Math.abs(typeof opts.lat === "number" ? opts.lat : this.geo.lat);
      this.params.conifer = clamp((lat - 28) / 26, 0.05, 0.92);
      this.set("fire", kind === "forest" ? 1 : 0);
    }
    // where the water ends, in metres (stones and lilies stay on the water)
    waterEdge() { return PLACE_EDGE[this.params.place] || 1e5; }

    setGeo(geo) {
      if (geo && typeof geo.lat === "number") this.geo = geo;
    }

    sunDirection() {
      const s = solar(new Date(), this.geo.lat, this.geo.lon);
      let elev = s.elev;
      if (this.params.sunOverride != null) elev = this.params.sunOverride;
      let az;
      const SN = window.DSMSensors;
      if (SN && SN.hasCompass && this.params.heading != null) {
        // real compass: the world is north-aligned, the sun stands where it really is
        az = s.az;
      } else {
        // no compass: compose the sun into the frame, keeping its side (east/west) truthful
        const aspect = window.innerWidth / Math.max(1, window.innerHeight);
        const lim = clamp(aspect * 0.16, 0.08, 0.45);
        az = clamp(Math.sin(s.az) * lim, -lim, lim);
      }
      if (this.params.sunAz != null) az = this.params.sunAz;
      const ce = Math.cos(elev);
      return { dir: v3.norm([Math.sin(az) * ce, Math.sin(elev), Math.cos(az) * ce]), elev, raw: s };
    }

    // --- interaction API -------------------------------------------------
    camToWorld(x, z) { const y = this._yaw || 0, c = Math.cos(y), s = Math.sin(y); return [x * c + z * s, -x * s + z * c]; }
    worldToCam(x, z) { const y = this._yaw || 0, c = Math.cos(y), s = Math.sin(y); return [x * c - z * s, x * s + z * c]; }
    /** world-anchored point (lilies, landmarks) → screen */
    worldToScreen(x, y, z) { const q = this.worldToCam(x, z); return this.waterToScreen(q[0], y, q[1]); }
    ripple(x, z, amp = 1) {
      [x, z] = this.camToWorld(x, z);
      this.ripples[this.ripIdx] = [x, z, this.time, amp];
      this.ripIdx = (this.ripIdx + 1) % 8;
    }
    // project a screen point (css px) to water plane coordinates; null if above horizon
    screenToWater(cssX, cssY) {
      const W = this.vw, H = this.vh;
      let ux = (cssX - W / 2) / H;
      let uy = (H / 2 - cssY) / H;
      const t = this.params.tilt + this.params.devTilt;
      const ct = Math.cos(t), st = Math.sin(t);
      [ux, uy] = [ct * ux - st * uy, st * ux + ct * uy];
      const p = this.params.pitch + this.params.devPitch;
      const cp = Math.cos(p), sp = Math.sin(p);
      const fw = [0, -sp, cp], up = [0, cp, sp];
      const F = this.params.focal;
      const rd = v3.norm([fw[0] * F + ux + up[0] * uy, fw[1] * F + up[1] * uy, fw[2] * F + up[2] * uy]);
      if (rd[1] >= -0.002) return null;
      const tt = -this.params.camH / rd[1];
      return [rd[0] * tt, rd[2] * tt];
    }
    waterToScreen(x, y, z) {
      const W = this.vw, H = this.vh;
      const p = this.params.pitch + this.params.devPitch;
      const cp = Math.cos(p), sp = Math.sin(p);
      const fw = [0, -sp, cp], up = [0, cp, sp];
      const d = [x, y - this.params.camH, z];
      const zf = d[0] * fw[0] + d[1] * fw[1] + d[2] * fw[2];
      if (zf <= 0.01) return null;
      const F = this.params.focal;
      const ax = (d[0] / zf) * F;
      const ay = ((d[0] * up[0] + d[1] * up[1] + d[2] * up[2]) / zf) * F;
      const t = -(this.params.tilt + this.params.devTilt);
      const ct = Math.cos(t), st = Math.sin(t);
      const ux = ct * ax - st * ay, uy = st * ax + ct * ay;
      return [W / 2 + ux * H, H / 2 - uy * H];
    }
    horizonY() {
      const p = this.params.pitch + this.params.devPitch;
      return this.vh / 2 - Math.tan(p) * this.params.focal * this.vh;
    }
    set(key, val) {
      if (!(key + "T" in this.params)) { this.params[key] = val; return; }
      this.params[key + "T"] = Array.isArray(val) ? val.slice() : val;
    }
    snap(key, val) {
      this.params[key] = Array.isArray(val) ? val.slice() : val;
      if (key + "T" in this.params) this.params[key + "T"] = Array.isArray(val) ? val.slice() : val;
    }
    resetPractice() {
      this.set("orbCol", [1, 0.86, 0.66, 0]);
      this.params.orbGlint = 0;
      this.set("fly", [0, 1.1, 6, 0]);
      this.set("flame", [0, 0.62, 4.6, 0]);
      this.set("band", [8, 1.2, 0, 0]);
      this.set("bandX", [0, 0, 0, 0]);
      this.set("hum", [0, 7, 0, 6]);
      this.set("tint", [1, 1, 1, 0]);
      this.set("tilt", 0);
      this.set("camH", 1.5);
      this.set("pitch", 0.12);
      this.set("focal", 1.45);
    }
    onFrame(fn) { this.listeners.push(fn); return fn; }
    // a still of the living world (for the "moment" card): copied right after a frame is drawn,
    // while the drawing buffer still holds it (no preserveDrawingBuffer needed)
    grab() {
      if (!this.ok) return Promise.resolve(null);
      return new Promise((resolve) => { (this._grabs = this._grabs || []).push(resolve); });
    }
    _flushGrabs() {
      const list = this._grabs;
      this._grabs = [];
      let cv = null;
      try {
        cv = document.createElement("canvas");
        cv.width = this.canvas.width; cv.height = this.canvas.height;
        cv.getContext("2d").drawImage(this.canvas, 0, 0);
      } catch (_) { cv = null; }
      list.forEach((r) => r(cv));
    }
    // an eyes-closed practice under a fully black screen: the frame clock runs, the GPU rests
    sleep(on) { this._asleep = Boolean(on); }
    offFrame(fn) { this.listeners = this.listeners.filter((f) => f !== fn); }

    // --- intro: the field → the universe → the Earth → here ------------------
    // opts.full: the long version (first launch); otherwise a shorter one.
    playIntro(opts = {}) {
      this.ensureGlobe();
      if (!this.pGlobe) return Promise.resolve();
      return new Promise((resolve) => {
        const s = solar(new Date());
        this.intro = {
          start: this.time,
          stage: this.pCosmos ? "cosmos" : "globe",
          short: !opts.full,          // repeat launch: field → point → Earth in ~10 s
          gk: opts.full ? 1 : 0.36,   // time scale of the descent to the Earth
          flight: 0,
          spin: 0,
          phase: "spin",
          geoAt: null,
          readyAt: opts.waitReady ? null : 0,
          resolve,
          onStage: opts.onStage || (() => {}),
          sun: dirFromLatLon(s.subLat, s.subLon),
          lonOffset: 160 + Math.random() * 60,
          gStart: this.pCosmos ? null : this.time,
          warm: 0,
        };
        this.mode = "globe";
        // a remembered place can start streaming its sharp imagery right away
        if (this.geo && !this.geo.approx && this.geo.source !== "default") this.loadDetail(this.geo.lat, this.geo.lon);
      });
    }
    introGeoReady() {
      if (!this.intro) return;
      if (this.geo && !this.geo.approx) this.loadDetail(this.geo.lat, this.geo.lon);
      const se = solar(new Date(), this.geo.lat, this.geo.lon).elev;
      this.intro.night = clamp((-se + 0.02) / 0.2, 0, 1);
      if (!this.intro.geoAt) this.intro.geoAt = this.time;
    }
    // the app behind the intro has loaded: the descent may finish
    introAppReady() {
      if (this.intro && this.intro.readyAt == null) this.intro.readyAt = this.time;
      this._loadHiRes();
    }
    skipIntro() {
      if (!this.intro) return;
      const r = this.intro.resolve;
      this.intro = null;
      this._dropGlobe();
      this.mode = "world";
      this.params.reveal = 0;
      this.params.revealT = 1;
      r && r();
    }

    _cosmosFrame(dt) {
      const I = this.intro;
      const gl = this.gl;
      // timeline in "full" seconds; the short version runs the same story faster and skips the galaxy and the Sun
      const SHORT = [[0, 0], [3.2, 7.5], [4.2, 9], [4.9, 14.6], [5.9, 15.9]];
      const mapT = (x) => {
        if (!I.short) return x;
        for (let i = 1; i < SHORT.length; i++) {
          const [a0, b0] = SHORT[i - 1], [a1, b1] = SHORT[i];
          if (x <= a1) return b0 + ((x - a0) / (a1 - a0)) * (b1 - b0);
        }
        return 15.9 + (x - 5.9);
      };
      const rt = this.time - I.start;
      const tc = mapT(rt);
      const dtc = tc - mapT(Math.max(0, rt - dt));
      const sm = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
      const field = sm(0.2, 2.2, tc) * (1 - sm(7.6, 8.6, tc));
      const collapse = sm(4.6, 7.3, tc);
      const bloom = clamp((tc - 7.0) / 1.6, 0, 1);
      const space = sm(7.5, 10.0, tc);
      if (tc > 7.5) {
        const speed = tc < 11 ? lerp(7, 1.2, sm(7.5, 11, tc)) : lerp(1.2, 0.5, sm(12, 15, tc));
        I.flight += Math.min(dtc, dt * 2) * speed;
      }
      if (collapse > 0.97 && !I.pointed) { I.pointed = true; I.onStage("point"); }
      if (tc > 7.5 && !I.opened) { I.opened = true; I.onStage("universe"); }
      const g = sm(9.2, 13.4, tc);
      const gal = [lerp(0.06, -0.95, g * g), lerp(0.10, 0.34, g), lerp(0.10, 1.1, g * g), I.short ? 0 : sm(9.2, 10.4, tc) * (1 - sm(12.6, 13.4, tc))];
      const su = sm(12.4, 15.2, tc);
      const sun = [lerp(0.12, 1.25, su * su), lerp(-0.04, -0.22, su), lerp(0.008, 0.05, su * su), I.short ? 0 : sm(12.4, 13.2, tc) * (1 - sm(14.6, 15.2, tc))];
      const dot = [0, 0, lerp(0.0025, 0.011, sm(13.6, 15.8, tc)), sm(13.4, 14.6, tc)];
      // you stay a small light ahead; when the Earth appears you merge into it
      const selfK = sm(6.6, 7.6, tc) * (1 - sm(14.2, 15.2, tc));
      const self = [0, lerp(0, dot[1], 1), lerp(0.004, 0.0025, sm(13, 15, tc)), selfK];
      const alpha = 1 - sm(14.6, 15.9, tc);
      // the globe takes over underneath
      if (tc >= 14.6 && I.gStart == null) { I.gStart = this.time; I.onStage("earth"); }
      if (I.gStart != null) this._globeFrame(dt);
      if (!this.intro) return; // skipped meanwhile
      if (alpha <= 0.001) { I.stage = "globe"; return; }
      // warm up the other shaders while nobody can see them (avoids a hitch later)
      if (I.gStart == null && I.warm < 2 && tc > 1) {
        I.warm += 1;
        if (I.warm === 1) this._worldFrame(0);
        else {
          gl.useProgram(this.pGlobe.p);
          gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.texDay);
          gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.texAux);
          gl.uniform1i(this.pGlobe.u.uDay, 0); gl.uniform1i(this.pGlobe.u.uAux, 1);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
      }
      const p = this.pCosmos;
      gl.useProgram(p.p);
      gl.uniform2f(p.u.uRes, this.pSharp ? this.fbW : this.canvas.width, this.pSharp ? this.fbH : this.canvas.height);
      gl.uniform1f(p.u.uTime, this.time - I.start);
      gl.uniform1f(p.u.uField, field);
      gl.uniform1f(p.u.uCollapse, collapse);
      gl.uniform1f(p.u.uBloom, bloom);
      gl.uniform1f(p.u.uSpace, space);
      gl.uniform1f(p.u.uFlight, I.flight);
      gl.uniform4fv(p.u.uGal, gal);
      gl.uniform4fv(p.u.uSunG, sun);
      gl.uniform4fv(p.u.uDot, dot);
      gl.uniform4fv(p.u.uSelf, self);
      gl.uniform1f(p.u.uAlpha, alpha);
      const blend = I.gStart != null;
      if (blend) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (blend) gl.disable(gl.BLEND);
    }

    _globeFrame(dt) {
      const I = this.intro;
      const gl = this.gl;
      const gk = I.gk || 1;
      const t = (this.time - I.gStart) / gk;
      dt /= gk;
      const geo = this.geo;
      // phase timeline
      let dist, lonCam, latCam, cloudMix = 0, fade = 0, markK = 0;
      const fromSpace = Boolean(this.pCosmos);
      const minSpin = fromSpace ? 4.6 : 2.6;
      // wait for the app behind the curtain (at most ~9 s) and briefly for a precise place.
      // Without one (no permission, a laptop, a refusal) we still descend: into the clouds over
      // wherever the Earth has turned, so the place stays unknown.
      const waitApp = I.readyAt == null && t < 9 ? Infinity : 0;
      const precise = Boolean(geo && !geo.approx && I.geoAt != null);
      const waitGeo = !precise && t < minSpin + 2.5 ? Infinity : 0;
      const geoReadyAt = Math.max(minSpin, waitApp, waitGeo);
      if (I.lon0 == null) I.lon0 = geo.lon + I.lonOffset;   // the spin never jumps when the place arrives
      if (t < geoReadyAt) {
        // free spin, approaching from the pale blue dot
        I.spin += dt * (fromSpace ? lerp(8, 30, clamp((t - 1.5) / 3, 0, 1)) : lerp(55, 32, clamp(t / 4, 0, 1)));
        lonCam = I.lon0 - I.spin;
        latCam = lerp(18, (precise ? geo.lat : 20) * 0.6, clamp(t / 6, 0, 1));
        dist = fromSpace ? 5.2 * Math.pow(70 / 5.2, 1 - ease(t / 4.6)) : lerp(7.5, 5.2, ease(t / 4));
        if (fromSpace && t > 4.6) dist = 5.2 - 0.25 * clamp((t - 4.6) / 6, 0, 1);
        I.lockFrom = { lon: lonCam, lat: latCam, dist, t };
      } else if (I.anon || !precise) {
        I.anon = true;
        const lf = I.lockFrom;
        const u = (t - lf.t);
        // keep turning, slower and slower, and sink into the cloud deck before any coast is readable
        I.spin += dt * 30 * Math.max(0, 1 - u / 3.5);
        lonCam = I.lon0 - I.spin;
        latCam = lerp(lf.lat, 12, ease(u / 3.5));
        dist = lerp(lf.dist, 1.25, Math.pow(ease(u / 3.6), 1.3));
        if (I.phase === "spin") { I.phase = "approach"; I.onStage("approach"); }
        cloudMix = clamp((u - 1.7) / 1.4, 0, 1);
        if (cloudMix > 0 && I.phase === "approach") { I.phase = "clouds"; I.onStage("clouds"); }
        fade = clamp((u - 3.3) / 0.9, 0, 1);
        if (u > 4.3) {
          I.onStage("arrived");
          const r = I.resolve;
          this.intro = null;
          this._dropGlobe();
          this.mode = "world";
          this.params.reveal = 0;
          this.params.revealT = 1;
          r && r();
          return;
        }
      } else {
        const lf = I.lockFrom;
        const u = (t - lf.t);
        const align = ease(u / 3.2);
        // unwrap longitude difference
        let dLon = ((geo.lon - lf.lon) % 360 + 540) % 360 - 180;
        if (dLon > 0) dLon -= 360; // keep spinning the same direction
        lonCam = lf.lon + dLon * align;
        latCam = lerp(lf.lat, geo.lat, align);
        markK = clamp((u - 1.6) / 1.0, 0, 1);
        const zoomU = clamp((u - 2.4) / 3.4, 0, 1);
        dist = lerp(lf.dist, 1.018, Math.pow(ease(zoomU), 1.35));
        if (I.phase === "spin") { I.phase = "approach"; I.onStage("approach"); }
        cloudMix = clamp((u - 5.0) / 1.1, 0, 1);
        if (cloudMix > 0 && I.phase === "approach") { I.phase = "clouds"; I.onStage("clouds"); }
        fade = clamp((u - 6.4) / 0.9, 0, 1);
        if (u > 7.4) {
          I.onStage("arrived");
          const r = I.resolve;
          this.intro = null;
          this._dropGlobe();
          this.mode = "world";
          this.params.reveal = 0;
          this.params.revealT = 1;
          r && r();
          return;
        }
      }
      const camDir = dirFromLatLon(latCam, lonCam);
      const camPos = v3.scale(camDir, dist);
      // look at center when far, tilt towards the horizon at the end
      const nearK = clamp((2.0 - dist) / 1.0, 0, 1);
      const north = v3.norm(v3.sub([0, 1, 0], v3.scale(camDir, camDir[1])));
      const target = v3.mix([0, 0, 0], v3.add(camDir, v3.scale(north, 0.07)), Math.pow(nearK, 3) * 0.95);
      const F = v3.norm(v3.sub(target, camPos));
      let R = v3.norm(v3.cross(F, [0, 1, 0]));
      if (!isFinite(R[0])) R = [1, 0, 0];
      const U = v3.cross(R, F);
      const p = this.pGlobe;
      gl.useProgram(p.p);
      gl.uniform2f(p.u.uRes, this.pSharp ? this.fbW : this.canvas.width, this.pSharp ? this.fbH : this.canvas.height);
      gl.uniform1f(p.u.uTime, this.time);
      gl.uniform3fv(p.u.uCamPos, camPos);
      gl.uniform3fv(p.u.uCamF, F);
      gl.uniform3fv(p.u.uCamR, R);
      gl.uniform3fv(p.u.uCamU, U);
      gl.uniform3fv(p.u.uSun, I.sun);
      gl.uniform3fv(p.u.uMark, dirFromLatLon(geo.lat, geo.lon));
      gl.uniform1f(p.u.uMarkK, markK);
      gl.uniform1f(p.u.uCloudMix, cloudMix);
      gl.uniform1f(p.u.uFade, fade);
      gl.uniform1f(p.u.uNight, I.night || 0);
      gl.uniform1f(p.u.uTexReady, this.texReady || 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.texDay);
      gl.uniform1i(p.u.uDay, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.texAux);
      gl.uniform1i(p.u.uAux, 1);
      const D = this.detail && this.detail.ready ? this.detail : null;
      this._detK = D ? Math.min(1, (this._detK || 0) + dt * 0.8) : 0;
      gl.uniform1f(p.u.uDetK, this._detK);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, D ? D.day : this.texDay);
      gl.uniform1i(p.u.uDet, 2);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, D ? D.night : this.texAux);
      gl.uniform1i(p.u.uDetN, 3);
      if (D) gl.uniform4fv(p.u.uDetBox, D.box);
      gl.activeTexture(gl.TEXTURE0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // Sharp imagery around the place: a 6×6 mosaic of NASA GIBS tiles at zoom 8 (~600 m/px),
    // day (Blue Marble NG) and night (Black Marble). Public domain, CORS-enabled.
    loadDetail(lat, lon) {
      if (!this.ok || !this.pGlobe) return;
      const c = navigator.connection || {};
      if (c.saveData || /(^|-)2g/.test(c.effectiveType || "")) return;
      const z = 8, N = 6, T = 256, n = 1 << z;
      const la = (clamp(lat, -84, 84) * Math.PI) / 180;
      const fx = ((lon + 180) / 360) * n;
      const fy = ((1 - Math.log(Math.tan(Math.PI / 4 + la / 2)) / Math.PI) / 2) * n;
      // more tiles to the north: the camera looks a little towards the horizon
      const x0 = Math.floor(fx - N / 2 + 0.5), y0 = Math.floor(fy) - 4;
      const key = z + "/" + x0 + "/" + y0;
      if (this.detail && this.detail.key === key) return;
      const base = "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/";
      const layers = [
        ["BlueMarble_NextGeneration/default/GoogleMapsCompatible_Level8", "jpeg"],
        ["VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8", "png"],
      ];
      const mercY = (ty) => Math.PI * (1 - (2 * ty) / n);
      const box = [((x0 / n) * 360 - 180) * Math.PI / 180, (((x0 + N) / n) * 360 - 180) * Math.PI / 180, mercY(y0), mercY(y0 + N)];
      const det = { key, box, ready: false };
      this.detail = det;
      const build = (layer, ext) => new Promise((resolve, reject) => {
        const cv = document.createElement("canvas");
        cv.width = cv.height = N * T;
        const ctx = cv.getContext("2d");
        let left = N * N, failed = false;
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => { ctx.drawImage(img, i * T, j * T); if (--left === 0 && !failed) resolve(cv); };
          img.onerror = () => { if (!failed) { failed = true; reject(new Error("tile")); } };
          img.src = `${base}${layer}/${z}/${y0 + j}/${((x0 + i) % n + n) % n}.${ext}`;
        }
      });
      Promise.all(layers.map(([l, e]) => build(l, e))).then(([dayCv, nightCv]) => {
        if (this.detail !== det) return;
        let k = 0;
        const done = () => { if (++k === 2 && this.detail === det) det.ready = true; };
        det.day = this.streamTex(dayCv, done);
        det.night = this.streamTex(nightCv, done);
      }).catch((e) => console.warn("[world] detail tiles", e));
    }

    _worldFrame(dt) {
      const gl = this.gl;
      const P = this.params;
      P.chop = damp(P.chop, P.chopT, 1.2, dt);
      const SN = window.DSMSensors;
      if (SN) {
        SN.step(dt);
        P.devTilt = SN.hasMotion ? -clamp(SN.roll, -0.6, 0.6) * 0.85 : 0;
        P.devPitch = SN.hasMotion ? -clamp(SN.pitch, -0.5, 0.6) : 0;
        if (SN.hasYaw && SN.heading != null) {
          const h = P.heading == null ? SN.heading : P.heading;
          let dh = ((SN.heading - h + 540) % 360) - 180;
          P.heading = h + dh * (1 - Math.exp(-dt * 3));
        }
      }
      P.dim = damp(P.dim, P.dimT, 2.0, dt);
      P.tilt = damp(P.tilt, P.tiltT, 1.5, dt);
      P.camH = damp(P.camH, P.camHT, 0.8, dt);
      P.pitch = damp(P.pitch, P.pitchT, 0.8, dt);
      P.focal = damp(P.focal, P.focalT, 1.1, dt);
      P.reveal = damp(P.reveal, P.revealT, 0.9, dt);
      P.rain = damp(P.rain, P.rainT, 0.6, dt);
      P.snow = damp(P.snow, P.snowT, 0.6, dt);
      P.mist = damp(P.mist, P.mistT, 0.6, dt);
      P.wind = damp(P.wind, P.windT, 0.8, dt);
      P.fire = damp(P.fire, P.fireT, 0.7, dt);
      // storm: irregular flashes (a main stroke and 1–3 return strokes), thunder arrives later
      P.flash *= Math.exp(-dt * 9);
      if (P.storm > 0.5 && P.rain > 0.5) {
        P.nextFlash -= dt;
        if (P.nextFlash <= 0) {
          const strokes = 1 + Math.floor(Math.random() * 3);
          P.flashX = (Math.random() - 0.5) * 1.6;
          const peak = 0.6 + Math.random() * 0.9;
          for (let i = 0; i < strokes; i++) setTimeout(() => { P.flash = Math.max(P.flash, peak * (i ? 0.55 + Math.random() * 0.4 : 1)); }, i * (60 + Math.random() * 110));
          const delay = 1.5 + Math.random() * 6;   // distance: ~340 m per second of delay
          if (window.DSMAmbience && window.DSMAmbience.thunder) setTimeout(() => window.DSMAmbience.thunder(1 / (0.6 + delay * 0.25)), delay * 1000);
          P.nextFlash = 7 + Math.random() * 18;
        }
      }
      for (const k of ["orb", "orbCol", "fly", "flame", "band", "bandX", "tint", "hum"]) {
        const a = P[k], b = P[k + "T"];
        const sp = k === "fly" ? 6 : k === "orb" ? 5 : k === "hum" ? 3.5 : 2.2;
        for (let i = 0; i < a.length; i++) a[i] = damp(a[i], b[i], sp, dt);
      }
      const sun = this.sunDirection();
      this._sun = sun;
      let moon;
      const md = P.moonDir;
      // camera yaw: absolute (compass → north-aligned world) or relative (gyro only → turns from where you started)
      if (SN && SN.hasYaw && P.heading != null) {
        if (!SN.hasCompass && this._yaw0 == null) this._yaw0 = P.heading;
        if (SN.hasCompass) this._yaw0 = null;
        this._yaw = ((P.heading - (this._yaw0 || 0)) * Math.PI) / 180;
      } else this._yaw = 0;
      if (md && SN && SN.hasCompass && P.heading != null) {
        const az = md.az;
        const ce = Math.cos(md.alt);
        moon = v3.norm([Math.sin(az) * ce, Math.sin(md.alt), Math.cos(az) * ce]);
      } else {
        const alt = md ? clamp(md.alt, -0.2, 0.13) : 0.1;
        moon = v3.norm([-sun.dir[0] * 0.7 + 0.04, md ? (md.alt > 0 ? Math.max(0.07, Math.sin(alt)) : -0.3) : 0.1, 1]);
      }
      if (P.moonSink > 0) moon = v3.norm([moon[0], moon[1] - P.moonSink * 0.6, moon[2]]);
      const p = this.pWorld;
      gl.useProgram(p.p);
      gl.uniform2f(p.u.uRes, this.pSharp ? this.fbW : this.canvas.width, this.pSharp ? this.fbH : this.canvas.height);
      gl.uniform1f(p.u.uSplit, this.pSharp ? 1 : 0);
      this._frameU = { sun: sun.dir, moon };
      gl.uniform1f(p.u.uTime, this.time);
      gl.uniform3fv(p.u.uSun, sun.dir);
      gl.uniform3fv(p.u.uMoon, moon);
      gl.uniform1f(p.u.uChop, P.chop);
      const flat = new Float32Array(32);
      for (let i = 0; i < 8; i++) flat.set(this.ripples[i], i * 4);
      gl.uniform4fv(p.u.uRip, flat);
      const rot = (v) => { const q = this.camToWorld(v[0], v[2]); return [q[0], v[1], q[1], v[3]]; };
      this._emit = { orb: rot(P.orb), fly: rot(P.fly), flame: rot(P.flame) };
      gl.uniform4fv(p.u.uOrb, this._emit.orb);
      gl.uniform4fv(p.u.uOrbCol, P.orbCol);
      gl.uniform1f(p.u.uOrbGlint, P.orbGlint || 0);
      gl.uniform4fv(p.u.uFly, this._emit.fly);
      gl.uniform3fv(p.u.uFlyCol, P.flyCol);
      gl.uniform4fv(p.u.uFlame, this._emit.flame);
      gl.uniform4fv(p.u.uBand, P.band);
      gl.uniform4fv(p.u.uBandX, P.bandX);
      { const q = this.camToWorld(P.hum[0], P.hum[1]); gl.uniform4f(p.u.uHum, q[0], q[1], P.hum[2], P.hum[3]); }
      gl.uniform4fv(p.u.uTint, P.tint);
      gl.uniform1f(p.u.uDim, P.dim);
      gl.uniform1f(p.u.uTilt, P.tilt + P.devTilt);
      gl.uniform2fv(p.u.uMoonPhase, P.moonPhase);
      gl.uniform1f(p.u.uYaw, this._yaw || 0);
      gl.uniform1f(p.u.uCamH, P.camH);
      gl.uniform1f(p.u.uPitch, P.pitch + P.devPitch);
        gl.uniform1f(p.u.uFocal, P.focal);
      gl.uniform1f(p.u.uReveal, P.reveal);
      gl.uniform1f(p.u.uStarK, (1 - Math.max(P.rain, P.snow, P.shower[1])) * STAR_K[P.place] * P.starK);
      gl.uniform1f(p.u.uPlace, P.place);
      gl.uniform1f(p.u.uFire, P.fire);
      gl.uniform1f(p.u.uConifer, P.conifer);
      gl.uniform1f(p.u.uRain, P.rain);
      gl.uniform1f(p.u.uSnow, P.snow);
      gl.uniform1f(p.u.uMist, P.mist);
      gl.uniform1f(p.u.uWind, P.wind);
      gl.uniform3f(p.u.uFlash, P.flash, P.flashX, 0);
      gl.uniform3fv(p.u.uWords, P.words);
      gl.uniform2fv(p.u.uShower, P.shower);
      gl.uniform4fv(p.u.uShowEye, P.showerEye);
      gl.uniform4fv(p.u.uShowGap, P.showerGap);
      gl.uniform1f(p.u.uCloudCover, Math.max(P.cloud, P.rain, P.snow, P.shower[1]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    daylight() {
      const s = this._sun || this.sunDirection();
      return clamp((s.elev + 0.12) / 0.34, 0, 1);
    }

    // Adaptive quality: a step every second and a half towards a fluid picture.
    // A slow frame is not always a heavy one: in Low Power Mode an iPhone gives every page 30 frames a second
    // however little it draws. So each step down is checked, and if two in a row changed nothing, the
    // sharpness comes back and 30 is accepted as this device's rhythm for now.
    _adapt(now, dt) {
      this.frameMs = lerp(this.frameMs, dt * 1000, 0.05);
      if (!this._qCheck) this._qCheck = now;
      if (now - this._qCheck <= 1500) return;
      this._qCheck = now;
      const prev = this.quality, prevS = this.sharpQ, prevI = this.introQ;
      const ms = this.frameMs;
      const capped = this._cap && ms < this._cap * 1.15;     // the device's own rhythm, nothing to win
      if (this._cap && ms < this._cap * 0.8) this._cap = 0;  // the limit is gone (charger, mode switched off)
      if (this.veiled) { /* drawn rarely on purpose */ }
      else if (this.mode === "globe" && this.intro) {
        // the intro: keep it fluid first, sharp second
        if (ms > 21) this.introQ = Math.max(0.4, this.introQ - 0.08);
        else if (ms < 14.5) this.introQ = Math.min(0.85, this.introQ + 0.04);
        else if (ms < 18 && this.introQ < INTRO_Q()) this.introQ = Math.min(INTRO_Q(), this.introQ + 0.04);
      } else if (ms > 24 && !capped) {
        if (this._upAt && now - this._upAt < 6000) this._upWait = Math.min(80, (this._upWait || 6) * 2); // rose too early
        this._upAt = 0; this._good = 0;
        const T = this._try;
        if (T && ms > T.ms * 0.93 && ms > 30 && ms < 37) T.n += 1;
        else this._try = { ms, n: 0, q: this.quality, s: this.sharpQ };
        if (this._try.n >= 2) {
          this.quality = this._try.q; this.sharpQ = this._try.s;
          this._cap = ms; this._try = null;
        } else if (this._try.n === 1) {            // the check itself: for a moment as light as it gets, a busy GPU cannot miss it
          this.quality = 0.34; this.sharpQ = 0.67;
        } else if (this.quality > 0.34) this.quality = Math.max(0.34, this.quality - 0.08);
        else if (this.sharpQ > 0.67) this.sharpQ = Math.max(0.67, this.sharpQ - 0.11);
      } else if (ms < 15) {
        this._try = null;
        if (this.sharpQ < 1) this.sharpQ = Math.min(1, this.sharpQ + 0.11);
        else if (this.quality < 0.8) this.quality = Math.min(0.8, this.quality + 0.04);
      } else if (ms < 18) {
        // a steady 60: what a busy moment (loading, a hot phone) took away comes back, step by step
        this._try = null;
        this._good = (this._good || 0) + 1;
        if (this._good >= (this._upWait || 6) && (this.sharpQ < 1 || this.quality < WORLD_Q)) {
          if (this.sharpQ < 1) this.sharpQ = Math.min(1, this.sharpQ + 0.11);
          else this.quality = Math.min(WORLD_Q, this.quality + 0.08);
          this._good = 0; this._upAt = now;
        }
      } else this._try = null;
      if (prev !== this.quality || prevS !== this.sharpQ || prevI !== this.introQ) {
        this.resize();
        // the next launch starts from what this device was fluid at, not from a guess
        try { localStorage.setItem("dsm_gfx_v1", [this.quality, this.sharpQ, this.introQ].map((x) => x.toFixed(2)).join(",")); } catch (_) {}
      }
    }

    loop(now) {
      if (!this._visible) return;
      // 120–144 Hz screens: slow water gains nothing from every second frame, the battery does
      if (this._last && now - this._last < 10) { this._raf = requestAnimationFrame(this._loop); return; }
      const dt = clamp((now - (this._last || now)) / 1000, 0.001, 0.1);
      this._last = now;
      this.time += dt;
      this._adapt(now, dt);
      for (const fn of this.listeners) { try { fn(dt, this.time); } catch (e) { console.warn(e); } }
      if (this.ok && this.uploads.length) { try { this.uploads.shift()(); } catch (e) { console.warn(e); } }
      // behind the closed-eyes veil the water barely shows: a few frames a second are enough
      const rest = this.veiled && !(this._grabs && this._grabs.length) && now - (this._drawn || 0) < 120;
      if (this.ok && !rest && !this._asleep) {
        this._drawn = now;
        const gl = this.gl;
        const globe = this.mode === "globe" && this.intro;
        if (this._lastMode !== this.mode) { this._lastMode = this.mode; this.resize(); }
        if (this.pSharp) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
          gl.viewport(0, 0, this.fbW, this.fbH);
        } else gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        if (globe && this.intro.stage === "cosmos") this._cosmosFrame(dt);
        else if (globe) this._globeFrame(dt);
        else this._worldFrame(dt);
        if (this.pSharp) this._sharpFrame();
        if (this._grabs && this._grabs.length) this._flushGrabs();
      }
      this._raf = requestAnimationFrame(this._loop);
    }
  }

  window.DSMWorld = { LivingWorld, solar, dirFromLatLon, ease, clamp, lerp, damp };
})();
