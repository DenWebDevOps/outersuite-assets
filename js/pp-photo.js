// /samples/daily-field-report/photo: opens on the finished sample report; "Try your own photo" opens the entry form.
(() => {
  const tool = document.querySelector("[data-photo-tool]");
  if (!tool) return;
  const find = (selector) => tool.querySelector(selector);
  const form = find("#photo-entry");
  const fields = form.elements;
  const sample = tool.dataset;
  const preview = find("[data-photo-preview]");
  const sampleAlt = preview.alt;
  const status = find("[data-photo-status]");
  const review = find("[data-photo-review]");
  const result = find("[data-photo-result]");
  const build = find("[data-photo-build]");
  const own = find("[data-photo-own]");
  const print = find("[data-photo-print]");
  const fieldNames = ["project", "area", "date", "caption", "note"];
  let capture = {kind: "sample", url: sample.photo};
  let generation = 0;
  let loading = false;

  function refresh() {
    review.disabled = !capture || loading;
    if (!capture) return;
    const isSample = capture.kind === "sample";
    find("[data-photo-kind]").textContent = isSample ? "Sample field capture" : "Your field capture";
    find("[data-photo-caption]").textContent = fields.caption.value.trim() || "Jobsite progress photo";
    find("[data-photo-detail]").textContent = [fields.project.value.trim(), fields.area.value.trim()].filter(Boolean).join(" · ");
    preview.alt = fields.caption.value.trim() || (isSample ? sampleAlt : "Selected jobsite photo");
  }
  function useCapture(next) {
    capture = next;
    preview.src = next.url;
    for (const name of fieldNames) fields[name].setCustomValidity("");
    loading = false;
    refresh();
  }
  function showForm() {
    result.hidden = true;
    build.hidden = false;
    tool.classList.remove("reviewed");
    fields.caption.focus();
  }
  own.addEventListener("click", showForm);
  find("[data-photo-sample]").addEventListener("click", () => {
    generation++;
    for (const name of fieldNames) fields[name].value = sample[name];
    useCapture({kind: "sample", url: sample.photo});
    status.textContent = "Sample photo and field entry restored.";
  });
  async function normalize(file) {
    if (!file.size || file.size > 24 * 1024 * 1024) throw Error("Choose a photo under 24 MB with image content.");
    const raster = /^image\/(?:jpeg|png|webp|avif|heic|heif)$/i;
    if (!(raster.test(file.type) || (!file.type && /\.(?:jpe?g|png|webp|avif|heic|heif)$/i.test(file.name)))) {
      throw Error("Choose a JPEG, PNG or WebP photo.");
    }
    // Check the bytes before decoding so renamed vector or HTML files are rejected.
    const bytes = new Uint8Array(await file.slice(0, 32).arrayBuffer());
    const sig = (offset, chars) => chars.split("").every((c, i) => bytes[offset + i] === c.charCodeAt(0));
    const knownRaster = (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)
      || (bytes[0] === 137 && sig(1, "PNG\r\n\x1a\n"))
      || (sig(0, "RIFF") && sig(8, "WEBP"))
      || (sig(4, "ftyp") && /^(avif|avis|mif1|msf1|heic|heix|hevc|hevx)$/.test(String.fromCharCode(...bytes.slice(8, 12))));
    if (!knownRaster) throw Error("This file could not be read as a photo. Try a JPEG, PNG or WebP.");
    let image;
    try {
      image = await createImageBitmap(file, {imageOrientation: "from-image"});
    } catch { throw Error("This browser could not open the photo. Try a JPEG, PNG or WebP."); }
    try {
      const {width: w, height: h} = image;
      if (!w || !h || w * h > 64000000) throw Error("Choose a smaller photo, up to 64 megapixels.");
      const scale = Math.min(1, 1800 / Math.max(w, h));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      const context = canvas.getContext("2d");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const jpeg = canvas.toDataURL("image/jpeg", .90);
      if (!jpeg.startsWith("data:image/jpeg;")) throw Error("This photo could not be prepared. Try a smaller photo.");
      return jpeg;
    } finally { image.close(); }
  }
  for (const input of tool.querySelectorAll("[data-photo-file]")) {
    input.addEventListener("change", async () => {
      const file = input.files[0];
      input.value = "";
      if (!file) return;
      const attempt = ++generation;
      loading = true;
      refresh();
      status.textContent = "Preparing your photo…";
      try {
        const photo = await normalize(file);
        if (attempt !== generation) return;
        if (capture && capture.kind === "sample") {
          fields.caption.value = "";
          fields.note.value = "";
        }
        useCapture({kind: "own", url: photo});
        status.textContent = "Photo ready. Add a caption and observation, then review the report.";
      } catch (error) {
        if (attempt !== generation) return;
        loading = false;
        refresh();
        status.textContent = error.message + " Your previous photo is still selected.";
      }
    });
  }
  form.addEventListener("input", (event) => {
    if (event.target.setCustomValidity) event.target.setCustomValidity("");
    refresh();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!capture || loading) return;
    for (const name of ["project", "caption", "note"]) {
      fields[name].setCustomValidity(fields[name].value.trim() ? "" : "Enter a value for this field.");
    }
    if (!form.reportValidity()) return;
    find("[data-print-project]").textContent = fields.project.value.trim();
    find("[data-print-area]").textContent = fields.area.value.trim();
    find("[data-print-date]").textContent = fields.date.valueAsDate
      ? new Intl.DateTimeFormat(undefined, {dateStyle: "long", timeZone: "UTC"}).format(fields.date.valueAsDate) : "";
    find("[data-print-caption]").textContent = fields.caption.value.trim();
    find("[data-print-note]").textContent = fields.note.value.trim();
    const image = find("[data-print-image]");
    image.src = capture.url;
    image.alt = fields.caption.value.trim();
    build.hidden = true;
    result.hidden = false;
    tool.classList.add("reviewed");
    for (const record of tool.querySelectorAll("[data-sample-record]")) record.hidden = capture.kind !== "sample";
    const label = find(".pp-photo-actions strong");
    if (label) label.textContent = capture.kind === "sample" ? "Sample photo report" : "Your photo report";
    own.textContent = "Edit entry";
    find("#photo-report-title").focus();
  });
  print.addEventListener("click", async () => {
    try { await find("[data-print-image]").decode(); } catch { return; }
    if (!result.hidden) window.print();
  });
  own.hidden = false;
  print.hidden = false;
  refresh();
})();
