#!/usr/bin/env node
/* What a messenger shows for a link. Its robots run no JavaScript and see no ?query, so every
 * language and every practice has a small page of its own:
 *   /<lang>/                the app in that language's words
 *   /<lang>/<practice id>/  one practice; the moment's link is this page with ?m=<code>
 * A person who opens one goes straight on to the app. Also fills the block in index.html and 404.html.
 *
 * The practices people look for in search (tools/search/<lang>.js) have a real page instead: a breathing timer
 * by the same water (js/pace.js, css/pace.css) and honest words about it. A link with ?m=, ?src=, ?utm_source=
 * or ?practice= still goes straight on. All the other practice pages are closed to search engines (noindex):
 * there is nothing on them to read. sitemap.xml lists only the real ones.
 *
 * Run after a change to practice titles/summaries (catalog.core.json, i18n/content.*.json) or to the
 * "brand" / "link.*" words in js/i18n.js:   node tools/build-links.js   (tools/build-core.py goes first) */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, "..");
const SITE = "https://aricatume.github.io/dsm-practices-app/";
const LOCALE = { en: "en_US", ru: "ru_RU", uk: "uk_UA", es: "es_ES", fr: "fr_FR", de: "de_DE", it: "it_IT", pt: "pt_BR", tr: "tr_TR", th: "th_TH", vi: "vi_VN", id: "id_ID", zh: "zh_CN", ja: "ja_JP", ko: "ko_KR" };
// stills of the living world, 1200×630, by the practice's category
const PICTURE = { "тело": "dusk", "нейрогимнастика": "lake", "зрение": "night", "слух": "rain" };

// practices with a page for search, and what their timer can do: seconds [in, hold, out, hold]; beat, min: which one is chosen at first
const SEARCH = {
  "dyhanie-4-7-8": { beats: [[4, 7, 8, 0], [4, 4, 6, 0]], rounds: 4 },
  "kvadratnoe-dyhanie": { beats: [[3, 3, 3, 3], [4, 4, 4, 4], [5, 5, 5, 5], [6, 6, 6, 6]], beat: 1, mins: [2, 5, 10], min: 1 },
  "fiziologicheskij-vzdoh": { beats: [[3, 1.2, 7, 2]], sigh: 1, mins: [1, 3, 5] },
  "kogerentnoe-dyhanie": { beats: [[5, 0, 5, 0], [5.5, 0, 5.5, 0], [6, 0, 6, 0]], beat: 1, mins: [5, 10] },
};
const STUDY = {
  "dyhanie-4-7-8": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9277512/",
  "kvadratnoe-dyhanie": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/",
  "fiziologicheskij-vzdoh": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/",
  "kogerentnoe-dyhanie": "https://www.nature.com/articles/s41598-023-49279-8",
};
const PACE_V = 800; // raise after a change in js/pace.js or css/pace.css
const SEARCH_LANGS = ["en", "es", "pt", "fr", "de", "ru", "vi", "th"];
const WORDS = Object.fromEntries(SEARCH_LANGS.map((l) => [l, require(`./search/${l}.js`)]));

const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// the app's own dictionary, read the way the app reads it
const win = {};
vm.runInNewContext(read("js/i18n.js"), {
  window: win, document: { documentElement: {} }, navigator: {}, Intl,
  localStorage: { getItem: () => null, setItem() {} },
  fetch: async (u) => ({ ok: true, json: async () => JSON.parse(read(u.split("?")[0])) }),
});
const I = win.DSMi18n;

/** whole sentences while they fit, otherwise the first one cut at a word */
function brief(text, lang, max) {
  const parts = [...new Intl.Segmenter(lang, { granularity: "sentence" }).segment(text.replace(/\s+/g, " ").trim())].map((x) => x.segment);
  let out = "";
  for (const p of parts) { if ((out + p).trim().length > max) break; out += p; }
  if (out) return out.trim();
  for (const w of new Intl.Segmenter(lang, { granularity: "word" }).segment(parts[0])) { if ((out + w.segment).length > max) break; out += w.segment; }
  // a clause ends better than a stray word
  const clause = Math.max(...[",", ";", ":", " —", "、", "，", "；"].map((c) => out.lastIndexOf(c)));
  if (clause > max * 0.55) out = out.slice(0, clause);
  return out.replace(/[\s,.;:—–(-]+$/, "") + "…";
}
const tags = (o) => [
  `<title>${esc(o.head || o.title)}</title>`,
  `<meta name="description" content="${esc(o.about || o.desc)}" />`,
  `<meta property="og:type" content="website" />`,
  `<meta property="og:site_name" content="${esc(o.brand)}" />`,
  `<meta property="og:locale" content="${LOCALE[o.lang]}" />`,
  `<meta property="og:title" content="${esc(o.title)}" />`,
  `<meta property="og:description" content="${esc(o.desc)}" />`,
  `<meta property="og:url" content="${SITE}${o.at}" />`,
  `<meta property="og:image" content="${SITE}assets/link/${o.pic}.jpg" />`,
  `<meta property="og:image:type" content="image/jpeg" />`,
  `<meta property="og:image:width" content="1200" />`,
  `<meta property="og:image:height" content="630" />`,
  `<meta name="twitter:card" content="summary_large_image" />`,
];
// utm_referrer keeps the real source for Metrika: after a redirect the referrer would be this page
const onward = (root, practice) => `(function(){var q=new URLSearchParams(location.search),p=${practice};` +
  `if(p&&!q.has("practice"))q.set("practice",p);` +
  `if(document.referrer&&!q.has("utm_referrer"))q.set("utm_referrer",document.referrer);` +
  `q=q.toString();location.replace(${root}+(q?"?"+q:"")+location.hash)})()`;
const page = (o, up) => `<!doctype html>
<html lang="${o.lang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="theme-color" content="#0b1220" />
${tags(o).join("\n")}${o.practice ? '\n<meta name="robots" content="noindex" />' : ""}
<style>html{background:#0b1220}a{color:#dfe8f2}</style>
<script>${onward(JSON.stringify(up), JSON.stringify(o.practice || ""))}</script>
</head>
<body><noscript><a href="${up}">${esc(o.title)}</a></noscript></body>
</html>
`;

/* the page for search. <base> is the app's root, so that the shared scripts find their pictures */
const alternates = (id) => [...SEARCH_LANGS.map((l) => [l, l]), ["x-default", "en"]].map(([h, l]) => [h, `${SITE}${l}/${id}/`]);
function searchPage(o, langName) {
  const W = WORDS[o.lang], u = W.ui, id = o.practice, p = W.p[id], S = SEARCH[id];
  const index = read("index.html"); // the same ?v= as in the app: one copy of each file on the phone
  const src = (f) => { const m = index.match(new RegExp(`${f.replace(/[.]/g, "\\.")}\\?v=\\d+`)); if (!m) throw new Error(`${f} is not in index.html`); return m[0]; };
  const num = (n) => n.toLocaleString(o.lang);
  const fill = (s, n) => s.replace("{n}", num(n));
  const beat = (b) => (S.rounds ? b.slice(0, 3).join("-") : fill(u.sec, b[0]));
  const row = (kind, list) => (list.length < 2 ? "" : `<div class="row" data-kind="${kind}">${list.map((x, i) => `<button type="button" aria-pressed="${i === (S[kind] || 0)}" data-i="${i}">${esc(x)}</button>`).join("")}</div>`);
  const conf = { id, lang: o.lang, ...S, words: Object.fromEntries(["start", "stop", "again", "in", "more", "hold", "out", "rest", "ready", "done", "round", "soundOn", "soundOff"].map((k) => [k, u[k]])) };
  const url = `${SITE}${o.at}`;
  return `<!doctype html>
<html lang="${o.lang}" data-sky="night">
<head>
<meta charset="utf-8" />
<script>${gate(id)}</script>
<base href="../../" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#0b1220" />
${tags(o).join("\n")}
<link rel="canonical" href="${url}" />
${alternates(id).map(([h, l]) => `<link rel="alternate" hreflang="${h}" href="${l}" />`).join("\n")}
<link rel="icon" type="image/svg+xml" href="./icon.svg" />
<link rel="stylesheet" href="./css/pace.css?v=${PACE_V}" />
</head>
<body>
<canvas id="world" aria-hidden="true"></canvas>
<i class="light" aria-hidden="true"></i>
<main>
<section class="water">
<header>
<p class="kick">${esc(u.free)}</p>
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
</header>
<div class="now" aria-live="polite"><b></b><span></span><small></small></div>
<div class="set">
<p class="ready">${esc(u.ready)}</p>
${row("beat", S.beats.map(beat))}
${row("min", (S.mins || []).map((m) => fill(u.min, m)))}
<button type="button" class="stone go">${esc(u.start)}</button>
<button type="button" class="snd">${esc(u.soundOn)}</button>
</div>
</section>
<article>
<h2>${esc(u.how)}</h2>
<ol>
${p.how.map((s) => `<li>${esc(s)}</li>`).join("\n")}
</ol>
<h2>${esc(u.when)}</h2>
<p>${esc(p.when)}</p>
<h2>${esc(u.study)}</h2>
<p>${esc(p.study).replace("{a}", `<a href="${STUDY[id]}" rel="noopener">`).replace("{/a}", "</a>")}</p>
<h2>${esc(u.care)}</h2>
<p>${esc(p.care)}</p>
<h2>${esc(u.faq)}</h2>
${p.faq.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${esc(a)}</p>`).join("\n")}
<h2>${esc(u.app)}</h2>
<p>${esc(u.appText)}</p>
<p><a class="on" href="./?practice=${id}&amp;src=page">${esc(u.appLink)}</a></p>
<h2>${esc(u.more_)}</h2>
<ul>
${Object.keys(SEARCH).filter((x) => x !== id).map((x) => `<li><a href="./${o.lang}/${x}/">${esc(W.p[x].name)}</a></li>`).join("\n")}
</ul>
<footer>
<p>${esc(u.note)}</p>
<nav aria-label="${esc(u.langs)}">${SEARCH_LANGS.filter((l) => l !== o.lang).map((l) => `<a href="./${l}/${id}/" hreflang="${l}" lang="${l}">${esc(langName[l])}</a>`).join(" ")}</nav>
</footer>
</article>
</main>
<script type="application/json" id="pace">${JSON.stringify(conf).replace(/</g, "\\u003c")}</script>
<script defer src="./${src("audio-cue.js")}"></script>
<script defer src="./js/pace.js?v=${PACE_V}" data-metrika="./${src("analytics.js")}" data-scene="./${src("js/scene.js")}" data-place="./${src("js/place.js")}"></script>
</body>
</html>
`;
}
// a shared moment, a labelled post or a practice link goes on to the app as before. An assistant's own label
// (ChatGPT adds utm_source to the links it gives) is a reader who asked a question: the page is for them
const gate = (id) => `(function(){var q=new URLSearchParams(location.search),u=q.get("utm_source");` +
  `if(q.has("m")||q.has("src")||q.has("practice")||(u&&!/chatgpt|openai|perplexity|copilot/i.test(u))){window.gone=1;${onward('"../../"', JSON.stringify(id))}}})()`;
function sitemap() {
  const one = (loc, alt) => `<url><loc>${loc}</loc>${alt.map(([h, l]) => `<xhtml:link rel="alternate" hreflang="${h}" href="${l}"/>`).join("")}</url>`;
  const urls = [one(SITE, [])];
  for (const id of Object.keys(SEARCH)) for (const l of SEARCH_LANGS) urls.push(one(`${SITE}${l}/${id}/`, alternates(id)));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
}

(async () => {
  const cat = JSON.parse(read("catalog.core.json"));
  let n = 0;
  for (const [lang] of I.LANGS) {
    await I.setLang(lang);
    const brand = I.t("brand");
    const home = { lang, brand, title: `${brand}: ${I.t("link.title")}`, desc: I.t("link.desc"), pic: "water", at: `${lang}/` };
    fs.rmSync(path.join(ROOT, lang), { recursive: true, force: true });
    write(`${lang}/index.html`, page(home, "../")); n++;
    for (const p of cat.practices) {
      const title = I.txt("practices", p.id, "title", p.title), sum = I.txt("practices", p.id, "summary", p.summary);
      const o = { lang, brand, practice: p.id, title: `${title} · ${brand}`, desc: `${I.t("link.try")} ${brief(sum, lang, 130)}`, pic: PICTURE[p.category] || "water", at: `${lang}/${p.id}/` };
      const real = SEARCH[p.id] && WORDS[lang] && WORDS[lang].p[p.id];
      if (real) Object.assign(o, { head: real.title, about: real.desc }); // the preview in a chat keeps its words: a "moment" leads here too
      write(`${lang}/${p.id}/index.html`, real ? searchPage(o, Object.fromEntries(I.LANGS)) : page(o, "../../")); n++;
    }
    if (lang === "ru") {
      const block = [...tags({ ...home, at: "" }), `<link rel="canonical" href="${SITE}" />`].map((x) => "  " + x).join("\n");
      write("index.html", read("index.html").replace(/(<!-- link:start[^\n]*\n)[\s\S]*?(  <!-- link:end -->)/, (_, a, b) => `${a}${block}\n${b}`));
    }
  }
  write("sitemap.xml", sitemap());
  // a link to a page that is not there (a newer practice, a typo) still leads to the water
  const base = new URL(SITE).pathname;
  write("404.html", `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Quiet Water</title>
<style>html{background:#0b1220}a{color:#dfe8f2}</style>
<script>${onward(JSON.stringify(base), `(location.pathname.slice(${base.length}).match(/^[a-z]{2}\\/([a-z0-9-]+)\\/?$/)||[])[1]`)}</script>
</head>
<body><noscript><a href="${base}">Quiet Water</a></noscript></body>
</html>
`);
  console.log(`${n} pages`);
})();
