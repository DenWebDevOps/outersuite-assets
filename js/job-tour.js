(() => {
  const tour = document.querySelector("[data-job-tour]");
  if (!tour) return;
  const buttons = [...tour.querySelectorAll("[data-step]")];
  const panels = [...tour.querySelectorAll("[data-step-panel]")];
  let restoring = false;
  // site.js handles the active button and visible panel for stage controls.
  function restore() {
    const hash = location.hash;
    const index = panels.findIndex(panel => "#" + panel.id === hash);
    if (index < 0 && hash && hash !== "#job-walkthrough") return;
    restoring = true;
    buttons[Math.max(0, index)].click();
    restoring = false;
  }
  for (const [index, button] of buttons.entries()) {
    button.addEventListener("click", () => {
      const hash = "#" + panels[index].id;
      if (!restoring && location.hash !== hash) history.pushState(history.state, "", hash);
    });
    button.addEventListener("keydown", event => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      let next;
      if (event.key === "ArrowRight") next = (index + 1) % buttons.length;
      else if (event.key === "ArrowLeft") next = (index + buttons.length - 1) % buttons.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = buttons.length - 1;
      else return;
      event.preventDefault();
      buttons[next].click();
      buttons[next].focus();
    });
  }
  for (const link of tour.querySelectorAll("a.job-stage-nav")) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const index = panels.findIndex(panel => "#" + panel.id === link.hash);
      if (index < 0) return;
      event.preventDefault();
      buttons[index].click();
      buttons[index].focus({preventScroll:true});
      tour.scrollIntoView({block:"start"});
    });
  }
  tour.querySelector("[data-job-stage-buttons]").hidden = false;
  restore();
  window.addEventListener("hashchange", restore);
  window.addEventListener("pageshow", restore);
})();
