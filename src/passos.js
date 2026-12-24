// Página inicial: a régua percorre os passos do dragão
const lapis = document.querySelector("[data-lapis]");
if (lapis) {
  const range = lapis.querySelector("input"), out = lapis.querySelector("output"), nomes = range.dataset.nomes.split("|");
  lapis.querySelector(".regua").hidden = false;
  range.addEventListener("input", () => {
    lapis.querySelectorAll("[data-n]").forEach((d) => { d.hidden = d.dataset.n !== range.value; });
    out.textContent = nomes[range.value];
    range.setAttribute("aria-valuetext", nomes[range.value]);
  });
}
// Tutorial: um passo de cada vez. Sem JavaScript aparecem todos seguidos.
const lista = document.querySelector("[data-passos]");
if (lista) {
  const itens = [...lista.children], cmd = document.querySelector("[data-comandos]");
  const [antes, depois] = cmd.querySelectorAll("[data-ir]"), todos = cmd.querySelector("[data-todos]");
  let n = 0, um = true;
  const ler = () => { const m = /^#passo-(\d+)$/.exec(location.hash); return m ? Math.min(itens.length, Math.max(1, +m[1])) - 1 : 0; };
  const mostrar = (foco) => {
    lista.classList.toggle("um", um);
    itens.forEach((li, i) => li.classList.toggle("ativo", i === n));
    antes.hidden = depois.hidden = !um;
    antes.disabled = n === 0;
    depois.textContent = n === itens.length - 1 ? "Recomeçar" : "Seguinte";
    todos.textContent = um ? "Ver todos os passos" : "Ver um passo de cada vez";
    if (foco) itens[n].querySelector("h3").focus({ preventScroll: true });
  };
  const ir = (d) => {
    n = d > 0 && n === itens.length - 1 ? 0 : Math.min(itens.length - 1, Math.max(0, n + d));
    history.replaceState(null, "", `#passo-${n + 1}`);
    mostrar(true);
  };
  antes.addEventListener("click", () => ir(-1));
  depois.addEventListener("click", () => ir(1));
  todos.addEventListener("click", () => { um = !um; mostrar(false); });
  cmd.querySelector("[data-imprimir]").addEventListener("click", () => print());
  addEventListener("keydown", (e) => { if (um && !e.altKey && !e.ctrlKey && !e.metaKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) ir(e.key === "ArrowRight" ? 1 : -1); });
  addEventListener("hashchange", () => { n = ler(); mostrar(false); });
  n = ler(); cmd.hidden = false; mostrar(false);
}
