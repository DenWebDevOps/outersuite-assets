(() => {
  const planner = document.querySelector(".walk-desk");
  const note = planner.querySelector("#walk-note");
  planner.querySelector("[data-walk-note]").hidden = false;
  for (const link of planner.querySelectorAll("[data-walk-brief]")) {
    link.addEventListener("click", event => {
      const text = note.value.trim();
      if (!text || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const sample = link.closest("article").querySelector("[data-brief-text]").content.textContent;
      const brief = sample + "\nInternal note for the estimator\n" + text + "\n";
      downloadFile(new Blob([brief], {type:"text/plain;charset=utf-8"}), link.pathname.split("/").pop().replace(/\.docx$/, "-with-note.txt"));
    });
  }
})();
