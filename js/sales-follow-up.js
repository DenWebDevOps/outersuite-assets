const salesWorkbench = document.querySelector("[data-sales-workbench]");
if (salesWorkbench) {
  const options = salesWorkbench.querySelector("[data-sales-options]");
  const stage = salesWorkbench.querySelector("[data-sales-stage]");
  const status = salesWorkbench.querySelector("[data-sales-status]");
  const panels = [...salesWorkbench.querySelectorAll("[data-sales-action]")];
  function showChoice() {
    const kind = options.querySelector(":checked").value;
    for (const panel of panels) {
      panel.hidden = panel.dataset.salesAction !== kind;
      if (!panel.hidden) {
        stage.textContent = panel.querySelector("[data-sales-preview]").hidden ? "Awaiting rep review" : "Reviewed draft";
      }
    }
    status.textContent = "";
  }
  for (const panel of panels) {
    const form = panel.querySelector("form");
    const title = form.querySelector("[data-sales-title]");
    const body = form.querySelector("[data-sales-body]");
    const preview = panel.querySelector("[data-sales-preview]");
    const reviewedTitle = preview.querySelector("[data-sales-preview-title]");
    const reviewedBody = preview.querySelector("[data-sales-preview-body]");
    panel.querySelector(".sales-static").hidden = true;
    form.hidden = false;
    [title, body].forEach(field => field.addEventListener("input", () => field.setCustomValidity("")));
    form.addEventListener("submit", event => {
      event.preventDefault();
      for (const field of [title, body]) {
        if (!field.value.trim()) {
          field.setCustomValidity("Enter some text to review.");
          field.reportValidity();
          return;
        }
      }
      reviewedTitle.textContent = title.value.trim();
      reviewedBody.textContent = body.value.trim();
      form.hidden = true;
      preview.hidden = false;
      stage.textContent = "Reviewed draft";
      status.textContent = "";
      reviewedTitle.focus();
    });
    form.querySelector("[data-sales-restore]").addEventListener("click", () => {
      form.reset();
      [title, body].forEach(field => field.setCustomValidity(""));
      status.textContent = "Sample wording restored.";
      title.focus();
    });
    preview.querySelector("[data-sales-revise]").addEventListener("click", () => {
      preview.hidden = true;
      form.hidden = false;
      stage.textContent = "Awaiting rep review";
      status.textContent = "";
      title.focus();
    });
    preview.querySelector("[data-sales-download]").addEventListener("click", () => {
      const content = reviewedTitle.textContent + "\n\n" + reviewedBody.textContent + "\n";
      downloadFile(new Blob([content], { type: "text/plain;charset=utf-8" }), "riverside-" + panel.dataset.salesAction + ".txt");
      status.textContent = "Reviewed text ready to download.";
    });
  }
  options.hidden = false;
  options.addEventListener("change", showChoice);
  showChoice();
}
