const flooring = document.querySelector("[data-floor-exhibit]");
if (flooring) {
  const form = flooring.querySelector("form");
  const scope = form.querySelector("textarea");
  const draft = flooring.querySelector("[data-owner-scope]");
  const amount = flooring.querySelector("[data-owner-price]");
  const status = flooring.querySelector("[data-floor-feedback]");
  const file = flooring.querySelector("[data-floor-file]");
  const staticFile = file.getAttribute("href");
  const word = flooring.querySelector("[data-floor-word]").content.textContent;
  const sample = Number(flooring.dataset.defaultCents);
  const dollars = new Intl.NumberFormat("en-US", {style:"currency",currency:"USD"});
  let price = sample;
  let blobUrl;
  let loadedPrice;

  function discardDownload() {
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    blobUrl = undefined;
    file.hidden = true;
    file.removeAttribute("href");
  }
  function prepare() {
    discardDownload();
    const text = scope.value.trim();
    draft.textContent = text;
    amount.textContent = dollars.format(price / 100);
    if (price === sample && text === scope.defaultValue) file.href = staticFile;
    else {
      const report = word.replace(/@@(PRICE|SCOPE)@@/g, (_, key) => key === "PRICE" ? amount.textContent : rtfText(text));
      blobUrl = URL.createObjectURL(new Blob([report], {type:"application/rtf"}));
      file.href = blobUrl;
    }
    file.hidden = false;
  }
  function loadPrice() {
    const incoming = /^#price(?:=|$)/.test(location.hash);
    const record = incoming ? location.hash : "";
    if (record === loadedPrice) return;
    loadedPrice = record;
    const raw = location.hash.slice(7);
    const valid = !incoming || (/^(0|[1-9]\d{0,10})$/.test(raw) && Number(raw) <= Number(flooring.dataset.maxCents));
    flooring.querySelector(".floor-error").hidden = valid;
    flooring.querySelector(".floor-layout").hidden = !valid;
    if (!valid) { discardDownload(); return; }
    price = incoming ? Number(raw) : sample;
    flooring.querySelector("[data-floor-origin]").textContent = incoming ?
      "Contractor Suite passed " + dollars.format(price / 100) + " as the reviewed selling price for this flooring line." :
      "The sample uses " + dollars.format(price / 100) + " for the flooring line.";
    scope.value = scope.defaultValue;
    scope.setCustomValidity("");
    status.textContent = "";
    prepare();
  }
  form.hidden = false;
  scope.addEventListener("input", () => {
    scope.setCustomValidity(scope.value.trim() ? "" : "Enter the flooring scope for the owner.");
    discardDownload();
    status.textContent = "Review your wording to update the exhibit and Word download.";
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    prepare();
    status.textContent = "The exhibit and Word download include your wording.";
  });
  form.addEventListener("reset", event => {
    event.preventDefault();
    scope.value = scope.defaultValue;
    scope.setCustomValidity("");
    prepare();
    status.textContent = "Original scope restored for this selling price.";
  });
  window.addEventListener("hashchange", () => {
    if (!location.hash || /^#price(?:=|$)/.test(location.hash)) loadPrice();
  });
  loadPrice();
}
