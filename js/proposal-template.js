const builder = document.querySelector("#template-builder");
if (builder) {
  const settings = builder.querySelector("[data-template-controls]");
  const file = builder.querySelector("[data-template-file]");
  const versions = builder.querySelector(".template-files");
  const rows = builder.querySelector("[data-template-rows]");
  function review() {
    const layout = settings.querySelector("input[name=row-layout]:checked").value;
    const flags = [];
    for (const choice of settings.querySelectorAll("[data-term]")) {
      const clause = builder.querySelector('[data-preview-term="' + choice.dataset.term + '"]');
      clause.textContent = choice.checked ? clause.dataset.original : clause.dataset.field;
      clause.classList.toggle("retained", choice.checked);
      flags.push(Number(choice.checked));
    }
    const template = builder.querySelector('template[data-rows="' + layout + '"]');
    const body = template.content.querySelector("tbody").cloneNode(true);
    rows.replaceChildren(...body.children);
    const count = flags.filter(Boolean).length;
    const rowCount = rows.children.length;
    builder.querySelector("#selected-template").textContent =
      rowCount + (rowCount === 1 ? " pricing row" : " pricing rows") + " · " +
      count + (count === 1 ? " retained clause" : " retained clauses");
    const key = [layout, ...flags].join("-");
    const version = versions.querySelector('[data-version="' + key + '"]');
    file.href = version.href;
  }
  settings.addEventListener("change", review);
  settings.hidden = false;
  versions.hidden = true;
  review();
}
