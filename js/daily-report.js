(() => {
  const desk = document.querySelector(".day-desk");
  if (!desk) return;
  const editor = desk.querySelector("[data-day-editor]");
  const fields = [...editor.querySelectorAll("textarea")];
  const original = desk.querySelector("[data-day-original]");
  const print = desk.querySelector("[data-day-print]");
  const status = desk.querySelector(".day-status");
  const download = document.createElement("button");
  download.type = "button";
  download.className = "btn";
  download.textContent = original.textContent;
  original.after(download);
  original.hidden = true;
  editor.hidden = false;
  print.hidden = false;
  let revision = 0;

  function sync() {
    revision++;
    status.textContent = "";
    for (const field of fields) {
      const value = field.value.trim();
      field.setCustomValidity(value ? "" : "Enter the missing report detail.");
      desk.querySelector('[data-day-output="' + field.name + '"]').textContent = value;
    }
  }
  function ready() {
    const invalid = fields.find(field => !field.validity.valid);
    if (!invalid) return true;
    editor.open = true;
    invalid.focus();
    invalid.reportValidity();
    return false;
  }
  editor.addEventListener("input", sync);
  window.addEventListener("pageshow", sync);
  print.addEventListener("click", () => { if (ready()) window.print(); });
  download.addEventListener("click", async () => {
    if (!ready()) return;
    const snapshot = revision;
    download.disabled = true;
    try {
      const {fillWordTemplate} = await import("./word-fields.js");
      const values = Object.fromEntries(fields.map(field => [field.name, field.value.trim()]));
      const file = await fillWordTemplate(original.href, {fields:values});
      if (revision !== snapshot) return;
      const url = URL.createObjectURL(file);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = new URL(original.href).pathname.split("/").pop();
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      status.textContent = "Word report prepared with your reviewed wording and the field photo.";
    } catch {
      if (revision === snapshot) status.textContent = "The Word report could not be prepared. Retry the download or print the report.";
    } finally {
      download.disabled = false;
    }
  });
  sync();
})();
