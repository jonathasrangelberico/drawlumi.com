// Aulas de desenho realista, a grafite. O formato é o de tutoriais.mjs (t, p, guia, traco, limpa) e mais:
//   lapis     que lápis usar neste passo
//   tom       manchas a lápis, por ordem, feitas com tom(), luz() e riscos(); ficam por baixo do traço
//             ou com img(), que põe uma imagem opaca feita por scripts/modelos.py
//   funde     a partir deste passo o contorno desaparece dentro do tom
// Luz sempre de cima, à esquerda.
import { readFileSync } from "node:fs";

const el = (x, y, a, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
const TUDO = "M-60-60H460V460H-60Z";
/** Mancha de grafite. forca: 0 a 1 · b: esbatido · c: recorte (a mancha não sai desta forma) */
const tom = (d, forca, b = 0, c = "") => ({ d, o: forca, b, c });
/** Luz tirada com a borracha. */
const luz = (d, forca, b = 0, c = "") => ({ d, o: forca, b, c, luz: true });
/** Riscos com espessura. */
const riscos = (d, largura, forca, b = 0, c = "") => ({ d, o: forca, b, c, l: largura });
const apaga = (d, largura, forca, b = 0, c = "") => ({ d, o: forca, b, c, l: largura, luz: true });

const semente = (s) => () => ((s = (s * 48271) % 2147483647) / 2147483647);
const n1 = (v) => +v.toFixed(1);
/** Ponto t de uma curva de Bézier cúbica [x0,y0,x1,y1,x2,y2,x3,y3]. */
const bz = (c, t) => { const u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [0, 1].map((i) => k.reduce((s, q, j) => s + q * c[j * 2 + i], 0)); };
/** Pelo: grosso na raiz, fino na ponta. */
const pelo = (x0, y0, cx, cy, x1, y1, w) => {
  const a = Math.atan2(cy - y0, cx - x0) + Math.PI / 2, dx = Math.cos(a) * w / 2, dy = Math.sin(a) * w / 2;
  return `M${n1(x0 - dx)} ${n1(y0 - dy)}Q${n1(cx - dx * 0.7)} ${n1(cy - dy * 0.7)} ${n1(x1)} ${n1(y1)}Q${n1(cx + dx * 0.7)} ${n1(cy + dy * 0.7)} ${n1(x0 + dx)} ${n1(y0 + dy)}Z`;
};

// ---- Esfera
const ESF = el(185, 178, 112), MESA = "M0 262H400V400H0Z";
const foraDe = (x, y, r) => `${TUDO}${el(x, y, r)}`;

// ---- Lábios
const LAB_C = "M72 198C116 172 158 142 180 142Q192 142 200 151Q208 142 220 142C242 142 284 172 328 198C286 195 244 203 220 202Q208 200 200 207Q192 200 180 202C156 203 114 195 72 198Z";
const LAB_B = "M72 198C114 195 156 203 180 202Q192 200 200 207Q208 200 220 202C244 203 286 195 328 198C300 244 254 272 200 272C146 272 100 244 72 198Z";
const MEIO = "M72 198C114 195 156 203 180 202Q192 200 200 207Q208 200 220 202C244 203 286 195 328 198";
const rugas = (seed, n, cima) => {
  const r = semente(seed); let d = "";
  for (let i = 0; i < n; i++) {
    const u = -0.88 + (1.76 * (i + 0.2 + r() * 0.6)) / n, x = 200 + u * 122, k = Math.sqrt(1 - u * u);
    const y = 203 - Math.abs(u) * 4, h = (cima ? -46 : 56) * k * (0.45 + r() * 0.5), dx = u * (cima ? -10 : -20);
    d += pelo(x, y, x + dx * 0.2 + u * 5, y + h * 0.5, x + dx, y + h, 1 + r() * 1.5);
  }
  return d;
};

// ---- Olho
const P_CIMA = [84, 210, 134, 132, 250, 122, 326, 200];
const OLHO = "M64 224Q74 218 84 210C134 132 250 122 326 200Q332 205 336 209C304 256 204 274 126 244Q92 236 64 224Z";
const IRIS = el(210, 196, 51), PUPILA = el(210, 196, 21), BRILHO = "M178 164Q190 154 202 160L200 180Q188 178 176 184Z";
const raios = (seed, n, r0, r1, w) => {
  const r = semente(seed); let d = "";
  for (let i = 0; i < n; i++) {
    const a = ((i + r()) / n) * Math.PI * 2, b = a + (r() - 0.5) * 0.12, q = r0 + r() * 4, z = r1 - r() * (r1 - r0) * 0.55;
    const p = (ang, raio) => [210 + Math.cos(ang) * raio, 196 + Math.sin(ang) * raio];
    d += pelo(...p(a, q), ...p((a + b) / 2, (q + z) / 2), ...p(b, z), w * (0.6 + r()));
  }
  return d;
};
const pestanasCima = (seed, n) => {
  const r = semente(seed); let d = "";
  for (let i = 0; i < n; i++) {
    const t = 0.1 + (0.9 * (i + r() * 0.7)) / n, [x, y] = bz(P_CIMA, t), l = (20 + 30 * t) * (0.55 + r() * 0.65), lado = -0.75 + t * 1.75 + (r() - 0.5) * 0.5;
    d += pelo(x, y + 1, x + lado * l * 0.75, y - l * 0.2, x + lado * l * 1.05, y - l * 0.95, 2.6 + r() * 1.2);
  }
  return d;
};
const pestanasBaixo = (seed, n) => {
  const r = semente(seed), c = [330, 214, 300, 262, 204, 278, 132, 250]; let d = "";
  for (let i = 0; i < n; i++) {
    const t = (i + r() * 0.8) / n, [x, y] = bz(c, t), l = (18 - 9 * t) * (0.7 + r() * 0.6), lado = 0.8 - t * 1.3;
    d += pelo(x, y, x + lado * l * 0.3, y + l * 0.6, x + lado * l, y + l, 1.5 + r() * 0.6);
  }
  return d;
};
const sobrancelha = (seed, n) => {
  const r = semente(seed), c = [62, 96, 130, 44, 250, 34, 352, 92]; let d = "";
  for (let i = 0; i < n; i++) {
    const t = r(), [x, y] = bz(c, t), esp = 13 * (1 - t) ** 0.6 + 2, q = (r() - 0.5) * 2, a = -1.25 + t * 1.65 + q * 0.3, l = 24 + r() * 14;
    const x0 = x, y0 = y + q * esp;
    d += pelo(x0, y0, x0 + Math.cos(a) * l * 0.55, y0 + Math.sin(a) * l * 0.55, x0 + Math.cos(a + 0.22) * l, y0 + Math.sin(a + 0.22) * l * 0.95, 1.3 + r() * 1.3);
  }
  return d;
};

// ---- Cabelo: a madeixa vive entre duas curvas (esquerda e direita), cada uma com dois troços
const CAB_E = [[134, 0, 84, 84, 66, 136, 122, 202], [122, 202, 172, 262, 150, 318, 178, 392]];
const CAB_D = [[258, 0, 286, 92, 300, 146, 282, 208], [282, 208, 262, 268, 236, 326, 184, 394]];
/** Faixa de cabelo entre duas curvas. u: posição na largura (0 a 1) · t: posição no comprimento (0 a 1) */
const fita = (esq, dir) => {
  const no = (u, t) => {
    const i = t < 0.5 ? 0 : 1, k = t < 0.5 ? t * 2 : t * 2 - 1, a = bz(esq[i], k), b = bz(dir[i], k);
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  };
  const troco = (u, v, t0, t1, m = Math.max(3, Math.ceil((t1 - t0) * 16))) => {
    let d = "";
    for (let i = 0; i <= m; i++) { const k = i / m, [x, y] = no(u + (v - u) * k, t0 + (t1 - t0) * k); d += `${i ? (i === 1 ? "L" : " ") : "M"}${n1(x)} ${n1(y)}`; }
    return d;
  };
  /** n fios entre as alturas t0 e t1; solto faz cada um acabar em sítios diferentes. */
  const fios = (seed, n, t0, t1, solto = 0.12, desvio = 0.05) => {
    const r = semente(seed); let d = "";
    for (let i = 0; i < n; i++) { const u = (i + r()) / n, v = Math.min(1, Math.max(0, u + (r() - 0.5) * desvio)); d += troco(u, v, t0 > 0 ? t0 + r() * solto : 0, t1 < 1 ? t1 - r() * solto : 1); }
    return d;
  };
  const mecha = (u0, u1, t0 = 0, t1 = 1) => {
    const a = [], b = [], m = 18;
    for (let i = 0; i <= m; i++) { const t = t0 + ((t1 - t0) * i) / m; a.push(no(u0, t).map(n1).join(" ")); b.unshift(no(u1, t).map(n1).join(" ")); }
    return `M${a.join("L")}L${b.join("L")}Z`;
  };
  return { troco, fios, mecha, faixa: (t, largura) => mecha(0, 1, t - largura / 2, t + largura / 2) };
};
const { troco, fios, mecha, faixa } = fita(CAB_E, CAB_D);
const contornoCab = "M134 0C84 84 66 136 122 202C172 262 150 318 178 392L184 394C236 326 262 268 282 208C300 146 286 92 258 0Z";

// ---- Modelos 3D (scripts/modelos.py): imagens dos tons e contornos
const img = (nome, camada) => ({ img: `/aulas/${nome}-${camada}.webp` });
const linhas = (nome) => JSON.parse(readFileSync(new URL(`modelos/${nome}.json`, import.meta.url), "utf8"));
/** Linha de apoio sem tracejado, para marcas pequenas. */
const cheia = (d) => ({ d, cheia: true });
const ossos = (...dedos) => dedos.map((d) => `M${d.map((p) => p.join(" ")).join("L")}`).join("");
const nos = (r, ...dedos) => dedos.flatMap((d) => d.map(([x, y]) => el(x, y, r))).join("");

// ---- Mãos: as articulações são as dos modelos
const ABERTA = [[[246, 206], [262, 143], [270, 103], [275, 73]], [[210, 196], [214, 124], [216, 79], [217, 45]], [[174, 202], [163, 136], [157, 93], [153, 61]], [[142, 219], [120, 172], [109, 140], [101, 113]]];
const ABERTA_P = [[240, 322], [292, 272], [320, 228], [337, 188]];
const LAPIS_I = [[292, 186], [212, 136], [160, 188], [126, 238]], LAPIS_P = [[326, 292], [276, 262], [208, 252], [154, 268]], LAPIS_M = [[300, 214], [204, 192], [152, 256], [124, 298]], LAPIS_R = [[[300, 246], [204, 246], [164, 302], [158, 330]], [[306, 280], [224, 290], [194, 334], [194, 354]]];

// ---- Rosto: olhos e boca vêm das outras aulas, em ponto pequeno
const mete = (tons, t) => tons.map((m) => ({ ...m, t }));
const OLHO_E = "translate(186.5 169.5) scale(-.158 .158)", OLHO_D = "translate(213.5 169.5) scale(.158)", LABIOS = "translate(153.2 243.6) scale(.234)";
const olhoPequeno = (t, brilho) => mete([luz(OLHO, 0.72, 2), tom(OLHO, 0.12), tom("M60 120H340V204C260 140 150 144 84 224Z", 0.45, 9, OLHO), tom(`${el(330, 214, 40, 34)}${el(70, 224, 34, 30)}`, 0.36, 12, OLHO), tom(IRIS, 0.5, 2, OLHO), riscos(IRIS, 12, 0.6, 4, OLHO), luz("M176 214Q210 244 246 208Q240 242 210 244Q184 242 176 214Z", 0.35, 6, OLHO), tom(PUPILA, 0.95, 2), luz(el(brilho, 178, 12), 1, 2), riscos("M84 210C134 132 250 122 326 200Q336 206 346 206", 13, 0.88, 2.5), riscos("M80 180C130 104 256 94 344 172", 9, 0.5, 5), riscos("M336 209C304 256 204 274 126 244", 6, 0.42, 4), tom(pestanasCima(17, 22), 0.75, 1.5)], t);
const sobrancelhaPequena = (t) => mete([riscos("M60 78C130 34 250 24 352 74", 24, 0.42, 10), tom(sobrancelha(41, 110), 0.6, 1)], `${t} translate(-4 10)`);
const LADO_E = fita([[222, 34, 170, 20, 110, 42, 97, 110], [97, 110, 91, 140, 91, 168, 99, 198]], [[227, 82, 190, 84, 146, 98, 128, 130], [128, 130, 117, 150, 112, 172, 107, 202]]);
const LADO_D = fita([[222, 34, 264, 22, 298, 50, 304, 110], [304, 110, 309, 140, 309, 168, 301, 198]], [[227, 82, 248, 86, 266, 102, 274, 132], [274, 132, 283, 152, 288, 174, 293, 202]]);
const CABELO = [LADO_E, LADO_D], cabelos = (faz) => CABELO.map((l, i) => faz(l, i));
const RETRATO_CAB = cabelos((l) => l.mecha(0, 1));

export default [
  {
    slug: "esfera-realista", serie: "rosto", nome: "Uma esfera com luz e sombra", nivel: "Avançado", fundo: "#c9bcff",
    tecnica: "Escala de tons",
    resumo: "Cinco tons transformam um círculo numa bola que se pode agarrar.",
    aprende: "A ponta do nariz, o queixo e os nós dos dedos sombreiam-se como uma esfera. É o exercício que mais ajuda em tudo o que vem a seguir.",
    passos: [
      { t: "Círculo, mesa e luz", p: "Desenha o círculo muito ao de leve e a linha da mesa por trás dele. Marca com uma seta de onde vem a luz: todas as sombras dependem dela.", lapis: "HB, quase sem carregar", traco: [ESF, "M0 262H98M272 262H400"], guia: ["M30 30L82 76M82 76L62 72M82 76L77 56"] },
      { t: "Separa a luz da sombra", p: "Traça uma curva que divide a esfera em duas zonas. Marca também a sombra na mesa: uma oval achatada, a fugir da luz.", lapis: "HB", guia: ["M268 96Q262 214 122 268", "M150 285Q250 256 336 280Q380 300 320 318Q210 332 150 285Z"] },
      { t: "O meio-tom", p: "Cobre tudo com um cinzento claro, menos o sítio onde a luz bate em cheio. Usa o lápis deitado e faz camadas finas em direções diferentes.", lapis: "2H ou HB, deitado", limpa: true, tom: [tom(foraDe(142, 130, 62), 0.3, 24, ESF)] },
      { t: "A sombra própria", p: "Escurece o lado contrário à luz. A passagem do claro para o escuro é lenta, sem nenhuma linha a separar os dois.", lapis: "2B, em camadas", tom: [tom(foraDe(148, 138, 100), 0.5, 20, ESF), tom(foraDe(146, 134, 124), 0.42, 13, ESF)] },
      { t: "A luz refletida", p: "A mesa devolve um pouco de luz à parte de baixo da esfera. Levanta o tom junto à borda com a borracha moldável, sem chegar ao branco.", lapis: "Borracha moldável", tom: [apaga("M289 206A108 108 0 0 1 178 287", 13, 0.42, 6, ESF)] },
      { t: "A sombra na mesa", p: "É mais escura e mais nítida onde a esfera toca na mesa. Ao afastar-se fica clara e de borda desfeita.", lapis: "4B no contacto, 2B no resto", tom: [tom("M0 262H400V400H0Z", 0.09, 0), tom("M140 282Q250 252 350 282Q398 304 326 324Q214 340 140 282Z", 0.34, 9, `${MESA}${ESF}`), tom("M140 280Q220 262 290 278Q316 298 262 306Q180 308 140 280Z", 0.55, 5, `${MESA}${ESF}`), tom("M146 281Q190 302 236 284Q226 300 196 299Q162 298 146 281Z", 0.75, 2.5, `${MESA}${ESF}`)] },
      { t: "Apaga o contorno", p: "Na realidade não há linhas à volta das coisas, só tons que se encontram. Escurece o fundo atrás do lado iluminado: é esse contraste que recorta a esfera.", lapis: "HB e esfuminho", funde: true, tom: [tom("M-20-20H420V262H-20Z", 0.16, 0, `M0 0H400V262H0Z${ESF}`), tom(el(70, 130, 110, 130), 0.34, 34, `M0 0H400V262H0Z${ESF}`)] },
      { t: "O brilho e os últimos escuros", p: "Tira um ponto de luz limpo com a ponta da borracha. Depois compara: o preto mais preto deve estar debaixo da esfera e o branco mais branco no brilho.", lapis: "Borracha em ponta e 4B", tom: [luz(el(140, 124, 26, 21), 0.8, 11, ESF), luz(el(137, 120, 10, 8), 1, 3, ESF), tom(foraDe(140, 126, 138), 0.3, 9, ESF), apaga("M289 210A108 108 0 0 1 180 287", 7, 0.24, 4, ESF)] },
    ],
  },
  {
    slug: "olho-realista", serie: "rosto", nome: "Um olho realista", nivel: "Avançado", fundo: "#9fd6ff",
    tecnica: "Detalhe por camadas",
    resumo: "Íris com raios, sombra da pálpebra e pestanas em curva.",
    aprende: "O branco do olho não é branco. É uma bola na sombra da pálpebra, e só o brilho fica da cor do papel.",
    passos: [
      { t: "A abertura do olho", p: "Uma amêndoa com o ponto mais alto para dentro e o mais baixo para fora. No canto interno sai um bico pequeno, o do lacrimal.", lapis: "HB, muito leve", traco: [OLHO, "M88 210Q100 222 92 234"] },
      { t: "Íris, pupila e brilho", p: "A íris é um círculo certo, com o topo escondido pela pálpebra. Marca já o brilho, por cima da borda da pupila: vai ficar branco até ao fim.", lapis: "HB", traco: ["M182 153A51 51 0 1 0 238 153", PUPILA, BRILHO], guia: ["M182 153A51 51 0 0 1 238 153"] },
      { t: "Dobra e sobrancelha", p: "A dobra acompanha a pálpebra a pouca distância. Da sobrancelha marca só a direção, sem a contornar.", lapis: "HB, muito leve", traco: ["M80 186C130 104 256 94 340 178"], guia: ["M62 96C130 44 250 34 352 92"] },
      { t: "Os escuros da íris", p: "Pupila quase preta, anel escuro à volta da íris e sombra em cima, por baixo da pálpebra. Contorna o brilho sem lhe tocar.", lapis: "4B", limpa: true, tom: [tom(IRIS, 0.34, 0.8, OLHO), { ...riscos(IRIS, 9, 0.6, 3, OLHO) }, tom("M140 120H280V168Q210 146 140 176Z", 0.6, 7, OLHO), tom(PUPILA, 0.96, 0.9), luz(BRILHO, 1, 0.5)].map((x, i) => (i === 1 || i === 2 ? { ...x, c2: IRIS } : x)) },
      { t: "Os raios da íris", p: "Riscos finos da pupila para fora e do anel para dentro, todos diferentes. Depois levanta alguns com a borracha, em baixo, do lado contrário ao brilho.", lapis: "2B afiado e borracha", tom: [tom(raios(3, 70, 21, 50, 1.7), 0.5, 0.3, OLHO), luz(raios(8, 34, 25, 46, 1.6), 0.42, 0.4, "M206 196L280 190V260H170Z"), luz("M196 236Q232 236 246 208Q244 236 214 242Z", 0.4, 5, OLHO), tom(PUPILA, 0.8, 0.8), luz(BRILHO, 1, 0.5)] },
      { t: "O globo do olho", p: "Sombreia os cantos e toda a zona por baixo da pálpebra de cima. O lacrimal fica rosado na vida real; aqui, um cinzento com um ponto de luz.", lapis: "HB e esfuminho", tom: [tom(OLHO, 0.1), { ...tom("M60 120H340V204C260 140 150 144 84 224Z", 0.42, 7, OLHO) }, tom(`${el(330, 214, 40, 34)}${el(70, 224, 34, 30)}`, 0.34, 11, OLHO), tom("M64 224Q80 216 90 216Q98 224 92 234Q76 232 64 224Z", 0.28, 2, OLHO), luz(el(83, 225, 3, 2), 0.9, 0.8), luz(BRILHO, 1, 0.5)] },
      { t: "A pele e a dobra", p: "Escurece a dobra e desfaz o tom para cima. Deixa clara a borda da pálpebra de baixo: é essa espessura que dá realismo.", lapis: "2B e esfuminho", funde: true, tom: [tom(el(200, 190, 190, 130), 0.13, 28, `${TUDO}${OLHO}`), riscos("M80 186C130 104 256 94 340 178", 4, 0.6, 1.8), riscos("M78 178C130 94 258 84 344 170", 18, 0.3, 9), tom("M62 200Q48 150 84 116Q60 180 84 208Z", 0.32, 9, `${TUDO}${OLHO}`), riscos("M84 210C134 132 250 122 326 200Q332 205 340 210", 5, 0.85, 0.9), riscos("M340 216C306 268 204 288 122 254", 9, 0.26, 5), riscos("M336 209C304 256 204 274 126 244", 1.6, 0.5, 0.6), apaga("M328 219C298 262 222 276 160 257", 3, 0.6, 1)] },
      { t: "As pestanas", p: "Cada uma nasce na borda da pálpebra, desce um nada e curva para cima. Levanta o lápis no fim, para a ponta ficar fina. Junta-as aos pares, com espaços desiguais.", lapis: "4B sempre afiado", tom: [tom(pestanasCima(17, 46), 0.9), tom(pestanasBaixo(29, 30), 0.62)] },
      { t: "Sobrancelha e últimos toques", p: "Pelo a pelo: em pé junto ao nariz, deitados na ponta. Reforça a pupila, limpa o brilho e olha para o desenho de longe.", lapis: "2B e 4B", tom: [riscos("M72 96C134 50 250 40 340 86", 19, 0.36, 7), tom(sobrancelha(41, 190), 0.6, 0.35), tom(PUPILA, 0.8, 0.6), luz(BRILHO, 1, 0.3), luz(el(238, 222, 3.4), 0.75, 1)] },
    ],
  },
  {
    slug: "nariz-realista", serie: "rosto", nome: "Um nariz realista", nivel: "Avançado", fundo: "#ff5fa2",
    tecnica: "Modelar sem linhas",
    resumo: "Três esferas e uma ponte, feitas só com sombra.",
    aprende: "O nariz quase não tem contornos. Se lhe desenhares os lados com uma linha, fica logo com ar de boneco.",
    passos: [
      { t: "Três círculos e uma ponte", p: "Um círculo grande para a ponta e dois mais pequenos, encostados, para as asas. Duas linhas leves sobem até às sobrancelhas.", lapis: "HB, muito leve", guia: [el(200, 270, 40), el(150, 288, 27), el(250, 288, 27), "M172 120Q188 180 178 236M228 120Q212 180 222 236"] },
      { t: "Narinas e asas", p: "As narinas são vírgulas deitadas, não círculos. Uma curva curta de cada lado marca as asas. Das pálpebras, basta a posição.", lapis: "HB", traco: ["M158 320Q168 302 184 313Q172 320 158 320Z", "M242 320Q232 302 216 313Q228 320 242 320Z", "M136 312C118 302 124 268 142 264M264 312C282 302 276 268 258 264", "M186 318Q200 330 214 318"], guia: ["M10 142Q60 176 112 140M288 140Q340 176 390 142"] },
      { t: "Separa a luz da sombra", p: "A luz vem de cima, à esquerda. Fecha os olhos quase por completo, vê só duas zonas e enche a da sombra com um cinzento liso.", lapis: "HB deitado", limpa: true, funde: true, tom: [img("nariz", "sombras")] },
      { t: "O meio-tom", p: "Cobre também o lado da luz, muito ao de leve, e desfaz a fronteira entre as duas zonas. Já se percebe a bola da ponta.", lapis: "2H e HB", tom: [img("nariz", "meio")] },
      { t: "Dá volume", p: "Escurece em camadas: debaixo da ponta, na dobra das asas e no canto interno dos olhos. Segue a curva da pele com os riscos.", lapis: "2B e esfuminho", tom: [img("nariz", "volume")] },
      { t: "Narinas e brilho", p: "As narinas são o ponto mais escuro, com a borda desfeita. Depois tira com a borracha um risco de luz na ponte e uma mancha na ponta.", lapis: "4B e borracha moldável", tom: [img("nariz", "final"), luz(el(191, 262, 9, 7), 0.6, 4)] },
    ],
  },
  {
    slug: "labios-realistas", serie: "rosto", nome: "Uns lábios realistas", nivel: "Avançado", fundo: "#d4ff3a",
    tecnica: "Textura e volume",
    resumo: "O lábio de cima fica na sombra e o de baixo apanha a luz.",
    aprende: "A única linha forte é a do encontro dos lábios. O resto do contorno faz-se com a diferença de tom entre a boca e a pele.",
    passos: [
      { t: "Eixo e larguras", p: "Uma linha deitada para o meio da boca e outra ao alto, ao centro. Marca os cantos à mesma distância do centro.", lapis: "HB, muito leve", guia: ["M50 202H350", "M200 110V300", "M72 186V214M328 186V214"] },
      { t: "O contorno", p: "O lábio de cima faz um M aberto; o de baixo é uma taça, um pouco mais cheia. A linha do meio ondula, não é direita.", lapis: "HB", traco: [LAB_C, LAB_B] },
      { t: "O tom de base", p: "Apaga os eixos. O lábio de cima leva um cinzento médio, porque está virado para baixo. O de baixo fica mais claro.", lapis: "HB deitado", limpa: true, tom: [tom(el(200, 200, 190, 150), 0.1, 30), tom(LAB_C, 0.42, 1.5), tom(LAB_B, 0.24, 1.5)] },
      { t: "A linha do meio", p: "Escurece o encontro dos lábios, com mais força ao centro e nos cantos. Alarga um pouco a sombra para cima e para baixo.", lapis: "4B", tom: [riscos(MEIO, 3.4, 0.85, 0.9), riscos(MEIO, 12, 0.4, 5, `${LAB_C}${LAB_B}`), tom(`${el(76, 198, 9, 6)}${el(324, 198, 9, 6)}`, 0.6, 3.5), tom("M178 200Q200 212 222 200Q200 216 178 200Z", 0.7, 1.5)] },
      { t: "Dá volume", p: "O lábio de baixo é uma almofada: escurece nos cantos e junto à borda de baixo, e deixa o centro claro. No de cima, escurece à volta do bico do meio.", lapis: "2B e esfuminho", tom: [tom(`${TUDO}${el(196, 232, 82, 24)}`, 0.4, 13, LAB_B), tom("M72 198Q126 178 168 182Q190 176 200 192Q210 176 232 182Q280 180 328 198Q200 214 72 198Z", 0.4, 7, LAB_C), tom("M232 140L330 200L250 200Z", 0.24, 10, LAB_C)] },
      { t: "As rugas pequenas", p: "Riscos finos e curvos que saem da linha do meio, uns curtos e outros longos. Abrem para os lados, como um leque. Não os faças paralelos.", lapis: "2B bem afiado", tom: [tom(rugas(5, 36, true), 0.38, 0.4, LAB_C), tom(rugas(9, 40, false), 0.38, 0.4, LAB_B)] },
      { t: "A pele à volta", p: "Põe uma sombra por baixo do lábio inferior e outra, leve, no sulco de cima. Agora o contorno já pode desaparecer.", lapis: "2B e lenço", funde: true, tom: [tom("M132 276Q200 300 270 274Q250 312 200 314Q152 312 132 276Z", 0.46, 9, `${TUDO}${LAB_B}`), tom("M186 84Q192 116 188 140Q200 148 210 140Q206 112 212 84Z", 0.1, 8, `${TUDO}${LAB_C}`), tom(`${el(58, 202, 16, 20)}${el(344, 202, 18, 22)}`, 0.14, 11, `${TUDO}${LAB_C}${LAB_B}`)] },
      { t: "O brilho húmido", p: "Levanta pequenas manchas de luz no lábio de baixo, entre as rugas e nunca numa barra seguida. Acaba com um fio claro por cima do lábio superior.", lapis: "Borracha em ponta", tom: [luz(el(180, 230, 40, 12), 0.4, 9, LAB_B), luz([[158, 226, 8, 3], [178, 229, 9, 4], [172, 240, 12, 3], [216, 231, 8, 3]].map((a) => el(...a)).join(""), 0.75, 2.6, LAB_B), apaga("M104 176C140 156 166 139 180 138Q192 138 200 147Q208 138 220 138C234 139 256 150 280 164", 3, 0.75, 1.6), luz(`${el(160, 170, 14, 4)}${el(236, 170, 10, 3)}`, 0.35, 4, LAB_C)] },
    ],
  },
  {
    slug: "orelha-realista", serie: "rosto", nome: "Uma orelha realista", nivel: "Avançado", fundo: "#ff8a2b",
    tecnica: "Sombras encaixadas",
    resumo: "Um C por fora, um Y por dentro e uma cova escura.",
    aprende: "A orelha parece complicada, mas são sempre as mesmas peças: uma borda enrolada em C, uma crista em Y, a cova e o lóbulo.",
    passos: [
      { t: "Uma oval inclinada", p: "Mais larga em cima e um pouco deitada para trás. Divide-a em três partes: a cova fica na do meio e o lóbulo na de baixo.", lapis: "HB, muito leve", guia: ["M140 130C140 60 200 34 250 56C300 84 304 160 274 226C250 280 232 338 190 342C150 342 140 300 146 250Z", "M128 152H300M128 250H290"] },
      { t: "O C e o Y", p: "A borda nasce dentro da cova, sobe, dá a volta e desce até ao lóbulo. Dentro dela, a segunda crista abre em Y.", lapis: "HB, muito leve", guia: ["M196 214C160 200 136 150 142 108C150 66 200 50 230 56C276 68 294 120 270 200L246 250", "M178 268C220 270 246 230 246 176L232 128M246 172Q220 136 176 124"] },
      { t: "Passa o contorno a limpo", p: "Desenha as duas margens de cada crista. Onde uma passa à frente da outra, a linha da que está atrás para.", lapis: "HB", limpa: true, traco: linhas("orelha") },
      { t: "Marca as sombras", p: "As covas ficam todas à sombra. Enche-as com um só cinzento e deixa as cristas em branco.", lapis: "HB deitado", tom: [img("orelha", "sombras")] },
      { t: "Arredonda as cristas", p: "Cada crista é um tubo: clara em cima, com meio-tom dos lados. Trabalha uma de cada vez.", lapis: "2H e HB", funde: true, tom: [img("orelha", "meio")] },
      { t: "Escurece as covas", p: "Quanto mais fundo, mais escuro. O tom mais forte fica ao centro, atrás da saliência pequena que protege o ouvido.", lapis: "2B e 4B", tom: [img("orelha", "volume")] },
      { t: "Contraste e pele", p: "Reforça os escuros encostados às cristas e limpa a luz na borda de cima e no lóbulo. Sombreia a pele atrás, para a orelha sair do papel.", lapis: "4B e borracha em ponta", tom: [img("orelha", "final"), luz(`${el(226, 53, 16, 3)}${el(176, 302, 9, 8)}`, 0.55, 4)] },
    ],
  },
  {
    slug: "cabelo-realista", serie: "rosto", nome: "Uma madeixa de cabelo", nivel: "Avançado", fundo: "#c9bcff",
    tecnica: "Massas antes dos fios",
    resumo: "Primeiro as fitas, depois a sombra e só no fim os fios.",
    aprende: "Ninguém desenha cabelo fio a fio. Desenham-se fitas com luz e sombra, e meia dúzia de fios soltos faz o resto.",
    passos: [
      { t: "A forma toda", p: "Desenha o contorno da madeixa como se fosse uma fita larga, a ondular e a estreitar até à ponta.", lapis: "HB, muito leve", traco: [contornoCab] },
      { t: "Divide em mechas", p: "Três ou quatro linhas de cima a baixo, sempre a seguir a curva. As mechas têm larguras diferentes e juntam-se na ponta.", lapis: "HB, muito leve", traco: [0.2, 0.46, 0.62, 0.84].map((u) => troco(u, u, 0, 1)) },
      { t: "Marca onde bate a luz", p: "Onde a madeixa faz barriga, a luz brilha. Marca duas faixas atravessadas: é aí que vais poupar o papel.", lapis: "HB, muito leve", guia: ["M92 118Q190 150 292 118", "M94 174Q190 204 290 172", "M156 292Q200 312 240 292"] },
      { t: "Um tom de base", p: "Cobre tudo com um cinzento médio, com riscos no sentido do cabelo. Passa ao de leve nas faixas de luz.", lapis: "HB deitado", limpa: true, tom: [tom(contornoCab, 0.3, 1), tom(fios(2, 1, 0, 1), 0), luz(faixa(0.36, 0.17), 0.6, 12, contornoCab), luz(faixa(0.79, 0.1), 0.45, 9, contornoCab)] },
      { t: "A sombra entre as mechas", p: "Escurece um dos lados de cada divisão e os sítios onde a madeixa se afasta da luz. É a parte que dá volume.", lapis: "4B", tom: [...[[0.17, 0.25], [0.43, 0.49], [0.6, 0.68], [0.82, 0.88]].map(([a, b]) => tom(mecha(a, b), 0.55, 3, contornoCab)), tom(mecha(0, 1, 0, 0.17), 0.5, 13, contornoCab), tom(mecha(0, 1, 0.52, 0.68), 0.42, 13, contornoCab), tom(mecha(0.88, 1), 0.4, 6, contornoCab), tom(mecha(0, 1, 0.9, 1), 0.45, 9, contornoCab)] },
      { t: "Fios a partir do escuro", p: "Puxa riscos rápidos do escuro para a luz, a levantar o lápis antes do brilho. Faz o mesmo do lado de baixo, em sentido contrário.", lapis: "2B e 4B afiados", tom: [riscos(fios(13, 74, 0, 0.36, 0.16), 1, 0.55, 0, contornoCab), riscos(fios(31, 74, 0.4, 0.8, 0.12), 1, 0.55, 0, contornoCab), riscos(fios(47, 44, 0.8, 1, 0.06), 0.9, 0.55, 0, contornoCab), riscos(fios(53, 26, 0, 1), 0.7, 0.5, 0, contornoCab)] },
      { t: "Fios de luz", p: "Com a borracha cortada em bico, tira fios claros dentro do brilho e alguns que atravessam a sombra. Poucos e seguros.", lapis: "Borracha em ponta", tom: [apaga(fios(61, 34, 0.24, 0.5, 0.1), 1.2, 0.7, 0.2, contornoCab), apaga(fios(67, 18, 0.7, 0.9, 0.08), 1, 0.6, 0.2, contornoCab), apaga(fios(71, 9, 0.02, 0.95, 0.3), 0.9, 0.5, 0.2, contornoCab)] },
      { t: "Os fios soltos", p: "Apaga o contorno e deixa escapar alguns fios dos lados e da ponta. É essa pequena desordem que convence o olho.", lapis: "2B bem afiado", funde: true, tom: [riscos("M128 0C72 88 60 142 116 206M136 20C96 80 64 120 92 176M264 0C296 100 306 150 286 214M262 30C300 120 298 180 262 262M118 196C150 236 156 300 160 372M282 206C268 270 240 320 200 372M176 372C178 386 170 392 164 398M182 380C188 392 198 394 206 390M178 376Q182 390 180 400M92 150C76 176 96 206 124 232M246 280C232 320 214 344 214 368", 1, 0.6, 0.2), riscos("M134 0C84 84 66 136 122 202M258 0C286 92 300 146 282 208C262 268 236 326 184 394", 1.2, 0.4, 0.6), tom(mecha(0.44, 0.47, 0, 0.3), 0.45, 1.5, contornoCab), tom(mecha(0.61, 0.65, 0.48, 0.9), 0.5, 1.5, contornoCab)] },
    ],
  },
  {
    slug: "retrato-realista", serie: "rosto", nome: "Um retrato realista", nivel: "Avançado", fundo: "#d4ff3a",
    tecnica: "Do geral para o pormenor",
    resumo: "Olhos, nariz, boca e cabelo, agora todos juntos.",
    aprende: "Um retrato ganha-se nas medidas e nas sombras grandes. Se elas estiverem certas, os pormenores encaixam sozinhos.",
    passos: [
      { t: "As medidas", p: "Desenha a oval da cabeça e o eixo ao centro. Os olhos ficam a meio da altura, a base do nariz a meio caminho do queixo e a boca um pouco abaixo dela.", lapis: "HB, muito leve", guia: ["M200 42C268 42 300 92 298 164C296 246 258 342 200 342C142 342 104 246 102 164C100 92 132 42 200 42Z", "M200 30V356", "M92 200H308", "M150 264H250", "M160 291H240"] },
      { t: "Contorno e feições", p: "Fecha o rosto, as orelhas e o pescoço. A largura da cabeça são cinco olhos, e entre os dois cabe sempre mais um.", lapis: "HB", traco: [...linhas("rosto"), "M135 206Q152 182 173 205Q152 216 135 206ZM265 206Q248 182 227 205Q248 216 265 206Z", `${el(153, 200, 8)}${el(247, 200, 8)}`, "M130 184Q152 170 178 180M270 184Q248 170 222 180", "M184 262Q190 268 200 268Q210 268 216 262", "M170 290Q186 288 200 292Q214 288 230 290M170 290Q188 278 200 279Q212 278 230 290Q214 307 200 307Q186 307 170 290Z"] },
      { t: "As sombras grandes", p: "Ainda sem pormenores: um cinzento liso no lado contrário à luz, debaixo do nariz e no pescoço. Afasta-te e vê se já parece uma cabeça.", lapis: "HB deitado", limpa: true, tom: [img("rosto", "sombras")] },
      { t: "Modela a pele", p: "Junta o meio-tom e escurece devagar as órbitas, o lado do nariz e por baixo do queixo. Os volumes vêm antes dos olhos.", lapis: "2H, HB e esfuminho", funde: true, tom: [img("rosto", "volume")] },
      { t: "Os olhos", p: "Tudo o que fizeste na aula do olho, em ponto pequeno: íris, linha da pálpebra, um brilho. Os dois brilhos ficam do mesmo lado. Nas sobrancelhas, tom primeiro e pelos depois.", lapis: "2B e 4B afiados", tom: [img("rosto", "final"), ...olhoPequeno(OLHO_E, 232), ...olhoPequeno(OLHO_D, 188), ...sobrancelhaPequena(OLHO_E), ...sobrancelhaPequena(OLHO_D)] },
      { t: "A boca", p: "Lábio de cima escuro, lábio de baixo claro e a linha do meio bem marcada. Uma sombra curta por baixo empurra o lábio para a frente.", lapis: "HB e 4B", tom: mete([tom(LAB_C, 0.4, 5), tom(LAB_B, 0.24, 6), riscos(MEIO, 6, 0.8, 3), riscos(MEIO, 18, 0.3, 9), tom(`${TUDO}${el(196, 232, 82, 24)}`, 0.24, 14, LAB_B), tom(rugas(9, 22, false), 0.25, 1, LAB_B), luz(el(180, 230, 34, 9), 0.5, 7, LAB_B), tom("M136 284Q200 306 268 282Q250 326 200 328Q152 326 136 284Z", 0.32, 14)], LABIOS) },
      { t: "A massa do cabelo", p: "Aqui está apanhado atrás das orelhas, com risca de lado. Enche os dois lados com tom, um pouco acima do crânio, porque o cabelo tem espessura. Deixa uma faixa clara onde a cabeça faz a curva.", lapis: "2B deitado", tom: [riscos("M128 134C146 102 190 88 227 86C248 90 266 106 274 136", 9, 0.3, 5), ...RETRATO_CAB.map((c) => tom(c, 0.5, 1.4)), ...cabelos((l, i) => tom(l.mecha(0, 1, 0, 0.16), 0.5, 7, RETRATO_CAB[i])), ...cabelos((l, i) => tom(l.mecha(0, 1, 0.62, 1), 0.55, 9, RETRATO_CAB[i])), ...cabelos((l, i) => tom(l.mecha(0, 1, 0.3, 0.62), i ? 0.45 : 0.15, 8, RETRATO_CAB[i])), ...cabelos((l, i) => luz(l.faixa(0.27, 0.1), i ? 0.28 : 0.55, 8, RETRATO_CAB[i]))] },
      { t: "Fios e últimos ajustes", p: "Riscos que saem da risca e acompanham a cabeça até à orelha, alguns claros com a borracha e poucos soltos. Compara os escuros todos: os mais fortes ficam nas pupilas, nas narinas e no cabelo junto às orelhas.", lapis: "4B afiado e borracha em ponta", tom: [...cabelos((l, i) => riscos(l.fios(13 + i, 52, 0, 0.26, 0.12), 0.9, 0.5)), ...cabelos((l, i) => riscos(l.fios(33 + i, 52, 0.26, 1, 0.12), 0.9, 0.5)), ...cabelos((l, i) => riscos(l.fios(43 + i, 14, 0, 1), 0.8, 0.45)), ...cabelos((l, i) => apaga(l.fios(63 + i, 16, 0.14, 0.44, 0.12), 0.8, 0.6)), ...cabelos((l, i) => apaga(l.fios(83 + i, 8, 0.3, 0.95, 0.3), 0.7, 0.35)), apaga("M222 36Q226 58 227 80", 1.6, 0.6, 0.6), riscos("M222 34C168 14 104 40 93 112M224 33C268 18 302 48 308 114M190 24C150 24 116 48 102 90M127 132C116 156 116 184 118 212M130 128C120 160 122 190 114 226M275 132C286 156 286 188 284 214M227 82C206 82 180 90 160 104", 0.7, 0.5)] },
    ],
  },
  {
    slug: "dedo-realista", serie: "maos", nome: "Um dedo de perto", nivel: "Avançado", fundo: "#9fd6ff",
    tecnica: "Pregas e unha",
    resumo: "Três cilindros, uma unha e as pregas do nó.",
    aprende: "As pregas não são riscos soltos: são sulcos, com um lado escuro e outro claro. Aprende-as num dedo antes de passares à mão inteira.",
    passos: [
      { t: "O eixo e os nós", p: "Traça uma linha um pouco dobrada e marca as articulações com círculos. Os troços ficam mais curtos à medida que chegas à ponta.", lapis: "HB, muito leve", guia: [ossos([[118, 400], [150, 268], [196, 140], [226, 50]]), el(150, 268, 54), el(196, 140, 48), el(226, 50, 36)] },
      { t: "O contorno", p: "Liga os círculos. O dedo alarga ligeiramente nos nós e estreita entre eles; se os lados forem direitos, parece um tubo.", lapis: "HB", limpa: true, traco: linhas("dedo") },
      { t: "Luz e sombra", p: "Um cilindro iluminado de lado tem uma faixa de sombra ao comprido. Marca-a de uma ponta à outra.", lapis: "HB deitado", tom: [img("dedo", "sombras")] },
      { t: "O meio-tom", p: "Escurece aos poucos do lado da luz para o da sombra, com riscos curvos que abraçam o dedo.", lapis: "2H e HB", tom: [img("dedo", "meio")] },
      { t: "Dá volume", p: "Reforça a sombra, mas deixa um fio mais claro junto à borda: é luz que vem de trás. O contorno já não faz falta.", lapis: "2B e esfuminho", funde: true, tom: [img("dedo", "volume")] },
      { t: "Pregas e unha", p: "As pregas são curvas curtas, abertas para um lado e para o outro do nó. A unha encaixa na pele: sombra fina à volta, meia-lua clara em baixo e um brilho ao comprido.", lapis: "4B afiado e borracha em ponta", tom: [img("dedo", "final"), apaga("M209 58L199 94", 5, 0.55, 2)] },
    ],
  },
  {
    slug: "mao-aberta-realista", serie: "maos", nome: "Uma mão aberta", nivel: "Avançado", fundo: "#ffd84d",
    tecnica: "Proporções e articulações",
    resumo: "As medidas que evitam dedos em forma de salsicha.",
    aprende: "O dedo médio tem mais ou menos o comprimento das costas da mão. E os nós não ficam em linha reta: fazem um arco.",
    passos: [
      { t: "A palma e o pulso", p: "Uma forma de pá, mais larga em cima, e duas linhas para o pulso. Por cima, um arco marca os nós dos dedos.", lapis: "HB, muito leve", guia: ["M136 222Q190 176 256 206L262 290Q250 330 232 344H160Q136 300 136 222Z", "M160 344V400M232 344V400"] },
      { t: "Os ossos", p: "Uma linha por dedo, a abrir em leque, com um círculo pequeno em cada articulação. O polegar sai do lado, perto do pulso.", lapis: "HB, muito leve", guia: [ossos(...ABERTA, ABERTA_P), cheia(nos(4, ...ABERTA, ABERTA_P)), "M101 113Q150 40 217 45Q256 50 275 73"] },
      { t: "O contorno", p: "Veste os ossos. Entre os dedos há sempre uma prega de pele em forma de U, nunca um V fechado.", lapis: "HB", limpa: true, traco: linhas("mao-aberta") },
      { t: "Luz e sombra", p: "Com a luz à esquerda, cada dedo tem a sua faixa de sombra à direita. Faz todas com o mesmo cinzento.", lapis: "HB deitado", tom: [img("mao-aberta", "sombras")] },
      { t: "Cilindros e caixa", p: "Sombreia cada dedo como um cilindro e as costas da mão como uma caixa de cantos redondos.", lapis: "2H e HB", tom: [img("mao-aberta", "meio")] },
      { t: "Dá volume", p: "Escurece entre os dedos, à volta dos nós e na base do polegar. Podes deixar desaparecer o contorno do lado da luz.", lapis: "2B e esfuminho", funde: true, tom: [img("mao-aberta", "volume")] },
      { t: "Unhas, pregas e tendões", p: "As unhas seguem a direção do dedo. Os tendões são só uma luz e uma sombra muito leves: com força a mais, a mão envelhece.", lapis: "4B afiado e borracha em ponta", tom: [img("mao-aberta", "final")] },
    ],
  },
  {
    slug: "punho-realista", serie: "maos", nome: "Um punho fechado", nivel: "Avançado", fundo: "#ff5fa2",
    tecnica: "Blocos e sobreposição",
    resumo: "Uma caixa, quatro dedos dobrados e o polegar por cima.",
    aprende: "Quando uma forma passa à frente de outra, faz-lhe sombra. No punho, é isso que separa os dedos.",
    passos: [
      { t: "A caixa", p: "Um bloco um pouco mais largo em cima e o pulso por baixo. A linha dos nós desce para o lado do mindinho.", lapis: "HB, muito leve", guia: ["M112 124L200 84L294 100L298 206L106 214Z", "M106 214Q112 300 158 346M298 206L334 262Q318 320 260 346", "M160 346V400M256 346V400"] },
      { t: "Divide os dedos", p: "Quatro colunas de larguras diferentes, com o médio mais alto. O polegar atravessa por baixo, em duas partes.", lapis: "HB, muito leve", guia: ["M154 106L156 212M198 86L200 214M244 90L246 200", "M328 262L268 218L204 222", el(268, 218, 23), el(204, 222, 16)] },
      { t: "O contorno", p: "Arredonda os cantos. As linhas do polegar passam à frente; as dos outros dedos param quando chegam a ele.", lapis: "HB", limpa: true, traco: [...linhas("punho"), "M153 128Q149 170 154 214", "M198 116Q196 164 199 204", "M245 116Q248 160 246 198", "M112 214Q132 246 154 220Q170 242 188 230"] },
      { t: "Luz e sombra", p: "O polegar faz sombra na palma e cada dedo faz sombra no do lado. Enche tudo com um só tom.", lapis: "HB deitado", tom: [img("punho", "sombras")] },
      { t: "O meio-tom", p: "O cimo de cada dedo vira para a luz e fica claro. A parte da frente leva um cinzento leve.", lapis: "2H e HB", tom: [img("punho", "meio")] },
      { t: "Dá volume", p: "Puxa pelos escuros nas frestas entre os dedos e na cova por baixo do polegar. É o contraste que dá força ao punho.", lapis: "2B e 4B", funde: true, tom: [img("punho", "volume")] },
      { t: "Pregas e unha", p: "Nos dedos dobrados, a pele estica por fora e quase não tem pregas. Marca-as ao de leve e acaba a unha do polegar.", lapis: "4B afiado e borracha em ponta", tom: [img("punho", "final")] },
    ],
  },
  {
    slug: "mao-lapis-realista", serie: "maos", nome: "Uma mão a segurar um lápis", nivel: "Avançado", fundo: "#c9bcff",
    tecnica: "Mão com objeto",
    resumo: "O melhor modelo está sempre contigo: a tua outra mão.",
    aprende: "Desenha primeiro o objeto e só depois a mão que o agarra. Se fizeres ao contrário, o lápis sai torto.",
    passos: [
      { t: "O lápis e a palma", p: "Uma linha inclinada para o lápis, inteira, mesmo onde os dedos a vão tapar. Atrás, uma oval para a palma e o braço a sair dela.", lapis: "HB, muito leve", guia: ["M62 356L262 30", "M262 200Q300 164 350 196Q394 250 378 320Q330 356 262 336Q236 300 262 200Z", "M372 236L400 262M340 346L400 392"] },
      { t: "Indicador e polegar", p: "São eles que seguram. O indicador dobra por cima do lápis e o polegar vem ao encontro dele. Marca as articulações.", lapis: "HB, muito leve", guia: [ossos(LAPIS_I, LAPIS_P), cheia(nos(5, LAPIS_I, LAPIS_P))] },
      { t: "Os dedos de trás", p: "O médio apoia o lápis por baixo. O anelar e o mindinho recolhem, cada um um pouco mais curto do que o anterior.", lapis: "HB, muito leve", guia: [ossos(LAPIS_M, ...LAPIS_R), cheia(nos(4, LAPIS_M, ...LAPIS_R))] },
      { t: "O contorno", p: "Desenha da frente para trás: indicador, polegar, lápis e só no fim os outros dedos. Assim nenhuma linha atravessa o que está à frente.", lapis: "HB", limpa: true, traco: linhas("mao-lapis") },
      { t: "Luz e sombra", p: "O indicador e o polegar apanham a luz. Os dedos de trás ficam quase todos na sombra: junta-os numa só mancha.", lapis: "HB deitado", tom: [img("mao-lapis", "sombras")] },
      { t: "Dá volume", p: "Modela primeiro os dedos da frente, com contraste. Nos de trás usa menos pormenor, para ficarem mais longe.", lapis: "2B e esfuminho", funde: true, tom: [img("mao-lapis", "meio"), img("mao-lapis", "volume")] },
      { t: "Pregas, unhas e lápis", p: "Marca as pregas onde os dedos dobram e as unhas a seguir a inclinação deles. No lápis, um fio de luz a todo o comprimento.", lapis: "4B afiado e borracha em ponta", tom: [img("mao-lapis", "final"), tom("M62 356L73 325L83 331Z", 0.75, 0.5)] },
    ],
  },
];
