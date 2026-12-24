// Tutoriais. Folha de 400 x 400. Cada passo tem:
//   t, p      título e explicação
//   guia      linhas de apoio, a lápis leve (tracejadas); desaparecem no passo com limpa: true
//   traco     linhas definitivas · grosso: linhas mais grossas
//   cor       [caminho, cor, certa], por baixo do traço, no passo de pintar. A cor sai um pouco ao lado do
//             traço, como numa impressão antiga; com certa: true fica no sítio (olhos e detalhes pequenos)
const el = (x, y, a, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;

/** Círculo de raio r numa face inclinada do cubo: sobe ou desce k por cada unidade para a direita. */
const pinta = (x, y, r, k) => {
  const c = r * 0.5523, p = (a, b) => `${(x + a * 0.88).toFixed(1)} ${(y + b + a * k).toFixed(1)}`;
  return `M${p(-r, 0)}C${p(-r, -c)} ${p(-c, -r)} ${p(0, -r)}C${p(c, -r)} ${p(r, -c)} ${p(r, 0)}C${p(r, c)} ${p(c, r)} ${p(0, r)}C${p(-c, r)} ${p(-r, c)} ${p(-r, 0)}Z`;
};

export default [
  {
    slug: "cubo", nome: "Um dado em 3D", nivel: "Fácil", fundo: "#ff8a2b",
    resumo: "Três linhas em forma de Y e o papel ganha profundidade.",
    aprende: "Com três direções de linha consegues desenhar qualquer caixa: um dado, um prédio, um presente.",
    passos: [
      { t: "Desenha um Y", p: "Uma linha para baixo e duas a subir para os lados. As três partem do mesmo ponto, que vai ser o canto mais perto de ti.", traco: ["M200 190L90 130", "M200 190L310 130", "M200 190V320"] },
      { t: "Fecha a face esquerda", p: "Desce uma linha da ponta esquerda, do tamanho da linha do meio. Depois liga as duas em baixo.", traco: ["M90 130V258L200 320"] },
      { t: "Fecha a face direita", p: "Faz o mesmo do outro lado. As linhas de baixo têm a mesma inclinação das de cima.", traco: ["M310 130V258L200 320"] },
      { t: "Põe a tampa", p: "Duas linhas a subir até se encontrarem. A tampa parece um losango achatado.", traco: ["M90 130L200 72L310 130"] },
      { t: "Marca as pintas", p: "Em cada face, a pinta é uma oval deitada para o mesmo lado da face. Se fizeres círculos perfeitos, o dado perde o efeito.", traco: [el(200, 131, 17, 9), pinta(120, 183, 13, 0.48), pinta(170, 267, 13, 0.48), pinta(284, 176, 13, -0.48), pinta(255, 224, 13, -0.48), pinta(226, 272, 13, -0.48)] },
      { t: "Pinta com três tons", p: "Escolhe uma cor só: clara na tampa, média de um lado, escura do outro. É a diferença entre os tons que faz o dado saltar do papel.", traco: ["M212 330L330 282M236 334L338 294M262 336L342 306"], cor: [["M90 130L200 72L310 130L200 190Z", "#fff3b8"], ["M90 130L200 190V320L90 258Z", "#ffd84d"], ["M310 130L200 190V320L310 258Z", "#e39a1c"], [el(200, 131, 17, 9), "#16131f", true], ...[[120, 183, 0.48], [170, 267, 0.48], [284, 176, -0.48], [255, 224, -0.48], [226, 272, -0.48]].map(([x, y, k]) => [pinta(x, y, 13, k), "#16131f", true])] },
    ],
  },
  {
    slug: "gato", nome: "Um gato sentado", nivel: "Fácil", fundo: "#9fd6ff",
    resumo: "Duas ovais, duas orelhas e uma cauda enrolada.",
    aprende: "Quase todos os animais começam por duas ovais: uma para a cabeça e outra para o corpo.",
    passos: [
      { t: "Duas ovais, ao de leve", p: "Uma deitada para a cabeça e uma maior, em pé, para o corpo. Carrega pouco no lápis, porque estas linhas vão ser apagadas.", guia: [el(200, 148, 78, 66), el(200, 286, 72, 76)] },
      { t: "Cabeça e orelhas", p: "Segue a oval e, em cima, sobe dois bicos arredondados. Entre as orelhas a cabeça é quase direita.", traco: ["M128 122L122 56Q124 48 132 54L168 84Q200 76 232 84L268 54Q276 48 278 56L272 122Q286 150 274 178Q250 216 200 216Q150 216 126 178Q114 150 128 122Z"] },
      { t: "A cara", p: "Olhos a meio da cabeça, bem afastados. O nariz é um triângulo pequeno e a boca são duas curvas que saem dele.", traco: [el(166, 146, 10, 14), el(234, 146, 10, 14), "M191 168H209L200 178Z", "M200 178Q198 194 180 190M200 178Q202 194 220 190"] },
      { t: "O corpo", p: "Desce uma curva de cada lado, mais larga em baixo, como uma pera.", traco: ["M150 209Q124 256 124 326Q124 362 152 362H248Q276 362 276 326Q276 256 250 209"] },
      { t: "Patas e cauda", p: "As patas da frente ficam ao centro. A cauda sai de trás, sobe e enrola na ponta.", traco: ["M174 276Q170 320 170 346M226 276Q230 320 230 346M200 302V362M170 346Q160 350 160 362M230 346Q240 350 240 362", "M276 338Q334 346 340 296Q342 256 316 250Q300 250 306 264Q318 274 312 294Q304 314 275 308"] },
      { t: "Apaga as ovais e junta os detalhes", p: "Agora os bigodes, o interior das orelhas e as riscas. Riscas curtas e poucas ficam melhor do que muitas.", limpa: true, traco: ["M108 158L58 148M108 174L60 180M292 158L342 148M292 174L340 180", "M136 78L139 104M264 78L261 104", "M186 84V104M200 81V110M214 84V104", "M128 290L146 294M126 312L144 314M272 290L254 294"] },
      { t: "Pinta", p: "Laranja, cinzento, preto: há gatos de todas as cores. Nos olhos, deixa um pontinho branco por pintar para parecerem vivos.", cor: [["M128 122L122 56Q124 48 132 54L168 84Q200 76 232 84L268 54Q276 48 278 56L272 122Q286 150 274 178Q250 216 200 216Q150 216 126 178Q114 150 128 122Z", "#ff8a2b"], ["M150 209Q124 256 124 326Q124 362 152 362H248Q276 362 276 326Q276 256 250 209Z", "#ff8a2b"], ["M276 338Q334 346 340 296Q342 256 316 250Q300 250 306 264Q318 274 312 294Q304 314 275 308Z", "#ff8a2b"], [el(166, 146, 10, 14), "#16131f", true], [el(234, 146, 10, 14), "#16131f", true], [el(169, 140, 4), "#ffffff", true], [el(237, 140, 4), "#ffffff", true], ["M191 168H209L200 178Z", "#ff5fa2", true]] },
    ],
  },
  {
    slug: "olho-manga", nome: "Um olho de manga", nivel: "Médio", fundo: "#c9bcff",
    resumo: "O brilho certo no sítio certo é o que lhe dá vida.",
    aprende: "Nos olhos de manga a linha de cima é grossa e a de baixo quase não se vê.",
    passos: [
      { t: "A pálpebra de cima", p: "Um arco largo e grosso, mais inclinado de um lado. Passa o lápis duas ou três vezes para engrossar.", grosso: ["M70 200Q120 110 210 108Q300 110 340 190"] },
      { t: "A linha de baixo", p: "Uma curva suave, mais curta do que a de cima. Deixa os cantos abertos: não ligues as duas linhas.", traco: ["M118 270Q196 312 290 262"] },
      { t: "A íris", p: "Uma oval alta que começa na pálpebra. O topo fica escondido, por isso não o desenhes.", traco: ["M160 119Q136 160 142 210Q152 282 205 284Q260 282 270 210Q276 160 255 117"] },
      { t: "Pupila e brilhos", p: "Primeiro os dois brilhos, em cantos opostos. Só depois a pupila, sem passar por cima deles.", traco: [el(176, 152, 17, 20), el(243, 248, 9, 11), el(211, 214, 24, 38)] },
      { t: "Pestanas e dobra", p: "Poucas pestanas, juntas nos cantos e a apontar para fora. Por cima, uma linha fina marca a dobra da pálpebra.", traco: ["M80 182L46 166M96 160L66 134M118 140L98 108M318 150L346 120M334 174L372 156", "M128 92Q206 56 296 92"] },
      { t: "A sobrancelha", p: "É ela que mostra a emoção. Subida, o olho fica surpreendido; descida junto ao nariz, fica zangado.", traco: ["M92 54Q186 4 318 44Q194 28 92 54Z", "M164 246L176 236M182 266L190 252M206 272V258"] },
      { t: "Pinta em degradé", p: "Escuro em cima, junto à pálpebra, e mais claro em baixo. Os brilhos ficam brancos.", cor: [["M160 119Q136 160 142 210Q152 282 205 284Q260 282 270 210Q276 160 255 117Q205 100 160 119Z", "#ff5fa2"], ["M160 119Q142 150 141 190Q205 168 271 190Q272 150 255 117Q205 100 160 119Z", "#4238ff"], [el(211, 214, 24, 38), "#16131f", true], [el(176, 152, 17, 20), "#ffffff", true], [el(243, 248, 9, 11), "#ffffff", true], ["M92 54Q186 4 318 44Q194 28 92 54Z", "#16131f", true]] },
    ],
  },
  {
    slug: "letra-graffiti", nome: "Uma letra de graffiti", nivel: "Médio", fundo: "#ff5fa2",
    resumo: "Engorda um A, dá-lhe volume e põe-lhe uma coroa.",
    aprende: "O truque serve para o alfabeto todo: esqueleto, contorno à volta, sombra sempre para o mesmo lado.",
    passos: [
      { t: "O esqueleto", p: "Escreve um A grande e simples, ao de leve. Deixa espaço livre a toda a volta.", guia: ["M116 330L200 94L284 330M150 250H250"] },
      { t: "Engorda a letra", p: "Contorna o esqueleto à distância de um dedo, com os cantos redondos, como se a letra fosse um balão.", traco: ["M200 60Q236 60 246 96L318 318Q326 352 292 358Q262 362 252 332L242 300H158L148 332Q138 362 108 358Q74 352 82 318L154 96Q164 60 200 60Z"] },
      { t: "Abre o buraco e apaga o esqueleto", p: "No meio, um triângulo pequeno de cantos redondos. Quanto mais gorda a letra, menor o buraco.", limpa: true, traco: ["M200 152Q206 152 208 162L224 226Q224 236 214 236H186Q176 236 176 226L192 162Q194 152 200 152Z"] },
      { t: "Dá-lhe volume", p: "Repete o contorno um pouco para a direita e para baixo, só onde se vê. Liga os cantos com linhas curtas.", traco: ["M246 96L270 114L342 336Q350 372 316 380Q294 382 281 356M292 358L316 380", "M108 358Q116 380 136 380Q164 380 174 350L182 322H249M158 300L182 322", "M203 170L192 236"] },
      { t: "A coroa", p: "Três bicos com o do meio mais alto. É um clássico do graffiti.", traco: ["M164 46L156 12L182 28L200 4L218 28L244 12L236 46Z"] },
      { t: "Brilhos e salpicos", p: "Um risco de luz no lado de cima à esquerda e alguns traços soltos à volta, para dar energia.", traco: ["M176 104Q180 84 196 78", "M102 312L112 280M98 330V332", "M52 120L76 136M40 168H68M58 216L78 206", "M352 96L330 110M364 146H336M356 196L338 186"] },
      { t: "Pinta", p: "Cor viva na letra e uma cor escura no volume. Se pintares com marcador, começa sempre pela cor mais clara.", cor: [["M246 96L270 114L342 336Q350 372 316 380Q294 382 281 356L292 358Q326 352 318 318Z", "#4238ff", true], ["M108 358Q116 380 136 380Q164 380 174 350L182 322L158 300L148 332Q138 362 108 358Z", "#4238ff", true], ["M158 300H242L249 322H182Z", "#4238ff", true], ["M200 152Q194 152 192 162L176 226Q176 236 186 236H192L203 170Z", "#4238ff", true], ["M200 60Q236 60 246 96L318 318Q326 352 292 358Q262 362 252 332L242 300H158L148 332Q138 362 108 358Q74 352 82 318L154 96Q164 60 200 60ZM200 152Q194 152 192 162L176 226Q176 236 186 236H214Q224 236 224 226L208 162Q206 152 200 152Z", "#d4ff3a"], ["M164 46L156 12L182 28L200 4L218 28L244 12L236 46Z", "#ffd84d"]] },
    ],
  },
  {
    slug: "dragao", nome: "Um dragão bebé", nivel: "Médio", fundo: "#ffd84d",
    resumo: "Cabeça grande, asas pequenas e um dente de fora.",
    aprende: "Para uma personagem parecer bebé, faz a cabeça quase do tamanho do corpo.",
    passos: [
      { t: "Duas ovais, ao de leve", p: "A da cabeça é larga. A do corpo é mais estreita e fica encostada por baixo.", guia: [el(200, 140, 82, 67), el(200, 282, 68, 78)] },
      { t: "A cabeça", p: "Segue a oval, mas alarga as bochechas em baixo.", traco: ["M140 96Q112 128 122 166Q136 208 200 208Q264 208 278 166Q288 128 260 96Q230 72 200 72Q170 72 140 96Z"] },
      { t: "Cornos, orelhas e crista", p: "Os cornos curvam para fora. As orelhas parecem folhas com a ponta recortada. A crista é um bico só, ao centro.", traco: ["M160 82Q150 44 126 28Q124 66 140 96M240 82Q250 44 274 28Q276 66 260 96", "M119 138Q84 120 68 138Q88 146 84 166Q104 166 122 164M281 138Q316 120 332 138Q312 146 316 166Q296 166 278 164", "M183 73Q200 40 217 73"] },
      { t: "A cara", p: "Olhos grandes e afastados, cada um com um brilho. O sorriso é largo e tem um dente de fora.", traco: [el(164, 136, 15, 19), el(236, 136, 15, 19), el(169, 129, 5), el(241, 129, 5), "M190 168V173M210 168V173", "M164 180Q200 202 236 180", "M176 186L181 198L189 190"] },
      { t: "O corpo e a barriga", p: "Duas curvas para o corpo. Dentro, outra curva marca a barriga, com três linhas como degraus.", traco: ["M154 203Q128 250 132 306Q136 352 176 356H224Q264 352 268 306Q272 250 246 203", "M172 207Q148 270 164 330Q176 356 200 356Q224 356 236 330Q252 270 228 207", "M159 246Q200 260 241 246M157 282Q200 298 243 282M163 318Q200 332 237 318"] },
      { t: "Asas, patas e cauda", p: "As asas são pequenas e recortadas em baixo. A cauda acaba em seta. Apaga as ovais de apoio.", limpa: true, traco: ["M138 234Q92 194 44 212Q66 234 56 262Q80 254 92 280Q108 262 132 280M262 234Q308 194 356 212Q334 234 344 262Q320 254 308 280Q292 262 268 280", "M146 340Q114 342 114 362Q116 376 148 376H170Q186 374 182 356M254 340Q286 342 286 362Q284 376 252 376H230Q214 374 218 356", "M267 312Q312 326 334 304M284 350Q330 350 350 312M334 304L324 294L362 274L364 318L350 312"] },
      { t: "Pinta", p: "Uma cor para o corpo e outra mais clara para a barriga. Asas e cornos podem ter a mesma cor.", cor: [["M138 234Q92 194 44 212Q66 234 56 262Q80 254 92 280Q108 262 132 280ZM262 234Q308 194 356 212Q334 234 344 262Q320 254 308 280Q292 262 268 280Z", "#ff5fa2"], ["M160 82Q150 44 126 28Q124 66 140 96ZM240 82Q250 44 274 28Q276 66 260 96ZM183 73Q200 40 217 73Z", "#ff5fa2"], ["M267 312Q312 326 334 304L324 294L362 274L364 318L350 312Q330 350 284 350L250 344Z", "#4bbf73"], ["M119 138Q84 120 68 138Q88 146 84 166Q104 166 122 164ZM281 138Q316 120 332 138Q312 146 316 166Q296 166 278 164Z", "#4bbf73"], ["M154 203Q128 250 132 306Q136 352 176 356H224Q264 352 268 306Q272 250 246 203Z", "#4bbf73"], ["M172 207Q148 270 164 330Q176 356 200 356Q224 356 236 330Q252 270 228 207Z", "#fff3b8"], ["M146 340Q114 342 114 362Q116 376 148 376H170Q186 374 182 356ZM254 340Q286 342 286 362Q284 376 252 376H230Q214 374 218 356Z", "#4bbf73"], ["M140 96Q112 128 122 166Q136 208 200 208Q264 208 278 166Q288 128 260 96Q230 72 200 72Q170 72 140 96Z", "#4bbf73"], [el(164, 136, 15, 19), "#16131f", true], [el(236, 136, 15, 19), "#16131f", true], [el(169, 129, 5), "#ffffff", true], [el(241, 129, 5), "#ffffff", true], ["M176 186L181 198L189 190Z", "#ffffff", true]] },
    ],
  },
  {
    slug: "rosto", nome: "Um rosto de frente", nivel: "Desafio", fundo: "#d4ff3a",
    resumo: "As medidas que põem cada coisa no seu lugar.",
    aprende: "O erro mais comum é pôr os olhos na testa. Ficam a meio da cabeça, contando com o cabelo.",
    passos: [
      { t: "Um ovo de pernas para o ar", p: "Mais largo em cima e estreito no queixo. Ao de leve, porque é só um apoio.", guia: ["M200 50Q300 50 300 170Q300 260 250 320Q224 350 200 350Q176 350 150 320Q100 260 100 170Q100 50 200 50Z"] },
      { t: "As linhas de medida", p: "Uma linha ao alto, ao centro. Uma deitada a meio, para os olhos. Outra entre os olhos e o queixo, para o nariz. A boca fica logo abaixo.", guia: ["M200 40V362", "M88 200H312", "M112 275H288", "M140 304H260"] },
      { t: "Os olhos", p: "Entre os dois olhos cabe mais um olho. Desenha uma amêndoa de cada lado, a íris encostada em cima e a sobrancelha por cima.", traco: ["M138 203Q158 184 182 203Q160 217 138 203ZM218 203Q242 184 262 203Q240 217 218 203Z", el(160, 202, 8), el(240, 202, 8), "M132 182Q156 166 184 178M268 182Q244 166 216 178"] },
      { t: "Nariz e boca", p: "Do nariz basta a base. Na boca, a linha do meio é a mais escura; os lábios são só sugeridos.", traco: ["M186 262Q178 274 191 275Q200 282 209 275Q222 274 214 262", "M166 304Q184 302 200 306Q216 302 234 304", "M178 300Q190 294 200 297Q210 294 222 300M182 316Q200 324 218 316"] },
      { t: "Orelhas e queixo", p: "As orelhas vão da linha dos olhos à do nariz. Depois passa o contorno do rosto a limpo.", traco: ["M102 200Q82 190 84 216Q88 252 111 256M298 200Q318 190 316 216Q312 252 289 256", "M99 178L102 200M301 178L298 200M111 254Q126 290 150 320Q176 350 200 350Q224 350 250 320Q274 290 289 254"] },
      { t: "Cabelo e pescoço", p: "O cabelo tem volume: começa acima do ovo e cai sobre a testa. Apaga todas as linhas de apoio.", limpa: true, traco: ["M98 180Q66 66 160 34Q240 10 292 62Q330 104 302 180Q296 130 262 106Q210 132 150 114Q114 132 98 180Z", "M160 331V366Q112 374 80 396M240 331V366Q288 374 320 396", "M170 60Q210 44 252 66M150 84Q180 70 206 74"] },
      { t: "Pinta e sombreia", p: "Escurece um pouco debaixo do queixo e de um dos lados do nariz. A pele tem muitos tons: experimenta misturar castanho, laranja e rosa.", cor: [["M160 331V366Q112 374 80 396H320Q288 374 240 366V331L200 350Z", "#c97f55"], ["M102 200Q82 190 84 216Q88 252 111 256ZM298 200Q318 190 316 216Q312 252 289 256Z", "#eda67a"], ["M99 178Q110 110 200 100Q290 110 301 178L289 254Q274 290 250 320Q224 350 200 350Q176 350 150 320Q126 290 111 254Z", "#eda67a"], ["M138 203Q158 184 182 203Q160 217 138 203ZM218 203Q242 184 262 203Q240 217 218 203Z", "#ffffff", true], [el(160, 202, 8), "#4238ff", true], [el(240, 202, 8), "#4238ff", true], ["M166 304Q190 292 200 297Q210 292 234 304Q200 332 166 304Z", "#e0607a", true], ["M98 180Q66 66 160 34Q240 10 292 62Q330 104 302 180Q296 130 262 106Q210 132 150 114Q114 132 98 180Z", "#4238ff"]] },
    ],
  },
];
