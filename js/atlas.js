/* DSM Atlas — how 106 practices are organised so a person never gets lost.
 *
 * Every practice gets coordinates on several planes (facets):
 *   need     — what it does for you now: calm · energy · focus · ground · release · sleep · eyes · deep
 *   element  — the channel it works through: air (breath) · light (sight) · echo (hearing) ·
 *              earth (body) · water (attention) · grove (movement / neuro)
 *   depth    — 1 spring · 2 stream · 3 river · 4 depth (from catalog level)
 *   time     — morning · day · evening · night suitability (programs + content)
 *   intensity— soft · medium · intense (catalog risk_class)
 *   gate     — catalog unlock (sessions / days of practice), shown as stones under water
 * Personal layer (per device/account, from stored sessions): count, last time, average calming delta,
 * total sessions and days since the first one. Recommendation = need × time × personal efficacy × novelty,
 * with a per-device daily seed so two people (or two days) never see exactly the same shore. */
(function (root) {
  "use strict";
  // search aliases: names people actually type
  const ALIAS = {
    "ciklicheskoe-dyhanie-s-pauzoj": "вим хоф вима хофа хоф wim hof whm",
  };

  const NEEDS = ["calm", "energy", "focus", "ground", "release", "sleep", "eyes", "deep"];
  const ELEMENTS = ["air", "light", "echo", "earth", "water", "grove"];
  const TIMES = ["morning", "day", "evening", "night"];

  const CAT_ELEMENT = { "дыхание": "air", "зрение": "light", "слух": "echo", "тело": "earth", "внимание": "water", "нейрогимнастика": "grove" };

  // Hand-set needs for the core set (what they reliably do), weights 0..1.
  const CORE_NEEDS = {
    "fiziologicheskij-vzdoh": { calm: 1, release: 0.4 },
    "krest-razvyazki": { focus: 1, deep: 0.4 },
    "tryaska": { release: 1, energy: 0.6, calm: 0.3 },
    "kategorii": { ground: 1, focus: 0.5 },
    "nazyvanie-emocij": { calm: 0.9, ground: 0.6 },
    "kvadratnoe-dyhanie": { calm: 0.8, focus: 0.7 },
    "panorama": { calm: 0.6, eyes: 0.6, focus: 0.3 },
    "lokalizaciya-zvuka": { focus: 0.8, ground: 0.4 },
    "dyhanie-4-7-8": { sleep: 1, calm: 0.8 },
    "skanirovanie-tela": { release: 0.8, ground: 0.6, sleep: 0.4 },
    "gudenie": { calm: 0.9, sleep: 0.4 },
    "holod": { calm: 0.7, energy: 0.7 },
    "progressivnaya-relaksaciya": { release: 1, sleep: 0.6 },
    "5-4-3-2-1": { ground: 1, calm: 0.6 },
    "vrashchenie-vnimaniya": { focus: 0.9 },
    "rasfokus": { eyes: 0.8, deep: 0.5 },
    "pole-zvuka": { deep: 0.6, calm: 0.5 },
    "vydoh-dlinnee": { calm: 1, sleep: 0.5 },
    "zazemlenie-stopy": { ground: 1, calm: 0.5 },
    "blizhnij-dalnij": { eyes: 1 },
    "otslezhivanie": { focus: 0.7, eyes: 0.5 },
    "trataka": { focus: 0.8, deep: 0.5 },
    "tri-kruga-zvuka": { deep: 0.6, ground: 0.5 },
    "serijnye-semyorki": { focus: 0.8, calm: 0.4 },
    "drop-anchor": { ground: 1, calm: 0.7 },
    "krest-ruk": { energy: 0.8, focus: 0.6 },
    "palcevaya-gimnastika": { focus: 0.7, energy: 0.3 },
    "perekryostnye-shagi": { energy: 0.9, focus: 0.5 },
    "lenivye-vosmyorki": { eyes: 0.8, focus: 0.3 },
    "dvuruchnoe-risovanie": { focus: 0.8 },
    "ciklicheskoe-dyhanie-s-pauzoj": { energy: 1, deep: 0.5, release: 0.3 },
    "dyhanie-mehami": { energy: 1 },
    "rezkij-vydoh-zhivotom": { energy: 1 },
    "glubokij-otdyh": { sleep: 0.8, release: 0.8 },
    "utrennij-svet": { energy: 0.8, ground: 0.4 },
    "kogerentnoe-dyhanie": { calm: 1, focus: 0.4 },
  };

  const KW = {
    calm: /тревог|паник|успок|тормоз|спокой|стресс|возбужд/g,
    energy: /бодр|энерг|просып|активир|согрева|тонус|разгон/g,
    focus: /внимани|фокус|собран|концентр|удерж/g,
    ground: /заземл|опор|стоп|здесь и сейчас|реальн|тело/g,
    release: /зажим|напряж|мышц|расслаб|отпуска/g,
    sleep: /сон|засып|ноч|сна/g,
    eyes: /глаз|взгляд|экран|зрени|зритель/g,
    deep: /тишин|созерц|осозна|пустот|наблюдател|присутств/g,
  };
  const ACTIVATING = new Set(["ciklicheskoe-dyhanie-s-pauzoj", "dyhanie-mehami", "rezkij-vydoh-zhivotom", "tryaska", "holod", "krest-ruk", "perekryostnye-shagi", "utrennij-svet", "pravostoronnee-dyhanie", "holodnaya-voda", "zhar-i-ochischenie"]);
  const PROGRAM_TIME = { "утро": "morning", "день": "day", "вечер": "evening", "перед-сном": "night" };

  function elementOf(p) {
    if (CAT_ELEMENT[p.category]) return CAT_ELEMENT[p.category];
    const s = `${p.title} ${p.summary || ""}`.toLowerCase();
    if (/дыхан|вдох|выдох/.test(s)) return "air";
    if (/звук|слух|гул|резонанс/.test(s)) return "echo";
    if (/свеч|свет|взгляд|глаз|темнот/.test(s)) return "light";
    if (/тел|холод|жар|стоя|ход|маршрут/.test(s)) return "earth";
    return "water";
  }
  function needsOf(p) {
    const v = {};
    NEEDS.forEach((n) => (v[n] = 0));
    const s = `${p.title} ${p.summary || ""}`.toLowerCase();
    NEEDS.forEach((n) => { const m = s.match(KW[n]); v[n] = Math.min(1, (m ? m.length : 0) * 0.28); });
    const el = elementOf(p);
    const prior = { air: { calm: 0.35 }, light: { eyes: 0.4, focus: 0.2 }, echo: { deep: 0.3, focus: 0.2 }, earth: { ground: 0.35, release: 0.3 }, water: { focus: 0.35, deep: 0.3 }, grove: { focus: 0.4, energy: 0.3 } }[el] || {};
    Object.entries(prior).forEach(([k, w]) => (v[k] = Math.max(v[k], w)));
    if (p.layer === "deep" || p.layer === "extra") v.deep = Math.max(v.deep, 0.45);
    if (CORE_NEEDS[p.id]) { NEEDS.forEach((n) => (v[n] *= 0.35)); Object.entries(CORE_NEEDS[p.id]).forEach(([k, w]) => (v[k] = Math.max(v[k], w))); }
    return v;
  }
  function timesOf(p, programs) {
    const v = { morning: 0.5, day: 0.5, evening: 0.5, night: 0.35 };
    programs.forEach((pr) => {
      const tm = PROGRAM_TIME[pr.id];
      if (tm && pr.steps.some((s) => s.practice_id === p.id)) v[tm] = 1;
    });
    const s = `${p.title} ${p.summary || ""}`.toLowerCase();
    if (/сон|засып|вечер|ноч/.test(s)) { v.night = Math.max(v.night, 0.9); v.evening = Math.max(v.evening, 0.8); v.morning *= 0.5; }
    if (/утр|проснул|бодр/.test(s)) { v.morning = Math.max(v.morning, 0.95); v.night *= 0.3; }
    if (ACTIVATING.has(p.id)) { v.night = 0.05; v.evening = Math.min(v.evening, 0.35); v.morning = Math.max(v.morning, 0.9); }
    return v;
  }
  function intensityOf(p) {
    return p.risk_class === "интенсивная" ? "intense" : p.risk_class === "средняя" ? "medium" : "soft";
  }

  function timeNow(d = new Date()) {
    const h = d.getHours() + d.getMinutes() / 60;
    return h >= 5 && h < 11 ? "morning" : h < 17 ? "day" : h < 21.5 ? "evening" : "night";
  }
  function defaultNeed(tm) { return { morning: "energy", day: "focus", evening: "release", night: "sleep" }[tm]; }

  // small deterministic hash → [0,1)
  function hash01(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 100000) / 100000;
  }
  function deviceSeed() {
    try {
      let s = localStorage.getItem("dsm_seed_v1");
      if (!s) { s = Math.random().toString(36).slice(2, 10); localStorage.setItem("dsm_seed_v1", s); }
      return s;
    } catch (_) { return "x"; }
  }

  class Atlas {
    constructor(catalog) {
      this.catalog = catalog;
      this.items = catalog.practices.map((p) => ({
        p,
        id: p.id,
        element: elementOf(p),
        needs: needsOf(p),
        times: timesOf(p, catalog.programs),
        depth: Math.max(1, Math.min(4, Number(p.level) || 1)),
        intensity: intensityOf(p),
        gate: p.unlock || { tier: "open", min_days: 0, min_sessions: 0 },
        sec: p.total_sec || (p.duration_min || 5) * 60,
      }));
      this.byId = Object.fromEntries(this.items.map((it) => [it.id, it]));
      this.personal = { per: {}, total: 0, days: 0, firstTs: 0, streak: 0, lastTs: 0 };
      this.seed = deviceSeed();
    }

    /* sessions: [{practice_id, completed_at, delta_noise, status}] from storage export */
    setSessions(sessions) {
      const per = {};
      let first = Infinity, last = 0;
      const days = new Set();
      (sessions || []).forEach((s) => {
        const ts = Date.parse(s.completed_at) || 0;
        const d = per[s.practice_id] || (per[s.practice_id] = { count: 0, last: 0, deltaSum: 0, measured: 0 });
        d.count++;
        d.last = Math.max(d.last, ts);
        if (typeof s.delta_noise === "number") { d.deltaSum += s.delta_noise; d.measured++; }
        if (ts) { first = Math.min(first, ts); last = Math.max(last, ts); days.add(new Date(ts).toDateString()); }
      });
      Object.values(per).forEach((d) => (d.avgDelta = d.measured ? d.deltaSum / d.measured : 0));
      // streak of consecutive days ending today/yesterday
      let streak = 0;
      const day = 86400000;
      for (let k = 0; k < 400; k++) {
        const ds = new Date(Date.now() - k * day).toDateString();
        if (days.has(ds)) streak++;
        else if (k > 0) break;
      }
      this.personal = {
        per, total: (sessions || []).length, activeDays: days.size, streak,
        firstTs: first === Infinity ? 0 : first, lastTs: last,
        days: first === Infinity ? 0 : Math.floor((Date.now() - first) / day),
      };
    }

    gateLeft(it) {
      const g = it.gate || {};
      const needS = Math.max(0, (g.min_sessions || 0) - this.personal.total);
      const needD = Math.max(0, (g.min_days || 0) - this.personal.days);
      return { sessions: needS, days: needD, open: needS === 0 && needD === 0 };
    }
    isOpen(it) {
      if (this.gateLeft(it).open) return true;
      try { return (JSON.parse(localStorage.getItem("dsm_opened_v1") || "[]")).includes(it.id); } catch (_) { return false; }
    }
    openConsciously(id) {
      try {
        const a = JSON.parse(localStorage.getItem("dsm_opened_v1") || "[]");
        if (!a.includes(id)) a.push(id);
        localStorage.setItem("dsm_opened_v1", JSON.stringify(a));
      } catch (_) {}
    }

    score(it, need, tm, opts = {}) {
      const per = this.personal.per[it.id];
      const now = Date.now();
      let s = (it.needs[need] || 0) * 3 + (it.times[tm] || 0) * 1.4;
      if (per) {
        s += Math.max(-1, Math.min(1.5, per.avgDelta / 2)); // what has calmed *you*
        const daysSince = (now - per.last) / 86400000;
        if (daysSince < 0.5) s -= 1.2; // just did it
        else s += Math.min(0.6, daysSince / 10); // gentle novelty
        s += Math.min(0.4, per.count * 0.05); // familiarity
      } else s += 0.35; // undiscovered stones glimmer a bit
      if (opts.maxSec && it.sec > opts.maxSec) s -= 1 + (it.sec - opts.maxSec) / 300;
      if (it.depth > 2 && this.personal.total < 10) s -= 0.8;
      if (it.intensity === "intense" && tm === "night") s -= 3;
      s += (hash01(`${this.seed}|${new Date().toDateString()}|${it.id}`) - 0.5) * 0.5;
      return s;
    }

    recommend(need, opts = {}) {
      const tm = opts.time || timeNow();
      need = need || defaultNeed(tm);
      const list = this.items
        .filter((it) => this.isOpen(it) && it.p.practice_mode !== "regime" && (opts.allowLong || it.sec <= 20 * 60))
        .map((it) => ({ it, s: this.score(it, need, tm, opts) }))
        .sort((a, b) => b.s - a.s);
      return list.slice(0, opts.n || 3).map((x) => x.it);
    }

    query({ need, element, depth, mine, q, tm } = {}) {
      tm = tm || timeNow();
      let list = this.items.slice();
      if (element) list = list.filter((it) => it.element === element);
      if (depth) list = list.filter((it) => it.depth === depth);
      if (mine) list = list.filter((it) => this.personal.per[it.id]);
      if (need) list = list.filter((it) => (it.needs[need] || 0) >= 0.45);
      if (q) {
        const qq = q.toLowerCase();
        list = list.filter((it) => `${it.p.title} ${it.p.summary || ""} ${it.titleI18n || ""} ${((it.p.info || {}).historical_names || []).join(" ")} ${ALIAS[it.id] || ""}`.toLowerCase().includes(qq));
      }
      const key = need || defaultNeed(tm);
      return list
        .map((it) => ({ it, open: this.isOpen(it), s: mine ? (this.personal.per[it.id].avgDelta * 2 + this.personal.per[it.id].count * 0.1) : this.score(it, key, tm) }))
        .sort((a, b) => (b.open - a.open) || (b.s - a.s))
        .map((x) => x.it);
    }

    counts() {
      const c = { total: this.items.length, open: 0, touched: Object.keys(this.personal.per).length };
      this.items.forEach((it) => { if (this.isOpen(it)) c.open++; });
      return c;
    }
  }

  root.DSMAtlas = { Atlas, NEEDS, ELEMENTS, TIMES, timeNow, defaultNeed, hash01 };
})(window);
