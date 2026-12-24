# Drawlumi

Tutoriais de desenho passo a passo, só com imagens e texto, em português de Portugal: [drawlumi.com](https://drawlumi.com). Site estático, sem dependências, contas ou publicidade. O Google Analytics (via Tag Manager, `GTM-MGHGJ39S`) só carrega depois de a pessoa aceitar.

- `src/tutoriais.mjs`: os tutoriais. Cada passo tem título, texto e as linhas do desenho em SVG; o formato está explicado no topo.
- `build.mjs`: gera as páginas em `dist/`.
- `src/estilo.css`, `src/passos.js`: aspeto e navegação passo a passo. Sem JavaScript aparecem todos os passos seguidos.
- `src/cookie-consent.js`: aviso de cookies. `src/instalar.js`: convite para instalar no telemóvel (o mesmo dos outros sites).
- `static/`: letras, ícones e o `sw.js` que retira a app antiga dos telemóveis.

Ver no computador: `node build.mjs && npx serve dist`.

Para um tutorial novo, acrescentar um bloco em `src/tutoriais.mjs`: a página, o cartão na entrada e o sitemap saem sozinhos. A imagem de partilha faz-se com `node build.mjs && node scripts/og.mjs` (precisa do Chrome) e guarda-se em `static/og/`; sem ela, é usada a do site.

Cada push na `main` gera o site e publica no GitHub Pages (`.github/workflows/pages.yml`).
