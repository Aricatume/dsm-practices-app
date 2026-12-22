#!/usr/bin/env node
/* What a messenger shows for a link. Its robots run no JavaScript and see no ?query, so every
 * language and every practice has a small page of its own:
 *   /<lang>/                the app in that language's words
 *   /<lang>/<practice id>/  one practice; the moment's link is this page with ?m=<code>
 * A person who opens one goes straight on to the app. Also fills the block in index.html and 404.html.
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
  `<title>${esc(o.title)}</title>`,
  `<meta name="description" content="${esc(o.desc)}" />`,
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
${tags(o).join("\n")}
<style>html{background:#0b1220}a{color:#dfe8f2}</style>
<script>${onward(JSON.stringify(up), JSON.stringify(o.practice || ""))}</script>
</head>
<body><noscript><a href="${up}">${esc(o.title)}</a></noscript></body>
</html>
`;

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
      write(`${lang}/${p.id}/index.html`, page(o, "../../")); n++;
    }
    if (lang === "ru") {
      const block = tags({ ...home, at: "" }).map((x) => "  " + x).join("\n");
      write("index.html", read("index.html").replace(/(<!-- link:start[^\n]*\n)[\s\S]*?(  <!-- link:end -->)/, (_, a, b) => `${a}${block}\n${b}`));
    }
  }
  // a link to a page that is not there (a newer practice, a typo) still leads to the water
  const base = new URL(SITE).pathname;
  write("404.html", `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>DSM Practices</title>
<style>html{background:#0b1220}a{color:#dfe8f2}</style>
<script>${onward(JSON.stringify(base), `(location.pathname.slice(${base.length}).match(/^[a-z]{2}\\/([a-z0-9-]+)\\/?$/)||[])[1]`)}</script>
</head>
<body><noscript><a href="${base}">DSM Practices</a></noscript></body>
</html>
`);
  console.log(`${n} pages`);
})();
