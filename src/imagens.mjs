/** Nome do ficheiro das imagens de um tutorial: o que as pessoas escrevem no Google. */
export const nomeImagem = (t) => `como-desenhar-${t.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
/** Folha com todos os passos: colunas e, quando a última linha fica certa com mais um quadro, o desenho terminado. */
export function folha(t) {
  const n = t.passos.length, colunas = (n + 1) % 3 === 0 || n % 3 === 0 ? 3 : 2, comFinal = n % colunas !== 0;
  const linhas = Math.ceil((n + (comFinal ? 1 : 0)) / colunas), lado = (1200 - 48 * 2 - 24 * (colunas - 1)) / colunas;
  return { colunas, comFinal, lado, largura: 1200, altura: Math.round(210 + linhas * (lado + 76) + 70) };
}
