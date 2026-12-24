# Drawlumi

Tutoriais de desenho passo a passo, só com imagens e texto, em português de Portugal: [drawlumi.com](https://drawlumi.com). Site estático, sem dependências, contas, publicidade ou estatísticas.

- `src/tutoriais.mjs`: os tutoriais. Cada passo tem título, texto e as linhas do desenho em SVG; o formato está explicado no topo.
- `build.mjs`: gera as páginas em `dist/`.
- `src/estilo.css`, `src/passos.js`: aspeto e navegação passo a passo. Sem JavaScript aparecem todos os passos seguidos.
- `static/`: letras, ícones e o `sw.js` que retira a app antiga dos telemóveis.

Ver no computador: `node build.mjs && npx serve dist`.

Para um tutorial novo, acrescentar um bloco em `src/tutoriais.mjs`: a página, o cartão na entrada e o sitemap saem sozinhos.

Cada push na `main` gera o site e publica no GitHub Pages (`.github/workflows/pages.yml`).
