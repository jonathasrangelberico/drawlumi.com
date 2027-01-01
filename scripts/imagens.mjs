// Faz as imagens dos tutoriais para o Google Imagens, em static/desenhos/: o desenho terminado (1200 x 1200) e a folha com todos os passos.
// Uso: node build.mjs && node scripts/imagens.mjs [slug...] && node build.mjs. Sem slug, faz todas. Precisa do Chrome (CHROME indica outro caminho) e do cwebp.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { folha, nomeImagem } from "../src/imagens.mjs";
import basicos from "../src/tutoriais.mjs";
import realistas from "../src/realistas.mjs";

const pedidos = process.argv.slice(2), tutoriais = [...basicos, ...realistas].filter((t) => !pedidos.length || pedidos.includes(t.slug));
const raiz = fileURLToPath(new URL("..", import.meta.url)), chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const tmp = mkdtempSync(join(tmpdir(), "desenhos-")), saida = join(raiz, "static/desenhos");
const fonte = (n) => `data:font/woff2;base64,${readFileSync(join(raiz, `static/fonts/${n}.woff2`)).toString("base64")}`;
const estilo = readFileSync(join(raiz, "src/estilo.css"), "utf8"), tracos = estilo.slice(estilo.indexOf("/* Desenhos */"), estilo.indexOf(".intro, .nota"));
const embutir = (svg) => svg.replace(/href="(\/[^"]+)"/g, (_, f) => `href="data:image/${f.split(".").pop()};base64,${readFileSync(join(raiz, "static", f)).toString("base64")}"`);
mkdirSync(saida, { recursive: true });
function fotografar(nome, largura, altura, css, corpo) {
  const html = join(tmp, "x.html"), png = join(tmp, "x.png");
  writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Dela; src: url(${fonte("dela")}); } @font-face { font-family: Rubik; src: url(${fonte("rubik")}); font-weight: 400 700; }
:root { --tinta: #16131f; --azul: #4238ff; } * { box-sizing: border-box; margin: 0; } body { width: ${largura}px; height: ${altura}px; overflow: hidden; background: #fff; color: var(--tinta); position: relative; } svg { display: block; }
${tracos}
.assina { position: absolute; right: 48px; bottom: 24px; font: 500 24px Rubik; color: #4a4656; } ${css}</style>${corpo}<p class="assina">drawlumi.com</p>`);
  execFileSync(chrome, ["--headless=new", `--user-data-dir=${join(tmp, "perfil")}`, `--window-size=${largura},${altura}`, "--force-device-scale-factor=1", "--hide-scrollbars", "--virtual-time-budget=3000", `--screenshot=${png}`, `file://${html}`], { stdio: "ignore" });
  execFileSync("cwebp", ["-quiet", "-q", "82", "-sharp_yuv", png, "-o", join(saida, `${nome}.webp`)]);
}
for (const t of tutoriais) {
  const pagina = readFileSync(join(raiz, `dist/tutoriais/${t.slug}/index.html`), "utf8"), titulo = pagina.match(/<h1>(.*?)<\/h1>/)[1], nome = nomeImagem(t);
  const final = embutir(pagina.match(/<div class="mini">(<svg[\s\S]*?<\/svg>)/)[1]), passos = [...pagina.matchAll(/<div class="papel">(<svg[\s\S]*?<\/svg>)<\/div>/g)].map((m) => embutir(m[1]));
  fotografar(nome, 1200, 1200, "svg { width: 1040px; height: 1040px; margin: 60px auto 0; }", final);
  const f = folha(t), quadros = [...passos.map((svg, i) => [svg, `${i + 1}. ${t.passos[i].t}`]), ...(f.comFinal ? [[final, "Desenho terminado"]] : [])];
  fotografar(`${nome}-passo-a-passo`, f.largura, f.altura, `
header { height: 186px; padding: 0 48px; display: flex; align-items: center; background: ${t.fundo}; margin-bottom: 24px; } h1 { font: 400 50px/1.15 Dela; text-wrap: balance; }
main { display: grid; grid-template-columns: repeat(${f.colunas}, ${f.lado}px); gap: 0 24px; padding: 0 48px; } main div { height: ${f.lado + 76}px; } main svg { width: ${f.lado}px; height: ${f.lado}px; border: 3px solid var(--tinta); }
main p { font: 700 ${f.colunas === 3 ? 23 : 28}px/1.15 Rubik; padding-top: 10px; }`, `<header><h1>${titulo}, passo a passo</h1></header><main>${quadros.map(([svg, p]) => `<div>${svg}<p>${p}</p></div>`).join("")}</main>`);
}
rmSync(tmp, { recursive: true, force: true });
console.log(`static/desenhos/: ${tutoriais.length * 2} imagens`);
