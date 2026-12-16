// /estimating/cost-books: the 50-state picker. Each tile carries its state's illustrative index and metros;
// the panel reprices two sample rates (Roof C modified bitumen, Denver base; partitions, Austin base).
(() => {
  const root = document.querySelector("[data-states]");
  if (!root) return;
  const roof = Number(root.dataset.roof), roofBase = Number(root.dataset.roofBase);
  const part = Number(root.dataset.part), partBase = Number(root.dataset.partBase);
  const name = root.querySelector("[data-st-name]");
  const ix = root.querySelector("[data-st-ix]");
  const rows = root.querySelector("[data-st-rows]");
  const tiles = root.querySelectorAll("[data-st]");
  const cell = (text, right) => {
    const td = document.createElement("td");
    if (right) td.className = "r";
    td.textContent = text;
    return td;
  };
  function show(tile) {
    tiles.forEach((t) => {
      const on = t === tile;
      t.classList.toggle("on", on);
      t.setAttribute("aria-pressed", String(on));
    });
    const index = Number(tile.dataset.ix);
    name.textContent = tile.dataset.name;
    ix.textContent = index.toFixed(2);
    rows.replaceChildren(...tile.dataset.metros.split(";").map((m) => {
      const [city, adj] = m.split("|");
      const a = Number(adj);
      const f = index * (1 + a / 100);
      const tr = document.createElement("tr");
      tr.append(cell(city), cell(a === 0 ? "Base" : (a > 0 ? "+" : "") + a + "%", true), cell(f.toFixed(3), true),
        cell("$" + (roof * f / roofBase).toFixed(2), true), cell("$" + (part * f / partBase).toFixed(2), true));
      return tr;
    }));
  }
  tiles.forEach((t) => t.addEventListener("click", () => show(t)));
})();
