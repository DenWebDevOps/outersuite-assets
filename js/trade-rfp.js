/* Webflow build: RFP documents live on the Webflow CDN; paths are looked up here. */
var OS_RFP_FILES = {"/assets/rfp/lakeline-bulletin-replies.csv":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228ca37e5648f64d750958_lakeline-bulletin-replies.csv","/assets/rfp/lakeline-invitation-wrenfield-interiors.docx":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228ca3158724d9e63fcbc3_lakeline-invitation-wrenfield-interiors.docx","/assets/rfp/lakeline-invitation-northline-drywall.docx":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228cfffe3c15f109c4f143_lakeline-invitation-northline-drywall.docx","/assets/rfp/lakeline-bulletin-northline-drywall.docx":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228cff4231a8ce506448f8_lakeline-bulletin-northline-drywall.docx","/assets/rfp/lakeline-invitation-peak-drywall-co.docx":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228d00ecea781640ab8686_lakeline-invitation-peak-drywall-co.docx","/assets/rfp/lakeline-bulletin-peak-drywall-co.docx":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228d00cf5bc902dc2d5c31_lakeline-bulletin-peak-drywall-co.docx","/assets/rfp/lakeline-invitation-summit-wall-systems.docx":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228d0025808a9891417d98_lakeline-invitation-summit-wall-systems.docx","/assets/rfp/lakeline-bulletin-summit-wall-systems.docx":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228d011af694ecc917c944_lakeline-bulletin-summit-wall-systems.docx","/assets/rfp/lakeline-bulletin-wrenfield-interiors.docx":"https://cdn.prod.website-files.com/6b1f76b92ecc045b577eaf33/6b228d017e5648f64d752ed9_lakeline-bulletin-wrenfield-interiors.docx"};
const rfpDesk = document.querySelector("[data-rfp-desk]");
if (rfpDesk) {
  const kind = rfpDesk.querySelector("[data-rfp-kind]");
  const bidder = rfpDesk.querySelector("[data-rfp-bidder]");
  const date = rfpDesk.querySelector("[data-rfp-date]");
  const instructions = rfpDesk.querySelector("[data-rfp-scope]");
  const file = rfpDesk.querySelector("[data-rfp-file]");
  const restore = rfpDesk.querySelector("[data-rfp-restore]");
  const feedback = rfpDesk.querySelector("[data-rfp-feedback]");
  const preview = rfpDesk.querySelector("[data-rfp-letter]");
  const drafts = new Map();
  for (const template of rfpDesk.querySelectorAll("[data-rfp-template]")) {
    drafts.set(template.dataset.rfpTemplate, {
      template: template.content.textContent,
      original: template.dataset.instructions,
      wording: template.dataset.instructions,
      replyBy: "",
    });
  }
  let url;
  function renderDraft() {
    const draft = drafts.get(kind.value);
    draft.wording = instructions.value;
    draft.replyBy = date.value;
    restore.disabled = draft.wording === draft.original;
    const values = {
      BIDDER: bidder.value,
      DATE: date.value || rfpDesk.dataset.openDate,
      SCOPE: draft.wording.trim(),
    };
    const letter = draft.template.replace(/@@(BIDDER|DATE|SCOPE)@@/g, (_, key) => values[key]);
    preview.textContent = letter;
    if (url) URL.revokeObjectURL(url);
    url = null;
    const missing = !values.SCOPE;
    instructions.setAttribute("aria-invalid", String(missing));
    feedback.textContent = missing ? "Add pricing instructions to download this draft." :
      date.validity.badInput ? "Complete the trade reply date or clear it." : "";
    file.hidden = Boolean(feedback.textContent);
    if (file.hidden) {
      file.removeAttribute("href");
      return;
    }
    const slug = bidder.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    file.href = (function (p) { return OS_RFP_FILES[p] || p; })("/assets/rfp/lakeline-" + kind.value + "-" + slug + ".docx");
    file.download = "lakeline-" + kind.value + "-" + slug + ".docx";
  }
  kind.addEventListener("change", () => {
    instructions.value = drafts.get(kind.value).wording;
    date.value = drafts.get(kind.value).replyBy;
    renderDraft();
  });
  bidder.addEventListener("change", renderDraft);
  date.addEventListener("input", renderDraft);
  instructions.addEventListener("input", renderDraft);
  restore.addEventListener("click", () => {
    instructions.value = drafts.get(kind.value).original;
    renderDraft();
  });
  rfpDesk.querySelector("[data-rfp-controls]").hidden = false;
  const copy = rfpDesk.querySelector("[data-rfp-copy]");
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener("click", () => {
      navigator.clipboard.writeText(preview.textContent).then(() => {
        copy.textContent = "Copied";
        setTimeout(() => { copy.textContent = "Copy edited text"; }, 1600);
      });
    });
  }
  if (new URLSearchParams(location.search).get("draft") === "bulletin") {
    kind.value = "bulletin";
    instructions.value = drafts.get("bulletin").wording;
  }
  renderDraft();
}

const rfpLog = document.querySelector("[data-rfp-log]");
if (rfpLog) {
  const fields = [...rfpLog.querySelectorAll("select")];
  const file = rfpLog.querySelector("[data-rfp-csv]");
  const original = file.getAttribute("href");
  const template = rfpLog.querySelector("template").content.textContent;
  let url;
  function updateRegister() {
    const replies = fields.filter(field => field.selectedIndex > 0).length;
    const revised = fields.filter(field => field.selectedIndex === 2).length;
    rfpLog.querySelector("[data-rfp-count]").textContent =
      replies + " of " + fields.length + " bidders replied · " + revised +
      (revised === 1 ? " revised proposal" : " revised proposals");
    if (url) URL.revokeObjectURL(url);
    url = null;
    if (replies) {
      const csv = template.replace(/@@(\d+)@@/g, (_, i) => fields[Number(i)].value)
        .replace(/\r?\n/g, "\r\n");
      url = URL.createObjectURL(new Blob([csv], {type:"text/csv;charset=utf-8"}));
    }
    file.href = url || original;
  }
  fields.forEach(field => {
    field.disabled = false;
    field.addEventListener("change", updateRegister);
  });
  updateRegister();
}
