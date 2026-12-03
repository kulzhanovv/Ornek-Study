const fs = require("node:fs");
const path = require("node:path");
const concepts = require("./concepts.json");
const publicDir = path.join(__dirname, "../public/brand");
const outputDir = path.join(__dirname, "../../ornek-brand");
const stylesheet = fs.readFileSync(path.join(__dirname, "preview.css"), "utf8");
const assetCache = new Map();
const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

function asset(id, style, variant = "") {
  const key = id + "-" + style + (variant ? "-" + variant : "");
  if (!assetCache.has(key)) {
    const bytes = fs.readFileSync(path.join(publicDir, "assets", key + ".svg"));
    assetCache.set(key, "data:image/svg+xml;base64," + bytes.toString("base64"));
  }
  return assetCache.get(key);
}

function preview(id, theme, width, height = width, { variant = "", className = "", alt = "", defer = false } = {}) {
  const label = escape(alt);
  const dark = theme === "dark";
  const blue = asset(id, dark ? "blue-dark" : "blue-light", variant);
  return `<img width="${width}" height="${height}" src="${blue}" data-palette="${dark ? "dark" : "light"}" data-variant="${variant}" data-logo="${id}" class="${className}" ${defer ? 'loading="lazy"' : ""} alt="${label}">`;
}

function strip(id, sizes) {
  return `<div class="sizes" tabindex="0" aria-label="Сравнение в натуральном размере"><div class="size-strip">${
    sizes.map(size => `<figure>${preview(id, "light", size, size, { defer: true })}<figcaption>${size} px</figcaption></figure>`).join("")
  }</div></div>`;
}

function conceptCard(concept) {
  const { id, name, type, idea, strength, limit } = concept;
  return `<article class="concept" id="${id}" aria-labelledby="title-${id}">
    <div class="concept-head"><h2 id="title-${id}">${name}</h2><p>${type}${concept.finalist ? " · Финалист" : ""}</p></div>
    <p class="desc">${escape(idea)}</p>
    <div class="applications">
      <div class="art">
        <figure class="tile">${preview(id,"light",96,96,{alt:name + " на светлом фоне"})}<figcaption>Светлый фон</figcaption></figure>
        <figure class="tile dark">${preview(id,"dark",96,96,{alt:name + " на тёмном фоне"})}<figcaption>Тёмный фон</figcaption></figure>
      </div>
      <div class="samples">
        <div class="navbar-sample">${preview(id,"light",130,40,{variant:"nav",alt:"Ornek Study"})}<span>Шапка · светлая</span></div>
        <div class="navbar-sample dark">${preview(id,"dark",130,40,{variant:"nav",alt:"Ornek Study"})}<span>Шапка · тёмная</span></div>
        <div class="formats">
          <figure>${preview(id,"dark",16,16,{variant:"tile"})}<figcaption>Favicon</figcaption></figure>
          <figure>${preview(id,"dark",48,48,{variant:"tile"})}<figcaption>App icon</figcaption></figure>
          <figure>${preview(id,"light",48,48,{variant:"tile",className:"avatar"})}<figcaption>Аватар</figcaption></figure>
          <button class="favicon-button" type="button" data-favicon="${id}" aria-pressed="${id === "shift"}">Примерить favicon</button>
        </div>
      </div>
    </div>
    <div class="scale"><h3>Размеры знака</h3>${strip(id,[16,24,32,48,64,128])}
      <details><summary>Посмотреть 256 и 512 px</summary>${strip(id,[256,512])}</details>
    </div>
    <p class="note"><strong>Сильная сторона.</strong> ${escape(strength)} <strong>Ограничение.</strong> ${escape(limit)}</p>
    <a class="download" href="${asset(id,"transparent")}" download="ornek-${id}.svg">Скачать знак SVG</a>
  </article>`;
}

const modes = ["blue-light", "blue-dark", "mono-light", "mono-dark"];
const assets = Object.fromEntries(concepts.map(({id}) => [id, Object.fromEntries(modes.flatMap(style =>
  ["","tile","nav"].map(variant => [[style, variant].filter(Boolean).join("-"), asset(id,style,variant)])
))]));
const names = Object.fromEntries(concepts.map(({ id, name }) => [id, name]));
const runtime = `const assets = ${JSON.stringify(assets)};
const names = ${JSON.stringify(names)};
let color = "blue";
let currentFavicon = "shift";
const modeButtons = [...document.querySelectorAll("[data-mode]")];
const iconButtons = [...document.querySelectorAll("[data-favicon]")];
function applyFavicon() {
  if (!currentFavicon) return;
  document.getElementById("tab-icon").href = assets[currentFavicon][color + "-dark-tile"];
  document.getElementById("favicon-status").textContent = "Favicon вкладки · " + names[currentFavicon];
}
for (const button of modeButtons) button.addEventListener("click", () => {
  color = button.dataset.mode;
  for (const item of modeButtons) item.setAttribute("aria-pressed", String(item === button));
  for (const img of document.querySelectorAll("img[data-logo]")) {
    const key = [color, img.dataset.palette, img.dataset.variant].filter(Boolean).join("-");
    img.src = assets[img.dataset.logo][key];
  }
  applyFavicon();
});
for (const button of iconButtons) button.addEventListener("click", () => {
  currentFavicon = button.dataset.favicon;
  for (const item of iconButtons) item.setAttribute("aria-pressed", String(item === button));
  applyFavicon();
});`;

function render(portable) {
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Ornek Study · Сравнение логотипов</title>
<link id="tab-icon" rel="icon" href="${asset("shift","blue-dark","tile")}">
<style>${stylesheet}</style>
</head>
<body>
<header><div class="wrap top">${portable ? '<strong>Ornek Study</strong>' : '<a href="/">Ornek Study</a>'}<span>Сравнение логотипов</span></div></header>
<main class="wrap">
  <section class="intro" aria-labelledby="title">
    <h1 id="title">Пять знаков для Ornek Study</h1>
    <p>Сравни цвет и монохром, размеры и посадку рядом с названием. Кнопка $Примерить favicon» меняет значок этой вкладки.</p>
  </section>
  <div class="toolbar">
    <div role="group" aria-label="Цвет знаков">
      <button type="button" data-mode="blue" aria-pressed="true">Фирменные цвета</button>
      <button type="button" data-mode="mono" aria-pressed="false">Монохром</button>
    </div>
    <p role="status" id="favicon-status">Favicon вкладки · Сдвиг</p>
  </div>
  <nav class="gallery" aria-label="Пять вариантов">
    ${concepts.map(({id,name}) => `<a href="#${id}">${preview(id,"light",72)}<span>${name}</span></a>`).join("")}
  </nav>
  <p class="recommendation"><strong>Финалисты — $Сдвиг» и $Узел».</strong> Первый уверенно читается в 16 px, второй выделяется негативным пространством в шапке и аватарке.</p>
  ${concepts.map(conceptCard).join("\n")}
</main>
<footer class="wrap">Ornek Study · Локальная галерея</footer>
<script>${runtime}</script>
</body>
</html>`;
}

fs.writeFileSync(path.join(publicDir, "index.html"), render(false));
fs.writeFileSync(path.join(outputDir, "index.html"), render(true));
