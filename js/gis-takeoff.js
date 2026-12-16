// /estimating/gis-takeoff: the owner / contractor lens on the property map, and the Alternate 2 quantity sheet.
(() => {
  const app = document.querySelector(".es-propapp");
  if (app) {
    const buttons = app.querySelectorAll("[data-lens-btn]");
    const parts = app.querySelectorAll("[data-lens-show]");
    function lens(name) {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lensBtn === name)));
      parts.forEach((p) => { p.hidden = p.dataset.lensShow !== name; });
    }
    app.querySelector("[data-lens-switch]").hidden = false;
    app.querySelector("[data-lens-static]").hidden = true;
    buttons.forEach((b) => b.addEventListener("click", () => lens(b.dataset.lensBtn)));
    if (location.hash === "#owner") lens("owner");
  }
  const panel = document.querySelector("[data-gis-decision]");
  if (!panel) return;
  const alternate = panel.querySelector("[data-gis-alt]");
  const area = panel.querySelector("[data-gis-area]");
  const state = panel.querySelector("[data-gis-state]");
  const download = panel.querySelector("[data-gis-download]");
  function showScope() {
    const include = alternate.checked;
    area.textContent = (include ? panel.dataset.full : panel.dataset.base) + " SF";
    state.textContent = include ? "measured incl. asphalt and Alternate 2" : "measured incl. asphalt";
    download.href = include ? panel.dataset.fullFile : panel.dataset.baseFile;
    download.textContent = include ? "Download quantities with Alternate 2" : "Download base quantities";
  }
  panel.querySelector("[data-gis-choice]").hidden = false;
  panel.querySelector("[data-gis-fallback]").hidden = true;
  alternate.addEventListener("change", showScope);
  window.addEventListener("pageshow", showScope);
  showScope();
})();
