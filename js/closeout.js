/* Closeout records: edit the sample and download it as a Word document (.docx).
   The document is built from the record on the page, so the download matches what you see. */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zip(files) {
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  for (const [name, text] of files) {
    const nameBytes = enc.encode(name);
    const data = enc.encode(text);
    const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, nameBytes.length, true);
    parts.push(local, nameBytes, data);
    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    entry.setUint16(6, 20, true);
    entry.setUint32(16, crc, true);
    entry.setUint32(20, data.length, true);
    entry.setUint32(24, data.length, true);
    entry.setUint16(28, nameBytes.length, true);
    entry.setUint32(42, offset, true);
    central.push(entry, nameBytes);
    offset += 30 + nameBytes.length + data.length;
  }
  const size = central.reduce((sum, part) => sum + part.byteLength, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}

function xml(text) {
  return String(text).replace(/⁠/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function run(text, size, bold, color) {
  return '<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' +
    (bold ? "<w:b/>" : "") + (color ? '<w:color w:val="' + color + '"/>' : "") +
    '<w:sz w:val="' + size + '"/></w:rPr><w:t xml:space="preserve">' + xml(text) + "</w:t></w:r>";
}

function para(text, size, options = {}) {
  return '<w:p><w:pPr><w:spacing w:before="' + (options.before || 0) + '" w:after="' + (options.after || 120) + '"/></w:pPr>' +
    run(text, size, options.bold, options.color) + "</w:p>";
}

function table(rows, widths) {
  const border = '<w:top w:val="single" w:sz="4" w:color="C9D1D7"/><w:bottom w:val="single" w:sz="4" w:color="C9D1D7"/>' +
    '<w:insideH w:val="single" w:sz="4" w:color="C9D1D7"/>';
  let out = '<w:tbl><w:tblPr><w:tblW w:w="' + widths.reduce((a, b) => a + b, 0) + '" w:type="dxa"/><w:tblBorders>' + border +
    '</w:tblBorders><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' +
    widths.map((w) => '<w:gridCol w:w="' + w + '"/>').join("") + "</w:tblGrid>";
  rows.forEach((row, index) => {
    out += "<w:tr>" + row.map((cell, i) =>
      '<w:tc><w:tcPr><w:tcW w:w="' + widths[i] + '" w:type="dxa"/>' +
      (index === 0 ? '<w:shd w:val="clear" w:color="auto" w:fill="E5EBEC"/>' : "") +
      '</w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr>' + run(cell, 21, index === 0) + "</w:p></w:tc>").join("") + "</w:tr>";
  });
  return out + "</w:tbl>";
}

function docx(body) {
  const documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body +
    '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1150" w:right="1350" w:bottom="1150" w:left="1350" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>';
  return zip([
    ["[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
    ["_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ["word/document.xml", documentXml],
  ]);
}

function recordBody(record) {
  let body = para(record.company, 22, { bold: true, after: 140, color: "283032" }) +
    para(record.title, 44, { bold: true, after: 70, color: "283032" }) +
    para(record.scope + "  |  Illustrative review draft", 23, { after: 240, color: "283032" }) +
    para(record.summary, 23, { bold: true, after: 200, color: "283032" });
  body += table([record.columns, ...record.items.map((item) => [item.name, item.detail, item.state])], [4300, 3150, 1900]);
  body += para("Reviewer note", 27, { bold: true, before: 240, after: 100, color: "283032" }) +
    para(record.note || "Awaiting reviewer note.", 22, { after: 190, color: "283032" }) +
    para("Reviewed by: ____________________________    Date: _______________", 21, { before: 200, after: 140, color: "283032" }) +
    para("OuterDoc  /  Sample contractor record", 19, { before: 240, after: 100, color: "283032" });
  return body;
}

function briefBody(scopes, note) {
  let body = para("OUTERDOC  /  ILLUSTRATIVE PROJECT RECORD", 20, { after: 160 }) +
    para("Sagebrook turnover brief", 42, { bold: true, after: 220 });
  for (const scope of scopes) {
    body += para(scope.heading, 27, { bold: true, before: 180, after: 70 }) +
      para(scope.company + "  /  " + scope.summary, 21, { after: 130 });
    for (const item of scope.items) body += para(item.name + "  /  " + item.detail + "  /  " + item.state, 21, { after: 75 });
  }
  if (note) body += para("Note for the owner", 21, { bold: true, before: 200, after: 75 }) + para(note, 21, { after: 100 });
  return body + para("Sample project  /  Prepared for owner review", 18, { before: 200, after: 0 });
}

function itemsOf(rows, stateSelector) {
  return [...rows].map((row) => ({
    name: row.querySelector("strong").textContent.trim(),
    detail: row.querySelector("small").textContent.trim(),
    state: row.querySelector(stateSelector).textContent.trim(),
  }));
}

for (const form of document.querySelectorAll("[data-closeout-form]")) {
  const section = form.closest(".closeout-panel");
  const boxes = [...form.querySelectorAll("[data-record-item]")];
  const states = [...form.querySelectorAll("[data-item-state]")];
  const progress = form.querySelector("progress");
  const count = form.querySelector("[data-closeout-count]");
  const note = form.querySelector("textarea");
  const file = form.querySelector("[data-word-file]");
  const reset = form.querySelector("[data-reset-record]");
  const original = file.getAttribute("href");
  file.download = original.split("/").pop();
  let draftUrl;

  function update() {
    const checked = boxes.filter((box) => box.checked).length;
    states.forEach((label, i) => (label.textContent = boxes[i].checked ? form.dataset.yes : form.dataset.no));
    count.textContent = checked + " of " + boxes.length + " listed items " + form.dataset.yes.toLowerCase();
    progress.value = checked;
    if (draftUrl) URL.revokeObjectURL(draftUrl);
    draftUrl = null;
    const changed = boxes.some((box) => box.checked !== box.defaultChecked) || note.value !== "";
    reset.disabled = !changed;
    if (changed) {
      const punch = section.id === "punch-list";
      draftUrl = URL.createObjectURL(docx(recordBody({
        company: section.querySelector(".kicker").textContent.trim(),
        title: section.querySelector(".closeout-brief h2").textContent.trim(),
        scope: form.querySelector("header h3").textContent.trim().split(" · ").join(" / "),
        summary: count.textContent,
        columns: punch ? ["Work item", "Trade", "Status"] : ["Record", "Reference", "Status"],
        items: itemsOf(form.querySelectorAll(".closeout-rows li"), "[data-item-state]"),
        note: note.value.trim(),
      })));
    }
    file.href = draftUrl || original;
  }

  boxes.forEach((box) => { box.disabled = false; });
  reset.hidden = false;
  form.querySelector("[data-edit-note]").hidden = false;
  form.addEventListener("input", update);
  form.addEventListener("reset", () => requestAnimationFrame(update));
  form.addEventListener("submit", (event) => event.preventDefault());
  update();
}

const handoff = document.getElementById("owner-handoff");
if (handoff) {
  const file = handoff.querySelector("[data-owner-file]");
  const original = file.getAttribute("href");
  const note = handoff.querySelector("#owner-message");
  const message = handoff.querySelector("[data-owner-message]");
  const scopes = [...handoff.querySelectorAll("[data-owner-scope]")].map((scope) => {
    const key = scope.dataset.ownerScope;
    const form = document.getElementById(key).querySelector("form");
    return { key, scope, form, boxes: [...form.querySelectorAll("[data-record-item]")],
      labels: scope.querySelectorAll("[data-owner-state]"), total: scope.querySelector("[data-owner-total]") };
  });
  let draftUrl;
  function refreshBrief() {
    const ownerNote = note.value.trim();
    message.hidden = !ownerNote;
    message.querySelector("p").textContent = ownerNote;
    let changed = Boolean(ownerNote);
    for (const { key, form, boxes, labels, total } of scopes) {
      let count = 0;
      boxes.forEach((box, i) => {
        labels[i].textContent = box.checked ? form.dataset.yes : form.dataset.no;
        labels[i].dataset.resolved = String(box.checked);
        if (box.checked) count++;
        changed ||= box.checked !== box.defaultChecked;
      });
      const quantity = key === "punch-list" ? boxes.length - count : count;
      total.textContent = quantity + " of " + boxes.length + " " + total.dataset.unit;
    }
    if (draftUrl) URL.revokeObjectURL(draftUrl);
    draftUrl = null;
    if (changed) {
      draftUrl = URL.createObjectURL(docx(briefBody(scopes.map(({ scope, total }) => ({
        company: scope.querySelector("p").textContent.trim(),
        heading: scope.querySelector("h3").textContent.trim(),
        summary: total.textContent,
        items: itemsOf(scope.querySelectorAll("li"), "[data-owner-state]"),
      })), ownerNote)));
    }
    file.href = draftUrl || original;
  }
  for (const { form } of scopes) {
    form.addEventListener("change", (event) => {
      if (event.target.matches("[data-record-item]")) refreshBrief();
    });
    form.addEventListener("reset", () => requestAnimationFrame(refreshBrief));
  }
  note.addEventListener("input", refreshBrief);
  handoff.querySelector("[data-owner-note]").hidden = false;
  refreshBrief();
}
