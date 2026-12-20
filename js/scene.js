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
  float s = starField(rd, 140.0, 0.9);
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
      // clouds with slow drift + shadow
      vec2 cuv = tuv + vec2(uTime*0.0016, 0.0);
      float cl = mix(smoothstep(0.5,0.8,fbm(tuv*vec2(18.0,9.0)+uTime*0.01)), texture2D(uAux, cuv).r, uTexReady);
      float clSh = texture2D(uAux, cuv + uSun.xz*0.004).r*uTexReady;
      vec3 surf = day*(0.035 + 1.05*max(ndl,0.0)) + day*vec3(0.25,0.35,0.6)*0.05*(1.0-dayK) * (1.0 - clSh*0.35*dayK);
      vec3 h = normalize(uSun - rd);
      float spec = pow(max(dot(n,h),0.0), 60.0)*ocean*0.9*dayK;
      surf += vec3(1.0,0.92,0.8)*spec;
      // night lights
      float lights = aux.g*uTexReady;
      surf += vec3(1.0,0.72,0.38)*pow(lights,1.6)*1.4*(1.0-dayK)*(1.0-cl*0.8);
      vec3 cloudCol = vec3(1.0)*(0.06 + 1.1*max(ndl+0.05,0.0));
      surf = mix(surf, cloudCol, cl*0.92);
      // fresnel limb
      float fr = pow(1.0 - max(dot(n,-rd),0.0), 3.0);
      surf += atm*fr*0.55*lit;
      // marker of the user's place
      float md = distance(n, uMark);
      float ring = exp(-pow((md - 0.012 - 0.02*fract(uTime*0.6))*160.0,2.0))*(1.0-fract(uTime*0.6));
      surf += (vec3(1.0,0.95,0.8)*exp(-md*md*90000.0)*1.6 + vec3(0.8,0.95,1.0)*ring*0.9)*uMarkK;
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
uniform vec4 uFly;          // pos.xyz, intensity
uniform vec3 uFlyCol;
uniform vec4 uFlame;        // pos.xyz, intensity
uniform vec4 uBand;         // z position, width, intensity, unused
uniform vec4 uTint;         // rgb, amount
uniform float uDim;
uniform float uTilt;
uniform float uCamH;
uniform float uPitch;
uniform float uReveal;      // 0 = white mist, 1 = clear
uniform float uStarK;
uniform float uRain;
uniform float uSnow;
uniform float uMist;
uniform float uWind;

const float PI = 3.14159265;

vec3 skyCol(vec3 rd, bool withClouds){
  float s = uSun.y;
  float over = max(uRain, uSnow*0.85);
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
  col += (1.0-over*0.85)*sunC*(pow(sd, 1600.0)*18.0 + pow(sd, 90.0)*0.45 + pow(sd, 8.0)*0.16) * smoothstep(-0.06, 0.02, s);
  // night: stars + moon
  float nightK = (1.0 - dayK);
  if(nightK > 0.01){
    float st = starField(rd, 170.0, 0.93)*(0.65+0.35*sin(uTime*1.7+rd.x*517.0))*smoothstep(0.0,0.25,rd.y);
    float starK = smoothstep(-0.04, -0.2, s);
    col += vec3(0.9,0.93,1.0)*st*starK*1.6*uStarK;
    col += vec3(0.10,0.12,0.22)*fbm3(rd.xy*5.0+2.0)*starK*exp(-pow(rd.x*1.4-rd.y+0.3,2.0)*3.0)*0.5;
    float md = max(dot(rd, uMoon), 0.0);
    vec3 mr = normalize(cross(vec3(0.0,1.0,0.0), uMoon));
    vec3 mu = cross(uMoon, mr);
    vec2 mp = vec2(dot(rd, mr), dot(rd, mu)) / 0.019;
    float r2m = dot(mp, mp);
    float moonVis = smoothstep(-0.02,-0.15,s) * step(0.0, md);
    if(r2m < 1.0){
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
    col += vec3(0.85,0.88,0.95)*(pow(md, 900.0)*0.4 + pow(md,40.0)*0.08)*glowK*moonVis*step(1.0, r2m);
  }
  // clouds on a high plane
  if(withClouds && rd.y > 0.0){
    vec2 cp = rd.xz/(rd.y+0.08)*1.2 + vec2(uTime*0.006 + uYaw*1.5, uTime*0.002);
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
  vec3 grey = mix(vec3(0.05,0.06,0.08), mix(vec3(0.55,0.58,0.62), vec3(0.80,0.82,0.86), uSnow), dayK);
  col = mix(col, grey*(0.85+0.15*fbm3(rd.xz/(rd.y+0.1)*0.6+uTime*0.02)), over*0.85);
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

vec3 emissive(vec3 ro, vec3 rd, float maxT){
  vec3 add = vec3(0.0);
  float tc;
  if(uOrbCol.w > 0.0){
    float g = glowAlong(ro, rd, uOrb.xyz, uOrb.w, tc);
    if(tc < maxT){
      float core = smoothstep(1.2, 3.6, g);
      vec3 deepC = uOrbCol.rgb*uOrbCol.rgb;
      add += (deepC * g*0.22 + mix(uOrbCol.rgb, vec3(1.0), 0.35) * core*1.5) * uOrbCol.w;
    }
  }
  if(uFly.w > 0.0){
    float g = glowAlong(ro, rd, uFly.xyz, 0.05, tc);
    if(tc < maxT) add += uFlyCol * (g*0.22 + smoothstep(2.0,4.0,g)*1.6) * uFly.w;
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
      add += (vec3(1.0,0.82,0.45)*body*2.2 + vec3(1.0,0.55,0.22)*halo*0.35) * uFlame.w;
    }
  }
  return add;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes)/uRes.y;
  float ct = cos(uTilt), st = sin(uTilt);
  uv = vec2(ct*uv.x - st*uv.y, st*uv.x + ct*uv.y);
  vec3 ro = vec3(0.0, uCamH, 0.0);
  float cp = cos(uPitch), sp = sin(uPitch);
  vec3 fw = vec3(0.0, -sp, cp);
  vec3 up = vec3(0.0, cp, sp);
  vec3 rt = vec3(1.0, 0.0, 0.0);
  vec3 rd = normalize(fw*1.45 + rt*uv.x + up*uv.y);

  vec3 col;
  if(rd.y < -0.0005){
    float t = -ro.y/rd.y;
    vec3 p = ro + rd*t;
    vec3 n = waveNormal(p.xz, t);
    float ndv = max(dot(n, -rd), 0.0);
    float fres = 0.02 + 0.98*pow(1.0 - ndv, 5.0);
    vec3 rr = reflect(rd, n);
    rr.y = abs(rr.y);
    vec3 refl = skyCol(rr, true);
    refl += emissive(p, rr, 100.0);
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
    float clear = 1.0 - max(uRain, uSnow*0.8)*0.9;
    col += vec3(1.0,0.9,0.75) * pow(max(dot(n, hS),0.0), mix(2400.0, 900.0, lowSun)) * mix(2.5, 9.0, lowSun) * sunVis * clear;
    col += vec3(1.0,0.85,0.7) * pow(max(dot(n, hS),0.0), 90.0) * 0.18 * sunVis * clear;
    vec3 hM = normalize(uMoon - rd);
    col += vec3(0.85,0.9,1.0) * (pow(max(dot(n, hM),0.0), 400.0) * 4.0 + pow(max(dot(n, hM),0.0), 60.0)*0.08) * smoothstep(-0.02,-0.15,uSun.y) * (1.0-uRain*0.8) * (0.2+0.8*uMoonPhase.x) * step(0.02, uMoon.y);
    // light from emitters onto the water (diffuse pools)
    if(uOrbCol.w>0.0){ float d=distance(p.xz,uOrb.xz); col += uOrbCol.rgb*uOrbCol.w*0.10/(1.0+d*d*1.2); }
    if(uFlame.w>0.0){ float d=distance(p.xz,uFlame.xz); col += vec3(1.0,0.6,0.3)*uFlame.w*0.12/(1.0+d*d*6.0); }
    // scan band
    if(uBand.z > 0.0){
      float bd = abs(t*rd.z - uBand.x);
      col += vec3(0.65,0.85,1.0) * exp(-bd*bd/(uBand.y*uBand.y)) * uBand.z * 0.35 * (0.6+0.4*n.y);
    }
    // aerial perspective
    float fog = 1.0 - exp(-t*0.018);
    col = mix(col, skyCol(normalize(vec3(rd.x, 0.02, rd.z)), false), fog);
  } else {
    col = skyCol(rd, true);
  }
  col += emissive(ro, rd, 1e5);
  // low mist hugging the water
  float dayK2 = smoothstep(-0.12, 0.22, uSun.y);
  vec3 mistC = mix(vec3(0.10,0.12,0.18), vec3(0.86,0.88,0.90), dayK2);
  float hz = exp(-abs(rd.y)*mix(40.0, 6.0, uMist));
  float mf = hz * (0.55 + 0.45*fbm3(vec2(rd.x/(abs(rd.y)+0.05)*0.3 + uTime*0.03*(0.4+uWind), rd.y*8.0)));
  col = mix(col, mistC, clamp(mf*(0.25 + uMist*0.8), 0.0, 0.92));
  // falling snow: three parallax layers
  if(uSnow > 0.01){
    for(int k=0;k<3;k++){
      float fk = float(k);
      float sc = 4.0 + fk*4.0;
      vec2 q = uv*sc + vec2(uTime*(0.25+uWind*0.6)*(1.0+fk*0.3) + sin(uTime*0.6+fk)*0.3, uTime*(0.9 - fk*0.18));
      vec2 cell = floor(q); vec2 f = fract(q) - 0.5;
      float h = hash12(cell + fk*31.0);
      vec2 o = vec2(hash12(cell+1.3), hash12(cell+2.9)) - 0.5;
      o.x += sin(uTime*1.3 + h*20.0)*0.15;
      float d = length(f - o*0.7);
      float flake = smoothstep(0.10 - fk*0.02, 0.01, d) * step(h, uSnow*0.95);
      col = mix(col, vec3(0.97,0.98,1.0)*mix(0.35,1.0,dayK2), flake*(0.9 - fk*0.2));
    }
  }
  // rain streaks
  if(uRain > 0.01){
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
  gl_FragColor = vec4(col, 1.0);
}`;

  // ---------------------------------------------------------------- helpers
  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error("shader: " + log);
    }
    return sh;
  }
  function program(gl, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, "aPos");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link: " + gl.getProgramInfoLog(p));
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

  function loadTex(gl, url, onReady) {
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
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      onReady && onReady();
    };
    img.src = url;
    return tex;
  }

  // ---------------------------------------------------------------- World class
  class LivingWorld {
    constructor(canvas) {
      this.canvas = canvas;
      this.ok = false;
      this.mode = "world";
      this.t0 = performance.now();
      this.time = 0;
      this.quality = 0.62;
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
        reveal: 1, revealT: 1,
        orb: [0, 1.15, 8.5, 0.35], orbT: [0, 1.15, 8.5, 0.35],
        orbCol: [1, 0.86, 0.66, 0], orbColT: [1, 0.86, 0.66, 0],
        fly: [0, 1.1, 6, 0], flyT: [0, 1.1, 6, 0],
        flyCol: [0.75, 0.95, 1.0],
        flame: [0, 0.62, 4.6, 0], flameT: [0, 0.62, 4.6, 0],
        band: [8, 1.2, 0, 0], bandT: [8, 1.2, 0, 0],
        tint: [1, 1, 1, 0], tintT: [1, 1, 1, 0],
        sunOverride: null,
        devTilt: 0, devPitch: 0, heading: null, moonPhase: [0.5, 1], moonDir: null,
        rain: 0, rainT: 0, snow: 0, snowT: 0, mist: 0.15, mistT: 0.15, wind: 0.3, windT: 0.3,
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
        this.pWorld = program(gl, WORLD_FRAG);
        this.ok = true;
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
        if (this._visible) requestAnimationFrame(this._loop);
      });
      requestAnimationFrame(this._loop);
    }

    ensureGlobe() {
      if (this.pGlobe || !this.ok) return;
      const gl = this.gl;
      try {
        this.pGlobe = program(gl, GLOBE_FRAG);
      } catch (err) {
        console.warn("[world] globe shader failed", err);
        return;
      }
      this.texReady = 0;
      let n = 0;
      const done = () => { n += 1; if (n === 2) this.texReady = 1; };
      this.texDay = loadTex(gl, "./assets/earth.jpg", done);
      this.texAux = loadTex(gl, "./assets/earth-aux.jpg", done);
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(window.innerWidth * dpr * this.quality));
      const h = Math.max(1, Math.round(window.innerHeight * dpr * this.quality));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
    }

    setGeo(geo) {
      if (geo && typeof geo.lat === "number") this.geo = geo;
    }

    sunDirection() {
      const s = solar(new Date(), this.geo.lat, this.geo.lon);
      let elev = s.elev;
      if (this.params.sunOverride != null) elev = this.params.sunOverride;
      let az;
      if (this.params.heading != null) {
        // real compass: the sun stands where it really is relative to where the phone looks
        az = s.az - (this.params.heading * Math.PI) / 180;
      } else {
        // no compass: compose the sun into the frame, keeping its side (east/west) truthful
        const aspect = window.innerWidth / Math.max(1, window.innerHeight);
        const lim = clamp(aspect * 0.16, 0.08, 0.45);
        az = clamp(Math.sin(s.az) * lim, -lim, lim);
      }
      const ce = Math.cos(elev);
      return { dir: v3.norm([Math.sin(az) * ce, Math.sin(elev), Math.cos(az) * ce]), elev, raw: s };
    }

    // --- interaction API -------------------------------------------------
    ripple(x, z, amp = 1) {
      this.ripples[this.ripIdx] = [x, z, this.time, amp];
      this.ripIdx = (this.ripIdx + 1) % 8;
    }
    // project a screen point (css px) to water plane coordinates; null if above horizon
    screenToWater(cssX, cssY) {
      const W = window.innerWidth, H = window.innerHeight;
      let ux = (cssX - W / 2) / H;
      let uy = (H / 2 - cssY) / H;
      const t = this.params.tilt + this.params.devTilt;
      const ct = Math.cos(t), st = Math.sin(t);
      [ux, uy] = [ct * ux - st * uy, st * ux + ct * uy];
      const p = this.params.pitch + this.params.devPitch;
      const cp = Math.cos(p), sp = Math.sin(p);
      const fw = [0, -sp, cp], up = [0, cp, sp];
      const rd = v3.norm([fw[0] * 1.45 + ux + up[0] * uy, fw[1] * 1.45 + up[1] * uy, fw[2] * 1.45 + up[2] * uy]);
      if (rd[1] >= -0.002) return null;
      const tt = -this.params.camH / rd[1];
      return [rd[0] * tt, rd[2] * tt];
    }
    waterToScreen(x, y, z) {
      const W = window.innerWidth, H = window.innerHeight;
      const p = this.params.pitch + this.params.devPitch;
      const cp = Math.cos(p), sp = Math.sin(p);
      const fw = [0, -sp, cp], up = [0, cp, sp];
      const d = [x, y - this.params.camH, z];
      const zf = d[0] * fw[0] + d[1] * fw[1] + d[2] * fw[2];
      if (zf <= 0.01) return null;
      const ax = (d[0] / zf) * 1.45;
      const ay = ((d[0] * up[0] + d[1] * up[1] + d[2] * up[2]) / zf) * 1.45;
      const t = -(this.params.tilt + this.params.devTilt);
      const ct = Math.cos(t), st = Math.sin(t);
      const ux = ct * ax - st * ay, uy = st * ax + ct * ay;
      return [W / 2 + ux * H, H / 2 - uy * H];
    }
    horizonY() {
      const p = this.params.pitch + this.params.devPitch;
      return window.innerHeight / 2 - Math.tan(p) * 1.45 * window.innerHeight;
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
      this.set("fly", [0, 1.1, 6, 0]);
      this.set("flame", [0, 0.62, 4.6, 0]);
      this.set("band", [8, 1.2, 0, 0]);
      this.set("tint", [1, 1, 1, 0]);
      this.set("tilt", 0);
      this.set("camH", 1.5);
      this.set("pitch", 0.12);
    }
    onFrame(fn) { this.listeners.push(fn); return fn; }
    offFrame(fn) { this.listeners = this.listeners.filter((f) => f !== fn); }

    // --- intro: globe approach -----------------------------------------------
    playIntro(opts = {}) {
      this.ensureGlobe();
      if (!this.pGlobe) return Promise.resolve();
      return new Promise((resolve) => {
        const s = solar(new Date());
        this.intro = {
          start: this.time,
          spin: 0,
          phase: "spin",
          geoAt: null,
          resolve,
          onStage: opts.onStage || (() => {}),
          sun: dirFromLatLon(s.subLat, s.subLon),
          lonOffset: 160 + Math.random() * 60,
          lockLon: 0,
          zoomStart: 0,
        };
        this.mode = "globe";
      });
    }
    introGeoReady() {
      if (!this.intro) return;
      const se = solar(new Date(), this.geo.lat, this.geo.lon).elev;
      this.intro.night = clamp((-se + 0.02) / 0.2, 0, 1);
      if (!this.intro.geoAt) this.intro.geoAt = this.time;
    }
    skipIntro() {
      if (!this.intro) return;
      const r = this.intro.resolve;
      this.intro = null;
      this.mode = "world";
      this.params.reveal = 0;
      this.params.revealT = 1;
      r && r();
    }

    _globeFrame(dt) {
      const I = this.intro;
      const gl = this.gl;
      const t = this.time - I.start;
      const geo = this.geo;
      // phase timeline
      let dist, lonCam, latCam, cloudMix = 0, fade = 0, markK = 0;
      const minSpin = 2.6;
      const geoReadyAt = I.geoAt == null ? Infinity : Math.max(I.geoAt - I.start, minSpin);
      if (t < geoReadyAt) {
        // free spin, slowly approaching
        I.spin += dt * lerp(55, 32, clamp(t / 4, 0, 1));
        lonCam = geo.lon + I.lonOffset - I.spin;
        latCam = lerp(18, geo.lat * 0.6, clamp(t / 6, 0, 1));
        dist = lerp(7.5, 5.2, ease(t / 4));
        I.lockFrom = { lon: lonCam, lat: latCam, dist, t };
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
          const r = I.resolve;
          this.intro = null;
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
      const target = v3.mix([0, 0, 0], v3.add(camDir, v3.scale(north, 0.25)), Math.pow(nearK, 3) * 0.95);
      const F = v3.norm(v3.sub(target, camPos));
      let R = v3.norm(v3.cross(F, [0, 1, 0]));
      if (!isFinite(R[0])) R = [1, 0, 0];
      const U = v3.cross(R, F);
      const p = this.pGlobe;
      gl.useProgram(p.p);
      gl.uniform2f(p.u.uRes, this.canvas.width, this.canvas.height);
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
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    _worldFrame(dt) {
      const gl = this.gl;
      const P = this.params;
      P.chop = damp(P.chop, P.chopT, 1.2, dt);
      const SN = window.DSMSensors;
      if (SN) {
        SN.step(dt);
        P.devTilt = SN.hasMotion ? -clamp(SN.roll, -0.6, 0.6) * 0.85 : 0;
        P.devPitch = SN.hasMotion ? clamp(SN.pitch * 0.22, -0.1, 0.16) : 0;
        if (SN.hasCompass && SN.heading != null) {
          const h = P.heading == null ? SN.heading : P.heading;
          let dh = ((SN.heading - h + 540) % 360) - 180;
          P.heading = h + dh * (1 - Math.exp(-dt * 3));
        }
      }
      P.dim = damp(P.dim, P.dimT, 2.0, dt);
      P.tilt = damp(P.tilt, P.tiltT, 1.5, dt);
      P.camH = damp(P.camH, P.camHT, 0.8, dt);
      P.pitch = damp(P.pitch, P.pitchT, 0.8, dt);
      P.reveal = damp(P.reveal, P.revealT, 0.9, dt);
      P.rain = damp(P.rain, P.rainT, 0.6, dt);
      P.snow = damp(P.snow, P.snowT, 0.6, dt);
      P.mist = damp(P.mist, P.mistT, 0.6, dt);
      P.wind = damp(P.wind, P.windT, 0.8, dt);
      for (const k of ["orb", "orbCol", "fly", "flame", "band", "tint"]) {
        const a = P[k], b = P[k + "T"];
        const sp = k === "fly" ? 6 : k === "orb" ? 5 : 2.2;
        for (let i = 0; i < a.length; i++) a[i] = damp(a[i], b[i], sp, dt);
      }
      const sun = this.sunDirection();
      this._sun = sun;
      let moon;
      const md = P.moonDir;
      if (md && P.heading != null) {
        const az = md.az - (P.heading * Math.PI) / 180;
        const ce = Math.cos(md.alt);
        moon = v3.norm([Math.sin(az) * ce, Math.sin(md.alt), Math.cos(az) * ce]);
      } else {
        const alt = md ? clamp(md.alt, -0.2, 0.13) : 0.1;
        moon = v3.norm([-sun.dir[0] * 0.7 + 0.04, md ? (md.alt > 0 ? Math.max(0.07, Math.sin(alt)) : -0.3) : 0.1, 1]);
      }
      const p = this.pWorld;
      gl.useProgram(p.p);
      gl.uniform2f(p.u.uRes, this.canvas.width, this.canvas.height);
      gl.uniform1f(p.u.uTime, this.time);
      gl.uniform3fv(p.u.uSun, sun.dir);
      gl.uniform3fv(p.u.uMoon, moon);
      gl.uniform1f(p.u.uChop, P.chop);
      const flat = new Float32Array(32);
      for (let i = 0; i < 8; i++) flat.set(this.ripples[i], i * 4);
      gl.uniform4fv(p.u.uRip, flat);
      gl.uniform4fv(p.u.uOrb, P.orb);
      gl.uniform4fv(p.u.uOrbCol, P.orbCol);
      gl.uniform4fv(p.u.uFly, P.fly);
      gl.uniform3fv(p.u.uFlyCol, P.flyCol);
      gl.uniform4fv(p.u.uFlame, P.flame);
      gl.uniform4fv(p.u.uBand, P.band);
      gl.uniform4fv(p.u.uTint, P.tint);
      gl.uniform1f(p.u.uDim, P.dim);
      gl.uniform1f(p.u.uTilt, P.tilt + P.devTilt);
      gl.uniform2fv(p.u.uMoonPhase, P.moonPhase);
      gl.uniform1f(p.u.uYaw, P.heading == null ? 0 : (P.heading * Math.PI) / 180);
      gl.uniform1f(p.u.uCamH, P.camH);
      gl.uniform1f(p.u.uPitch, P.pitch + P.devPitch);
      gl.uniform1f(p.u.uReveal, P.reveal);
      gl.uniform1f(p.u.uStarK, 1 - Math.max(P.rain, P.snow));
      gl.uniform1f(p.u.uRain, P.rain);
      gl.uniform1f(p.u.uSnow, P.snow);
      gl.uniform1f(p.u.uMist, P.mist);
      gl.uniform1f(p.u.uWind, P.wind);
      gl.uniform1f(p.u.uCloudCover, Math.max(P.cloud, P.rain, P.snow));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    daylight() {
      const s = this._sun || this.sunDirection();
      return clamp((s.elev + 0.12) / 0.34, 0, 1);
    }

    loop(now) {
      if (!this._visible) return;
      const dt = clamp((now - (this._last || now)) / 1000, 0.001, 0.1);
      this._last = now;
      this.time += dt;
      // adaptive quality
      this.frameMs = lerp(this.frameMs, dt * 1000, 0.05);
      if (!this._qCheck) this._qCheck = now;
      if (now - this._qCheck > 1500) {
        this._qCheck = now;
        const prev = this.quality;
        if (this.frameMs > 24 && this.quality > 0.34) this.quality = Math.max(0.34, this.quality - 0.08);
        else if (this.frameMs < 15 && this.quality < 0.8) this.quality = Math.min(0.8, this.quality + 0.04);
        if (prev !== this.quality) this.resize();
      }
      for (const fn of this.listeners) { try { fn(dt, this.time); } catch (e) { console.warn(e); } }
      if (this.ok) {
        const gl = this.gl;
        gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        if (this.mode === "globe" && this.intro) this._globeFrame(dt);
        else this._worldFrame(dt);
      }
      requestAnimationFrame(this._loop);
    }
  }

  window.DSMWorld = { LivingWorld, solar, dirFromLatLon, ease, clamp, lerp, damp };
})();
