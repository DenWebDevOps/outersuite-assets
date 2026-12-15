(() => {
  const workspace = document.querySelector("[data-client-workspace]");
  if (!workspace) return;
  const form = workspace.querySelector("[data-client-draft]");
  const preview = workspace.querySelector("[data-client-preview]");
  const subject = form.querySelector("#client-subject");
  const progress = form.querySelector("#client-progress");
  const options = [...form.querySelectorAll("[data-inclusion]")];
  const extras = [...preview.querySelectorAll("[data-client-addition]")];
  const heading = preview.querySelector("#client-proof-subject");
  const body = preview.querySelector("[data-client-progress]");
  const file = preview.querySelector("[data-client-file]");
  const edit = preview.querySelector("[data-edit-client]");
  const print = preview.querySelector("[data-print-client]");
  const reset = form.querySelector("[type=reset]");
  const original = file.getAttribute("href");
  let fileUrl;

  function changed() {
    return (
      subject.value !== subject.defaultValue ||
      progress.value !== progress.defaultValue ||
      options.some((box) => box.checked !== box.defaultChecked)
    );
  }

  function refreshDraft() {
    reset.disabled = !changed();
    subject.setCustomValidity("");
    progress.setCustomValidity("");
  }

  function showDraft() {
    preview.hidden = true;
    form.hidden = false;
    workspace.dataset.mode = "draft";
    refreshDraft();
  }

  function updateFile() {
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    fileUrl = null;
    if (changed()) {
      const paragraphs = [
        heading.textContent,
        "To: " + preview.querySelector("[data-client-to]").textContent,
        "From: " + preview.querySelector("[data-client-from]").textContent,
        "",
        "Hi Dana,",
        "",
        body.textContent,
      ];
      extras
        .filter((item) => !item.hidden)
        .forEach((item) => paragraphs.push("", item.textContent));
      paragraphs.push("", "Nina Patel", "Project manager", "");
      const text = paragraphs.join("\n").replace(/\r\n|\r|\n/g, "\r\n");
      fileUrl = URL.createObjectURL(
        new Blob([text], { type: "text/plain;charset=utf-8" }),
      );
    }
    file.href = fileUrl || original;
  }

  form.addEventListener("input", refreshDraft);
  form.addEventListener("reset", () => requestAnimationFrame(refreshDraft));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!subject.value.trim())
      subject.setCustomValidity("Enter a subject for the client.");
    if (!progress.value.trim())
      progress.setCustomValidity(
        "Enter the progress you want the client to see.",
      );
    if (!form.reportValidity()) return;
    heading.textContent = subject.value.trim();
    body.textContent = progress.value.trim();
    extras.forEach((item, i) => (item.hidden = !options[i].checked));
    updateFile();
    form.hidden = true;
    preview.hidden = false;
    workspace.dataset.mode = "preview";
    heading.focus();
  });
  edit.hidden = false;
  edit.addEventListener("click", () => {
    showDraft();
    progress.focus();
  });
  print.hidden = false;
  print.addEventListener("click", () => window.print());
  const query = new URLSearchParams(location.search);
  if (["riverside-meeting", "weekly-brief"].includes(query.get("source"))) {
    const included = query.getAll("include");
    options.forEach(box => { box.checked = included.includes(box.value); });
    const context = form.querySelector("[data-client-meeting]");
    if (query.get("source") === "weekly-brief") context.textContent = "Your weekly report selections are ready for the covering email.";
    context.hidden = false;
  }
  showDraft();
})();
