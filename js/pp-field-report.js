(() => {
  const editor = document.querySelector("[data-field-editor]");
  if (!editor) return;
  const form = editor.querySelector("form");
  const progress = form.elements.progress;
  const attach = form.elements.attach;
  const entry = document.querySelector("[data-field-progress]");
  const photo = document.querySelector("[data-field-photo]");
  const stage = document.querySelector("[data-field-stage]");
  const initialStage = stage.textContent;
  const initialText = entry.textContent;
  const follow = editor.querySelector("[data-field-follow]");
  const status = editor.querySelector("[data-field-status]");
  const print = editor.querySelector("[data-field-print]");
  editor.hidden = false;
  form.addEventListener("input", () => {
    progress.setCustomValidity("");
    follow.hidden = true;
    if (status.textContent !== "Apply your changes to update the report.") status.textContent = "Apply your changes to update the report.";
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const wording = progress.value.trim();
    if (!wording) {
      progress.setCustomValidity("Enter a field observation before applying the change.");
      progress.reportValidity();
      return;
    }
    entry.textContent = wording;
    photo.hidden = !attach.checked;
    if (attach.checked) photo.querySelector("img").loading = "eager";
    stage.textContent = "Progress entry reviewed · Sample draft";
    follow.hidden = false;
    status.textContent = attach.checked ? "Progress entry applied with the west bay photo." : "Progress entry applied. The photo is available in the source records.";
  });
  editor.querySelector("[data-field-reset]").addEventListener("click", () => {
    form.reset();
    progress.setCustomValidity("");
    entry.textContent = initialText;
    photo.hidden = false;
    stage.textContent = initialStage;
    follow.hidden = true;
    status.textContent = "Original field draft restored.";
    progress.focus();
  });
  print.addEventListener("click", async () => {
    if (!photo.hidden) {
      try {
        await photo.querySelector("img").decode();
      } catch {
        status.textContent = "The photo could not load. Try again or clear the photo option and apply the entry.";
        return;
      }
    }
    window.print();
  });
})();
