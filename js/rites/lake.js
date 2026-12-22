/* «Минута вместе»: a minute of breath for a whole chat (server/src/chats.js).
 * __lake — everyone who pressed the button in the chat breathes by one clock, the server's: the lights rise and sink
 *   together on every phone. A light has no name; those who have already been here today stay on the water, so the
 *   one who comes alone, early or late, is not on an empty lake for long. No network — the same minute with one light.
 * __hour — when to call the chat; opened from the bot's first message there. */
(function () {
  "use strict";
  const TX = window.DSMLakeText;
  const IN = 4400, OUT = 5600, CYCLE = IN + OUT, BREATHS = 6;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1));

  function speech(ctx) {
    const w = TX[ctx.lang] || TX.en;
    const plural = new Intl.PluralRules(TX[ctx.lang] ? ctx.lang : "en");
    const lights = (n) => (w.lights[plural.select(n)] || w.lights.other).replace("{n}", n);
    return { w, l: (key, n) => w[key].replace("{l}", lights(n)) };
  }
  function glow(stops) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(([o, k]) => r.addColorStop(o, k));
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return c;
  }

  window.DSMRites.register("__lake", (scr, ctx) => {
    const { W, SN, AC, AMB, t, esc } = ctx;
    const { w, l } = speech(ctx);
    let alive = true, phase = "shore", offset = 0, lights = [], came = 0, startAt = 0, endAt = 0, half = "", poll = 0, gone = false, heard = false;
    const now = () => Date.now() + offset;

    scr.classList.add("lake");
    scr.insertAdjacentHTML("beforeend", `
      <canvas class="moment-trace" aria-hidden="true"></canvas>
      <div class="layer call-words lake-words"><h1 class="h-air">${esc(w.title)}</h1><p class="p-air">${esc(w.how)}</p><p class="lake-who"></p></div>
      <p class="note layer call-note">${esc(w.safe)}</p>
      <div class="run-foot layer"><div class="row r1"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const cv = $("canvas"), g = cv.getContext("2d"), 
      SPR = glow([[0, "rgba(255,250,228,1)"], [0.07, "rgba(255,240,196,.95)"], [0.16, "rgba(255,206,120,.5)"], [0.42, "rgba(255,176,84,.15)"], [1, "rgba(255,160,70,0)"]]),
      SHADE = glow([[0, "rgba(120,84,40,.75)"], [0.3, "rgba(120,90,50,.32)"], [1, "rgba(120,100,70,0)"]]);
    const title = $("h1"), text = $(".p-air"), who = $(".lake-who"), note = $(".call-note"), row = $(".r1");
    const say = (el, words) => {
      if (el.textContent === words) return;
      el.textContent = words;
      if (words && el.animate) el.animate([{ opacity: 0, transform: "translateY(10px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 900, easing: "ease-out" });
    };

    /* ---------------- the others: a place on the water and whether they breathe right now */
    const me = { s: 0, now: 1, mine: true, u: 0, z: 5, a: 0 };
    function take(r) {
      if (!r || !r.ok) return;
      heard = true;
      gone = Boolean(r.gone);
      const seen = new Map(lights.map((x) => [x.s, x]));
      lights = (r.lights || []).map((x) => {
        const old = seen.get(x.s);
        if (old) { old.now = x.now; return old; }
        const a = (x.s & 0xffff) / 0xffff, b = ((x.s >>> 16) & 0xffff) / 0xffff;
        const z = 5.8 + b * b * 13;
        // the near ones leave the middle to the person's own light
        const side = a < 0.5 ? -1 : 1, off = Math.abs(a - 0.5) * 2, free = z < 9 ? 0.34 : 0;
        return { s: x.s, now: x.now, u: side * (free + off * (0.9 - free)), z, a: 0, born: true };
      });
      if (phase === "shore") say(who, gone ? w.gone : lights.length ? l("here", lights.length) : w.first);
    }
    async function ask(what) {
      const t0 = Date.now();
      const r = await ctx.server(what, { c: ctx.code });
      if (!alive) return null;
      if (r.ok && r.now) offset = r.now - (t0 + Date.now()) / 2;
      take(r);
      return r;
    }
    async function comeIn() {
      came = Date.now();
      const r = await ask("c_in");
      if (r && !r.ok && phase === "shore") say(who, w.first);
      return r;
    }
    comeIn().then((r) => {
      if (!r) return;
      ctx.track("chat_open", { lights: r.ok ? lights.length : -1, fresh: r.fresh ? 1 : 0 });
      if (r.fresh) ctx.track("chat_new", {});
      if (r.back) ctx.track("chat_back", {});
    });
    // new lights come in every few seconds, but not for hours if the phone is left lying on the first screen
    let asked = 0;
    poll = setInterval(() => {
      if (document.hidden || gone || phase === "after" || (asked += 1) > 40) return;
      ask("c_see");
    }, 6000);

    /* ---------------- the minute */
    const stone = (o, fn, delay) => { const el = ctx.stoneEl(o); row.appendChild(el); ctx.liveStone(el, fn, { delay }); return el; };
    stone({ seed: 641, w: 150, h: 84, mineral: "jade", label: w.begin, cls: "main", fs: 17 }, begin, 0.8);
    function begin() {
      if (phase !== "shore") return;
      phase = "minute";
      asked = 0;
      if (Date.now() - came > 20000) comeIn();
      if (AC && AC.acquireWakeLock) try { AC.acquireWakeLock(); } catch (_) {}
      AMB.duck(0.5);
      row.innerHTML = "";
      say(note, ""); say(text, ""); say(who, "");
      say(title, w.wait);
      // one breath in for everybody: the next one by the common clock, with a moment to settle
      startAt = Math.ceil((now() + 2500) / CYCLE) * CYCLE;
      endAt = startAt + BREATHS * CYCLE;
    }
    function turn(next) {
      half = next;
      const inhale = next === "in";
      say(title, t(inhale ? "br.in" : "br.out"));
      SN.haptic(inhale ? "light" : "soft");
      if (ctx.soundOn() && AC && AC.playBreath) AC.playBreath({ inhale, dur: (inhale ? IN : OUT) / 1000, level: 0.42, warmth: 0.65 });
      const beside = lights.filter((x) => x.now).length;
      if (inhale) say(who, beside ? l("with", beside) : "");
      else { const p = W.waterToScreen(0, 0, me.z), q = p && W.screenToWater(p[0], p[1]); if (q) setTimeout(() => alive && W.ripple(q[0], q[1], 0.7), OUT - 300); }
    }
    async function finish() {
      phase = "after";
      calm();
      SN.haptic("success");
      ctx.finished();
      say(title, w.title);
      say(who, "");
      const others = () => lights.length;
      const sum = () => (others() ? l("done", others() + 1) : gone ? "" : w.alone);
      say(text, sum());
      stone({ seed: 911, w: 120, h: 80, mineral: "slate", label: t("nav.home"), cls: "small" }, ctx.home, 0.4);
      if (ctx.invite) stone({ seed: 912, w: 172, h: 100, mineral: "jade", label: t("call.chat"), cls: "big", fs: 16 }, () => { ctx.track("chat_invite", { place: "lake" }); ctx.invite(); }, 0.6);
      if (heard && !gone) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "call-invite lake-hour layer";
        b.textContent = w.hourLink;
        b.addEventListener("click", () => { SN.haptic("light"); ctx.hour(); });
        scr.querySelector(".run-foot").before(b);
      }
      if (!gone) await ask("c_done");
      ctx.track("chat_done", { lights: others() + 1 });
      if (alive) say(text, sum());
    }
    function calm() {
      if (AC && AC.stopBreathGlide) AC.stopBreathGlide();
      if (AC && AC.releaseWakeLock) try { AC.releaseWakeLock(); } catch (_) {}
      AMB.duck(0);
    }

    /* ---------------- the lights */
    let size = "";
    function draw(dt) {
      const vw = scr.clientWidth, vh = scr.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (size !== `${vw}x${vh}`) { size = `${vw}x${vh}`; cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); }
      const c = now(), at = ((c % CYCLE) + CYCLE) % CYCLE;
      const breath = at < IN ? ease(at / IN) : 1 - ease((at - IN) / OUT);
      const F = W.params.focal, day = W.daylight();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, vw, vh);
      const all = [...lights, me].sort((a, b) => b.z - a.z);
      for (const x of all) {
        const on = x.mine ? (phase === "minute" && c >= startAt - 1500 ? 1 : phase === "after" ? 0.55 : 0.3) : x.now ? 0.95 : 0.55;
        x.a += (on - x.a) * Math.min(1, dt * 0.9);
        const wx = (x.u * (vw / vh) * 0.5 * x.z) / F;
        const lively = x.now && !(x.mine && phase !== "minute");
        const h = 0.07 + breath * (lively ? 0.52 : 0.05) + Math.sin(c / 1300 + x.s % 7) * 0.012;
        const p = W.waterToScreen(wx, h, x.z), q = W.waterToScreen(wx, -h, x.z);
        if (!p || !q) continue;
        if (x.born) { x.born = false; W.ripple(wx, x.z, 0.6); }
        const R = Math.max(15, ((x.mine ? 0.36 : 0.3) * F * vh) / x.z) * (0.9 + breath * 0.2);
        // by day light on light would vanish: a little shade of the water under it
        if (day > 0.4) { g.globalCompositeOperation = "multiply"; g.globalAlpha = x.a; g.drawImage(SHADE, p[0] - R * 0.75, p[1] - R * 0.75, R * 1.5, R * 1.5); }
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = x.a * 0.4;
        g.drawImage(SPR, q[0] - R * 0.55 + Math.sin(c / 420 + x.s % 11) * R * 0.05, q[1] - R * 1.3, R * 1.1, R * 2.6);
        g.globalCompositeOperation = day > 0.4 ? "source-over" : "lighter";
        g.globalAlpha = x.a;
        g.drawImage(SPR, p[0] - R, p[1] - R, R * 2, R * 2);
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
      if (phase === "minute" && c >= startAt) {
        if (c >= endAt) { finish(); return; }
        const next = at < IN ? "in" : "out";
        if (next !== half) turn(next);
      }
    }
    const frame = W.onFrame((dt) => { if (alive) draw(dt); });
    return {
      destroy() {
        if (!alive) return;
        alive = false;
        clearInterval(poll);
        W.offFrame(frame);
        if (phase === "minute") { calm(); ctx.track("chat_left", { sec: Math.max(0, Math.round((now() - startAt) / 1000)) }); }
      },
    };
  });

  window.DSMRites.register("__hour", (scr, ctx) => {
    const { SN, t, esc } = ctx;
    const { w } = speech(ctx);
    let alive = true, min = 13 * 60, on = false, busy = false;
    scr.insertAdjacentHTML("beforeend", `
      <div class="layer call-words"><h1 class="h-air">${esc(w.hTitle)}</h1><p class="p-air">${esc(w.hSub)}</p></div>
      <div class="layer lake-time"><label class="call-time lit"><span></span><input type="time" aria-label="${esc(w.hTitle)}"></label></div>
      <p class="note layer call-note">${esc(w.hPrivacy)}</p>
      <div class="run-foot layer"><div class="row r1"></div></div>`);
    const $ = (s) => scr.querySelector(s);
    const text = $(".p-air"), box = $(".lake-time"), inp = $("input"), row = $(".r1");
    const show = () => {
      $(".call-time span").textContent = new Date(2020, 0, 1, 0, min).toLocaleTimeString(ctx.lang, { hour: "numeric", minute: "2-digit" });
      inp.value = `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
    };
    show();
    inp.addEventListener("input", () => { const [h, m] = inp.value.split(":").map(Number); if (inp.value) { min = h * 60 + m; $(".call-time span").textContent = new Date(2020, 0, 1, 0, min).toLocaleTimeString(ctx.lang, { hour: "numeric", minute: "2-digit" }); } });
    inp.addEventListener("blur", show);
    inp.addEventListener("click", () => { try { inp.showPicker(); } catch (_) {} });
    const close = () => { box.remove(); row.innerHTML = ""; const o = $(".lake-off"); if (o) o.remove(); };
    const stone = (o, fn) => { const el = ctx.stoneEl(o); row.appendChild(el); ctx.liveStone(el, fn, { delay: 0.3 }); };
    const toLake = () => stone({ seed: 912, w: 172, h: 100, mineral: "jade", label: w.hNow, cls: "big", fs: 16 }, ctx.lake);
    async function send(what, more) {
      if (busy) return;
      busy = true;
      const r = await ctx.server(what, { c: ctx.code, ...more });
      busy = false;
      if (!alive) return;
      SN.haptic(r.ok && !r.gone ? "success" : "soft");
      if (!r.ok) { text.textContent = r.why === "may" ? w.hMay : t("call.later"); return; }
      if (r.gone) { text.textContent = w.gone; close(); return; }
      if (what === "c_off") { ctx.track("chat_off", {}); text.textContent = w.hStopped; close(); return; }
      ctx.track(r.first ? "chat_on" : "chat_hour", { hour: Math.floor(min / 60) });
      text.textContent = w.hOk.replace("{d}", new Date(r.next).toLocaleString(ctx.lang, { weekday: "long", hour: "numeric", minute: "2-digit" }));
      close();
      toLake();
    }
    stone({ seed: 641, w: 150, h: 84, mineral: "jade", label: w.hGo, cls: "main", fs: 17 }, () => send("c_set", { at: min }));
    ctx.server("c_get", { c: ctx.code }).then((r) => {
      if (!alive || busy || !r.ok) return;
      if (r.gone) { text.textContent = w.gone; close(); return; }
      on = r.on;
      if (!on) return;
      min = r.at;
      show();
      if (!r.may) { text.textContent = w.hMay; inp.disabled = true; row.innerHTML = ""; toLake(); return; }
      const b = document.createElement("button");
      b.type = "button";
      b.className = "call-invite lake-off layer";
      b.textContent = w.hOff;
      b.addEventListener("click", () => send("c_off"));
      box.after(b);
    });
    return { destroy() { alive = false; } };
  });
})();
