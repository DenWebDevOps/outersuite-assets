(() => {
  const editor = document.querySelector("[data-exhibit]");
  const form = editor.querySelector("form");
  const source = form.querySelector("[data-source]");
  const requirement = form.querySelector("[data-requirement]");
  const custom = form.querySelector("[data-custom-inputs]");
  const project = custom.querySelector("[data-project]");
  const scope = custom.querySelector("[data-scope]");
  const ownerNote = custom.querySelector("[data-owner-note]");
  const fileInput = custom.querySelector("[data-scope-file]");
  const fileStatus = custom.querySelector("[data-file-status]");
  const sectionSettings = custom.querySelector("[data-word-sections]");
  const sectionMenu = custom.querySelector("[data-word-section]");
  const clause = custom.querySelector("[data-word-clause]");
  const exampleButton = custom.querySelector("[data-word-example]");
  const pdfButton = custom.querySelector("[data-pdf-example]");
  const pdfSource = custom.querySelector("[data-pdf-source]");
  const build = form.querySelector("[data-build-exhibit]");
  const output = editor.querySelector("[data-output]");
  const preview = editor.querySelector("[data-client-output]");
  const previewButton = editor.querySelector("[data-toggle-client]");
  const includeFigures = editor.querySelector("[data-client-figures]");
  const mode = editor.querySelector("[data-exhibit-mode]");
  let clientDraft = null;
  const status = editor.querySelector("[data-exhibit-status]");
  let sourceFilename = "";
  let fileRead = 0;
  let sourceDocument;
  let appliedClause = "";
  let pdfUrl;

  function showInputs() {
    const useOwnScope = source.value === "custom";
    custom.hidden = !useOwnScope;
    custom.disabled = !useOwnScope;
    build.textContent = useOwnScope ? "Build my exhibit" : "Build a scope exhibit";
  }

  function markInputsChanged() {
    const message = "Source inputs changed. Build again to update the exhibit shown.";
    if (status.textContent !== message) status.textContent = message;
  }

  source.addEventListener("change", () => {
    if (build.disabled) fileStatus.textContent = sourceFilename ? sourceFilename + " is ready for review." : "";
    fileRead++;
    build.disabled = false;
    showInputs();
  });
  form.addEventListener("input", markInputsChanged);
  scope.addEventListener("input", () => {
    fileRead++;
    build.disabled = false;
    scope.setCustomValidity("");
    sourceFilename = sourceDocument ? sectionSource() : "";
    if (sourceDocument) sourceDocument.sections[Number(sectionMenu.value)].editedText = scope.value;
    fileInput.value = "";
    fileStatus.textContent = sourceDocument ? sourceFilename + " · Scope lines edited." : "";
  });

  function sectionSource() {
    const section = sourceDocument.sections[Number(sectionMenu.value)];
    return sourceDocument.name + (section.page ? " · Page " + section.page : "");
  }

  function readyMessage() {
    const notice = sourceDocument?.notice || "";
    return sourceFilename + " is ready for review." + (notice ? " " + notice : "");
  }

  function loadSection() {
    const section = sourceDocument.sections[Number(sectionMenu.value)];
    scope.value = section.editedText ?? section.lines.join("\n");
    scope.setCustomValidity("");
    sourceFilename = sectionSource();
    pdfSource.hidden = !pdfUrl || !section.page;
    if (!pdfSource.hidden) {
      pdfSource.href = pdfUrl + "#page=" + section.page;
      pdfSource.textContent = "Open page " + section.page + " in the original PDF";
    }
    const condition = section.requirement ?? sourceDocument.requirement ?? "";
    if (appliedClause && condition !== appliedClause && ownerNote.value === appliedClause) ownerNote.value = "";
    if (condition !== appliedClause) appliedClause = "";
    clause.hidden = !condition;
    clause.querySelector("p").textContent = condition;
    const tooLong = condition.length > ownerNote.maxLength;
    clause.querySelector("button").disabled = tooLong;
    clause.querySelector("button").textContent = tooLong ? "Edit this requirement in the owner note (800 characters)" : "Use this owner requirement";
    markInputsChanged();
  }
  sectionMenu.addEventListener("change", () => {
    fileRead++;
    build.disabled = false;
    loadSection();
    fileStatus.textContent = readyMessage();
  });
  clause.querySelector("button").addEventListener("click", () => {
    ownerNote.value = clause.querySelector("p").textContent;
    appliedClause = ownerNote.value;
    markInputsChanged();
    ownerNote.focus();
  });
  ownerNote.addEventListener("input", () => { appliedClause = ""; });

  async function loadFile(getFile) {
    const currentRead = ++fileRead;
    build.disabled = true;
    fileStatus.textContent = "Reading the source document…";
    try {
      const file = await getFile();
      if (currentRead !== fileRead) return;
      let extracted, text;
      if (/\.docx$/i.test(file.name)) {
        const {readWordScope} = await import("./word-scope.js");
        extracted = await readWordScope(file, scope.maxLength);
      } else if (/\.pdf$/i.test(file.name)) {
        const {readPdfScope} = await import("./pdf-scope.js");
        extracted = await readPdfScope(file, scope.maxLength);
      } else if (/\.txt$/i.test(file.name)) {
        if (file.size > scope.maxLength * 4) throw new Error("Choose an excerpt of up to 12,000 characters.");
        text = (await file.text()).replace(/\r\n?/g, "\n").replace(/^\uFEFF/, "");
        if (text.length > scope.maxLength) throw new Error("Choose an excerpt of up to 12,000 characters.");
        if (!text.trim()) throw new Error("The file is empty. Choose a file with at least one scope item.");
        if (text.includes("\u0000")) throw new Error("Save the scope as a UTF-8 text file or paste its text below.");
      } else throw new Error("Choose a .pdf, .docx or .txt file, or paste your scope below.");
      if (currentRead !== fileRead) return;
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      pdfUrl = /\.pdf$/i.test(file.name) ? URL.createObjectURL(file.type === "application/pdf" ? file : new Blob([file], {type:"application/pdf"})) : null;
      pdfSource.removeAttribute("href");
      pdfSource.hidden = true;
      if (appliedClause && ownerNote.value === appliedClause) ownerNote.value = "";
      appliedClause = "";
      sourceFilename = file.name;
      sectionSettings.hidden = !extracted;
      if (extracted) {
        sourceDocument = {...extracted, name:file.name};
        sectionMenu.replaceChildren(...extracted.sections.map((section,index) =>
          new Option(section.label + " · " + section.lines.length + (section.lines.length === 1 ? " line" : " lines"), String(index))));
        loadSection();
      } else {
        sourceDocument = undefined;
        scope.setCustomValidity("");
        scope.value = text;
      }
      fileStatus.textContent = readyMessage() + (extracted?.omitted ? " Sections longer than 12,000 characters were omitted." : "");
      markInputsChanged();
    } catch (error) {
      if (currentRead !== fileRead) return;
      fileStatus.textContent = /^(Choose|Save|This|No scope|The file is empty)/.test(error.message) ? error.message :
        "The document could not be read. Try a saved PDF or Word file, or paste your scope below.";
    } finally {
      if (currentRead === fileRead) {
        fileInput.value = "";
        build.disabled = false;
      }
    }
  }
  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (file) loadFile(() => file);
  });
  function readExample(button = exampleButton) {
    loadFile(async () => {
      const path = button.dataset.pdfExample || button.dataset.wordExample;
      const response = await fetch(path);
      if (!response.ok) throw new Error("The sample could not be loaded.");
      return new File([await response.blob()], path.split("/").pop());
    });
  }
  exampleButton.addEventListener("click", () => readExample(exampleButton));
  pdfButton.addEventListener("click", () => readExample(pdfButton));

  function readRows() {
    const rows = [];
    const lines = scope.value.split(/\r\n?|\n/);
    for (const [index, line] of lines.entries()) {
      if (!line.trim()) continue;
      const separator = sourceDocument && line.includes("\t") ? line.indexOf("\t") : line.search(/[\t|]/);
      const label = (separator < 0 ? line : line.slice(0, separator)).trim();
      if (!label) {
        scope.setCustomValidity("Add a scope label before the figure on line " + (index + 1) + ".");
        break;
      }
      const figure = separator < 0 ? "" : line.slice(separator + 1).trim();
      rows.push({ label, figure });
    }
    if (!rows.length && !scope.validationMessage) scope.setCustomValidity("Enter at least one scope item.");
    return scope.reportValidity() ? rows : null;
  }

  function editableText(tag, label, value) {
    const el = document.createElement(tag);
    el.setAttribute("data-edit", "");
    el.setAttribute("aria-label", label);
    el.textContent = value;
    return el;
  }

  function buildExhibit(focusOutput) {
    const sheet = editor.querySelector('template[data-exhibit-template="' + source.value + '"]').content.firstElementChild.cloneNode(true);
    const showFigures = requirement.value === "full";
    if (source.value === "custom") {
      const rows = readRows();
      if (!rows) return;
      const name = project.value.trim();
      sheet.querySelector(".exhibit-project").textContent = name;
      sheet.querySelector(".exhibit-project").hidden = !name;
      sheet.querySelector("footer").textContent = sourceFilename ? "Source file · " + sourceFilename : "Source · Pasted scope lines";
      const note = sheet.querySelector("p");
      note.textContent = ownerNote.value.trim();
      if (!note.textContent) note.remove();
      const tree = sheet.querySelector("ul");
      rows.forEach(({ label, figure }, index) => {
        const li = document.createElement("li");
        li.append(editableText("strong", "Diagram label " + (index + 1), label));
        if (showFigures && figure) {
          const detail = editableText("span", "Detail for diagram item " + (index + 1), figure);
          detail.setAttribute("data-value", "");
          li.append(detail);
        }
        tree.append(li);
      });
    } else if (!showFigures) {
      sheet.querySelectorAll("[data-value]").forEach((el) => el.remove());
    }
    for (const el of sheet.querySelectorAll("[data-edit]")) {
      el.contentEditable = "plaintext-only";
      el.setAttribute("role", "textbox");
      el.setAttribute("aria-multiline", "true");
    }
    sheet.dataset.exhibitSource = source.value;
    sheet.tabIndex = -1;
    sheet.setAttribute("aria-label", "Editable proposal exhibit");
    output.replaceChildren(sheet);
    includeFigures.checked = true;
    editor.querySelector("[data-client-options]").hidden = !sheet.querySelector("[data-value]");
    showEditor();
    if (focusOutput) {
      status.textContent = "Exhibit built. Select a title, label or figure to edit.";
      sheet.focus();
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (build.disabled) return;
    buildExhibit(true);
  });

  function currentDraft() {
    const sheet = output.querySelector("article").cloneNode(true);
    // Flatten each field to plain text, including newlines introduced while editing.
    const liveFields = output.querySelectorAll("[data-edit]");
    sheet.querySelectorAll("[data-edit]").forEach((el, index) => {
      el.textContent = liveFields[index].innerText;
    });
    const reference = sheet.querySelector("footer a");
    if (reference) reference.href = new URL(reference.getAttribute("href"), location.origin).href;
    return sheet;
  }

  function clientSheet() {
    const sheet = clientDraft ? clientDraft.cloneNode(true) : currentDraft();
    sheet.removeAttribute("data-exhibit-source");
    if (!includeFigures.checked) sheet.querySelectorAll("[data-value]").forEach(el => el.remove());
    return sheet;
  }

  function showEditor() {
    clientDraft = null;
    preview.replaceChildren();
    preview.hidden = true;
    output.hidden = false;
    mode.textContent = "Exhibit editor";
    previewButton.textContent = "Preview client copy";
    previewButton.setAttribute("aria-pressed", "false");
  }

  function renderClientCopy() {
    const sheet = clientSheet();
    sheet.setAttribute("aria-label", "Client copy of proposal exhibit");
    for (const el of sheet.querySelectorAll("[data-edit]")) {
      for (const attr of ["contenteditable", "role", "aria-multiline", "aria-label"]) el.removeAttribute(attr);
    }
    preview.replaceChildren(sheet);
    return sheet;
  }

  previewButton.addEventListener("click", () => {
    if (clientDraft) {
      showEditor();
      status.textContent = "Select a title, label or figure to edit.";
      output.querySelector("article").focus();
      return;
    }
    clientDraft = currentDraft();
    const sheet = renderClientCopy();
    output.hidden = true;
    preview.hidden = false;
    mode.textContent = "Client copy";
    previewButton.textContent = "Back to editing";
    previewButton.setAttribute("aria-pressed", "true");
    status.textContent = "This is the wording and scope included in your download.";
    sheet.focus();
  });

  includeFigures.addEventListener("change", () => {
    if (clientDraft) renderClientCopy();
    status.textContent = includeFigures.checked ? "Line-item figures included in the client copy." : "Line-item figures removed from the client copy.";
  });

  function exhibitFilename(projectName, extension) {
    const stem = projectName.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "scope";
    return stem + "-editable-exhibit." + extension;
  }

  const wordDownload = editor.querySelector("[data-download-word]");
  wordDownload.addEventListener("click", async () => {
    const sheet = clientSheet();
    const filename = exhibitFilename(sheet.querySelector(".exhibit-project").textContent.trim(), "docx");
    wordDownload.disabled = true;
    status.textContent = "Preparing your Word exhibit…";
    try {
      const {makeWordExhibit} = await import("./exhibit-word.js");
      downloadFile(await makeWordExhibit(sheet), filename);
      status.textContent = "Word exhibit downloaded with your current wording and figure selection.";
    } catch {
      status.textContent = "The Word file could not be prepared. Try again or download editable HTML.";
    } finally {
      wordDownload.disabled = false;
    }
  });

  editor.querySelector("[data-download-exhibit]").addEventListener("click", () => {
    const sheet = clientSheet();
    const title = sheet.querySelector("h2").textContent.trim() || "Scope exhibit";
    const projectName = sheet.querySelector(".exhibit-project").textContent.trim();
    const doc = document.implementation.createHTMLDocument([projectName, title].filter(Boolean).join(" · "));
    doc.documentElement.lang = "en";
    const charset = doc.createElement("meta");
    charset.setAttribute("charset", "utf-8");
    doc.head.prepend(charset);
    const viewport = doc.createElement("meta");
    viewport.name = "viewport";
    viewport.content = "width=device-width,initial-scale=1";
    doc.head.append(viewport);
    const style = doc.createElement("style");
    style.textContent = [
      "body{font:16px/1.55 system-ui,sans-serif;color:#232723;margin:0}",
      "article{max-width:44rem;margin:auto;padding:clamp(1rem,5vw,3rem);overflow-wrap:anywhere}",
      "header,footer{display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap;padding:.8rem 0;border-bottom:2px solid #333}",
      "h2{font-size:2rem;line-height:1.15;margin:.35em 0}.exhibit-project{margin-top:1.5rem}",
      "ul{list-style:none;padding-left:1.25rem;border-left:2px solid #a5aaa2}",
      "li{position:relative;padding:.65rem .8rem;background:#f2f3ee;margin:.55rem 0;break-inside:avoid}",
      "li:before{content:'';position:absolute;top:50%;right:100%;width:1.25rem;border-top:2px solid #a5aaa2}",
      "li span{display:block}a{color:inherit}[contenteditable]{white-space:pre-wrap}",
      ".roof-map-layout{display:grid;align-items:start;gap:1.2rem;margin:1rem 0}.exhibit-roof-plan{margin:0;border:1px solid #bbb;padding:.8rem;background:#f5f5ef}.exhibit-roof-plan div{font-weight:bold}.exhibit-roof-plan svg{display:block;width:100%;height:auto}.exhibit-roof-plan figcaption{font-size:.8rem}.roof-map-layout ul{margin:0;padding:0;border:0}.roof-map-layout li:before{display:none}.roof-map-layout li[data-key]:before{content:attr(data-key);display:inline-block;position:static;width:1.5em;text-align:center;background:#343932;color:white;border:0;border-radius:50%;margin-right:.4em}.roof-map-layout li span{font-variant-numeric:tabular-nums}@media(min-width:38rem){.roof-map-layout{grid-template-columns:1fr 1fr}}",
      "[contenteditable]:focus{outline:2px solid #285d83}footer{border:0;border-top:1px solid #aaa;font-size:.85rem}",
    ].join("\n");
    doc.head.append(style);
    doc.body.append(sheet);
    downloadFile(new Blob(["<!doctype html>\n", doc.documentElement.outerHTML], { type: "text/html;charset=utf-8" }), exhibitFilename(projectName, "html"));
    status.textContent = "Editable HTML downloaded with your current wording.";
  });

  const requested = new URLSearchParams(location.search).get("source");
  if ([...source.options].some((option) => option.value === requested)) source.value = requested;
  form.querySelector("[data-exhibit-controls]").disabled = false;
  editor.querySelector("[data-exhibit-tools]").hidden = false;
  // A visitor entering with an empty custom source can still inspect the sample.
  const startingSource = source.value;
  if (startingSource === "custom") source.value = "proposal";
  buildExhibit(false);
  source.value = startingSource;
  showInputs();
  if (startingSource === "custom") status.textContent = "Sample exhibit shown. Build your exhibit to replace it.";
  if (startingSource === "custom" && new URLSearchParams(location.search).get("example") === "foundry-word") readExample();
  if (startingSource === "custom" && new URLSearchParams(location.search).get("example") === "foundry-pdf") readExample(pdfButton);
  const start = document.querySelector("[data-start-custom]");
  start.hidden = false;
  start.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    source.value = "custom";
    showInputs();
    markInputsChanged();
    project.focus();
  });
})();
