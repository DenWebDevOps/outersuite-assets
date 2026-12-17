(() => {
  const desk = document.querySelector(".po-desk");
  if (!desk) return;
  const editor = desk.querySelector(".po-edit");
  const fields = [...editor.querySelectorAll("textarea")];
  const windows = [...desk.querySelectorAll('[name="po-date"]')];
  const status = desk.querySelector(".po-status");
  let revision = 0;

  function sync() {
    revision++;
    status.textContent = "";
    for (const field of fields) {
      const value = field.value.trim();
      field.setCustomValidity(value ? "" : "Enter the receiving detail before preparing the supplier copy.");
      for (const output of desk.querySelectorAll('[data-po-value="' + field.name + '"]')) output.textContent = value;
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
  for (const version of desk.querySelectorAll(".po-version")) {
    const original = version.querySelector("[data-po-file]");
    if (!original) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn";
    button.textContent = original.textContent;
    original.hidden = true;
    original.after(button);
    const print = version.querySelector("[data-po-print]");
    print.hidden = false;
    print.addEventListener("click", () => { if (ready()) window.print(); });
    button.addEventListener("click", async () => {
      if (!ready()) return;
      const selected = revision;
      button.disabled = true;
      try {
        const {fillWordTemplate} = await import("./word-fields.js");
        const values = Object.fromEntries(fields.map(field => [field.name, field.value.trim()]));
        const file = await fillWordTemplate(original.href, {fields:values});
        if (selected !== revision) return;
        const url = URL.createObjectURL(file);
        const download = document.createElement("a");
        download.href = url;
        download.download = new URL(original.href).pathname.split("/").pop();
        document.body.append(download);
        download.click();
        download.remove();
        setTimeout(() => URL.revokeObjectURL(url), 3000);
        status.textContent = "Word purchase order prepared with the reviewed receiving details.";
      } catch {
        if (selected === revision) status.textContent = "The Word file could not be prepared. Retry the download or print this supplier copy.";
      } finally { button.disabled = false; }
    });
  }
  desk.addEventListener("input", sync);
  function restoreWindow() {
    const requested = new URLSearchParams(location.search).get("delivery");
    (windows.find(option => option.value === requested) || windows.find(option => option.defaultChecked)).checked = true;
    sync();
  }
  desk.addEventListener("change", event => {
    if (!windows.includes(event.target)) return;
    const url = new URL(location.href);
    url.searchParams.set("delivery", event.target.value);
    if (url.href !== location.href) history.pushState(null, "", url);
  });
  window.addEventListener("pageshow", restoreWindow);
  window.addEventListener("popstate", restoreWindow);
  editor.hidden = false;
  restoreWindow();
})();
