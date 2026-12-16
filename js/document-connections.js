const photoReport = document.querySelector("[data-photo-report]");
if (photoReport) {
  const caption = photoReport.querySelector("[data-report-caption]");
  const form = photoReport.querySelector(".caption-editor");
  const text = form.querySelector("textarea");
  const actions = photoReport.querySelector(".caption-actions");
  const edit = actions.querySelector("[data-caption-edit]");
  const approve = actions.querySelector("[data-caption-approve]");
  const print = actions.querySelector("[data-report-print]");
  const status = photoReport.querySelector("[data-report-status]");
  const draftStatus = status.textContent;
  actions.hidden = false;

  function finishEditing() {
    form.hidden = true;
    actions.hidden = false;
    caption.hidden = false;
    edit.focus();
  }
  edit.addEventListener("click", () => {
    text.value = caption.textContent;
    text.setCustomValidity("");
    caption.hidden = true;
    actions.hidden = true;
    form.hidden = false;
    text.focus();
  });
  text.addEventListener("input", () => text.setCustomValidity(""));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const amended = text.value.trim().replace(/\s+/g, " ");
    if (!amended) {
      text.setCustomValidity("Enter a caption for the report.");
      text.reportValidity();
      return;
    }
    if (amended !== caption.textContent) {
      caption.textContent = amended;
      status.textContent = draftStatus;
      approve.hidden = false;
      print.hidden = true;
    }
    finishEditing();
  });
  form
    .querySelector("[data-caption-cancel]")
    .addEventListener("click", finishEditing);
  approve.addEventListener("click", () => {
    status.textContent = "Approved for this sample report";
    approve.hidden = true;
    print.hidden = false;
    print.focus();
  });
  print.addEventListener("click", () => window.print());
}
