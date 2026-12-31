// Faz as imagens de partilha (1200 x 630) dos tutoriais em static/og/, a partir das páginas já geradas em dist/.
// Uso: node build.mjs && node scripts/og.mjs [slug...]. Sem slug, faz todas. CHROME indica outro caminho do navegador.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import basicos from "../src/tutoriais.mjs";
import realistas from "../src/realistas.mjs";

const pedidos = process.argv.slice(2), tutoriais = [...basicos, ...realistas].filter((t) => !pedidos.length || pedidos.includes(t.slug));
const raiz = fileURLToPath(new URL("..", import.meta.url)), chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const tmp = mkdtempSync(join(tmpdir(), "og-"));
const fonte = (n) => `data:font/woff2;base64,${readFileSync(join(raiz, `static/fonts/${n}.woff2`)).toString("base64")}`;
mkdirSync(join(raiz, "static/og"), { recursive: true });
for (const t of tutoriais) {
  const pagina = readFileSync(join(raiz, `dist/tutoriais/${t.slug}/index.html`), "utf8");
  const svg = pagina.match(/<div class="mini">(<svg[\s\S]*?<\/svg>)/)[1].replace(/href="(\/[^"]+)"/g, (_, f) => `href="data:image/${f.split(".").pop()};base64,${readFileSync(join(raiz, "static", f)).toString("base64")}"`), titulo = pagina.match(/<h1>(.*?)<\/h1>/)[1], marca = pagina.match(/<svg class="marca"[\s\S]*?<\/svg>/)[0];
  writeFileSync(join(tmp, "og.html"), `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Dela; src: url(${fonte("dela")}); } @font-face { font-family: Rubik; src: url(${fonte("rubik")}); font-weight: 400 700; }
* { box-sizing: border-box; margin: 0; } body { width: 1200px; height: 630px; overflow: hidden; background: ${t.fundo}; color: #16131f; display: grid; grid-template-columns: 1fr 560px; align-items: center; padding: 0 45px 0 70px; gap: 40px; }
h1 { font: 400 62px/1.12 Dela; text-wrap: balance; } p { font: 500 28px Rubik; margin-top: 26px; } .logo { display: flex; align-items: center; gap: 14px; font: 400 28px Dela; margin-bottom: 44px; } .marca { width: 52px; }
.folha { background: #fff; border: 4px solid #16131f; box-shadow: 12px 12px 0 #16131f; height: 530px; width: 530px; padding: 20px; } .folha svg { width: 100%; height: 100%; }
.velho path { fill: none; stroke: #16131f; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; } .velho .grosso { stroke-width: 11; } .real.funde .velho { display: none; }
</style><div><div class="logo">${marca}Drawlumi</div><h1>${titulo}</h1><p>${t.passos.length} passos ilustrados</p></div><div class="folha">${svg}</div>`);
  execFileSync(chrome, ["--headless=new", `--user-data-dir=${join(tmp, "perfil")}`, "--window-size=1200,630", "--hide-scrollbars", "--virtual-time-budget=2000", `--screenshot=${join(raiz, `static/og/${t.slug}.png`)}`, `file://${join(tmp, "og.html")}`], { stdio: "ignore" });
}
rmSync(tmp, { recursive: true, force: true });
console.log(`static/og/: ${tutoriais.length} imagens`);
