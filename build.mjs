// Gera o site em dist/. Sem dependências: node build.mjs
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import basicos from "./src/tutoriais.mjs";
import realistas from "./src/realistas.mjs";
import { folha, nomeImagem } from "./src/imagens.mjs";

const tutoriais = [...basicos, ...realistas];
const SITE = "https://drawlumi.com";
const DIR = new URL(".", import.meta.url);
const read = (f) => readFileSync(new URL(f, DIR), "utf8");
rmSync(new URL("dist", DIR), { recursive: true, force: true });
cpSync(new URL("static", DIR), new URL("dist", DIR), { recursive: true });
const hashed = (name, ext, text) => {
  const f = `/${name}.${createHash("sha256").update(text).digest("hex").slice(0, 10)}.${ext}`;
  writeFileSync(new URL(`dist${f}`, DIR), text);
  return f;
};
const css = hashed("estilo", "css", read("src/estilo.css"));
const js = hashed("passos", "js", read("src/passos.js"));
const cookies = hashed("cookies", "js", read("src/cookie-consent.js"));
const instalar = hashed("instalar", "js", read("src/instalar.js"));
const page = (path, html) => { mkdirSync(new URL(`dist/${path}`, DIR), { recursive: true }); writeFileSync(new URL(`dist/${path}index.html`, DIR), html); };

// pathLength serve à animação do traço; nas guias estragaria o tracejado
const paths = (l = [], c = "") => l.map((d) => `<path${c === "guia" ? "" : ' pathLength="1"'}${c && ` class="${c}${d.cheia ? " cheia" : ""}"`} d="${d.d ?? d}"/>`).join("");
const tintas = (l = []) => l.map(([d, c, certa]) => `<path d="${d}" fill="${c}" fill-rule="evenodd"${certa ? "" : ' transform="translate(6 5)"'}/>`).join("");
const passoTraco = (s) => paths(s.traco) + paths(s.grosso, "grosso");
/** Tons a lápis (aulas realistas). Cada SVG leva os seus filtros e recortes, com ids próprios, para funcionar mesmo com os outros passos escondidos. */
let nSvg = 0;
function grafite(tons, nTonsNovos) {
  const id = `g${++nSvg}`, defs = new Map();
  const def = (chave, faz) => { if (!defs.has(chave)) { const k = `${id}-${defs.size}`; defs.set(chave, { k, html: faz(k) }); } return defs.get(chave).k; };
  const recorte = (html, c) => (c ? `<g clip-path="url(#${def(`c${c}`, (k) => `<clipPath id="${k}"><path d="${c}" clip-rule="evenodd"/></clipPath>`)})">${html}</g>` : html);
  const um = (m) => {
    if (m.img) return `<image href="${m.img}" width="400" height="400"/>`;
    const cor = m.luz ? "#fff" : "#1d1c22";
    const f = m.b ? ` filter="url(#${def(`b${m.b}`, (k) => `<filter id="${k}" filterUnits="userSpaceOnUse" x="-80" y="-80" width="560" height="560" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${m.b}"/></filter>`)})"` : "";
    const pinta = m.l ? `fill="none" stroke="${cor}" stroke-width="${m.l}" stroke-linecap="round" stroke-linejoin="round"` : `fill="${cor}" fill-rule="evenodd"`;
    const html = recorte(recorte(`<path d="${m.d}" ${pinta} opacity="${m.o}"${f}/>`, m.c), m.c2);
    return m.t ? `<g transform="${m.t}">${html}</g>` : html;
  };
  const velhos = tons.slice(0, tons.length - nTonsNovos).map(um).join(""), novos = tons.slice(tons.length - nTonsNovos).map(um).join("");
  const grao = def("grao", (k) => `<pattern id="${k}" width="170" height="170" patternUnits="userSpaceOnUse"><image href="/grao.png" width="170" height="170"/></pattern>`);
  return `<defs>${[...defs.values()].map((d) => d.html).join("")}</defs>${velhos}${novos && `<g class="cor">${novos}</g>`}<rect width="400" height="400" fill="url(#${grao})"/>`;
}
/** Desenho no passo n (0 = primeiro). Com destaque, o que é novo sai a azul. */
function desenho(t, n, { destaque = true, titulo = "" } = {}) {
  const limpo = t.passos.slice(0, n + 1).some((s) => s.limpa);
  const funde = t.passos.slice(0, n + 1).some((s) => s.funde), tons = t.passos.slice(0, n + 1).flatMap((s) => s.tom || []);
  // As imagens são opacas: na versão final, o que está por baixo da última não se vê
  if (!destaque) tons.splice(0, Math.max(0, tons.findLastIndex((m) => m.img)));
  let velho = "", novo = "", cor = "";
  t.passos.slice(0, n + 1).forEach((s, i) => {
    const atual = destaque && i === n;
    if (s.guia && !limpo) { if (atual) novo += paths(s.guia, "guia"); else velho += paths(s.guia, "guia"); }
    if (atual) novo += passoTraco(s); else velho += passoTraco(s);
    if (s.cor) cor += tintas(s.cor);
  });
  if (t.tecnica) cor = `<rect width="400" height="400" fill="#fff"/>${tons.length ? grafite(tons, destaque ? (t.passos[n].tom || []).length : 0) : ""}`;
  return `<svg viewBox="0 0 400 400"${t.tecnica ? ` class="real${funde ? " funde" : ""}"` : ""} ${titulo ? `role="img" aria-label="${titulo}"` : 'aria-hidden="true"'}>${t.tecnica ? cor : cor && `<g class="cor">${cor}</g>`}<g class="velho">${velho}</g>${novo && `<g class="novo">${novo}</g>`}</svg>`;
}
const final = (t, o) => desenho(t, t.passos.length - 1, { destaque: false, ...o });
const marca = `<svg class="marca" viewBox="0 0 76 76" aria-hidden="true"><rect width="76" height="76" rx="12" fill="#4238ff"/><path d="M16 60L24 38L50 12L64 26L38 52Z" fill="#d4ff3a"/><path d="M16 60L24 38L38 52Z" fill="#fff"/><path d="M16 60L19.5 50L26 56.5Z" fill="#16131f"/></svg>`;

/** Imagem de partilha: a do tutorial (static/og/, feita por scripts/og.mjs) ou a do site. */
const imagem = (slug) => (slug && existsSync(new URL(`static/og/${slug}.png`, DIR)) ? `/og/${slug}.png` : "/og.png");

/** Desenho terminado e folha dos passos como imagens (static/desenhos/, feitas por scripts/imagens.mjs): os SVG dentro da página não entram no Google Imagens. */
const imagens = (t) => {
  const f = folha(t), nome = `/desenhos/${nomeImagem(t)}`;
  return existsSync(new URL(`static${nome}.webp`, DIR)) ? { final: `${nome}.webp`, passos: `${nome}-passo-a-passo.webp`, ...f } : null;
};

const layout = ({ path, title, desc, body, og = "/og.png", ogAlt = "Drawlumi: aprende a desenhar, um traço de cada vez", script = false, ld, indexar = true }) => `<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' https://www.googletagmanager.com; connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com; font-src 'self'; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
${indexar ? `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${SITE}${path}">
<link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt">` : '<meta name="robots" content="noindex">'}
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:locale" content="pt_PT"><meta property="og:url" content="${SITE}${path}"><meta property="og:site_name" content="Drawlumi"><meta property="og:image" content="${SITE}${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${ogAlt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${SITE}${og}">
<meta name="theme-color" content="#4238ff">
<link rel="icon" href="/icons/icon.svg"><link rel="apple-touch-icon" href="/icons/apple.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/dela.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/rubik.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${css}">
<script src="${cookies}" defer data-gtm="GTM-MGHGJ39S" data-lang="pt-PT" data-bg="#ffffff" data-text="#16131f" data-accent="#4238ff" data-accent-text="#ffffff" data-radius="6px"></script>
<script src="${instalar}" defer data-lang="pt-PT" data-title="Leva o Drawlumi no telemóvel" data-icon="/icons/192.png" data-bg="#ffffff" data-text="#16131f" data-accent="#4238ff" data-accent-text="#ffffff" data-radius="6px"></script>
${script ? `<script src="${js}" defer></script>\n` : ""}${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n` : ""}</head>
<body>
<a class="saltar" href="#conteudo">Saltar para o conteúdo</a>
<header class="topo"><a href="/" class="logo">${marca}Drawlumi</a><a href="/#tutoriais" class="ir">Tutoriais</a></header>
<main id="conteudo">
${body}
</main>
<div data-instalar></div>
<footer class="rodape"><div class="in"><p><b>Drawlumi</b> é um projeto da B3 Tecnologias.</p><p><a href="/privacidade/">Privacidade</a> <button type="button" data-cookie-prefs>Preferências de cookies</button></p></div></footer>
</body>
</html>
`;
const cartao = (t) => `<li><a class="cartao" href="/tutoriais/${t.slug}/"><span class="arte pontos" style="background-color:${t.fundo}">${final(t)}</span><span class="leg"><b>${t.nome}</b><span>${t.resumo}</span><small>${t.tecnica ? `Técnica: ${t.tecnica.toLowerCase()}` : t.nivel}, ${t.passos.length} passos</small></span></a></li>`;

// ---- Página inicial
const h = tutoriais.find((t) => t.slug === "dragao"), nH = h.passos.length;
page("", layout({
  path: "/", script: true, title: "Drawlumi: aprende a desenhar passo a passo",
  ld: { "@context": "https://schema.org", "@graph": [{ "@type": "WebSite", "@id": `${SITE}/#site`, url: `${SITE}/`, name: "Drawlumi", inLanguage: "pt-PT", publisher: { "@type": "Organization", name: "B3 Tecnologias", url: "https://b3tecnologias.com.br/" } }, { "@type": "ItemList", name: "Tutoriais de desenho", itemListElement: tutoriais.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.nome, url: `${SITE}/tutoriais/${t.slug}/` })) }] },
  desc: "Tutoriais de desenho passo a passo, só com imagens e texto: do gato e do dragão ao rosto e às mãos realistas, com luz e sombra. Grátis e sem conta.",
  body: `<section class="abre pontos"><div class="in">
<div class="diz"><h1>Aprende a desenhar, um traço de cada vez</h1><p>Tutoriais só com imagens e texto. Vais ao teu ritmo, com um lápis e uma folha qualquer.</p><a class="btn lima" href="#tutoriais">Escolher um desenho</a></div>
<div class="folha" data-lapis>${h.passos.map((_, i) => `<div data-n="${i}"${i < nH - 1 ? " hidden" : ""}>${desenho(h, i, i === nH - 1 ? { destaque: false, titulo: "Dragão bebé terminado" } : { titulo: `Dragão, passo ${i + 1}: ${h.passos[i].t}` })}</div>`).join("")}
<label class="regua" hidden><span>Arrasta o lápis: <output>${h.passos[nH - 1].t}</output></span><input type="range" min="0" max="${nH - 1}" value="${nH - 1}" step="1" aria-label="Passo do desenho" data-nomes="${h.passos.map((s) => s.t).join("|")}"></label></div>
</div></section>
<section class="in bloco" id="tutoriais"><h2>Escolhe o que vais desenhar</h2><ul class="grelha">${basicos.map(cartao).join("")}</ul></section>
<section class="in bloco junto" id="rosto-realista"><h2>Rosto realista</h2><p class="intro">Aqui o contorno desaparece e quem desenha é a sombra. Começa pela esfera e segue a ordem: no fim juntas tudo num retrato.</p><ul class="grelha">${realistas.filter((t) => t.serie === "rosto").map(cartao).join("")}</ul></section>
<section class="in bloco junto" id="maos-realistas"><h2>Mãos realistas</h2><p class="intro">Primeiro um dedo, depois a mão inteira. Usa a tua como modelo, com um candeeiro de um só lado.</p><ul class="grelha">${realistas.filter((t) => t.serie === "maos").map(cartao).join("")}</ul></section>
<section class="escuro"><div class="in bloco"><h2>Como ler os passos</h2><ul class="tres">
<li><svg viewBox="0 0 120 50" aria-hidden="true"><path d="M8 36Q40 4 62 26T112 14" class="az"/></svg><b>Linha azul</b><span>É o que desenhas neste passo.</span></li>
<li><svg viewBox="0 0 120 50" aria-hidden="true"><path d="M8 36Q40 4 62 26T112 14" class="br"/></svg><b>Linha contínua</b><span>Já está feita. Não lhe mexas.</span></li>
<li><svg viewBox="0 0 120 50" aria-hidden="true"><path d="M8 36Q40 4 62 26T112 14" class="gu"/></svg><b>Linha tracejada</b><span>É só apoio. Faz ao de leve, porque mais à frente vais apagá-la.</span></li></ul><p class="nota">Nas aulas realistas, a sombra nova aparece já a cinzento, e cada passo diz que lápis usar.</p></div></section>
<section class="in bloco dicas"><h2>Antes de pegares no lápis</h2><dl>
<div><dt>Que material preciso?</dt><dd>Lápis, borracha e papel. Um lápis macio, como o 2B, apaga-se melhor. As cores são opcionais.</dd></div>
<div><dt>E para o desenho realista?</dt><dd>Três lápis chegam: HB, 2B e 4B. Junta uma borracha moldável, para tirar luz, e um esfuminho ou um lenço de papel, para esbater.</dd></div>
<div><dt>As minhas linhas tremem</dt><dd>Mexe o braço todo, e não só os dedos, e faz o traço mais depressa. Treina ao lado, numa folha de rascunho.</dd></div>
<div><dt>Não ficou igual</dt><dd>É normal, e o teu traço é teu. Desenha o mesmo três vezes no mesmo dia e compara a primeira com a última.</dd></div></dl></section>`,
}));

// ---- Tutoriais
tutoriais.forEach((t) => {
  const serie = t.tecnica ? realistas : basicos, lugar = serie.indexOf(t), outros = [1, 2, 3].map((k) => serie[(lugar + k) % serie.length]);
  const nome = t.nome.toLowerCase().replace("3d", "3D"), path = `/tutoriais/${t.slug}/`, title = `Como desenhar ${nome} | Drawlumi`, im = imagens(t);
  const desc = `Como desenhar ${nome} em ${t.passos.length} passos ilustrados. ${t.resumo}`;
  page(path.slice(1), layout({
    path, script: true, title, desc, og: imagem(t.slug), ogAlt: `${t.nome}, desenho terminado`,
    ld: { "@context": "https://schema.org", "@graph": [{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Tutoriais", item: `${SITE}/` }, { "@type": "ListItem", position: 2, name: `Como desenhar ${nome}`, item: SITE + path }] }, { "@type": "HowTo", name: `Como desenhar ${nome}`, image: im ? [SITE + im.final, SITE + im.passos] : SITE + imagem(t.slug), description: desc, inLanguage: "pt-PT", step: t.passos.map((s, k) => ({ "@type": "HowToStep", position: k + 1, name: s.t, text: s.lapis ? `${s.p} Lápis: ${s.lapis}.` : s.p })) }] },
    body: `<section class="cabeca pontos" style="background-color:${t.fundo}"><div class="in"><div><a class="volta" href="/#tutoriais">Todos os tutoriais</a><h1>Como desenhar ${nome}</h1><p>${t.aprende}</p><p class="nivel">${t.nivel}, ${t.passos.length} passos${t.tecnica ? `. Técnica: ${t.tecnica.toLowerCase()}` : ""}</p></div><div class="mini">${final(t, { titulo: `${t.nome}, desenho terminado` })}</div></div></section>
<section class="in bloco junto"><h2 class="so-leitor">Passos</h2>
<ol class="passos" data-passos>${t.passos.map((s, k) => `<li id="passo-${k + 1}"><div class="papel">${desenho(t, k)}</div><div class="texto"><p class="conta">Passo ${k + 1} de ${t.passos.length}</p><h3 tabindex="-1">${s.t}</h3><p>${s.p}</p>${s.lapis ? `<p class="lapis"><b>Lápis:</b> ${s.lapis}</p>` : ""}</div></li>`).join("")}</ol>
<div class="comandos" data-comandos hidden><button type="button" class="btn linha" data-ir="-1">Anterior</button><button type="button" class="btn" data-ir="1">Seguinte</button><button type="button" class="texto-btn" data-todos>Ver todos os passos</button><button type="button" class="texto-btn" data-imprimir>Imprimir</button></div></section>
${im ? `<section class="in bloco junto sem-papel"><h2>Para guardar no telemóvel</h2><p class="intro">O desenho terminado e uma folha com todos os passos. Toca numa imagem para a abrir em grande.</p><div class="guardar"><figure><a href="${im.final}"><img src="${im.final}" width="1200" height="1200" loading="lazy" alt="Desenho de ${nome}, terminado"></a><figcaption>Desenho terminado</figcaption></figure><figure><a href="${im.passos}"><img src="${im.passos}" width="${im.largura}" height="${im.altura}" loading="lazy" alt="Como desenhar ${nome} passo a passo, em ${t.passos.length} passos"></a><figcaption>Todos os passos</figcaption></figure></div></section>\n` : ""}<section class="in bloco sem-papel"><h2>Continua a desenhar</h2><ul class="grelha">${outros.map(cartao).join("")}</ul></section>`,
  }));
});

page("privacidade/", layout({
  path: "/privacidade/", title: "Privacidade | Drawlumi", desc: "O que o Drawlumi faz, e não faz, com os teus dados, e como escolher as cookies de estatística.",
  body: `<article class="in bloco prosa"><h1>Privacidade</h1><p>O Drawlumi não tem contas, formulários nem publicidade. Só há estatísticas de visitas se as aceitares. Os teus desenhos ficam no teu papel.</p>
<h2>Cookies e estatísticas</h2><p>Na primeira visita perguntamos se aceitas cookies do Google Analytics. Servem para saber que tutoriais são mais vistos e o que devemos melhorar. Se recusares, nada do Google é carregado e o site funciona da mesma maneira.</p>
<ul><li><b>Cookies usadas:</b> <code>_ga</code> e <code>_ga_*</code>, que distinguem visitantes e duram até 2 anos.</li><li><b>O que recolhem:</b> páginas vistas, tipo de aparelho e navegador, origem da visita e localização aproximada. Não recolhem o teu nome nem o teu e-mail.</li><li><b>Quem as trata:</b> a Google, em nosso nome, segundo a <a href="https://policies.google.com/privacy?hl=pt-PT">política de privacidade da Google</a>. Os dados podem ser tratados fora da União Europeia. As opções de publicidade ficam desligadas.</li></ul>
<p>Podes mudar de ideias quando quiseres: <button type="button" data-cookie-prefs>rever preferências de cookies</button>. A tua escolha fica guardada só no teu navegador.</p>
<h2>O que é registado</h2><p>O site está alojado no GitHub Pages, que regista o endereço IP de quem o visita por motivos de segurança, segundo a <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement">política de privacidade do GitHub</a>.</p>
<h2>Quem ajuda a entregar o site</h2><p>Os pedidos passam pela Cloudflare, que protege o site de ataques e pode usar uma cookie técnica para distinguir pessoas de robôs.</p>
<h2>Quem é responsável</h2><p>O Drawlumi é um projeto da B3 Tecnologias, nome usado por <b>Jonathas Rangel</b>, profissional independente no Porto, em Portugal. É ele o responsável pelo tratamento dos teus dados neste site. Para perguntas sobre os teus dados, escreve para <a href="mailto:b3tecnologias@gmail.com">b3tecnologias@gmail.com</a>. Também podes apresentar queixa à <a href="https://www.cnpd.pt/">CNPD</a>.</p></article>`,
}));
writeFileSync(new URL("dist/404.html", DIR), layout({ path: "/", title: "Página não encontrada | Drawlumi", desc: "Esta página não existe.", indexar: false, body: `<section class="in bloco prosa"><h1>Esta folha está em branco</h1><p>A página que procuras não existe ou mudou de sítio.</p><p><a class="btn" href="/">Ver os tutoriais</a></p></section>` }));
writeFileSync(new URL("dist/robots.txt", DIR), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(new URL("dist/sitemap.xml", DIR), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${[["/"], ...tutoriais.map((t) => [`/tutoriais/${t.slug}/`, imagens(t)]), ["/privacidade/"]].map(([p, im]) => `<url><loc>${SITE}${p}</loc>${im ? [im.final, im.passos].map((i) => `<image:image><image:loc>${SITE}${i}</image:loc></image:image>`).join("") : ""}</url>`).join("")}</urlset>\n`);
writeFileSync(new URL("dist/llms.txt", DIR), `# Drawlumi

> Tutoriais de desenho passo a passo, só com imagens e texto, em português de Portugal. Grátis, sem conta e sem publicidade. Projeto da B3 Tecnologias.

## Tutoriais

${tutoriais.map((t) => `- [${t.nome}](${SITE}/tutoriais/${t.slug}/): ${t.resumo} ${t.nivel}, ${t.passos.length} passos.`).join("\n")}

## Sobre

- [Página inicial](${SITE}/): escolha do desenho, como ler os passos e dicas de material
- [Privacidade](${SITE}/privacidade/)
`);
writeFileSync(new URL("dist/site.webmanifest", DIR), JSON.stringify({ id: "/", name: "Drawlumi", short_name: "Drawlumi", description: "Tutoriais de desenho passo a passo.", start_url: "/", scope: "/", display: "standalone", lang: "pt-PT", background_color: "#ffffff", theme_color: "#4238ff", icons: [{ src: "/icons/192.png", sizes: "192x192", type: "image/png" }, { src: "/icons/512.png", sizes: "512x512", type: "image/png" }, { src: "/icons/maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }] }));
console.log(`dist/ pronto: ${tutoriais.length} tutoriais`);
