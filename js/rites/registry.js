/* DSM Rites — practices re-imagined as their own living scene ("сюжет").
 * A rite owns the run screen: it builds its UI inside `scr`, drives the world through ctx.W,
 * and calls ctx.finish(completed) when the person is done. Practices without a rite use the
 * generic water engine, so the catalogue can be adapted one practice at a time.
 *
 * The scenes are not loaded with the page (together they weigh more than everything else): FILES says
 * which practice lives in which file, load(id) brings it when it is about to be needed. A new rite =
 * a line here; a changed one = its ?v= raised here. The order is the order of the shore. */
(function () {
  "use strict";
  const FILES = {
    "ciklicheskoe-dyhanie-s-pauzoj": "whm.js?v=563",
    "fiziologicheskij-vzdoh": "sigh.js?v=780",
    "dyhanie-4-7-8": "breath478.js?v=722",
    "tryaska": "tryaska.js?v=563",
    "skanirovanie-tela": "body-scan.js?v=563",
    "kategorii": "kategorii.js?v=610",
    "nazyvanie-emocij": "emotions.js?v=610",
    "gudenie": "gudenie.js?v=563",
    "5-4-3-2-1": "grounding.js?v=610",
    "holod": "holod.js?v=610",
    "progressivnaya-relaksaciya": "pmr.js?v=564",
    "kvadratnoe-dyhanie": "kvadrat.js?v=610",
    "panorama": "panorama.js?v=610",
    "rasfokus": "rasfokus.js?v=610",
    "vydoh-dlinnee": "vydoh.js?v=610",
    "zazemlenie-stopy": "feet.js?v=568",
    "lokalizaciya-zvuka": "lokalizaciya.js?v=610",
    "pole-zvuka": "pole-zvuka.js?v=610",
    "tri-kruga-zvuka": "tri-krugi.js?v=610",
    "serijnye-semyorki": "sevens.js?v=610",
    "drop-anchor": "anchor.js?v=610",
    "otslezhivanie": "otslezhivanie.js?v=610",
    "trataka": "trataka.js?v=610",
    "blizhnij-dalnij": "blizhnij-dalnij.js?v=610",
    "palcevaya-gimnastika": "palcy.js?v=610",
    "krest-ruk": "krest.js?v=610",
    "lenivye-vosmyorki": "vosmyorki.js?v=610",
    "dvuruchnoe-risovanie": "dvuruchnoe.js?v=610",
    "perekryostnye-shagi": "perekryostnye.js?v=610",
    "kogerentnoe-dyhanie": "kogerent.js?v=630",
    "zevok": "zevok.js?v=612",
    "myagkoe-dyhanie": ["myagkoe-text.js?v=631", "myagkoe.js?v=631"],
    "dyhanie-volna": "volna.js?v=632",
    "nadi-shodhana": ["nadi-text.js?v=633", "nadi.js?v=633"],
    "nablyudenie-dyhaniya": ["nablyudenie-text.js?v=640", "nablyudenie.js?v=640"],
    "pauza-posle-vydoha": ["pauza-text.js?v=641", "pauza.js?v=641"],
    "svyaznoe-dyhanie": ["svyaznoe-text.js?v=650", "svyaznoe.js?v=650"],
    "sakkady": ["sakkady-text.js?v=651", "sakkady.js?v=651"],
    "glubokij-otdyh": ["nsdr-text.js?v=660", "nsdr.js?v=660"],
    "utrennij-svet": ["utro-text.js?v=701", "utro.js?v=701"],
    "medlennoe-dvizhenie": ["slow-text.js?v=710", "slow.js?v=710"],
    "uderzhanie-zvuka": ["uzor-text.js?v=711", "uzor.js?v=711"],
    "vizualnaya-fiksaciya": ["fix-text.js?v=720", "fix.js?v=720"],
    "balans": ["heron-text.js?v=721", "heron.js?v=721"],
    "stabilizaciya-vzglyada": ["shell-text.js?v=730", "shell.js?v=730"],
    "dekoncentraciya-vnimaniya": ["rain-text.js?v=730", "rain.js?v=730"],
    "__tishina": "tishina.js?v=610",
    // a minute for a whole chat, and its hour: not practices, opened by the bot's links
    "__lake": ["lake-text.js?v=790", "lake.js?v=790"],
    "__hour": ["lake-text.js?v=790", "lake.js?v=790"],
  };
  const here = (document.currentScript && document.currentScript.src || "").replace(/registry\.js.*$/, "") || "./js/rites/";
  const list = Object.assign({}, FILES);   // which practices have a rite
  const made = {}, jobs = {};
  const urls = (id) => [].concat(FILES[id] || []).map((f) => here + f);
  function script(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => { s.remove(); reject(new Error("rite: " + src)); };
      document.head.appendChild(s);
    });
  }
  window.DSMRites = {
    list, urls,
    register(id, factory) { made[id] = factory; list[id] = list[id] || true; },
    has(id) { return Boolean(list[id]); },
    ready(id) { return Boolean(made[id]); },
    // resolves to true once the rite can be mounted, to false if it could not be fetched (a later call tries again)
    load(id) {
      if (made[id] || !FILES[id]) return Promise.resolve(Boolean(made[id]));
      if (!jobs[id]) {
        jobs[id] = urls(id).reduce((q, u) => q.then(() => script(u)), Promise.resolve())
          .then(() => Boolean(made[id]), (e) => { console.warn(e); return false; })
          .then((ok) => { delete jobs[id]; return ok; });
      }
      return jobs[id];
    },
    mount(id, scr, ctx) { return made[id] ? made[id](scr, ctx) : null; },
  };
})();
