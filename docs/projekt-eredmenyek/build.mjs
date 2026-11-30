// TechALARM – „Mi készült eddig?" A4 infografika / checklist (PDF + PNG).   node build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "/opt/node-tools/node_modules/playwright/index.mjs";
import { fileURLToPath } from "node:url";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const b64 = (p) => readFileSync(here(p)).toString("base64");
const img = (p, type) => `data:${type};base64,${b64(p)}`;
const svgUri = (p) => `data:image/svg+xml;base64,${b64(p)}`;

const fonts = `
@font-face{font-family:"Inter";font-weight:100 900;src:url(data:font/woff2;base64,${b64("../../promo-video/public/fonts/inter-latin-wght-normal.woff2")}) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215;}
@font-face{font-family:"Inter";font-weight:100 900;src:url(data:font/woff2;base64,${b64("../../promo-video/public/fonts/inter-latin-ext-wght-normal.woff2")}) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113;}`;

const tick = `<svg class="cb" viewBox="0 0 16 16"><rect width="16" height="16" rx="4" fill="#16a34a"/><path d="M4 8.4l2.7 2.7L12 5.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const open = `<svg class="cb" viewBox="0 0 16 16"><rect x="1" y="1" width="14" height="14" rx="3.5" fill="#fff" stroke="#f97316" stroke-width="2"/></svg>`;

const li = (title, meta = "", tag = "") =>
  `<li>${tick}<div><b>${title}</b>${tag ? ` <span class="tag">${tag}</span>` : ""}${meta ? `<small>${meta}</small>` : ""}</div></li>`;

const css = `${fonts}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:210mm;height:297mm}
body{font-family:"Inter",system-ui,sans-serif;font-size:7.6pt;line-height:1.3;color:#0f172a;background:#f4f8ff;-webkit-print-color-adjust:exact;print-color-adjust:exact;overflow:hidden;position:relative}
.page{position:absolute;inset:0;padding:0 0 0}
header{height:31mm;background:linear-gradient(120deg,#0b1a4d 0%,#172554 45%,#1d4ed8 100%);color:#fff;padding:5.5mm 11mm 0;position:relative;overflow:hidden}
header:after{content:"";position:absolute;right:-18mm;top:-22mm;width:80mm;height:80mm;border-radius:50%;background:radial-gradient(circle,#60a5fa55,#60a5fa00 68%)}
.brand{display:flex;align-items:center;gap:4mm;position:relative;z-index:1}
.brand img{height:19mm}
.brand h1{font-size:24pt;font-weight:900;letter-spacing:-.035em;line-height:1}
.brand h1 span{color:#93c5fd}
.brand p{margin-top:2mm;font-size:8.6pt;color:#bfdbfe;font-weight:500;max-width:128mm}
.date{position:absolute;right:11mm;top:8mm;z-index:1;text-align:right;font-size:7pt;color:#bfdbfe;line-height:1.35}
.date b{display:block;color:#fff;font-size:8.6pt}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:3.5mm;margin:-7mm 11mm 0;position:relative;z-index:2}
.stat{background:#fff;border-radius:3.2mm;padding:2.6mm 3mm 2.4mm;box-shadow:0 1.2mm 3mm #1e3a8a26;border-top:1.2mm solid var(--c)}
.stat b{display:block;font-size:25pt;font-weight:900;letter-spacing:-.04em;line-height:1;color:var(--c)}
.stat span{display:block;margin-top:.8mm;font-size:7.4pt;font-weight:800;color:#172554}
.stat small{display:block;font-size:6.4pt;color:#64748b;font-weight:500;line-height:1.25}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin:3.4mm 11mm 0}
.col{display:flex;flex-direction:column;gap:3mm}
section{background:#fff;border:.25mm solid #cfe0fb;border-radius:3.2mm;padding:2.6mm 3.2mm 2.4mm}
h2{display:flex;align-items:center;gap:2mm;font-size:9.4pt;font-weight:900;letter-spacing:-.015em;color:#172554;margin-bottom:1.8mm}
h2 i{font-style:normal;display:inline-grid;place-items:center;width:5.4mm;height:5.4mm;border-radius:1.6mm;background:#2563eb;color:#fff;font-size:8pt;font-weight:900}
h2 em{margin-left:auto;font-style:normal;font-size:6.6pt;font-weight:800;color:#1d4ed8;background:#dbeafe;border-radius:99px;padding:.3mm 2mm}
ul{list-style:none;display:flex;flex-direction:column;gap:1mm}
li{display:flex;gap:1.9mm;align-items:flex-start}
.cb{flex:none;width:3.5mm;height:3.5mm;margin-top:.25mm}
li b{font-weight:800;color:#0f172a}
li small{display:block;font-size:6.5pt;color:#64748b;font-weight:500;line-height:1.28}
.tag{display:inline-block;font-size:5.8pt;font-weight:800;color:#0f766e;background:#ccfbf1;border-radius:1mm;padding:0 1.1mm;vertical-align:1px;white-space:nowrap}
.tag.src{color:#9a3412;background:#ffedd5}
.tag.vid{color:#1d4ed8;background:#dbeafe}
.thumbs{display:flex;gap:2mm;align-items:flex-end;margin:0 0 2mm}
.thumbs figure{flex:none}
.thumbs img{display:block;border-radius:1mm;box-shadow:0 .5mm 1.6mm #0f172a40;height:25mm;width:auto}
.thumbs figcaption{font-size:5.6pt;color:#64748b;text-align:center;margin-top:.5mm;font-weight:600}
.wide img{width:100%;height:auto;border-radius:1.4mm;box-shadow:0 .6mm 1.8mm #0f172a40;display:block}
.wide{margin-bottom:2mm;position:relative;width:58%;margin-left:auto;margin-right:auto}
.wide .play{position:absolute;left:50%;top:50%;width:9mm;height:9mm;margin:-4.5mm 0 0 -4.5mm;border-radius:50%;background:#ffffffd9;display:grid;place-items:center}
.wide .play:after{content:"";border-left:3mm solid #1d4ed8;border-top:1.8mm solid transparent;border-bottom:1.8mm solid transparent;margin-left:.8mm}
.wide .len{position:absolute;right:1.4mm;bottom:1.2mm;background:#0f172acc;color:#fff;font-size:6pt;font-weight:800;border-radius:1mm;padding:0 1.3mm}
.group{font-size:6.6pt;font-weight:900;text-transform:uppercase;letter-spacing:.06em;color:#1d4ed8;margin:1.4mm 0 .9mm}
.group:first-of-type{margin-top:0}
.wide-todo{margin:3mm 11mm 0}.wide-todo ul{display:grid;grid-template-columns:1fr 1fr;gap:1.2mm 5mm}.todo{border-color:#fdba74;background:#fff8f0}
.todo h2 i{background:#f97316}
.todo h2 em{color:#9a3412;background:#ffedd5}
.timeline{margin:3.2mm 11mm 0;background:#fff;border:.25mm solid #cfe0fb;border-radius:3.2mm;padding:2.6mm 3.2mm 2.6mm}
.tl{position:relative;display:grid;grid-template-columns:repeat(8,1fr);gap:0;margin-top:3.4mm}
.tl:before{content:"";position:absolute;left:1.5mm;right:1.5mm;top:1.3mm;height:.7mm;background:linear-gradient(90deg,#93c5fd,#2563eb);border-radius:1mm}
.tl div{position:relative;padding-top:3.6mm;padding-right:1.4mm;font-size:6.1pt;line-height:1.25;color:#334155}
.tl div:before{content:"";position:absolute;left:.4mm;top:.2mm;width:2.8mm;height:2.8mm;border-radius:50%;background:#fff;border:.7mm solid #2563eb}
.tl b{display:block;font-weight:900;color:#172554;font-size:6.6pt}
footer{position:absolute;left:11mm;right:11mm;bottom:4mm;display:flex;align-items:center;gap:3mm;font-size:6.4pt;color:#64748b}
footer img{height:11mm;border-radius:1mm;border:.3mm solid #cfe0fb}
footer b{color:#172554}
footer .r{margin-left:auto;text-align:right}
`;

const html = `<!doctype html><html lang="hu"><head><meta charset="utf-8"><title>TechALARM – Mi készült eddig?</title><style>${css}</style></head><body><div class="page">

<header>
  <div class="brand">
    <img src="${svgUri("../../docs/brand/logo-mark.svg")}" alt="">
    <div>
      <h1>Tech<span>ALARM</span> · Mi készült eddig?</h1>
      <p>Checklist a projekt képeiről, videóiról, nyomtatható terveiről és dokumentumairól. A programkód nincs benne.</p>
    </div>
  </div>
  <div class="date"><b>2026. okt. 11 – nov. 30.</b>7 hét · hibabejelentő a<br>MSZC Gépészeti Technikumnak</div>
</header>

<div class="stats">
  <div class="stat" style="--c:#2563eb"><b>19</b><span>kép és grafika</span><small>logó, ábra, QR, illusztráció</small></div>
  <div class="stat" style="--c:#7c3aed"><b>6</b><span>nyomtatási terv</span><small>3 A4 plakát, 2 nagy plakát, roll-up</small></div>
  <div class="stat" style="--c:#0891b2"><b>3</b><span>videó</span><small>30 mp · ~47 mp · 2 perc</small></div>
  <div class="stat" style="--c:#16a34a"><b>13</b><span>dokumentum</span><small>kérdőív, adatvédelem, összefoglaló</small></div>
</div>

<div class="cols">

<div class="col">
  <section>
    <h2><i>▶</i>Videók<em>3 / 3</em></h2>
    <div class="wide"><img src="${img("kepek/brag.jpg", "image/jpeg")}" alt=""><span class="play"></span><span class="len">2:00 · 1080p · 30 fps</span></div>
    <ul>
      ${li("Bemutatóvideó, 2 perc", "Hyperframes · zene és hangeffektek · magyar szöveg · QR a zárásban", "MP4 · 21 MB")}
      ${li("Promo, 30 másodperc", "Remotion · eszközök, telefonos bemutató, követés · 1080p · 30 fps", "forrás")}
      ${li("„Sötét óra” 3D jelenet", "folyosó és tanterem, diákok a projektor körül, majd a TechALARM menü és a telefon · ~47 mp", "forrás")}
    </ul>
  </section>

  <section>
    <h2><i>▣</i>Nyomtatható tervek<em>6 / 6</em></h2>
    <div class="thumbs">
      <figure><img src="${img("kepek/a-elromlott-valami.jpg", "image/jpeg")}" alt=""><figcaption>A4 · A</figcaption></figure>
      <figure><img src="${img("kepek/c-nyomon-kovetheto.jpg", "image/jpeg")}" alt=""><figcaption>A4 · C</figcaption></figure>
      <figure><img src="${img("kepek/rollup.jpg", "image/jpeg")}" alt=""><figcaption>roll-up</figcaption></figure>
      <figure><img src="${img("kepek/plakat-16x9-ketto-qr-fullhd.jpg", "image/jpeg")}" alt="" style="height:14mm"><figcaption>16:9 · két QR</figcaption></figure>
    </div>
    <ul>
      ${li("3 db A4 álló plakát", "A „Elromlott valami?” · B „Szólj. Névtelenül.” · C „Nem tűnik el a bejelentésed” · QR-kóddal", "PDF")}
      ${li("Fekvő 16:9 plakát, 160 × 90 cm", "4K és Full HD előnézettel", "PDF + PNG")}
      ${li("Fekvő 16:9 plakát két QR-kóddal", "weboldal + diákkérdőív", "PDF + PNG")}
      ${li("Roll-up, 85 × 200 cm", "860 × 2010 mm ráhagyással, vektoros", "PDF")}
    </ul>
  </section>

</div>

<div class="col">
  <section>
    <h2><i>✎</i>Dokumentumok<em>13 / 13</em></h2>
    <div class="group">Piackutatás · 3</div>
    <ul>
      ${li("Diákkérdőív", "kérdéslista, célok, 5 kutatási kérdés", "MD")}
      ${li("Google Űrlap-szkript", "a kérdőív automatikus létrehozása", "GS")}
      ${li("4 perszóna", "Bence, Lilla, Gábor, Dóra · kitalált szereplők", "MD")}
    </ul>
    <div class="group">Adatvédelem · 8</div>
    <ul>
      ${li("Adatvédelmi áttekintő", "2 oldalas A4, kulcsfogalmak és jogszabályi hivatkozások", "PDF")}
      ${li("Adatkezelési nyilatkozat", "„Adatvédelem és adatbiztonság”, 6 oldal, TA-ADV-001", "PDF · DOCX")}
      ${li("01 Adatkezelési tevékenységek nyilvántartása")}
      ${li("02 Adatvédelmi hatásvizsgálat, küszöbelemzés")}
      ${li("03 Incidens-eljárásrend")}
      ${li("04 Fejlesztői hozzáférés és titoktartás")}
      ${li("05 Adatfeldolgozási megállapodás, vázlat")}
      ${li("06 Adatmentés és visszaállítás", "", "DOCX · MD")}
    </ul>
    <div class="group">Fejlesztés és promóció · 3</div>
    <ul>
      ${li("Szoftverfejlesztői összefoglaló", "9 oldal, 4 folyamatábra, időbecslés", "DOCX")}
      ${li("Promo-eszközök és telepítési lista", "skillek, pluginok, connectorok", "MD")}
      ${li("Videóterv, brief és megosztási szöveg", "rövid poszt és hosszabb leírás", "MD · TXT")}
    </ul>
  </section>


  <section>
    <h2><i>◉</i>Képek és grafikák<em>19 / 19</em></h2>
    <ul>
      ${li("Logócsalád, 4 változat", "eredeti · világos · sötét hátterű · jelvény; vektoros", "SVG + PNG")}
      ${li("5 eszközillusztráció", "szék, asztal, fúrógép, számítógép, projektor", "SVG")}
      ${li("2 QR-kód", "weboldal és diákkérdőív", "SVG")}
      ${li("Weboldal-arculat, 3 db", "favicon, alkalmazásikon, megosztási kép")}
      ${li("4 szoftverábra", "fő folyamat · rétegek · szerepkörök · adatmodell", "SVG + PNG")}
      ${li("Videó poszterkép", "a 2 perces videó nyitóképe", "JPG")}
    </ul>
  </section>
</div>

</div>

  <section class="todo wide-todo">
    <h2><i>!</i>Még hátra<em>nyitott</em></h2>
    <ul>
      <li>${open}<div><b>Plakátok, roll-up, videók szövegének frissítése</b><small>még a „névtelen” bejelentést hirdetik, de a rendszer már regisztrációt kér</small></div></li>
      <li>${open}<div><b>Adatkezelő és adatvédelmi tisztviselő adatai</b><small>a nyilatkozatban és a mellékletekben még helyőrző áll</small></div></li>
      <li>${open}<div><b>Aláírások, jogi átnézés</b><small>a dokumentumok munkaanyagok, az iskola jogásza hagyja jóvá</small></div></li>
      <li>${open}<div><b>Próbanyomat a plakátokból</b><small>színek és QR-olvashatóság ellenőrzése nyomdában</small></div></li>
    </ul>
  </section>

<div class="timeline">
  <h2 style="margin-bottom:0"><i>⏱</i>Mikor mi készült</h2>
  <div class="tl">
    <div><b>okt. 11</b>kérdőív, perszónák</div>
    <div><b>okt. 12</b>promo videók, 3 A4 plakát</div>
    <div><b>okt. 14–15</b>logó, roll-up, 16:9 plakát</div>
    <div><b>okt. 21</b>2 perces videó, két QR-os plakát</div>
    <div><b>nov. 16</b>adatvédelmi áttekintő</div>
    <div><b>nov. 18–23</b>nyilatkozat és 6 melléklet</div>
    <div><b>nov. 25</b>szoftver-összefoglaló, ábrák</div>
    <div><b>nov. 30</b>ez az összesítő</div>
  </div>
</div>

<footer>
  <img src="${svgUri("../promo/plakat/qr.svg")}" alt="">
  <div><b>tech-alarm.vercel.app</b><br>Élő oldal: bejelentés, követés, admin, bemutató.</div>
  <div class="r">A „kész” jelölés a repóban lévő fájlokra vonatkozik.<br>Az első két videó forrásból renderelhető (<b>npm run render</b>).</div>
</footer>

</div></body></html>`;

writeFileSync(here("projekt-eredmenyek-A4.html"), html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2.5 });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: here("projekt-eredmenyek-A4.pdf"), format: "A4", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
await page.screenshot({ path: here("projekt-eredmenyek-A4.png"), fullPage: false });
const p4 = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 3840 / 1123 });
await p4.setContent(html, { waitUntil: "load" });
await p4.evaluate(() => document.fonts.ready);
await p4.screenshot({ path: here("projekt-eredmenyek-A4-4k.png") });
const overflow = await page.evaluate(() => {
  const f = document.querySelector("footer").getBoundingClientRect();
  const t = document.querySelector(".timeline").getBoundingClientRect();
  const cols = [...document.querySelectorAll(".col")].map((c) => c.getBoundingClientRect().bottom);
  return { footerTop: f.top, timelineBottom: t.bottom, colsBottom: cols, bodyH: document.body.scrollHeight };
});
console.log(overflow);
await browser.close();
