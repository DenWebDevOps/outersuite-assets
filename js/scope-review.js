const scopeForm = document.querySelector("[data-scope-form]");
const clause = scopeForm.querySelector("#clause-text");
const choice = scopeForm.querySelector("#alternate-choice");
const approve = scopeForm.querySelector("button[type=submit]");
const download = scopeForm.querySelector("[data-scope-download]");
const response = scopeForm.querySelector("[data-scope-response]");
const status = scopeForm.querySelector("[data-scope-status]");
const draftStatus = status.textContent;

function proposalRtf(scope, alternate) {
  return [
    "{\\rtf1\\ansi\\uc1\\deff0{\\fonttbl{\\f0 Arial;}}",
    "{\\colortbl;\\red26\\green36\\blue40;\\red166\\green63\\blue28;}",
    "\\margl1200\\margr1200\\margt1140\\margb1140\\f0\\cf1",
    "\\fs22\\b LARKSPUR BUILDING SOLUTIONS\\b0\\par\\sa140",
    "\\fs34\\b Foundry Commons\\b0\\par",
    "\\fs26 Scope and exclusions\\par\\sa240",
    "\\fs20 Construction proposal / Core and shell\\par",
    "\\fs23 " + rtfText(scope) + "\\par",
    "\\b Alternate pricing\\b0\\par " + rtfText(alternate) + "\\par",
    "\\fs18\\cf2 Illustrative proposal excerpt prepared in OuterDoc\\par}",
  ].join("\n");
}

function returnToDraft() {
  if (download.hasAttribute("href")) {
    URL.revokeObjectURL(download.href);
    download.removeAttribute("href");
    download.hidden = true;
    approve.hidden = false;
    status.textContent = draftStatus;
  }
}

clause.readOnly = false;
scopeForm.querySelector("[data-scope-controls]").hidden = false;
clause.addEventListener("input", () => {
  clause.setCustomValidity("");
  returnToDraft();
});
choice.addEventListener("change", () => {
  returnToDraft();
  response.textContent = choice.value;
  response.hidden = !choice.value;
});
scopeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!clause.value.trim()) {
    clause.setCustomValidity("Enter the scope wording you want to approve.");
    clause.reportValidity();
    return;
  }
  if (!scopeForm.reportValidity()) return;
  returnToDraft();
  const file = new Blob([proposalRtf(clause.value.trim(), choice.value)], {
    type: "application/rtf",
  });
  download.href = URL.createObjectURL(file);
  download.hidden = false;
  approve.hidden = true;
  status.textContent = "Approved for this sample";
  download.focus();
});
