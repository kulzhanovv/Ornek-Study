const fs = require("node:fs");
const path = require("node:path");
const wordmarks = require("./wordmarks.json");
const local = path.join(__dirname, "../../ornek-wordmark");
const publicDir = path.join(__dirname, "../public/brand");
const css = fs.readFileSync(path.join(__dirname,"wordmarks.css"),"utf8");
const embed = (file) => "data:image/svg+xml;base64," + fs.readFileSync(path.join(local,file)).toString("base64");
const modes = [
  ["color-light", "Светлая тема", ""],
  ["color-dark", "Тёмная тема", "dark"],
  ["mono-light", "Монохром на белом", "mono-light"],
  ["mono-dark", "Монохром на графите", "dark"],
];
const image = (file, attrs) => `<img src="${embed(file)}" ${attrs}>`;
function card({ id, name, desc }) {
  return `<article class="card" id="${id}"><h2>${name}</h2><p>${desc}</p>
  <div class="combination">${modes.map(([key,label,cls]) => `<figure class="sample ${cls}">${image(id+"/wordmark-"+key+".svg",'alt="Ornek · '+label+'"')}</figure>`).join("")}</div>
  </article>`;
}
function applications() {
  return `<section class="card"><h2>Сбалансированный в интерфейсе</h2>
  <div class="combination">${modes.map(([key,label,cls]) => `<figure class="sample ${cls}">${image("balanced/lockup-"+key+".svg",'alt="Ornek Study · '+label+'"')}</figure>`).join("")}</div>
  <div class="uses">
    ${modes.slice(0,2).map(([key,label,cls]) => `<div class="navbar ${cls}" aria-label="Шапка · ${label}">
      ${image("balanced/lockup-"+key+".svg",'alt="Ornek Study"')}<span>Сегодня</span><span>Практика</span></div>`).join("")}
    <div class="icon-strip" aria-label="Размеры значка">
      ${[16,24,32,48].map(size => `<figure>${image("icon/favicon.svg",`alt="" width="${size}" height="${size}"`)}<figcaption>${size} px</figcaption></figure>`).join("")}
    </div>
  </div></section>`;
}
function document(portable) {
  return `<!doctype html>
<html lang="ru">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Ornek · Варианты надписи</title>
<link rel="icon" type="image/svg+xml" href="${embed("icon/favicon.svg")}"><style>${css}</style></head>
<body><header><div class="wrap"><strong>Ornek Study</strong>${portable ? "" : '<a href="/brand">К галерее знаков</a>'}</div></header>
<main class="wrap">
<section class="intro"><h1>Ornek</h1><p>Знак «Узел» заменяет первую букву. Сравни три версии букв rnek и посадку логотипа в шапке.</p></section>
<nav class="links" aria-label="Варианты надписи">${wordmarks.map(({id,name})=>`<a href="#${id}">${name}</a>`).join("")}</nav>
${wordmarks.map(card).join("\n")}
${applications()}
</main></body></html>`;
}
fs.mkdirSync(publicDir,{recursive:true});
fs.writeFileSync(path.join(local,"index.html"),document(true));
fs.writeFileSync(path.join(publicDir,"wordmarks.html"),document(false));
