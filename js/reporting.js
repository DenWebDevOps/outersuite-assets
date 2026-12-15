(() => {
  const controls = document.querySelector("[data-report-options]");
  if (!controls) return;
  const checks = [...controls.querySelectorAll("input")];
  const notes = [...document.querySelectorAll("[data-recap-item]")];
  const copy = document.querySelector("[data-copy-report]");
  const status = document.querySelector("[data-copy-status]");
  const manual = document.querySelector(".report-manual");
  const textarea = manual.querySelector("textarea");

  function update() {
    const include = new Set(
      checks.filter((box) => box.checked).map((box) => box.value),
    );
    for (const note of notes)
      note.hidden = !include.has(note.dataset.recapItem);
    document.querySelector("[data-report-empty]").hidden = include.size > 0;
    copy.disabled = include.size === 0;
    status.textContent =
      include.size +
      (include.size === 1 ? " topic selected" : " topics selected");
    manual.hidden = true;
    textarea.value = "";
  }

  function draft() {
    const topics = notes
      .filter((note) => !note.hidden)
      .map((note) =>
        [
          note.querySelector("h3").textContent,
          note.querySelector("[data-finding]").textContent,
          "Review: " + note.querySelector("[data-review]").textContent,
        ].join("\n"),
      );
    return [
      "Weekly contractor review | Illustrative portfolio",
      ...topics,
    ].join("\n\n");
  }

  controls.addEventListener("change", update);
  const query = new URLSearchParams(location.search);
  if (query.get("source") === "weekly-brief") {
    const selected = query.getAll("include");
    for (const box of checks) box.checked = selected.includes(box.value);
  }
  copy.addEventListener("click", async () => {
    const text = draft();
    try {
      await navigator.clipboard.writeText(text);
      if (text === draft()) {
        manual.hidden = true;
        status.textContent = "Meeting note copied";
      }
    } catch {
      if (text !== draft()) return;
      textarea.value = text;
      manual.hidden = false;
      textarea.focus();
      textarea.select();
      status.textContent = "Your note is selected for copying.";
    }
  });
  controls.hidden = false;
  document.querySelector("[data-copy-controls]").hidden = false;
  update();
})();
